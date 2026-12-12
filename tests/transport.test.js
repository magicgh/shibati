import test from 'node:test'
import {strict as assert} from 'node:assert'
import {Walker} from '../src/nav.js'
import {World} from '../src/world.js'
import {M} from '../src/math.js'
import {calendar} from '../src/climate.js'
import {skyTime} from '../src/solar.js'
import {measureAdditions} from '../src/live/placement.js'
import {motion} from '../src/live/parts.js'
import {updateDetails} from '../src/live/details.js'
import {escalator} from '../src/live/escalator.js'
import {gait,footpath} from '../src/people.js'
import {pedestrianPoses} from '../src/separation.js'
import {slope,treadCenter} from '../src/transport.js'

const start={x:0,y:1.58,z:0,pitch:-.22,yaw:0}
const square=()=>{
  const w=new World()
  w.patch(-5,5,-3,11,0)
  return w
}
function steps(direction){
  const w=new World()
  w.patch(-3,3,-5,3,0)
  w.patch(-3,3,3,6.6,0,10,1.6)
  w.patch(-3,3,6.6,13,-1.6)
  w.landings.push({z:-3,z1:-5,z2:3,y:0},{z:12,z1:6.6,z2:13,y:-1.6})
  w.runs.push({x:0,x1:-3,x2:3,width:6,z1:3,z2:6.6,y:0,count:10,drop:1.6})
  escalator(w,w.runs[0],direction,1)
  w.editedSolids=w.solids.slice()
  return w
}
test('a new solid without a hand-authored barrier stops a fast walker approaching from all sides',()=>{
  const w=square()
  measureAdditions(w,start,w=>w.root.box(0,.44,3,.63,.88,.6,M.wood,0x8b281f))
  assert.equal(w.physical.generated,1)
  assert.ok(w.physical.contacts>=90)
  for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const walk=new Walker(w,{x:-2.4*Math.sin(yaw),z:3-2.4*Math.cos(yaw),yaw,pitch:0})
    for(let i=0;i<24;i++)walk.update(.1,0,1,true)
    assert.ok(Math.abs(Math.hypot(walk.x,walk.z-3)-.53)<.08)
    assert.equal(walk.valid(0,3),false)
  }
})
test('automatic contacts follow diagonal panels and leave the space under a lintel open',()=>{
  const w=square()
  measureAdditions(w,start,w=>{
    const f=w.root.child(0,0,3,Math.PI/4)
    for(const x of [-1,1])f.box(x,1.1,0,.22,2.2,.12,M.wood,0x875432)
    f.box(0,2.12,0,2.2,.22,.22,M.wood,0x875432)
    f.floor(0,.006,0,2.3,2.3,M.plain,0x525252)
    f.panel(0,.62,2.5,2.1,.85,M.metal,0x222222)
  })
  const a=new Walker(w)
  assert.ok(a.valid(0,3))
  assert.ok(!a.valid(.707,2.293))
  assert.ok(a.valid(.707,3.707))
  assert.ok(!a.valid(2.5/Math.SQRT2,3+2.5/Math.SQRT2))
  assert.ok(a.valid(2.5/Math.SQRT2+.75,3+2.5/Math.SQRT2))
})
test('the walkable edge is verified against the real floor and manual barriers cannot erase mesh contact',()=>{
  const w=square()
  w.root.box(1,1,5,2,2,2,M.wood,0)
  measureAdditions(w,start,w=>{
    w.root.box(.2,.43,2.5,1.8,.86,.52,M.wood,0)
    w.root.barrier(.23,2.5,.1,.1)
  })
  const a=new Walker(w)
  for(const x of [-.6,-.2,0,.6,1])assert.equal(a.valid(x,2.5),false)
  assert.ok(a.valid(1,5))
  const malformed=square()
  assert.throws(()=>measureAdditions(malformed,start,w=>w.block(0,0,Infinity,1)),/collision/)
})
test('a translating assembly moves its own contact and leaves the old position open',()=>{
  const w=square().finish()
  motion(w.root,[0,0,3],g=>g.box(0,.41,0,.54,.82,.41,M.metal,0x757477),({t})=>({x:t}))
  const s={world:w,sky:skyTime(calendar(8,23,888))},a=new Walker(w)
  updateDetails(s,0,start)
  assert.ok(!a.valid(0,3)&&a.valid(1.5,3))
  updateDetails(s,1.5,start)
  assert.ok(a.valid(0,3)&&!a.valid(1.5,3))
})
for(const direction of ['down','up']){
  test('standing on an escalator carries the viewer '+direction+' and releases onto the landing',()=>{
    const w=steps(direction),d=w.platforms[0],down=direction==='down'
    const walk=new Walker(w,{x:d.x,z:down?d.from+.01:d.to-.01,yaw:0,pitch:0})
    const initial=walk.z
    for(let i=0;i<400;i++){
      walk.update(1/30,0,0)
      assert.ok(walk.valid(walk.x,walk.z))
      if(i<235)assert.ok(Math.abs(walk.z-initial-(i+1)*d.speed/30)<.00001)
    }
    assert.ok(Math.abs(walk.y-(down?-.02:1.58))<.002)
    assert.equal(walk.bob,0)
    assert.ok(down?walk.z>d.to+.74:walk.z<d.from-.74)
    const final=walk.z
    walk.update(.1,0,0)
    assert.equal(walk.z,final)
    assert.equal(walk.valid(d.x+.58,5),false)
  })
  test('both planted shoes ride one moving tread '+direction+' with a common phase',()=>{
    const w=steps(direction),d=w.platforms[0],down=direction==='down'
    const path=footpath(w,null,d.x)
    if(!down)path.reverse()
    const person={path,at:2,pace:1.95,scale:1,gear:0,variant:0}
    const walker=new Walker(w)
    const scene={walker,people:[person]},eye={x:2.1,z:4}
    let rides=0,prev=null
    for(let i=0;i<=540;i++){
      const t=i/30,p=pedestrianPoses(scene,t,eye,gait)[0]
      if(p.riding>.99999){
        rides++
        const z=p.center[2],tread=treadCenter(d,z,t)
        if(prev!=null)assert.ok(Math.abs(z-prev-d.speed/30)<.0003)
        for(const foot of p.foot){
          assert.ok(Math.abs(foot[2]-tread)<.001)
          assert.ok(Math.abs(foot[1]-slope(d,tread))<.001)
        }
        prev=z
      }
    }
    assert.ok(rides>180)
  })
}

