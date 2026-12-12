import {simulate,updateSun} from './simulation.js'
import { streetAudio } from './audio.js'
import { Walker } from './nav.js'
import { create } from './create.js'
import { view } from './render/index.js'
import { software } from './render/fallback.js'
import { controls } from './controls.js'
import { streetMap } from './map.js'
import { preferences, progress, menu } from './ui.js'

async function boot() {
  const settings=preferences()
  const scene=document.getElementById('scene')
  const state=await create(new Date(),progress)
  const walker=new Walker(state.world)
  state.walker=walker
  const audio=streetAudio(state)
  window.addEventListener('pagehide',e=>{if(!e.persisted)audio.dispose()})
  let remote=null,inputs=[]
  const controller={
    orient(...args){if(remote)inputs.push(['orient',...args]);else walker.orient(...args)},
    update(...args){if(remote)inputs.push(['update',...args]);else walker.update(...args)},
    clear(){
      inputs=[]
      if(remote)inputs.push(['clear'])
      walker.speedX=walker.speedZ=walker.bob=0
    }
  }
  const steer=controls(controller,settings),map=streetMap(state.world,settings)
  let graphics,refresh=true,time=0,paused=false
  function date(value){refresh=updateSun(state,value)||refresh}
  function pose(engine=graphics){
    const eye=simulate(state,engine,settings,time,ui.second,refresh)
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
  date(ui.date)
  if(import.meta.hot){
    const key='shibati.devLocation'
    try {
      const saved=JSON.parse(sessionStorage.getItem(key))
      sessionStorage.removeItem(key)
      if(saved&&Date.now()-saved.savedAt<60000&&walker.valid(saved.x,saved.z)){
        Object.assign(walker,{x:saved.x,z:saved.z,y:walker.height(saved.x,saved.z)+1.58,yaw:saved.yaw,pitch:saved.pitch})
        time=saved.time;state.visit=saved.visit
      }
    }catch{/* Development reloads also work without access to sessionStorage. */}
    import.meta.hot.on('vite:beforeFullReload',()=>{
      try{sessionStorage.setItem(key,JSON.stringify({...walker.pose(),time,visit:state.visit,savedAt:Date.now()}))}catch{}
    })
  }
  const active=await backend(settings.gpu)
  if(settings.gpu&&active!=='webgpu')ui.unsupported()
  progress(1)
  function snapshot(){
    const {quality,gpu,people,tracing}=settings
    const value=ui.date
    const date=((value.getMonth()*31+value.getDate()-1)*24+value.getHours())*60+value.getMinutes()
    return {date,second:ui.second,time,quality,gpu,people,tracing}
  }
  function display(next){
    if(remote===next)return
    controller.clear()
    remote=next
    refresh=true
    document.body.classList.toggle('edited',!!next)
  }
  import('./session/editor.js').then(({install})=>install({state,walker,settings,snapshot,display})).catch(console.error)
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
    if(remote){
      remote.tick(snapshot(),inputs)
      inputs=[]
      const eye=walker.pose()
      map(eye)
      audio.update(eye)
    }else graphics.draw(pose(),time)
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
  console.error(error)
  const retry=document.createElement('button')
  retry.textContent=preferences().lang==='zh'?'重试':'Retry'
  retry.onclick=()=>location.reload()
  const loading=document.getElementById('loading')
  loading.style.pointerEvents='auto'
  loading.replaceChildren(retry)
})
