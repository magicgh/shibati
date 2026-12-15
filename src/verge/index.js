import { bindPrint } from '../brands/print.js'
import { locations, siteAt } from './place.js'
import litter from './litter.js'
import shade from './shade.js'
import meadow from './meadow.js'
import drain from './drain.js'
import pots, { balconies } from './pots.js'
import salvage from './salvage.js'
import ivy from './ivy.js'
import refuse from './refuse.js'

const build={litter,shade,meadow,drain,pots,salvage,ivy,heap:refuse}
export {locations,siteAt}
export function vergeKey(c){return c.season}

export default function verge(f,world,c,signs,contact){
  if(!world?.landings?.length)return
  const climate={season:vergeKey(c)}
  bindPrint(f,signs??{labels:[]})
  f.w.detail(2,()=>{
    for(const p of locations(world,contact)){
      const site=siteAt(world,p,signs,contact)
      build[p.kind](f.child(p.x,p.y,p.z,p.angle),p.seed,climate,site)
    }
    balconies(f,world,climate,5)
  })
}
