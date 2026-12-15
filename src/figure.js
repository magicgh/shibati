import { clamp, min, max, smooth, stride } from './math.js'
import { pocketDevice } from './device.js'
import { Rig, frameFor } from './humanRig.js'
import { build } from './humanBuilder.js'
import { expression, faceFade, scaled } from './faceExpression.js'

// One optional worker builds every detail level a person needs, so a frame
// never waits for a mesh. Until a level arrives the person keeps the level
// already on screen. The worker takes one job at a time, so the nearest
// missing level always goes next and levels prepared ahead come last.
let worker, timer, ticket=0, unavailable=false, job=null
const wanted=new Map()
const retire=()=>{
  clearTimeout(timer)
  worker?.terminate()
  worker=null
  job=null
  wanted.clear()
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
const offline=()=>unavailable||typeof window==='undefined'||typeof Worker==='undefined'
function connect(){
  if(worker)return worker
  worker=new Worker(new URL('./human.worker.js',import.meta.url),{type:'module'})
  worker.onmessage=({data:{id,rig}})=>{
    if(job?.id!==id)return
    const {levels,lod}=job
    job=null
    // A level the walker has meanwhile left behind is dropped unused.
    if(!levels[lod]&&levels.distance<reach[lod])levels[lod]=Object.assign(Object.create(Rig.prototype),rig)
    retireWhenIdle()
    dispatch()
  }
  worker.onerror=()=>{unavailable=true;retire()}
  return worker
}
const reach=[9.5,19,Infinity,Infinity]
function ask(person,levels,lod,distance,now){
  if(wanted.get(levels)?.now&&!now)return
  wanted.set(levels,{person,lod,distance,now,seen:performance.now()})
  dispatch()
}
function dispatch(){
  if(job||offline())return
  const time=performance.now()
  let best=null,rank=Infinity
  for(const [levels,w] of wanted){
    if(time-w.seen>500||levels[w.lod]){wanted.delete(levels);continue}
    const r=w.distance+(w.now?0:1e3)
    if(r<rank){rank=r;best=levels}
  }
  if(!best)return
  const {person,lod}=wanted.get(best)
  wanted.delete(best)
  try{
    const id=++ticket
    connect().postMessage({id,profile:meshProfile(person),lod,keyed:lod<=(phone?0:1)})
    job={id,levels:best,lod}
    retireWhenIdle()
  }catch{
    unavailable=true
    retire()
  }
}
// Phones skin faces on the CPU. There only the two nearest faces keep
// their expressions and the others ease back to the resting face. A face
// keeps its place until another comes half a metre nearer. Faces beyond
// the closest detail level get no keys, which also saves their memory.
let phone=typeof window!=='undefined'&&pocketDevice()
export function phoneTier(on){phone=!!on}
const places=new Map(),ids=new WeakMap()
let visitors=0
function place(person,rig,distance,clock){
  const now=performance.now()
  let id=ids.get(person)
  if(id==null)ids.set(person,id=++visitors)
  const near=distance-(rig.placed?.5:0)
  let closer=0
  for(const [other,[d,seen]] of places){
    if(now-seen>250)places.delete(other)
    else if(other!==id&&(d<near||d===near&&other<id))closer++
  }
  places.set(id,[near,now])
  rig.placed=closer<2
  const dt=rig.heard==null||clock==null?0:clamp(clock-rig.heard,0,.1)
  rig.heard=clock
  rig.share=clamp((rig.share??+rig.placed)+(rig.placed?dt:-dt)/.6)
  return rig.share
}
// Expression weights for this frame. Keys arriving for a rig already on
// screen fade in. Far away the baked resting face takes over. The gait
// clock stops while a walker waits for room, so faces run on the street
// clock when the caller has one.
function faceWeights(rig,person,pose,skeleton,distance,clock){
  if(!rig.keys)return null
  if(rig.fresh){rig.fresh=false;rig.since=clock}
  if(clock<rig.since)rig.since=clock
  const ramp=rig.since==null||clock==null?1:smooth(0,.9,clock-rig.since)
  const keys=clock===pose.seconds?skeleton.head?.keys??expression(person,pose):
    expression(person,{seconds:clock,slope:pose.slope,rest:pose.rest})
  const share=phone?place(person,rig,distance,clock):1
  return scaled(keys,ramp*faceFade(distance,phone)*share)
}
// The level to draw this frame. The most detailed buffers are released
// once the walker has left them behind, unless they are still on screen.
function levelFor(person,levels,want,distance){
  const approaching=distance<(levels.distance??Infinity)
  levels.distance=distance
  if(levels.shown!==0&&distance>reach[0])levels[0]=null
  if(levels.shown!==1&&distance>reach[1])levels[1]=null
  // Someone seen for the first time starts with the coarsest level, which
  // takes a few milliseconds. Meanwhile the nearest level at hand stands in.
  const first=!levels.some(Boolean)
  if(!levels[want]){
    if(offline()||want===3&&first)levels[want]=new Rig(person,want,build)
    // Up close the middle level comes first. It takes a fraction of the
    // time and stands in far better than the coarsest one.
    else ask(person,levels,want===0&&!levels[1]?1:want,distance,true)
  }
  if(first&&!levels[want])levels[3]=new Rig(person,3,build)
  let lod=-1
  for(let d=0;d<4&&lod<0;d++)for(const k of [want-d,want+d])if(lod<0&&levels[k])lod=k
  // Prepare the level needed next, finer while the walker approaches and
  // coarser while they part, a few metres before the switch.
  const next=approaching?want-1:want+1
  if(lod===want&&!levels[next]&&next>=0&&next<=2&&!offline()&&
    (approaching?distance<[8.7,15.6,24][next]:distance>[,3.2,8.6][next]))
    ask(person,levels,next,distance,false)
  if(lod!==levels.shown){
    // An expression arriving with a finer level eases in.
    if(levels[lod].keys&&!levels[levels.shown]?.keys)levels[lod].fresh=true
    levels.shown=lod
  }
  return levels[lod]
}
if(typeof window!=='undefined')window.addEventListener('pagehide',retire)
if(import.meta.hot)import.meta.hot.dispose(()=>{
  window.removeEventListener('pagehide',retire)
  retire()
})

// Mesh buffers live as long as the corresponding visitor profile. A change
// of date, weather or visit creates a fresh profile and releases the old rig.
const cache=new WeakMap()
function humanGroup(person,pose,distance,lamps=[],gpu=false,clock=pose.seconds){
  const want=distance<4.5?0:distance<10.8?1:distance<19?2:3
  let levels=cache.get(person)
  if(!levels)cache.set(person,levels=[])
  const rig=levelFor(person,levels,want,distance)
  const skeleton=pose.bones??frameFor(person,pose)
  const keys=faceWeights(rig,person,pose,skeleton,distance,clock)
  if(gpu){
    const [x,y,z]=pose.center,scale=person.scale
    const nearby=lamps.filter(l=>Math.abs(l.p[0]-x)<l.r+1&&Math.abs(l.p[2]-z)<l.r+1)
    return {rig,n:rig.group.n,npc:true,lod:0,x,z,minY:y-.24,maxY:y+2.3,
      center:pose.center,scale,lamps:nearby,skeleton,keys,shade:person.gear===3?.76:1,
      soles:[[...skeleton.shoe0.p,scale],[...skeleton.shoe1.p,scale]]}
  }
  return rig.animate(person,{...pose,bones:skeleton},lamps,keys)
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
// The rig currently cached for a person, for tools and tests.
function rigFor(person,lod){return cache.get(person)?.[lod]??null}
export { figure, humanGroup, rigFor }
