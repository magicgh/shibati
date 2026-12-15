import placementSource from '../additions.js?raw'
import {expectation,shortContext,historyCommand,settingsRequest} from './intent.js'
import {project,restore} from './history.js'
import {assemble,validLayer,attach} from './layer.js'
import {providers} from './providers.js'
import {panel} from './panel.js'
import {demolition,selectSite} from './sites.js'
import {observe} from './look.js'
import {requestEdit,protectedSettings} from './model.js'
import {sources,warmup,sandbox} from './harness.js'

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
const scoreKey='shibati.tab.checks'
const report={
  position:'Keep the change visible from the saved view, in an open spot away from the camera and doors.',
  lighting:'The new lamps failed a daylight versus night test. Implement a real light response.',
  still:'The added parts did not move at different times. Animate functional pieces or an articulated animal.',
  weather:'The foliage, fabric or hanging parts ignored the wind. Pivot them at the stem, branch or hanging point and drive the sway from the animate argument wind: rest pose at wind 0, larger deflection in gusts.',
  detail:'Supply complete geometry, sufficient articulation and finite vertices.',
  transport:'Use a physically accessible moving support at real ground height. Verify boarding and exit clearance.',
  walking:'Register a walking person with an accessible path using the supported person kind.',
  collision:'A collider is missing, malformed or obstructs an entrance. Add correct physical footprints.',
  compile:'The code did not compile. Return syntactically valid, self-contained JavaScript.',
  unwired:'The modified module was unreachable. Invoke the changed code in the scene.',
  floor:'The floor is missing or invalid.',motion:'The viewer could not move.',
  start:'The original viewpoint is obstructed.',frame:'The renderer produced an empty image.',
  runtime:'A runtime exception occurred. Check the geometry API, imports and identifiers.'
}
export function install({state,walker,settings,snapshot,display}){
  const p=panel(),resetButton=document.getElementById('resetEdit')
  resetButton.onclick=reset
  let active,job,changes=[],lang=settings.lang,text=p.translate(lang)
  const raw=read(scoreKey)
  const stats=raw&&['total','pass','repaired'].every(k=>Number.isSafeInteger(raw[k]))?raw:{total:0,pass:0,repaired:0}
  const showStats=()=>{
    p.editStats.hidden=!stats.total
    p.editStats.textContent=text.score+' '+stats.pass+'/'+stats.total+' · '+stats.repaired+' '+text.fixed
  }
  showStats()
  const useLanguage=next=>{
    if(next!==lang){lang=next;text=p.translate(lang);showStats()}
  }
  new MutationObserver(()=>useLanguage(settings.lang))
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
    }
  }
  p.editPrompt.addEventListener('input',()=>{
    p.editError.textContent=''
    if(!job&&configured()&&!historyCommand(p.editPrompt.value)&&!demolition(p.editPrompt.value)&&!settingsRequest(p.editPrompt.value)&&p.editPrompt.value.length>12&&!shortContext(p.editPrompt.value)){
      if(!import.meta.env.DEV)void sources().catch(()=>{})
      void warmup()
    }
  })
  const cancel=()=>job?.abort()
  p.btn.onclick=show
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
  function disconnect(){
    display(null)
    active?.dispose()
    active=null
    if(!walker.valid(walker.x,walker.z))walker.reset()
    else walker.y=walker.height(walker.x,walker.z)+1.58
    walker.speedX=walker.speedZ=walker.bob=0
  }
  function buttons(){
    resetButton.hidden=!changes.length
    p.btn.setAttribute('aria-pressed',String(!!changes.length))
  }
  function reset(){
    job?.abort()
    changes=[]
    state.world.hiddenPlots=null
    attach(state,null)
    disconnect()
    buttons()
    p.editError.textContent=''
    p.btn.classList.remove('unread')
    save(current,null)
    p.el.close()
  }
  const progress=(phase,value)=>{
    p.editStage.textContent=text[phase]
    p.editPercent.textContent=Math.round(value*100)+'%'
    p.editProgress.value=value
  }
  const file='src/additions.js',small={[file]:placementSource}
  const safeSource=list=>list.every(entry=>entry.patches.every(change=>change.path===file))
  async function start(restoring=null,undo=false){
    if(job)return
    const prompt=p.editPrompt.value.trim()
    const request=!restoring&&demolition(prompt)
    let vacancy
    if(!restoring){
      if(!prompt){p.editPrompt.focus();return}
      const command=historyCommand(prompt)
      if(command){
        if(!changes.length){p.editError.textContent=text.nothing;return}
        p.editPrompt.value=''
        if(command==='reset'||changes.length===1)return reset()
        return start({changes:changes.slice(0,-1),visit:state.visit},true)
      }
      // Settings and the clock belong to the user. No model call is made.
      if(!request&&settingsRequest(prompt)){p.editError.textContent=protectedSettings(lang);return}
      if(request){
        vacancy=selectSite(state.world,walker.pose(),state.world.hiddenPlots??new Set(),request)
        if(!vacancy){p.editError.textContent=text.noBuilding;return}
      }else if(!configured()){
        p.editError.textContent=text.missing
        p.editPrompt.focus()
        return
      }
      if(!request&&!save(preferences,config())){p.editError.textContent=text.storage;return}
    }
    p.btn.classList.remove('unread')
    p.el.close()
    job=new AbortController()
    const {signal}=job
    editing(true)
    const deadline=setTimeout(()=>job?.abort('timeout'),150000)
    let frame=active,prepared,modelError,repair,count=false,success=false
    p.editError.textContent=''
    try{
      progress('project',.01)
      const visit=restoring?.visit??state.visit
      const saved=restoring?restore(restoring):changes
      if(restoring&&!saved.length)throw Error('expired')
      const view=restoring?saved.at(-1).view:observe(state.world,walker.pose())
      if(!restoring)view.aspect=innerWidth/Math.max(1,innerHeight)
      const expect=restoring?saved.at(-1).expect??{}:expectation(prompt)
      const quick=safeSource(saved)&&(restoring||request||shortContext(prompt))
      if(!quick)void warmup()
      const files=quick?small:await sources()
      const previous=project(files,saved,lang)
      const slot=vacancy?saved.length:previous.target(prompt,expect.adding)
      const from=previous.source(slot),focus=previous.focus(slot)
      const anchor=expect.relocate?view:previous.layers.find(l=>l.slot===slot)?.view??view
      const here=()=>restoring&&!undo?(restoring.eye??view):walker.pose()
      for(let pass=0;pass<(restoring||vacancy?1:2);pass++){
        signal.throwIfAborted()
        let result,patches,candidate=saved
        if(vacancy){
          candidate=[...saved,{vacancy,patches:[],view,expect:{removing:true}}]
        }else if(!restoring){
          modelError=true
          count=true
          const response=await requestEdit({...config(),files:from,lang,view:anchor,focus,prompt,signal,repair,
            onProgress:(phase,value)=>progress(pass?'retry':phase,pass?.8+value*.09:value*.76)})
          modelError=false
          patches=response.patches
          candidate=[...saved,{slot,patches,expect,view}]
        }
        try{
          progress('check',pass?.89:.71)
          result=restoring?previous:project(files,candidate,lang)
          let layer=null
          if(result.vacancies.size||Object.keys(result.edits).length){
            progress('compile',pass?.91:.77)
            const options={vacancies:[...result.vacancies],eye:here(),visit,snapshot:snapshot(),sky:{dayMix:state.sky.dayMix,climate:state.sky.climate}}
            frame??=await sandbox(lang,{
              test:()=>progress('test',.97),
              lost(){
                if(frame===active){
                  reset()
                  p.editError.textContent=text.failed
                  p.btn.classList.add('unread')
                }
                frame=null
              },
              pose(next){if(frame===active)Object.assign(walker,next)}
            })
            progress('trial',pass?.94:.86)
            prepared=await frame.stage(result,options,signal,state)
            layer=prepared.layer
          }else{
            progress('test',.94)
            layer=assemble(state,result.layers)
            validLayer(state,layer,here())
          }
          signal.throwIfAborted()
          const next={changes:candidate,visit,eye:here()}
          if(!save(current,next))throw Error('storage')
          if(prepared){
            try{await prepared.commit(snapshot(),here())}
            catch(error){
              if(!signal.aborted)save(current,changes.length?{changes,visit:state.visit,eye:walker.pose()}:null)
              throw error
            }
            active=frame
            if(layer){
              attach(state,layer)
              display(null)
              if(restoring&&!undo){
                const {x,z,pitch,yaw}=here()
                if(walker.valid(x,z))Object.assign(walker,{x,z,pitch,yaw,y:walker.height(x,z)+1.58})
              }
            }else display(frame)
          }else{
            attach(state,layer)
            if(active)disconnect()
            if(frame){frame.dispose();frame=null}
            if(restoring&&!undo){
              const {x,z,yaw,pitch}=here()
              if([x,z,yaw,pitch].every(Number.isFinite)&&walker.valid(x,z)){
                Object.assign(walker,{x,z,pitch,yaw,y:walker.height(x,z)+1.58})
              }
            }
          }
          state.world.hiddenPlots=result.vacancies.size?result.vacancies:null
          changes=candidate
          state.visit=visit
          buttons()
          progress('done',1)
          success=true
          if(!restoring)p.editPrompt.value=''
          if(!restoring&&!p.el.open)p.btn.classList.add('unread')
          return
        }catch(error){
          prepared?.cancel()
          prepared=null
          if(pass||vacancy||restoring||signal.aborted||!Object.hasOwn(report,error.message))throw error
          repair={reason:report[error.message],path:error.where,previous:patches}
          progress('retry',.8)
        }
      }
    }catch(error){
      if(frame!==active)frame?.dispose()
      if(signal.aborted&&signal.reason!=='timeout')return
      if(restoring&&!undo&&!changes.length)save(current,null)
      const message=signal.reason==='timeout'||error?.message==='timeout'?text.timeout:
        restoring&&!undo?text.expired:modelError&&error instanceof Error?error.message:
        error?.message==='compile'?text.compileError:
        ['storage','unwired','still','position','detail','lighting','weather','transport','walking','collision'].includes(error?.message)?text[error.message]:text.failed
      p.editError.textContent=message+(error?.where?' · '+error.where:'')
      if(!p.el.open)p.btn.classList.add('unread')
    }finally{
      if(count&&!signal.aborted){
        stats.total++
        if(success)stats.pass++
        if(success&&repair)stats.repaired++
        save(scoreKey,stats)
        showStats()
      }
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
  const initial=read(current)
  if(initial)void start(initial)
}
