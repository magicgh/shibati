import {rng} from './math.js'
import {corners} from './remnants/ground.js'
import {basket} from './remnants/baskets.js'
import {bin} from './remnants/bins.js'
import {heap, scatter} from './remnants/sweep.js'

// The clearance reserved in ground.js includes space around the article.
// Only block its actual footprint, including a bent handle or broken reed.
const reach={
  citrus:.195,pail:.153,bowl:.111,sack:.184,scraps:.181,cabbage:.209,
  pot:.103,peel:.148,bundle:.176,drum:.198,paper:.167,stalks:.212,
  enamel:.163,rubbish:.18
}

// Called after the barrows and stalls. Isolate random streams so changes to
// trash cannot reshuffle buildings, vendors, or dressing further down the hill.
export function remnants(world){
  const sites=[]
  corners(world,(f,nook)=>{
    const s={...nook,radius:reach[nook.kind]??nook.radius}
    const {id,kind,x,y,z,radius,angle,seed,flat}=s
    const r=rng(seed),before=world.faces
    const woven=['citrus','stalks','cabbage','peel'].includes(kind)
    const vessel=['pail','scraps','drum','enamel','pot','bowl'].includes(kind)
    let loose=0
    world.detail(flat?2:1,()=>{
      if(woven)basket(f,s,r)
      else if(vessel)bin(f,s,r)
      else heap(f,s,r)
      world.detail(3,()=>{ loose=scatter(f,s,rng(Math.imul(seed,0x9e3779b1))) })
    })
    if(!flat){
      // A stepped footprint follows a round container while preserving the
      // rectangular clearance checks used for unrotated street furniture.
      for(const [u,v] of [[1,.45],[.795,.795],[.45,1]]){
        world.block(x-radius*u,z-radius*v,x+radius*u,z+radius*v)
      }
    }
    sites.push({id,kind,x,y,z,radius,angle,flat,loose,faces:world.faces-before})
  })
  return sites
}
