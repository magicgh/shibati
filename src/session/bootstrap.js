// This file is injected only into an iframe with a unique opaque origin.
// It receives application code, public artwork and pose via a one-use port.
// The parent never grants this frame access to its session or its network.
addEventListener('message',async function boot(event){
  if(event.source!==parent||event.ports.length!==1)return
  removeEventListener('message',boot)
  const port=event.ports[0],send=port.postMessage.bind(port)
  const fail=error=>send({status:'error',reason:['detail','still','position','lighting'].includes(error?.message)?error.message:'runtime'})
  addEventListener('error',fail)
  addEventListener('unhandledrejection',fail)
  try{
    const {output,markup,images,runtime,options}=event.data
    const blob=(parts,type)=>URL.createObjectURL(new Blob(parts,{type}))
    const script=parts=>blob(parts,'text/javascript')
    const pictures=Object.create(null)
    for(const [name,svg] of Object.entries(images)){
      pictures[name]=blob([svg],'image/svg+xml')
    }
    const asset=path=>pictures[path.replace(/^\.\//,'').split('?')[0]]??path
    const body=new DOMParser().parseFromString(markup,'text/html')
    body.querySelectorAll('script,base,iframe,frame,object,embed,meta,link,form').forEach(item=>item.remove())
    for(const el of body.querySelectorAll('[autofocus]'))el.removeAttribute('autofocus')
    for(const el of body.querySelectorAll('[src]'))el.src=asset(el.getAttribute('src'))
    document.body.replaceChildren(...body.body.childNodes)
    const css=document.createElement('style')
    css.textContent=[output['style.css'],output['main.css'],...[...body.head.querySelectorAll('style')].map(s=>s.textContent)].join('\n')
    document.head.appendChild(css)
    globalThis.__ink=asset
    globalThis.__workers={
      lights:script([runtime,'\n',output['lights.js']]),
      human:script([runtime,'\n',output['human.js']])
    }
    globalThis.__walkFrame={
      options,
      async ready(walk){
        try{
          send({status:'test'})
          const stats=await verify(walk,options.expect)
          const tell=()=>{
            if(!document.hidden)send({status:'pose',pose:walk.walker.pose(),lang:walk.settings.lang,
              modal:!!document.querySelector('dialog[open]')})
          }
          port.onmessage=({data})=>{
            if(data==='pause')walk.stop(true)
            if(data==='resume')walk.stop(false)
            if(data==='location')tell()
            if(data?.restore){
              const {x,z,yaw,pitch}=data.restore
              const w=walk.walker
              if([x,z,yaw,pitch].every(Number.isFinite)&&w.valid(x,z)){
                Object.assign(w,{x,z,yaw,pitch,y:w.height(x,z)+1.58,speedX:0,speedZ:0})
                walk.draw()
              }
              tell()
            }
          }
          const reset=document.getElementById('resetEdit')
          if(reset){
            reset.hidden=false
            reset.addEventListener('click',e=>{if(e.isTrusted)send({status:'reset'})})
          }
          const api=document.getElementById('openApi')
          if(api){
            api.hidden=false
            api.addEventListener('click',e=>{if(e.isTrusted)send({status:'api'})})
          }
          send({status:'ready',...stats})
          tell()
          setInterval(tell,380)
          document.addEventListener('toggle',tell,true)
        }catch(error){fail(error)}
      },
      fail
    }
    const tag=document.createElement('script')
    tag.src=script([runtime,'\n',output['main.js']])
    tag.onerror=fail
    document.head.appendChild(tag)
  }catch(error){fail(error)}
})
