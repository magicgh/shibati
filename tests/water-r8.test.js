import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M } from '../src/math.js'
import { basins, wetPoint } from '../src/runoff.js'
import { calendar, monthLength, weather } from '../src/climate.js'

const rect={x0:-1,z0:-1,w:2,h:2}
const sample=(w,width=100)=>({rect,width,height:width,water:basins(w.finish(),width,width,rect)})
const stone=(w,x,y,z,width,depth)=>w.root.floor(x,y,z,width,depth,M.stone,0x6f685f)

test('a roof above a worn landing cannot intercept the street height map',()=>{
  const w=new World()
  const ground=-25.4
  w.patch(-1,1,-1,1,ground)
  stone(w,0,ground+3,0,2,2)
  stone(w,0,ground-.0695,0,2,2)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const center=i===0&&j===0
    stone(w,i*.6,ground-(center?.00225:0),j*.6,.6,.6)
  }
  const hit=wetPoint(sample(w),0,0,ground)
  assert.ok(Math.abs(hit.y-ground+.00225)<.00051)
  assert.ok(Math.abs(hit.bowl*255/14-2.25)<.05)
})

test('the open joint drains to the subbase instead of holding a mirror',()=>{
  const w=new World()
  w.patch(-1,1,-1,1,0)
  stone(w,0,-.0695,0,2,2)
  stone(w,-.5,0,0,.94,1.8)
  stone(w,.5,0,0,.94,1.8)
  stone(w,0,0,-.75,.065,.3)
  stone(w,0,0,.75,.065,.3)
  const map=sample(w)
  assert.deepEqual(wetPoint(map,0,0,0),{y:0,bowl:0})
  assert.equal(wetPoint(map,-.044,0,0).bowl,0)
})

test('splash heights interpolate across a slope and never cross a 163 mm riser',()=>{
  const w=new World()
  w.patch(-1,1,-1,1,-.254,2,.326)
  for(const z of [-.5,.5]){
    const y=z<0?-.254:-.417
    stone(w,-.5,y-.002,z,1,1)
    stone(w,.5,y-.014,z,1,1)
  }
  const map=sample(w)
  for(const z of [-.0001,.0001]){
    const y=z<0?-.254:-.417
    assert.ok(Math.abs(wetPoint(map,0,z,y).y-y+.008)<.0001)
    assert.ok(Math.abs(wetPoint(map,.005,z,y).y-y+.011)<.0001)
  }
  assert.deepEqual(wetPoint(map,5,0,-.254),{y:-.254,bowl:0})
})

test('setting the clock past sunset or midnight never replenishes a dry puddle',()=>{
  let previous=weather(calendar(11,31,1425))
  for(let m=0;m<12;m++)for(let d=1;d<=monthLength[m];d++)for(let t=0;t<1440;t+=15){
    const c=weather(calendar(m,d,t))
    if(c.dryHours>.25)assert.ok(c.pools<=previous.pools+1e-8)
    previous=c
  }
  const volume=hour=>weather(calendar(3,28,hour*60)).pools
  assert.ok(volume(9)>.93&&volume(15)>.21&&volume(17)<volume(15))
})
