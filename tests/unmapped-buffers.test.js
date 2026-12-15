import test from 'node:test'
import assert from 'node:assert/strict'
import {unmappedBuffers} from '../src/render/upload.js'

test('small buffers mapped at creation are filled through the queue instead',()=>{
  globalThis.GPUBufferUsage??={MAP_READ:1,MAP_WRITE:2,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128}
  const U=GPUBufferUsage,made=[],writes=[]
  class Buffer{
    constructor(desc){this.desc={...desc}}
    getMappedRange(){if(!this.desc.mappedAtCreation)throw Error('not mapped');return new ArrayBuffer(this.desc.size)}
    unmap(){this.unmapped=true}
  }
  const device={
    createBuffer(desc){const b=new Buffer(desc);made.push(b);return b},
    queue:{writeBuffer(buffer,offset,data){writes.push([buffer,offset,new Float32Array(data.slice(0))])}}
  }
  unmappedBuffers(device)
  // Three reuses one descriptor and resets it before filling the range.
  const desc={label:'quad',size:16,usage:U.VERTEX,mappedAtCreation:true}
  const small=device.createBuffer(desc)
  desc.size=0;desc.mappedAtCreation=false
  new Float32Array(small.getMappedRange()).set([1,2,3,4])
  small.unmap()
  assert.deepEqual(small.desc,{label:'quad',size:16,usage:U.VERTEX|U.COPY_DST,mappedAtCreation:false})
  assert.equal(writes.length,1)
  assert.equal(writes[0][0],small)
  assert.equal(writes[0][1],0)
  assert.deepEqual([...writes[0][2]],[1,2,3,4])
  assert.equal(small.getMappedRange,Buffer.prototype.getMappedRange)
  // Large buffers and buffers meant for mapping keep the browser's own path.
  const large=device.createBuffer({size:1<<20,usage:U.STORAGE,mappedAtCreation:true})
  const read=device.createBuffer({size:16,usage:U.MAP_WRITE|U.COPY_SRC,mappedAtCreation:true})
  assert.equal(large.desc.mappedAtCreation,true)
  assert.equal(read.desc.mappedAtCreation,true)
  large.unmap();read.unmap()
  assert.equal(writes.length,1)
  assert.equal(made.length,3)
})
