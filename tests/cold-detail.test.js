import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { Walker } from '../src/nav.js'
import { M, stride, rng } from '../src/math.js'
import { specialCards } from '../src/inkAtlas.js'
import { coolCart, coolService } from '../src/coolCart.js'
import { coldNoodles, coldNoodleStock } from '../src/coldNoodles.js'
import { paving } from '../src/coldFood/paving.js'
import { bottles } from '../src/coldFood/bottles.js'
import { shavedIce } from '../src/coldFood/sweets.js'

// Assign small, non-overlapping tiles so bottle bands can't accidentally
// read from the neighbouring sign, even without a browser canvas.
const cards = new Map()
for (const key of specialCards.keys()) {
  if (/^cold-noodles:|huanghuayuan/.test(key)) cards.set(key,[.1*cards.size+.03,.07,.08,.12])
}

function mesh(make) {
  const w = new World()
  make(w.root)
  return w.finish()
}
function vertices(w, callback) {
  for (const g of w.groups) for (let i=0; i<g.n; i+=stride) callback(g.buffer,i)
}

test('counter stock remains within the physical trolley and does not add obstacles',()=>{
  for (const [build,serve] of [[coolCart,coolService],[coldNoodles,coldNoodleStock]]) {
    const cart=mesh(f=>build(f))
    const x1=Math.min(...cart.solids.map(s=>s.x1)),x2=Math.max(...cart.solids.map(s=>s.x2))
    const z1=Math.min(...cart.solids.map(s=>s.z1)),z2=Math.max(...cart.solids.map(s=>s.z2))
    for (const [hour,temp,open] of [[10,18,true],[13,30,true],[19.5,34,true],[22,18,false]]) {
      const w=mesh(f=>serve(f,{hour,temp,index:202},open,{cards}))
      assert.equal(w.solids.length,0)
      assert.equal(w.labels.length,0)
      assert.ok(w.faces>0)
      for (const g of w.groups) assert.ok(g.buffer.every(Number.isFinite))
      vertices(w,(data,i)=>{
        const x=data[i],y=data[i+1],z=data[i+2]
        if (x<x1 || x>x2 || y<.6 || y>1.25 || z<z1 || z>z2) assert.fail('stock outside trolley')
        const length=Math.hypot(data[i+3],data[i+4],data[i+5])
        if (Math.abs(length-1)>.001) assert.fail('invalid stock normal')
      })
    }
  }
})

test('the dessert baths recede during the day and the ice stays inside its pail',()=>{
  const levels=hour=>{
    const w=mesh(f=>coolService(f,{hour,temp:29,index:150},true))
    const seen=[false,false]
    vertices(w,(v,i)=>{
      if(v[i+8]!==M.glass) return
      for (const [k,x,z] of [[0,-.211,-.078],[1,.204,-.083]]) {
        if (Math.hypot(v[i]-x,v[i+2]-z)<.0001 && v[i+4]>.999) {
          seen[k]=Math.min(seen[k]||Infinity,v[i+1]-.875)
        }
      }
    })
    return seen
  }
  const morning=levels(10), evening=levels(20)
  for(const k of [0,1]) {
    assert.ok(morning[k]>.105 && morning[k]<.125)
    assert.ok(evening[k]>.079 && evening[k]<morning[k]-.02)
  }
  const ice=sold=>mesh(f=>shavedIce(f,rng(47),true,sold))
  const fresh=ice(0)
  assert.ok(fresh.faces>ice(1).faces)
  vertices(fresh,(v,i)=>assert.ok(Math.hypot(v[i],v[i+2])<=.12701 && v[i+1]<.287))
})

test('curved condiment labels stay on the correct bottle and within their own tile',()=>{
  const w=mesh(f=>bottles(f,{cards},.67))
  const found=new Set()
  vertices(w,(v,i)=>{
    if(v[i+8]!==M.sticker && v[i+8]!==M.sign) return
    const u=v[i+6],t=v[i+7]
    const tile=[...cards].find(([, [a,b,c,d]])=>a-1e-6<=u && u<=a+c+1e-6 && b-1e-6<=t && t<=b+d+1e-6)
    assert.ok(tile)
    if(v[i]<-.24) {
      assert.match(tile[0],/huanghuayuan/)
      found.add('soy')
    } else {
      assert.equal(tile[0],'cold-noodles:paper')
      found.add(v[i]>-.1?'sesame':v[i+1]>.12?'vinegar neck':'vinegar body')
    }
  })
  assert.equal(found.size,4)
})

test('real slab height under the edge of a pad governs contact, even on a rotated frame',()=>{
  const w=new World(), f=w.root.child(-3,-15,97,1.23)
  assert.equal(paving(f)(0,0,.032,.022),0)
  f.floor(0,-.005,0,1,1,M.stone,0x777777)
  f.floor(.04,.002,0,.04,.07,M.stone,0x666666)
  f.floor(0,.008,0,1,1,M.wood,0x886633)
  const touch=paving(f)
  assert.ok(Math.abs(touch(-.2,0,.032,.022)+.00523)<.00001)
  assert.ok(Math.abs(touch(0,0,.032,.022)-.00177)<.00001)
})

test('both ends of an angled counter stay approachable without walking through the cabinet',()=>{
  for(const [build,angle,depth] of [[coolCart,-Math.PI/2-.084,.36],[coldNoodles,.119,.52]]){
    const w=new World()
    w.patch(-4,4,-4,4,0)
    const f=w.root.child(0,0,0,angle)
    build(f)
    const walker=new Walker(w)
    for(let i=-14;i<=14;i++){
      const [x,,z]=f.at(.05*i,0,-depth-.29)
      assert.ok(walker.valid(x,z,.265))
      const [u,,v]=f.at(.05*i,0,-depth-.17)
      assert.equal(walker.valid(u,v),false)
    }
  }
})

test('a shoulder load has two grounded panniers and no metal running gear below them',async()=>{
  const {doufunao}=await import('../src/doufunao.js')
  const {frame}=await import('../src/marketFrame.js')
  const builds=[coolCart,doufunao,coldNoodles]
  for(const [landing,trade,width,height] of [[0,'fruit',1.58,.785],[1,'bread',1.48,.785],
    [7,'greens',1.75,.405],[12,'snacks',1.37,.785],[16,'greens',1.76,.574],[18,'snacks',1.6,.695]]){
    builds.push(f=>frame(f,{landing,trade,width,height,depth:.76,paint:0x815638}))
  }
  for(const build of builds){
    const sample=mesh(build),contacts=new Set(),ties=new Set()
    let span=0
    vertices(sample,(v,i)=>{
      const x=v[i],y=v[i+1],m=v[i+8]
      if(y<.01&&m===M.wood)contacts.add(Math.sign(x))
      // The folding stools have small hinge pins above the wooden feet.
      if(y<.015&&m===M.metal)assert.fail('metal part touching the paving')
      if(y>.8&&m===M.cloth&&Math.abs(x)>.47)ties.add(Math.sign(x))
      if(y>.89&&m===M.wood)span=Math.max(span,Math.abs(x))
    })
    assert.deepEqual(contacts,new Set([-1,1]))
    assert.deepEqual(ties,new Set([-1,1]))
    assert.ok(span>.6)
  }
})
