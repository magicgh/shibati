// Keys use the entrance frame, not an index in the procedural building list.
// A missing neighbour must never renumber the remaining plots.
import { M, rng, tint } from '../math.js'
import { region, surfaceHeight, polygon } from '../terrain.js'

export const siteKey=(x,y,z)=>[x,y,z].map(v=>Math.round(v*1000)).join('/')
export const keyOf=f=>siteKey(f.x,f.y,f.z)

// Keep the mountain and adjoining party walls supported. Only connect a
// landing to a level lot. A cliff or a stair flight still needs a parapet.
export function clearSite(f,width,depth){
  const w=f.w
  if(!w.vacancies?.size||!w.vacancies.has(keyOf(f)))return false
  const id=keyOf(f),r=rng(80141+Math.round(f.x*321+f.z*219))
  const [x,,z]=f.at(0,0,-.16),front=region(w,x,z)
  const access=front&&!front.steps&&Math.abs(surfaceHeight(front,x,z)-f.y)<.072
  const b=width/2
  f.box(0,-4.016,depth*.5,width,8,depth,M.block,0x675d50,.87,6)
  const n=Math.ceil(width/.82),rows=Math.ceil(depth/.54),d=depth/rows
  for(let j=0;j<rows;j++){
    let u=-b
    for(let i=0;i<n;i++){
      const end=i+1===n?b:-b+width*(i+1+r(-.25,.25))/n
      const h=r(-.006,.001)
      f.box((u+end)/2,h-.021,(j+.5)*d,end-u-.008,.042,d-.007,M.stone,tint(0x857b68,r(.81,1.05)))
      u=end
    }
  }
  const edge=(u,v,a,length)=>{
    const g=f.child(u,0,v,a)
    g.box(0,.371,0,length,.78,.133,M.brick,0x725340,.9,4)
    g.box(0,.775,0,length+.014,.066,.167,M.stone,0x837867)
    w.solids.push(polygon(g.footprint(0,0,length,.166)))
  }
  edge(0,depth-.085,0,width)
  for(const sign of [-1,1])edge(sign*(b-.085),depth/2,Math.PI/2,depth-.15)
  if(!access)edge(0,.088,0,width-.24)
  const patch=access?w.paving(f.footprint(0,depth/2-.075,width-.22,depth+.06),f.y,0,null,''):null
  w.cleared.set(id,{patch,footprint:polygon(f.footprint(0,depth*.5,width,depth))})
  return true
}

// The parent shell draws both maps even while an isolated renderer owns
// the edited street. Derive both from the same footprints and entrance IDs.
export function mappedWorld(world,ids){
  if(!ids?.size)return world
  const hidden=b=>b.door&&ids.has(siteKey(...b.door))
  const removed=world.mapBlocks.filter(hidden)
  const interiors=world.interiors.filter(room=>!ids.has(siteKey(...room.pos)))
  const patches=world.patches.filter(p=>!world.interiors.some(room=>
    ids.has(siteKey(...room.pos))&&room.x1===p.x1&&room.z1===p.z1&&room.x2===p.x2&&room.z2===p.z2))
  const mapPins=(world.mapPins??[]).filter(pin=>!removed.some(({door:[x,,z]})=>Math.hypot(pin.x-x,pin.z-z)<.08))
  return {...world,interiors,patches,mapPins,mapBlocks:world.mapBlocks.filter(b=>!hidden(b)),omitted:ids}
}
