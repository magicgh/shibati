import test from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../src/nav.js'
import {World} from '../src/world.js'
import {M} from '../src/math.js'
import {skyTime} from '../src/solar.js'
import {calendar} from '../src/climate.js'
import {measureAdditions} from '../src/live/placement.js'
import {motion} from '../src/live/parts.js'
import {updateDetails} from '../src/live/details.js'
import {faceTable,editedContacts} from '../src/live/collision.js'
import {carryPedestrian,prepareSupports,updateSupports} from '../src/live/support.js'
import {blocked} from '../src/terrain.js'
import {deck as treadHeight,riderPose} from '../src/transport.js'

const start={x:0,y:1.58,z:0,pitch:-.22,yaw:0}
function street(steps=false){
  const w=new World()
  if(steps)w.patch(-4,4,0,6,0,15,2.25)
  else w.patch(-4,4,-3,9,0)
  return w
}
function scene(world=street(),spot=start){
  const walker=new Walker(world,spot)
  return {world,walker,sky:skyTime(calendar(5,30,625)),seconds:0}
}
function moving(build,pose=()=>({}),support,spot=start,world=street()){
  const s=scene(world.finish(),spot)
  motion(world.root,[0,0,3],build,pose,support)
  if(support)prepareSupports(world,s,true)
  updateSupports(s,0)
  updateDetails(s,0,start)
  return s
}
const plate=g=>g.box(0,.08,0,2,.16,2,M.metal,0)
const deck={width:2,depth:2,top:.16}

test('a sloping lintel only closes the low end of the opening',()=>{
  const w=street(),a=new Walker(w)
  measureAdditions(w,start,w=>w.root.face([-2,1,3],[2,2.6,3],[2,2.8,3],[-2,1.2,3],M.metal,0))
  assert.ok(!a.valid(-1.4,3))
  assert.ok(a.valid(1.4,3))
})

test('an articulated diagonal gate has open corners and a real passage beneath its upper beam',()=>{
  const s=moving(g=>{
    for(const x of [-1,1])g.box(x,1.15,0,.2,2.3,.13,M.wood,0)
    g.box(0,2.17,0,2.2,.26,.17,M.wood,0)
  },({t})=>({yaw:t}))
  const a=s.walker
  assert.ok(!a.valid(1,3))
  assert.ok(a.valid(0,3))
  updateDetails(s,Math.PI/4,start)
  assert.ok(!a.valid(Math.SQRT1_2,3-Math.SQRT1_2))
  assert.ok(a.valid(Math.SQRT1_2,3+Math.SQRT1_2))
  assert.ok(!blocked({solids:s.world.movingSolids},0,3,.215))
})

test('a moving two-centimetre object at chest height remains solid',()=>{
  const s=moving(g=>g.box(0,1.1,0,.02,.02,.02,M.metal,0),({t})=>({x:t}))
  assert.ok(!s.walker.valid(0,3))
  updateDetails(s,.7,start)
  assert.ok(s.walker.valid(0,3))
  assert.ok(!s.walker.valid(.7,3))
})

test('a moving deck remains boardable but its rigid railing moves and blocks',()=>{
  const s=moving(g=>{plate(g);g.box(.94,.64,0,.08,1,2,M.metal,0)},({t})=>({x:t}),deck)
  assert.ok(s.walker.valid(0,3))
  assert.ok(!s.walker.valid(.94,3))
  updateSupports(s,.667)
  updateDetails(s,.667,start)
  assert.ok(s.walker.valid(.94,3))
  assert.ok(!s.walker.valid(1.607,3))
})

test('an elevated lift blocks entry from ground level while remaining usable by its rider',()=>{
  const s=moving(plate,({t})=>({y:t}),deck,{...start,z:3})
  for(let i=1;i<=30;i++){
    updateSupports(s,i/30)
    updateDetails(s,i/30,start)
  }
  const a=s.walker,ride=s.world.carriers[0]
  assert.equal(a.ride,ride)
  assert.ok(Math.abs(a.y-2.74)<.00001)
  assert.ok(a.valid(0,3,.288,ride))
  assert.ok(!a.valid(0,3,.288,null))
  assert.ok(!a.valid(1.14,3,.215,null))
  updateSupports(s,2.3)
  updateDetails(s,2.3,start)
  assert.ok(a.valid(0,3,.215,null))
})

test('a support rotating around its own horizontal centre line is a moving surface',()=>{
  const s=moving(g=>g.box(0,-.04,0,2,.08,2,M.metal,0),
    ({t})=>({pitch:.145*Math.sin(t)}),{...deck,top:0},{...start,z:2.4})
  updateSupports(s,1.31)
  assert.ok(s.walker.y>1.635)
  assert.equal(s.walker.ride,s.world.carriers[0])
})

