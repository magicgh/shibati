// Local Vite server. On Linux use SHIBATI_VULKAN=1 for accelerated Chromium.
// Set MIRROR_FPS=30 to check a specific machine's warm frame budget.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const site=new URL(process.argv[2]||'http://127.0.0.1:5173/')
assert.ok(['127.0.0.1','localhost','[::1]'].includes(site.hostname)&&/^https?:$/.test(site.protocol))
site.search='?inspect'
const args=process.env.SHIBATI_VULKAN?['--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface']:[]
const browser=await chromium.launch({args:['--disable-dev-shm-usage',...args]})
try{
  const errors=[]
  const page=await browser.newPage({viewport:{width:1552,height:873},serviceWorkers:'block'})
  page.on('pageerror',error=>errors.push(error.message))
  await page.routeWebSocket(/.*/,()=>{})
  await page.route('**/*',r=>new URL(r.request().url()).origin===site.origin?r.continue():r.abort())
  await page.addInitScript(()=>{
    localStorage.setItem('shibati.gpu','false')
    localStorage.setItem('shibati.quality','1080p')
  })
  await page.goto(site.href)
  await page.waitForFunction(()=>!!window.walk,null,{timeout:120000})
  const initial=await page.evaluate(async()=>{
    walk.stop()
    const {state,walker:a}=walk
    state.visit=98641
    state.people=null
    walk.ui.manual(7,4,11*60+41)
    walk.render(0)
    const m=state.world.mirrors.find(v=>v.opening)
    if(!m)throw Error('Missing barber mirror opening')
    const [mx,,mz]=m.center
    const path=performance.getEntriesByType('resource').find(r=>r.name.includes('/three_webgpu.'))
    const {WebGPURenderer}=await import(path.name)
    const proto=WebGPURenderer.prototype,render=proto.render
    let stats
    proto.render=function(scene,camera){
      if(!stats||!camera.isPerspectiveCamera)return render.apply(this,arguments)
      const mirror=!!(camera.layers.mask&32)
      const info=this.info.render,calls=info.drawCalls,tris=info.triangles
      const result=render.apply(this,arguments)
      if(mirror){
        stats.reflections++
        stats.far=camera.far
        stats.height=this.getRenderTarget().height
      }
      stats[mirror?'mirrorCalls':'mainCalls']+=info.drawCalls-calls
      stats[mirror?'mirrorTriangles':'mainTriangles']+=info.triangles-tris
      return result
    }
    window.measure=async mode=>{
      a.reset()
      const wall=mode==='wall'
      const x=mx-(wall?1.47:1.638),z=mz+(wall?2.932:0)
      const turn=({side:.84,outside:1.16,back:Math.PI})[mode]??0
      Object.assign(a,{x,z,y:a.height(x,z)+1.58,yaw:Math.atan2(mx-x,mz-z)+turn,pitch:wall?.066:-.128})
      const start=performance.now()
      walk.render(1)
      const firstMs=performance.now()-start
      let prev,valid=true
      const times=[],n=60
      for(let i=0;i<n+20;i++){
        await new Promise(requestAnimationFrame)
        const now=performance.now()
        if(i===20)stats={reflections:0,mainCalls:0,mainTriangles:0,mirrorCalls:0,mirrorTriangles:0,cpuMs:0}
        if(mode==='moving'){
          a.update(1/30,Math.cos(i*.206)*.43,Math.sin(i*.21)>.8?.19:0)
          a.pitch=-.159+.138*Math.sin(i*.203)
        }
        valid&&=a.valid(a.x,a.z)
        walk.render(1+(i+1)/30)
        if(i>=20){
          stats.cpuMs+=performance.now()-now
          times.push(now-prev)
        }
        prev=now
      }
      times.sort((a,b)=>a-b)
      const row={backend:walk.graphics.backend,mode,valid,firstMs:+firstMs.toFixed(1),
        fps:+(1000*n/times.reduce((a,b)=>a+b)).toFixed(1),p95:+times[Math.floor(n*.95)].toFixed(1),
        moved:Math.hypot(x-a.x,z-a.z)>.02,far:stats.far,height:stats.height}
      for(const key of ['cpuMs','mainCalls','mainTriangles','mirrorCalls','mirrorTriangles','reflections']){
        row[key]=+(stats[key]/n).toFixed(2)
      }
      stats=null
      return row
    }
    return [walk.graphics.backend,walk.graphics.canvas.width,walk.graphics.canvas.height]
  })
  assert.deepEqual(initial,['webgl',1920,1080])
  async function measure(mode,visible){
    const row=await page.evaluate(mode=>measure(mode),mode)
    console.log(row)
    assert.ok(row.valid&&row.mainCalls>0&&row.mainTriangles>0)
    assert.equal(row.reflections,visible?1:0)
    if(visible){
      assert.ok(row.mirrorCalls>0&&row.mirrorTriangles>0)
      assert.ok(row.far>2000,'Sky dome must be inside the far plane')
      // mirrorRows sizes the target in 64-row steps from the glass's height on screen.
      assert.ok(row.height%64===0&&row.height>=192&&row.height<=768,'mirror rows '+row.height)
      if(process.env.MIRROR_FPS)assert.ok(row.fps>=Number(process.env.MIRROR_FPS))
    }
    if(mode==='moving')assert.ok(row.moved)
  }
  const gpu=await page.evaluate(()=>!document.getElementById('gpu').disabled)
  for(const backend of gpu?['webgl','webgpu','webgl']:['webgl']){
    const current=await page.evaluate(async backend=>{
      const toggle=document.getElementById('gpu')
      if(walk.graphics.backend!==backend){
        const old=walk.graphics.canvas
        toggle.checked=backend==='webgpu'
        await toggle.onchange()
        if(old.isConnected)throw Error('Old rendering canvas survived the switch')
      }
      return walk.graphics.backend
    },backend)
    assert.equal(current,backend)
    await measure('moving',true)
    await measure('front',true)
    await measure('side',true)
    for(const mode of ['wall','outside','back'])await measure(mode,false)
    await page.evaluate(()=>walk.ui.manual(6,23,11*60+20))
    await measure('front',true)
    assert.ok(await page.evaluate(()=>walk.state.sky.climate.rain>.8))
    await page.evaluate(()=>walk.ui.manual(0,8,20))
    await measure('front',true)
    assert.equal(await page.evaluate(()=>walk.ui.date.getHours()),0)
    await page.evaluate(()=>walk.ui.manual(7,4,11*60+41))
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
}
