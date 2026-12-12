import { strict as assert } from 'node:assert'
import test from 'node:test'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { packGroups, shadowGroups, unpack } from '../src/packed.js'
import { lightMap } from '../src/lighting.js'

function litBlock(){
  const world=new World()
  const p=world.root.child(12.6995,-23.877,163.241,-.2841)
  p.panel(.003,1.16,.311,3.69,2.303,M.render,0x9e7954,.804)
  p.panel(.003,1.16,.297,.61,.211,M.sign,0x2b1d07,.814,[.381217,.53626,.03217,.00047])
  p.floor(.17,0,-.38,2.876,3.712,M.stone,0xb3836d,.716)
  p.bar([.3,.76,-.816],[1.11,2.99,.028],.143,M.wood,0x686045,8)
  world.finish()
  for(const {buffer:v} of world.groups){
    for(let i=0;i<v.length;i+=stride){
      v[i+13]=.371
      v[i+14]=.0141863
      v[i+15]=2.56421
    }
  }
  return world
}

test('static buffers preserve geometry, lettering, pigments and HDR light',()=>{
  const w=litBlock()
  for(const original of w.groups){
    const [g]=packGroups([original])
    const bytes=Object.values(g.packed).reduce((a,b)=>a+b.byteLength,0)
    assert.equal(bytes,44*original.n/stride)
    const src=original.buffer,dst=unpack(g)
    for(let i=0;i<src.length;i+=stride){
      for(const j of [0,1,2,6,7,8,9,10,11])assert.equal(src[i+j],dst[i+j])
      for(const j of [3,4,5])assert.ok(Math.abs(src[i+j]-dst[i+j])<.000016)
      for(const j of [12,13,14,15])assert.ok(Math.abs(src[i+j]-dst[i+j])<=.001*src[i+j])
    }
  }
})

test('moving solar projection after packing has the same occlusion samples',()=>{
  const w=litBlock()
  const second={groups:shadowGroups(w.groups)}
  for(const [A,B] of [[.428,-.21],[-.328,.119],[1.611,-.798]]){
    const before=lightMap(w,{},A,B,141),after=lightMap(second,{},A,B,141)
    assert.ok(before.map.some(v=>v>-100))
    assert.deepEqual(before.map,after.map)
  }
})
