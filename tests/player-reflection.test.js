import test from 'node:test'
import assert from 'node:assert/strict'
import {viewer,selfPose,reflectionBody} from '../src/playerImage.js'
import {at,frameFor} from '../src/humanRig.js'
import {sub} from '../src/math.js'
import {Walker} from '../src/nav.js'
import {World} from '../src/world.js'
import {keySlot} from '../src/faceExpression.js'
import {silverWear,mirrorRows} from '../src/mirrorWear.js'
import {barber} from '../src/trades/barberWindow.js'

const climate={temp:24,rain:0,month:6}
test('a mirror follows the neck joint rather than translating the skull with the camera',()=>{
  const walker={height:(x,z)=>.163*Math.floor(z/.37)}
  for(const seed of [34,98641,1,27]){
    const profile=viewer(seed,climate)
    for(const speed of [0,.1,1.31,2.18,4.25]){
      for(let i=0;i<56;i++){
        const yaw=i*.17,pitch=1.34*Math.sin(i*.39),z=.04*i
        Object.assign(walker,{step:i*.316,speedX:speed*Math.sin(yaw),speedZ:speed*Math.cos(yaw)})
        const eye={x:.5,z,y:walker.height(.5,z)+1.58+.068*Math.sin(z*17),yaw,pitch}
        const pose=selfPose(profile,walker,eye,i/30)
        const {body,head,lids}=pose.bones
        const nape=at(body,[0,.576,.019])
        const base=at(head,[0,-.034,-.012])
        assert.ok(Math.hypot(...sub(nape,base))<.022,'the neck must remain inside the base of the skull')
        assert.deepEqual(head.p,lids.p)
        for(const b of Object.values(pose.bones))assert.ok([...b.x,...b.y,...b.z,...b.p].every(Number.isFinite))
      }
    }
  }
})
test('walking past a mirror updates both CPU geometry and the GPU bone palette',()=>{
  const world=new World()
  world.patch(-4,4,-4,4,0)
  const walker=new Walker(world,{x:-1,z:1,yaw:1.57,pitch:-.25})
  const state={sky:{climate},world,walker,visit:98641}
  for(let i=0;i<9;i++){
    walker.update(1/30,.31,.62)
    const eye=walker.pose()
    const cpu=reflectionBody(state,eye,i/30,1.23)
    assert.ok(cpu.n>0&&cpu.buffer.every(Number.isFinite))
    const gpu=reflectionBody(state,eye,i/30,1.23,true)
    assert.ok(gpu.skeleton.head.p.every(Number.isFinite))
    assert.equal(cpu.n,gpu.n)
  }
})

const turnLimit=1.05
const wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI))
function stroll(profile,speed,frames,each,memory={}){
  const walker={height:()=>0,speedX:0,speedZ:speed,step:0}
  let z=0
  for(let i=0;i<frames;i++){
    z+=speed/30;walker.step+=speed/30*8.15
    const eye={x:0,y:1.58,z,yaw:0,pitch:-.1}
    each(selfPose(profile,walker,eye,i/30,memory),eye,memory)
  }
}

test('the reflected eyes meet the camera while standing and walking',()=>{
  for(const seed of [34,98641,1,27])for(const speed of [0,.8,1.31,2.18]){
    let sum=0,low=Infinity,n=0
    stroll(viewer(seed,climate),speed,60,(pose,eye)=>{
      const eyes=at(pose.bones.head,[0,0,.07])
      assert.ok(Math.hypot(eyes[0]-eye.x,eyes[2]-eye.z)<.005)
      const hip=pose.bones.hip.p[1]
      assert.ok(hip>.84&&hip<1.1,'the hip stays at standing height')
      sum+=eyes[1]-eye.y;low=Math.min(low,eyes[1]-eye.y);n++
    })
    // A walking body dips at double support. The camera bob is gentler.
    assert.ok(Math.abs(sum/n)<(speed?.05:.01))
    assert.ok(low>(speed?-.1:-.01))
  }
})

test('a planted foot stays where it landed while the visitor keeps walking',()=>{
  for(const speed of [.8,1.31,2.18]){
    let k,first,drift=0,frames=0
    stroll(viewer(98641,climate),speed,120,(pose,eye,memory)=>{
      const shoe=pose.bones['shoe'+((memory.k%2)+2)%2].p
      if(memory.k!==k){k=memory.k;first=shoe}
      else if(++frames>10)drift=Math.max(drift,Math.hypot(shoe[0]-first[0],shoe[2]-first[2]))
    })
    assert.ok(drift<.03,`planted foot slid ${drift} m at ${speed} m/s`)
  }
})

