import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/world.js'
import {billWall} from '../src/handbills.js'
import {specialCards} from '../src/inkAtlas.js'
import {M,stride} from '../src/math.js'

const walls=[
  {x:-4.39847,y:.42235,z:3.496,seed:-18430190,edition:'横排'},
  {x:-4.23739,y:-23.19411,z:162.20751,seed:1049258050,edition:'竖排'}
]

function build(wall,printed) {
  const w=new World()
  w.printed=printed
  billWall(w.root.child(wall.x,wall.y,wall.z),1.71,2.13,wall.seed)
  assert.equal(w.random(),new World().random())
  assert.equal(w.solids.length,0)
  return w.finish()
}

function* stickers(w) {
  for(const {buffer:b} of w.groups)
    for(let i=0;i<b.length;i+=4*stride)
      if(b[i+8]===M.sticker)
        yield [0,1,2,3].map(j=>b.subarray(i+j*stride,i+(j+1)*stride))
}

for(const wall of walls)test('clinic bill on '+wall.edition+' wall keeps the torn edge in front of the backing',()=>{
  const w=build(wall)
  const editions=w.labels.filter(p=>p.label==='肛肠科')
  assert.equal(editions.length,1)
  const key='handbill-肛肠科'+wall.edition
  assert.equal(editions[0].key,key)
  assert.equal(specialCards.get(key).artwork,editions[0].paint)
  const index=w.labels.indexOf(editions[0])
  const quads=Array.from(stickers(w)).filter(q=>Math.floor(q[0][6])===index)
  assert.ok(quads.length>0&&quads.length<250)
  const depths=[]
  for(const quad of quads){
    for(const p of quad){
      assert.equal(Math.floor(p[6]),index)
      assert.ok(p[7]>.001&&p[7]<1)
      assert.ok(p[5]<-.85,'normal must point into the lane')
      depths.push(wall.z+.019-p[2])
    }
    for(const [a,b,c] of [[0,1,2],[0,2,3]]){
      const [p,q,r]=[quad[a],quad[b],quad[c]]
      assert.ok((q[0]-p[0])*(r[1]-p[1])>(q[1]-p[1])*(r[0]-p[0]),'folded triangle reversed')
    }
  }
  assert.ok(Math.min(...depths)>.005)
  assert.ok(Math.max(...depths)<.017)
  assert.ok(depths.filter(v=>v<.0065).length>depths.length*.94)
  const packed=build(wall,{cards:new Map([[key,[.25,.5,.125,.25]]])})
  const repacked=Array.from(stickers(packed))
  assert.equal(repacked.length,quads.length)
  for(const q of repacked)for(const p of q)
    assert.ok(p[6]>=.25&&p[6]<=.375&&p[7]>=.5&&p[7]<=.75)
})

test('ordinary notice walls keep their previous range of adverts',()=>{
  const offsite=build({...walls[0],z:18.8})
  assert.ok(offsite.labels.length>0)
  assert.ok(!offsite.labels.some(p=>p.label==='肛肠科'))
})
