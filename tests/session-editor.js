// No real credentials, outgoing model calls or write access are required.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const start=process.argv[2]??'http://127.0.0.1:4173/'
const args=process.env.SHIBATI_VULKAN?['--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface']:[]
const b=await chromium.launch({args})
const page=await b.newPage({locale:'en-US',viewport:{width:1280,height:720}})
const requests=[],warnings=[]
let bad=false
page.on('pageerror',e=>{warnings.push(e.message);console.error(e.message)})
page.on('console',msg=>{if(msg.type()==='error')console.log(msg.type(),msg.text().slice(0,260))})
await page.route('https://edits.invalid/**',async route=>{
  const req=route.request()
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST'}})
  assert.equal(req.method(),'POST')
  assert.equal(req.headers().authorization,'Bearer mock-only-key')
  assert.ok(!req.postData().includes('mock-only-key'))
  requests.push(req.postData())
  const patches=[{path:'src/additions.js',before:'// Place additional street details here.',
    after:bad?'const invalid , = ;':"const p=view.spots[0]; if(!p)return; w.root.box(p.x,p.y+.44,p.z,.63,.88,.6,M.wood,0xc83d14)"}]
  await route.fulfill({json:{choices:[{message:{content:JSON.stringify({patches})}}]},headers:{'Access-Control-Allow-Origin':'*'}})
})
const wait=()=>page.waitForSelector('#edit',{timeout:60000})
async function test(){
  await page.goto(start)
  await wait()
  await page.click('#edit')
  await page.fill('#apiBase','https://edits.invalid/v1')
  await page.fill('#apiKey','mock-only-key')
  await page.fill('#apiModel','simulation-1')
  await page.fill('#editPrompt','Put a red wooden box on a nearby landing.')
  await page.click('#applyEdit')
  const applied=async ()=>{
    await page.waitForFunction(()=>document.querySelector('iframe.live')||document.querySelector('#editError')?.textContent,null,{timeout:95000})
    assert.equal(await page.locator('#editError').textContent(),'')
    const iframe=page.locator('iframe.live')
    assert.equal(await iframe.getAttribute('sandbox'),'allow-scripts')
    const opened=await (await iframe.elementHandle()).contentFrame()
    assert.ok(await opened.evaluate(()=>{try{sessionStorage.getItem('test');return false}catch{return true}}))
    assert.ok(await opened.evaluate(()=>{try{parent.document.documentElement;return false}catch{return true}}))
    await opened.locator('#scene canvas').waitFor()
    console.log('Applied in',await iframe.getAttribute('data-backend'),'with',await iframe.getAttribute('data-faces'),'faces')
    return opened
  }
  await applied()
  assert.equal(requests.length,1)
  await page.reload()
  await wait()
  const edited=await applied()
  assert.equal(requests.length,1)
  console.log('Refresh restored the patch without a second request')
  bad=true
  await page.click('#edit')
  await page.fill('#editPrompt','Move the shelf.')
  await page.click('#applyEdit')
  await page.waitForFunction(()=>!!document.querySelector('#editError')?.textContent,null,{timeout:60000})
  assert.equal(requests.length,2)
  assert.ok(!requests[1].includes('Put a red wooden box'))
  assert.ok(!edited.isDetached())
  assert.ok(await page.locator('iframe.live').count())
  await page.click('#clearKey')
  assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('shibati.tab.api')).key),'')
  assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('mock-only-key')),false)
  await page.click('#resetEdit')
  assert.equal(await page.locator('iframe').count(),0)
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('shibati.tab.scene')),null)
  assert.deepEqual(warnings,[])
  console.log('Rejected invalid code, cleared credentials and returned to the original scene')
}
try{await test()}finally{await b.close()}
