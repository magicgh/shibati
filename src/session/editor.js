import placementSource from '../additions.js?raw'
import {expectation,shortContext} from './intent.js'
import {recipe,prepareLayer} from './layer.js'
import {providers} from './providers.js'
import {panel} from './panel.js'
import {observe} from './look.js'
import {requestEdit,applyEdits} from './model.js'
import {sources,compile,resources,trial} from './harness.js'

const preferences='shibati.tab.api',current='shibati.tab.scene'
function read(key){
  try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}
}
function save(key,value){
  try{
    if(value)sessionStorage.setItem(key,JSON.stringify(value))
    else sessionStorage.removeItem(key)
    return true
  }catch{return false}
}
export function install({state,walker,settings,ui,stop,audio}){
  const p=panel()
  const resetButton=document.getElementById('resetEdit')
  const original=state.world.solids
  function setLayer(layer){
    state.extra=layer
    resetButton.hidden=!layer
    state.world.solids=layer?original.concat(layer.solids):original
    state.people=null
    walker.crowd=null
  }
  resetButton.onclick=reset
  let active=null,job=null,lang=settings.lang,text=p.translate(lang),location=null
  const useLanguage=next=>{
    if(next!==lang){lang=next;text=p.translate(lang)}
  }
  new MutationObserver(()=>{if(!active)useLanguage(settings.lang)})
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  const config=()=>({provider:p.apiProvider.value,base:p.apiBase.value.trim(),key:p.apiKey.value.trim(),model:p.apiModel.value.trim()})
  const values=read(preferences)
  p.apiProvider.value=values&&Object.hasOwn(providers,values.provider)?values.provider:values?'compatible':'openai'
  p.apiBase.value=providers[p.apiProvider.value]
  if(values){
    p.apiBase.value=values.base??''
    p.apiKey.value=values.key??''
    p.apiModel.value=values.model??''
  }
  const configured=()=>Object.values(config()).every(Boolean)
  const credentials=[p.apiBase,p.apiKey,p.apiModel]
  function persist(){
    p.clearKey.hidden=!p.apiKey.value
    p.apiError.textContent=save(preferences,config())?'':text.storage
  }
  // A provider change or host edit must never carry the previous key to
  // a new endpoint. Only the selected provider lives in this tab.
  p.apiProvider.onchange=()=>{
    p.apiBase.value=providers[p.apiProvider.value]
    p.apiKey.value=p.apiModel.value=''
    persist()
  }
  p.apiBase.addEventListener('input',()=>{p.apiKey.value=''})
  credentials.forEach(input=>input.addEventListener('input',persist))
  p.clearKey.hidden=!p.apiKey.value
  p.btn.setAttribute('aria-pressed','false')
  p.clearKey.onclick=()=>{
    p.apiKey.value=''
    persist()
    p.apiKey.focus()
  }
  function openApi(){
    if(job||p.apiOptions.open)return
    p.apiOptions.showModal()
    credentials.find(f=>!f.value.trim())?.focus()
  }
  p.openApi.onclick=openApi
  p.closeApi.onclick=()=>p.apiOptions.close()
  p.saveApi.onclick=()=>{
    persist()
    if(!p.apiError.textContent){
      if(configured())p.editError.textContent=''
      p.apiOptions.close()
    }
  }
  p.apiOptions.onclick=e=>{
    if(e.target!==p.apiOptions)return
    const r=p.apiOptions.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)p.apiOptions.close()
  }
  p.apiOptions.onclose=()=>{if(p.el.open)p.editPrompt.focus()}
  function show(){
    if(!p.el.open){
      p.btn.classList.remove('unread')
      p.el.showModal()
      p.resize()
      active?.send('pause')
    }
  }
  p.editPrompt.addEventListener('input',()=>{
    p.editError.textContent=''
    if(!job&&configured()&&!import.meta.env.DEV&&p.editPrompt.value.length>12&&!shortContext(p.editPrompt.value))
      void sources().catch(()=>{})
  })
  const cancel=()=>job?.abort()
  p.btn.onclick=show
  p.el.addEventListener('close',()=>{active?.send('resume');active?.frame.focus()})
  p.el.addEventListener('click',event=>{
    if(event.target!==p.el)return
    const r=p.el.getBoundingClientRect()
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)p.el.close()
  })
  p.cancelEdit.onclick=cancel
  function editing(value){
    p.el.setAttribute('aria-busy',String(value))
    p.btn.setAttribute('aria-busy',String(value))
    p.openApi.disabled=value
    p.editPrompt.disabled=p.applyEdit.disabled=p.clearKey.disabled=value
    for(const f of [...credentials,p.apiProvider])f.disabled=value
    p.editSteps.hidden=!value
    p.cancelEdit.hidden=!value
    p.applyEdit.hidden=value
    p.resize()
  }
  function reset(){
    if(job)job.abort()
    setLayer(null)
    if(location&&walker.valid(location.x,location.z)){
      const {x,z,yaw,pitch}=location
      Object.assign(walker,{x,z,yaw,pitch,y:walker.height(x,z)+1.58,speedX:0,speedZ:0})
    }
    p.editError.textContent=''
    p.btn.classList.remove('unread')
    save(current,null)
    active?.dispose()
    active=location=null
    p.btn.hidden=false
    p.btn.setAttribute('aria-pressed','false')
    document.body.classList.remove('edited')
    useLanguage(settings.lang)
    stop(false)
    p.el.close()
  }
  const progress=(phase,value)=>{
    p.editStage.textContent=text[phase]
    p.editPercent.textContent=Math.round(value*100)+'%'
    p.editProgress.value=value
  }
  async function start(restoring=null){
    if(job)return
    if(!restoring){
      if(!p.editPrompt.value.trim()){p.editPrompt.focus();return}
      if(!configured()){
        p.editError.textContent=text.missing
        p.editPrompt.focus()
        return
      }
      if(!save(preferences,config())){p.editError.textContent=text.storage;return}
    }
    p.btn.classList.remove('unread')
    p.el.close()
    job=new AbortController()
    const {signal}=job
    editing(true)
    const deadline=setTimeout(()=>job?.abort('timeout'),150000)
    let trialView=null,legalMessage=false
    p.editError.textContent=''
    try{
      progress('project',.01)
      const date=ui.date
      const view=restoring?.view??observe({...state.world,solids:original},location??walker.pose())
      view.aspect=innerWidth/Math.max(1,innerHeight)
      const prompt=p.editPrompt.value
      const expect=restoring?.expect??expectation(prompt)
      const visit=restoring?.visit??state.visit
      const clock=restoring?restoring.clock:settings.local?null:[date.getMonth(),date.getDate(),date.getHours()*60+date.getMinutes()]
      const quick=restoring?restoring.patches?.every(p=>p.path==='src/additions.js'):shortContext(prompt)
      let files=quick?{'src/additions.js':placementSource}:await sources()
      signal.throwIfAborted()
      const external=restoring||shortContext(prompt)?null:resources()
      external?.catch(()=>{})
      let patches=restoring?.patches
      if(!restoring){
        legalMessage=true
        const response=await requestEdit({...config(),files,lang,view,prompt:p.editPrompt.value,signal,
          onProgress:(phase,value)=>progress(phase,value*.83)})
        patches=response.patches
      }
      progress('check',.76)
      let scene=applyEdits(files,patches,lang)
      legalMessage=false
      expect.additions=patches.every(p=>p.path==='src/additions.js'||!Object.hasOwn(files,p.path))
      const items=recipe(files,scene,patches)
      if(items){
        progress('test',.9)
        const layer=prepareLayer(state,view,items,expect)
        const here=restoring?view:(location??walker.pose())
        const previous=state.world.solids
        state.world.solids=original.concat(layer.solids)
        let valid
        try{valid=walker.valid(here.x,here.z)}finally{state.world.solids=previous}
        if(!valid)throw Error('position')
        signal.throwIfAborted()
        if(!save(current,{patches,view,visit,clock,expect}))throw Error('storage')
        if(restoring){
          state.visit=visit
          if(clock)ui.manual(...clock)
        }
        setLayer(layer)
        if(active||restoring){
          const {x,z,yaw,pitch}=here
          Object.assign(walker,{x,z,yaw,pitch,y:walker.height(x,z)+1.58,speedX:0,speedZ:0})
        }
        active?.dispose()
        active=location=null
        document.body.classList.remove('edited')
        p.btn.hidden=false
        p.btn.setAttribute('aria-pressed','true')
        stop(false)
        progress('done',1)
        p.editPrompt.value=''
        if(!restoring&&!p.el.open)p.btn.classList.add('unread')
        return
      }
      if(quick){
        files=await sources()
        scene=applyEdits(files,patches,lang)
      }
      progress('compile',.79)
      const [{output,dependencies},assets]=await Promise.all([compile(scene,signal),external??resources()])
      const used=new Set(['index.html',...dependencies])
      if(patches.some(change=>!used.has(change.path)&&!scene['index.html'].includes(change.path)))throw Error('unwired')
      progress('trial',.89)
      const {quality,gpu,people,tracing,sensitivity,bob,fps,local}=settings
      const options={view,visit,clock,expect,settings:{lang,quality,gpu,people,tracing,sensitivity,bob,fps,local}}
      trialView=await trial({output,markup:scene['index.html'],...assets},options,signal,{
        test(){progress('test',.97)},
        api(){if(active===trialView)openApi()},
        reset(){if(active===trialView)reset()},
        lost(){
          if(active&&active===trialView){
            reset();show();p.editError.textContent=text.failed
          }
        },
        pose(next,nextLanguage,modal){
          if(!active||active!==trialView)return
          location=next
          p.btn.hidden=modal
          useLanguage(nextLanguage)
        }
      })
      signal.throwIfAborted()
      if(!save(current,{patches,view,visit,clock,expect}))throw Error('storage')
      setLayer(null)
      const previous=active
      active=trialView
      // The requested change stays anchored at the submitted view, but
      // the viewer may have continued walking while it was compiled.
      const here=restoring?view:(location??walker.pose())
      location=here
      active.send({restore:{x:here.x,z:here.z,pitch:here.pitch,yaw:here.yaw}})
      stop(true)
      void audio.enable(false)
      const sound=document.getElementById('sound')
      sound.checked=false
      document.body.classList.add('edited')
      p.btn.setAttribute('aria-pressed','true')
      active.frame.classList.add('live')
      active.frame.tabIndex=0
      previous?.dispose()
      progress('done',1)
      p.editPrompt.value=''
      if(!p.el.open)active.frame.focus()
      if(!restoring&&!p.el.open)p.btn.classList.add('unread')
    }catch(error){
      trialView?.dispose()
      if(signal.aborted&&signal.reason!=='timeout')return
      if(restoring)save(current,null)
      const message=signal.reason==='timeout'||error?.message==='timeout'?text.timeout:
        restoring?text.expired:legalMessage&&error instanceof Error?error.message:
        ['storage','unwired','still','position','detail','lighting'].includes(error?.message)?text[error.message]:text.failed
      p.editError.textContent=message+(error?.where?' · '+error.where:'')
      if(!p.el.open)p.btn.classList.add('unread')
    }finally{
      clearTimeout(deadline)
      job=null
      editing(false)
    }
  }
  p.applyEdit.onclick=()=>start()
  p.editPrompt.onkeydown=event=>{
    if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
      event.preventDefault()
      void start()
    }
  }
  const snapshot=read(current)
  if(snapshot)void start(snapshot)
}
