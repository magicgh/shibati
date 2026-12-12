import { test } from 'node:test'
import assert from 'node:assert/strict'
import { M, stride } from '../src/math.js'
import { World } from '../src/world.js'
import hotpotBase, { baseSizes, cutBase } from '../src/brands/hotpotBase.js'
import { supplies } from '../src/interiorSupplies.js'
import { display } from '../src/frontageDisplay.js'
import { kitchen } from '../src/hotpotKitchen.js'

function collect(make,printed=false){
  const world=new World()
  make(world.root)
  const {groups,faces,labels}=world.finish()
  const vertices=[]
  for(const {buffer} of groups){
    for(let i=0;i<buffer.length;i+=stride){
      const key=labels[Math.floor(buffer[i+6])]?.key
      if(printed&&(buffer[i+8]!==M.sign||!key?.startsWith('cq4/base/')))continue
      vertices.push(buffer.subarray(i,i+stride))
    }
  }
  return {faces,labels,vertices}
}

test('Each sealed, torn and loose soup base has two printed sides and a grounded footprint',()=>{
  for(const [variant,{w,h,d}] of Object.entries(baseSizes)){
    for(const seed of [193,947,-1361])for(const options of [{},{flat:true},{open:true},{lite:true}]){
      const {faces,labels,vertices}=collect(f=>hotpotBase(f,{variant,seed,...options}))
      const brief=JSON.stringify({variant,seed,...options})
      assert.deepEqual(labels.map(a=>a.key),['front','back'].map(k=>'cq4/base/'+variant+'/'+k))
      assert.ok(faces<=(options.lite?125:680),brief)
      assert.equal(Math.min(...vertices.map(v=>v[1])),0,brief)
      for(const v of vertices){
        const [x,y,z,nx,ny,nz]=v
        assert.ok(v.every(Number.isFinite)&&Math.hypot(nx,ny,nz)>.99,brief)
        assert.ok(Math.abs(x)<=w*.5+.00001,brief)
        assert.ok(y<=(options.flat?d:h)+.00016,brief)
        assert.ok(Math.abs(z)<=(options.flat?h:d)*.5+.00016,brief)
      }
    }
  }
})

test('The grocer and condiment shop both carry the three different packets',()=>{
  for(const make of [f=>supplies(f,3,3.8),f=>display(f,1.94,6,1)]){
    const {labels,vertices}=collect(make,true)
    for(const id of Object.keys(baseSizes)){
      const ix=labels.findIndex(a=>a.key==='cq4/base/'+id+'/front')
      assert.ok(ix>=0&&vertices.some(v=>Math.floor(v[6])===ix),id)
    }
  }
  const {vertices}=collect(f=>supplies(f,3,3.8),true)
  const loose=vertices.filter(v=>v[1]<1.2)
  assert.ok(loose.length>0)
  const x=.579-.312,z=3.8-.837+.043
  assert.ok(loose.every(([u,y,v])=>y>=.93099&&v>=3.8-.837-.287&&Math.hypot(u-x,v-z)>.108))
})

test('Open foil stays on the kitchen sill and both cut pieces clear the cleaver',()=>{
  const {vertices}=collect(f=>kitchen(f,3,3.8),true)
  assert.ok(vertices.length>0)
  assert.ok(vertices.every(([x,y,z])=>y>=1.05549&&z>=3.8-.243&&z<3.8-.11))
  assert.ok(Math.abs(Math.min(...vertices.map(v=>v[1]))-1.0555)<.00001)
  const slab=collect(f=>cutBase(f.child(-.037,0,.082))).vertices
  assert.equal(Math.min(...slab.map(v=>v[1])),0)
  assert.ok(slab.every(([x,y,z])=>z>.038&&Math.hypot(x,z)<.152&&y<.03))
})
