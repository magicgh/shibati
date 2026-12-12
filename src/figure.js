import { min, max, stride } from './math.js'
import { Rig, frameFor } from './humanRig.js'
import { build } from './humanBuilder.js'

// A single optional worker bakes the next detail level while a person
// approaches. A late result never changes the current pose or the LOD cut.
// At most three meshes can be scheduled or waiting for first use.
let worker, timer, ticket=0, unavailable=false
const pending=new Map(),prepared=new Map()
const retire=()=>{
  clearTimeout(timer)
  worker?.terminate()
  worker=null
  for(const levels of pending.values())levels.busy=false
  pending.clear()
  prepared.clear()
}
function retireWhenIdle(){
  clearTimeout(timer)
  timer=setTimeout(retire,18000)
}
// Paths and eaves belong only to animation. Copy the scalar wardrobe,
// including the role, so a worker-prepared mesh matches a synchronous one.
export function meshProfile(person){
  const profile={}
  for(const key in person){
    const v=person[key]
    if(typeof v==='number'||typeof v==='boolean'||typeof v==='string')profile[key]=v
  }
  return profile
}
function prewarm(person,levels,lod,distance){
  if(unavailable||typeof window==='undefined'||typeof Worker==='undefined')return
  const previous=levels.distance
  levels.distance=distance
  const next=lod-1
  const ready=prepared.get(levels)
  if(ready&&distance>[10.8,19][ready.lod])prepared.delete(levels)
  if(next<0||next>1||levels[next]||levels.busy||prepared.has(levels))return
  if(distance>[8.7,15.6][next]||distance>=previous||pending.size>=2)return
  if(pending.size+prepared.size>=3){
    let candidate=null,rank=distance
    for(const old of prepared.keys()){
      if(old.distance>rank){rank=old.distance;candidate=old}
    }
    if(!candidate)return
    prepared.delete(candidate)
  }
  try{
    if(!worker){
      worker=new Worker(new URL('./human.worker.js',import.meta.url),{type:'module'})
      worker.onmessage=({data:{id,rig}})=>{
        const levels=pending.get(id)
        if(!levels)return
        pending.delete(id)
        levels.busy=false
        const k=rig.lod
        if(!levels[k]&&levels.distance<[10.8,19][k])prepared.set(levels,rig)
        retireWhenIdle()
      }
      worker.onerror=()=>{unavailable=true;retire()}
    }
    const profile=meshProfile(person)
    const id=++ticket
    worker.postMessage({id,profile,lod:next})
    levels.busy=true
    pending.set(id,levels)
    retireWhenIdle()
  }catch{
    unavailable=true
    retire()
  }
}
if(typeof window!=='undefined')window.addEventListener('pagehide',retire)
if(import.meta.hot)import.meta.hot.dispose(()=>{
  window.removeEventListener('pagehide',retire)
  retire()
})

// Mesh buffers live as long as the corresponding visitor profile. A change
// of date, weather or visit creates a fresh profile and releases the old rig.
const cache=new WeakMap()
function humanGroup(person,pose,distance,lamps=[],gpu=false){
  const lod=distance<4.5?0:distance<10.8?1:distance<19?2:3
  let levels=cache.get(person)
  if(!levels)cache.set(person,levels=[])
  // Release the most detailed buffers once the walker has left the area.
  if(lod>=2)levels[0]=null
  if(lod===3)levels[1]=null
  if(!levels[lod]){
    const ready=prepared.get(levels)
    if(ready?.lod===lod){
      prepared.delete(levels)
      levels[lod]=Object.assign(Object.create(Rig.prototype),ready)
    }else levels[lod]=new Rig(person,lod,build)
  }
  prewarm(person,levels,lod,distance)
  const rig=levels[lod]
  if(gpu){
    const skeleton=pose.bones??frameFor(person,pose)
    const [x,y,z]=pose.center,scale=person.scale
    const nearby=lamps.filter(l=>Math.abs(l.p[0]-x)<l.r+1&&Math.abs(l.p[2]-z)<l.r+1)
    return {rig,n:rig.group.n,npc:true,lod:0,x,z,minY:y-.24,maxY:y+2.3,
      center:pose.center,scale,lamps:nearby,skeleton,shade:person.gear===3?.76:1,
      soles:[[...skeleton.shoe0.p,scale],[...skeleton.shoe1.p,scale]]}
  }
  return rig.animate(person,pose,lamps)
}

// Preserve the immediate-mode builder for static previews.
function figure(factor,person,pose,distance){
  const group=humanGroup(person,pose,distance,factor.lamps)
  const chunk=factor.cell(group.x,group.z)
  if(chunk.n+group.n>chunk.buffer.length){
    const newBuffer=new Float32Array(max(chunk.n+group.n,chunk.buffer.length*2))
    newBuffer.set(chunk.buffer)
    chunk.buffer=newBuffer
  }
  chunk.buffer.set(group.buffer,chunk.n)
  chunk.minY=min(chunk.minY,group.minY)
  chunk.maxY=max(chunk.maxY,group.maxY)
  chunk.n+=group.n
  factor.faces+=group.n/(4*stride)
}
export { figure, humanGroup }
