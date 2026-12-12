import assert from 'node:assert/strict'
import test from 'node:test'
import { calendar, weather } from '../src/climate.js'
import { district } from '../src/district.js'
import { legs } from '../src/humanClothes.js'
import { luggage } from '../src/humanGear.js'
import { grip } from '../src/humanHands.js'
import { hookDistance, polePoint } from '../src/humanPorter.js'
import { at, frameFor, Rig, shin, thigh } from '../src/humanRig.js'
import { stride } from '../src/math.js'
import { footpath, gait, MAX_PEOPLE, spawnPeople } from '../src/people.js'
import { region, surfaceHeight } from '../src/terrain.js'

const street=district(),day=weather(calendar(4,16,650))
const visitor=spawnPeople(street,day,287)[0]
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const floorAt=(world,x,z)=>surfaceHeight(region(world,x,z),x,z,true)

function corners(rig,name){
  const {from,to}=rig.parts.find(part=>part.name===name)
  const vertices=new Map()
  for(let i=from;i<to;i+=stride){
    const p=Array.from(rig.rest.subarray(i,i+3))
    vertices.set(p.join('/'),p)
  }
  return [...vertices.values()]
}
function clearance(world,bone,vertices){
  let gap=Infinity
  for(const point of vertices){
    const [x,y,z]=at(bone,point)
    gap=Math.min(gap,y-floorAt(world,x,z))
  }
  return gap
}

// Include both the contact on the landing and the contact on the flight.
// A swing can cross the lip of a second tread before it has finished.
function contacts(path){
  const steps=[]
  for(let i=2;i<path.length-2;i++){
    const prev=path[i-1][1],next=path[i+1][1]
    if(prev!==next)steps.push(i)
  }
  return steps
}
function verifyShoes(world,profile){
  const p={...visitor,...profile,pace:0,rhythm:0}
  const rig=new Rig(p,0,legs)
  const shoes=[0,1].map(i=>corners(rig,'shoe'+i))
  for(const dir of [1,-1]){
    p.path=footpath(world,null,.54)
    if(dir<0)p.path.reverse()
    for(const i of contacts(p.path)){
      let pivot
      for(const t of [0,.16,.235,.3125,.396,.498,.623,.72,.806,.875,.95]){
        p.at=i+t
        const pose=gait(p,0),bones=frameFor(p,pose)
        for(const side of [0,1]){
          const shoe=bones['shoe'+side]
          const gap=clearance(world,shoe,shoes[side])
          assert.ok(gap>=-.001,JSON.stringify({at:p.at,dir,side,scale:p.scale,gap}))
          if(side===pose.swing)continue
          assert.ok(gap<.006,'Support foot is hovering')
          if(pose.footPitch[side]<0)continue
          const toe=at(shoe,[0,0,.119*(p.feminine?.935:1)])
          if(pivot)assert.ok(Math.hypot(toe[0]-pivot[0],toe[2]-pivot[2])<.0001,'Planted toe slipped')
          pivot=toe
        }
      }
    }
  }
}

test('the complete shoes of a tall walker and a shorter elder clear every main flight',()=>{
  verifyShoes(street,{age:.38,scale:1.075,feminine:false,gear:0})
  verifyShoes(street,{age:.96,scale:.879,feminine:true,gear:1})
})

test('the toe box and descending heel still clear a shorter, steeper tread',()=>{
  const count=8,depth=.279*count,drop=.197*count
  const run={x1:-2,x2:2,z1:0,z2:depth,y:0,count,drop}
  const landings=[{x1:-2,x2:2,z1:-5,z2:0,z:-3,y:0},
    {x1:-2,x2:2,z1:depth,z2:depth+6,z:depth+3,y:-drop}]
  const world={runs:[run],landings,patches:[{...run,steps:count,dy:drop},...landings]}
  verifyShoes(world,{age:.68,scale:1.075,feminine:false,gear:2})
  verifyShoes(world,{age:.96,scale:.879,feminine:true,gear:1})
})

