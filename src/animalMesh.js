// The rest models use millimetres. The final pose converts to scene metres.
// Reuse the street portrait builder for smoothly shaded, vertex-coloured grids.
import { abs, clamp, cos, cross, dot, exp, floor, M, max, min, mix, plus, PI, rng, sin, sqrt, stride, sub, TAU, times, tint, unit } from './math.js'
import { grid as surface, filament, colorMix } from './humanMesh.js'

// Set the texture period from the actual length and circumference of each
// body part. The last UV matches the first on every closed contour.
function grid(f,width,height,material,color,point,wrap=false,outward=null) {
  if(material!==M.hair)return surface(f,width,height,material,color,point,wrap,outward)
  const g=f.w.cell(0,0),start=g.n
  surface(f,width,height,M.fur,color,point,wrap,outward)
  const b=g.buffer
  function span(k,j) {
    const dx=b[k]-b[j],dy=b[k+1]-b[j+1],dz=b[k+2]-b[j+2]
    return sqrt(dx*dx+dy*dy+dz*dz)
  }
  let uLen=0,vLen=0
  for(let k=start;k<g.n;k+=4*stride){
    uLen+=span(k,k+stride)
    vLen+=span(k,k+3*stride)
  }
  const uScale=max(1,Math.round(uLen/height/77))
  const vScale=max(.4,vLen/width/85)
  for(let k=start;k<g.n;k+=stride){
    const x=b[k],y=b[k+1],z=b[k+2]
    b[k+6]=b[k+6]*uScale+.026*sin(y*.087+.04*x+.047*z)+.009*cos(x*.103+z*.117)
    b[k+7]=b[k+7]*vScale+.03*sin(.071*x+.052*y-.059*z)
  }
  if(f.w.groom)guardHairs(f.w,b,start,g.n,uLen*vLen/(width*height)**2)
}

// Short overlapping tufts interrupt the smooth outline of the coat. Project
// the direction of growth onto each local tangent plane, using separate fields
// around the muzzle, neck ruff and flanks. No billboard faces the viewer.
function guardHairs(world,b,start,end,area) {
  const {cat,head}=world.groom
  const density=clamp(area/(head?29:86),.11,1.19)
  const r=rng(2191+start)
  for(let k=start;k<end;k+=4*stride){
    const n=floor(density+r())
    for(let i=0;i<n;i++){
      const u=r(.013,.987),v=r(.013,.987)
      const blend=j=>mix(mix(b[k+j],b[k+j+stride],u),mix(b[k+j+3*stride],b[k+j+2*stride],u),v)
      const x=blend(0),y=blend(1),z=blend(2)
      const sx=clamp(x*.087,-1,1),front=z>(cat?21:40)
      const normal=unit([blend(3),blend(4),blend(5)])
      const [nx,ny,nz]=normal
      const side=Math.abs(x)>(cat?32:52)
      if(head&&front&&!side&&y<16&&y>-33||!head&&y<10)continue
      const width=r(.24,.87),length=r(4.1,11.7)*(head?.64:1)
      const dir=head?[sx*r(.46,.98),y>5?.56:-.61,-.8]:
        [sx*(cat?.171:.134)+r(-.12,.12),cat?-1:ny*.24-.51,cat?-.4:-.84]
      const lateral=unit(cross(dir,normal))
      const tangent=cross(normal,lateral)
      const wing=times(lateral,width)
      const p=plus([x,y,z],times(normal,-.23))
      const q=plus(plus(p,times(tangent,length)),times(normal,r(.83,2.81)))
      const shade=blend(12),shine=r(1.035,1.24)
      const color=(floor(255*blend(9))<<16)|(floor(255*blend(10))<<8)|floor(255*blend(11))
      const uv=[blend(6),blend(7),.01,.125]
      const n1=unit(plus(normal,times(tangent,.125)))
      world.emit(sub(p,wing),plus(p,wing),plus(q,times(wing,.084)),sub(q,times(wing,.084)),M.fur,
        tint(color,r(.86,1.134)),[shade*.87,shade*.87,shade*shine,shade*shine],uv,[normal,normal,n1,n1])
    }
  }
}

