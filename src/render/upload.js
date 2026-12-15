// Chrome gives every buffer mapped at creation its own shared memory. After a
// burst of hundreds of small ones, such as a whole street drawn for the first
// time, the GPU process falls behind and a frame about a second later waits
// up to a few hundred milliseconds for it. Small buffers are created unmapped
// and filled with queue.writeBuffer instead. Large ones stay mapped, which
// saves a copy of each.
const small=262144
export function unmappedBuffers(device){
  const create=device.createBuffer.bind(device)
  const mapped=GPUBufferUsage.MAP_READ|GPUBufferUsage.MAP_WRITE
  device.createBuffer=desc=>{
    if(!desc?.mappedAtCreation||desc.size>small||desc.usage&mapped)return create(desc)
    // Three resets its shared descriptor before it fills the range.
    const total=desc.size,buffer=create({...desc,mappedAtCreation:false,usage:desc.usage|GPUBufferUsage.COPY_DST})
    const ranges=[]
    buffer.getMappedRange=(offset=0,size=total-offset)=>{
      const range=new ArrayBuffer(size)
      ranges.push([offset,range])
      return range
    }
    buffer.unmap=()=>{
      delete buffer.getMappedRange
      delete buffer.unmap
      for(const [offset,range] of ranges)device.queue.writeBuffer(buffer,offset,range)
    }
    return buffer
  }
}