test('a platform passing below the street releases its riders at the real floor',()=>{
  const s=moving(plate,({t})=>({y:-t}),deck,{...start,z:3})
  for(let i=1;i<=15;i++){
    updateSupports(s,i/30)
    assert.ok(s.walker.y>=1.58-1e-6)
  }
  assert.equal(s.walker.ride,null)
  assert.equal(s.walker.height(0,3),0)
})

test('turning off an active lift releases the viewer without a suspended eye position',()=>{
  const s=moving(plate,({t})=>({y:t}),deck,{...start,z:3})
  updateSupports(s,1)
  s.world.carriers=[]
  s.world.movingSolids=[]
  updateSupports(s,1.01)
  assert.equal(s.walker.ride,null)
  assert.equal(s.walker.y,1.58)
})

test('a pedestrian on a perpendicular side lane boards at the actual offset and detaches on removal',()=>{
  const s=moving(plate,({t})=>({x:t}),deck)
  const person={person:{streetAngle:Math.PI/2},base:{center:[0,0,4.23],heading:Math.PI/2},offset:.49}
  const q=carryPedestrian(s.world,person,.04)
  assert.ok(q)
  assert.ok(Math.abs(q.at[0])<.0001&&Math.abs(q.at[2]-3.74)<.0001)
  s.world.carriers=[]
  assert.equal(carryPedestrian(s.world,person,.04),false)
  assert.equal(person.boarded,null)
})


test('a small item entirely on the lower tread uses that tread and not the neighbouring cell centre',()=>{
  const w=street(true),a=new Walker(w)
  // The edge at z=.8 crosses a scan cell whose centre belongs to the higher step.
  measureAdditions(w,start,w=>w.root.box(0,-.212,.806,.045,.045,.009,M.metal,0))
  assert.ok(!a.valid(0,.806))
  assert.ok(a.valid(.53,.806))
})

test('a high deck holds its rider at the edge until the floor comes level',()=>{
  const s=moving(plate,({t})=>({y:Math.sin(t)**2}),deck,{...start,z:3})
  const a=s.walker
  updateSupports(s,1.57)
  updateDetails(s,1.57,start)
  for(let j=0;j<18;j++)a.update(1/30,1,0,true)
  assert.ok(a.x>.8&&a.x<1.001)
  assert.ok(a.y>2.65)
  updateSupports(s,Math.PI)
  updateDetails(s,Math.PI,start)
  for(let j=0;j<12;j++)a.update(1/30,1,0)
  assert.ok(a.x>1.5&&Math.abs(a.y-1.58)<.01)
})

test('a rotating beam occupies the actual oriented strip at every sampled angle',()=>{
  const s=moving(g=>g.box(0,.61,0,2.13,.186,.069,M.wood,0),({t})=>({yaw:t}))
  const a=s.walker
  for(let i=0;i<60;i++){
    const t=i*Math.PI/30
    updateDetails(s,t,start)
    for(const [u,v,clear] of [[0,0,false],[.84,0,false],[1.26,0,false],[0,.29,true],[.76,.32,true],[1.28,.23,true]]){
      const x=u*Math.cos(t)+v*Math.sin(t),z=3-u*Math.sin(t)+v*Math.cos(t)
      assert.equal(a.valid(x,z),clear)
    }
  }
})

test('walking against the escalator leaves both steps independent and lands each foot on the moving plate',()=>{
  const belt={x:0,y:0,z1:1,z2:5,from:.67,to:5.33,pitch:.4,drop:1.48,speed:.48}
  const pose={center:[0,-.6,3],heading:Math.PI,phase:.31,reach:.41,swing:1,slope:.2,
    foot:[[-.01,-.4,2.77],[.01,-.55,3.25]],footPitch:[0,.012],
    shoeBack:[.03,0],strideA:[.05,0],strideB:[0,.06]}
  const p=riderPose([belt],pose,.81)
  assert.equal(p.riding,0)
  assert.equal(p.foot[0][2],2.77)
  assert.equal(p.foot[1][2],3.25)
  assert.equal(p.foot[0][1],treadHeight(belt,2.77,.81,true))
  assert.ok(p.foot[1][1]>treadHeight(belt,3.25,.81,true))
})

test('the previous pose of a moving railing cannot hold back the person it is carrying',()=>{
  const s=moving(g=>{plate(g);g.box(.95,.54,0,.1,.82,2,M.metal,0)},({t})=>({x:1.52*t}),deck,{...start,z:3,x:.66})
  for(let i=1;i<=9;i++){
    updateSupports(s,i*.09)
    updateDetails(s,i*.09,start)
    assert.ok(Math.abs(s.walker.x-(.66+i*.09*1.52))<.001)
    assert.ok(s.walker.valid(s.walker.x,3))
    assert.ok(!s.walker.valid(s.walker.x+.29,3))
  }
})

