import assert from 'node:assert/strict'
import test from 'node:test'
import { attachKeys, faceShapes } from '../src/faceKeys.js'
import { build } from '../src/humanBuilder.js'
import { Rig } from '../src/humanRig.js'

// A stand-in for the mesh worker. It builds each requested level after the
// frame that asked for it and returns it the way a transfer would.
let builds=0,instance=null
globalThis.window={addEventListener(){},removeEventListener(){}}
globalThis.Worker=class{
  constructor(){instance=this}
  postMessage({id,profile,lod,keyed}){
    setTimeout(()=>{
      builds++
      const rig=new Rig(profile,lod,build)
      if(lod<=1&&keyed)attachKeys(rig,faceShapes(profile,lod))
      this.onmessage({data:{id,rig:structuredClone(rig)}})
    },0)
  }
  terminate(){}
}
const { humanGroup, rigFor } = await import('../src/figure.js')

const person={variant:.6247671281453222,age:.27,feminine:true,hairStyle:1,build:1,hair:0x251e19,skin:0xdca685,
  trim:0x483e37,style:5,glasses:false,cap:false,scale:1,gear:0,path:[]}
const pose={center:[0,0,0],heading:0,phase:.3,foot:[[-.1,0,0],[.1,0,0]],footYaw:[0,0],seconds:2,slope:0,
  strideA:[.5,0],strideB:[.5,0]}
const settle=async(done)=>{for(let i=0;i<400&&!done();i++)await new Promise(r=>setTimeout(r,10))}

test('the frame never waits for a detail level',async()=>{
  try{
    // Seen for the first time up close: a coarse stand-in at once, then
    // the middle level and the close level with its keys from the worker.
    let group=humanGroup(person,pose,2)
    assert.ok(rigFor(person,3)&&!rigFor(person,1)&&!rigFor(person,0))
    assert.equal(group,rigFor(person,3).group)
    await settle(()=>rigFor(person,1))
    assert.equal(humanGroup(person,pose,2),rigFor(person,1).group)
    await settle(()=>rigFor(person,0))
    group=humanGroup(person,{...pose,seconds:2.1},2)
    assert.equal(group,rigFor(person,0).group)
    assert.ok(rigFor(person,0).keys&&rigFor(person,1).keys)
    // Walking away keeps a finer level on screen until the coarser one
    // arrives, then releases the close one.
    const before=builds
    assert.equal(humanGroup(person,pose,12),rigFor(person,1).group)
    await settle(()=>rigFor(person,2))
    assert.equal(builds,before+1)
    assert.equal(humanGroup(person,pose,12),rigFor(person,2).group)
    assert.equal(rigFor(person,0),null)
    // Far away the middle level goes too. Coming back, it is prepared
    // before it is needed.
    humanGroup(person,pose,20)
    assert.equal(rigFor(person,1),null)
    humanGroup(person,pose,16)
    humanGroup(person,pose,15)
    await settle(()=>rigFor(person,1))
    assert.equal(humanGroup(person,pose,10.5),rigFor(person,1).group)
    // Someone approaching from afar has the street level ready in time, and
    // someone met up close has it ready before walking off.
    const far={...person,variant:.31},near={...person,variant:.77}
    humanGroup(far,pose,30)
    humanGroup(far,pose,25)
    assert.equal(rigFor(far,2),null)
    humanGroup(far,pose,23)
    await settle(()=>rigFor(far,2))
    assert.equal(humanGroup(far,pose,18.5),rigFor(far,2).group)
    humanGroup(near,pose,6)
    await settle(()=>rigFor(near,1))
    humanGroup(near,pose,8)
    humanGroup(near,pose,9)
    await settle(()=>rigFor(near,2))
    assert.equal(humanGroup(near,pose,9.5),rigFor(near,1).group)
    assert.equal(humanGroup(near,pose,11),rigFor(near,2).group)
  }finally{instance?.onerror()}
})
