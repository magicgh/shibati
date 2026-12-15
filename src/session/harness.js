import mesh from './mesh.worker.txt?raw'
import {receiveGeometry} from './geometry.js'
import {faceTable} from '../live/collision.js'
import wasm from 'esbuild-wasm/esbuild.wasm?url'
import bootstrap from './bootstrap.js?raw'
import verify from './verify.js?raw'

const controller=verify.replace('export async function','async function')+'\n'+bootstrap
const sheets=['noodles','barber','teahouse','menu','vendors','chalk','market','lanes','brush','paint','pen','biro','felt','kai','marker']
const path=name=>new URL(name,document.baseURI).href
const load=async name=>{
  const res=await fetch(path(name),{cache:'no-cache',credentials:'omit',redirect:'error'})
  if(!res.ok)throw Error('asset')
  return res.text()
}
let assets,project
export async function sources(){
  if(import.meta.env.DEV)return JSON.parse(await load('edit/source.json'))
  return project??=load('edit/source.json').then(JSON.parse).catch(error=>{project=null;throw error})
}
export function resources(){
  // The walk itself never downloads the compiler. Start on demand, in
  // parallel with the model call, and reset a failed fetch.
  return assets??=Promise.all([load('edit/runtime.js'),load('edit/modules.js'),Promise.all(
    ['shibati.svg',...sheets.map(key=>'ink/'+key+'.svg')].map(async file=>[file,await load(file)]))])
    .then(([runtime,modules,list])=>({runtime,modules,images:Object.fromEntries(list)}))
    .catch(error=>{assets=null;throw error})
}

let sequence=0,worker,original
const pending=new Map()
function stopWorker(){
  const old=worker
  worker=null
  old?.terminate()
  for(const {finish} of pending.values())finish(Error('compile'))
}
export function compile(files,signal){
  return new Promise((resolve,reject)=>{
    signal?.throwIfAborted()
    if(!worker){
      worker=new Worker(new URL('./compiler.worker.js',import.meta.url),{type:'module'})
      worker.onerror=stopWorker
      worker.onmessage=({data})=>{
        const item=pending.get(data.id)
        if(!item)return
        if(data.failed){
          const error=Error('compile')
          if(/^src\/[\w/.-]+$/.test(data.path))error.where=data.path+' ('+Number(data.line)+')'
          item.finish(error)
        }else item.finish(null,data.output)
      }
    }
    const id=++sequence
    const finish=(error,result)=>{
      pending.delete(id)
      clearTimeout(timer)
      signal?.removeEventListener('abort',abort)
      if(error)reject(error)
      else resolve(result)
    }
    const abort=()=>finish(signal.reason)
    const timer=setTimeout(()=>{finish(Error('timeout'));stopWorker()},45000)
    signal?.addEventListener('abort',abort,{once:true})
    pending.set(id,{finish})
    worker.postMessage({id,files,wasmURL:path(wasm)})
  })
}
let warm
export function warmup(){
  if(!worker||!warm)warm=Promise.all([resources(),compile({})]).catch(()=>{warm=null})
  return warm
}
const diagnostics=['still','lighting','weather','motion','position','walking','transport','collision','detail','unwired','start','floor','frame']

