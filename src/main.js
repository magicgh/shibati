import { birds } from './birds.js'
import { streetAudio } from './audio.js'
import { updateDetails, motionProof } from './live/details.js'
import { animals } from './animals.js'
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
  const frameHost=import.meta.env.WALK_PREVIEW?globalThis.__walkFrame:null
  const options=frameHost?.options
  const settings=Object.assign(preferences(),options?.settings)
  const scene=document.getElementById('scene')
  const state=await create(new Date(),progress,options?.view)
  const walker=new Walker(state.world)
  if(options){
    state.visit=options.visit
    const p=options.view
    if(walker.valid(p.x,p.z)){
      Object.assign(walker,{x:p.x,z:p.z,y:walker.height(p.x,p.z)+1.58,yaw:p.yaw,pitch:p.pitch})
    }
  }
  state.walker=walker
  const audio=streetAudio(state)
  window.addEventListener('pagehide',e=>{if(!e.persisted)audio.dispose()})
  const steer=controls(walker,settings),map=streetMap(state.world,settings)
  let graphics,refresh=true,time=0,paused=false
  function date(value){
    const {index,hour,rain}=state.sky.climate
    state.setDate(value)
    const now=state.sky.climate
    refresh ||= index!==now.index||Math.floor(hour)!==Math.floor(now.hour)||(rain>.045)!==(now.rain>.045)
  }
  function pose(engine=graphics){
    state.gpuSkin=engine?.skin?.ready??false
    state.tracing=settings.tracing
    state.seconds=time
    state.clockSecond=ui.second
    const eye=walker.pose()
    if(settings.people)actors(state,time,eye,refresh)
    else {
      state.world.groups.length=state.staticCount
      state.feet=[]
      state.soles=[]
      walker.crowd=null
      state.people=[]
    }
    inventory(state)
    household(state,time,eye)
    animals(state,time,eye)
    birds(state,time,eye)
    updateDetails(state,time,eye)
    refresh=false
    map(eye)
    audio.update(eye)
    return eye
  }
  function resize(){graphics?.resize(settings.quality)}
  async function backend(useGPU){
    let next
    try {
      next=await view(state,useGPU)
      next.resize(settings.quality)
      next.draw(pose(next),time)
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
      next.draw(pose(next),time)
    }
    scene.replaceChildren(next.canvas)
    graphics?.dispose()
    graphics=next
    return next.backend
  }
  const ui=menu(settings,{date,resize,backend,audio,people(){refresh=true}})
  if(options?.clock)ui.manual(...options.clock)
  date(ui.date)
  if(import.meta.hot){
    const key='shibati.devLocation'
    try {
      const saved=JSON.parse(sessionStorage.getItem(key))
      sessionStorage.removeItem(key)
      if(saved&&Date.now()-saved.savedAt<60000&&walker.valid(saved.x,saved.z)){
        Object.assign(walker,{x:saved.x,z:saved.z,y:walker.height(saved.x,saved.z)+1.58,yaw:saved.yaw,pitch:saved.pitch})
        time=saved.time;state.visit=saved.visit
        if(saved.manual)ui.manual(...saved.manual)
      }
    }catch{/* Development reloads also work without access to sessionStorage. */}
    import.meta.hot.on('vite:beforeFullReload',()=>{
      const d=ui.date
      const manual=settings.local?null:[d.getMonth(),d.getDate(),d.getHours()*60+d.getMinutes()]
      try{sessionStorage.setItem(key,JSON.stringify({...walker.pose(),time,manual,visit:state.visit,savedAt:Date.now()}))}catch{}
    })
  }
  const active=await backend(settings.gpu)
  if(settings.gpu&&active!=='webgpu')ui.unsupported()
  progress(1)
  const stop=(value=true)=>{paused=value}
  if(import.meta.env.WALK_PREVIEW){
    frameHost.ready({state,walker,settings,graphics,stop,proof:()=>motionProof(state.world,state.sky),draw:()=>graphics.draw(pose(),time)})
  }else{
    import('./session/editor.js').then(({install})=>install({state,walker,settings,ui,stop,audio})).catch(console.error)
  }
  let prev=performance.now(),nextDraw=prev
  function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden||paused)return
    if(now+.8<nextDraw)return
    const interval=1000/settings.fps
    nextDraw=Math.max(now,nextDraw+interval)
    const elapsed=Math.min(.35,(now-prev)/1000)
    const dt=Math.min(.1,elapsed)
    prev=now
    ui.tick(elapsed)
    time+=dt
    steer(dt)
    graphics.draw(pose(),time)
  }
  requestAnimationFrame(frame)
  document.addEventListener('visibilitychange',()=>{prev=nextDraw=performance.now();if(settings.local)ui.tick()})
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
  if(import.meta.env.WALK_PREVIEW)globalThis.__walkFrame.fail()
  console.error(error)
  const retry=document.createElement('button')
  retry.textContent=preferences().lang==='zh'?'重试':'Retry'
  retry.onclick=()=>location.reload()
  const loading=document.getElementById('loading')
  loading.style.pointerEvents='auto'
  loading.replaceChildren(retry)
})
