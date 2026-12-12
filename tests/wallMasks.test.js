import { test } from 'node:test'
import assert from 'node:assert/strict'
import { M, scales } from '../src/math.js'
import { materials } from '../src/mats.js'
import { wearCard } from '../src/wallMasks.js'

const N=128
const {D,pixels}=materials(N)
const cards=[M.wallFlake,M.wallLeak,M.wallBrick,M.wallLime]
const at=(material,x,y,c=1)=>pixels[(material*D+y*N+x)*4+c]

test('wall weathering has a transparent border and continuous coverage under mip filtering',()=>{
  assert.equal(scales.length,Object.keys(M).length)
  for(const material of cards){
    let coverage=0,partial=0,slope=0
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const alpha=at(material,x,y)
      if(x<2||x>N-3||y<2||y>N-3)assert.ok(alpha<24)
      if(alpha>127)coverage++
      if(alpha>75&&alpha<182)partial++
      if(Math.abs(at(material,x,y,2)-128)>6)slope++
    }
    assert.ok(coverage>D*.139&&coverage<D*.59)
    assert.ok(partial>D*.14&&slope>D*.19)
  }
})

test('rising damp has a wet base and irregular crest, with no clipped top edge',()=>{
  const crest=[]
  for(let x=0;x<N;x++){
    assert.ok(at(M.wallSkirt,x,6)>192)
    assert.ok(at(M.wallSkirt,x,N-4)<67)
    let y=N-1
    while(y>0&&at(M.wallSkirt,x,y)<128)y--
    crest.push(y)
  }
  assert.ok(new Set(crest).size>12)
  assert.ok(Math.max(...crest)-Math.min(...crest)>N*.124)
})

test('reflection variation leaves vertical runoff upright and brick courses level',()=>{
  const frame={x:6,z:12,face(a,b,c,d,material,color,light,uv){
    assert.ok(uv.every(Number.isFinite))
    if(material===M.wallLeak)assert.ok(uv[3]>.98)
    if(material===M.wallBrick)assert.equal(uv.length,4)
  }}
  for(let i=0;i<32;i++)for(const m of cards)wearCard(frame,i*.31,.717,-.006,.61,.52,m,0x756c63)
})
