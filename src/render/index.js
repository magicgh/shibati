import { crowdSkin } from './skin.js'
import { pathLight } from './trace.js'
import { foliage } from './canopy.js'
import { sunPass } from './sun.js'
import { particles } from "./particles.js"
import {
  WebGPURenderer, Scene, PerspectiveCamera, SphereGeometry, Mesh,
  LinearSRGBColorSpace, NoToneMapping
} from 'three/webgpu'
import { streetscape, MovingBatch } from './geometry.js'
import { uniforms, setSky, makeTextures, districtMaterial, skyMaterial } from './shading.js'
import { darkroom } from './post.js'
import { fovFor } from '../cpu.js'

export function bufferSize(w,h,quality,pixelRatio=devicePixelRatio) {
  const scale=quality==='4k' ? 3840/Math.max(w,h)
    :quality==='hd' ? Math.min(1,1280/Math.max(w,h))
    :Math.min(pixelRatio,3840/Math.max(w,h))
  return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))]
}

export async function view(state,gpu=false) {
  const canvas=document.createElement('canvas')
  const renderer=new WebGPURenderer({
    canvas,forceWebGL:!gpu,antialias:false,alpha:false,
    powerPreference:'high-performance'
  })
  renderer.outputColorSpace=LinearSRGBColorSpace
  renderer.toneMapping=NoToneMapping
  renderer.setPixelRatio(1)
  await renderer.init()

  const scene=new Scene(), camera=new PerspectiveCamera(63,1,.042,2240)
  const u=uniforms(),maps=makeTextures(state)
  const sunlight=sunPass(u,maps)
  const material=districtMaterial(u,maps)
  const world=streetscape(scene,state.world,material,renderer.backend.isWebGPUBackend)
  const trees=foliage(scene,u,maps,state.world)
  const skin=crowdSkin(renderer,scene,material)
  const walkers=new MovingBatch(scene,material)
  const dome=new Mesh(new SphereGeometry(1970,40,16),skyMaterial(u,maps))
  dome.frustumCulled=false
  dome.renderOrder=100
  scene.add(dome)
  const trace=pathLight(renderer,state,u)
  const post=darkroom(u,trace)
  const air=particles(scene,u,maps)
  let lastShadow=state.shadow,stock,display,edges,verge
  const backend=renderer.backend.isWebGPUBackend?'webgpu':'webgl'
  canvas.dataset.backend=backend
  return {
    canvas,backend,trace:trace?.info,skin,
    resize(quality) {
      const [w,h]=bufferSize(innerWidth,innerHeight,quality)
      renderer.setSize(w,h,false)
      post.resize(w,h)
      sunlight.resize(quality)
      camera.aspect=w/h
      camera.fov=fovFor(w/h)*180/Math.PI
      camera.updateProjectionMatrix()
      u.resolution.value.set(w,h)
    },
    draw(eye,t,update=true){
      if(lastShadow!==state.shadow) {
        maps.light.image.data=state.shadow.map
        maps.light.needsUpdate=true
        lastShadow=state.shadow
      }
      if(state.diffuse&&maps.diffuse.image.data!==state.diffuse.pixels){
        const {pixels,width,height}=state.diffuse
        maps.diffuse.image={data:pixels,width,height}
        maps.diffuse.needsUpdate=true
      }
      u.trace.value=state.tracing===false||!state.diffuse?0:1
      setSky(u,state.sky,state.shadow)
      u.eye.value.set(eye.x,eye.y,eye.z)
      u.angles.value.set(Math.sin(eye.pitch),Math.cos(eye.pitch),.5*canvas.height/Math.tan(camera.fov*Math.PI/360))
      u.time.value=t
      u.count.value=Math.min(state.feet?.length||0, u.people.length)
      for(let i=0;i<u.count.value;i++){
        u.people[i].fromArray(state.feet[i])
        for(let k=2*i;k<2*i+2;k++)u.soles[k].fromArray(state.soles?.[k]||[-999,0,-999,1])
      }
      camera.position.set(eye.x,eye.y,-eye.z)
      camera.rotation.set(eye.pitch,-eye.yaw,0,'YXZ')
      dome.position.copy(camera.position)
      if(stock!==state.stock) {
        stock=state.stock
        display?.dispose()
        display=streetscape(scene,stock,material)
        if(edges!==stock.edges){
          edges=stock.edges
          verge?.dispose()
          verge=streetscape(scene,{groups:edges},material)
        }
      }
      world.cull(eye)
      trees.cull(eye)
      display?.cull(eye)
      verge?.cull(eye)
      if(update){
        const groups=state.world.groups.slice(state.staticCount)
        if(skin){
          skin.upload(groups.filter(g=>g.rig))
          walkers.upload(groups.filter(g=>!g.rig))
        }else walkers.upload(groups)
      }
      air.draw(state,t,eye)
      sunlight.render(renderer,scene,eye,state.sky)
      post.render(renderer,scene,camera,eye)
    },
    dispose(){
      post.dispose()
      sunlight.dispose()
      walkers.dispose()
      skin?.dispose()
      trees.dispose()
      air.dispose()
      world.dispose()
      display?.dispose()
      verge?.dispose()
      material.dispose()
      dome.geometry.dispose()
      dome.material.dispose()
      for(const map of Object.values(maps))if(!map.isRenderTargetTexture)map.dispose()
      renderer.dispose()
    }
  }
}
