import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three/webgpu'
import {MovingBatch} from '../src/render/geometry.js'
import {stride} from '../src/math.js'

const per=65532*stride
const quads=(n,seed=0)=>({buffer:Float32Array.from({length:n*4*stride},(_,i)=>(i*7+seed)%1009)})

test('moving geometry doubles a small buffer, then grows by whole chunks it keeps',()=>{
  const scene=new Scene(),batch=new MovingBatch(scene,null,5)
  batch.upload([quads(10)])
  assert.equal(batch.vertexBuffer.array.length,65536)
  batch.upload([quads(1100)])
  assert.equal(batch.vertexBuffer.array.length,131072)
  assert.equal(scene.children.length,1)
  // Past one chunk the first is full size, and a group runs on into the second.
  const lead=quads(10,1),long=quads(per/(4*stride)+3,2)
  batch.upload([lead,long])
  assert.equal(batch.chunks.length,2)
  const first=batch.vertexBuffer
  const [a,b]=batch.chunks.map(c=>c.data.array)
  assert.equal(a.length,per)
  assert.deepEqual(a.subarray(0,lead.buffer.length),lead.buffer)
  const split=per-lead.buffer.length
  assert.deepEqual(a.subarray(lead.buffer.length),long.buffer.subarray(0,split))
  assert.deepEqual(b.subarray(0,long.buffer.length-split),long.buffer.subarray(split))
  assert.deepEqual(batch.chunks.map(c=>c.mesh.geometry.drawRange.count),[per/stride*1.5,(long.buffer.length-split)/stride*1.5])
  assert.deepEqual(batch.chunks.map(c=>c.data.updateRanges),[[{start:0,count:per}],[{start:0,count:long.buffer.length-split}]])
  batch.upload([lead,long,quads(per/(4*stride),3)])
  assert.equal(batch.chunks.length,3)
  assert.equal(batch.vertexBuffer,first)
  for(const {mesh} of batch.chunks)assert.equal(mesh.layers.mask,1<<5)
  batch.upload([lead])
  assert.deepEqual(batch.chunks.map(c=>c.mesh.visible),[true,false,false])
  batch.dispose()
  assert.equal(scene.children.length,0)
})

test('a nearly full batch grows ahead, on a frame whose load did not grow',()=>{
  const scene=new Scene(),batch=new MovingBatch(scene,null)
  const some=quads(820)
  batch.upload([some])
  assert.equal(batch.vertexBuffer.array.length,65536)
  batch.upload([some])
  assert.equal(batch.vertexBuffer.array.length,131072)
  assert.deepEqual(batch.vertexBuffer.array.subarray(0,some.buffer.length),some.buffer)
  const most=quads(Math.ceil(per*1.8/(4*stride)))
  batch.upload([most])
  assert.equal(batch.chunks.length,2)
  batch.upload([most])
  assert.equal(batch.chunks.length,3)
  // Drawn empty once, so its GPU buffers exist before any vertex needs them.
  const spare=batch.chunks[2].mesh
  assert.equal(spare.visible,true)
  assert.equal(spare.geometry.drawRange.count,0)
  batch.upload([most])
  assert.equal(spare.visible,false)
  assert.equal(batch.chunks.length,3)
  batch.dispose()
  assert.equal(scene.children.length,0)
})