export const both = [-1,1]
export const front = [0,0,1]
export const up = [0,1,0]
export const bell = (x,w)=>exp(-x*x/(w*w))
export const spot = (x,y,w,h)=>bell(x,w)*bell(y,h)
export const tone = (a,b,t)=>colorMix(a,b,clamp(t))

// Hermite interpolation with shorter tangents at tight, irregularly spaced knots.
export function section(rows,t) {
  const last=rows.length-1
  const k=min(last-1,floor(clamp(t)*last))
  const u=clamp(t*last-k)
  const [a,b,c,d]=[rows[max(0,k-1)],rows[k],rows[k+1],rows[min(last,k+2)]]
  return b.map((B,i)=>{
    const C=c[i]
    const edge0=B-a[i],edge1=C-B,edge2=d[i]-C
    const m=edge0*edge1<=0?0:2*edge0*edge1/(edge0+edge1)
    const n=edge1*edge2<=0?0:2*edge1*edge2/(edge1+edge2)
    return B+u*(m+u*(3*edge1-2*m-n+u*(m+n-2*edge1)))
  })
}

export function profile(f,rows,segments,slices,coat,warp=null,material=M.hair) {
  const bands=Array.from({length:slices+1},(_,j)=>section(rows,j/slices))
  grid(f,segments,slices,material,0xffffff,(u,v,i,j)=>{
    const [y,z,w,d,ao=1,x0=0]=bands[j],angle=u*TAU
    const x=x0-w*sin(angle),k=cos(angle)
    const p=[x,y,z+d*k]
    if(warp)warp(p,k,v)
    const c=typeof coat==='function'?coat(...p,k,v):coat
    return [...p,ao,c,null,u,v]
  },true)
}

export function oval(f,origin,radii,color,segments=12,material=M.hair,shade=1) {
  const [cx,cy,cz]=origin,[w,h,d]=radii
  grid(f,segments,Math.ceil(segments*.5),material,color,(u,v)=>{
    const a=u*TAU,b=PI*(v-.5),r=max(.001,cos(b))
    const nx=-r*sin(a),ny=sin(b),nz=r*cos(a)
    const x=cx+w*nx,y=cy+h*ny,z=cz+d*nz
    return [x,y,z,shade*(.925+.075*ny),typeof color==='function'?color(x,y,z,nz,v):color,
      unit([nx/w,ny/h,nz/d]),u,v]
  },true)
}

// A curved tapered tube with parallel-transported section axes. Keep UV fibres
// along the limb even while the tail doubles back around a stool leg.
export function sweep(f,path,segments,slices,coat,material=M.hair) {
  const rows=Array.from({length:slices+1},(_,j)=>section(path,j/slices))
  let axis=[1,0,0]
  const frames=rows.map((row,j)=>{
    const dir=unit(sub(rows[min(slices,j+1)],rows[max(0,j-1)]))
    if(abs(dot(axis,dir))>.98)axis=abs(dir[1])>.7?front:up
    const side=unit(cross(axis,dir))
    axis=cross(dir,side)
    return [axis,side]
  })
  grid(f,segments,slices,material,0,(u,v,i,j)=>{
    const [a,b]=frames[j],[x,y,z,r,d=r,shade=1]=rows[j]
    const offset=plus(times(a,r*cos(u*TAU)),times(b,d*sin(u*TAU)))
    const p=plus([x,y,z],offset)
    const c=typeof coat==='function'?coat(...p,u,v):coat
    return [...p,shade,c,null,u,v]
  },true)
}

// Thin fur lies tangential to the skin. Guard hairs break the silhouettes along
// cheek, chest and pinna without adding a second, translucent shell.
export function tuft(f,a,b,w,color,n=front,shade=1) {
  const mid=[mix(a[0],b[0],.58),mix(a[1],b[1],.45),mix(a[2],b[2],.56)]
  filament(f,[[...a,w,shade*.84],[...plus(mid,times(n,w*.41)),w*.69,shade],[...b,w*.018,shade]],n,M.hair,color)
}

export function thread(f,path,r0,r1,color,n=front,material=M.plain) {
  const count=path.length-1
  filament(f,path.map((p,i)=>[...p,mix(r0,r1,i/count),1]),n,material,color)
}

export { grid }
