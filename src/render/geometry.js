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

// Nearby pedestrians and animated small objects, copied each frame into
// chunks. Growing adds a chunk instead of reallocating the whole batch, which
// took 25-80 ms in one frame once it held 16-32 MB. Below full size the first
// chunk doubles, as the single buffer did, so a quiet street keeps a small
// one. A group may straddle two chunks: groups are made of whole quads, and
// so is a chunk.
const chunk=65532*stride
export class MovingBatch {
  constructor(scene,material,layer){
    this.scene=scene
    this.material=material
    this.layer=layer
    this.chunks=[]
    this.size=0
    this.fresh=null
  }
  // The first chunk, the only one for a single walker or a few quads.
  get mesh(){return this.chunks[0]?.mesh??null}
  get vertexBuffer(){return this.chunks[0]?.data??null}
  get room(){return this.chunks.reduce((n,{data})=>n+data.array.length,0)}
  grow(size){
    const [first,...rest]=this.chunks
    if(rest.length||first?.data.array.length===chunk)return this.add(chunk)
    if(first){this.scene.remove(first.mesh);first.mesh.geometry.dispose();this.chunks=[]}
    this.add(Math.min(chunk,Math.max(65536,2**Math.ceil(Math.log2(size)))))
  }
  add(length){
    const geo=geometry(new Float32Array(length),true)
    geo.boundingSphere=new Sphere(new Vector3(),500)
    const mesh=makeMesh(geo,this.material)
    if(this.layer!==undefined)mesh.layers.set(this.layer)
    mesh.frustumCulled=false
    mesh.name='street life'
    geo.setDrawRange(0,0)
    this.scene.add(mesh)
    this.chunks.push(this.fresh={mesh,data:geo.getAttribute('position').data})
  }
  upload(groups){
    let size=0
    for(const g of groups)size+=g.buffer.length
    // Past three quarters of the last chunk, the batch grows on a frame whose
    // load did not.
    const last=this.chunks.at(-1)?.data.array.length??0
    const ahead=size>this.room-last/4&&size<=this.size
    this.size=size
    if(ahead)this.grow(this.room+1)
    while(this.room<size)this.grow(size)
    let p=0
    for(const {buffer} of groups)for(let from=0;from<buffer.length;){
      const c=p/chunk|0,at=p-c*chunk,n=Math.min(buffer.length-from,chunk-at)
      this.chunks[c].data.array.set(n<buffer.length?buffer.subarray(from,from+n):buffer,at)
      from+=n;p+=n
    }
    this.chunks.forEach((entry,c)=>{
      const {mesh,data}=entry,used=Math.min(data.array.length,Math.max(0,size-c*chunk))
      mesh.material=this.material
      // A new chunk is drawn once even if empty, which creates its GPU buffers.
      mesh.visible=used>0||entry===this.fresh
      mesh.geometry.setDrawRange(0,used/stride*1.5)
      if(!used)return
      data.clearUpdateRanges()
      data.addUpdateRange(0,used)
      data.needsUpdate=true
    })
    this.fresh=null
  }
  dispose(){
    for(const {mesh} of this.chunks){this.scene.remove(mesh);mesh.geometry.dispose()}
    this.chunks=[]
    this.size=0
    this.fresh=null
  }
}
