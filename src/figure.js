import { min, max, stride } from './math.js'
import { portrait, eyelids } from './model.js'
import { Rig } from './humanRig.js'
import { torso, arms, legs } from './humanClothes.js'
import { luggage } from './humanGear.js'

function build(part,person,lod){
  legs(part,person,lod)
  const waist=torso(part,person,lod)
  arms(part,person,lod)
  part('head',f=>portrait(f,person,lod===0,lod))
  if(lod===0)part('lids',f=>eyelids(f,person))
  luggage(part,person,lod)
  return waist
}

// Mesh buffers live as long as the corresponding visitor profile. A change
// of date, weather or visit creates a fresh profile and releases the old rig.
const cache=new WeakMap()
function humanGroup(person,pose,distance,lamps=[]){
  const lod=distance<4.5?0:distance<10.8?1:distance<19?2:3
  let levels=cache.get(person)
  if(!levels)cache.set(person,levels=[])
  // Release the most detailed buffers once the walker has left the area.
  if(lod>=2)levels[0]=null
  if(lod===3)levels[1]=null
  const rig=levels[lod]??=new Rig(person,lod,build)
  return rig.animate(person,pose,lamps)
}

// Preserve the immediate-mode builder for static previews.
function figure(factor,person,pose,distance){
  const group=humanGroup(person,pose,distance,factor.lamps)
  const chunk=factor.cell(group.x,group.z)
  if(chunk.n+group.n>chunk.buffer.length){
    const newBuffer=new Float32Array(max(chunk.n+group.n,chunk.buffer.length*2))
    newBuffer.set(chunk.buffer)
    chunk.buffer=newBuffer
  }
  chunk.buffer.set(group.buffer,chunk.n)
  chunk.minY=min(chunk.minY,group.minY)
  chunk.maxY=max(chunk.maxY,group.maxY)
  chunk.n+=group.n
  factor.faces+=group.n/(4*stride)
}
export { figure, humanGroup }
