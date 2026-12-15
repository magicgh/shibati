// Decode numbers and typed arrays only. No function, import, selector, markup,
// URL, storage key or control command from a scene runs in the host.
import {M,stride} from '../math.js'
import {polygon} from '../terrain.js'
import {environment} from '../live/parts.js'
import {assemble,validLayer} from './layer.js'

const matLimit=Math.max(...Object.values(M))
function check(condition){if(!condition)throw Error('detail')}
function finite(n){check(Number.isFinite(n)&&Math.abs(n)<100000);return n}
function point(p){check(Array.isArray(p)&&p.length===3);return p.map(finite)}
const array=(a,max)=>{check(Array.isArray(a)&&a.length<=max);return a}
function numeric(data,keys){
  const entry={}
  for(const key of keys)if(Object.hasOwn(data,key))entry[key]=finite(data[key])
  return entry
}
function pose(q){
  check(q&&typeof q==='object')
  return numeric(q,['pitch','yaw','roll','x','y','z','light'])
}
function vertices(data){
  check(data instanceof Float32Array&&data.length>0&&data.length%(4*stride)===0&&data.length<=180000*4*stride)
  for(let k=0;k<data.length;k+=stride){
    for(let j=0;j<stride;j++)finite(data[k+j])
    check(data[k+8]>=0&&data[k+8]<=matLimit)
  }
  return data
}
function hydrate(layer,record,parts){
  let count=0
  for(const g of array(record.groups,2048)){
    const {n,lod,x,z,minY,maxY}=g
    const buffer=vertices(g.buffer)
    check(n===buffer.length&&[x,z,minY,maxY,lod].every(Number.isFinite)&&Math.abs(lod)<=4)
    count+=n/(4*stride)
    check(count<=180000)
    layer.cells.set(layer.cells.size,{x,z,minY,maxY,lod,n,buffer})
  }
  layer.faces=count
  layer.solids=array(record.solids,4000).map(a=>{
    if(a.outline)return polygon(array(a.outline,64).map(p=>[finite(p[0]),finite(p[1])]))
    return {x1:finite(a.x1),x2:finite(a.x2),z1:finite(a.z1),z2:finite(a.z2)}
  })
  layer.lamps=array(record.lamps,96).map(l=>{
    check(l.r>0&&l.r<=60&&l.strength>=0&&l.strength<=40&&l.warm>=0&&l.warm<=1)
    return {p:point(l.p),warm:finite(l.warm),strength:finite(l.strength),r:finite(l.r)}
  })
  layer.festoon=array(record.festoon??[],96).map(point)
  layer.motion=array(record.motion,540).map(item=>{
    const raw=vertices(item.raw)
    count+=raw.length/(4*stride)
    check(count<=220000)
    const [x,y,z,yaw]=[item.x,item.y,item.z,item.yaw].map(finite)
    const support=item.support?numeric(item.support,['width','depth','radius','top','u','v','beltX','beltZ']):undefined
    const group={x,z,n:raw.length,lod:0,minY:y-4,maxY:y+4,buffer:raw.slice()}
    const observations=array(item.observations,11).map(finite)
    const samples=array(item.samples,15).map(pose)
    check(samples.length===15&&observations.length===11&&item.index===parts.length)
    // The worker sampled from the clock of the request, not the clock now.
    layer.sampleTime=observations[4]
    const part={x,y,z,yaw,raw,group,support,now:samples[4],testing:true}
    part.animate=e=>{
      if(part.testing){
        if(e.probe==='calm'||e.probe==='gusty')return samples[e.probe==='calm'?13:14]
        if(e.t===.077&&e.hour===21&&e.daylight===0)return samples[11]
        if(e.t===.077&&e.hour===12&&e.daylight===1)return samples[12]
        const i=observations.indexOf(e.t)
        if(i>=0)return samples[i]
      }
      return part.now
    }
    parts.push(part)
    return part
  })
}
export function receiveGeometry(state,layers,records,eye){
  check(array(records,layers.length).length===layers.filter(o=>o.path).length)
  const parts=[]
  const layer=assemble(state,layers,({path})=>{
    const record=records.find(o=>o.path===path)
    if(!record)throw Error('unwired')
    return w=>hydrate(w,record,parts)
  })
  for(const p of parts)p.testing=false
  validLayer(state,layer,eye)
  return {
    layer,animated:parts.length>0,
    sample(t){return parts.map(p=>environment(state.sky,t,p.x,p.z,state.clockSecond,state.world))},
    update(values){
      check(Array.isArray(values)&&values.length===parts.length)
      const poses=values.map(pose)
      for(const [i,p] of parts.entries())p.now=poses[i]
    }
  }
}
