import { slope } from './slope.js'
import { conduits } from './conduits.js'
import { enclosures } from './edges.js'
import { planLots } from './plots.js'
import { dwelling } from './houses.js'
import { lines } from './clutter.js'
import { oldFigs, landmarks, grates } from './landmarks.js'
import { eastNetwork } from './network.js'
import { pave } from './paving.js'

export { eastOpening } from './plan.js'

export function eastDistrict(w){
  const aligned=w.oriented
  w.oriented=true
  try{
    w.seeded(0xe457,()=>{
      const net=eastNetwork(w)
      w.east=net
      pave(w,net)
      grates(w,net)
      slope(w,net)
      landmarks(w,net)
      const {houses,screens,infill}=planLots(w,net)
      for(const h of houses)dwelling(w,h,screens[h.front])
      for(const h of infill)dwelling(w,h)
      lines(w,net,houses)
      const posts=enclosures(w,screens,houses)
      conduits(w,net,houses,posts)
      oldFigs(w,net)
    })
  } finally {w.oriented=aligned}
}
