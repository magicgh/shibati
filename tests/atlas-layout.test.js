import assert from 'node:assert/strict'
import test from 'node:test'
import { northUp } from '../src/geography.js'
import { cartography, bearing, stepLines } from '../src/cartography.js'
import { placeLabels } from '../src/atlas/layout.js'
import { sceneFile } from '../src/session/scope.js'

test('map bearings agree with walking vectors in the survey frame',()=>{
  const [x,z]=northUp(-118.4,104)
  for(let i=-16;i<=16;i++){
    const yaw=i*Math.PI/8,deg=bearing(yaw)*Math.PI/180
    const [u,v]=northUp(-118.4+Math.sin(yaw),104+Math.cos(yaw))
    assert.ok(Math.hypot(u-x-Math.sin(deg),v-z+Math.cos(deg))<1e-10)
  }
})

test('both maps retain the stair outline as the tread spacing changes',()=>{
  const p={outline:[[0,0],[4,-3],[7,1],[3,4]],steps:10,meta:'月台坝'}
  const q={x1:-12,x2:-9,z1:2,z2:5,meta:'十八梯'}
  const chart=cartography({patches:[p,q],interiors:[]},(x,z)=>[x,z])
  assert.equal(chart.roads,'M0 0L4 -3L7 1L3 4Z'+chart.main)
  assert.equal(chart.main,'M-12 2L-9 2L-9 5L-12 5Z')
  assert.deepEqual(chart.paving[0],p.outline)
  for(const scale of [.75,1.9,3.48,20]){
    const strokes=stepLines(chart.flights,scale).split('M').slice(1)
    assert.ok(strokes.length>0&&strokes.length<=9)
    const indexes=new Set()
    for(const edge of strokes){
      const [x,y,u,v]=edge.split(/[L ]/).map(Number)
      const step=(3*x+4*y)/2.5
      assert.ok(Math.abs(step-Math.round(step))<.001)
      assert.ok(Math.abs(3*(x-u)+4*(y-v))<.001)
      indexes.add(Math.round(step))
    }
    assert.equal(indexes.size,strokes.length)
  }
})

test('compact labels leave the arrow, scale and entrance pins clear',()=>{
  // Two neighbouring rooms have less separation than one text line.
  const sites=[[134,63],[145,74],[118,103],[97,131],[81,158],[73,188]].map(([x,y],i)=>({
    x,y,kind:1,side:i%2?1:-1,w:68,h:19,r:3.2
  }))
  const roads=[[[131,43],[150,50],[74,212],[64,205]]]
  const compass={l:0,r:45,t:0,b:59},scale={l:0,r:82,t:203,b:235}
  const hit=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t
  for(const {x,y} of sites){
    const placed=placeLabels(298,235,sites,roads,{x,y,r:10},[compass,scale])
    assert.equal(placed.length,sites.length)
    const blocked=[scale,compass,{l:x-10,r:x+10,t:y-10,b:y+10},...placed.map(p=>p.pin)]
    for(const {box} of placed){
      assert.ok(box.l>=0&&box.t>=0&&box.r<=298&&box.b<=235)
      assert.ok(!blocked.some(p=>hit(box,p)))
      blocked.push(box)
    }
  }
  assert.equal(sceneFile('src/atlas/layout.js'),false)
})
