import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/world.js'
import {M,stride} from '../src/math.js'
import hardware from '../src/trades/hardware.js'
import tailor from '../src/trades/tailor.js'
import {barber} from '../src/trades/barberWindow.js'
import {tailored} from '../src/trades/tailorWear.js'

function model(fn,...args){
  const w=new World()
  fn(w.root,...args)
  return w.finish()
}

const sewing=model(tailor,7.63,4.9419,9848216)
const iron=model(hardware,5.69,4.6897,8886167)

test('the tailor, pot mender and clipped oval window have finite unit normals',()=>{
  for(const w of [sewing,iron,model(barber,2.5)]){
    for(const {buffer:v} of w.groups){
      assert.ok(v.every(Number.isFinite))
      for(let i=0;i<v.length;i+=stride){
        const n=Math.hypot(v[i+3],v[i+4],v[i+5])
        if(Math.abs(n-1)>.001)assert.fail('invalid face normal')
      }
    }
  }
})

test('shop labels and curved calico stay on their own texture cards',()=>{
  for(const [w,names] of [[sewing,['幺妹裁缝','织补大王','各种毛料衣裤','碎花布']],[iron,['补锅','五金日杂','五金货单']]]){
    const found=new Set()
    for(const {buffer:v} of w.groups)for(let i=0;i<v.length;i+=stride*4){
      if(v[i+8]!==M.sticker && v[i+8]!==M.sign)continue
      const id=Math.floor(v[i+6])
      found.add(w.labels[id]?.label)
      for(let k=i;k<i+4*stride;k+=stride){
        assert.equal(Math.floor(v[k+6]),id)
        assert.ok(v[k+7]>=0 && v[k+7]<=1)
      }
    }
    for(const name of names)assert.ok(found.has(name),name)
  }
})

test('shop dressing preserves street clearances and has a bounded distant mesh',()=>{
  for(const [w,depth] of [[sewing,.537],[iron,.515]]){
    assert.equal(w.solids.length,3)
    assert.ok(w.solids.every(s=>s.z1>=-depth))
    assert.ok(w.faces<7000)
    const distant=w.groups.filter(g=>!g.lod).reduce((n,g)=>n+g.n/(4*stride),0)
    assert.ok(distant<2000)
  }
})

test('four open sorting bins display longer nails towards the right',()=>{
  // Undo the rotation of the tray. Count the exposed top faces of the
  // nail heads, and reject wooden lids above the interior floor.
  const heads=[0,0,0,0],length=[0,0,0,0],c=Math.cos(.024),s=Math.sin(.024)
  for(const {buffer:v} of iron.groups)for(let i=0;i<v.length;i+=stride*4){
    const mid=a=>.5*(v[i+a]+v[i+a+stride*2])
    const x=mid(0)-.695,z=mid(2)-.16,y=v[i+1]
    if(y<.854 || y>.9)continue
    const u=x*c-z*s,t=x*s+z*c
    const j=Math.round(u/.219+1.5)
    if(j<0||j>3||Math.abs(u-(j-1.5)*.219)>.098||Math.abs(t)>.148)continue
    if(v[i+8]===M.wood)assert.fail('closed tray')
    if(v[i+8]!==M.glass)continue
    if(v[i+stride+1]===y && v[i+2*stride+1]===y && v[i+3*stride+1]===y) heads[j]++
    const k=i+2*stride
    length[j]=Math.max(length[j],Math.hypot(v[k]-v[i],v[k+2]-v[i+2]))
  }
  assert.deepEqual(heads,[32,28,24,20])
  for(let i=1;i<4;i++)assert.ok(length[i]>length[i-1]+.02)
})

test('buttons and zipper teeth follow the same twist as the garment',()=>{
  for(const mode of [3,6]){
    // A lateral hem displacement must move the fasteners with the front.
    const getFasteners=shift=>{
      const w=model(f=>tailored(f.child(5,0,5),0x583c31,.68,.027,shift,mode,true))
      const points=[]
      for(const {buffer:v,lod} of w.groups)if(lod===2)for(let i=0;i<v.length;i+=stride){
        if(v[i+8]!== (mode===3?M.plain:M.metal))continue
        points.push([v[i],v[i+1],v[i+2]])
      }
      return points
    }
    const a=getFasteners(0),b=getFasteners(.037)
    assert.ok(a.length>300)
    assert.equal(a.length,b.length)
    let top=0,bottom=0
    for(let k=0;k<a.length;k++){
      const dx=b[k][0]-a[k][0]
      if(a[k][1]>-.31){assert.ok(dx>0 && dx<.011);top++}
      if(a[k][1]<-.66){assert.ok(dx>.026 && dx<.037);bottom++}
    }
    assert.ok(top>10 && bottom>10)
  }
})

test('all nine fabric stacks and the shears rest on the supporting wood',()=>{
  // Shelf surfaces are offset from the pitch by half the board thickness.
  const heights=[.8895,1.3075,1.7385]
  const contacts=heights.map(()=>new Set())
  let lowestGrip=Infinity
  for(const {buffer:v} of sewing.groups)for(let i=0;i<v.length;i+=stride){
    const [x,y,z]=[v[i],v[i+1],v[i+2]]
    if(v[i+8]===M.cloth && x>=-3.417 && x<=-2.242 && z>.27 && z<.835){
      for(const [j,surface] of heights.entries())if(Math.abs(y-surface)<1e-5){
        contacts[j].add(Math.round((x+2.8295)/.391333))
      }
    }
    if(v[i+8]===M.metal && x>-.211 && x<-.124 && z>-.258 && z<-.146)
      lowestGrip=Math.min(lowestGrip,y)
  }
  for(const columns of contacts)assert.deepEqual(columns,new Set([-1,0,1]))
  assert.ok(Math.abs(lowestGrip-.762)<1e-5)
})
