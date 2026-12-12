import {footprint} from '../live/placement.js'
import {World} from '../world.js'
import {lightGroups} from '../activity.js'
import {motionProof,place,kinds} from '../live/details.js'

const anchor='place(w, view, [])', addition='src/additions.js'
const options=['kind','angle','spot','speed','count','color']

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
    if('color'in v&&(typeof v.color!=='string'||!/^#[0-9a-f]{6}$/i.test(v.color)))throw Error('detail')
  }
  return items
}

export function prepareLayer(state,view,items,expect={}){
  const layer=new World(4399)
  layer.oriented=true
  layer.animals=[]
  place(layer,view,items)
  layer.finish()
  layer.staticCount=layer.groups.length
  const scan=footprint(view)
  for(const group of layer.groups)scan.inspect(group)
  if(!scan.finish(layer).seen)throw Error('position')
  const stats=motionProof(layer,state.sky)
  if(!layer.faces&&!stats.parts)throw Error('position')
  if(expect.animated&&!stats.moving)throw Error('still')
  if(expect.living&&(!layer.animals.length||stats.moving<3))throw Error('detail')
  if(expect.light&&expect.animated&&!stats.lights)throw Error('lighting')
  layer.stats=stats
  layer.lamps=[...state.world.lamps,...layer.lamps]
  lightGroups(layer.groups,layer.lamps,.52)
  return layer
}
