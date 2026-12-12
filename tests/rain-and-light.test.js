import test from 'node:test'
import assert from 'node:assert/strict'
import { Ray, DoubleSide, Vector3 } from 'three'
import { World } from '../src/world.js'
import { M } from '../src/math.js'
import { vapour } from '../src/warmth.js'
import { basins, retention, wetPoint } from '../src/runoff.js'
import { calendar, weather } from '../src/climate.js'
import { traceTree, bounceField } from '../src/traceTree.js'
import { scars, carve } from '../src/stoneCarving.js'
import { rng } from '../src/math.js'

test('ray queries hit the shop canopy and the packed GPU leaf ranges cover the same triangles',()=>{
  const room=new World()
  const f=room.root
  room.patch(-1,1,-1,1,0)
  f.box(0,2.1,0,4,.2,4,M.wood,0xa4765c)
  f.box(-1,1,0,.08,2,4,M.wood,0x74553b)
  f.box(1,1,0,.08,2,4,M.wood,0x7e5331)
  f.box(0,1,2,2,2,.08,M.render,0xe6dac4)
  f.box(6,7,8,2,2,2,M.ivy,0x478643)
  room.finish()
  const tree=traceTree(room)
  const ray=new Ray(new Vector3(0,.76,0),new Vector3(0,1,0))
  const hit=tree.bvh.raycastFirst(ray,DoubleSide)
  assert.ok(Math.abs(hit.distance-1.24)<.001)
  const tags=new Uint32Array(tree.nodes.buffer)
  const n=tags.length/8,count=tree.tris.length/12
  assert.equal(tags[3],n)
  let triangles=0
  for(let i=0;i<n;i++){
    const escape=tags[i*8+3],span=tags[i*8+7]
    assert.ok(escape>i&&escape<=n)
    if(span){
      assert.equal(escape,i+1)
      const end=(span>>>4)+(span&15)
      assert.ok(end<=count)
      triangles+=span&15
      for(let j=span>>>4;j<end;j++){
        for(let c=0;c<3;c++)for(const d of [0,4,8]){
          const x=tree.tris[j*12+c]+(d?tree.tris[j*12+c+d]:0)
          assert.ok(x>=tree.nodes[i*8+c]&&x<=tree.nodes[i*8+4+c])
        }
      }
    }
  }
  assert.equal(count,triangles)
  const probes=bounceField(room,tree,{x0:-1,z0:-1,w:2,h:2},8,8,12)
  assert.equal(probes.rays,8*8*12)
  assert.ok(probes.hits>probes.rays*.7)
  assert.ok(probes.pixels[0]>probes.pixels[2])
})

test('a cut stone catches water while a free outlet drains the same pocket',()=>{
  const rect={x0:-1,z0:-1,w:2,h:2}
  const build=outlet=>{
    const w=new World()
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      const low=(Math.abs(i-4)<=1&&Math.abs(j-4)<=1)||(outlet&&i===4&&j>=5)
      w.root.floor((i-4)*.2,low?-.018:0,(j-4)*.2,.2,.2,M.stone,0x6f685f)
    }
    return {rect,width:100,height:100,water:basins(w.finish(),100,100,rect)}
  }
  const hollow=wetPoint(build(false),0,0,0)
  const drained=wetPoint(build(true),0,0,0)
  assert.ok(hollow.bowl>.94&&Math.abs(hollow.y+.018)<.001)
  assert.equal(drained.bowl,0)
  assert.ok(Math.abs(hollow.y-drained.y)<.001)
})

test('standing water survives the last drop and dries faster in hot sunlight',()=>{
  const after=(hours,temp,cloud,speed)=>retention([{volume:9,duration:2,since:hours+2}],temp,.75,cloud,speed,13)
  assert.ok(after(.04,31,.2,2)>.87)
  assert.ok(after(2,11,.94,.12)>after(2,32,.1,2)*2)
  for(let day=1;day<=28;day++)for(let m=0;m<12;m++)for(let h=0;h<24;h++){
    const c=weather(calendar(m,day,60*h))
    assert.ok(c.pools>=0&&c.pools<=1)
  }
})

test('a bowl cools after serving while a cooker stays hot and a kettle cycles',()=>{
  const source={radius:.07,weight:.36,heat:'bowl'}
  const at=(min,s=source)=>vapour(s,{hour:8+min/60,temp:17,humidity:.8,wind:1})
  assert.ok(at(0).density>3*at(25).density)
  assert.ok(at(0).rise<.28&&at(0).rate<.17)
  const stove={...source,heat:'stove'}
  assert.ok(at(25,stove).density>at(25).density*2)
  const tea={...source,heat:'kettle'}
  assert.notEqual(at(0,tea).density,at(10,tea).density)
})

test('the tread has real depressions and an irregular, reproducible broken edge',()=>{
  const w=new World()
  const random=rng(418)
  const cut=scars(0,1.3,.37,random,true)
  assert.ok(cut.stations.length>=1)
  const profile=cut.stations.map(cut.depth)
  assert.ok(Math.max(...profile)>.014)
  carve(w.root,[[0,0,0],[.3,0,0],[.3,0,.29],[0,0,.29]],0x948678,[1,1,1,1],[0,0,.2,.23],random,false)
  const g=w.finish().groups[0]
  assert.ok(g.minY<=-.011&&g.maxY>=0)
  assert.ok(g.buffer.every(Number.isFinite))
})
