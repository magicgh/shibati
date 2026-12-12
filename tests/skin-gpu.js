// Check GPU skinning against the independent CPU path, including blink shapes,
// joints with two influences, peddler, baskets and small animal motion.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const args=process.env.SHIBATI_VULKAN?['--use-gl=angle','--use-angle=vulkan','--ignore-gpu-blocklist','--enable-unsafe-webgpu','--enable-features=Vulkan','--disable-vulkan-surface']:[]
const browser=await chromium.launch({args})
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
    let checked=0,bad=0,worst=0,lamps=0,eyes=0,cases=0,animals=0,bytes=0
    for(const [month,hour] of [[7,13],[3,9],[11,18]]){
      walk.date(new Date(2011,month,month===3?28:4,hour,12))
      for(const [x,z] of [[.51,3.08],[room.pos[0]+.9,room.pos[2]],...state.world.animals.map(a=>[a.x+.7,a.z])]){
        walker.reset()
        Object.assign(walker,{x,z,y:walker.height(x,z)+1.58})
        if(!Number.isFinite(walker.y))walker.y=1.58
        for(const t of [.54,3.39]){
          walk.render(t)
          const groups=state.world.groups.filter(g=>g.rig)
          const data=await graphics.skin.read()
          bytes+=graphics.skin.info.upload
          let j=0
          for(const g of groups){
            const {rig,center,skeleton,scale,shade}=g
            const cpu=g.animal?rig.move(t,state.sky.climate,state.world.lamps).buffer:
              rig.animate({scale,gear:shade<1?3:0},{center,bones:skeleton},g.lamps).buffer
            if(g.animal)animals++
            else if(skeleton.lids?.blink>0)eyes++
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
    return {cases,checked,bad,worst,lamps,animals,eyes,bytes}
  })
  console.log(result)
  assert.ok(result.checked>100000&&result.animals>0)
  assert.equal(result.bad,0)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
