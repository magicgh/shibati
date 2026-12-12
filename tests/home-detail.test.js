import assert from 'node:assert/strict'
import test from 'node:test'
import { Ray, Vector3 } from 'three'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { calendar, weather } from '../src/climate.js'
import { isOpen } from '../src/circuits.js'
import { home, homeRoutine } from '../src/interiorHome.js'
import { washWater } from '../src/homeDetail/wash.js'
import { restFan } from '../src/homeDetail/cooling.js'

const a=2.5545, d=3.8
const signs={cards:new Map([['home-enamel-print',[.01,.08,.15,.18]]])}

function build(draw){
  const w=new World(2012)
  draw(w.root)
  return w.finish()
}

function vertices(world,fn){
  for(const {buffer:v} of world.groups){
    for(let k=0;k<v.length;k+=stride)fn(v[k],v[k+1],v[k+2],v[k+8])
  }
}

test('both saucers touch actual furniture across the full foot ring',()=>{
  const w=build(f=>home(f.child(-.96,-15.322,96.22,-Math.PI/2),a,d))
  assert.equal(w.pots.length,2)
  for(const {p:[x,y,z],radius,inside} of w.pots){
    assert.ok(inside)
    const foot=[]
    vertices(w,(u,h,v,m)=>{
      if(m===M.plain&&Math.abs(h-y)<.00002&&Math.abs(Math.hypot(u-x,v-z)-radius)<.00002)
        foot.push([u,h,v])
    })
    assert.ok(foot.length>=16)
    const rays=[[x,y,z],...foot].map(([u,,v])=>new Ray(new Vector3(u,y+.002,v),new Vector3(0,-1,0)))
    const corners=Array.from({length:4},()=>new Vector3())
    const hit=new Vector3()
    let gap=Infinity
    for(const {buffer:v} of w.groups)for(let k=0;k<v.length;k+=4*stride){
      if(v[k+8]!==M.wood||Math.abs(v[k+1]-y)>.001||Math.abs(v[k+4])<.98)continue
      const [A,B,C,D]=corners.map((p,i)=>p.fromArray(v,k+i*stride))
      for(let j=rays.length-1;j>=0;j--){
        const ray=rays[j]
        if(ray.intersectTriangle(A,B,C,false,hit)||ray.intersectTriangle(A,C,D,false,hit)){
          gap=Math.abs(y-hit.y)
          if(gap<.00002)rays.splice(j,1)
        }
      }
    }
    assert.equal(rays.length,0,'unsupported points at '+[x,y,z]+'; gap '+gap)
  }
})

test('wash water stays inside the sloped enamel wall and drains after use',()=>{
  const water=(hour,open=true)=>build(f=>washWater(f,{hour},open,signs))
  for(const h of [8.5,12,18.5,22.5])assert.equal(water(h).faces,0)
  assert.equal(water(7,false).faces,0)
  function level(h){
    let height=0,edge=0
    vertices(water(h),(x,y,z)=>{
      height=Math.max(y,height)
      edge=Math.max(Math.hypot(x,z),edge)
    })
    assert.ok(height>.59&&height<.65)
    assert.ok(Math.abs(edge-(.171+.035*(height-.591)/.055))<.0003)
    return height
  }
  assert.ok(level(6.5)>level(8))
  assert.ok(level(19)>level(22))
})

test('summer fan clears the sheet, rests on the mat, and hangs by the bed after dark',()=>{
  for(const [month,hour,temp,flat] of [[5,12,34,true],[6,7,24,true],[6,21,31,false],[7,12,19,false],[1,15,11,false]]){
    const w=build(f=>restFan(f,a,d,{index:190,month,hour,temp}))
    let low=Infinity
    vertices(w,(x,y,z)=>{
      low=Math.min(low,y)
      if(flat){
        assert.ok(Math.abs(x+a-.926)<.6755)
        assert.ok(z>d-1.328-.51&&z<d-1.328+.478)
      }else assert.ok(z<d&&z>d-.06)
    })
    if(flat)assert.ok(Math.abs(low-.5695)<.0004)
    else assert.ok(low>1.35&&low<1.4)
  }
})

test('the room and each half-hour update emit finite geometry with consistent print tiles',()=>{
  const w=build(f=>home(f,a,d))
  for(const {buffer:v} of w.groups){
    assert.ok(v.every(Number.isFinite))
    for(let k=0;k<v.length;k+=stride*4){
      if(v[k+8]!==M.sign)continue
      const tile=Math.floor(v[k+6])
      assert.ok(w.labels[tile])
      for(let j=k;j<k+stride*4;j+=stride){
        assert.equal(Math.floor(v[j+6]),tile)
        assert.ok(v[j+7]>=0&&v[j+7]<=1)
      }
    }
  }
  for(let i=0;i<48;i++){
    const c=weather(calendar(6,18,i*30))
    const changes=build(f=>homeRoutine(f,{width:2*a,depth:d},c,isOpen('home',c.hour),[],signs))
    assert.ok(changes.faces>0)
    for(const g of changes.groups) assert.ok(g.buffer.every(Number.isFinite))
  }
})
