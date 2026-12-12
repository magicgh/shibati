import {rng} from './math.js'
import {corners} from './remnants/ground.js'
import {basket} from './remnants/baskets.js'
import {bin} from './remnants/bins.js'
import {heap, scatter} from './remnants/sweep.js'

// Called after the barrows and stalls. Isolate random streams so changes to
// trash cannot reshuffle buildings, vendors, or dressing further down the hill.
export function remnants(world){
  const sites=[]
  corners(world,(f,s)=>{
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
