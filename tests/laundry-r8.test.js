import assert from 'node:assert/strict'
import test from 'node:test'
import { World } from '../src/world.js'
import { M, stride, PI } from '../src/math.js'
import { dressWindows, dryingLaundry } from '../src/laundry.js'
import { railHeight } from '../src/laundry/hardware.js'

function sample(){
  const w=new World()
  w.landings=Array.from({length:19},(_,j)=>({x1:-2,x2:2,z:j*20}))
  w.loops=Array.from({length:5},(_,i)=>({x:2,flats:[null,{x1:-2,x2:2,z:(19+i)*20}]}))
  w.laundryAnchors=[]
  const widths=[3.534,2.15,2.041,1.819,2.57,2.583,1.895,2.048,1.877,6.134,1.675,1.928,2.539,2.172]
  for(const [i,j] of [1,3,6,8,10,12,13,16,18,19,20,21,22,23].entries()){
    const side=i%2===0?1:-1,z=j*20
    const guard=[1,3,5,7,10,13].includes(i),balcony=i===0||i===9
    w.patch(-5,5,z-4,z+4,0)
    w.laundryAnchors.push({f:w.root.child(side*3,0,z,side*PI*.5),x:0,y:5,
      z:balcony?-1.287:guard?-1.03:-.89,width:widths[i],guard,balcony,bundle:balcony?[{}]:null})
  }
  return w
}
const summer={month:7,index:215,hour:13,rain:0,dryHours:6}
const draw=(world,climate)=>{
  const shelf=new World()
  const drawn=dryingLaundry(world,shelf,climate)
  return {shelf:shelf.finish(),drawn}
}
test('window fittings and time-dependent washing do not change the street random stream',()=>{
  const w=sample(),baseline=new World()
  const racks=dressWindows(w,true)
  assert.equal(racks.length,14)
  assert.equal(w.random(),baseline.random())
  assert.equal(w.solids.length,0)
  const staticWorld=sample()
  const staticRacks=dressWindows(staticWorld)
  const {shelf,drawn}=draw(w,summer)
  assert.deepEqual(staticRacks.map(r=>r.pieces),drawn)
  assert.equal(staticWorld.faces,w.faces+shelf.faces)
  assert.equal(shelf.random(),new World().random())
  assert.equal(w.random(),baseline.random())
  assert.ok(staticWorld.faces<22000)
  console.log({mounts:w.faces,load:shelf.faces,items:drawn.flat().length})
})
test('clothes stay within real spans, grounded on the pole with free hems',()=>{
  const w=sample()
  const racks=dressWindows(w,true)
  for(const month of [0,4,7,11]){
    const {shelf,drawn}=draw(w,{...summer,month,index:month*30+5})
    assert.ok(drawn.every(row=>row.length>0))
    const hanging=new Set(),free=new Set()
    for(const g of shelf.groups){
      const b=g.buffer
      assert.ok(b.every(Number.isFinite))
      for(let k=0;k<b.length;k+=stride){
        if(b[k+8]!==M.laundry)continue
        const x=b[k],y=b[k+1],z=b[k+2],v=b[k+7]
        const rack=racks.find(r=>Math.abs(r.pos[2]-z)<2.3)
        const local=(x-rack.pos[0])*Math.cos(rack.angle)-(z-rack.pos[2])*Math.sin(rack.angle)
        assert.ok(Math.abs(local)<rack.width/2-.019)
        assert.ok(y>3.5&&y>rack.pos[1]-1.33&&y<rack.pos[1]+.05)
        assert.ok(v>=.38&&v<=1)
        assert.ok(Math.abs(1-Math.hypot(b[k+3],b[k+4],b[k+5]))<.001)
        if(v===1&&Math.abs(y-rack.pos[1]-railHeight(rack,local))<.03)hanging.add(rack.index)
        if(v<.75)free.add(rack.index)
      }
    }
    assert.equal(hanging.size,14)
    assert.equal(free.size,14)
  }
})
test('different seasons, households, overnight wash and shelter in rain',()=>{
  const w=sample()
  dressWindows(w,true)
  const day=draw(w,summer),winter=draw(w,{...summer,month:0,index:15})
  const evening=draw(w,{...summer,hour:18.5})
  const night=draw(w,{...summer,hour:23.5})
  const dawn=draw(w,{...summer,hour:0,index:summer.index+1})
  const wet=draw(w,{...summer,rain:.68,dryHours:0})
  assert.ok(day.drawn.flat().includes('shorts')&&day.drawn.flat().includes('vest'))
  assert.ok(!winter.drawn.flat().includes('shorts')&&winter.drawn.flat().includes('jacket'))
  assert.ok(new Set(day.drawn.map(load=>load.join(' '))).size>8)
  assert.ok(day.shelf.faces>evening.shelf.faces&&evening.shelf.faces>night.shelf.faces)
  assert.ok(night.shelf.faces>wet.shelf.faces&&wet.shelf.faces>0)
  assert.deepEqual(dawn.shelf.groups,night.shelf.groups)
  const may=draw(w,{...summer,index:150,month:4,day:31,hour:23.5})
  const june=draw(w,{...summer,index:151,month:5,day:1,hour:0})
  assert.deepEqual(june.shelf.groups,may.shelf.groups)
  assert.deepEqual(day.shelf.groups,draw(w,{...summer,hour:15}).shelf.groups)
  assert.notDeepEqual(day.shelf.groups,draw(w,{...summer,index:216}).shelf.groups)
})
