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
  let active=null,job=null,lang=settings.lang,text=p.translate(lang),location=null
  const useLanguage=next=>{
    if(next!==lang){lang=next;text=p.translate(lang)}
  }
  new MutationObserver(()=>{if(!active)useLanguage(settings.lang)})
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  const config=()=>({base:p.apiBase.value.trim(),key:p.apiKey.value.trim(),model:p.apiModel.value.trim()})
  const values=read(preferences)
  if(values){
    p.apiBase.value=values.base??''
    p.apiKey.value=values.key??''
    p.apiModel.value=values.model??''
  }
  const configured=()=>Object.values(config()).every(Boolean)
  const credentials=[p.apiBase,p.apiKey,p.apiModel]
  function persist(){
    p.clearKey.hidden=!p.apiKey.value
    if(!save(preferences,config()))p.editError.textContent=text.storage
  }
  credentials.forEach(input=>input.addEventListener('input',persist))
  p.clearKey.hidden=!p.apiKey.value
  p.btn.setAttribute('aria-pressed','false')
  p.clearKey.onclick=()=>{
    p.apiKey.value=''
    p.apiOptions.open=true
    persist()
    p.apiKey.focus()
  }
  function show(){
    if(!p.el.open){
      p.apiOptions.open=!configured()
      p.editError.textContent=''
      p.el.showModal()
      active?.send('pause')
    }
  }
  const cancel=()=>job?.abort()
  p.btn.onclick=show
  p.closeEdit.onclick=()=>{cancel();p.el.close()}
  p.el.addEventListener('cancel',cancel)
  p.el.addEventListener('close',()=>{active?.send('resume');active?.frame.focus()})
  p.el.addEventListener('click',event=>{
    if(event.target!==p.el||job)return
    const r=p.el.getBoundingClientRect()
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)p.el.close()
  })
  p.cancelEdit.onclick=cancel
  function editing(value){
    p.el.setAttribute('aria-busy',String(value))
    p.editPrompt.disabled=p.applyEdit.disabled=p.clearKey.disabled=value
    for(const f of credentials)f.disabled=value
    p.editSteps.hidden=p.cancelEdit.hidden=!value
    p.resetEdit.hidden=!active||value
    if(value)p.apiOptions.open=false
  }
  function reset(){
    save(current,null)
    active?.dispose()
    active=location=null
    p.btn.hidden=false
    p.btn.setAttribute('aria-pressed','false')
    document.body.classList.remove('edited')
    p.resetEdit.hidden=true
    useLanguage(settings.lang)
    stop(false)
    p.el.close()
  }
  p.resetEdit.onclick=reset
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
        p.apiOptions.open=true
        credentials.find(f=>!f.value.trim())?.focus()
        return
      }
      if(!save(preferences,config())){p.editError.textContent=text.storage;return}
    }
    show()
    job=new AbortController()
    const {signal}=job
    editing(true)
    const deadline=setTimeout(()=>job?.abort('timeout'),150000)
    let trialView=null,legalMessage=false
    p.editError.textContent=''
    try{
      progress('project',.01)
      const date=ui.date
      const view=restoring?.view??observe(state.world,location??walker.pose())
      const visit=restoring?.visit??state.visit
      const clock=restoring?restoring.clock:settings.local?null:[date.getMonth(),date.getDate(),date.getHours()*60+date.getMinutes()]
      const files=await sources()
      signal.throwIfAborted()
      const external=resources()
      external.catch(()=>{})
      let patches=restoring?.patches
      if(!restoring){
        legalMessage=true
        const response=await requestEdit({...config(),files,lang,view,prompt:p.editPrompt.value,signal,
          onProgress:(phase,value)=>progress(phase,value*.83)})
        patches=response.patches
      }
      progress('check',.76)
      const scene=applyEdits(files,patches,lang)
      legalMessage=false
      progress('compile',.79)
      const [{output,dependencies},assets]=await Promise.all([compile(scene,signal),external])
      const used=new Set(['index.html',...dependencies])
      if(patches.some(change=>!used.has(change.path)&&!scene['index.html'].includes(change.path)))throw Error('unwired')
      progress('trial',.89)
      const {quality,gpu,people,tracing,sensitivity,bob,fps,volume,local}=settings
      const options={view,visit,clock,settings:{lang,quality,gpu,people,tracing,sensitivity,bob,fps,volume,local}}
      trialView=await trial({output,markup:scene['index.html'],...assets},options,signal,{
        test(){progress('test',.97)},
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
      if(!save(current,{patches,view,visit,clock}))throw Error('storage')
      const previous=active
      active=trialView
      location=view
      stop(true)
      void audio.enable(false)
      const sound=document.getElementById('sound')
      if(sound.checked){sound.checked=false;document.getElementById('gainRow').hidden=true}
      document.body.classList.add('edited')
      p.btn.setAttribute('aria-pressed','true')
      active.frame.classList.add('live')
      active.frame.tabIndex=0
      previous?.dispose()
      progress('done',1)
      p.editPrompt.value=''
      p.el.close()
    }catch(error){
      trialView?.dispose()
      if(signal.aborted&&signal.reason!=='timeout')return
      if(restoring)save(current,null)
      const message=signal.reason==='timeout'||error?.message==='timeout'?text.timeout:
        restoring?text.expired:legalMessage&&error instanceof Error?error.message:
        ['storage','unwired'].includes(error?.message)?text[error.message]:text.failed
      p.editError.textContent=message+(error?.where?' · '+error.where:'')
      if(!restoring&&legalMessage&&!configured())p.apiOptions.open=true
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
