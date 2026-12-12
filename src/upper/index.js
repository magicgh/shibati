import { clearSite } from '../live/sites.js'
import { PI } from '../math.js'
import { home } from '../house.js'
import { register } from '../lots.js'
import * as corner from '../quarters/upperBlock.js'
import * as news from '../quarters/papers.js'
import * as cliff from '../quarters/rockGate.js'
import { upperPlan, road, papersX } from './plan.js'
import { stairhead } from './stairhead.js'
import { pavement } from './road.js'
import { crossStreet } from './gate.js'
import { westernLane } from './west.js'

// The new transverse lane cuts two original plots. Their downhill frontage
// (including the tailor) stays on the same corner, beyond the opening.
export function upperPlot(a,side,main){
  if(main)return (a.i===0&&side>0)||(a.i===3&&side<0)
  return a.i===3&&a.name==='善果巷'
}

// Turn the two houses formerly closing the lane ends onto the new road.
// Keep their width, height, window sequence and place in the population.
export function upperCap(f,a,lane,dir,width){
  if(dir!==-1)return
  const east=lane.name==='善果巷'
  if(east||lane.name==='清真寺巷'){
    const s=east?-1:1
    return f.child((east?road.x1:road.x2)+s*.054,road.y,road.z1+width*.5,s*PI/2)
  }
}

function place(g,model,seed,name,floors){
  const [w,d]=model.size
  // The street-corner slab reaches beyond its wall. Register its footprint
  // at the wall itself, allowing for the projecting price board below it.
  const ledge=model===corner?.6:0
  const lot=g.child(-ledge*.5,0,0)
  if(clearSite(lot,w-ledge,d))return
  register(lot,w-ledge,d,floors,-1,name)
  const trim=model===corner?.454:0
  g.barrier(-trim*.5,d/2,w-trim,d)
  g.w.seeded(seed,()=>model.default(g,w,d,seed))
}

export function upperDistrict(w){
  const f=w.root,p=upperPlan(w)
  // Keep the old photo shop in its original generation pass. A shorter
  // rear roof leaves a service slot behind the apartment block.
  home(f.child(11.45,road.y,road.z2+.054),8.52,2.31,3,8,{number:208,shop:14,drop:2.7})
  const x=p.entry.x2+.052
  place(f.child(x,p.entry.y,p.entry.z2-corner.size[0]/2-.012,PI/2),corner,2010,'upperBlock',5)
  place(f.child(papersX,road.y,road.z2+.053),news,91,'papers',2)
  const z=(p.gate.z1+p.gate.z2)/2
  place(f.child(p.b.x1-.062,p.b.y,z+cliff.size[0]*.089,-PI/2),cliff,2006,'rockGate',1)
  w.seeded(1671385,()=>{
    home(f.child(-10.95,road.y,road.z2+.05),6.976,3.94,2,5,{shop:7,number:207,canopy:2,drop:2.6})
  })
  w.seeded(78051,()=>stairhead(f,p))
  w.seeded(57205,()=>crossStreet(f,p))
  w.seeded(48247,()=>westernLane(f,p))
  w.seeded(342312,()=>pavement(f,p))
  const pins=w.mapPins??=[]
  pins.push({x:(p.main.x1+p.main.x2)/2,z:(road.z1+road.z2)/2,name:'较场口',kind:1,side:1},
    {x:papersX,z:road.z2,name:'papers',kind:0,side:-1},
    {x:p.b.x1,z,name:'大隧道',kind:1,side:-1})
}
