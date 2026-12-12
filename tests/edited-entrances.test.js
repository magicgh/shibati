import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/world.js'
import {validLayer} from '../src/session/layer.js'
import {pugMotion,pugLocation} from '../src/pugMotion.js'
import {AnimalRig} from '../src/animalRig.js'
import {movingPets} from '../src/live/pets.js'

const eye={x:-3,z:-4}
function room(angle=0){
  const world=new World()
  world.patch(-8,8,-8,8,0)
  world.oriented=true
  world.interiors=[{pos:[0,0,0],angle,width:5.28,depth:4,kind:'home'}]
  const f=world.root.child(0,0,0,angle)
  for(const side of [-1,1])f.barrier(1.62*side,0,2.08,.18)
  const edit=()=>{
    const w=new World()
    w.oriented=true
    const g=w.root.child(0,0,0,angle)
    return {w,g}
  }
  return {state:{world},f,edit}
}

test('the house jambs and the new object must leave a shared passage, including on a diagonal',()=>{
  for(const angle of [0,.732,-Math.PI/2]){
    const {state,edit}=room(angle)
    const {w,g}=edit()
    g.barrier(0,0,.75,.18)
    assert.throws(()=>validLayer(state,w,eye),/collision/)
    const moved=edit()
    moved.g.barrier(.96,.15,.75,.18)
    assert.doesNotThrow(()=>validLayer(state,moved.w,eye))
  }
})

test('preserve a route around a table just past the sill and allow replacing an earlier edit',()=>{
  const {state,edit,f}=room()
  f.barrier(-.77,.56,1.23,.25)
  for(const side of [-1,1])f.barrier(1.62*side,.6,2.08,1.25)
  const {w,g}=edit()
  g.barrier(.44,.56,1.18,.21)
  assert.throws(()=>validLayer(state,w,eye),/collision/)
  state.world.baseSolids=state.world.solids
  state.world.solids=state.world.solids.concat(w.solids)
  const moved=edit()
  moved.g.barrier(-.43,-.46,.47,.14)
  assert.doesNotThrow(()=>validLayer(state,moved.w,eye))
})

test('a pug added at midnight sleeps from its first frame and wakes at its bed',()=>{
  const p={kind:'pug',edited:true,x:0,y:0,z:0,yaw:0,walk:1.05,start:10,lastTime:10}
  const c={hour:0,rain:0,temp:21}
  const state={world:{solids:[]},sky:{climate:c}}
  const rig=new AnimalRig(p,2,1)
  let previous
  for(const t of [10,10.75,12.15,14,17,19,34,56]){
    movingPets(state,{animals:[p]},t,eye,[])
    assert.equal(pugLocation(p,t,c).z,0)
    const motion=pugMotion(p,t,c)
    assert.equal(motion.active,0)
    const pose=rig.move(t,c,[],true).skeleton
    assert.ok(pose.eyes.amount>.95)
    assert.notDeepEqual(pose.body,previous)
    previous=pose.body
  }
  c.hour=9
  assert.equal(pugLocation(p,56,c).z,0)
  assert.ok(pugLocation(p,58,c).z>.4)
})