test('ascent leans into the hill, descent lands toe first, joints remain continuous',()=>{
  const p={...visitor,age:.53,scale:1,gear:0,rhythm:0}
  const poses=[]
  for(const dir of [1,-1]){
    p.path=footpath(street,null,.55)
    if(dir<0)p.path.reverse()
    const steps=contacts(p.path)
    p.at=steps.find(i=>p.path[i-1][1]!==p.path[i][1]&&p.path[i+1][1]!==p.path[i][1])
    const landing=gait(p,0),bones=frameFor(p,landing)
    poses.push({pitch:landing.footPitch[1-landing.swing],lean:Math.acos(bones.body.y[1])})
    for(const step of steps){
      p.at=step-.00001
      const before=frameFor(p,gait(p,0))
      p.at=step
      const after=frameFor(p,gait(p,0))
      for(const key of ['hip','head','shin0','shin1','shoe0','shoe1']){
        assert.ok(distance(before[key].p,after[key].p)<.0004,'Abrupt change at '+key)
      }
      for(const sign of [0,1]){
        const hip=after['thigh'+sign].p,knee=at(after['shin'+sign],[0,-thigh,0])
        const ankle=at(after['shoe'+sign],[0,.075,-.036])
        assert.ok(Math.abs(distance(hip,knee)-thigh)<.0005)
        assert.ok(Math.abs(distance(knee,ankle)-shin)<.0005)
      }
    }
  }
  const [down,up]=poses
  assert.ok(down.pitch>up.pitch+.21&&up.lean>down.lean+.065)
})

test('one removal porter walks the main street by day within the original headcount',()=>{
  const wardrobes=new Set()
  for(const hour of [2,7,11,16,18,22])for(const rain of [0,.39])for(const seed of [8,32,481]){
    const crowd=spawnPeople(street,{...day,hour,rain},seed)
    assert.ok(crowd.length<=MAX_PEOPLE)
    const carriers=crowd.filter(p=>p.porter)
    assert.equal(carriers.length,hour>=6&&hour<19?1:0)
    for(const p of carriers){
      assert.ok(!p.alley&&p.gear===4)
      assert.ok(gait(p,0).center[2]<street.landings[1].z2)
      wardrobes.add(p.shirt)
    }
  }
  assert.ok(wardrobes.size>=3)
})

test('a loaded pole keeps shoulder and hand contact and reserves both swinging loads',()=>{
  const p=spawnPeople(street,{...day,hour:9},918).find(p=>p.porter)
  p.age=.88;p.scale=.947;p.rhythm=0
  const rig=new Rig(p,0,luggage)
  // The furthest corner of a case need not be the lowest one. Check the
  // lower envelope of the load, sampled in 2 cm cells in its local frame.
  const loads=[0,1].map(i=>{
    const cells=new Map()
    for(const q of corners(rig,'basket'+i)){
      const key=Math.round(q[0]*50)+','+Math.round(q[2]*50)
      if(!cells.has(key)||q[1]<cells.get(key)[1])cells.set(key,q)
    }
    return [...cells.values()]
  })
  for(const i of contacts(p.path))for(const phase of [0,.26,.55,.866]){
    p.at=i+phase
    const pose=gait(p,0),bones=frameFor(p,pose)
    const hand=at(bones.hand1,grip(p,1).center)
    assert.ok(distance(hand,at(bones.pole,polePoint(.416)))<.001)
    assert.ok(distance(bones.pole.p,at(bones.body,[.131,.474,-.006]))<.001)
    for(const j of [0,1]){
      const load=bones['basket'+j]
      assert.ok(distance(load.p,at(bones.pole,polePoint((2*j-1)*hookDistance)))<.001)
      const [u,,v]=pose.loads[j],heading=pose.heading
      const cx=pose.center[0]+p.scale*(u*Math.cos(heading)+v*Math.sin(heading))
      const cz=pose.center[2]+p.scale*(v*Math.cos(heading)-u*Math.sin(heading))
      for(const q of loads[j]){
        const [x,y,z]=at(load,q)
        assert.ok(y>floorAt(street,x,z)+.018,'A load touched a stair')
        assert.ok(Math.hypot(x-cx,z-cz)<.267*p.scale,'Load escaped its passing clearance')
      }
    }
  }
})
