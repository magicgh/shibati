import {movingPets} from './pets.js'
import {escalator} from './escalator.js'
import {movingFootprint} from './collision.js'
import { M, PI, TAU, sin, cos, tint, rng, clamp } from '../math.js'
import { motion, turn, surface, posePart, matrix, environment, calm, gusty } from './parts.js'
import { lanterns } from './lanterns.js'
import { fan } from './fan.js'
import { animals } from '../animals.js'
import { AnimalRig } from '../animalRig.js'

export const kinds=['pug','cat','dog','lanterns','fan','plant','bench','person','escalator']

function indoorPlant(f,color){
  const r=rng(5326)
  turn(f,[[.001,.117],[.016,.119],[.027,.115],[.218,.154],[.225,.164],[.263,.164],
    [.267,.159],[.266,.144],[.238,.141]],M.concrete,(u,v)=>tint(color,r(.833,1.15)*(.76+.34*v)),32)
  f.bar([0,.224,0],[0,.24,0],.141,M.stone,0x3e2a22,32,.139,1)
  for(let j=0;j<22;j++){
    const phase=j*2.3999,high=r(.25,.64),spread=(.8-high)*.57
    const green=j%4?0x426132:0x79913d
    motion(f.child(.055*sin(phase),.234,.055*cos(phase),phase),[0,0,0],g=>{
      surface(g,5,14,(u,v)=>{
        const half=.026*(.19+sin(PI*v)**.67)
        return [(2*u-1)*half,high*(v-.59*v**3)+half*Math.abs(u-.5),spread*v**1.53,.52+.35*v+.15*cos(TAU*u)]
      },M.cloth,(u,v)=>tint(green,Math.abs(u-.5)<.02?1.34:.88+v*.22))
    },({t,wind})=>({pitch:.097*wind*sin(1.67*t+phase)+.021*sin(t*3.11+phase*3),roll:.027*wind*cos(t+phase)}))
  }
  f.barrier(0,0,.305,.305)
}
function bench(f,color){
  const r=rng(1552)
  for(const s of [-1,1]){
    const g=f.child(s*.353,0,0)
    g.box(0,.19,0,.143,.386,.259,M.stone,0x716a59)
    g.box(0,.037,0,.164,.068,.313,M.stone,0x746b58)
    g.box(0,.363,0,.158,.046,.31,M.stone,0x877b6a)
  }
  const n=34
  const point=(i,s,edge=0)=>[(i/n-.5)*1.06,
    .46+.001*sin(i*5+s)-.006*edge,s*(.17+.002*sin(i*8+s)+edge*.009)]
  for(let j=0;j<n;j++){
    const col=tint(color,r(.91,1.04))
    f.face(point(j,-1),point(j+1,-1),point(j+1,1),point(j,1),M.stone,col)
    for(const s of [-1,1]){
      const a=point(j,s,1),b=point(j+1,s,1)
      f.face(point(j,s),point(j+1,s),b,a,M.stone,tint(col,1.06))
      f.face(a,b,[b[0],.382,b[2]],[a[0],.382,a[2]],M.stone,col,[1,1,.74,.71])
    }
  }
  f.box(0,.414,0,1.056,.066,.342,M.stone,color,.93,2)
  f.barrier(0,0,1.06,.36)
}

export function pet(w,p,kind='dog',angle=.23){
  if(!p||!['pug','dog','cat'].includes(kind))throw Error('position')
  const g=w.root.child(p.x,p.y+.003,p.z,p.yaw+PI+angle)
  const home={kind,cat:kind==='cat',x:g.x,y:g.y,z:g.z,yaw:g.a,phase:(Math.abs(g.x*8.7+g.z)%5),edited:true}
  ;(w.animals??=[]).push(home)
  const d=kind==='dog'?.808:kind==='pug'?.55:.37
  g.barrier(0,.046,kind==='cat'?.252:.338,d)
  home.anchor=w.solids.at(-1)
  return home
}

