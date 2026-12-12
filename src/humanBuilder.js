import { workwear } from "./coolVendorClothes.js"
import { portrait, eyelids } from './model.js'
import { torso, arms, legs } from './humanClothes.js'
import { luggage } from './humanGear.js'

function build(part,person,lod){
  if(person.variant==null){
    person={variant:.5,trim:person.bag,sling:1,motif:0,hairStyle:0,
      feminine:person.style===1||person.style===4,cap:person.style===0||person.style===3,...person}
  }
  legs(part,person,lod)
  const waist=torso(part,person,lod)
  arms(part,person,lod)
  part('head',f=>portrait(f,person,lod===0,lod))
  if(lod===0)part('lids',(f,closed)=>eyelids(f,person,closed),null,0,0,true)
  luggage(part,person,lod)
  if(person.vendor)workwear(part,person,lod)
  return waist
}

export { build }
