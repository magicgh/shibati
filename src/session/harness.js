import wasm from 'esbuild-wasm/esbuild.wasm?url'
import bootstrap from './bootstrap.js?raw'
import verify from './verify.js?raw'

const controller=verify.replace('export async function','async function')+'\n'+bootstrap
const sheets=['noodles','barber','teahouse','menu','vendors','chalk','market','lanes','brush','paint','pen']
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
  // parallel with the single model call, and reset a failed fetch.
  return assets??=Promise.all([load('edit/runtime.js'),Promise.all(
    ['shibati.svg',...sheets.map(key=>'ink/'+key+'.svg')].map(async file=>[file,await load(file)]))])
    .then(([runtime,list])=>({runtime,images:Object.fromEntries(list)}))
    .catch(error=>{assets=null;throw error})
}

export function compile(files,signal){
  return new Promise((resolve,reject)=>{
    signal.throwIfAborted()
    const worker=new Worker(new URL('./compiler.worker.js',import.meta.url),{type:'module'})
    const finish=(callback,value)=>{
      clearTimeout(timer)
      signal.removeEventListener('abort',abort)
      worker.terminate()
      callback(value)
    }
    const abort=()=>finish(reject,signal.reason)
    const timer=setTimeout(()=>finish(reject,Error('timeout')),45000)
    signal.addEventListener('abort',abort,{once:true})
    worker.onerror=()=>finish(reject,Error('compile'))
    worker.onmessage=({data})=>{
      if(data.failed){
        const error=Error('compile')
        if(/^src\/[\w/.-]+$/.test(data.path))error.where=data.path+' ('+Number(data.line)+')'
        finish(reject,error)
      }else finish(resolve,data)
    }
    worker.postMessage({files,wasmURL:path(wasm)})
  })
}

export function trial(bundle,options,signal,events){
  return new Promise((resolve,reject)=>{
    signal.throwIfAborted()
    const frame=document.createElement('iframe')
    frame.className='trial'
    frame.title=options.settings.lang==='zh'?'本次场景':'Edited scene'
    frame.setAttribute('sandbox','allow-scripts')
    frame.referrerPolicy='no-referrer'
    frame.tabIndex=-1
    const {port1,port2}=new MessageChannel()
    const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
    const csp="default-src 'none'; script-src 'nonce-"+nonce+"' blob:; style-src 'unsafe-inline'; connect-src blob:; worker-src blob:; img-src blob: data:; font-src blob: data:; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'"
    const html='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"></head><body><script nonce="'+nonce+'">'+controller+'</script></body></html>'
    let loaded=false,accepted=false,disposed=false
    const clear=()=>{
      clearTimeout(timer)
      signal.removeEventListener('abort',abort)
    }
    const dispose=()=>{
      if(disposed)return
      disposed=true
      clear()
      port1.close()
      frame.remove()
    }
    const fail=reason=>{
      if(disposed)return
      dispose()
      if(accepted)events.lost()
      else reject(reason)
    }
    const abort=()=>fail(signal.reason)
    const timer=setTimeout(()=>fail(Error('timeout')),50000)
    signal.addEventListener('abort',abort,{once:true})
    frame.onload=()=>{
      if(loaded)return fail(Error('navigation'))
      loaded=true
      frame.contentWindow.postMessage({...bundle,options},'*',[port2])
    }
    port1.onmessage=({data})=>{
      if(disposed)return
      if(data.status==='error')return fail(Error(['detail','still','position','lighting'].includes(data.reason)?data.reason:'runtime'))
      if(data.status==='test'&&!accepted)events.test()
      if(data.status==='ready'&&!accepted&&data.moved&&data.faces>0){
        clear()
        accepted=true
        frame.dataset.backend=['webgpu','webgl','software'].includes(data.backend)?data.backend:'unknown'
        frame.dataset.faces=String(Number(data.faces))
        resolve({frame,dispose,send:action=>port1.postMessage(action)})
      }
      if(accepted&&data.status==='api')events.api?.()
      if(accepted&&data.status==='reset')events.reset?.()
      if(accepted&&data.status==='pose'&&data.pose){
        const keys=['x','y','z','pitch','yaw']
        if(keys.every(k=>Number.isFinite(data.pose[k])&&Math.abs(data.pose[k])<5000)){
          events.pose(Object.fromEntries(keys.map(k=>[k,data.pose[k]])),data.lang==='en'?'en':'zh',!!data.modal)
        }
      }
    }
    frame.srcdoc=html
    document.body.appendChild(frame)
  })
}
