import { Walker } from './nav.js'
import { actors } from './people.js'
import { create } from './create.js'
import { view } from './render/index.js'
import { software } from './render/fallback.js'
import { inventory, household } from "./activity.js"
import { controls } from './controls.js'
import { streetMap } from './map.js'
import { preferences, progress, menu } from './ui.js'

async function boot() {
  const settings=preferences()
  const scene=document.getElementById('scene')
  const state=await create(new Date(),progress)
  const walker=new Walker(state.world)
  const steer=controls(walker),map=streetMap(state.world)
  let graphics,refresh=true,time=0,paused=false
  function date(value){
    const {index,hour,rain}=state.sky.climate
    state.setDate(value)
    const now=state.sky.climate
    refresh ||= index!==now.index||Math.floor(hour)!==Math.floor(now.hour)||(rain>.045)!==(now.rain>.045)
  }
  function pose(){
    const eye=walker.pose()
    if(settings.people)actors(state,time,eye,refresh)
    else {
      state.world.groups.length=state.staticCount
      state.feet=[]
      state.soles=[]
      state.people=[]
    }
    inventory(state)
    household(state,time,eye)
    refresh=false
    map(eye)
    return eye
  }
  function resize(){graphics?.resize(settings.quality)}
  async function backend(useGPU){
    let next
    try {
      next=await view(state,useGPU)
      next.resize(settings.quality)
      next.draw(pose(),time)
    }catch(error){
      console.warn('Renderer initialization failed',error)
      next?.dispose()
      if(graphics)return graphics.backend
      if(useGPU)return backend(false)
      if(navigator.gpu){
        try{next=await view(state,true)}catch{next=null}
      }else next=null
      if(!next)next=software(state)
      next.resize(settings.quality)
      next.draw(pose(),time)
    }
    scene.replaceChildren(next.canvas)
    graphics?.dispose()
    graphics=next
    return next.backend
  }
  const ui=menu(settings,{date,resize,backend,people(){refresh=true}})
  date(ui.date)
  const active=await backend(settings.gpu)
  if(settings.gpu&&active!=='webgpu')ui.unsupported()
  progress(1)
  let prev=performance.now(),lastTime=prev
  function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden||paused)return
    const dt=Math.min(.1,(now-prev)/1000)
    if(dt<.012)return
    prev=now
    if(now-lastTime>1000){ui.tick();lastTime=now}
    time+=dt
    steer(dt)
    graphics.draw(pose(),time)
  }
  requestAnimationFrame(frame)
  document.addEventListener('visibilitychange',()=>{prev=performance.now();ui.tick()})
  window.addEventListener('resize',resize)
  if(import.meta.env.DEV && new URLSearchParams(location.search).has('inspect')){
    window.walk={
      state,settings,walker,date,ui,backend,
      get graphics(){return graphics},
      stop(value=true){paused=value},
      render(at=time){time=at;graphics.draw(pose(),time)},
    }
  }
}
boot().catch(error=>{
  console.error(error)
  const retry=document.createElement('button')
  retry.textContent=preferences().lang==='zh'?'重试':'Retry'
  retry.onclick=()=>location.reload()
  const loading=document.getElementById('loading')
  loading.style.pointerEvents='auto'
  loading.replaceChildren(retry)
})