test('the shoulders follow the view with a lag and never twist past the neck',()=>{
  const profile=viewer(98641,climate),memory={},walker={height:()=>0,speedX:0,speedZ:0,step:0}
  let widest=0,last
  for(let i=0;i<150;i++){
    const yaw=Math.min(2.6,i*.12)
    const pose=selfPose(profile,walker,{x:0,y:1.58,z:0,yaw,pitch:0},i/30,memory)
    const off=Math.abs(wrap(yaw-pose.heading))
    assert.ok(off<=turnLimit+1e-9)
    widest=Math.max(widest,off)
    last=off
  }
  assert.ok(widest>.5,'a quick turn of the view leaves the body behind')
  assert.ok(last<.5*widest,'the body catches up once the view stops')
})

test('a jump in place or in time never reuses old footfalls',()=>{
  const profile=viewer(98641,climate),memory={}
  const still={height:()=>0,speedX:0,speedZ:0,step:0}
  for(let i=0;i<3;i++)selfPose(profile,still,{x:1,y:1.58,z:0,yaw:Math.PI/2,pitch:-.1},0,memory)
  for(const step of [2.2,4.4]){
    const walker={height:()=>0,speedX:1.3,speedZ:0,step}
    const pose=selfPose(profile,walker,{x:0,y:1.58,z:0,yaw:Math.PI/2,pitch:-.1},0,memory)
    assert.ok(pose.bones.hip.p[1]>.84)
    for(const side of [0,1])assert.ok(Math.hypot(pose.bones['shoe'+side].p[0]-pose.center[0],pose.bones['shoe'+side].p[2]-pose.center[2])<.6)
  }
})

test('the mirror figure keeps the rig expression and blinks but does not talk',()=>{
  const profile=viewer(98641,climate),walker={height:()=>0,speedX:0,speedZ:0,step:0}
  for(let i=0;i<200;i++){
    const pose=selfPose(profile,walker,{x:0,y:1.58,z:0,yaw:0,pitch:0},i*.37)
    const {head,lids}=pose.bones,keys=head.keys
    assert.equal(lids.keys,keys)
    assert.ok(Number.isFinite(lids.blink))
    if(!keys)continue
    assert.deepEqual([...keys],[...frameFor(profile,pose).head.keys])
    for(const name of ['jawOpen','pucker','stretch','lipsPress'])if(name in keySlot)assert.equal(keys[keySlot[name]],0)
  }
})

test('old silver fails from the cut edges and leaves the middle clear',()=>{
  for(const [width,height,oval] of [[1.039,.977,false],[.328,1.181,false],[.329,.67,true]]){
    const a=silverWear(width,height,7,oval),b=silverWear(width,height,7,oval),c=silverWear(width,height,8,oval)
    assert.deepEqual(a.data,b.data)
    assert.notDeepEqual(a.data,c.data)
    let ring=0,rn=0,mid=0,mn=0,outside=0,on=0
    for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){
      const x=(i+.5)/a.width*width,y=(j+.5)/a.height*height,lost=a.data[4*(j*a.width+i)]/255
      const e=oval?(1-Math.hypot(2*x/width-1,2*y/height-1))*Math.min(width,height)/2:Math.min(x,width-x,y,height-y)
      if(e>=0&&e<.002){ring+=lost;rn++}
      if(Math.abs(x/width-.5)<.3&&Math.abs(y/height-.5)<.3){mid+=lost;mn++}
      if(e<-.01){outside+=lost;on++}
    }
    assert.ok(ring/rn>.9,'the backing is gone along the edge')
    assert.ok(mid/mn<.01,'the middle of the glass stays clear')
    if(oval)assert.equal(outside/on,1)
  }
})

test('mirror resolution follows the glass on screen within fixed bounds',()=>{
  assert.equal(mirrorRows(0),192)
  assert.equal(mirrorRows(1e5),768)
  assert.equal(mirrorRows(700),576)
  for(let p=0;p<3000;p+=37)assert.equal(mirrorRows(p)%64,0)
  assert.equal(mirrorRows(760,576),576,'small changes keep the target')
  assert.equal(mirrorRows(1300,448),768)
})

test('the oval looking glass in a barber window is a live mirror',()=>{
  const world=new World()
  barber(world.root,1.3)
  assert.equal(world.mirrors.length,1)
  const [glass]=world.mirrors
  assert.equal(glass.shape,'oval')
  assert.ok(glass.height>glass.width)
  assert.ok(glass.normal[2]<-.99,'it faces out through the window')
})

