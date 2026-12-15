import { AnimalRig } from './animalRig.js'
import { bake, jumped } from './animalBake.js'
import { pugMotion } from './pugMotion.js'
import { abs, clamp, cos, mix, M, rng, sin, smooth, TAU } from './math.js'
import { bell, grid, spot, tone } from './animalMesh.js'

// A folded woven feed sack by the shuttered doorway, beneath the existing
// awning. Its collision footprint includes the dog's paws and the water bowl.
function bedding(g) {
  const r=rng(63594),fabric=0xaba187
  const dx=.273,dz=.528
  const contour=(u,v)=>{
    const x=(u*2-1)*dx,z=(v*2-1)*dz
    const f=.0022*cos(x*69+z*4)+.003*sin(z*66+x*10)*cos(x*28)+.002*sin(z*134-x*38)
    const depress=.014*spot(x,z,.184,.299)
    const edge=smooth(.71,1,Math.max(abs(x)/dx,abs(z)/dz))
    return [x*(1-.051*edge**2+.012*sin(z*25)),.05+f-depress-.019*edge,z*(1-.034*edge**2+.007*cos(x*54))]
  }
  const paint=(x,z)=>{
    const ink=bell(abs(z)-.446,.011)+bell(abs(z)-.416,.004)+bell(abs(z)-.393,.007)
    const color=tone(fabric,0x445666,ink)
    return tone(color,0x6d543b,.13+.084*sin(x*14)*cos(z*21)+r(0,.086))
  }
  grid(g,24,68,M.cloth,fabric,(u,v)=>{
    const p=contour(u,v),x=p[0],z=p[2]
    const belly=spot(x,z+.055,.167,.248)
    const paws=spot(abs(x+.09)-.073,z+.374,.05,.111)
    const occlusion=1-.718*belly-.47*paws
    return [...p,occlusion,paint(x,z),null,u*1.28,v*1.85]
  },false,[0,1,0])
  for(const side of [0,1,2,3]){
    const pos=t=>side<2?contour(t,side):contour(side-2,t)
    grid(g,32,3,M.cloth,fabric,(u,v)=>{
      const p=pos(u)
      return [p[0],mix(.005,p[1],v),p[2],.44+.51*v,paint(p[0],p[2])]
    })
    let p=pos(0)
    for(let i=1;i<=36;i++){
      const q=pos(i/36)
      g.bar(p,q,.0024,M.cloth,0x75624d,3)
      if(i%3===1)g.bar(q,[q[0]+r(-.01,.014),q[1]+.007,q[2]+r(-.016,.016)],.0013,M.cloth,0xc6b594,3,.0004)
      p=q
    }
  }
  const bowl=g.child(.147,.046,-.249)
  // Old chipped enamel, a rolled dark blue rim and a low water surface.
  bowl.bar([0,0,0],[0,.065,0],.067,M.tile,0xc9ceb7,24,.106,true)
  bowl.bar([0,.066,0],[0,.070,0],.109,M.metal,0x30455c,24,.108)
  bowl.bar([0,.067,0],[0,.068,0],.099,M.glass,0x716d59,24,.098,1)
  for(let k=0;k<6;k++){
    const a=r(0,TAU),d=r(.024,.061),u=.068+d*.6
    const p=[u*sin(a),d,u*cos(a)]
    bowl.bar(p,[p[0]*1.025,d+.004,p[2]*1.025],r(.002,.007),M.metal,0x6e5133,4,.003,true)
  }
}

export function animalHomes(world) {
  const b=world.landings[3],right=b.x2-.66,along=b.z-.79
  world.animals=[{cat:false,x:right,y:b.y+.039,z:along,yaw:-2.967}]
  const g=world.root.child(right,b.y,along)
  g.barrier(0,0,.578,1.078)
  world.detail(1,()=>bedding(g))
  // Only add the stool's contact patch and obstacle if that seat exists.
  if(!world.catPerch)return
  const {pos:[x,y,z],yaw,seat}=world.catPerch
  world.animals.unshift({cat:true,x,y,z,yaw})
  const perch=world.root.child(x,y,z,seat?0:yaw-Math.PI)
  // Wide enough for the curled sleeper and its tail as it settles.
  if(seat)perch.barrier(.051,-.01,.49,.38)
  world.detail(1,()=>grid(perch,17,18,seat?M.metal:M.stone,seat?0xb52f1c:0x837867,(u,v)=>{
    const px=(u-.5)*.296,pz=(v-.5)*.308
    const haunch=spot(px,pz-.035,.121,.113)
    const toe=spot(abs(px)-.034,pz+.091,.029,.035)
    return [px,.00036,pz,clamp(1-.93*haunch-.69*toe,.18,1)]
  },false,[0,1,0]))
}

