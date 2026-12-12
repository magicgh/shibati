import { test } from 'node:test'
import assert from 'node:assert/strict'
import { M, stride } from '../src/math.js'
import { World } from '../src/world.js'
import { specialCards } from '../src/inkAtlas.js'
import { baoning } from '../src/hotpotLabels.js'
import { seasonings, finishDip } from '../src/hotpotCondiments.js'
import { beerGlass } from '../src/hotpotDrinks.js'
import { kitchen } from '../src/hotpotKitchen.js'
import { hotpotService } from '../src/hotpotService.js'
import { stockpot } from '../src/hotpotStock.js'

function mesh(draw){
  const world=new World()
  draw(world.root)
  const {groups,faces,labels}=world.finish()
  const verts=[]
  for(const {buffer} of groups){
    assert.ok(buffer.every(Number.isFinite))
    for(let i=0;i<buffer.length;i+=stride){
      const v=buffer.subarray(i,i+stride)
      assert.ok(Math.hypot(v[3],v[4],v[5])>.99)
      verts.push(v)
    }
  }
  return {faces,verts,labels}
}
const close=(a,b)=>Math.abs(a-b)<1e-6

test('Pepper, garlic and scallions use isolated regions on the shared print and stay inside their bowls',()=>{
  const {verts,labels,faces}=mesh(seasonings)
  const ink=labels.findIndex(l=>l.key==='hotpot/mince')
  assert.ok(faces<4100)
  assert.ok(verts.every(v=>v[1]>=0&&v[1]<.16))
  assert.ok(verts.some(v=>v[1]===0))
  for(const [i,name] of ['海椒面','蒜泥','葱花'].entries()){
    assert.ok(labels.some(l=>l.label===name))
    const u=(i-1)*.202
    const surface=verts.filter(v=>v[8]===M.sign&&Math.floor(v[6])===ink&&Math.abs(v[0]-u)<.08)
    assert.ok(surface.length>100)
    for(const [x,y,z,,,,s,t] of surface){
      assert.ok(Math.hypot(x-u,z+.028)<.07501)
      assert.ok(y>.09&&y<.133)
      assert.equal(Math.floor((s-ink)*3),i)
      assert.ok(t>.04&&t<.96)
    }
  }
})

test('Vinegar stands on its heel and both labels follow the bottle, clear of the soy sauce',()=>{
  const {verts,labels}=mesh(baoning)
  assert.ok(verts.every(([x,y,z])=>y>=0&&Math.hypot(x,z)<.036))
  assert.ok(verts.some(v=>v[1]===0)&&close(Math.max(...verts.map(v=>v[1])),.217))
  for(const key of ['hotpot/baoning','hotpot/baoningSeal']){
    const card=labels.findIndex(l=>l.key===key)
    const ink=verts.filter(v=>v[8]===M.sign&&Math.floor(v[6])===card)
    assert.ok(ink.length>0)
    assert.ok(ink.every(v=>v[7]>0&&v[7]<1&&v[1]>.028&&v[1]<.16))
    assert.doesNotMatch(specialCards.get(key).artwork,/<image|<script|undefined|NaN/)
  }
  assert.match(specialCards.get('hotpot/baoning').artwork,/430mL/)
  const prep=mesh(f=>kitchen(f,3,3.8))
  const xs=key=>prep.verts.filter(v=>v[8]===M.sign&&prep.labels[Math.floor(v[6])]?.key===key).map(v=>v[0])
  const vinegar=xs('hotpot/baoning'),soy=xs('cq4/huanghuayuan/front')
  assert.ok(vinegar.length&&soy.length)
  assert.ok(Math.max(...vinegar)+.035<Math.min(...soy))
})

test('Glasses and oil bowls empty over a sitting, and no bottle or steam remains after payment',()=>{
  for(const tall of [true,false]){
    const {verts}=mesh(f=>beerGlass(f,.046,1,425,tall))
    assert.equal(Math.min(...verts.map(v=>v[1])),0)
    assert.ok(close(Math.max(...verts.map(v=>v[1])),tall?.115:.097))
  }
  const spice=[0,1,2,3].map(age=>mesh(f=>finishDip(f,age,887)))
  const heights=spice.map(({verts})=>Math.max(...verts.map(v=>v[1])))
  assert.ok(heights.every((v,i)=>!i||v<heights[i-1]))
  const levels=[10.5,11,12.5,13.5,14,14.5,15,23.5].map(hour=>{
    const steam=[]
    const {verts}=mesh(f=>hotpotService(f,0,{index:215,month:7,hour},hour<23,steam))
    const active=hour<14
    assert.equal(steam.length,active?2:0)
    assert.equal(verts.some(v=>v[8]===M.bottle&&v[0]>.42&&v[2]>.002&&v[2]<.092),active)
    const glasses=verts.filter(v=>v[8]===M.bottle&&Math.hypot(v[0]-.387,v[2]-.457)<.037&&v[9]>.67&&v[11]<.21)
    assert.equal(glasses.length>0,active)
    return Math.max(...glasses.map(v=>v[1]))
  })
  assert.ok(levels[0]>levels[1]&&levels[1]>levels[2]&&levels[2]>levels[3])
})

test('The circular broth uses continuous UVs and the spices clear the rotated iron grid',()=>{
  for(const seed of [5,427,7301]){
    const {verts}=mesh(f=>stockpot(f,seed))
    const oil=verts.filter(v=>v[8]===M.broth)
    assert.ok(oil.length>0)
    for(const [x,y,z,,,,u,v] of oil){
      assert.ok(close(y,.056)&&Math.hypot(x,z)<.27601)
      assert.ok(close(u,.5+x/.552)&&close(v,.5+z/.552))
    }
    // The welded dividers have a red stain on the liquid line at their
    // ends. Only the innermost 265 mm radius is available for spices.
    const pepper=verts.filter(v=>v[8]===M.plain&&Math.hypot(v[0],v[2])<.265&&
      v[9]>.25&&v[10]<.25&&v[11]<.09&&v[1]>.052&&v[1]<.065)
    assert.ok(pepper.length>200)
    const c=Math.cos(.071),s=Math.sin(.071)
    for(const [x,,z] of pepper){
      const a=x*c-z*s,b=x*s+z*c
      assert.ok(Math.abs(Math.abs(a)-.083)>.0025&&Math.abs(Math.abs(b)-.083)>.0025)
    }
  }
})