import {prepareSupports,updateSupports} from '../src/live/support.js'
import {expectation} from '../src/session/intent.js'
function machine(animate,shape,eye={x:.4,z:3,yaw:0,pitch:0}){
  const world=square(),walker=new Walker(world,eye)
  const state={world,walker,sky:skyTime(calendar(5,30,625)),seconds:0}
  motion(world.root,[0,0,3],g=>g.box(0,.08,0,2,.16,3,M.metal,0x797979),animate,shape)
  prepareSupports(world,state,true)
  updateSupports(state,0)
  return state
}
test('an unlabelled horizontal platform carries without needing a special model kind',()=>{
  const s=machine(({t})=>({x:1.2*t}))
  for(let i=1;i<=30;i++)updateSupports(s,i/30)
  assert.equal(s.world.carriers.length,1)
  assert.ok(Math.abs(s.walker.x-1.6)<.002)
  assert.equal(expectation('放一个移动平台').transport,true)
})
test('vertical, rotating and continuous belt supports all use the drawn local frame',()=>{
  const lift=machine(({t})=>({y:t*1.2})),table=machine(({t})=>({yaw:Math.PI*t/2})),
    belt=machine(()=>({}),{top:.16,width:2,depth:3,beltZ:.88})
  for(let i=1;i<=30;i++)for(const s of [lift,table,belt]){
    s.walker.update(1/30,0,0)
    updateSupports(s,i/30)
  }
  assert.ok(Math.abs(lift.walker.y-1.58-.16-1.2)<.002)
  assert.ok(Math.abs(table.walker.x)<.0001&&Math.abs(table.walker.z-2.6)<.0001)
  assert.ok(Math.abs(table.walker.yaw-Math.PI/2)<.0001)
  assert.ok(Math.abs(belt.walker.z-3.88)<.0001)
  assert.throws(()=>machine(()=>({}),{top:.16,width:2,depth:3}),/transport/)
  assert.throws(()=>machine(({t})=>({y:t+2}),{top:.16,width:2,depth:3}),/transport/)
})
const tenant=()=>({path:Array.from({length:25},(_,i)=>[0,0,i*.4-1]),at:2,pace:2,gear:0,variant:0,scale:1})
test('a pedestrian steps aside for a user-created obstruction and returns to the route',()=>{
  const world=square(),walker=new Walker(world),eye={x:3,z:3}
  measureAdditions(world,start,w=>w.root.box(0,.6,3,.57,1.2,.54,M.wood,0x6b5226))
  const s={walker,world,people:[tenant()]}
  let side=0,p
  for(let i=0;i<265;i++){
    p=pedestrianPoses(s,i/30,eye,gait)[0]
    assert.ok(walker.valid(p.center[0],p.center[2],.308))
    side=Math.max(side,Math.abs(p.center[0]))
  }
  assert.ok(side>.58)
  assert.ok(p.center[2]>5.5&&Math.abs(p.center[0])<.13)
})
test('a person boards a moving walkway, travels at belt speed, then walks off',()=>{
  const s=machine(()=>({}),{top:.16,width:2,depth:3,beltZ:.48},{x:3,z:3,yaw:0,pitch:0})
  const eye=s.walker.pose()
  s.people=[tenant()]
  let rides=0,previous,p
  for(let i=0;i<365;i++){
    updateSupports(s,i/30)
    p=pedestrianPoses(s,i/30,eye,gait)[0]
    if(p.riding){
      if(previous!=null)assert.ok(Math.abs(p.center[2]-previous-.016)<.001,[i,p.center[2],previous,rides].join(' '))
      previous=p.center[2]
      rides++
    }
  }
  assert.ok(rides>170&&p.center[2]>6.1&&!p.riding)
})
