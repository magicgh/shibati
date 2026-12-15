import test from 'node:test'
import assert from 'node:assert/strict'
import { M,stride } from '../src/math.js'
import { World } from '../src/world.js'
import { locations,siteAt } from '../src/verge/place.js'
import { supportsLitter } from '../src/verge/litterSites.js'
import litter from '../src/verge/litter.js'

const signs={cards:new Map([['cq5/litter',[.1,.2,.6,.7]]])}
function sample(item,season,seed,trade='supplies'){
  const w=new World()
  const ground=(x,z)=>x*.016-z*.028
  const project=(x,z,y)=>[x,ground(x,z)+y,z]
  const kind=litter(w.root,seed,{season},{item,trade,ground,project,moisture:.77,density:.62,signs})
  w.finish()
  let base=Infinity,labels=0
  for(const {buffer:b,lod} of w.groups){
    assert.ok(lod>=2)
    for(let i=0;i<b.length;i+=stride){
      const x=b[i],z=b[i+2],h=b[i+1]-ground(x,z)
      assert.ok(Math.abs(x)<.17&&Math.abs(z)<.105,'inside the reserved footprint of '+kind)
      assert.ok(h>-.00001&&h<.075,'relative elevation of '+kind)
      assert.ok(Number.isFinite(b[i+12]))
      assert.ok(Math.hypot(b[i+3],b[i+4],b[i+5])>.99,'normal on '+kind)
      if(b[i+8]!==M.stone)base=Math.min(base,h)
      if(b[i+8]===M.sign){
        labels++
        assert.ok(b[i+6]>.1&&b[i+6]<.7&&b[i+7]>.2&&b[i+7]<.9)
      }
    }
  }
  assert.ok(base<.002,'no hovering '+kind+' at '+seed)
  assert.ok(w.faces>0&&w.faces<230)
  return {kind,labels,faces:w.faces}
}

test('shop waste follows a sloped support, has close-only geometry and bounded paper UVs',()=>{
  const printed=new Set(['cup','ticket','sleeve','twist','crate'])
  for(const item of ['cup','ticket','sleeve','twist','crate','scallion','greens','tea','china','garlic','thread','wire','tie','stick','foam','bottle']){
    for(let i=0;i<16;i++){
      const {kind,labels}=sample(item,i%4,i*313+5)
      assert.equal(kind,item)
      assert.equal(labels>0,printed.has(item))
    }
  }
  assert.equal(sample('fruit',0,53).kind,'rind')
  assert.equal(sample('fruit',2,53).kind,'melon')
  assert.notEqual(sample('tea',0,534).faces,sample('tea',2,534).faces)
})

test('a swept footprint rejects a sharp lip, a mortar joint and an unsupported corner',()=>{
  const accepts=level=>supportsLitter({level},0,0,.17,.105,0,0,.012)
  assert.ok(accepts((x,z)=>x*.028-z*.011))
  assert.ok(!accepts(x=>x>.085?-Infinity:0))
  assert.ok(!accepts((x,z)=>x>.13&&z>.095?-.041:0))
  assert.ok(!accepts((x,z)=>x>.016&&z>.02?-.006:0))
})

test('bin sweepings include wet newsprint and extra cuttings only near the produce stalls',()=>{
  for(let i=0;i<32;i++){
    const seed=i*257+7,season=i%4
    const loose=sample('greens',season,seed,'greens')
    assert.ok(sample('greens',season,seed,'greengrocer').faces>loose.faces)
    assert.ok(sample('greens',season,seed,'houci').faces>loose.faces)
    assert.ok(sample('garlic',season,seed,'houci').labels>0)
    assert.equal(sample('garlic',season,seed,'noodles').labels,0)
  }
})

test('Houci litter stays clear of stall legs, survives mesh transfer, and never blocks a route',()=>{
  const w=new World()
  w.patch(-24,24,0,6,0,0,0,'厚慈街')
  for(let j=0;j<6;j++)for(let i=-24;i<24;i++)w.root.floor(i+.5,0,j+.5,.996,.996,M.stone,0x807665)
  w.mapBlocks=[{door:[-11,0,6,0],form:'cinema'},{door:[3,0,6,0],form:'houci'},
    {door:[15,0,6,0],form:'greengrocer'}]
  w.block(4,5.16,4.79,6)
  w.finish()
  const sites=locations(w)
  assert.equal(sites,locations(w))
  assert.equal(w.solids.length,1)
  assert.ok(sites.every(s=>s.name==='厚慈街'&&s.kind==='litter'))
  for(const trade of ['cinema','houci','greengrocer'])assert.ok(sites.some(s=>s.trade===trade))
  for(const g of w.groups)structuredClone(g.buffer,{transfer:[g.buffer.buffer]})
  for(const p of sites){
    const site=siteAt(w,p)
    assert.equal(site.ground(),0)
    assert.ok(p.x<3.83||p.x>4.96||p.z<5.055)
  }
})

test('large discards read at walking distance while stair paper stays inside the tread',()=>{
  for(const [item,stairs,minimum] of [['carrier',false,.25],['cup',false,.09],['crate',false,.125],['paper',true,.08],['paper',false,.10],['pack',false,.12],['foam',false,.25],['bottle',false,.18]]){
    for(let i=0;i<96;i++){
      const w=new World()
      litter(w.root,i*317,{season:i%4},{item,stairs,moisture:.31,density:.27,signs})
      let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity
      for(const {buffer:v} of w.finish().groups)for(let j=0;j<v.length;j+=stride){
        left=Math.min(left,v[j]);right=Math.max(right,v[j])
        near=Math.min(near,v[j+2]);far=Math.max(far,v[j+2])
        assert.ok(v[j+1]>=0&&v[j+1]<.075,item)
      }
      assert.ok(Math.max(right-left,far-near)>minimum,item)
      assert.ok(left>-.17&&right<.17&&near>-.105&&far<.105,item)
    }
  }
})
