// One optional worker bakes animal and bird meshes ahead of need. Without
// one, as in tests or a session preview, or after a failure, callers build
// on their own thread as before. A late or failed bake reports null.
let worker=null,timer=0,ticket=0
let failed=typeof window==='undefined'||typeof Worker==='undefined'
const waiting=new Map()
function retire(){
  clearTimeout(timer)
  worker?.terminate()
  worker=null
  const calls=[...waiting.values()]
  waiting.clear()
  for(const done of calls)done(null)
}
export function bake(job,done){
  if(failed)return false
  try{
    if(!worker){
      worker=new Worker(new URL('./animal.worker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data:{id,model}})=>{
        const call=waiting.get(id)
        waiting.delete(id)
        if(!waiting.size){
          clearTimeout(timer)
          timer=setTimeout(retire,20000)
        }
        call?.(model)
      }
      worker.onerror=e=>{
        e.preventDefault()
        failed=true
        retire()
      }
    }
    clearTimeout(timer)
    const id=++ticket
    worker.postMessage({id,...job})
    waiting.set(id,done)
    return true
  }catch{
    failed=true
    retire()
    return false
  }
}
// A jump in place or time, such as a teleport or a screenshot set-up, wants
// its meshes at once. Only a steady walk waits for the worker.
let seen=null,jump=true
export function jumped(t,eye){
  if(t!==seen?.t){
    jump=!seen||t<seen.t||t>seen.t+1||Math.hypot(eye.x-seen.x,eye.z-seen.z)>2
    seen={t,x:eye.x,z:eye.z}
  }
  return jump
}
if(typeof window!=='undefined')window.addEventListener('pagehide',retire)
if(import.meta.hot)import.meta.hot.dispose(()=>{
  window.removeEventListener('pagehide',retire)
  retire()
})
