import test from 'node:test'
import assert from 'node:assert/strict'

// A page's module worker, played in this process. The real worker module
// answers each job in a later task, through the same clone and transfer.
let bakery=null,jobs=0,hide=null
globalThis.window={addEventListener(type,f){if(type==='pagehide')hide=f}}
globalThis.self={postMessage(data,transfer){
  const reply=structuredClone(data,{transfer}),to=bakery
  if(reply.model.group)reply.model.group.baked=true
  setTimeout(()=>to.onmessage({data:reply}))
}}
globalThis.Worker=class{
  constructor(){bakery=this}
  postMessage(job){
    jobs++
    const copy=structuredClone(job)
    setTimeout(()=>self.onmessage({data:copy}))
  }
  terminate(){}
}
await import('../src/animal.worker.js')
const {animals}=await import('../src/animals.js')
const {AnimalRig}=await import('../src/animalRig.js')
const {World}=await import('../src/world.js')

const tick=()=>new Promise(r=>setTimeout(r,1))
const cat={cat:true,x:0,y:0,z:0,yaw:0}
const sizes=[0,1,2].map(lod=>new AnimalRig(cat,lod,0).group.n)
function frame(w,t,eye,dayMix=1){
  w.groups=[]
  animals({world:w,sky:{dayMix,climate:{hour:13,temp:20,rain:0,index:200}},clockSecond:0},t,eye)
  return w.groups.find(g=>g.animal)
}

test('walking up to the cat draws only levels baked by the worker',async()=>{
  const w=new World(),home={...cat}
  w.animals=[home]
  let t=10,drawn=0,finest=null
  for(let z=34;z>1;z-=2.18/30){
    const g=frame(w,t,{x:0,y:1.86,z})
    t+=1/30
    await tick()
    if(!g)continue
    drawn++
    assert.ok(g.baked,`built on the frame path at ${z.toFixed(2)} m`)
    if(z<1.9)finest??=g.n
  }
  assert.ok(drawn>300)
  assert.equal(finest,sizes[0])
  // At dusk the day pupils stay until the night ones arrive.
  const day=frame(w,t,{x:0,y:1.86,z:1},.9)
  t+=1/30
  assert.equal(frame(w,t,{x:0,y:1.86,z:1},.3),day)
  let night=day
  for(let i=0;i<50&&night===day;i++){
    await tick()
    night=frame(w,t+=1/30,{x:0,y:1.86,z:1},.3)
  }
  assert.ok(night.baked&&night!==day&&night.n===sizes[0])
})

test('a jump next to an animal builds its level at once',async()=>{
  const w=new World(),home={...cat,x:40}
  w.animals=[home]
  let t=100
  for(let z=29;z>20;z-=2.18/30){
    frame(w,t,{x:40,y:1.86,z})
    t+=1/30
    await tick()
  }
  const far=frame(w,t,{x:40,y:1.86,z:20})
  assert.ok(far.baked&&far.n===sizes[2])
  const before=jobs
  const near=frame(w,t+30,{x:40,y:1.86,z:1})
  assert.ok(!near.baked&&near.n===sizes[0])
  assert.equal(jobs,before)
})

test.after(()=>hide())
