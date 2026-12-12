import test from 'node:test'
import assert from 'node:assert/strict'
import {viewer,selfPose,reflectionBody} from '../src/playerImage.js'
import {at} from '../src/humanRig.js'
import {sub} from '../src/math.js'
import {Walker} from '../src/nav.js'
import {World} from '../src/world.js'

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
