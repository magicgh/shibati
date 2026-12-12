// Broad scene changes use a separate renderer. The parent retains the one
// real UI and clock. Both provider responses are local Playwright fixtures.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const address=new URL('?inspect',process.argv[2]||'http://127.0.0.1:5173/')
const args=process.env.SHIBATI_VULKAN?['--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface']:[]
const browser=await chromium.launch({args})
const page=await browser.newPage({locale:'en-US',viewport:{width:1350,height:760}})
page.setDefaultTimeout(88000)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,175))})
let calls=0,mode='tower'
const tower='src/skyline/illumination.js'
await page.route('https://edits.invalid/**',async route=>{
  if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{
    'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST'}})
  const data=JSON.parse(route.request().postDataJSON().messages[1].content)
  calls++
  if(data.repair)console.log('Retry',data.repair.reason)
  const patch=mode==='tower'?{path:tower,before:'0x26d6f0',after:'0xf68f41'}:mode==='lamp'?
    {path:'src/additions.js',before:'place(w, view, [])',after:'place(w, view, [{"kind":"lanterns","count":4}])'}:
    {path:'src/ui.js',before:'import',after:'/* blocked */ import'}
  await route.fulfill({json:{choices:[{message:{content:JSON.stringify({patches:[patch]})}}]},headers:{'Access-Control-Allow-Origin':'*'}})
})
const edit=async(prompt,error)=>{
  const start=performance.now()
  await page.click('#edit')
  await page.fill('#editPrompt',prompt)
  await page.click('#applyEdit')
  await page.waitForSelector('#edit[aria-busy=false]')
  const message=await page.textContent('#editError')
  console.log(mode,Math.round(performance.now()-start),'ms',message)
  if(error)assert.match(message,error)
  else assert.equal(message,'')
}
try{
  await page.routeWebSocket(/.*/,()=>{})
  await page.addInitScript(gpu=>{
    if(window!==top)return
    localStorage.setItem('shibati.gpu',String(gpu))
    localStorage.setItem('shibati.clock',JSON.stringify({m:7,d:4,minutes:1171,seconds:27,rate:5,playing:false}))
    sessionStorage.setItem('shibati.tab.api',JSON.stringify({provider:'compatible',base:'https://edits.invalid/v1',key:'fixture-only',model:'fixture'}))
  },!process.env.GL)
  await page.goto(address.href)
  await page.waitForSelector('#edit')
  const inspect=await page.evaluate(()=>!!window.walk)
  const source=await page.evaluate(()=>fetch('edit/source.json').then(r=>r.json()))
  for(const key of ['src/main.js','src/ui.js','src/atlas.js','src/clockState.js','src/session/editor.js','src/controls.js','src/style.css','index.html']){
    assert.equal(source[key],undefined)
  }
  assert.ok(source[tower].includes('0x26d6f0'))
  const time=()=>page.evaluate(()=>document.querySelector('#hour').textContent)
  const first=await time()
  assert.match(first,/7:31/)
  await edit('Change the blue rooftop light on the tower to orange.')
  const iframe=page.locator('iframe.trial.live')
  assert.equal(await iframe.count(),1)
  const element=await iframe.elementHandle()
  const surface=await element.contentFrame()
  assert.equal(await surface.locator('#scene canvas').count(),1)
  assert.equal(await surface.locator('input,dialog,textarea').count(),0)
  assert.equal(await page.locator('#hud').isVisible(),true)
  assert.equal(await surface.evaluate(()=>{try{return !!parent.document}catch{return false}}),false)
  assert.equal(await time(),first)
  assert.equal(await page.getAttribute('#edit','aria-pressed'),'true')
  const pos=()=>page.evaluate(()=>walk.walker.z)
  if(inspect){
    const z=await pos()
    await page.keyboard.down('w')
    await page.waitForTimeout(394)
    await page.keyboard.up('w')
    await page.waitForFunction(a=>Math.abs(walk.walker.z-a)>.046,z)
    await page.evaluate(()=>walk.ui.manual(7,4,1177))
  }
  const saved=await time()
  mode='lamp'
  await edit('Hang four lanterns over this staircase.')
  assert.ok(await element.evaluate(n=>n.isConnected))
  assert.equal(await iframe.getAttribute('data-hot'),'true')
  assert.equal(await iframe.getAttribute('data-modules'),'0')
  assert.equal(await time(),saved)
  mode='ui'
  await edit('Change the interface.',/protected/)
  assert.equal(calls,3)
  assert.equal(await iframe.count(),1)
  assert.equal(await time(),saved)
  mode='undo'
  await edit('撤销上一次修改')
  assert.equal(calls,3)
  assert.equal(await iframe.count(),1)
  assert.equal(await iframe.getAttribute('data-hot'),'true')
  await edit('Reset scene')
  assert.equal(await page.locator('iframe').count(),0)
  assert.equal(await page.getAttribute('#edit','aria-pressed'),'false')
  assert.equal(await time(),saved)
  assert.equal(calls,3)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