// Recipes are a small, optional fast path for frequent requests. A new
// shape or behaviour can still be built in additions or any street module.
export function place(w,view,items){
  if(!Array.isArray(items)||items.length>8)throw Error('detail')
  const used=new Set()
  for(const spec of items){
    if(!spec||!kinds.includes(spec.kind))throw Error('detail')
    const {kind}=spec
    const color=/^#[0-9a-f]{6}$/i.test(spec.color)?parseInt(spec.color.slice(1),16):null
    const speed=Number.isFinite(spec.speed)?clamp(spec.speed,.15,3):1
    const count=Number.isFinite(spec.count)?clamp(Math.floor(spec.count),1,9):5
    const index=Number.isInteger(spec.spot)?spec.spot:0
    if(kind==='escalator'){
      escalator(w,view.flights?.[index],spec.direction,speed,color)
      continue
    }
    if(kind==='person'){
      const people=w.residents??=[]
      const total=spec.count??1
      for(let i=0;i<total;i++){
        const p=view.spots?.[index+i]??view.spots?.[0]??view.flights?.[0]
        if(!p)throw Error('position')
        const {x,y,z}=p
        const id=(Math.floor((x+51)*5413237)^Math.floor(z*3209231)^people.length)>>>0
        people.push({id,x,y,z,yaw:view.yaw,role:spec.role,gender:spec.gender,age:spec.age,
          direction:spec.direction,speed:clamp(speed,.4,1.65),color:color??undefined})
      }
      continue
    }
    if(kind==='lanterns'){
      lanterns(w,view.spans?.[index]??view.spans?.[0],count,color??0xc92813,speed)
      continue
    }
    const size={pug:.57,dog:.82,cat:.38,fan:.48,bench:1.06,plant:.39}[kind]
    const spots=view.spots??[]
    const p=[spots[index],...spots].find(v=>v&&v.width>=size&&
      ![...used].some(q=>Math.hypot(q.x-v.x,q.z-v.z)<(size+q.size)/2+.18))
    if(!p)throw Error('position')
    used.add({...p,size})
    const angle=Number.isFinite(spec.angle)?clamp(spec.angle,-PI,PI):0
    const f=w.root.child(p.x,p.y+.003,p.z,p.yaw+angle)
    switch(kind){
      case 'plant':indoorPlant(f,color??0x9d5641);break
      case 'fan':fan(f,color??0x547975,speed);break
      case 'bench':bench(f,color??0x877d68);break
      default:pet(w,p,kind,angle+.23)
    }
  }
}

export function updateDetails(state,t,eye){
  const {world,sky,extra}=state
  const solids=world.movingSolids=[]
  movingPets(state,world,t,eye,solids)
  if(extra&&extra!==world)movingPets(state,extra,t,eye,solids)
  function draw(part,layer){
    if((eye.x-part.x)**2+(eye.z-part.z)**2>=48**2)return
    const group=posePart(part,sky,t,world,state.clockSecond)
    layer.groups.push(group)
    const box=movingFootprint(world,part,group)
    if(box)solids.push(box)
  }
  if(world.motion)for(const part of world.motion){
    draw(part,world)
  }
  if(!extra)return
  if(extra!==world){
    extra.groups.length=extra.staticCount
    for(const part of extra.motion??[]){
      draw(part,extra)
    }
    if(extra.animals?.length)animals({...state,world:extra},t,eye)
    world.groups.push(...extra.groups)
  }
}

// Compare actual joint transforms in the new geometry at virtual timestamps.
// The samples are evaluated in the same tick. No extra model turn or wait.
export function motionProof(w,sky){
  let moving=0,faces=0,parts=0
  let lights=0,swaying=0
  for(const p of w.motion??[]){
    parts++
    faces+=p.raw.length/64
    let changed=false
    const first=matrix(p,environment(sky,.077,p.x,p.z,2))
    for(const t of [.51,1.86,3.73]){
      const frame=matrix(p,environment(sky,t,p.x,p.z,2+t))
      if(!frame.every(Number.isFinite)||!first.every(Number.isFinite))throw Error('detail')
      if(frame.slice(0,12).some((v,i)=>Math.abs(v-first[i])>.0003))changed=true
    }
    if(changed)moving++
    const dusk=matrix(p,{...environment(sky,.077,p.x,p.z),daylight:0,hour:21})
    const noon=matrix(p,{...environment(sky,.077,p.x,p.z),daylight:1,hour:12})
    if(Math.abs(dusk[12]-noon[12])>.1)lights++
    const rest=matrix(p,{...environment(sky,.31,p.x,p.z,2.31),...calm})
    const blown=matrix(p,{...environment(sky,.31,p.x,p.z,2.31),...gusty})
    if(blown.slice(0,12).some((v,i)=>Math.abs(v-rest[i])>.0003))swaying++
  }
  for(const home of w.animals??[]){
    if(!home.edited)continue
    const rig=new AnimalRig(home,2,0)
    const c={...sky.climate,hour:13,temp:25}
    const start=home.start??0
    const a=rig.move(start+.22,c,[],true).skeleton,b=rig.move(start+3.1,c,[],true).skeleton
    parts+=Object.keys(a).length
    faces+=rig.group.n/64
    for(const key of Object.keys(a)){
      const flats=pose=>[...pose.x,...pose.y,...pose.z,...pose.p,pose.amount]
      const first=flats(a[key]),second=flats(b[key])
      if(!first.every(Number.isFinite)||!second.every(Number.isFinite))throw Error('detail')
      if(first.some((v,i)=>Math.abs(v-second[i])>.000001))moving++
    }
  }
  return {parts,moving,faces,lights,swaying}
}
