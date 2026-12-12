import assert from 'node:assert/strict'
import test from 'node:test'
import { anatomy } from '../src/humanFace.js'
import { Rig } from '../src/humanRig.js'
import { eyelids, portrait } from '../src/model.js'
import { M, rng, stride } from '../src/math.js'

function visitor(variant, age, feminine, hairStyle) {
  return { variant,age,feminine,hairStyle,build:1,hair:0x251e19,skin:0xc68a67,trim:0x483e37,
    style:feminine?5:2,glasses:age>.9,cap:false }
}

test('one visitor keeps their proportions at every detail level', () => {
  const people = [
    visitor(.671,.18,false,1), visitor(.6247671281453222,.27,true,1),
    visitor(.17695745499804616,.399,true,2), visitor(.249392757890746,.634,false,1),
    visitor(.3940606713294983,.834,false,0), visitor(.779,.962,true,0)
  ]
  for(const p of people) {
    const h=anatomy(p)
    const cheek=h.sectionMM(-17*h.height)[2]
    for(let lod=0;lod<4;lod++) {
      const rig=new Rig(p,lod,part=>part('head',f=>portrait(f,p,lod===0,lod)))
      let bottom=Infinity
      for(let k=0;k<rig.rest.length;k+=stride) {
        const d=rig.rest
        if(!(Math.abs(d[k])<.14 && Math.abs(d[k+1])<.31 && Math.abs(d[k+2])<.25)){
          assert.fail('portrait outside head bounds at detail '+lod)
        }
        if(d[k+8]===M.skin)bottom=Math.min(bottom,d[k+1])
      }
      assert.ok(rig.rest.every(Number.isFinite))
      assert.ok(Math.abs(bottom+.109*h.height)<.0001)
      assert.ok(cheek>59&&cheek<85)
    }
  }
})

test('paired eyelid margins meet on the same animated blink target', () => {
  const random=rng(17793)
  for(let j=0;j<8;j++) {
    const p=visitor(random(),j/7,j%2===0,j%4)
    const h=anatomy(p)
    const rig=new Rig(p,0,part=>part('lids',(f,t)=>eyelids(f,p,t),null,0,0,true))
    const closed=rig.parts[0].target
    assert.equal(closed.length,rig.rest.length)
    assert.ok(closed.every(Number.isFinite))
    for(const side of [-1,1]) {
      function opening(buffer) {
        let high=-Infinity,low=Infinity
        for(let k=0;k<buffer.length;k+=stride) {
          if(buffer[k+8]!==M.plain||Math.abs(buffer[k]*1000-side*h.eye-.32)>.62)continue
          high=Math.max(high,buffer[k+1])
          low=Math.min(low,buffer[k+1])
        }
        return (high-low)*1000
      }
      const open=opening(rig.rest),shut=opening(closed)
      assert.ok(open>4.3&&open<13)
      assert.ok(shut>0&&shut<1.88,'blink gap '+shut+' mm')
    }
  }
})

test('the same age and body measurements support different facial proportions', () => {
  const random=rng(4993)
  const people=Array.from({length:100},()=>anatomy(visitor(random(),.52,false,1)))
  for(const [name,span] of [['height',.11],['jaw',.13],['nose',.23],['lipWidth',5],['tilt',2]]) {
    const values=people.map(h=>h[name])
    assert.ok(Math.max(...values)-Math.min(...values)>span,'too little variation in '+name)
  }
})
