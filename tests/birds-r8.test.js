import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../src/world.js'
import {cable} from '../src/poleNetwork.js'
import {packGroups} from '../src/packed.js'
import {birds} from '../src/birds.js'
import {perches,wireSurface} from '../src/sparrow/perches.js'
import {track,pose} from '../src/sparrow/motion.js'
import {stride} from '../src/math.js'

function fixture(packed=false,shift=0){
  const w=new World()
  w.landings[2]={x2:4.33754047,y:-3.912,z1:16.04442479,z2:20.84442479}
  const f=w.root.child(0,shift,0)
  cable(f,[[-1,-.211,16.50],[.13,-.199,16.58],[1.7,-.154,16.71]],.012)
  cable(f,[[.01,-.15,20.99],[1,-.15,21.01]],.01)
  cable(f,[[6.21,-1.48,16.368],[7.9,-1.52,16.368]],.009)
  w.finish()
  if(packed)w.groups=packGroups(w.groups)
  w.staticCount=w.groups.length
  return w
}
const climate={temp:18,hour:14,rain:0}
const eye={x:6.91,y:-1.51,z:16.76}
function frame(world,t,dayMix=1,rain=0,from=eye){
  world.groups.length=world.staticCount
  birds({world,sky:{dayMix,climate:{...climate,rain}}},t,from)
  return world.groups.slice(world.staticCount)
}

test('Sparrows find actual cable sections before and after geometry packing',()=>{
  for(const packed of [false,true]){
    const w=fixture(packed)
    const sites=perches(w)
    assert.equal(sites.filter(Boolean).length,5)
    for(const {shape} of sites){
      for(let i=0;i<61;i++){
        const [y,z]=wireSurface(shape,i*.106,1)
        assert.ok(Math.hypot(y,z)>6&&Math.hypot(y,z)<12.1)
      }
    }
    const perched=frame(w,0)
    assert.equal(perched.length,4)
    const first=perched[2].buffer.slice()
    const moved=frame(w,1.2)
    assert.ok(moved[2].buffer.some((v,i)=>v!==first[i]))
    assert.ok(moved.every(g=>g.buffer.every(Number.isFinite)))
    assert.equal(frame(w,0,0).length,0)
    assert.equal(frame(w,0,1,.96).length,2)
    assert.equal(frame(w,0,1,0,{...eye,x:99}).length,0)
  }
})

test('No hovering when the geometry is absent, wire height follows the mesh',()=>{
  assert.equal(frame(fixture(false,2),0).length,0)
  const sites=perches(fixture()),shifted=perches(fixture(true,.057))
  for(let i=0;i<sites.length;i++)assert.ok(shifted[i].at[1]-sites[i].at[1]>.056)
})

test('Wing and feet poses follow a continuous route on both legs of the flight',()=>{
  const w=fixture(),sites=perches(w)
  let prev,glide=0,flaps=0,stroke=0
  for(let k=0;k<3020;k++){
    const scene=track(sites,0,k/120,0)
    const p=scene.p??scene.wire.at
    if(prev)assert.ok(Math.hypot(...p.map((v,i)=>v-prev[i]))<.062)
    if(scene.glide>.95)glide++
    if(stroke<0&&scene.stroke>0)flaps++
    stroke=scene.stroke
    prev=p
    const frames=pose(scene,0,k/120,climate,0)
    assert.ok(frames.head.p.every(Number.isFinite))
  }
  assert.ok(flaps>10&&glide>22)
  function width(t){
    const v=frame(w,t)[0].buffer
    let lo=Infinity,hi=-Infinity
    for(let i=0;i<v.length;i+=stride){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i])}
    return hi-lo
  }
  assert.ok(width(4.765)>.18)
  assert.ok(width(3.22)<.085)
})
