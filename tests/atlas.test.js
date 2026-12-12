import assert from 'node:assert/strict'
import test from 'node:test'
import { degrees, local, northUp, plan, top, foot, trace } from '../src/geography.js'
import { region, surfaceHeight, distanceSq, polygon, inside } from '../src/terrain.js'
import { World } from '../src/world.js'
import { Walker } from '../src/nav.js'

test('the street, compass and satellite reference frame agree',()=>{
  assert.ok(Math.abs(degrees-22.44)<.11)
  const [x,z]=local(...foot)
  assert.ok(Math.abs(x)<1e-6)
  assert.ok(z>248&&z<250)
  assert.deepEqual(plan(0,0),top)
  for(const [west,south] of trace){
    const [u,v]=northUp(...local(west,south))
    assert.ok(Math.abs(west+u)<1e-6&&Math.abs(south-v)<1e-6)
  }
})
test('slanted surfaces use actual convex boundaries in either winding',()=>{
  const bounds=[[0,-2],[3,1],[3,3],[0,6],[-4,2]]
  for(const outline of [bounds,[...bounds].reverse()]){
    const a=polygon(outline)
    assert.equal(inside(a,2.997,2),true)
    assert.equal(inside(a,2,-1),false)
    assert.ok(Math.abs(distanceSq(a,3,-2)-4.5)<1e-7)
    assert.ok(Math.abs(distanceSq(a,4,1.9)-1)<1e-7)
  }
})
test('a diagonal incline can be walked smoothly without leaking into adjacent ground',()=>{
  const w=new World()
  w.oriented=true
  const frame=w.root.child(-22,0,13,Math.PI/4)
  const grade=[frame.s/10,frame.c/10,-(frame.x*frame.s+frame.z*frame.c)/10]
  const patch=w.paving(frame.footprint(0,5,3,10),0,1.55,grade,'slope')
  frame.barrier(.97,4.6,.49,.98)
  const stand=new Walker(w)
  for(let i=0;i<=10;i++){
    const [x,,z]=frame.at(0,0,i)
    assert.equal(region(w,x,z),patch)
    assert.ok(Math.abs(stand.height(x,z)+.155*i)<1e-7)
    assert.ok(Math.abs(surfaceHeight(patch,x,z,true)+.155*i)<1e-7)
  }
  for(const [u,v,want] of [[.33,4.54,true],[.86,4.49,false],[1.4,2.12,false],[0,5,true]]){
    const [x,,z]=frame.at(u,0,v)
    assert.equal(stand.valid(x,z),want)
  }
})
