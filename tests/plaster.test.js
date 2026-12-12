import { test } from 'node:test'
import assert from 'node:assert/strict'
import { M, rng, scales, stride } from '../src/math.js'
import { materials } from '../src/mats.js'
import { World } from '../src/world.js'
import { wearCard } from '../src/wallMasks.js'
import { wallWeather, wornPlaster } from '../src/wallWeather.js'

const N=128
const {pixels,D}=materials(N)

test('paint losses and rain tracks sample distinct cells with clear mip gutters',()=>{
  const masks=[]
  for(const material of [M.wallFlake,M.wallLeak,M.wallBrick,M.wallLime]){
    const cells=new Set()
    const frame={x:1.4,z:3.1,face(a,b,c,d,m,color,light,uv){
      const [x,y,u,v]=uv
      const X=uv.length===4?x+u:uv[4],Y=uv.length===4?y+v:uv[5]
      if(m===M.wallLeak)assert.ok(Y>y)
      const l=Math.floor(Math.min(x,X)*N),r=Math.floor(Math.max(x,X)*N)
      const bottom=Math.floor(Math.min(y,Y)*N),top=Math.floor(Math.max(y,Y)*N)
      const id=l+bottom*N
      if(cells.has(id))return
      cells.add(id)
      const field=new Uint8Array(64*64)
      let covered=0
      for(let i=0;i<64;i++)for(let j=0;j<64;j++){
        const p=l+Math.round((r-l)*i/63),q=bottom+Math.round((top-bottom)*j/63)
        const alpha=pixels[4*(D*m+q*N+p)+1]
        if(i===0||i===63||j===0||j===63)assert.ok(alpha<19)
        if(alpha>127){covered++;field[64*j+i]=1}
      }
      assert.ok(covered>field.length*.138&&covered<field.length*.51)
      masks.push(field)
    }}
    for(let i=0;i<80;i++)wearCard(frame,i*.137,.53,-.007,.32,.21,material,0xc5bad6)
    assert.equal(cells.size,material===M.wallFlake?4:material===M.wallLeak?2:1)
  }
  for(const [i,mask] of masks.entries())for(const other of masks.slice(0,i)){
    let both=0,either=0
    for(let j=0;j<mask.length;j++){
      both+=mask[j]&other[j]
      either+=mask[j]|other[j]
    }
    assert.ok(both/either<.71)
  }
})

test('side walls retain detail at the damp base without breaking the running bond',()=>{
  for(const m of [M.brick,M.peel,M.render,M.concrete,M.tile]){
    const w=new World()
    const f=w.root.child(-2.1,0,3.5,Math.PI/2)
    const width=4.37
    wornPlaster(f,width,5983,m,0x897563,.332,.782,true)
    let low=0,high=0,n=0,k=0
    for(const {buffer:v,n:count} of w.cells.values())for(let i=0;i<count;i+=stride){
      const x=f.z-v[i+2],y=v[i+1]
      assert.ok(Math.abs(v[i+6]-(.332+(x+width*.5)/scales[m]))<1e-5)
      assert.ok(Math.abs(v[i+7]-(.782+y/scales[m]))<1e-5)
      assert.ok(v[i+12]>.4)
      if(y<0){low+=v[i+12];n++}
      if(y>2&&y<3){high+=v[i+12];k++}
    }
    assert.ok(high/k>low/n+.1)
  }
})

function checkWall(w,width,height) {
  let count=0
  for(const {buffer:v,n} of w.cells.values())for(let j=0;j<n;j+=stride){
    if(v[j+8]<M.wallFlake||v[j+8]>M.wallSkirt)continue
    assert.ok(Math.abs(v[j])<=width*.5+.0001)
    assert.ok(v[j+1]>=0&&v[j+1]<=height+.0001)
    assert.ok(v[j+2]<0&&v[j+2]>-.026)
    count++
  }
  return count
}

test('sill and parapet losses stay on the wall across street and return elevations',()=>{
  const r=rng(14)
  let count=0
  for(let i=0;i<112;i++){
    const material=[M.render,M.peel,M.concrete,M.block,M.brick,M.plank,M.tile][i%7]
    const front=(i&1)===0,levels=i%5+1,levelH=r(2.68,2.99),width=r(1.7,8.5)
    const height=3.22+(levels-1)*levelH,w=new World()
    wallWeather(w.root,width,height,i,{material,base:0x928b7e,levelH,levels,u:.32,v:.72,front,shop:front&&(i&2)>0})
    count+=checkWall(w,width,height)
  }
  assert.ok(count>1000)
})

test('leaning salt deposits remain inside plinth and repair stand corners',()=>{
  const r=rng(73)
  for(let i=0;i<72;i++){
    const material=i%2?M.block:M.peel
    const width=r(1.71,8.5),height=i%2?r(1.4,3.5):2.7
    const w=new World()
    wallWeather(w.root,width,height,i,{material,base:0x867c64})
    assert.ok(checkWall(w,width,height)>0)
  }
})
