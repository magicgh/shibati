import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/world.js'
import {M,rng,stride} from '../src/math.js'
import {remnants} from '../src/remnants.js'
import {blocked} from '../src/terrain.js'

// Distinct floor levels exercise the same local frame and height tests as the
// streets, without building a second copy of every shop for these unit tests.
function yard(){
  const w=new World(284)
  const bays=[[0,-4.4,5,7],[1,-2.23,2.95,4.5],[2,-1.78,4.34,4.8],
    [4,1.7,6.89,8.8],[7,-1.5,6.6,6.7],[11,-2.1,5,8.1]]
  for(const [i,x1,x2,d] of bays){
    const y=-i*1.73,z1=i*11,z2=z1+d,z=z1+d*.5
    w.landings[i]={i,x1,x2,y,z1,z2,z}
    w.root.floor((x1+x2)*.5,y+.006,z,x2-x1,d,M.stone,0x898679)
  }
  return w
}

test('Remnants anchor their bases to the stone and leave low ash walkable',()=>{
  const w=yard(),original=w.faces,sites=remnants(w)
  assert.deepEqual(sites.map(q=>q.id),[0,1,2,4,7,11])
  assert.ok(w.faces-original<6900)
  assert.equal(w.random(),rng(284)())
  const contact=new Set()
  for(const {buffer:v,n,lod} of w.cells.values()){
    if(!lod)continue
    for(let i=0;i<n;i+=stride){
      const site=sites.find(a=>Math.abs(a.z-v[i+2])<2)
      assert.ok(site)
      const h=v[i+1]-site.y-.006
      assert.ok(h>=-.012&&h<=.58)
      assert.ok(Math.hypot(v[i+3],v[i+4],v[i+5])>.99)
      if(h<=.0001&&Math.hypot(v[i]-site.x,v[i+2]-site.z)<=site.radius)contact.add(site.id)
    }
  }
  for(const site of sites){
    assert.ok(contact.has(site.id))
    assert.equal(blocked(w,site.x,site.z,.1),!site.flat)
    assert.ok(site.loose>5)
  }
})

test('Remnants skip missing ground and occupied nooks without touching a stall',()=>{
  const w=yard()
  w.block(-4.4,0,5,7)
  const a=w.landings[1]
  a.y-=.4
  const b=w.landings[2]
  w.root.box((b.x1+b.x2)/2,b.y+.09,b.z,b.x2-b.x1,.12,b.z2-b.z1,M.wood,0x6e543a)
  const sites=remnants(w)
  assert.deepEqual(sites.map(q=>q.id),[4,7,11])
})
