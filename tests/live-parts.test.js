import {strict as assert} from 'node:assert'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {M} from '../src/math.js'
import {World} from '../src/world.js'
import {calendar} from '../src/climate.js'
import {skyTime} from '../src/solar.js'
import {motion,posePart} from '../src/live/parts.js'
import {measureAdditions} from '../src/live/placement.js'
import {place,motionProof,updateDetails} from '../src/live/details.js'
import {observe} from '../src/session/look.js'
import {recipe,prepareLayer} from '../src/session/layer.js'
import {expectation,shortContext} from '../src/session/intent.js'

const view={x:0,y:1.58,z:0,yaw:0,pitch:-.205,aspect:16/9,
  spots:[{x:.21,y:0,z:3.1,yaw:0,width:1.63},{x:-1.1,y:0,z:3.29,yaw:-.3,width:1.31}],
  spans:[{x:0,y:2.15,feet:-1.33,z:4.5,yaw:0,width:4.46}]}
const state=()=>({sky:skyTime(calendar(7,4,780)),world:new World(4).finish(),feet:[],soles:[]})
const file='src/additions.js',before='place(w, view, [])'
const original={[file]:readFileSync(new URL('../src/additions.js',import.meta.url),'utf8')}
const data=after=>recipe(original,{[file]:original[file].replace(before,after)},[{path:file}])

test('structured placements accept only literal data at the unique call',()=>{
  const items=[{kind:'fan',spot:1,color:'#6f8b73',speed:.7}]
  assert.deepEqual(data('place(w, view, '+JSON.stringify(items)+')'),items)
  for(const expression of ['[sideEffect()]','[/* custom */{"kind":"cat"}]','[{"kind":"cat","__proto__":{}}]'])
    assert.equal(data('place(w, view, '+expression+')'),null)
  assert.equal(data('place(w, view, [{"kind":"dog"}]); other()'),null)
  assert.throws(()=>data('place(w, view, [{"kind":"cat","spot":-1}])'),/position/)
  assert.throws(()=>data('place(w, view, [{"kind":"fan","speed":"2"}])'),/detail/)
})
test('short descriptions work in both languages and static art has no motion requirement',()=>{
  for(const description of ['放一只哈巴狗','Add a pug','挂两盏红灯笼','Place a brass fan']){
    assert.equal(shortContext(description),true)
    assert.ok(expectation(description).animated)
  }
  assert.equal(shortContext('remove the fan'),false)
  assert.ok(!expectation('画一张小狗的海报').animated)
  assert.ok(!expectation('add a ceramic cat figurine').animated)
})
test('a jointed pug has separate poses, visible contact and a collision footprint',()=>{
  const s=state(),expect=expectation('Add a dog')
  assert.throws(()=>prepareLayer(s,view,[{kind:'bench'}],expect),/still/)
  assert.throws(()=>prepareLayer(s,view,[{kind:'fan'}],expect),/detail/)
  const layer=s.extra=prepareLayer(s,view,[{kind:'pug'}],expect)
  assert.ok(layer.stats.parts>=11)
  assert.ok(layer.stats.faces>2000)
  assert.ok(layer.stats.moving>=7)
  assert.equal(layer.solids.length,1)
  updateDetails(s,.66,view)
  const initial=s.world.groups.at(-1).buffer.slice()
  s.world.groups.length=0
  updateDetails(s,4.1,view)
  const next=s.world.groups.at(-1).buffer
  assert.ok(next.every(Number.isFinite))
  assert.ok(next.some((n,i)=>Math.abs(n-initial[i])>.002))
  assert.ok(s.soles.length>=4)
})
test('light, wind and pivot transforms respond independently in one simulation tick',()=>{
  const s=state()
  const lamps=prepareLayer(s,view,[{kind:'lanterns',count:6}],expectation('Add lanterns that light up'))
  assert.equal(lamps.stats.lights,6)
  assert.equal(lamps.stats.moving,6)
  assert.equal(lamps.solids.length,2)
  const fan=prepareLayer(s,view,[{kind:'fan',speed:.33}])
  const plant=prepareLayer(s,view,[{kind:'plant'}])
  assert.equal(fan.stats.moving,1)
  assert.equal(plant.stats.moving,22)
  const p=fan.motion[0]
  const g=posePart(p,s.sky,.4,s.world)
  const data=g.buffer.slice()
  posePart(p,s.sky,1.12,s.world)
  assert.ok(data.every(Number.isFinite))
  assert.ok(g.buffer.some((x,i)=>Math.abs(x-data[i])>.02))
  assert.ok(g.buffer.every((x,i)=>i%16!==2||Math.abs(x-data[i])<.00001))
})
test('custom assemblies have to be in view, finite and on a working pivot',()=>{
  const s=state(),w=new World()
  w.root.box(0,1,2,1,1,1,M.wood,0x663333)
  measureAdditions(w,view,world=>world.root.box(0,1,-6,1,1,1,M.wood,0x553322))
  assert.equal(w.placement.seen,0)
  measureAdditions(w,view,world=>{
    motion(world.root,[0,1,3],g=>g.box(0,0,0,.1,.15,.16,M.metal,0xaaccbb),({t})=>({roll:.5*t}))
  })
  assert.ok(w.placement.seen>0)
  assert.equal(motionProof(w,s.sky).moving,1)
  assert.throws(()=>prepareLayer(s,{...view,yaw:Math.PI},[{kind:'pug'}]),/position/)
  assert.throws(()=>place(w,{spots:[]},[{kind:'bench'}]),/position/)
})
test('foliage written as code has to answer the wind, not only the clock',()=>{
  const ground=new World(4)
  ground.patch(-4,4,-3,9,0)
  const s={...state(),world:ground.finish()}
  const expect=expectation('Add a potted plant')
  assert.equal(expect.sway,true)
  assert.ok(!expectation('put a bench under the tree').sway)
  assert.ok(!expectation('在树下放一张长凳').sway)
  const plant=sway=>w=>{
    const f=w.root.child(.21,0,3.1,0)
    f.box(0,.12,0,.3,.24,.3,M.concrete,0x7a4a35)
    for(let i=0;i<3;i++)motion(f,[0,.24,0],g=>g.box(.05*i,.2,0,.04,.4,.01,M.cloth,0x4a6a30),sway(i))
  }
  assert.throws(()=>prepareLayer(s,view,[],expect,plant(i=>({t})=>({pitch:.1*Math.sin(2*t+i)}))),/weather/)
  const layer=prepareLayer(s,view,[],expect,plant(i=>({t,wind})=>({pitch:.1*wind*Math.sin(2*t+i)+.02*Math.sin(3*t)})))
  assert.equal(layer.stats.swaying,3)
  assert.ok(prepareLayer(s,view,[{kind:'plant',spot:0}],expect).stats.swaying>0)
  assert.ok(prepareLayer(s,view,[{kind:'lanterns',count:3}],expectation('挂一串灯笼')).stats.swaying>0)
})
test('spans follow measured treads and ignore flights behind the camera',()=>{
  const w=new World()
  w.interiors=[];w.stalls=[]
  w.patch(-3,3,-2,2,0)
  w.patch(-2,2,2,6,0,12,-1.8)
  w.runs.push({x1:-2,x2:2,z1:2,z2:6,count:12})
  const ahead=observe(w,view),behind=observe(w,{...view,yaw:Math.PI})
  assert.ok(ahead.spans.length)
  assert.equal(behind.spans.length,0)
  for(const cable of ahead.spans){
    assert.equal(cable.width,3.84)
    assert.ok(Math.abs(cable.y-cable.feet-3.48)<.002)
  }
})
