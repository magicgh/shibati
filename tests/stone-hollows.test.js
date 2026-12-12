import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { cutPocket, pocketSite } from '../src/stoneHollows.js'
import { M, rng } from '../src/math.js'

function carve(seed,step=false,rotated=false){
  const normal={rear:[0,1,0],level:[0,1,0],scoop:[0,1,0]}
  const depth=step?.28:.51
  const range=[0,.087,.193,.37,.45,.508,.68]
  const ring=range.map(x=>({
    rear:[x,0,0],scoop:[x,-.003,depth*.54],level:[x,0,depth],
    shade:1,joint:1,polished:1,traffic:.78,wash:.12,normal
  }))
  const w=new World(),out=[]
  const f=rotated?w.root.child(-35,-12,190,1.27):w.root
  w.emit=(a,b,c,d,m,color,shade,uv,n)=>{
    assert.equal(m,M.stone)
    for(const k of [...uv,...shade,...n.flat(),...a,...b,...c,...d])assert.ok(Number.isFinite(k))
    for(const normal of n){
      assert.ok(normal[1]>.13)
      assert.ok(Math.abs(Math.hypot(...normal)-1)<.00001)
    }
    out.push([a,b,c],[a,c,d])
  }
  const site={a:0,b:ring.length-1,near:.012,far:depth-.013,r:rng(seed)}
  cutPocket(f,ring,site,step,0,0x898779,[.12,.26],0,0)
  return {out,depth,ring,base:f.y}
}

test('water-worn hollows cover exactly one slab, including rotated flights and level flags',()=>{
  for(let i=0;i<84;i++){
    const {out,depth,base}=carve(7147*i+17,i%2===0,i%3===0)
    let total=0
    for(const [a,b,c] of out){
      const area=((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))*.5
      assert.ok(area>=-1e-10)
      total+=area
      assert.ok(a[1]>=base-.061501&&a[1]<=base+.00125)
    }
    assert.ok(Math.abs(total-depth*.68)<1e-8)
    const bed=Math.min(...out.flat().map(p=>p[1]))
    assert.ok(bed<base-.011)
  }
})

test('no former centre-line sample survives as a spike in the excavated bed',()=>{
  const {ring}=carve(451)
  const minima=new Set()
  for(let i=1;i<50;i++){
    const {out}=carve(i*18159)
    const p=out.flat()
    minima.add(Math.round(Math.min(...p.map(v=>v[1]))*1000))
    for(const {scoop:[x,y,z]} of ring.slice(1,-1))
      assert.ok(!p.some(v=>v[0]===x&&v[1]===y&&v[2]===z))
  }
  assert.ok(minima.size>=12)
  assert.equal(pocketSite(ring.slice(0,3),true,1),undefined)
})
