// The parent gives this opaque frame one port with a narrow protocol.
// Only scene state, compiled module deltas and numeric controls cross over.
function loader(table){
  const cache=new Map()
  function load(path){
    if(cache.has(path))return cache.get(path).exports
    if(Object.hasOwn(globalThis.__shibatiModules,path))return globalThis.__shibatiModules[path]
    if(!Object.hasOwn(table,path))throw Error('unwired')
    const entry={exports:{}}
    cache.set(path,entry)
    table[path](entry,entry.exports,spec=>{
      if(!spec.startsWith('.')){
        if(!Object.hasOwn(globalThis.__shibatiModules,spec))throw Error('unwired')
        return globalThis.__shibatiModules[spec]
      }
      const url=new URL(spec,'https://scene.invalid/'+path)
      if(url.origin!=='https://scene.invalid')throw Error('unwired')
      return load(url.pathname.slice(1))
    })
    return entry.exports
  }
  load.used=cache
  return load
}
addEventListener('message',async function boot(event){
  if(event.source!==parent||event.ports.length!==1)return
  removeEventListener('message',boot)
  const port=event.ports[0],send=port.postMessage.bind(port)
  const {runtime,modules,images,mesh}=event.data
  const blob=(parts,type)=>URL.createObjectURL(new Blob(parts,{type}))
  const script=parts=>blob(parts,'text/javascript')
  const vendor=script([runtime]),baseline=script([modules])
  const scene=document.getElementById('scene')
  const pictures=new Map(Object.entries(images).map(([key,data])=>[key,blob([data],'image/svg+xml')]))
  globalThis.__ink=path=>pictures.get(path.replace(/^\.\//,'').split('?')[0])??path
  const failures=new Set(['position','unwired','still','lighting','weather','detail','transport','walking','collision','floor','start','motion','frame'])
  const reason=e=>failures.has(e?.message)?e.message:'runtime'
  let live,trial,base,original,job=0,building=false
  const lost=()=>send({status:'lost'})
  addEventListener('unhandledrejection',lost)
  addEventListener('error',lost)
  // A worker's own error handler chooses its fallback. An error it left
  // uncancelled would also reach this window and end the whole preview.
  globalThis.Worker=class extends Worker{
    constructor(...args){
      super(...args)
      this.addEventListener('error',event=>event.preventDefault())
    }
  }
  // Every worker module in the registry (lights, people, animals and birds,
  // mirror wear) runs here as a classic script over the same registry and
  // the current patch.
  function workers(overrides,table){
    const urls={}
    for(const path of Object.keys(table).filter(key=>key.endsWith('.worker.js'))){
      urls[path]=script(['importScripts(',JSON.stringify(vendor),',',JSON.stringify(baseline),');\n',
        'Object.assign(globalThis.__street,',overrides,');\n(',loader.toString(),')(globalThis.__street)(',JSON.stringify(path),');'])
    }
    return urls
  }
  let builder,waiting
  function exportGeometry(id,overrides,options){
    return new Promise((resolve,reject)=>{
      if(!builder){
        const url=script(['importScripts(',JSON.stringify(vendor),',',JSON.stringify(baseline),');\n',loader.toString(),'\n',mesh])
        builder=new Worker(url)
        URL.revokeObjectURL(url)
        builder.onmessage=({data:r})=>{
          if(r.kind==='poses'){
            if(live?.portable&&live.id===r.id)send({status:'poses',id:r.id,poses:r.poses})
            return
          }
          if(r.id!==waiting?.id){
            if(r.kind==='failure'&&live?.id===r.id)lost()
            return
          }
          const old=waiting
          waiting=null
          URL.revokeObjectURL(old.path)
          if(r.kind==='failure')old.reject(Error(r.reason))
          else old.resolve(r.kind==='result'?r.layers:null)
        }
        builder.onerror=e=>{
          e.preventDefault()
          builder?.terminate()
          builder=null
          if(waiting)waiting.reject(Error('runtime'))
          waiting=null
        }
      }
      const path=script(['globalThis.__candidate=',overrides])
      waiting={id,path,resolve,reject}
      builder.postMessage({id,path,kind:'build',changed:options.changed,layers:options.layers,sky:options.sky,time:options.snapshot.time})
    })
  }
  function discard(entry){
    if(!entry)return
    entry.walk?.dispose()
    for(const url of Object.values(entry.urls??{}))URL.revokeObjectURL(url)
  }
  function revert(){
    if(trial?.portable)builder?.postMessage({kind:'cancel',id:trial.id})
    else if(trial?.walk===live?.walk)trial?.walk?.rollback()
    else discard(trial)
    trial=null
    if(live?.urls)globalThis.__workers=live.urls
  }
  const pose=()=>send({status:'pose',pose:live.walk.walker.pose()})
  async function tick(data){
    if(!live?.walk||trial?.walk===live.walk)return
    await live.walk.tick(data)
    if(live)pose()
  }
  async function stage(data){
    const {id,options,delta,removed}=data
    const changes={...live?.changes}
    for(const path of removed)delete changes[path]
    Object.assign(changes,delta)
    // The active renderer owns the base street; only edits to existing
    // district modules require regenerating that street. New props are hot.
    const code=Object.fromEntries(Object.entries(changes).filter(([path])=>!/^src\/__placed_\d+\.js$/.test(path)))
    const global=JSON.stringify([code,options.vacancies??[]])
    const hot=live?.walk&&live.global===global
    const overrides='{'+Object.entries(changes).map(([key,fn])=>JSON.stringify(key)+':'+fn).join(',\n')+'}'
    if(!options.vacancies?.length&&!options.global.length&&options.layers.some(layer=>layer.path)){
      const layers=await exportGeometry(id,overrides,options)
      if(job!==id)throw Error('cancel')
      if(layers){
        trial={id,changes,global,portable:true}
        send({status:'test',id})
        send({status:'ready',id,portable:true,layers,hot:!!live?.portable})
        return
      }
    }
    const path=script(['export default ',overrides])
    let patch
    try{patch=(await import(path)).default}finally{URL.revokeObjectURL(path)}
    const table={...base,...patch},load=loader(table)
    trial={id,changes,global,load,urls:hot?live.urls:workers(overrides,table)}
    globalThis.__workers=trial.urls
    if(hot)trial.walk=live.walk
    else{
      const preview=load('src/session/preview.js')
      trial.walk=await preview.start({...options,baseline:original})
      scene.append(trial.walk.graphics.canvas)
    }
    if(job!==id)throw Error('cancel')
    send({status:'test',id})
    const layer=trial.walk.prepare(options,load)
    // A file that exists in the patch but is not reached by a render or
    // one of the bundled workers is never evidence of a successful edit.
    const reached=new Set(load.used.keys())
    const visit=key=>{
      if(reached.has(key)||!table[key])return
      reached.add(key)
      const body=String(table[key])
      for(const [,dep] of body.matchAll(/\brequire\(["'](\.[^'"]+)["']\)/g)){
        visit(new URL(dep,'https://scene.invalid/'+key).pathname.slice(1))
      }
    }
    for(const path of Object.keys(trial.urls))visit(path)
    if(hot)for(const path of live.used??[])if(Object.hasOwn(base,path))reached.add(path)
    trial.used=reached
    for(const path of options.changed)if(!reached.has(path))throw Error('unwired')
    const stats=await verify(trial.walk)
    if(job!==id)throw Error('cancel')
    const {generated=0,contacts=0}=layer?.physical??{}
    const derived=trial.walk.state.world.globalSolids?.length??0
    send({status:'ready',id,...stats,generated:generated+derived,contacts,hot:!!hot})
  }
  port.onmessage=async({data})=>{
    if(data.kind==='poses'){
      if(live?.portable&&live.id===data.id)builder?.postMessage(data)
      return
    }
    if(data.kind==='tick'){
      try{await tick(data)}catch{lost()}
      return
    }
    if(data.kind==='cancel'){
      if(job===data.id){
        job=0
        if(!building)revert()
      }
      return
    }
    if(data.kind==='commit'&&trial?.id===data.id){
      try{
        if(trial.portable)builder.postMessage({kind:'commit',id:data.id})
        else trial.walk.commit(data)
        if(live&&live.walk!==trial.walk)discard(live)
        live=trial
        trial=null
        job=0
        if(live.walk)pose()
        send({id:data.id,status:'committed'})
      }catch(e){revert();send({id:data.id,status:'error',reason:reason(e)})}
      return
    }
    if(data.kind!=='stage')return
    original=data.baseline??original
    if(building)return
    building=true
    job=data.id
    try{await stage(data)}
    catch(e){
      revert()
      if(job===data.id)send({id:data.id,status:'error',reason:reason(e)})
    }finally{building=false}
  }
  try{
    await Promise.all([import(vendor),import(baseline)])
    base=globalThis.__street
    send({status:'loaded'})
  }catch{lost()}
})