// The child can report a numeric pose, a diagnostic code and render metrics.
// It has no method that can open menus, send a request or set the clock.
export async function sandbox(lang,events){
  const bundle=await resources()
  const frame=document.createElement('iframe')
  frame.className='trial'
  frame.title=lang==='zh'?'本次场景':'Edited scene'
  frame.setAttribute('sandbox','allow-scripts')
  frame.setAttribute('aria-hidden','true')
  frame.referrerPolicy='no-referrer'
  frame.inert=true
  frame.tabIndex=-1
  const {port1,port2}=new MessageChannel()
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
  const csp="default-src 'none'; script-src 'nonce-"+nonce+"' blob:; style-src 'unsafe-inline'; connect-src blob:; worker-src blob:; img-src blob: data:; font-src blob: data:; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'"
  let loaded=false,disposed=false,accepted={},awaited,receiving,inFlight=false,shared=false
  const send=data=>port1.postMessage(data)
  const done=(error,data)=>{
    if(!awaited)return
    const {clear,reject,resolve}=awaited
    clear()
    awaited=null
    if(error)reject(error)
    else resolve(data)
  }
  const dispose=()=>{
    if(disposed)return
    disposed=true
    done(Error('runtime'))
    port1.close()
    frame.remove()
  }
  const fail=()=>{
    if(disposed)return
    dispose()
    events.lost()
  }
  function wait(id,status,signal){
    return new Promise((resolve,reject)=>{
      signal?.throwIfAborted()
      if(disposed||awaited)throw Error('runtime')
      const abort=()=>{
        send({kind:'cancel',id})
        done(signal.reason||Error('cancel'))
      }
      const timer=setTimeout(()=>{
        done(Error('timeout'))
        fail()
      },70000)
      const clear=()=>{
        clearTimeout(timer)
        signal?.removeEventListener('abort',abort)
      }
      signal?.addEventListener('abort',abort,{once:true})
      awaited={id,status,clear,resolve,reject}
    })
  }
  frame.onload=()=>{
    if(loaded)return fail()
    loaded=true
    frame.contentWindow.postMessage({...bundle,mesh},'*',[port2])
  }
  port1.onmessage=({data})=>{
    if(disposed||!data)return
    if(data.status==='lost')return fail()
    if(data.status==='poses'&&receiving?.id===data.id){
      inFlight=false
      try{receiving.portable.update(data.poses)}catch{fail()}
      return
    }
    if(data.status==='pose'&&data.pose){
      const keys=['x','y','z','pitch','yaw']
      if(keys.every(k=>Number.isFinite(data.pose[k])&&Math.abs(data.pose[k])<5000)){
        events.pose(Object.fromEntries(keys.map(k=>[k,data.pose[k]])))
      }
      return
    }
    if(!awaited||data.id!==awaited.id)return
    if(data.status==='error')return done(Error(diagnostics.includes(data.reason)?data.reason:'runtime'))
    if(data.status==='test')events.test()
    if(data.status===awaited.status)done(null,data)
  }
  const promise=wait(undefined,'loaded')
  frame.srcdoc='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><style>html,body,#scene,canvas{position:absolute;inset:0;width:100%;height:100%;margin:0;overflow:hidden}#scene canvas+canvas{opacity:.001}</style></head><body><div id="scene"></div><script nonce="'+nonce+'">'+controller+'</script></body></html>'
  document.body.appendChild(frame)
  await promise
  return {
    frame,dispose,
    tick(snapshot,inputs){send({kind:'tick',snapshot,inputs})},
    async stage(project,options,signal,state){
      signal.throwIfAborted()
      const id=++sequence
      const {layers,edits,global}=project
      const files=Object.fromEntries(Object.entries(edits).filter(([k,v])=>accepted[k]!==v))
      const removed=Object.keys(accepted).filter(k=>!Object.hasOwn(edits,k))
      const delta=Object.keys(files).length?await compile(files,signal):{}
      signal.throwIfAborted()
      const changed=Object.keys(delta)
      const ready=wait(id,'ready',signal)
      const message={kind:'stage',id,delta,removed,options:{...options,layers,global,changed}}
      // The renderer compares the rebuilt street with this one to find the
      // faces a module change added. Hash it once per walk and per frame.
      if(global.length&&!shared){
        const w=state.world
        message.baseline=original??=faceTable(w.groups.slice(0,w.staticCount??state.staticCount))
        shared=true
      }
      send(message)
      const stats=await ready
      let portable
      if(stats.portable){
        try{
          portable=receiveGeometry(state,layers,stats.layers,state.walker.pose())
          if(portable.animated){
            portable.layer.tick=t=>{
              if(inFlight||receiving?.id!==id||disposed)return
              inFlight=true
              send({kind:'poses',id,env:portable.sample(t)})
            }
          }
        }catch(e){
          send({kind:'cancel',id})
          throw e
        }
      }else if(!stats.moved||!Number.isFinite(stats.faces)||stats.faces<1)throw Error('frame')
      return {
        layer:portable?.layer,
        cancel(){send({kind:'cancel',id})},
        async commit(snapshot,eye){
          signal.throwIfAborted()
          const committed=wait(id,'committed',signal)
          send({kind:'commit',id,snapshot,eye})
          await committed
          accepted=edits
          receiving=portable?{id,portable}:null
          inFlight=false
          frame.dataset.backend=['webgpu','webgl','software'].includes(stats.backend)?stats.backend:'unknown'
          frame.dataset.faces=String(portable?.layer.faces??stats.faces)
          frame.dataset.autoContacts=String(portable?.layer.physical.generated??Number(stats.generated))
          frame.dataset.hot=String(stats.hot===true)
          frame.dataset.modules=String(changed.length)
          frame.classList.toggle('live',!portable)
        }
      }
    }
  }
}
