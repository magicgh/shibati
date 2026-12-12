import assert from 'node:assert/strict'
import test from 'node:test'
import { beerBottle } from '../src/beerBottle.js'
import { specialCards } from '../src/inkAtlas.js'
import { M, stride } from '../src/math.js'
import { World } from '../src/world.js'

const brands=['cq','snow','tsingtao']
const cards=new Map(brands.map((brand,i)=>['beer/'+brand,[.07+i*.298,.16,.23,.53]]))
const signs={cards}

function sample(brand,open,near,slot,print=signs){
  const w=new World(),f=w.root.child(.8+slot*.093,.82,1.2,.179*slot)
  const r=slot%2?.037:.04,h=slot%2?.273:.316
  beerBottle(f,brand,open,r,h,print,near)
  w.finish()
  assert.equal(w.groups.length,1)
  return {w,f,r,h,buffer:w.groups[0].buffer}
}

test('each bottle and its raised glasswork fit the shelf and table envelopes',()=>{
  for(const brand of brands)for(const near of [true,false])for(const open of [true,false]){
    for(let slot=0;slot<6;slot++){
      const {w,f,r,h,buffer:b}=sample(brand,open,near,slot)
      assert.ok(w.faces<=(near?2000:300))
      assert.ok(b.every(Number.isFinite))
      assert.equal(w.solids.length,0)
      let base=1,peak=0,bound=0,crimp=0
      for(let k=0;k<b.length;k+=stride){
        const y=b[k+1]-f.y
        base=Math.min(base,y)
        peak=Math.max(peak,y)
        bound=Math.max(bound,Math.hypot(b[k]-f.x,b[k+2]-f.z))
        if(b[k+8]===M.metal)crimp++
      }
      assert.ok(Math.abs(base)<1e-6)
      assert.ok(peak<=h+1e-6&&peak>h*.85)
      assert.ok(bound<=r+1e-6)
      assert.equal(crimp>0,!open)
    }
  }
})

test('prepacked labels and table service use the same artwork on both sides and the cap',()=>{
  for(const brand of brands){
    const key='beer/'+brand,card=specialCards.get(key)
    assert.match(card.artwork,/^<svg /)
    assert.doesNotMatch(card.artwork,/<image|<script|data:image|NaN|undefined/i)
    const {w,f,buffer:a}=sample(brand,false,true,0,null)
    const {buffer:b}=sample(brand,false,true,0)
    assert.equal(w.labels.length,1)
    assert.equal(w.labels[0].key,key)
    assert.equal(a.length,b.length)
    const [x,y,width,height]=cards.get(key)
    const surfaces=new Set()
    for(let k=0;k<a.length;k+=stride)if(a[k+8]===M.sign){
      const u=a[k+6],v=a[k+7]
      assert.ok(u>0&&u<1&&v>0&&v<1)
      assert.ok(Math.abs(b[k+6]-x-width*u)<1e-6)
      assert.ok(Math.abs(b[k+7]-y-height*v)<1e-6)
      const slot=u<.51?'front':v>.61?'neck':u>.87?'cap':'back'
      if(slot==='front')assert.ok(a[k+2]<f.z)
      if(slot==='back')assert.ok(a[k+2]>f.z)
      surfaces.add(slot)
    }
    assert.deepEqual(surfaces,new Set(['front','back','neck','cap']))
  }
})

test('mould dimensions are distinct and wear repeats at the same place',()=>{
  const heights=new Set()
  for(const brand of brands){
    const {buffer,w}=sample(brand,true,true,0)
    const repeat=sample(brand,true,true,0)
    assert.deepEqual(buffer,repeat.buffer)
    heights.add(w.groups[0].maxY)
    const other=sample(brand,true,true,2)
    const distribution=data=>Array.from(data.filter((_,i)=>i%stride===12))
    assert.notDeepEqual(distribution(buffer),distribution(other.buffer))
  }
  assert.equal(heights.size,brands.length)
})
