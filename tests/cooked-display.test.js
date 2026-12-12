import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import cooked from '../src/trades/cooked.js'
import { lacquer } from '../src/trades/cookedGlaze.js'

const scene=new World()
cooked(scene.root,6.14,4.7495,2287)
scene.finish()

test('serving swatches and handwritten food labels never share an atlas tile',()=>{
  const labels=scene.labels.map(s=>s.key)
  assert.equal(new Set(labels).size,labels.length)
  for(const key of ['cooked:卤鹅','cooked:牛肉','cooked:豆干','cooked/serving/豆干']){
    assert.ok(labels.includes(key),key)
  }
})

test('only textured food receives the oil sheen, with unit normals and complete UVs',()=>{
  const lit=new Set()
  for(const g of scene.groups){
    const d=g.buffer
    for(let j=0;j<g.n;j+=4*stride){
      if(d[j+8]!==M.sign)continue
      const id=Math.floor(d[j+6])
      const key=scene.labels[id]?.key
      assert.ok(key)
      const tag=(Math.round(d[j+9]*255)<<16)|(Math.round(d[j+10]*255)<<8)|Math.round(d[j+11]*255)
      if(tag!==lacquer)continue
      lit.add(key)
      for(let k=j;k<j+4*stride;k+=stride){
        assert.equal(Math.floor(d[k+6]),id)
        assert.ok(d[k+7]>=0&&d[k+7]<=1)
        assert.ok(Math.abs(Math.hypot(d[k+3],d[k+4],d[k+5])-1)<.0001)
        assert.ok(d[k]>-1.5&&d[k]<.391&&d[k+1]>.939&&d[k+1]<1.59)
        assert.ok(d[k+2]>-.403&&d[k+2]<.267)
      }
    }
  }
  assert.deepEqual(lit,new Set(['cooked/serving/卤皮','cooked/serving/牛腱','cooked/serving/豆干']))
})

test('the fly case stays within the original counter footprint',()=>{
  const front=scene.solids.find(s=>s.x1<0&&s.x2>0)
  assert.ok(front&&front.z1>=-.49)
  for(const lamp of scene.lamps){
    assert.ok(lamp.p[0]>front.x1&&lamp.p[0]<front.x2)
    assert.ok(lamp.p[2]>front.z1)
  }
})
