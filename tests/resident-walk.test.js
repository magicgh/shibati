import test from 'node:test'
import assert from 'node:assert/strict'
import { calendar, weather } from '../src/climate.js'
import { World } from '../src/world.js'
import { Walker } from '../src/nav.js'
import { actors, gait, MAX_PEOPLE } from '../src/people.js'
import { pedestrianPoses, crowdClear } from '../src/separation.js'

const cold=weather(calendar(0,9,120)),summer=weather(calendar(6,22,120))
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
function street(){
  const w=new World()
  function flights(x,width){
    const body={x1:x-width/2,x2:x+width/2}
    const flats=[{...body,z1:-9,z2:3,z:-5.7,y:0},{...body,z1:6.6,z2:23,z:19.4,y:-1.63}]
    const stairs=[{...body,z1:3,z2:6.6,y:0,drop:1.63,count:10}]
    for(const q of flats)w.patch(q.x1,q.x2,q.z1,q.z2,q.y)
    w.patch(body.x1,body.x2,3,6.6,0,10,1.63)
    return {stairs,flats}
  }
  const primary=flights(0,4.75)
  w.runs=primary.stairs
  w.landings=primary.flats
  w.loops=[flights(21,2.83)]
  w.patch(2.375,19.585,-7.5,-3.9,0)
  w.loops[0].flats[0].crossing={x1:2.375,x2:19.585,z1:-7.5,z2:-3.9}
  w.animals=[{},{}]
  return w.finish()
}
function sceneFor(spec,start){
  const world=street()
  const walker=new Walker(world,{...start,pitch:0})
  return {world,walker,sky:{climate:cold},visit:1787,extra:{residents:[spec]},gpuSkin:true}
}
function checkPassage(scene,axis,sign){
  const eye=scene.walker.pose()
  actors(scene,0,eye)
  const person=scene.people[0]
  assert.ok(person.edited)
  assert.ok(scene.world.groups.some(q=>q.npc&&q.rig&&q.skeleton))
  const [initial]=pedestrianPoses(scene,0,eye,gait)
  assert.ok(distance(initial.center,[person.path[Math.floor(person.at)][0],0,person.path[Math.floor(person.at)][2]])<.28)
  let last=initial,moved=0
  for(let i=1;i<=168;i++){
    const [p]=pedestrianPoses(scene,i/24,eye,gait)
    assert.ok(crowdClear(scene.walker.crowd,eye.x,eye.z),'the player overlaps an edited person')
    assert.ok(scene.walker.valid(p.center[0],p.center[2],.313))
    const d=distance(last.center,p.center)
    assert.ok(d<.17,'unexpected leap')
    moved+=d
    last=p
  }
  const coordinate=axis===0?eye.x:eye.z
  assert.ok((last.center[axis]-coordinate)*sign>.21,'the person should pass the viewer')
  assert.ok(moved>2.78)
  for(const [x,y,z] of person.path){
    assert.ok(scene.walker.valid(x,z,.31))
    assert.ok(Math.abs(scene.walker.height(x,z,true)-y)<.001,'every footfall needs a supporting surface')
  }
}

test('a registered walker follows both directions of the selected side flight and passes the player',()=>{
  for(const direction of ['up','down']){
    const sign=direction==='up'?-1:1,x=21-sign*.38
    const person={id:14,x,z:4.85,direction,gender:'female',age:66,speed:1.23}
    const scene=sceneFor(person,{x,z:4.85+sign*1.94,yaw:direction==='up'?0:Math.PI})
    checkPassage(scene,2,sign)
    assert.ok(scene.people[0].alley)
  }
})

test('side stepping across a transverse lane happens normal to the street',()=>{
  const person={id:7,x:7.6,z:-5.3,direction:'down',speed:1.06}
  const scene=sceneFor(person,{x:9.61,z:-5.3,yaw:-Math.PI*.5})
  checkPassage(scene,0,1)
  assert.ok(Math.abs(scene.people[0].streetAngle-Math.PI*.5)<1e-5)
})

test('layer rebuilds and a season change retain gait and identity while renewing the outfit',()=>{
  const resident={id:0,x:21.3,z:11.1,direction:'up',age:74,gender:'female',role:'clerk',color:0xb1322d}
  const scene=sceneFor(resident,{x:21,z:14.3,yaw:Math.PI})
  const eye=scene.walker.pose()
  actors(scene,1,eye)
  const first=scene.people[0]
  assert.equal(first.residentId,0)
  assert.equal(first.shirt,resident.color)
  assert.ok(first.feminine&&first.age>.812&&first.coat)
  assert.equal(first.look,'clerk')
  let before
  for(let i=0;i<=48;i++)before=pedestrianPoses(scene,1+i/24,eye,gait)[0]
  for(const [j,climate] of [cold,summer].entries()){
    scene.people=null
    scene.extra={residents:[{...resident}],animals:[{}]}
    scene.sky.climate=climate
    const time=3.04+j*.04
    actors(scene,time,eye,true)
    const after=pedestrianPoses(scene,time,eye,gait)[0]
    assert.ok(distance(before.center,after.center)<.091,'a new layer returned a person to the initial location')
    assert.equal(scene.people[0].variant,first.variant)
    assert.equal(scene.people[0].path,first.path)
    assert.equal(scene.people[0].shirt,resident.color)
    before=after
  }
  assert.ok(!scene.people[0].coat)
  scene.extra=null
  actors(scene,3.14,eye)
  assert.ok(scene.people.every(p=>!p.edited))
})

test('a layer and the original street share a bounded pool, including animals and the cart keeper',()=>{
  const scene=sceneFor({id:10,x:.56,z:7.2,direction:'up'},{x:0,z:0,yaw:0})
  scene.world.residents=[{...scene.extra.residents[0]},...Array.from({length:24},(_,i)=>({
    id:i+11,x:.5,z:-4.1+.91*i,direction:i%2?'up':'down',age:39
  }))]
  scene.extra.animals=[{},{},{}]
  scene.walker=null
  scene.sky.climate=weather(calendar(4,16,695))
  actors(scene,1.1,{x:0,y:2,z:-130,yaw:0})
  const ids=new Set(scene.people.map(p=>p.residentId))
  assert.equal(ids.size,scene.people.length)
  assert.equal(ids.size,14)
  assert.ok(scene.people.length<=MAX_PEOPLE)
  assert.ok(ids.has(10))
})

test('a new cross street with no city-wide circuit supports a local walk',()=>{
  const world=new World()
  world.patch(-13,13,-1.64,1.64,0)
  world.residents=[{id:0,x:2,z:.3,yaw:-Math.PI*.5,speed:.66}]
  world.finish()
  const walker=new Walker(world,{x:6,z:0,yaw:-Math.PI*.5,pitch:0})
  const scene={world,walker,visit:401,sky:{climate:summer},gpuSkin:false}
  actors(scene,0,walker.pose())
  const current=scene.people[0]
  assert.ok(scene.world.groups.some(g=>g.npc&&g.buffer))
  assert.ok(gait(current,2).center[0]<gait(current,0).center[0]-.51)
})
