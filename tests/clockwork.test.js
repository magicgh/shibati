import assert from 'node:assert/strict'
import test from 'node:test'
import { inventory } from '../src/activity.js'
import { calendar, weather } from '../src/climate.js'
import { canteen } from '../src/room.js'
import { handAngles, ticking } from '../src/timepieces.js'
import { MAX_PEOPLE } from '../src/people.js'
import { World } from '../src/world.js'

test('the home has a daily calendar and a clock with separate hour, minute and second hands',()=>{
  const w=new World()
  canteen(w.root,5.28,3.94,false,'home')
  const clock=w.timeProps.find(a=>a.kind==='clock')
  assert.ok(clock)
  assert.equal(w.timeProps.filter(a=>a.kind==='calendar').length,1)
  const at=(h,m,s)=>handAngles({hour:h+m/60},s)
  assert.deepEqual(at(12,0,0),at(0,0,0))
  assert.deepEqual(at(18,30,15),at(6,30,15))
  assert.deepEqual(at(3,0,0),[Math.PI/2,0,0])
  const t=at(20,45,36)
  assert.ok(t[0]>Math.PI*4/3&&t[0]<Math.PI*1.5)
  assert.ok(t[1]>Math.PI*1.5)
  assert.equal(Math.round(t[2]*30/Math.PI),36)
  const hands=new World()
  ticking(hands.root.child(...clock.pos,clock.angle),clock,t)
  assert.ok(hands.faces>3)
})

test('liangxia cart serves on warm days and keeps the street under the total character cap',()=>{
  const world=new World()
  world.coolCart={pos:[0,0,0],angle:0}
  world.timeProps=[]
  world.landings=[]
  world.runs=[]
  const state={world,sky:{}}
  const at=(m,d,h)=>{
    state.sky.climate=weather(calendar(m-1,d,60*h))
    return inventory(state)
  }
  assert.equal(at(8,4,13).cartOpen,true)
  assert.equal(at(8,4,23).cartOpen,false)
  assert.equal(at(1,4,13).cartOpen,false)
  assert.ok(MAX_PEOPLE+1+2<=20)
})
