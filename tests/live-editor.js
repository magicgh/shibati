// Only local fixtures. No API keys or live services are used by this test.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.argv[2]??'http://127.0.0.1:5173/'
const args=process.env.SHIBATI_VULKAN?['--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface']:[]
const browser=await chromium.launch({args})
const page=await browser.newPage({locale:'en-US',viewport:{width:1600,height:900}})
let response,requests=0
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,250))})
await page.route('https://edits.invalid/**',async route=>{
  const req=route.request()
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST'}})
  const body=req.postDataJSON()
  requests++
  const input=JSON.parse(body.messages[1].content)
  assert.ok(input.view.spans.length)
  assert.ok(input.view.spots.length)
  assert.match(body.messages[0].content,/independent/i)
  const patches=[{path:'src/additions.js',before:'place(w, view, [])',after:'place(w, view, '+JSON.stringify(response)+')'}]
  await route.fulfill({json:{choices:[{message:{content:JSON.stringify({patches})}}]},headers:{'Access-Control-Allow-Origin':'*'}})
})
const wait=()=>page.waitForSelector('#edit',{timeout:60000})
const done=()=>page.waitForSelector('#edit[aria-busy="false"]',{timeout:60000})
const save=async id=>{
  if(process.env.ARTIFACTS)await page.screenshot({path:process.env.ARTIFACTS+'/live-'+id+'.png'})
}
async function edit(prompt,items,error){
  response=items
  await page.click('#edit')
  await page.fill('#editPrompt',prompt)
  const then=performance.now()
  await page.click('#applyEdit')
  await done()
  const message=await page.textContent('#editError')
  if(error)assert.match(message,error)
  else assert.equal(message,'')
  assert.equal(await page.locator('iframe').count(),0)
  assert.equal(await page.locator('#edit.unread').count(),1)
  console.log(prompt,Math.round(performance.now()-then),'ms')
}
try{
  await page.addInitScript(gpu=>{
    localStorage.setItem('shibati.gpu',String(gpu))
    sessionStorage.setItem('shibati.tab.api',JSON.stringify({provider:'compatible',base:'https://edits.invalid/v1',key:'fixture-only',model:'fixture'}))
  },!process.env.GL)
  await page.goto(new URL('?inspect',base).href)
  await wait()
  const inspect=await page.evaluate(()=>Boolean(window.walk))
  if(inspect)await page.evaluate(()=>{walk.settings.people=false;walk.ui.manual(7,4,13*60+10)})
  await edit('Add a pug on this landing.',[{kind:'pug',spot:0}])
  if(inspect){
    const result=await page.evaluate(()=>{
      const {state,walker}=walk
      const obj=state.extra.animals[0]
      const eye=walker.pose()
      const angle=Math.atan2(obj.x-eye.x,obj.z-eye.z)
      Object.assign(walker,{x:obj.x-1.35*Math.sin(angle),z:obj.z-1.35*Math.cos(angle),yaw:angle,pitch:-.415,y:obj.y+.906})
      walk.stop()
      walk.render(obj.start??0)
      return [state.extra.stats,walker.valid(obj.x,obj.z),walk.graphics.backend]
    })
    console.log(result)
    assert.ok(result[0].moving>=6)
    assert.equal(result[1],false)
    await save('pug')
    await page.evaluate(()=>{walk.walker.reset();walk.stop(false)})
  }
  await edit('Add a real dog by the road.',[{kind:'bench'}],/did not move/)
  await edit('Hang six red lanterns across the steps that sway and light up at dusk.',[{kind:'lanterns',count:6}])
  if(inspect){
    assert.equal(await page.evaluate(()=>walk.state.extra.stats.lights),6)
    for(const [hour,name] of [[13,'day'],[20,'night']]){
      await page.evaluate(h=>walk.ui.manual(7,4,h*60+15),hour)
      await page.waitForTimeout(495)
      await save('lanterns-'+name)
    }
  }
  await page.reload()
  await wait()
  await done()
  assert.equal(requests,4)
  assert.equal(await page.getAttribute('#edit','aria-pressed'),'true')
  if(inspect){
    const markers=await page.evaluate(()=>[walk.state.extra.animals.length,walk.state.extra.festoon.length,walk.ui.date.getHours(),walk.ui.date.getMinutes()])
    assert.deepEqual(markers,[1,6,20,15])
  }
  assert.equal(await page.locator('#undoEdit').count(),0)
  await page.click('#edit')
  await page.fill('#editPrompt','Undo the last edit')
  await page.click('#applyEdit')
  await done()
  if(inspect)assert.deepEqual(await page.evaluate(()=>[walk.state.extra.animals.length,walk.state.extra.festoon?.length??0]),[1,0])
  assert.equal(requests,4)
  await page.click('#settings')
  await page.click('#resetEdit')
  assert.equal(await page.getAttribute('#edit','aria-pressed'),'false')
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('shibati.tab.scene')),null)
  assert.deepEqual(errors,[])
  console.log('Live editing, motion check, lighting, restoration and reset passed')
}finally{await browser.close()}
