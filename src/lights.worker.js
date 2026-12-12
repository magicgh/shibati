import {traceTree,bounceField} from './traceTree.js'
import { contactField } from './contact.js'
import { materials } from './mats.js'
import { bake, lightMap } from './lighting.js'

let tex, world, size
self.onmessage = ({data}) => {
  if(data.resolution) {
    tex=materials(data.resolution)
  } else if(data.world) {
    world=data.world
    size=data.size
    const shadow=bake(world,tex,size,data.samples,data.sky)
    const contact=contactField(world,data.fieldSize)
    self.postMessage({tex,shadow,contact,groups:world.groups},[shadow.map.buffer,contact.pixels.buffer,contact.water.buffer])
    // Send the raster scene first. BVH construction and diffuse gathering
    // continue off the UI thread, in parallel with shader compilation.
    const tree=traceTree(world)
    if(tree){
      const {nodes,tris}=tree
      self.postMessage({tree:{nodes,tris}},[nodes.buffer,tris.buffer])
      const diffuse=bounceField(world,tree,contact.rect)
      self.postMessage({diffuse},[diffuse.pixels.buffer])
    }
  } else {
    const shadow=lightMap(world,tex,data.A,data.B,size)
    self.postMessage({shadow,id:data.id},[shadow.map.buffer])
  }
}
