import { Rig } from './humanRig.js'
import { build } from './humanBuilder.js'

self.onmessage=({data:{id,profile,lod}})=>{
  const rig=new Rig(profile,lod,build)
  const transfer=[rig.rest.buffer,rig.shared.buffer,rig.group.buffer.buffer]
  for(const {target} of rig.parts)if(target)transfer.push(target.buffer)
  self.postMessage({id,rig},transfer)
}
