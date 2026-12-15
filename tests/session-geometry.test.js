import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as world from '../src/world.js'
import {M} from '../src/math.js'
import {Walker} from '../src/nav.js'
import {skyTime} from '../src/solar.js'
import {calendar} from '../src/climate.js'
import {motion,environment,calm,gusty} from '../src/live/parts.js'
import {receiveGeometry} from '../src/session/geometry.js'

// The isolated mesh worker, run in process. Its records are what the host
// receives, sampled from the clock at the moment of the request.
const source=readFileSync(new URL('../src/session/mesh.worker.txt',import.meta.url),'utf8')
const layerData=new Function('self',source+'\nreturn layerData')({})
const view={x:0,y:1.58,z:0,yaw:0,pitch:-.22,aspect:16/9,spots:[{x:0,y:0,z:3,yaw:0,width:1.6}]}
function street(){
  const w=new world.World()
  w.patch(-4,4,-3,9,0)
  w.finish()
  return w
}
function host(seconds){
  const w=street()
  return {world:w,walker:new Walker(w,{x:0,y:1.58,z:0,pitch:-.22,yaw:0}),sky:skyTime(calendar(5,30,625)),seconds,feet:[],soles:[]}
}
function record(build,time,sky){
  const parts=Object.assign([],{env:environment,calm,gusty})
  return {...layerData(build,view,world,parts,sky,time),path:'src/lift.js'}
}
const lift=w=>{
  const f=w.root.child(0,0,3,0)
  motion(f,[0,0,0],g=>{
    g.box(0,.04,0,1.3,.08,1.3,M.metal,0x5f6866)
    for(const s of [-1,1])g.box(s*.62,.55,0,.04,.04,1.3,M.metal,0x707a78)
  },({t})=>({y:.45*(1-Math.cos(t*.5))}),{width:1.3,depth:1.3,top:.084})
}

test('a worker-built lift passes its support check after the host clock has moved on',()=>{
  const requested=41.5
  for(const delay of [0,1.7,7.3]){
    const s=host(requested+delay)
    const layers=[{slot:0,last:0,path:'src/lift.js',view,items:[],expect:{adding:true,transport:true,animated:true}}]
    const {layer}=receiveGeometry(s,layers,[record(lift,requested,s.sky)],view)
    assert.equal(layer.carriers.length,1,'delay '+delay)
  }
})

test('worker samples carry the calm and gusty probes for the wind check',()=>{
  const s=host(12)
  const sway=w=>{
    const f=w.root.child(0,0,3,0)
    f.box(0,.12,0,.3,.24,.3,M.concrete,0x7a4a35)
    motion(f,[0,.24,0],g=>g.box(0,.2,0,.04,.4,.01,M.cloth,0x4a6a30),({t,wind})=>({pitch:.1*wind*Math.sin(2*t)+.02*Math.sin(3*t)}))
  }
  const layers=[{slot:0,last:0,path:'src/lift.js',view,items:[],expect:{adding:true,animated:true,sway:true}}]
  const {layer}=receiveGeometry(s,layers,[record(sway,12,s.sky)],view)
  assert.equal(layer.stats.swaying,1)
  const still=w=>{
    const f=w.root.child(0,0,3,0)
    f.box(0,.12,0,.3,.24,.3,M.concrete,0x7a4a35)
    motion(f,[0,.24,0],g=>g.box(0,.2,0,.04,.4,.01,M.cloth,0x4a6a30),({t})=>({pitch:.1*Math.sin(2*t)}))
  }
  assert.throws(()=>receiveGeometry(host(12),layers,[record(still,12,s.sky)],view),/weather/)
})
