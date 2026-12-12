import { StorageTexture, HalfFloatType, Vector2 } from 'three/webgpu'
import { uniform, texture, vec2, vec3, float, If, abs, max, smoothstep, clamp, mix } from 'three/tsl'
import kernel from './indirect.wgsl?raw'

// Keep the trace pass at a lower spatial rate than the main 4K raster pass.
// Only the indirect component is reconstructed. Architectural detail, the
// material normals and all lettering remain at the full pixel resolution.
export function pathLight(renderer,state,u){
  if(!renderer.backend.isWebGPUBackend)return null
  const backend=renderer.backend,device=backend.device
  const result=new StorageTexture(1,1)
  result.type=HalfFloatType
  result.generateMipmaps=false
  const active=uniform(0),pixel=uniform(new Vector2())
  const info={ready:false,frames:0,triangles:0,nodes:0,width:0,height:0}
  let pipeline,history,geometry,hierarchy,frame,bind,input,output,failed=false,disposed=false
  let width=1,height=1,tick=0,prevDate=NaN,prevView
  const data=new Float32Array(52+64)
  const code=device.createShaderModule({label:'Street rays',code:kernel})
  device.createComputePipelineAsync({
    label:'Indirect light and puddle reflections',layout:'auto',compute:{module:code,entryPoint:'main'}
  }).then(p=>{if(!disposed)pipeline=p}).catch(error=>{
    failed=true
    if(!disposed)console.warn('WebGPU indirect light unavailable',error)
  })
  function upload(src,label){
    const buffer=device.createBuffer({label,size:src.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST})
    device.queue.writeBuffer(buffer,0,src)
    return buffer
  }
  function camera(eye){
    const s=Math.sin(eye.yaw),c=Math.cos(eye.yaw),p=Math.sin(eye.pitch),q=Math.cos(eye.pitch)
    const {x:w,y:h}=u.resolution.value,f=2*u.angles.value.z
    data.set([eye.x,eye.y,eye.z,0, c,0,-s,w/f, -s*p,q,-c*p,h/f, s*q,p,c*q,0])
  }
  function draw(target,eye){
    const tree=state.tree
    if(failed||!pipeline||!tree||state.tracing===false){
      active.value=0
      prevDate=NaN
      return
    }
    if(!geometry){
      if(Math.max(tree.tris.byteLength,tree.nodes.byteLength)>device.limits.maxStorageBufferBindingSize){
        failed=true
        return
      }
      hierarchy=upload(tree.nodes,'BVH bounds')
      geometry=upload(tree.tris,'Street triangles')
      frame=device.createBuffer({label:'Street view',size:data.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
      info.triangles=tree.tris.length/12
      info.nodes=tree.nodes.length/8
    }
    const source=backend.get(target.texture).texture
    if(!source)return
    if(!history){
      history=device.createTexture({
        label:'Last indirect light',size:[width,height],format:'rgba16float',
        usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST,
      })
    }
    renderer.initTexture(result)
    const dst=backend.get(result).texture
    if(!bind||input!==source||output!==dst){
      input=source
      output=dst
      bind=device.createBindGroup({
        layout:pipeline.getBindGroupLayout(0),
        entries:[
          {binding:0,resource:{buffer:hierarchy}}, {binding:1,resource:{buffer:geometry}},
          {binding:2,resource:{buffer:frame}}, {binding:3,resource:source.createView()},
          {binding:4,resource:history.createView()}, {binding:5,resource:dst.createView()}
        ],
      })
    }
    camera(eye)
    const sky=state.sky,c=sky.climate,day=c.index+c.hour/24
    const valid=prevView!==undefined&&Math.abs(day-prevDate)<.0015&&
      Math.hypot(prevView.x-eye.x,prevView.z-eye.z,prevView.y-eye.y)<.71&&
      Math.cos(prevView.yaw-eye.yaw)>.87&&Math.abs(prevView.pitch-eye.pitch)<.43
    data.set(sky.ambient,32); data[35]=c.rain
    data.set(sky.sun,36); data[39]=sky.flux
    data.set(sky.sunPower,40)
    data.set(sky.horizon,44); data[47]=c.pools
    data.set([tick++,Number(valid),u.time.value,0],48)
    data.set(sky.power,52)
    device.queue.writeBuffer(frame,0,data)
    const cmd=device.createCommandEncoder({label:'Trace secondary rays'})
    const pass=cmd.beginComputePass()
    pass.setPipeline(pipeline)
    pass.setBindGroup(0,bind)
    pass.dispatchWorkgroups(Math.ceil(width/8),Math.ceil(height/8))
    pass.end()
    cmd.copyTextureToTexture({texture:dst},{texture:history},[width,height])
    device.queue.submit([cmd.finish()])
    data.copyWithin(16,0,16)
    prevView={...eye}
    prevDate=day
    active.value=1
    info.ready=true
    info.frames++
  }
  return {
    info,active,
    // Reconstruct indirect lighting without blurring across edges.
    apply(color,uv,range){
      If(active.greaterThan(.5).and(range.lessThan(32)),()=>{
        const sum=vec3(0).toVar(),weight=float(.0001).toVar()
        for(const [x,y,w] of [[0,0,2.6],[-.87,-.19,1],[.87,.19,1],[-.19,.87,1],[.19,-.87,1]]){
          const tap=texture(result,uv.add(pixel.mul(vec2(x,y)))).level(0)
          const diff=abs(abs(tap.a).sub(range)).div(range.mul(.026).add(.022))
          const k=smoothstep(.071,1.63,diff).oneMinus().mul(w)
          weight.addAssign(k)
          sum.addAssign(tap.rgb.mul(k))
        }
        color.assign(max(color.mul(.48),color.add(sum.div(weight))))
      })
    },
    draw(target,eye){
      try{draw(target,eye)}catch(e){
        if(!failed)console.warn('Street ray pass failed',e)
        failed=true
        active.value=0
      }
    },
    resize(w,h){
      const factor=Math.min(.54,1024/Math.max(w,h))
      const x=Math.ceil(w*factor),y=Math.ceil(h*factor)
      if(x===width&&y===height)return
      width=x;height=y;info.width=x;info.height=y
      pixel.value.set(1/width,1/height)
      result.setSize(width,height)
      history?.destroy()
      history=bind=input=output=null
      prevDate=NaN
    },
    dispose(){
      disposed=true
      result.dispose()
      for(const b of [geometry,hierarchy,frame,history])b?.destroy()
    }
  }
}
