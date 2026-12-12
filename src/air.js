import {gust,exposure} from './breeze.js'
import {rng, clamp, floor, cos, sin, TAU, abs, max, min, mix, smooth} from './math.js'
import {isOpen} from './activity.js'

const frac=v=>v-floor(v)
export const streak=0, steam=1, splash=2, mote=3

export function groundAt(world,x,z) {
  for(const p of world.patches){
    if(x<=p.x1||x>=p.x2||z<=p.z1||z>=p.z2)continue
    if(p.steps===0)return p.y
    const step=floor(p.steps*(z-p.z1)/(p.z2-p.z1))
    return p.y-p.dy*step/p.steps
  }
  return null
}

export function roofAt(world,x,z,clock){
  for(const room of world.interiors){
    if(x>=room.x1-.02&&x<=room.x2+.02&&z>=room.z1-.02&&z<=room.z2+.02)return Infinity
  }
  let y=-Infinity
  for(const a of world.shelters){
    if(x>=a.x1-.025&&x<=a.x2+.025&&z>=a.z1-.025&&z<=a.z2+.025)y=max(y,a.y)
  }
  for(const a of world.stalls){
    if(!a.canopy||!isOpen(a.trade,clock))continue
    const dx=-a.width*.24,dz=.273
    const px=a.pos[0]+dx*cos(a.angle)+dz*sin(a.angle)
    const pz=a.pos[2]+dz*cos(a.angle)-dx*sin(a.angle)
    if((x-px)**2+(z-pz)**2<(1.095*a.width**.51)**2)y=max(y,a.pos[1]-a.height+2.46)
  }
  return y
}

// A lattice of fixed world-space columns keeps rain in place during head turns.
// The cache only changes when crossing a six-metre cell or the stalls close.
function showers(state,eye) {
  const {world,sky}=state
  const ex=floor(eye.x/6),ez=floor(eye.z/6)
  const key=[ex,ez,state.stock.key,Math.floor(sky.climate.hour*2)].join(',')
  if(state.shower?.key===key)return state.shower
  const clouds=[],drips=[]
  for(let u=ex-3;u<=ex+3;u++)for(let v=ez-3;v<=ez+3;v++){
    const r=rng(218331+u*967137+v*764481)
    for(let i=0;i<162;i++){
      const x=(u+r())*6,z=(v+r())*6
      const offset=r(),speed=r(6.5,9.7),brightness=r(.52,1),phase=r(),width=r(.003,.009)
      const floorY=groundAt(world,x,z)
      if(floorY===null)continue
      const shelter=roofAt(world,x,z,sky.climate.hour)
      if(shelter===Infinity)continue
      const ground=floorY+.011
      const lee=exposure(world,x,z,sky.climate)
      clouds.push({x,z,ground,y:max(ground,shelter),speed,offset,brightness,phase,width,lee})
    }
  }
  const r=rng(33492)
  for(const roof of world.shelters){
    const [a,b]=roof.edge,n=5+floor(r(2,6))
    for(let k=0;k<n;k++){
      const t=r(),x=mix(a[0],b[0],t),z=mix(a[2],b[2],t)
      const floorY=groundAt(world,x,z)
      if(floorY===null||a[1]-floorY>3.8||a[1]-floorY<1)continue
      drips.push({x,z,y:a[1],fall:a[1]-floorY-.027,freq:r(.53,1.68),offset:r()})
    }
  }
  return state.shower={key,clouds,drips}
}

export function airborne(state,t,eye,emit) {
  const {sky,stock}=state
  const c=sky.climate
  const {rain,wetness,direction:[dx,dz]}=c
  const dist=(x,z)=>(x-eye.x)**2+(z-eye.z)**2
  for(let i=0;i<stock.steam.length;i++){
    const {pos:[x,y,z],radius:R,weight}=stock.steam[i]
    if(dist(x,z)>215)continue
    const phase=i*5.812
    const roof=roofAt(state.world,x,z,c.hour)
    const wind=gust(c,t,x,z)*exposure(state.world,x,z,c,roof>y)*(roof===Infinity?.26:1)
    for(let j=0;j<18;j++){
      const seed=j*2.417+phase
      const u=frac(j/18+t*(.509+.055*cos(seed)))
      const bend=u*u*wind
      const cx=x+sin(seed+u*2.59)*R*.65+.31*bend*dx+.061*u*sin(t*1.69+phase+u*4)
      const cz=z+cos(seed+u*1.71)*R*.6+.31*bend*dz+.034*u*sin(u*6+t*1.3)
      const cy=y+u*(.55+R*2.4)
      const size=(.086+R*.89)*(.83+1.85*u)
      const fade=(1-u)**1.9*smooth(0,.11,u)
      emit(steam,cx,cy,cz,size,size*1.26,.32*weight*fade,seed)
    }
  }
  if(rain>.008||wetness>.74){
    const {clouds,drips}=showers(state,eye)
    if(rain>.008)for(const p of clouds){
      if(p.phase>min(1,.13+rain*1.44))continue
      const d=dist(p.x,p.z)
      if(d>249||d<.1296)continue
      const fade=(1-smooth(98,249,d))*smooth(.13,2,d)
      const v=frac(p.offset+p.speed*t/9.2)
      const fall=(1-v)*9.2
      const bend=gust(c,t,p.x,p.z)*.074*mix(p.lee,1,smooth(.2,7,fall))
      const x=p.x-fall*bend*dx,y=p.y+fall,z=p.z-fall*bend*dz
      const width=max(p.width,.0019*Math.sqrt(d))
      const alpha=p.brightness*fade*(.36+rain*.35)
      if(fall>.084)emit(streak,x,y,z,width,min(fall,.023*p.speed),alpha,bend*dx,bend*dz)
      if(p.y===p.ground&&d<92&&v<.23){
        const age=v/.23
        const s=.029+.166*age
        emit(splash,p.x,p.ground,p.z,s,s,alpha*(1-age)*.68,age)
      }
    }
    for(const p of drips){
      if(dist(p.x,p.z)>96)continue
      const v=frac(p.offset+t*p.freq*(.6+rain))
      if(v>.81)continue
      const fall=p.fall*(v/.81)**2
      const drift=fall*fall*.012*gust(c,t,p.x,p.z)
      emit(streak,p.x+dx*drift,p.y-fall,p.z+dz*drift,.008,.027+.044*fall,.62,drift*dx,drift*dz)
    }
  }
  if(sky.dayMix>.25&&rain<.05){
    const x0=floor(eye.x/4),z0=floor(eye.z/4)
    for(let i=x0-2;i<=x0+2;i++)for(let j=z0-2;j<=z0+2;j++){
      for(let k=0;k<17;k++){
        let seed=i*81.37+j*7.48+k*163.23
        const breeze=.31*c.wind*sin(seed+t*.36)
        const x=(i+frac(sin(seed)*917.14))*4+.28*sin(seed+t*.47)+dx*breeze
        const z=(j+frac(cos(seed)*486.37))*4+.194*sin(seed+t*.826)+dz*breeze
        const d=dist(x,z)
        if(d>46||d<.19)continue
        const v=frac(seed*.158+t*.064)
        const y=3.61-4.38*v-min(41,.214*z)+.17*cos(seed+t*.83)
        const size=.011+.006*cos(seed)
        const alpha=(.24+.36*sky.flux)*smooth(.19,1.3,d)*(1-smooth(16,46,d))*sin(v*Math.PI)**2
        emit(mote,x,y,z,size,size,alpha,seed)
      }
    }
  }
}
