import { Rig } from './humanRig.js'
import { build } from './humanBuilder.js'
import { attachKeys, faceShapes, keyBuffers } from './faceKeys.js'

// Every detail level is built here, so the frame never waits for a mesh.
// Facial shape keys rebuild the face once for each key and come along.
self.onmessage=({data:{id,profile,lod,keyed=true}})=>{
  const rig=new Rig(profile,lod,build)
  if(lod<=1&&keyed)attachKeys(rig,faceShapes(profile,lod))
  const transfer=[rig.rest.buffer,rig.shared.buffer,rig.group.buffer.buffer]
  for(const {target} of rig.parts)if(target)transfer.push(target.buffer)
  transfer.push(...keyBuffers(rig.keys))
  self.postMessage({id,rig},transfer)
}
