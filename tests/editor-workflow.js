// Run against a local Vite development server. No provider or API key is needed.
// node tests/editor-workflow.js http://127.0.0.1:5173/
// SHIBATI_VULKAN=1 selects WebGPU. The CPU default keeps headless runs
// independent of the host GPU and its driver.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const site=new URL(process.argv[2]||'http://127.0.0.1:5173/')
assert.ok(['http:','https:'].includes(site.protocol)&&['127.0.0.1','localhost','[::1]'].includes(site.hostname)&&!site.username&&!site.password,'Loopback server required')
site.search='?inspect'
const base=site.origin+'/__workflow__/v1', key='editor-fixture-only'
const gpu=process.env.SHIBATI_VULKAN==='1'
const browser=await chromium.launch({args:['--disable-dev-shm-usage',...(gpu?
  ['--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist','--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface']:
  ['--disable-3d-apis','--disable-webgl','--disable-features=WebGPU'])]})
const page=await browser.newPage({locale:'en-US',timezoneId:'Asia/Shanghai',viewport:{width:1280,height:720},serviceWorkers:'block'})
page.setDefaultTimeout(90000)

const entry='src/additions.js',hook='export function additions(w, view) {'
const crate='src/workflowCrate.js'
const changeCrate=(before,after)=>[{path:crate,before,after}]
function introduce(name,code){
  return [
    {path:entry,before:hook,after:`import { ${name} } from './${name}.js'\n${hook}\n  ${name}(w,view)`},
    {path:'src/'+name+'.js',before:'',after:code}
  ]
}

let handler,requests=0,frame,workers,canvas,clock,spot,marker
const errors=[],created=[]
page.on('pageerror',e=>errors.push(e))
page.on('worker',w=>{
  if(w.url().includes('compiler.worker')||w.url().startsWith('blob:'))created.push(w)
})
await page.routeWebSocket(/.*/,()=>{})
await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  try{
    assert.equal(url.origin,site.origin,'Unexpected outgoing request')
    if(url.href!==base+'/chat/completions'){
      assert.equal(req.method(),'GET','Only the stub may receive POSTs')
      return route.continue()
    }
    assert.equal(req.method(),'POST')
    assert.equal(req.headers().authorization,'Bearer '+key)
    assert.ok(!req.postData().includes(key))
    const data=req.postDataJSON()
    assert.equal(data.model,'workflow-fixture')
    requests++
    assert.ok(handler,'The saved scene and undo must not issue requests')
    const patches=await handler(JSON.parse(data.messages[1].content))
    return route.fulfill({json:{choices:[{message:{content:JSON.stringify({patches})}}]}})
  }catch(error){
    errors.push(error)
    return route.abort()
  }
})
await page.addInitScript(({base,key,gpu})=>{
  if(self!==top)return
  for(const [k,v] of Object.entries({quality:'720p',gpu,people:false,tracing:false}))localStorage.setItem('shibati.'+k,String(v))
  if(!sessionStorage.getItem('shibati.tab.api'))sessionStorage.setItem('shibati.tab.api',
    JSON.stringify({provider:'compatible',base,key,model:'workflow-fixture'}))
},{base,key,gpu})

const getClock=()=>page.evaluate(()=>({
  month:walk.ui.date.getMonth(),day:walk.ui.date.getDate(),second:walk.ui.second,time:document.getElementById('hour').dateTime,
  persisted:localStorage.getItem('shibati.clock')
}))
const saved=()=>page.evaluate(()=>sessionStorage.getItem('shibati.tab.scene'))
const trial=async()=>page.locator('iframe.trial').evaluate(el=>({...el.dataset,live:el.classList.contains('live')}))
async function checkHost(){
  if(errors.length)throw errors[0]
  assert.deepEqual(await getClock(),clock)
  assert.ok(await page.locator('#scene canvas').first().isVisible())
  assert.ok(await page.evaluate(el=>el.isConnected&&walk.graphics.canvas===el&&!document.body.classList.contains('edited'),canvas))
  const current=await (await page.locator('iframe.trial').elementHandle()).contentFrame()
  if(!frame){
    frame=current
    workers=created.slice()
    assert.equal(workers.filter(w=>w.url().includes('compiler.worker')).length,1)
    assert.equal(workers.filter(w=>w.url().startsWith('blob:')).length,1)
  }
  assert.ok(frame===current&&frame&&!frame.isDetached(),'Sandbox frame should be reused')
  assert.ok(created.length===workers.length&&workers.every(w=>page.workers().includes(w)),'Workers should be reused')
  assert.equal((await trial()).live,false)
}

