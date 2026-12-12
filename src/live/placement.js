import { stride } from '../math.js'
import { contactScan } from './collision.js'

// A cheap, conservative view test on added vertices, just before the static
// mesh is packed. No per-frame readback or scan through the original street.
export function footprint(view){
  const {yaw,pitch,x,y,z}=view,c=Math.cos(yaw),s=Math.sin(yaw)
  const cp=Math.cos(pitch),sp=Math.sin(pitch)
  const aspect=Math.min(4,Math.max(.3,view.aspect||16/9))
  const half=aspect<1?.845:.697
  let seen=0,vertices=0
  const point=(px,py,pz,r=0)=>{
    const u=px-x,v=py-y,w=pz-z
    if(![u,v,w].every(Number.isFinite))throw Error('detail')
    vertices++
    const forward=u*s+w*c,horizontal=u*c-w*s
    const depth=forward*cp+v*sp,vertical=v*cp-forward*sp
    if(depth+r>.045&&depth-r<58&&Math.abs(horizontal)<depth*half*aspect+r&&Math.abs(vertical)<depth*half+r)seen++
  }
  const inspect=(group,offset=0)=>{
    const data=group.buffer
    for(let k=offset;k<group.n;k+=stride){
      if(!Number.isFinite(data[k+3]+data[k+4]+data[k+5]+data[k+8]+data[k+12]))throw Error('detail')
      point(data[k],data[k+1],data[k+2])
    }
  }
  const finish=w=>{
    for(const p of w.residents??[])point(p.x,p.y+.86,p.z,.33)
    for(const p of w.animals??[])if(p.edited)point(p.x,p.y+.18,p.z,.21)
    for(const p of w.motion??[]){
      let radius=0
      for(let k=0;k<p.raw.length;k+=stride){
        const x=p.raw[k],y=p.raw[k+1],z=p.raw[k+2]
        radius=Math.max(radius,x*x+y*y+z*z)
      }
      point(p.x,p.y,p.z,Math.sqrt(radius))
    }
    return {vertices,seen}
  }
  return {inspect,finish}
}

export function measureAdditions(w,view,apply){
  const before=w.faces
  const lengths=new Map(Array.from(w.cells,([id,g])=>[id,g.n]))
  const start=w.solids.length
  apply(w,view)
  w.added=w.faces-before
  const scan=footprint(view)
  const contacts=contactScan(w)
  for(const [id,g] of w.cells){
    const i=lengths.get(id)??0
    scan.inspect(g,i)
    if(i<g.n)contacts.inspect(g,i)
  }
  w.editedSolids=w.solids.slice(start)
  w.physical=contacts.finish(w.editedSolids)
  w.solids.push(...w.editedSolids.slice(w.solids.length-start))
  w.placement=scan.finish(w)
}
