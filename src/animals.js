import { AnimalRig } from './animalRig.js'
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

export function animalHomes(world,offset=.24) {
  const a=world.landings[1],b=world.landings[3]
  // This red stool and its obstacle are part of the noodle-shop's outdoor set.
  const x=a.x1-.048+.88+offset,z=a.z-1.24-.65,seat=a.y+.012+.31*1.21+.021
  const right=b.x2-.66,along=b.z-.79
  world.animals=[
    {cat:true,x,y:seat,z,yaw:2.96},
    {cat:false,x:right,y:b.y+.039,z:along,yaw:-2.967}
  ]
  const g=world.root.child(right,b.y,along)
  g.barrier(0,0,.578,1.078)
  world.detail(1,()=>bedding(g))
  // Contact under planted paws is anchored to the seat, even in deep shade.
  // This includes the hanging tail and the forward reach of the whiskers.
  const stool=world.root.child(x,seat,z)
  stool.barrier(.052,-.02,.394,.364)
  world.detail(1,()=>grid(stool,17,18,M.metal,0xb52f1c,(u,v)=>{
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

const cache=new WeakMap()
export function animals(state,t,eye) {
  const {world,sky}=state
  for(const home of world.animals??[]){
    const motion=home.edited&&home.kind==='pug'?pugMotion(home,t,sky.climate):null
    const p=motion?.root??home
    const r=(eye.x-p.x)**2+(eye.y-p.y-.28)**2+(eye.z-p.z)**2
    if(r>26**2)continue
    const lod=r<2.6**2?0:r<7.2**2?1:2
    const night=sky.dayMix<.52
    let entry=cache.get(home)
    if(!entry||entry.night!==night){
      entry={night,rigs:[]}
      cache.set(home,entry)
    }
    const rig=entry.rigs[lod]??=new AnimalRig(home,lod,night?1:0)
    world.groups.push(rig.move(t,sky.climate,world.lamps,state.gpuSkin,motion))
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
