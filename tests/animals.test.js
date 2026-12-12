import test from 'node:test'
import assert from 'node:assert/strict'
import { animals } from '../src/animals.js'
import { district } from '../src/district.js'
import { MAX_PEOPLE } from '../src/people.js'
import { stride, M } from '../src/math.js'

const world=district()
const base=world.groups.length
function frame(home,t,hour,temp,rain=0){
  const sky={climate:{hour,temp,rain},dayMix:hour<19?1:0}
  world.groups.length=base
  animals({world,sky},t,home)
  return world.groups.slice(base).find(g=>g.animal&&g.x===home.x)
}

test('animal poses stay on protected furniture, including tail and whiskers',()=>{
  assert.equal(world.animals.filter(a=>a.cat).length,1)
  assert.equal(world.animals.filter(a=>!a.cat).length,1)
  assert.ok(MAX_PEOPLE+world.animals.length<=20)
  for(const home of world.animals){
    const zones=world.solids.filter(zone=>zone.x1<home.x&&home.x<zone.x2&&zone.z1<home.z&&home.z<zone.z2)
    assert.ok(zones.length)
    for(const [t,hour,temp,rain] of [[0,8,12,0],[4.5,15,33,0],[15.6,20,17,.7],[38.2,23,8,.2]]){
      const g=frame(home,t,hour,temp,rain)
      assert.ok(g.buffer.every(Number.isFinite))
      let within=true,fur=false
      for(let k=0;k<g.n;k+=stride){
        const x=g.buffer[k],z=g.buffer[k+2]
        if(!zones.some(a=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2))within=false
        if(g.buffer[k+8]===M.fur)fur=true
      }
      assert.ok(within)
      assert.ok(fur)
    }
  }
})

test('both animals move while the camera is idle and use different cold and hot poses',()=>{
  for(const home of world.animals){
    const first=frame(home,0,13,30).buffer.slice()
    const next=frame(home,.91,13,30).buffer
    assert.equal(first.length,next.length)
    assert.ok(first.some((v,k)=>k%stride<3&&Math.abs(v-next[k])>.004))
  }
  const dog=world.animals.find(a=>!a.cat)
  const cold=frame(dog,1,13,10).buffer.slice()
  const hot=frame(dog,1,13,34).buffer
  assert.ok(cold.some((v,k)=>k%stride===1&&Math.abs(v-hot[k])>.015))
})