// Two shadow centres let all four paws cast contact shadows. If there is
// only one free slot, use the two lowest paws and a single broader centre.
function contacts(state,motion) {
  const {x,y,z,yaw}=motion.root
  const c=cos(yaw),s=sin(yaw)
  const one=state.feet.length===19
  const pads=one?[...motion.paws].sort((a,b)=>a.y-b.y).slice(0,2):motion.paws
  const size=one?.324:.263
  if(one)state.feet.push([x,y+.043,z,size])
  else for(const sign of [-1,1])state.feet.push([x+.048*sign*c,y+.046,z-.048*sign*s,size])
  for(const paw of pads){
    const toe=9*cos(paw.pitch)
    const dx=(paw.x+toe*sin(paw.yaw))*.001,dz=(paw.z+toe*cos(paw.yaw))*.001
    state.soles.push([x+dx*c+dz*s,y+(paw.y+9*sin(paw.pitch))*.001,z+dz*c-dx*s,size])
  }
}

// A finest rig takes up to 150 ms to build on a desktop and several times
// that on a phone. A worker bakes each level a few metres before the animal
// needs it, and the other pupils at dusk. Meanwhile the animal keeps a level
// it already has. A first sighting, a jump or a missing worker builds here.
const cache=new WeakMap(),cuts=[2.6,7.2,26],ahead=[1.5,2.6,4]
function ask(home,entry,lod){
  if(entry.busy[lod])return true
  const {kind,cat,edited,x,y,z,yaw}=home
  return entry.busy[lod]=bake({home:{kind,cat,edited,x,y,z,yaw},lod,night:+entry.night},rig=>{
    entry.busy[lod]=false
    if(rig&&!entry.rigs[lod])entry.rigs[lod]=Object.assign(Object.create(AnimalRig.prototype),rig,{home})
  })
}
const near=(rigs,lod)=>rigs?.[lod]??rigs?.[lod-1]??rigs?.[lod+1]??rigs?.[lod-2]??rigs?.[lod+2]
function level(home,entry,lod,jump){
  const {rigs}=entry
  if(rigs[lod]){
    entry.last=null
    return rigs[lod]
  }
  const stand=near(rigs,lod)??near(entry.last,lod)
  if(stand&&!jump&&ask(home,entry,lod))return stand
  return rigs[lod]=new AnimalRig(home,lod,+entry.night)
}

export function animals(state,t,eye) {
  const {world,sky}=state
  // Settling and waking run on the clock's seconds, not on whole minutes.
  const c=sky.climate,clock={...c,hour:(c.hour+(state.clockSecond||0)/3600)%24}
  const night=sky.dayMix<.52,jump=jumped(t,eye)
  for(const home of world.animals??[]){
    const motion=home.edited&&home.kind==='pug'?pugMotion(home,t,clock):null
    const p=motion?.root??home
    const d=Math.hypot(eye.x-p.x,eye.y-p.y-.28,eye.z-p.z)
    if(d>cuts[2]+ahead[2])continue
    let entry=cache.get(home)
    if(entry?.night!==night){
      entry={night,rigs:[],busy:[],last:entry?.rigs}
      cache.set(home,entry)
    }
    const lod=d>cuts[2]?-1:d<cuts[0]?0:d<cuts[1]?1:2,next=lod<0?2:lod-1
    if(next>=0&&!entry.rigs[next]&&d<cuts[next]+ahead[next])ask(home,entry,next)
    if(lod<0)continue
    const rig=level(home,entry,lod,jump)
    world.groups.push(rig.move(t,clock,world.lamps,state.gpuSkin,motion))
    if(home.edited&&state.feet&&state.soles&&state.feet.length<20){
      if(motion){ contacts(state,motion); continue }
      const {x,y,z,yaw}=home,dx=sin(yaw),dz=cos(yaw)
      const q=home.cat?.27:.49
      state.feet.push([x,y,z,q])
      for(const s of [-1,1]){
        const d=home.cat?.076:.218
        state.soles.push([x+s*d*dx,y,z+s*d*dz,q])
      }
    }
  }
}
