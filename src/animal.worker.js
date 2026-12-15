import { AnimalRig } from './animalRig.js'
import { feathers } from './sparrow/mesh.js'

// Meshes travel back as transferred buffers. A rig leaves its copy of the
// home behind and the caller attaches the live one.
self.onmessage=({data:{id,home,lod,night,bird}})=>{
  const model=bird?feathers(...bird):new AnimalRig(home,lod,night)
  delete model.home
  const buffers=new Set([model.rest.buffer])
  if(model.previous)buffers.add(model.previous.buffer)
  if(model.group)buffers.add(model.group.buffer.buffer)
  for(const {target,open} of model.parts){
    if(target)buffers.add(target.buffer)
    if(open)buffers.add(open.buffer)
  }
  self.postMessage({id,model},[...buffers])
}
