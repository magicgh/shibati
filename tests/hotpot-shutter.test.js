import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import entry from '../src/routines/entry.js'

const width=6.177
const signs={cards:new Map([['cq5/hotpot/hours',[.51,.21,.1,.16]]])}
function opening(hour,hotpotExit=false,temp=26){
  const w=new World()
  entry(w.root,'hotpot',width,3.94,32003,hour,{index:137,hotpotExit,temp},signs)
  const faces=[]
  for(const {buffer} of w.finish().groups){
    assert.ok(buffer.every(Number.isFinite))
    for(let i=0;i<buffer.length;i+=4*stride){
      const coords=k=>[0,1,2,3].map(j=>buffer[i+j*stride+k])
      const xs=coords(0),ys=coords(1),zs=coords(2)
      faces.push({x1:Math.min(...xs),x2:Math.max(...xs),y1:Math.min(...ys),y2:Math.max(...ys),
        z1:Math.min(...zs),z2:Math.max(...zs),mat:buffer[i+8]})
    }
  }
  return faces
}
const passage=faces=>faces.filter(f=>f.x1<2.61&&f.x2>-2.61&&f.mat!==M.cloth)
const low=faces=>Math.min(...passage(faces).map(f=>f.y1))

test('From 23:00 the shutter seals every part of the opening between the sill and lintel',()=>{
  for(const hour of [23,23.5,0,10.499]){
    const faces=opening(hour)
    assert.ok(faces.some(f=>f.mat===M.sign))
    assert.ok(Math.abs(low(faces)-.033)<1e-5)
    const screen=faces.filter(f=>f.z2>=-.083&&f.z1<=-.046)
    for(let i=-26;i<=26;i++){
      const x=i*.1
      const strips=screen.filter(f=>f.x1<=x&&f.x2>=x).sort((a,b)=>a.y1-b.y1)
      let h=.033
      for(const {y1,y2} of strips)if(y1<=h+1e-5)h=Math.max(h,y2)
      assert.ok(h>2.2624,'gap beside x='+x+' at '+h)
    }
  }
})

test('The business-day opening and the after-hours exit both clear two metres',()=>{
  for(const hour of [10.5,16,21.999])for(const temp of [9,32]){
    const faces=opening(hour,false,temp)
    assert.ok(low(faces)>2.12)
    assert.ok(!faces.some(f=>f.mat===M.sign))
  }
  for(const hour of [22.5,23,2,10.45]){
    const faces=opening(hour,true).filter(f=>f.z2<.3)
    assert.ok(low(faces)>2&&low(faces)<2.1)
    assert.ok(!faces.some(f=>f.mat===M.sign))
  }
})

test('After the last tables the shutter hangs half way while the floor is washed',()=>{
  for(const hour of [22,22.999]){
    const faces=opening(hour)
    const front=faces.filter(f=>f.z2<.3)
    assert.ok(Math.abs(low(front)-1.0835)<.01,'leading edge at '+low(front))
    assert.ok(faces.some(f=>f.mat===M.sign))
    assert.ok(faces.some(f=>f.z1>.4&&f.y2<.4),'mop bucket inside')
  }
})
