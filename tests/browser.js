// Run against the built local preview or the deployed project URL.
// The WebGPU case needs a browser with an available adapter.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const base=process.argv[2]||'http://127.0.0.1:4173/'
const args=process.env.SHIBATI_VULKAN?[
  '--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface'
]:[]
const browser=await chromium.launch({args})
const failures=[]
async function load(context){
  const page=await browser.newPage(context)
  page.on('pageerror',error=>failures.push(error.message))
  page.on('console',msg=>{if(msg.type()==='error')failures.push(msg.text().slice(0,800))})
  page.on('response',res=>{if(res.status()>=400)failures.push(res.url())})
  // Test a leap year in a timezone different from the simulation's location.
  await page.clock.setFixedTime(new Date('2024-02-29T14:07:00.000Z'))
  const loaded=await page.goto(base,{waitUntil:'domcontentloaded'})
  assert.equal(loaded.status(),200)
  await page.waitForSelector('#hud:not([hidden])',{timeout:60000})
  return page
}

try {
  const page=await load({viewport:{width:1280,height:720},locale:'en-GB',timezoneId:'America/Chicago'})
  const el=selector=>page.locator(selector)
  const backend=()=>el('#scene canvas').getAttribute('data-backend')
  const value=selector=>el(selector).textContent()
  const map=()=>el('#streets').getAttribute('transform')
  assert.equal(await value('#hour'),'08:07')
  assert.equal(await value('#date'),'Feb 28')
  assert.equal(await el('html').getAttribute('lang'),'en')
  assert.equal(await el('#scene canvas').count(),1)
  console.log('Loaded',base,await backend())
  const start=await map()
  await page.keyboard.down('w')
  await page.waitForTimeout(490)
  await page.keyboard.up('w')
  await page.waitForFunction(initial=>document.querySelector('#streets').getAttribute('transform')!==initial,start)
  const after=await map()
  assert.equal(after.split('scale')[1],start.split('scale')[1])
  const bearing=await el('#pointer').getAttribute('transform')
  await page.mouse.move(500,180)
  await page.mouse.down()
  await page.mouse.move(692,238,{steps:4})
  await page.mouse.up()
  await page.waitForFunction(h=>document.querySelector('#pointer').getAttribute('transform')!==h,bearing)
  const open=()=>el('#settings').click()
  const esc=()=>page.keyboard.press('Escape')
  await el('#info').click()
  assert.ok((await value('#about p')).includes('Shibati'))
  await esc()
  await open()
  assert.equal(await el('#month option').count(),12)
  assert.equal(await el('#day option').count(),28)
  await el('[data-lang="zh"]').click()
  assert.equal(await el('html').getAttribute('lang'),'zh-CN')
  assert.equal(await value('#date'),'2月28日')
  assert.equal(await el('#month').inputValue(),'1')
  await el('#month').selectOption('6')
  await el('#day').selectOption('31')
  assert.equal(await el('#local').isChecked(),false)
  await el('#month').selectOption('1')
  assert.equal(await el('#day').inputValue(),'28')
  await el('#hours').selectOption('23')
  await el('#minutes').selectOption('59')
  assert.equal(await value('#hour'),'23:59')
  await el('#local').check()
  assert.equal(await value('#hour'),'08:07')
  await el('#people').uncheck()
  assert.equal(await el('#people').isChecked(),false)
  await el('#people').check()
  console.log('Movement, camera, date clamping, local clock and UI language passed')
  if(await backend()!=='software'){
    await el('#quality').selectOption('4k')
    const dimensions=await el('#scene canvas').evaluate(e=>[e.width,e.height])
    assert.deepEqual(dimensions,[3840,2160])
    await esc()
    await page.waitForTimeout(390)
    await page.screenshot({timeout:30000})
    console.log('Rendered',dimensions.join(' × '))
    await open()
    await el('#quality').selectOption('auto')
    if(await el('#gpu').isEnabled()){
      await el('#gpu').check()
      await page.waitForSelector('canvas[data-backend=webgpu]',{timeout:30000})
      assert.equal(await backend(),'webgpu')
      await el('#quality').selectOption('4k')
      assert.deepEqual(await el('#scene canvas').evaluate(e=>[e.width,e.height]),[3840,2160])
      await page.waitForTimeout(440)
      await el('#quality').selectOption('hd')
      await el('#gpu').uncheck()
      await page.waitForSelector('canvas[data-backend=webgl]')
      assert.equal(await backend(),'webgl')
      assert.equal(await el('#scene canvas').count(),1)
      console.log('WebGL 2 → WebGPU → WebGL 2 passed')
    }else console.log('No WebGPU adapter, verified disabled control')
  }
  await page.close()
  const phone=await load({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN',timezoneId:'Asia/Shanghai'})
  assert.equal(await phone.locator('#hour').textContent(),'22:07')
  assert.equal(await phone.locator('#date').textContent(),'2月28日')
  const mobile=await phone.evaluate(()=>{
    const {width,height}=visualViewport
    const boxes=['#clock','#tools','#map','#stick'].map(k=>document.querySelector(k).getBoundingClientRect())
    return boxes.every(b=>b.left>=0&&b.right<=width&&b.top>=0&&b.bottom<=height)&&
      boxes[0].right<boxes[1].left&&boxes[2].right<boxes[3].left
  })
  assert.ok(mobile)
  await phone.locator('#settings').tap()
  await phone.locator('[data-lang=en]').tap()
  assert.equal(await phone.locator('html').getAttribute('lang'),'en')
  await phone.locator('#preferences .close').tap()
  assert.deepEqual(failures,[])
  console.log('Mobile HUD, language and dialogs passed. No uncaught errors.')
}finally{
  await browser.close()
}
