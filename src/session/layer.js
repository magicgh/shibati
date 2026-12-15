import {walkingProof} from '../people.js'
import {walkingSpace,petFootprint} from '../live/pets.js'
import {prepareSupports} from '../live/support.js'
import {contactScan,movingFootprint} from '../live/collision.js'
import {posePart} from '../live/parts.js'
import {blocked} from '../terrain.js'
import {footprint} from '../live/placement.js'
import {World} from '../world.js'
import {Walker} from '../nav.js'
import {lightGroups} from '../activity.js'
import {motionProof,place,kinds} from '../live/details.js'

const anchor='place(w, view, [])', addition='src/additions.js'
const options=['kind','angle','spot','speed','count','color','gender','direction','role','age']

// The host reads only literal JSON from a single known call site. All other
// code changes, even extra instructions next to this call, run in the isolated
// compiler and opaque frame. No generated program executes in the host.
export function recipe(files,scene,patches){
  if(patches.length!==1||patches[0].path!==addition)return null
  const before=files[addition],after=scene[addition]
  const i=before.indexOf(anchor)
  if(i<0||before.lastIndexOf(anchor)!==i)return null
  const head=before.slice(0,i+anchor.indexOf('['))
  const tail=before.slice(i+anchor.indexOf(']')+1)
  if(!after.startsWith(head)||!after.endsWith(tail))return null
  let items
  try{items=JSON.parse(after.slice(head.length,-tail.length))}catch{return null}
  if(!Array.isArray(items)||!items.length||items.length>8)throw Error('detail')
  for(const v of items){
    if(!kinds.includes(v?.kind)||Object.keys(v).some(k=>!options.includes(k)))return null
    if(['speed','count','angle','spot'].some(k=>k in v&&!Number.isFinite(v[k])))throw Error('detail')
    if('spot'in v&&(!Number.isInteger(v.spot)||v.spot<0))throw Error('position')
    if('count'in v&&(!Number.isInteger(v.count)||v.count<1||v.count>9))throw Error('detail')
    if('age'in v&&(!Number.isFinite(v.age)||v.age<18||v.age>99))throw Error('detail')
    if('role'in v&&!['porter','repair','produce','post','clerk','tailor','resident'].includes(v.role))throw Error('detail')
    if('direction'in v&&!['up','down'].includes(v.direction))throw Error('detail')
    if('gender'in v&&!['male','female'].includes(v.gender))throw Error('detail')
    if('color'in v&&(typeof v.color!=='string'||!/^#[0-9a-f]{6}$/i.test(v.color)))throw Error('detail')
  }
  return items
}

export function prepareLayer(state,view,items,expect={},custom){
  const layer=new World(4399)
  layer.oriented=true
  layer.animals=[]
  if(custom)custom(layer,view)
  else place(layer,view,items)
  layer.finish()
  layer.staticCount=layer.groups.length
  const scan=footprint(view)
  const check=custom&&contactScan(state.world)
  for(const group of layer.groups){
    scan.inspect(group)
    if(check)check.inspect(group)
  }
  if(check)layer.physical=check.finish(layer.solids)
  prepareSupports(layer,state,expect.transport)
  const dynamic=layer.movingSolids=[]
  for(const pet of layer.animals)walkingSpace(state,layer,pet)
  for(const part of layer.motion??[]){
    const group=posePart(part,state.sky,state.seconds??0,state.world,state.clockSecond)
    const area=movingFootprint(state.world,part,group)
    if(area)dynamic.push(area)
  }
  if(!scan.finish(layer).seen)throw Error('position')
  if(expect.collision&&!layer.solids.length&&!dynamic.length&&!layer.carriers.length&&
    !layer.platforms?.length&&!layer.residents?.length)throw Error('collision')
  const stats=motionProof(layer,state.sky)
  if(expect.person&&!layer.residents?.length)throw Error('walking')
  if(expect.transport&&!layer.platforms?.length&&!layer.carriers.length)throw Error('transport')
  if(!layer.faces&&!stats.parts&&!layer.residents?.length)throw Error('position')
  if(expect.animated&&!stats.moving&&!layer.residents?.length)throw Error('still')
  if(expect.living&&(stats.moving<3||(!layer.animals.length&&layer.faces+stats.faces<180)))throw Error('detail')
  if(expect.light&&expect.animated&&!stats.lights)throw Error('lighting')
  // Planted and hanging scenery from the integrated assets already sways.
  if(expect.sway&&custom&&!stats.swaying&&!layer.animals.length)throw Error('weather')
  layer.stats=stats
  layer.localLamps=layer.lamps
  layer.lamps=[...state.world.lamps,...layer.lamps]
  lightGroups(layer.groups,layer.lamps,.52)
  return layer
}

// The same history slot and revision designate the same placement. Reuse
// its rig, timing, geometry and moving deck when another slot is edited.
// Generated modules are rebuilt by the isolated compiler, never reused as
// host functions. Only the active revision owns this small cache.
export function assemble(state,specs,build){
  const saved=state.extra?.placements
  const placements=new Map()
  const layers=specs.map(spec=>{
    const {slot,last,view,items,expect,path}=spec
    if(path)return prepareLayer(state,view,items,expect,build(spec))
    const prior=saved?.get(slot)
    if(prior&&prior.last===last){
      placements.set(slot,prior)
      const entry=prior.entry,movingSolids=[]
      for(const pet of entry.animals){
        if(pet.walk)movingSolids.push(petFootprint(pet,state.seconds,state.sky.climate))
      }
      for(const part of entry.motion??[]){
        const area=movingFootprint(state.world,part,part.group)
        if(area)movingSolids.push(area)
      }
      return {...entry,movingSolids}
    }
    const entry=prepareLayer(state,view,items,expect)
    placements.set(slot,{last,entry})
    return entry
  })
  const layer=combine(state,layers)
  if(layer)layer.placements=placements
  return layer
}

// Join independently anchored edits without changing a previous mesh or its
// vertex buffers. Source layers and trusted literal placements use this same
// target and the same collision pass.
export function combine(state,layers){
  if(!layers.length)return null
  const layer=new World(4399)
  layer.groups=[]
  layer.stats={parts:0,faces:0,moving:0,lights:0,swaying:0}
  layer.physical={contacts:0,generated:0}
  for(const entry of layers){
    layer.faces+=entry.faces
    layer.groups.push(...entry.groups.slice(0,entry.staticCount))
    for(const key of ['animals','motion','festoon','residents','platforms','carriers','solids','localLamps','movingSolids']){
      if(entry[key]?.length)(layer[key]??=[]).push(...entry[key])
    }
    for(const k in layer.stats)layer.stats[k]+=entry.stats[k]??0
    for(const k in layer.physical)layer.physical[k]+=entry.physical?.[k]??0
  }
  layer.staticCount=layer.groups.length
  layer.lamps=[...state.world.lamps,...(layer.localLamps??[])]
  if((layer.residents?.length??0)>17)throw Error('walking')
  if((layer.motion?.length??0)>650||layer.faces+layer.stats.faces>400000)throw Error('detail')
  const platforms=layer.platforms??[]
  for(const [i,d] of platforms.entries()){
    if(platforms.slice(0,i).some(q=>Math.abs(q.x-d.x)<1.34&&q.from<d.to&&q.to>d.from))throw Error('position')
    for(let z=d.from-.6;z<d.to+.62;z+=.12){
      if(blocked(layer,d.x,z,.225))throw Error('transport')
    }
  }
  return layer
}
export function validLayer(state,layer,eye){
  if(!layer)return
  walkingProof(state,layer,eye)
  if(blocked(layer,eye.x,eye.z,.215)||blocked({solids:layer.movingSolids??[]},eye.x,eye.z,.215))throw Error('position')
  keepEntrances(state,layer.solids)
}

// A gap between two additions is useless when it lies inside a jamb
// or ends at a table. Check the full approach with the player's radius.
export function keepEntrances(state,solids){
  if(!solids.length)return
  const world=state.world,layer={solids}
  const base={...world,solids:world.baseSolids??world.solids,movingSolids:[],platforms:[],carriers:[]}
  const walker=base.patches?.length?new Walker(base):null
  for(const room of world.interiors??[]){
    if(!room.pos||!Number.isFinite(room.angle)||!Number.isFinite(room.width))continue
    const [x,,z]=room.pos,reach=room.width*.5+1
    if(!solids.some(b=>x+reach>b.x1&&x-reach<b.x2&&z+reach>b.z1&&z-reach<b.z2))continue
    if(!passage(room,walker,layer)&&passage(room,walker,null))throw Error('collision')
  }
}

// Flood across the rotated threshold in five-centimetre increments. This
// allows a sidestep between the chairs without cutting across their corners.
function passage(room,walker,layer){
  const [x,,z]=room.pos,s=Math.sin(room.angle),c=Math.cos(room.angle)
  const half=Math.floor((room.width*.5-.215)/.05)
  if(half<0)return false
  const cols=2*half+1,rows=29
  const open=new Uint8Array(cols*rows),queue=[]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=(i-half)*.05,v=(j-12)*.05
    const a=x+u*c+v*s,b=z-u*s+v*c
    if(walker&&!walker.valid(a,b)||layer&&blocked(layer,a,b,.215))continue
    if(!j)queue.push(i)
    else open[j*cols+i]=1
  }
  function visit(i){
    if(open[i]){open[i]=0;queue.push(i)}
  }
  for(let k=0;k<queue.length;k++){
    const i=queue[k]
    if(i>=open.length-cols)return true
    if(i%cols)visit(i-1)
    if(i%cols<cols-1)visit(i+1)
    visit(i-cols)
    visit(i+cols)
  }
  return false
}
export function attach(state,layer){
  const w=state.world
  w.baseSolids??=w.solids
  state.extra=layer
  w.platforms=layer?.platforms
  w.carriers=layer?.carriers
  w.movingSolids=layer?.movingSolids??[]
  // Footprints derived from a change to an existing module stay with the
  // street. Pedestrians steer around them like any other edited solid.
  w.editedSolids=w.globalSolids?.length?w.globalSolids.concat(layer?.solids??[]):layer?.solids
  w.solids=layer?w.baseSolids.concat(layer.solids):w.baseSolids
  if(state.walker?.ride&&!w.carriers?.includes(state.walker.ride))state.walker.ride=null
}
