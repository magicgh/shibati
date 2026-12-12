import { packGroups, shadowGroups } from './packed.js'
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
    const groups=packGroups(world.groups)
    const transfer=groups.flatMap(g=>Object.values(g.packed).map(a=>a.buffer))
    self.postMessage({tex,shadow,contact,groups},[...transfer,shadow.map.buffer,contact.pixels.buffer,contact.water.buffer])
    // Send the raster scene first. BVH construction and diffuse gathering
    // continue off the UI thread, in parallel with shader compilation.
    // The phone keeps only structural geometry for subsequent sun updates
    // and ray queries. Relinquish the full vertex arrays before BVH work.
    if(world.compact){
      world.groups=world.groups.filter(g=>{
        if(g.lod===0)return true
        g.buffer.buffer.transferToFixedLength?.(0)
        return false
      })
    }
    const tree=traceTree(world)
    const compactShadows=shadowGroups(world.groups)
    if(world.compact)for(const g of world.groups)g.buffer.buffer.transferToFixedLength?.(0)
    world.groups=compactShadows
    if(tree){
      const {nodes,tris}=tree
      self.postMessage({tree:{nodes,tris}},[nodes.buffer,tris.buffer])
      const diffuse=bounceField(world,tree,contact.rect,contact.rect.cols,contact.rect.rows,world.compact?4:10)
      self.postMessage({diffuse},[diffuse.pixels.buffer])
    }
  } else {
    const shadow=lightMap(world,tex,data.A,data.B,size)
    self.postMessage({shadow,id:data.id},[shadow.map.buffer])
  }
}
