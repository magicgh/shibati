// Foot contact is distributed across the whole flight. Use the same metre-
// based tracks on every block to keep a hollow going across a repaired seam.
import { M, TAU, abs, blend, clamp, cos, cross, exp, max, min, mix, plus,
  sin, smooth, sub, unit } from './math.js'

export function wearField(left,right,z) {
  const half=(right-left)*.5
  const narrow=smooth(2.1,1.02,half)
  const center=left+half+.084*sin(.82*z+left)+.037*sin(z*2.63)
  const offset=mix(.545,.252,narrow)
  const radius=mix(.446,.337,narrow)
  const lean=.17*sin(z*.239+left)+.065*cos(z*1.28)
  function lane(x){
    const a=(x-center-offset)/radius,b=(x-center+offset)/(radius*1.1)
    const print=(.72+lean)*exp(-a*a)+(.82-lean)*exp(-b*b)
    const shoulder=.29*exp(-(((x-center)/(radius*2.5))**2))
    return clamp((print+shoulder)*smooth(.12,.53,min(x-left,right-x)))
  }
  // The drip line wanders slightly across a flight. Long dry lengths
  // separate courses of washed-out stone beneath successive runs of tiles.
  const edge=(side)=>{
    const x=side===1?left:right
    const phase=1.42*x+side*.413
    const line=.44+.081*sin(phase)+.045*sin(.71*z+phase)
    const wet=smooth(-.56,.56,.83*sin(.61*z+phase)+.46*cos(z*.33+side))
    return {x:x+side*line,wet}
  }
  return {lane,edges:[edge(1),edge(-1)]}
}

// A real hole is carved into the walkable mesh, so the water map sees the
// bed. Adjacent faces meet on their original perimeter. Use a slope normal
// on each ring to roll the outer surface smoothly down into the opening.
export function dripBasin(f,points,shades,uv,normals,col,s,r,abraded=false) {
  const [a,b,c,d]=points,worldSpace=f===f.w.root
  const W=min(b[0]-a[0],c[0]-d[0]),D=min(d[2]-a[2],c[2]-b[2])
  const t=r(.37,.64),yaw=r(-.51,.51),phase=r(0,TAU)
  const rx=min(abraded?r(.042,.105):r(.025,.067),W*min(s,1-s)*.86,D*min(t,1-t)*1.01)
  const rz=min(rx*r(.69,1.24),D*min(t,1-t)*.86)
  const cut=min(.016,min(rx,rz)*(abraded?r(.148,.28):r(.283,.51)))
  const interp=(x,y,A,B,C,D)=>mix(mix(A,B,x),mix(D,C,x),y)
  const vector=(x,y,arr)=>blend(blend(arr[0],arr[1],x),blend(arr[3],arr[2],x),y)
  const vertex=(x,y,depth,light,dx=0,dz=0)=>{
    const p=vector(x,y,points)
    p[1]-=depth
    const n=unit(plus(vector(x,y,normals),[dx,0,dz]))
    return {p:worldSpace?p:f.at(...p),n:worldSpace?n:f.dir(n),s:interp(x,y,...shades)*light,
      u:interp(x,y,uv[0],uv[2],uv[4],uv[6]),
      v:interp(x,y,uv[1],uv[3],uv[5],uv[7])}
  }
  const surface=(p,q,u,v)=>f.w.emit(p.p,q.p,u.p,v.p,M.stone,col,[p.s,q.s,u.s,v.s],
    [p.u,p.v,q.u,q.v,u.u,u.v,v.u,v.v],[p.n,q.n,u.n,v.n])
  const outer=[],rim=[],shoulder=[],inside=[]
  const n=12,small=rx<.05
  const dark=abraded?r(.65,.84):r(.33,.53)
  for(let i=0;i<n;i++){
    const j=(i%3)/3
    outer.push(vertex(i<3?j:i<6?1:i<9?1-j:0,i<3?0:i<6?j:i<9?1:1-j,0,1))
    const angle=TAU*(i/n-.375)
    const x=cos(angle),z=sin(angle)
    // The stone grain biases the radius and the direction of the wash.
    const k=.942+.069*cos(2*angle+phase)+.057*sin(angle*3-yaw)+.034*sin(angle*5+phase)
    const u=x*k*rx/W,v=z*k*rz/D
    // The upper edge dries first, leaving a broken pale mineral crescent.
    // Under the drip the grain stays dark and water runs out downslope.
    const crust=abraded?.069:.305*smooth(-.46,.82,.6*cos(phase+angle)-z*.52+.24*sin(3*angle-yaw))
    rim.push(vertex(s+u,t+v,cut*.032,1.015+crust+.065*sin(phase+angle)))
    // At shoe scale a single wall ring resolves the wear on a small cup.
    if(small){
      inside.push(vertex(s+u*.496,t+v*.496,cut*.668,dark+.193+.043*sin(angle-phase),-x*cut*1.25/rx,-z*cut*1.25/rz))
      continue
    }
    shoulder.push(vertex(s+.684*u,t+.684*v,cut*.39,.734+.142*cos(angle-phase),-x*cut*1.45/rx,-z*cut*1.45/rz))
    inside.push(vertex(s+u*.366,t+v*.365,cut*.843,dark+.072,-x*cut*.81/rx,-z*cut*.81/rz))
  }
  const bed=vertex(s,t,cut,dark)
  const area=(a,b,c)=>(b.p[0]-a.p[0])*(c.p[2]-a.p[2])-(b.p[2]-a.p[2])*(c.p[0]-a.p[0])
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    // An off-centre opening can produce a concave rim panel. Pick its
    // interior diagonal in the ground plane to keep both triangles upright.
    if(area(outer[i],rim[j],rim[i])>0)surface(outer[i],outer[j],rim[j],rim[i])
    else surface(outer[j],rim[j],rim[i],outer[i])
    if(small)surface(rim[i],rim[j],inside[j],inside[i])
    else{
      surface(rim[i],rim[j],shoulder[j],shoulder[i])
      surface(shoulder[i],shoulder[j],inside[j],inside[i])
    }
    if(!(i%2))surface(bed,inside[i],inside[j],inside[(i+2)%n])
  }
}

