import { M, PI, sin, cos, max, min, hypot, abs } from '../math.js'

// Points run from the left end of the street elevation toward the right.
// Each carries the treatment of the line leaving it. Round corners belong to
// the same floor plate as the galleries, so the projecting edges meet even
// at oblique angles.
export function plan(w,d,cut,steps,run){
  const points=[]
  for(let i=0;i<4;i++){
    const half=(i%2?d:w)/2,b=(i%2?w:d)/2,a=half-cut
    function point(x,z,kind='windows'){
      const u=z-b
      const [px,pz]=i===0?[x,u]:i===1?[-u,x]:i===2?[-x,-u]:[u,-x]
      points.push({x:px,z:pz,kind,side:i})
    }
    run(point,a,i)
    for(let j=0;j<steps;j++){
      const t=PI*.5*j/steps
      point(a+cut*sin(t),cut*(1-cos(t)),'corner')
    }
  }
  return points
}

// All eye positions are on the stepped spine or one of its branches.
// Only walls facing these ranges need individual casement recesses and
// exposed mechanical fittings. Rear planes still close the building.
export function visibleElevation(p){
  const spine=abs(p.s)*26-min(-15*p.c,266*p.c)
  const east=p.w.east?max(18*p.s,183*p.s)-min(49*p.c,153*p.c):0
  return p.s*p.x+p.c*p.z+max(spine,east)>-.25
}

export function section(f,points){
  const n=points.length
  for(let i=0;i<n;i++){
    const a=points[i],b=points[(i+1)%n],x=b.x-a.x,z=b.z-a.z
    const l=hypot(x,z)
    a.dx=z/l
    a.dz=-x/l
    a.length=l
  }
  for(let i=0;i<n;i++){
    const p=points[(i+n-1)%n],a=points[i]
    const dot=1+p.dx*a.dx+p.dz*a.dz
    a.mx=(a.dx+p.dx)/max(.5,dot)
    a.mz=(a.dz+p.dz)/max(.5,dot)
  }
  return points.map((a,i)=>{
    const b=points[(i+1)%n]
    const p=f.child((a.x+b.x)*.5,0,(a.z+b.z)*.5,-Math.atan2(b.z-a.z,b.x-a.x))
    const visible=visibleElevation(p)
    return {p,f,a,b,visible,length:a.length,kind:a.kind,side:a.side}
  })
}
function at(a,y,s){
  return [a.x+a.mx*s,y,a.z+a.mz*s]
}
export function belt(e,y,h,recess,m,c,light=1,top=false){
  const {a,b,f}=e
  const p=at(a,y,recess),q=at(b,y,recess),s=at(b,y+h,recess),t=at(a,y+h,recess)
  f.face(p,q,s,t,m,c,[light*.79,light*.83,light*1.04,light])
  if(recess){
    f.face(p,q,at(b,y,0),at(a,y,0),M.concrete,c,[.68,.67,.32,.37])
    if(top)f.face(t,s,at(b,y+h,0),at(a,y+h,0),M.concrete,c,.95)
  }
}

export function deck(edges,y,c,offset=0,centre=[0,0]){
  const q=[centre[0],y,centre[1]]
  // Two adjacent triangles share the centre-to-joint diagonal.
  for(let i=0;i<edges.length;i+=2){
    const {a,b,f}=edges[i],next=edges[i+1]
    if(next)f.face(q,at(a,y,offset),at(b,y,offset),at(next.b,y,offset),M.concrete,c)
    else f.face(at(a,y,offset),at(b,y,offset),q,q,M.concrete,c)
  }
}

export function cover(f,x,z,y,w,d,rise,c,metal=false){
  const pitch=min(d,w)*.343,l=w*.5,t=d*.5
  for(let i=0;i<4;i++){
    const p=f.child(x,y,z,i*PI/2),u=i%2?t:l,v=i%2?l:t
    const m=metal?M.metal:M.roof
    p.face([-u,0,-v],[u,0,-v],[u-pitch,rise,-v+pitch],[-u+pitch,rise,-v+pitch],
      m,c,[.82,.89,1.05,.96])
    p.panel(0,-.092,-v,2*u,.184,M.metal,0x575a50,.83)
  }
  f.floor(x,y+rise,z,w-2*pitch,d-2*pitch,M.metal,c)
  f.floor(x,y-.184,z,w,d,M.concrete,0x777865,.65)
}

// A single bay air conditioner with a bracket, dark fan and sun-bleached
// casing. The grille face is large enough to survive a 4K street view.
export function condenser(p,x,y,z,r){
  const q=p.child(x,y,z)
  const c=r()<.69?0xb9ae95:0x9b9d96
  q.box(0,0,-.192,.864,.581,.389,M.metal,c,.97,1)
  q.panel(-.076,.01,-.416,.504,.437,M.grate,0x454741,.84)
  q.panel(.258,.109,-.416,.159,.067,M.metal,0x754634,.99)
  q.floor(0,-.312,-.216,.977,.475,M.metal,0x5a5649,.82)
}
