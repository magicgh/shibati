import {
  BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute,
  DataUtils, BufferAttribute, Float16BufferAttribute, StreamDrawUsage, Mesh, Sphere, Vector3
} from 'three/webgpu'
import { stride } from '../math.js'

const layouts = [
  ['position', 3, 0], ['faceNormal', 3, 3], ['surfaceUV', 3, 6],
  ['pigment', 3, 9], ['occlusion', 4, 12]
]

export function geometry(data, dynamic) {
  const geo = new BufferGeometry()
  const verts = new InterleavedBuffer(data, stride)
  // DynamicDrawUsage makes Three re-upload the entire allocation on
  // every render pass. Only upload the live prefix when upload() changes it.
  if (dynamic) verts.setUsage(StreamDrawUsage)
  for (const [name, size, offset] of layouts) {
    geo.setAttribute(name, new InterleavedBufferAttribute(verts, size, offset))
  }
  return indexed(geo,data.length/stride)
}

function packedGeometry(b,webgpu) {
  const geo=new BufferGeometry()
  const vertices=new InterleavedBuffer(b.xyzuv,6)
  geo.setAttribute('position',new InterleavedBufferAttribute(vertices,3,0))
  geo.setAttribute('surfaceUV',new InterleavedBufferAttribute(vertices,3,3))
  geo.setAttribute('faceNormal',new BufferAttribute(b.normals,4,true))
  geo.setAttribute('pigment',new BufferAttribute(b.colors,4,true))
  // WebGPU widens non-normalized Uint16Array inputs to uint32. Present
  // the same half bits through a float view there, or expand on legacy JS.
  let light
  if(webgpu&&typeof Float16Array==='undefined'){
    light=new BufferAttribute(Float32Array.from(b.light,DataUtils.fromHalfFloat),4)
  }else{
    light=new Float16BufferAttribute(0,4)
    light.array=webgpu?new Float16Array(b.light.buffer,b.light.byteOffset,b.light.length):b.light
    light.count=b.light.length/4
  }
  geo.setAttribute('occlusion',light)
  return indexed(geo,vertices.count)
}

function indexed(geo,count){
  const indices = count > 65535 ? new Uint32Array(count * 1.5) : new Uint16Array(count * 1.5)
  for (let i = 0, j = 0; i < count; i += 4) {
    indices[j++] = i; indices[j++] = i + 1; indices[j++] = i + 2
    indices[j++] = i; indices[j++] = i + 2; indices[j++] = i + 3
  }
  geo.setIndex(new BufferAttribute(indices, 1))
  return geo
}

// Model coordinates use positive z down the steps. Three uses negative z in front.
export function makeMesh(geo, material) {
  const mesh = new Mesh(geo, material)
  mesh.scale.z = -1
  mesh.layers.enable(1)
  mesh.matrixAutoUpdate = false
  mesh.updateMatrix()
  return mesh
}

export function streetscape(scene, world, material,webgpu=false) {
  const batches = []
  for (const g of world.groups.slice(0, world.staticCount ?? world.groups.length)) {
    const geo = g.packed?packedGeometry(g.packed,webgpu):geometry(g.buffer, false)
    geo.computeBoundingSphere()
    const mesh = makeMesh(geo, material)
    mesh.name = 'lane ' + g.x + '/' + g.z + '/' + g.lod
    scene.add(mesh)
    batches.push({mesh, group:g})
  }
  const ranges = [77, 36, 21, 11]
  return {
    cull(eye) {
      for (const {group:g,mesh} of batches) {
        mesh.visible = g.lod < 0 ||
          (g.x-eye.x)**2 + (g.z-eye.z)**2 <= (ranges[g.lod]+(g.radius??7.5))**2
      }
    },
    dispose() {
      batches.forEach(({mesh})=>{scene.remove(mesh);mesh.geometry.dispose()})
    }
  }
}

// One preallocated batch for nearby pedestrians and animated small objects.
export class MovingBatch {
  constructor(scene, material) {
    this.scene=scene
    this.material=material
    this.capacity=0
  }
  upload(groups) {
    let size=0
    for (const g of groups) size+=g.buffer.length
    if (size>this.capacity) {
      this.dispose()
      this.capacity = Math.max(65536,2**Math.ceil(Math.log2(size)))
      const geo=geometry(new Float32Array(this.capacity),true)
      geo.boundingSphere=new Sphere(new Vector3(),500)
      this.mesh=makeMesh(geo,this.material)
      this.mesh.frustumCulled=false
      this.mesh.name='street life'
      this.scene.add(this.mesh)
      this.vertexBuffer=geo.getAttribute('position').data
    }
    if(!this.mesh)return
    this.mesh.visible=size>0
    if (!size)return
    const attr=this.vertexBuffer
    let k=0
    for(const g of groups) {attr.array.set(g.buffer,k);k+=g.buffer.length}
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,size)
    attr.needsUpdate=true
    this.mesh.geometry.setDrawRange(0,size/stride*1.5)
  }
  dispose(){
    if(this.mesh) {this.scene.remove(this.mesh);this.mesh.geometry.dispose();this.mesh=null}
    this.capacity=0
  }
}
