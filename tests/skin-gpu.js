// Check GPU skinning against the independent CPU path, including blink shapes,
// facial shape keys, joints with two influences, peddler, baskets and small
// animal motion.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'

// Headless WebGPU needs the full Chromium build, native Vulkan without a
// window surface, and ANGLE on EGL for the GL side.
const icd='/usr/share/vulkan/icd.d/nvidia_icd.json'
const browser=process.env.SHIBATI_VULKAN?await chromium.launch({channel:'chromium',
  args:['--no-sandbox','--enable-unsafe-webgpu','--ignore-gpu-blocklist','--disable-gpu-sandbox',
    '--enable-features=Vulkan,WebGPUService','--use-vulkan=native','--disable-vulkan-surface',
    '--use-gl=angle','--use-angle=gl-egl'],
  env:fs.existsSync(icd)?{...process.env,VK_ICD_FILENAMES:icd}:process.env}):await chromium.launch()
try{
  const page=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))})
  await page.routeWebSocket(/.*/,()=>{})
  await page.goto('http://127.0.0.1:5173/?inspect')
  await page.waitForFunction(()=>window.walk?.graphics?.skin?.ready&&window.walk.state.diffuse,null,{timeout:60000})
  const result=await page.evaluate(async()=>{
    const {state,walker,graphics}=walk
    walk.stop()
    walk.settings.local=false
    state.visit=107594
    state.people=null
    const room=state.world.interiors.find(a=>a.kind==='noodles')
    let checked=0,bad=0,worst=0,lamps=0,eyes=0,cases=0,animals=0,bytes=0,keyed=0
    for(const [month,hour] of [[7,13],[3,9],[11,18]]){
      walk.date(new Date(2011,month,month===3?28:4,hour,12))
      for(const [x,z] of [[.51,3.08],[room.pos[0]+.9,room.pos[2]],...state.world.animals.map(a=>[a.x+.7,a.z])]){
        walker.reset()
        Object.assign(walker,{x,z,y:walker.height(x,z)+1.58})
        if(!Number.isFinite(walker.y))walker.y=1.58
        for(const t of [.54,3.39]){
          walk.render(t)
          // Wait until everyone within keyed range shows a keyed level from
          // the mesh worker, then hold a fixed expression so both paths see
          // large weights.
          for(const p of state.people)p.expression={smile:.7,jawOpen:.55,browRaise:.4,squint:.3,pucker:.2}
          const ready=()=>state.world.groups.filter(g=>g.rig&&!g.animal).every(g=>
            Math.hypot(g.center[0]-walker.x,g.center[1]+1-walker.y,g.center[2]-walker.z)>10.4||g.rig.lod<=1&&g.rig.keys)
          for(let k=0;k<60&&!ready();k++){
            await new Promise(r=>setTimeout(r,150))
            walk.render(t)
          }
          walk.render(t+.01)
          walk.render(t+1)
          const groups=state.world.groups.filter(g=>g.rig)
          const data=await graphics.skin.read()
          bytes+=graphics.skin.info.upload
          let j=0
          for(const g of groups){
            const {rig,center,skeleton,scale,shade}=g
            const cpu=g.animal?rig.move(t+1,state.sky.climate,state.world.lamps).buffer:
              rig.animate({scale,gear:shade<1?3:0},{center,bones:skeleton},g.lamps,g.keys).buffer
            if(g.animal)animals++
            else if(skeleton.lids?.blink>0)eyes++
            if(g.keys?.some(w=>w>.1))keyed++
            for(let i=0;i<cpu.length;i++,j++){
              const d=Math.abs(cpu[i]-data[j])
              if(!Number.isFinite(d)||d>.00045)bad++
              if(i%16>=14)lamps=Math.max(lamps,d)
              else worst=Math.max(worst,d)
            }
            checked+=cpu.length/16
          }
          if(data.length!==j)throw new Error('output size mismatch')
          cases++
        }
      }
    }
    return {cases,checked,bad,worst,lamps,animals,eyes,keyed,bytes}
  })
  console.log(result)
  assert.ok(result.checked>100000&&result.animals>0&&result.keyed>0)
  assert.equal(result.bad,0)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