async function submit(task){
  await page.click('#edit')
  await page.fill('#editPrompt',task)
  await page.click('#applyEdit')
  await page.waitForSelector('#edit[aria-busy="false"]')
  if(errors.length)throw errors[0]
  return page.textContent('#editError')
}

async function edit(task,reply,{retry,fail=false,modules}={}){
  let count=0,prior
  handler=async input=>{
    assert.equal(input.task,task)
    assert.ok(input.sources.some(s=>s.path===entry))
    if(count++===0){
      assert.equal(input.repair,undefined)
      prior=await reply(input)
      return prior
    }
    assert.equal(count,2)
    assert.match(input.repair.reason,retry)
    assert.deepEqual(input.repair.previous,prior)
    return reply(input)
  }
  const error=await submit(task)
  handler=undefined
  assert.equal(count,retry?2:1,task+' '+error)
  if(fail)assert.match(error,/placement|obstruct|collision|entrance|view/i)
  else{
    assert.equal(error,'',task+' '+error)
    const result=await trial()
    assert.equal(result.hot,String(!!frame))
    assert.equal(+result.modules,modules)
  }
  await checkHost()
  console.log(fail?'✓ Rejected and rolled back':'✓',task)
}

// Tick the real renderer until the sandbox worker's asynchronous pose has
// reached the main street geometry. Test both the current and cleared footprint.
async function motion(t){
  await page.waitForFunction(t=>{
    walk.render(t)
    const part=walk.state.extra.motion[0]
    if(Math.abs(part.now.x-.37*Math.sin(t))>1e-5)return false
    const {buffer:b,n}=part.group
    let x=0,z=0
    for(let i=0;i<n;i+=16){x+=b[i];z+=b[i+2]}
    const dx=Math.cos(part.yaw)*.37*Math.sin(t),dz=-Math.sin(part.yaw)*.37*Math.sin(t)
    return walk.state.world.groups.includes(part.group)&&
      Math.hypot(x*16/n-part.x-dx,z*16/n-part.z-dz)<.0001&&
      !walk.walker.valid(part.x+dx,part.z+dz)&&walk.walker.valid(part.x-dx,part.z-dz)
  },t,{polling:150,timeout:18000})
}

