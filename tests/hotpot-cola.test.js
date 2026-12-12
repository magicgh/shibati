import { test } from 'node:test'
import assert from 'node:assert/strict'
import { M, stride } from '../src/math.js'
import { World } from '../src/world.js'
import tianfu, { looseCrown } from '../src/brands/sodaTianfu.js'
import { hotpotService } from '../src/hotpotService.js'
import { kitchen } from '../src/hotpotKitchen.js'

function geometry(draw){
  const world=new World()
  draw(world.root)
  const {groups,labels,faces}=world.finish()
  const verts=[]
  for(const {buffer} of groups){
    assert.ok(buffer.every(Number.isFinite))
    for(let i=0;i<buffer.length;i+=stride)verts.push(buffer.subarray(i,i+stride))
  }
  return {verts,labels,faces}
}
test('Tianfu returnables stand on their glass heels and loose crowns stay flat on the tabletop',()=>{
  for(const long of [false,true]){
    const height=long?.247:.189
    const radius=long?.0345:.031
    for(const lite of [true,false])for(const open of [true,false]){
      const {verts,labels,faces}=geometry(f=>tianfu(f,{long,lite,open}))
      assert.equal(Math.min(...verts.map(v=>v[1])),0)
      assert.ok(Math.abs(Math.max(...verts.map(v=>v[1]))-height)<1e-6)
      assert.ok(verts.every(([x,,z])=>Math.hypot(x,z)<radius*1.07))
      assert.ok(faces<(lite?600:1900))
      if(long)assert.ok(labels.some(a=>a.key==='cq4/soda/tianfuWrap'))
      else assert.ok(verts.filter(v=>v[8]===M.plain&&v[9]>.8&&v[1]>.065&&v[1]<.084).length>300)
    }
    const {verts,labels}=geometry(f=>looseCrown(f,314,long))
    assert.ok(verts.every(([x,y,z])=>y>=-1e-7&&y<.00701&&Math.hypot(x,z)<.01601))
    assert.ok(verts.some(v=>Math.abs(v[1])<1e-6))
    assert.equal(labels[0].key,'cq4/soda/tianfuCrown')
  }
})

test('Uncapped cola falls from the neck to the heel over one sitting',()=>{
  for(const long of [true,false]){
    const levels=['start','rush','eating','last'].map(stage=>{
      const {verts}=geometry(f=>tianfu(f,{seed:439,long,open:stage!=='start',stage}))
      const dark=verts.filter(v=>v[8]===M.bottle&&v[9]<.25&&v[10]<.155&&v[11]<.136)
      return Math.max(...dark.map(v=>v[1]))
    })
    assert.ok(levels[0]>levels[1]&&levels[1]>levels[2]&&levels[2]>levels[3])
  }
})

test('The till, cooler and active tables include Tianfu alongside all three beers and soy milk',()=>{
  const {labels}=geometry(f=>kitchen(f,3,3.8))
  for(const key of ['beer/cq','beer/snow','beer/tsingtao','cq4/soda/tianfuWrap','cq4/soda/tianfuCrown'])
    assert.ok(labels.some(a=>a.key===key),key)
  assert.ok(labels.some(a=>a.key?.includes('weiyi')))
  const signs={cards:new Map([['cq4/soda/tianfuCrown',[.5,.5,.061,.062]],['cq4/soda/tianfuWrap',[.71,.81,.096,.082]]])}
  for(const table of [0,1])for(const hour of [9,12,19,23.5]){
    const open=hour===12||hour===19
    const {verts}=geometry(f=>hotpotService(f,table,{index:215,month:8,hour},open,[],signs))
    const bottles=verts.filter(v=>v[8]===M.bottle&&v[0]>.425&&v[0]<.559&&v[2]>.002&&v[2]<.092)
    assert.equal(bottles.length>0,open)
    if(open)assert.ok(bottles.every(v=>v[1]>=0&&v[1]<.25))
  }
})
