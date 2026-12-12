import test from 'node:test'
import assert from 'node:assert/strict'
import { wearField, dripBasin, dripLocation } from '../src/stoneAbrasion.js'
import { M, cross, dot, rng, sub } from '../src/math.js'
import { World } from '../src/world.js'
import { wornStone } from '../src/erosion.js'

test('Worn paths follow a flight while the eave wanders near its margins',()=>{
  const zones=new Set()
  let last
  for(let i=0;i<100;i++){
    const {lane,edges}=wearField(-2.2,2.2,.346*i)
    assert.ok(Math.min(lane(-.55),lane(.55))>.65)
    assert.equal(lane(2.12),0)
    assert.equal(lane(-2.12),0)
    for(const e of edges){
      assert.ok(Math.abs(e.x)>1.4&&Math.abs(e.x)<2)
      zones.add(Math.round(e.wet*5))
    }
    if(last)assert.ok(Math.abs(last-edges[0].x)<.036)
    last=edges[0].x
  }
  assert.equal(zones.size,6)
})

test('Eave impacts skip seams and undersized patches',()=>{
  const section=x=>({level:[x,0,.27],rear:[x,0,0],scoop:[x,0,.14]})
  const normal=[0,.19,.25,.47].map(section)
  const narrow=[0,.018,.032,.053].map(section)
  const edge=[{x:.12,wet:1}]
  assert.equal(dripLocation(normal,edge,rng(123),true).length,1)
  assert.equal(dripLocation(narrow,edge,rng(123),true).length,0)
})

test('Cups remove stone without opening the slab or folding rim triangles',()=>{
  const w=new World()
  const r=rng(1337)
  const tri=(a,b,c)=>cross(sub(c,a),sub(b,a))[1]
  for(let i=0;i<300;i++){
    const width=r(.07,.39),depth=r(.09,.28)
    const corners=[[0,0,0],[width,0,0],[width,0,depth],[0,0,depth]]
    let area=0,low=0
    w.emit=(a,b,c,d,m,_,shades,uv,ns)=>{
      assert.equal(m,M.stone)
      for(const p of [a,b,c,d]){
        assert.ok(p[0]>=0&&p[0]<=width&&p[2]>=0&&p[2]<=depth)
        low=Math.min(low,p[1])
      }
      for(const n of ns)assert.ok(Math.abs(1-dot(n,n))<1e-5)
      for(const v of [...uv,...shades])assert.ok(Number.isFinite(v))
      const t0=tri(a,b,c),t1=tri(a,c,d)
      assert.ok(t0>0&&t1>0)
      area+=(t0+t1)*.5
    }
    dripBasin(w.root,corners,[1,1,1,1],[0,0,1,0,1,1,0,1],corners.map(()=>[0,1,0]),
      0x8c8b7c,r(.326,.674),r,i%3===0)
    assert.ok(low<-.001&&low>=-.016)
    assert.ok(Math.abs(area-width*depth)<1e-9)
  }
})

test('Abrasion remains deterministic and consumes no building layout randomness',()=>{
  const slab=w=>{
    wornStone(w.root,-1.45,.85,0,.35,0,.002,-.002,.181,true,0x818078,1,1,
      .018,.01,[0,0,1,.2],-2.2,2.2,.352)
    return w.finish().groups.map(g=>g.buffer)
  }
  const a=new World(21),b=new World(22)
  const left=slab(a),right=slab(b)
  assert.deepEqual(left,right)
  assert.ok(left.length>0)
  assert.equal(a.random(),rng(21)())
})
