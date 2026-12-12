import { plantClearance } from '../src/plantClearance.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { M } from '../src/math.js'
import { World } from '../src/world.js'
import { packGroups } from '../src/packed.js'
import { fig, growTrees } from '../src/plants.js'
import { leafBed } from '../src/leafBed.js'
import { figSeason, fallenLeaves } from '../src/phenology.js'

test('ground leaves match the sloped stone surface in compressed and ordinary groups',()=>{
  const w=new World()
  w.interiors=[]
  w.patch(-3,3,-3,3,0,0,0,'十八梯')
  w.root.face([-3,-.018,-3],[3,.018,-3],[3,.018,3],[-3,-.018,3],M.stone,0x657561)
  w.trees=[{x:0,z:0,height:6,offset:0}]
  w.finish()
  const packed={...w,groups:packGroups(w.groups)}
  const a=leafBed(w),b=leafBed(packed)
  assert.ok(b.length>12)
  assert.deepEqual(a,b)
  for(const {fold:[x,y]} of b)assert.ok(y-.006*x>.002&&y-.006*x<.007)
  const april=new World(),july=new World()
  fallenLeaves(packed,april,{index:102,hour:12,rain:0,wetness:.5})
  fallenLeaves(packed,july,{index:201,hour:12,rain:0,wetness:0})
  assert.ok(april.faces>july.faces*3)
  assert.equal(figSeason({index:364,hour:24,rain:0}).litter,figSeason({index:0,hour:0,rain:0}).litter)
})

test('freestanding planters complete tree geometry and cannot duplicate it',()=>{
  const w=new World()
  fig(w.root,6)
  const faces=w.faces
  assert.equal(w.trees.length,1)
  assert.ok(w.trees[0].tips.length>24)
  assert.ok(w.sprays.length>150)
  growTrees(w)
  assert.equal(w.faces,faces)
})

test('a thin glass panel is found even when both tips are clear',()=>{
 const w=new World()
 const a=[-2,2.5,.12],b=[2,2.5,.12]
 w.root.box(0,2.5,0,.01,1.1,.8,M.glass,0x889591)
 const clear=plantClearance(w,0,0,0,4,0,4)
 assert.equal(clear(a,a,.001),true)
 assert.equal(clear(b,b,.001),true)
 assert.equal(clear(a,b,.001),false)
 assert.equal(clear(b,a,.001),false)
 assert.equal(clear([-2,2,.48],[2,2,.48],.07),true)
 assert.equal(clear([-2,2,.48],[2,2,.48],.09),false)
})
test('an earlier site scan does not mask a balcony built later',()=>{
 const w=new World()
 const a=[0,1,.15],b=[0,5,.15]
 w.root.box(1.21,3,.2,1.7,.22,.93,M.concrete,0x884411)
 const query=()=>plantClearance(w,0,0,0,4,0,6)
 assert.equal(query()(a,b,.06),true)
 const old=w.cell(.4,.2).buffer
 for(let i=0;i<23;i++)w.root.box(1.6,2.2,.2,.7,.23,.66,M.concrete,0x72808a)
 assert.notEqual(old,w.cell(.4,.2).buffer)
 assert.equal(query()(a,b,.06),true)
 w.root.box(0,3,.2,1.7,.22,.93,M.concrete,0x884411)
 assert.equal(query()(a,b,.06),false)
})
