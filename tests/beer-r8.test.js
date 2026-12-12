import assert from 'node:assert/strict'
import { test } from 'node:test'
import { beerBottle } from '../src/beerBottle.js'
import { drinksCooler } from '../src/hotpotCooler.js'
import { specialCards } from '../src/inkAtlas.js'
import { M, stride } from '../src/math.js'
import { World } from '../src/world.js'

function stock(brand,near,open,x=.92){
  const world=new World()
  const f=world.root.child(x,.8,.5)
  beerBottle(f,brand,open,.037,.285,null,near)
  world.finish()
  return {world,f,b:world.groups[0].buffer}
}

test('the local longneck has a separate print, shoulder and sealed finish',()=>{
  const card=specialCards.get('beer/cq08')
  assert.equal(card.widthPx,528)
  assert.doesNotMatch(card.artwork,/<(?:script|image)|data:image|NaN|undefined|TSINGTAO|SNOW/i)
  assert.match(card.artwork,/Shancheng Beer/)
  assert.notEqual(card.artwork,specialCards.get('beer/cq').artwork)
  for(const near of [false,true])for(const open of [false,true]){
    const {world,f,b}=stock('cq08',near,open)
    assert.equal(world.labels.length,1)
    assert.equal(world.labels[0].key,'beer/cq08')
    assert.ok(world.faces<=(near?2000:300))
    assert.equal(world.solids.length,0)
    assert.ok(b.every(Number.isFinite))
    let peaks=new Set(), minY=1, maxY=0
    const prints=new Set()
    for(let i=0;i<b.length;i+=stride){
      const x=b[i]-f.x,y=b[i+1]-f.y,z=b[i+2]-f.z,r=Math.hypot(x,z)
      minY=Math.min(minY,y)
      maxY=Math.max(maxY,y)
      assert.ok(r<=.037001)
      const mat=b[i+8]
      if(mat===M.sign){
        const u=b[i+6],v=b[i+7]
        assert.ok(u>0&&u<1&&v>0&&v<1)
        prints.add(u<.51?'front':v>.61?'neck':u>.87?'cap':'rear')
      }
      // Each broadest lip point is shared by two neighbouring folds.
      if(mat===M.metal&&r/.037/.918>(near?.445:.435))peaks.add([x,z].join())
    }
    assert.ok(Math.abs(minY)<1e-6)
    assert.ok(Math.abs(maxY-.285*.905*(open&&!near?.998:1))<1e-6)
    assert.equal(peaks.size,open?0:21)
    assert.deepEqual(prints,new Set(open?['front','neck','rear']:['front','neck','rear','cap']))
  }
})

test('cold shelf can mix two local returnables without perturbing repeat visits',()=>{
  // Preserve the shared cupboard layout and test a range of stock positions.
  const world=new World(),repeat=new World()
  for(const w of [world,repeat])for(let i=0;i<6;i++)drinksCooler(w.root.child(i*1.17,.8,.5))
  const keys=w=>w.labels.map(l=>l.key).filter(key=>key?.startsWith('beer/'))
  assert.deepEqual(new Set(keys(world)),new Set(['beer/cq','beer/cq08','beer/snow','beer/tsingtao']))
  assert.deepEqual(keys(world),keys(repeat))
  assert.equal(world.faces,repeat.faces)
})