// Separate tangents for the crossfall and the rolled nosing. Average
// directions rather than lengths: the long tread must not flatten the lip.
export function stoneNormals(ring,rows) {
  const last=ring.length-1,zero=[0,0,0]
  for(let i=0;i<=last;i++){
    const section=ring[i],prev=ring[max(0,i-1)],next=ring[min(last,i+1)]
    section.normal={}
    let a=zero
    for(let j=0;j<rows.length;j++){
      const key=rows[j],p=section[key]
      const u=unit(sub(next[key],prev[key]))
      const b=j+1<rows.length?unit(sub(section[rows[j+1]],p)):zero
      const v=plus(a,b)
      section.normal[key]=unit(cross(v,u))
      a=b
    }
  }
}

export function dripLocation(ring,edges,r,step){
  const hits=[]
  for(const {x,wet} of edges){
    if(x<ring[0].level[0]||x>ring.at(-1).level[0])continue
    if(r()>(step?.21:.084)+wet*(step?.63:.31))continue
    const target=x+r(-.022,.022)
    let best=.112,pos
    for(let i=0;i<ring.length-1;i++){
      const a=ring[i],b=ring[i+1]
      const l=a.level[0],dx=b.level[0]-l
      if(dx<.069||a.scoop[2]-a.rear[2]<.086||b.scoop[2]-b.rear[2]<.086)continue
      const s=clamp((target-l)/dx,.326,.674)
      const distance=abs(target-l-dx*s)+max(0,.13-dx)*.27
      if(distance<best){
        best=distance
        pos={i,s}
      }
    }
    if(pos)hits.push(pos)
  }
  return hits
}
