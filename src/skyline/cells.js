import { PI, cos, floor, sin } from '../math.js'

const key=x=>80*floor(x/80)+40
const bins=[497,907].map(radius=>Array.from({length:16},(_,i)=>[
  key(radius*sin(i*PI/8)),key(radius*cos(i*PI/8))
]))

// Keep a normal 80 m grid around the walk. Outside it, annular sectors
// preserve frustum culling without a draw call for every short stretch of
// ridge and every gap behind the river. Only the batch key is quantized.
// Positions, shadowing, building bearings and switch addresses are unchanged.
export function skylineBatch(world){
  const batch=Object.create(world)
  batch.lod=-1
  batch.faces=0
  batch.cell=(x,z)=>{
    const u=x+61,v=z-111,d=u*u+v*v
    if(d<282*282)return world.cell.call(batch,key(x),key(z))
    const ring=bins[d<546*546?0:1]
    const sector=Math.round(Math.atan2(u,v)*8/PI)&15
    return world.cell.call(batch,...ring[sector])
  }
  return batch
}
