import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three/webgpu'
import {World} from '../src/world.js'
import {M} from '../src/math.js'
import {packGroups} from '../src/packed.js'
import {airborne,bead,splash,streak,groundAt} from '../src/air.js'
import {outlets,spray,runoffDrops,lampGlint} from '../src/rainDrops.js'
import {particles} from '../src/render/particles.js'
import {parasol} from '../src/marketCanopy.js'
import {blocked} from '../src/terrain.js'

function street(){
  const world=new World()
  world.interiors=[]
  world.stalls=[]
  world.shelters=[]
  world.patch(-4,4,-5,0,0)
  world.patch(-4,4,0,5,0,12,1.956)
  const climate={direction:[1,0],wind:0,windPhase:0,rain:1,pools:1,wetness:1,hour:11,dryHours:0}
  const sky={climate,dayMix:1}
  return {world,stock:{groups:[],key:'rain',steam:[]},sky}
}

const eye={x:0,y:1.58,z:-2,yaw:0,pitch:-.36}

test('cloth outlets follow the actual low hem in both packed and unpacked districts',()=>{
  const state=street(),{world,stock}=state
  world.shelters.push({x1:-1,x2:1,z1:-4,z2:-3,y:2.6,edge:[[-1,2,-3],[1,2,-3]]})
  world.root.face([-.7,1.96,-3],[.7,2,-3],[.7,2.1,-3],[-.7,2.1,-3],
    M.laundry,0x77554a,1,[0,.791,1,.024])
  world.finish()
  const raw=outlets(state,0,0)
  assert.equal(raw.length,1)
  assert.ok(Math.abs(raw[0].y-1.96)<.0001)
  world.groups=packGroups(world.groups)
  assert.deepEqual(outlets(state,0,0),raw)
  const stand=new World()
  parasol(stand.root,{width:1.58,canopy:0x913a27,height:.785,landing:0},true)
  stock.groups=stand.finish().groups
  const edges=outlets(state,0,0)
  assert.ok(edges.some(p=>p.cloth))
  stock.groups=[]
  assert.deepEqual(outlets(state,0,0),raw)
})

test('gravity controls release and impact, and post-shower runoff stops',()=>{
  const state=street()
  const p={x:0,y:2,z:-1,freq:.7,offset:0,size:.008,flex:0,ground:0}
  const sample=t=>{
    const hits=[]
    runoffDrops(state,p,t,1,(...args)=>hits.push(args))
    return hits
  }
  const bud=sample(-.055)[0]
  assert.equal(bud[0],bead)
  assert.ok(bud[4]>0&&bud[4]<p.size)
  for(const t of [.1,.3,.5]){
    const shot=sample(t)[0]
    assert.equal(shot[0],bead)
    assert.ok(Math.abs(shot[2]-(2-4.905*t*t))<1e-6)
  }
  const impact=sample(Math.sqrt((2-.0024)/4.905)+.046)
  assert.ok(impact.length>2&&impact.every(v=>v[0]===splash))
  Object.assign(state.sky.climate,{rain:0,dryHours:.15})
  assert.ok(sample(.2).length)
  assert.ok(Math.abs(sample(.2)[0][2]-(2-4.905*.2*.2))<1e-6)
  state.sky.climate.dryHours=2
  assert.equal(sample(.2).length,0)
})

test('a full pocket casts a higher delayed jet and denser spray than draining stone',()=>{
  const state=street()
  const sample=bowl=>{
    const hits=[]
    spray(state,{x:0,ground:.0024,z:-1,bowl},.085,1,1,.94,(...args)=>hits.push(args))
    return hits
  }
  const puddle=sample(1),flat=sample(0)
  assert.ok(flat.length>0)
  assert.ok(puddle.length>flat.length)
  assert.ok(puddle[0][2]>.047&&puddle[0][9]>0)
  assert.ok(puddle.slice(1).some(p=>p[9]<0))
  assert.ok(Math.max(...flat.map(p=>p[2]))<puddle[0][2])
  state.world.block(-.25,-1.25,.25,-.75)
  assert.equal(sample(1).length,0)
})

test('impacts stay on their own treads, clear of solids, roofs and interior floors',()=>{
  const state=street(),{world}=state
  world.block(0,.21,1,3.4)
  world.interiors.push({x1:-4,x2:-1,z1:-3,z2:4})
  world.shelters.push({x1:1,x2:4,z1:-3,z2:5,y:2.8})
  let seen=0
  for(let i=0;i<60;i++)airborne(state,i/30,eye,(kind,x,y,z,w,h,alpha,...rest)=>{
    assert.ok([x,y,z,w,h,alpha,...rest].every(Number.isFinite))
    if(kind!==splash)return
    const base=groundAt(world,x,z)
    assert.ok(base!==null&&y>=base&&y<base+.09)
    assert.ok(!blocked(world,x,z,.002))
    assert.ok(!(x< -1&&z>=-3&&z<=4))
    assert.ok(!(x>1.1&&z>=-2.9&&z<=5))
    seen++
  })
  assert.ok(seen>300)
  Object.assign(state.sky.climate,{rain:0,wetness:0,pools:0})
  state.sky.dayMix=0
  airborne(state,.6,eye,()=>assert.fail('rain rendered on a dry night'))
})

test('one shared particle mesh carries projected droplets and powered lamp highlights',()=>{
  const state=street(),lamp={p:[0,1.2,-1],r:3.1,warm:.9,strength:1}
  state.world.lamps.push(lamp)
  assert.ok(lampGlint(lamp,0,1,0)>0)
  const uniforms={angles:{value:{z:723}},resolution:{value:{x:1440,y:810}}}
  const scene=new Scene(),air=particles(scene,uniforms,{}),mesh=scene.children[0]
  air.draw(state,.3,eye)
  const geo=mesh.geometry
  const kinds=geo.getAttribute('particle')
  const n=geo.drawRange.count/6
  assert.ok(n>50&&n<9344)
  const data=kinds.data.array.subarray(0,n*32)
  assert.ok(data.every(Number.isFinite))
  const lit=()=>Array.from({length:n},(_,i)=>i*4).filter(i=>kinds.getX(i)===streak&&kinds.getZ(i)>0)
  assert.ok(lit().length>0)
  lamp.strength=0
  air.draw(state,.3,eye)
  assert.equal(lit().length,0)
  air.dispose()
  assert.equal(scene.children.length,0)
})