test('a thin surface stays walkable while a small raised object sitting on it still has a footprint',()=>{
  const w=street(),a=new Walker(w)
  measureAdditions(w,start,w=>{
    w.root.floor(0,.006,3,2,2,M.cloth,0)
    w.root.box(.18,.016,3,.038,.02,.049,M.metal,0)
  })
  assert.ok(a.valid(-.5,3))
  assert.ok(!a.valid(.18,3))
  const s=moving(g=>g.box(0,.011,0,.024,.022,.024,M.metal,0),({t})=>({z:t}))
  assert.ok(!s.walker.valid(0,3))
})

test('a slow passing object does not enter a stationary viewer or pin their controls',()=>{
  const s=moving(g=>g.box(0,.575,0,.34,1.15,1.2,M.metal,0),
    ({t})=>({x:-.72+.61*t}),null,{...start,z:3})
  const a=s.walker
  for(let j=0;j<=63;j++){
    const x=a.x
    updateDetails(s,j/30,start)
    a.update(1/30,0,0)
    assert.ok(a.valid(a.x,a.z),'frame '+j)
    assert.ok(a.x>=x&&a.x-x<.04)
  }
  assert.ok(a.x>.88&&Math.abs(a.z-3)<.001)
  a.update(.1,1,0)
  assert.ok(a.x>1.02)
})

test('a half-turn follows the rim of a turntable around a fixed centre post',()=>{
  const w=street()
  w.root.barrier(0,3,.26,.26)
  const s=moving(plate,({t})=>({yaw:t*Math.PI}),deck,{...start,x:.68,z:3},w)
  updateSupports(s,1)
  assert.ok(Math.abs(s.walker.x+.68)<.00001)
  assert.ok(Math.abs(s.walker.z-3)<.00001)
})

test('a shape that only moves beneath the paving cannot count as a usable ride',()=>{
  assert.throws(()=>moving(plate,({t})=>({x:t,y:-.19}),deck),/transport/)
})

test('a conveyor cannot carry a person off a raised edge with no landing',()=>{
  const s=moving(plate,({t})=>({y:Math.min(1,t)}),{...deck,beltZ:.77},{...start,z:3})
  const passenger={person:{},base:{center:[.3,0,3],heading:0},offset:0}
  carryPedestrian(s.world,passenger,0)
  for(let j=1;j<=50;j++){
    updateSupports(s,j/30)
    const r=carryPedestrian(s.world,passenger,1/30)
    assert.ok(!r.exit&&r.at[2]<=4.0001)
  }
  assert.ok(s.walker.ride)
  assert.ok(s.walker.z>3.95&&s.walker.z<=4.001)
  assert.ok(Math.abs(s.walker.y-2.74)<1e-6)
})

test('crossing a belt sideways does not lock both shoes to the same tread',()=>{
  const belt={x:0,y:0,z1:1,z2:5,from:.67,to:5.33,pitch:.4,drop:1.48,speed:.48}
  const pose={center:[0,-.6,3],heading:Math.PI/2,phase:.31,reach:.41,swing:1,slope:.2,
    foot:[[-.17,-.4,3],[.16,-.55,3]],footPitch:[0,.012],shoeBack:[.03,0],
    strideA:[.05,0],strideB:[0,.06]}
  const p=riderPose([belt],pose,.91)
  assert.equal(p.riding,0)
  assert.equal(p.foot[0][0],-.17)
  assert.equal(p.foot[1][0],.16)
})

test('the raw floor query follows the displayed stair phase when a belt starts mid-session',()=>{
  const s=scene()
  const d={x:0,y:0,z1:1,z2:5,from:.67,to:5.33,pitch:.4,drop:1.48,speed:.48}
  s.world.platforms=[d]
  for(const t of [76.72,94.958,221.17]){
    updateSupports(s,t)
    assert.ok(Math.abs(s.walker.height(0,2.82,true)-treadHeight(d,2.82,t,true))<1e-6)
  }
})

test('a change to an existing module gains footprints only for the faces it added',()=>{
  const build=crate=>{
    const w=street()
    w.root.box(-2.5,.6,5,1.2,1.2,.4,M.brick,0x8a5a44)
    w.root.barrier(-2.5,5,1.2,.4)
    w.root.box(2.5,.02,5,1,.04,1,M.stone,0x777777)
    if(crate)w.root.box(crate[0],.44,crate[1],.6,.88,.6,M.wood,0x8b5a2b)
    w.finish()
    w.staticCount=w.groups.length
    return w
  }
  const table=faceTable(build().groups)
  assert.deepEqual(editedContacts(build(),table),[])
  const w=build([.5,4])
  const boxes=editedContacts(w,table)
  assert.equal(boxes.length,1)
  w.solids.push(...boxes)
  const a=new Walker(w)
  assert.ok(!a.valid(.5,4)&&!a.valid(.75,4.25))
  assert.ok(a.valid(.5,3.2)&&a.valid(1.3,4)&&a.valid(2.5,5))
  // A displaced object is new geometry. The untouched wall keeps its own barrier.
  const moved=build([-.5,2])
  const shifted=editedContacts(moved,table)
  assert.ok(shifted.every(b=>b.x2<0&&b.z1>1.6&&b.z2<2.4))
})
