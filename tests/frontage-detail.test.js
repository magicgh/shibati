import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { storefront } from '../src/frontage.js'
import { identify } from '../src/tenants.js'
import { wearCard } from '../src/wallMasks.js'
import arch from '../src/blocks/arch.js'
import haircut from '../src/trades/haircut.js'

function windowModel(trade,i=0,width=5.59){
  const w=new World()
  let tenant
  for(let j=0;j<=i;j++)tenant=identify(w.root,trade)
  // Cross-lane shops face along Z without a numbered main-street lot.
  assert.ok(storefront(w.root,width,trade,{number:0}))
  w.finish()
  assert.equal(w.solids.length,1)
  const sill=w.solids[0]
  for(const {buffer:v} of w.groups)for(let k=0;k<v.length;k+=stride){
    assert.ok(v[k+2]>sill.z1-.001)
    assert.ok(Math.abs(Math.hypot(v[k+3],v[k+4],v[k+5])-1)<.001)
    if(v[k+8]===M.sign)assert.ok(w.labels[Math.floor(v[k+6])])
  }
  return {w,name:tenant.name,labels:new Set(w.labels.map(l=>l.label))}
}

test('the cross-street service windows have stocked bays behind their fixed sills',()=>{
  for(const [type,name,ticket] of [[5,'老张裁缝','来料加工'],[8,'修收音机','收旧货'],[17,'干洗店','熨衣织补']]){
    const q=windowModel(type)
    assert.equal(q.name,name)
    assert.ok(q.labels.has(ticket))
  }
})

test('each of the seven sundries addresses and five breakfast windows has its own stock',()=>{
  const names=new Set()
  const stock=['针头线脑','雨具修补','棉线手套','布鞋','搪瓷杯','竹器','肥皂']
  const food=['芝麻','馒头','麦粑','热油茶','锅盔']
  for(const [trade,items] of [[10,stock],[11,food]]){
    for(const [i,key] of items.entries()){
      const {name,labels}=windowModel(trade,i,6.53)
      assert.ok(labels.has(key),name+' — '+key)
      assert.ok(!names.has(name),name)
      names.add(name)
    }
  }
})

test('a rising damp card never turns the hard lower edge into a vertical or overhead cut',()=>{
  const f={x:.45,z:9.21,face(a,b,c,d,m,col,shade,uv){
    assert.equal(uv.length,4)
    assert.ok(uv[1]<.02&&uv[3]>.97)
  }}
  for(let i=0;i<132;i++)wearCard(f,i*.509,1.539,-.003,.48,.91,M.wallSkirt,0x876145)
})

test('the demolition mark follows both the stone faces and their recessed mortar joints',()=>{
  const w=new World()
  arch(w.root,7.55,4.9,171)
  w.finish()
  const tiles=w.labels.map(l=>l.label).reduce((a,t,i)=>t==='拆'?[...a,i]:a,[])
  assert.equal(tiles.length,1)
  const depths=new Set()
  for(const {buffer:v} of w.groups)for(let k=0;k<v.length;k+=stride){
    if(v[k+8]!==M.sign||Math.floor(v[k+6])!==tiles[0])continue
    depths.add(Math.round(v[k+2]*1000))
    assert.ok(v[k+7]>0&&v[k+7]<1)
    assert.ok(Math.abs(Math.hypot(v[k+3],v[k+4],v[k+5])-1)<.001)
  }
  assert.ok(depths.size>20)
  assert.ok(Math.max(...depths)-Math.min(...depths)>35)
})

test('the barber mirror faces its aperture and preserves the chair-sized clear opening',()=>{
  const w=new World()
  haircut(w.root,6.69,4.821,72509)
  assert.equal(w.mirrors.length,1)
  const {opening,center}=w.mirrors[0]
  assert.ok(opening.center[2]<center[2])
  assert.ok(Math.abs(opening.center[0]-center[0])<opening.width/2)
  assert.ok(Math.abs(opening.center[1]-center[1])<opening.height/2)
})