async function routeTest(blocked){
  const result=await page.evaluate(p=>{
    const a=walk.walker,old={...a}
    try{
      Object.assign(a,{x:p.x,z:p.z-.94,y:a.height(p.x,p.z-.94)+1.58,yaw:0,speedX:0,speedZ:0,ride:null,crowd:null})
      for(let i=0;i<20;i++)a.update(1/30,0,1)
      return {distance:p.z-a.z,clear:a.valid(p.x,p.z),standing:a.valid(a.x,a.z)}
    }finally{Object.assign(a,old)}
  },spot)
  assert.equal(result.clear,!blocked)
  assert.ok(result.standing)
  // Stop one player radius (.215 m) before the front half of the .60 m box.
  assert.ok(blocked?Math.abs(result.distance-.515)<.04:result.distance<-.18,JSON.stringify(result))
}
async function colors(...expected){
  const actual=await page.evaluate(()=>{
    const found=new Set()
    for(const g of walk.state.extra.groups){
      if(!walk.state.world.groups.includes(g))continue
      for(let i=0;i<g.n;i+=16){
        const c=n=>Math.round(g.buffer[i+n]*255)
        found.add((c(9)<<16)+(c(10)<<8)+c(11))
      }
    }
    return [...found].sort()
  })
  assert.deepEqual(actual,[0x347791,...expected].sort())
}
function checkCrate(input,color){
  assert.ok(input.sources.find(s=>s.path===crate)?.source.includes(color),'Must edit the last accepted module')
}
try{
  await page.goto(site.href)
  await page.waitForSelector('#edit')
  assert.ok(await page.evaluate(()=>Boolean(window.walk)),'Run against a Vite development server')
  await page.evaluate(()=>{
    walk.stop()
    walk.ui.manual(8,29,14*60+37)
    walk.render(3.4)
  })
  clock=await getClock()
  assert.equal(clock.time,'14:37')
  assert.deepEqual(JSON.parse(clock.persisted),{m:8,d:29,minutes:877,seconds:0,rate:1,playing:false})
  console.log('Renderer',await page.evaluate(()=>walk.graphics.backend))
  canvas=await page.locator('#scene canvas').first().elementHandle()
  await edit('Add a moving blue parcel marker on this landing.',input=>{
    marker=input.view.spots[1]
    return introduce('workflowMarker',`import { M } from './math.js'
import { motion } from './live/parts.js'
export function workflowMarker(w,view){
  const p=view.spots[1], f=w.root.child(p.x,p.y,p.z,p.yaw)
  const update=({t})=>({x:.37*Math.sin(t)})
  motion(f,[0,0,0],g=>g.box(0,.44,0,.21,.88,.24,M.metal,0x347791),update)
}`)
  },{modules:2})
  await motion(Math.PI/2)
  await motion(4.23)
  await motion(3*Math.PI/2)
  await edit('Place a red wooden crate on this landing.',async input=>{
    spot=input.view.spots[0]
    await routeTest(false)
    return introduce('workflowCrate',`import { M } from './math.js'
export function workflowCrate(w,view){
  const p=view.spots[0]
  w.root.box(p.x,p.y+.44,p.z,.58,.88,.60,M.wood,0x8b281f)
}`)
  },{modules:2})
  assert.ok(+(await trial()).autoContacts>0)
  await motion(5*Math.PI/2)
  await routeTest(true)
  await colors(0x8b281f)
  await edit('Add a yellow parcel to a different spot.',input=>{
    const i=input.view.spots.findIndex(p=>[marker,spot].every(q=>Math.hypot(p.x-q.x,p.z-q.z)>1))
    assert.ok(i>=0)
    return [{path:entry,before:'// Place additional street details here.',after:
      `const p=view.spots[${i}]\n  w.root.box(p.x,p.y+.31,p.z,.22,.62,.21,M.metal,0xefd739)`}]
  },{modules:1})
  await motion(7*Math.PI/2)
  await colors(0x8b281f,0xefd739)
  await edit('Repaint the existing crate in src/workflowCrate.js green.',input=>{
    checkCrate(input,'0x8b281f')
    return changeCrate('0x8b281f','0x398333')
  },{modules:1})
  await motion(9*Math.PI/2)
  await colors(0x398333,0xefd739)
  await routeTest(true)
  await edit('Repaint the existing crate in src/workflowCrate.js blue.',input=>{
    checkCrate(input,'0x398333')
    return changeCrate('0x398333',input.repair?'0x3182a3':'const broken ,')
  },{modules:1,retry:/compile/})
  await motion(11*Math.PI/2)
  await colors(0x3182a3,0xefd739)
  const previous=await saved(),diagnostics=await trial()
  assert.ok(previous)
  await edit('Move the existing crate in src/workflowCrate.js closer.',input=>{
    checkCrate(input,'0x3182a3')
    return changeCrate('const p=view.spots[0]',`const p={x:view.x,y:view.y-1.58,z:view.z+${input.repair ? .06 : 0}}`)
  },{fail:true,retry:/visible|obstruct|camera/})
  assert.equal(await saved(),previous)
  assert.deepEqual(await trial(),diagnostics)
  await motion(13*Math.PI/2)
  await colors(0x3182a3,0xefd739)
  await routeTest(true)
  assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('shibati.tab.checks'))),{total:6,pass:5,repaired:1})
  frame=null
  created.length=0
  await page.reload()
  await page.waitForSelector('#edit[aria-busy="false"][aria-pressed="true"]')
  await page.evaluate(()=>walk.stop())
  canvas=await page.locator('#scene canvas').first().elementHandle()
  await checkHost()
  await motion(15*Math.PI/2)
  await colors(0x3182a3,0xefd739)
  await routeTest(true)
  assert.equal(await submit('Undo the last edit.'),'')
  await checkHost()
  assert.equal(+(await trial()).modules,1)
  await motion(17*Math.PI/2)
  await colors(0x398333,0xefd739)
  await routeTest(true)
  assert.equal(requests,8)
  if(errors.length)throw errors[0]
  console.log('✓ Rollback, reload and local undo preserved the clock, motion, collisions and later parcel.')
}finally{
  await browser.close()
}
