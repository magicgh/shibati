// With the local Vite preview running, run node tests/routes-input.js [url].
// Hold just the application's draw frame. Chromium still delivers real input
// events with their original timing, including complete taps between frames.
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const url = new URL(process.argv[2] || 'http://127.0.0.1:5173/')
url.searchParams.set('inspect','')
const browser = await chromium.launch(process.env.SHIBATI_VULKAN ? {args:[
  '--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface'
]} : {})
try {
  const page = await browser.newPage({ viewport:{width:640,height:400}, hasTouch:true })
  // The app stays on one build during a held frame, even if a parallel
  // development edit prompts Vite to broadcast a full reload.
  await page.routeWebSocket(/.*/,()=>{})
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    const gate = window.gate = {hold:false, frame:null}
    window.requestAnimationFrame = cb => {
      if (!gate.hold || cb.name !== 'frame') return raf(cb)
      gate.frame = cb
      return -1
    }
  })
  await page.goto(url.href,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(() => window.walk?.graphics && !document.getElementById('hud').hidden)
  await page.evaluate(() => { window.gate.hold = true })
  await page.waitForFunction(() => window.gate.frame !== null)

  const {keyboard,mouse} = page
  const reset = () => page.evaluate(() => {
    window.walk.walker.reset()
    return window.walk.walker.pose()
  })
  const draw = () => page.evaluate(() => {
    window.gate.frame(performance.now())
    return window.walk.walker.pose()
  })
  const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)
  const failures = []
  const check = (pass,message) => { if (!pass) failures.push(message) }
  console.log('Backend', await page.evaluate(() => window.walk.graphics.backend))

  for (const key of ['w','a','ArrowRight']) {
    const start = await reset()
    await keyboard.press(key,{delay:80})
    await page.waitForTimeout(25)
    const pose = await draw()
    const delta = key==='w' ? pose.z-start.z : key==='a' ? start.x-pose.x : pose.yaw-start.yaw
    check(delta>.02, `Lost an 80 ms ${key} tap`)
  }
  const stick = await page.locator('#stick').boundingBox()
  const gait=()=>page.locator('#stick').evaluate(el=>({
    fast:el.classList.contains('fast'),
    shown:getComputedStyle(el.querySelector('#knob svg')).opacity==='1',
    offset:el.querySelector('#knob').style.transform
  }))
  await keyboard.down('w')
  const regular=await gait()
  await keyboard.down('ShiftLeft')
  const running=await gait()
  check(!regular.fast&&!regular.shown&&running.fast&&running.shown&&regular.offset!==running.offset,'Shift did not change stick appearance and throw')
  await keyboard.down('ShiftRight')
  await keyboard.up('ShiftLeft')
  check((await gait()).fast,'Releasing just one Shift cleared sprint')
  await keyboard.up('ShiftRight')
  check(!(await gait()).fast&&(await gait()).offset===regular.offset,'Shift release did not restore walk throw')
  await keyboard.up('w')
  const start = await reset()
  await mouse.move(stick.x+stick.width*.7,stick.y+stick.height*.3)
  await mouse.down()
  await page.waitForTimeout(80)
  await mouse.up()
  await page.waitForTimeout(25)
  const pose = await draw()
  check(pose.x>start.x+.02 && pose.z>start.z+.02,'Lost a diagonal stick tap')

  const session = await page.context().newCDPSession(page)
  const touch = (type,touchPoints=[]) => session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const thumb = {id:1,x:stick.x+stick.width*.5,y:stick.y+stick.height*.5}
  const push = {...thumb,y:thumb.y-stick.height*.3}
  await touch('touchStart',[thumb])
  await touch('touchMove',[{...thumb,y:thumb.y-stick.height*.45}])
  await page.waitForFunction(()=>document.getElementById('stick').classList.contains('fast'))
  check((await gait()).fast,'The outer touch band failed to engage sprint')
  await touch('touchMove',[push])
  await page.waitForFunction(()=>!document.getElementById('stick').classList.contains('fast'))
  check(!(await gait()).fast,'Pulling back on the touch stick did not return to a walk')
  await touch('touchEnd')
  const mapScale = () => page.evaluate(() => document.getElementById('streets').getCTM().a)
  const scale = await mapScale()
  const mobileStart = await reset()
  await touch('touchStart',[thumb])
  await touch('touchStart',[thumb,{id:2,x:190,y:180}])
  await touch('touchMove',[push,{id:2,x:238,y:159}])
  await page.waitForTimeout(95)
  await touch('touchEnd')
  const mobileEnd = await draw()
  check(mobileEnd.z>mobileStart.z+.02 && mobileEnd.yaw>mobileStart.yaw+.04,
    'Walking and looking interfered with one another on touch')
  const map = await page.locator('#map').boundingBox()
  await mouse.move(map.x+map.width/2,map.y+map.height/2)
  await mouse.wheel(0,-200)
  await draw()
  check(await mapScale()===scale,'Map scale changed')

  await reset()
  await touch('touchStart',[push])
  await page.waitForTimeout(95)
  await draw()
  await touch('touchCancel')
  const cancel = await page.evaluate(() => window.walk.walker.pose())
  await page.waitForTimeout(80)
  check(distance(cancel,await draw())<.001,'Movement continued after a cancelled touch')
  check(!await page.locator('#stick').evaluate(el => el.classList.contains('active')),
    'Joystick stayed engaged after a cancelled touch')

  const origin = await reset()
  await keyboard.down('w')
  await page.waitForTimeout(300)
  const progress = distance(origin,await draw())
  await keyboard.up('w')
  check(progress>.38,`Only moved ${progress.toFixed(3)} m during a 300 ms hold`)

  for (const kind of ['blur','dialog','visibilitychange']) {
    await reset()
    await keyboard.down('Shift')
    await keyboard.down('w')
    await page.waitForTimeout(115)
    await draw()
    const interrupted = await page.evaluate(kind => {
      if (kind==='dialog') document.getElementById('about').showModal()
      else (kind==='blur'?window:document).dispatchEvent(new Event(kind))
      return window.walk.walker.pose()
    },kind)
    check(!(await gait()).fast,'Sprint indicator stuck after '+kind)
    await keyboard.up('w')
    await keyboard.up('Shift')
    if (kind==='dialog') {
      await page.waitForTimeout(100)
      await draw()
      await page.evaluate(() => document.getElementById('about').close())
    }
    await page.waitForTimeout(110)
    const coast = distance(interrupted,await draw())
    check(coast<.001,`Coasted ${coast.toFixed(3)} m after ${kind}`)
  }
  assert.deepEqual(failures,[])
  console.log('All low frame rate input checks passed')
} finally {
  await browser.close()
}
