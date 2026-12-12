import { Sphere, Vector3 } from 'three/webgpu'
import { geometry, makeMesh } from './geometry.js'
import { stride } from '../math.js'
import kernel from './skin.wgsl?raw'

const MAX_LIGHTS=24,header=28+MAX_LIGHTS*8
function frame(target,k,bone,x=0,y=0,z=0,p=0){
  target.set(bone.x,k);target[k+3]=x
  target.set(bone.y,k+4);target[k+7]=y
  target.set(bone.z,k+8);target[k+11]=z
  target.set(bone.p,k+12);target[k+15]=p
}

// Keep a resident copy of each rig at rest. Blink targets use the same
// vertex format, appended once, so animating a person only uploads matrices.
function resident(device,rig){
  let n=rig.rest.length
  const parts=rig.parts.map(({name,second,from,to,start,end,target})=>{
    const offset=n
    if(target)n+=target.length
    return {name,second,start:from??start,end:to??end,target,offset}
  })
  const raw=device.createBuffer({size:n*4,usage:GPUBufferUsage.STORAGE,mappedAtCreation:true,label:'Rest geometry'})
  const vertices=new Float32Array(raw.getMappedRange())
  vertices.set(rig.rest)
  let joint=0
  for(const part of parts){
    const {name,second,start,end,target,offset}=part
    if(target)vertices.set(target,offset)
    part.primary=joint++
    part.other=second?joint++:0
    part.tuck=Number(!!rig.waist&&(name.startsWith('thigh')||name==='hip'))
    for(let i=start;i<end;i+=stride){
      if(!second)vertices[i+13]=0
      vertices[i+14]=part.primary
      vertices[i+15]=target?(offset+i-start)/stride:part.other
    }
  }
  raw.unmap()
  const pose=new Float32Array(header+16*joint)
  const bones=device.createBuffer({size:pose.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST,label:'Joint palette'})
  return {raw,pose,parts,bones,tick:0,dispose(){raw.destroy();bones.destroy()}}
}

function update(record,group,offset){
  const {skeleton,rig,center,scale,shade,lamps}=group
  const {pose,parts}=record
  pose.set(center);pose[3]=scale
  if(rig.waist){
    const {rx,rz,hem}=rig.waist
    pose.set([rx,rz,hem],4)
    frame(pose,12,skeleton.hip)
  }
  const count=Math.min(lamps.length,MAX_LIGHTS)
  pose.set([offset,group.n/stride,count,group.animal?(rig.home.cat?.47:.44):0],8)
  for(let i=0;i<count;i++){
    const b=lamps[i],k=28+8*i
    pose.set(b.p,k)
    pose[k+3]=1/(b.r*b.r)
    pose[k+4]=b.warm*b.strength
    pose[k+5]=(1-b.warm)*b.strength
  }
  for(const {name,primary,second,other,target,tuck} of parts){
    const b=skeleton[name]
    frame(pose,header+16*primary,b,tuck,Number(name==='eyes'&&group.animal),name==='canopy'?1:shade,
      target?(b.amount||b.blink||0):0)
    if(second)frame(pose,header+16*other,skeleton[second])
  }
}

export function crowdSkin(renderer,scene,material,onlyLayer){
  if(!renderer.backend.isWebGPUBackend)return null
  const backend=renderer.backend,device=backend.device,cache=new Map()
  let mesh,capacity=0,frameNumber=0,output,pipeline,disposed=false
  const info={ready:false,frames:0,vertices:0,upload:0}
  const module=device.createShaderModule({label:'Pedestrian and animal skinning',code:kernel})
  device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}}).then(p=>{
    if(disposed)return
    pipeline=p;info.ready=true
  }).catch(e=>console.warn('Using CPU skinning',e))
  const remove=()=>{
    if(!mesh)return
    scene.remove(mesh)
    mesh.geometry.dispose()
    mesh=null
  }
  function allocate(size){
    const max=Math.min(device.limits.maxStorageBufferBindingSize,device.limits.maxBufferSize)
    const limit=Math.floor(max/(stride*4*4))*4
    if(size>limit)throw new RangeError('Crowd storage limit')
    remove()
    capacity=Math.min(limit,Math.max(16384,2**Math.ceil(Math.log2(size))))
    const geo=geometry(new Float32Array(capacity*stride),false)
    geo.boundingSphere=new Sphere(new Vector3(),1024)
    mesh=makeMesh(geo,material)
    if(onlyLayer!==undefined)mesh.layers.set(onlyLayer)
    mesh.name='Animated residents'
    mesh.frustumCulled=false
    scene.add(mesh)
    const attr=geo.getAttribute('position')
    // Register as storage before the render pass asks Three for this buffer.
    // Usage includes STORAGE and VERTEX, so no readback or CPU copy is needed.
    backend.createStorageAttribute(attr)
    output=backend.get(backend.getBufferAttribute(attr)).buffer
    for(const entry of cache.values())entry.binding=null
  }
  function upload(groups){
    frameNumber++
    let size=0
    for(const g of groups)size+=g.n/stride
    for(const [rig,entry] of cache)if(frameNumber-entry.tick>48){
      entry.dispose()
      cache.delete(rig)
    }
    if(size>capacity)allocate(size)
    if(mesh)mesh.visible=!!size
    if(!size)return
    const command=device.createCommandEncoder({label:'Pose pedestrians and animals'})
    const pass=command.beginComputePass()
    pass.setPipeline(pipeline)
    let offset=0,upload=0
    for(const g of groups){
      let record=cache.get(g.rig)
      if(!record){
        record=resident(device,g.rig)
        cache.set(g.rig,record)
      }
      record.tick=frameNumber
      update(record,g,offset)
      device.queue.writeBuffer(record.bones,0,record.pose)
      upload+=record.pose.byteLength
      record.binding??=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
        {binding:0,resource:{buffer:record.raw}},{binding:1,resource:{buffer:record.bones}},
        {binding:2,resource:{buffer:output}},
      ]})
      pass.setBindGroup(0,record.binding)
      pass.dispatchWorkgroups(Math.ceil(g.n/(stride*128)))
      offset+=g.n/stride
    }
    pass.end()
    device.queue.submit([command.finish()])
    mesh.geometry.setDrawRange(0,offset*1.5)
    info.frames++;info.vertices=size;info.upload=upload
  }
  return {
    info,
    get ready(){return info.ready},
    upload(groups){
      if(!info.ready)return
      try{upload(groups)}catch(failure){
        console.warn('Switching to CPU skinning',failure)
        info.ready=false
        remove()
      }
    },
    dispose(){
      disposed=true
      for(const record of cache.values())record.dispose()
      cache.clear()
      remove()
    },
    ...(import.meta.env.DEV?{read:async()=>{
      const count=info.vertices*stride*4
      if(count===0)return new Float32Array()
      const read=device.createBuffer({size:count,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
      const cmd=device.createCommandEncoder()
      cmd.copyBufferToBuffer(output,0,read,0,count)
      device.queue.submit([cmd.finish()])
      await read.mapAsync(GPUMapMode.READ)
      const bytes=new Float32Array(read.getMappedRange()).slice()
      read.unmap()
      read.destroy()
      return bytes
    }}:{})
  }
}
