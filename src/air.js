import { wetPoint } from './runoff.js'
import { vapour } from './warmth.js'
import { region, surfaceHeight, near, inside, blocked } from './terrain.js'
import {gust,exposure} from './breeze.js'
import {rng, floor, cos, sin, TAU, max, min, mix, smooth} from './math.js'
import {isOpen,stallKind} from './circuits.js'
import {lampGlint,nearestLamp,outlets,runoffDrops,spray,shutter} from './rainDrops.js'
export {splash,bead} from './rainDrops.js'

const frac=v=>v-floor(v)
export const streak=0, steam=1

export function groundAt(world,x,z) {
  const p=region(world,x,z)
  return p?surfaceHeight(p,x,z,true):null
}

function umbrellas(world,clock){
  const list=[]
  for(const a of world.stalls){
    if(!a.canopy||!isOpen(stallKind(a),clock))continue
    const dx=-a.width*.24,dz=.273
    list.push({x:a.pos[0]+dx*cos(a.angle)+dz*sin(a.angle),
      z:a.pos[2]+dz*cos(a.angle)-dx*sin(a.angle),
      y:a.pos[1]-a.height+2.46,r2:(1.095*a.width**.51)**2})
  }
  return list
}

export function roofAt(world,x,z,clock,covers=umbrellas(world,clock)){
  for(const room of world.interiors){
    if(inside(room,x,z,.02))return Infinity
  }
  let y=-Infinity
  for(const a of near(world.shelters,x,z,.025)){
    if(inside(a,x,z,.025))y=max(y,a.y)
  }
  for(const a of covers){
    if((x-a.x)**2+(z-a.z)**2<a.r2)y=max(y,a.y)
  }
  return y
}

// Marshall-Palmer drops: the rate in mm/h sets the slope of the exponential
// size spectrum. Only drops that draw a visible streak are simulated, down
// to finer sizes in a drizzle. Terminal speed follows Atlas et al. (1973).
const rate=rain=>25*rain**2.2
export function dropSize(q,rain){
  const slope=4.1*max(.3,rate(rain))**-.21,least=.45+.55*smooth(.15,.6,rain)
  return least-Math.log(1-.97*q)/slope
}
export const terminal=mm=>9.65-10.3*Math.exp(-.6*mm)

// A lattice of fixed world-space columns keeps rain in place during head turns.
// The cache only changes when crossing a six-metre cell or the stalls close.
function showers(state,eye) {
  const {world,sky}=state
  const ex=floor(eye.x/6),ez=floor(eye.z/6)
  const tag=state.stock.key+','+floor(sky.climate.hour*2)
  const key=[ex,ez,tag].join(',')
  const previous=state.shower
  if(previous?.key===key)return previous
  const clouds=[],cells=new Map(),covers=umbrellas(world,sky.climate.hour)
  for(let u=ex-3;u<=ex+3;u++)for(let v=ez-3;v<=ez+3;v++){
    // Spend the extra samples within six metres, where individual drops
    // resolve on the stone. Beyond that the slope shader carries the detail.
    const close=Math.abs(u-ex)<=1&&Math.abs(v-ez)<=1
    const id=u+65536*v
    let cell=previous?.tag===tag&&previous.cells.get(id)
    if(close&&cell&&!cell.close)cell=null
    if(!cell){
      cell=[]
      cell.close=close
      const lamps=(world.lamps??[]).filter(l=>(l.p[0]-u*6-3)**2+(l.p[2]-v*6-3)**2<(l.r+5)**2)
      const r=rng(218331+u*967137+v*764481)
      for(let i=0;i<(close?1444:244);i++){
        const x=(u+r())*6,z=(v+r())*6
        const offset=r(),q=r(),phase=r(),local=i>=244
        const floorY=groundAt(world,x,z)
        if(floorY===null)continue
        const shelter=roofAt(world,x,z,sky.climate.hour,covers)
        if(shelter===Infinity)continue
        const {y:impact,bowl}=wetPoint(state.contact,x,z,floorY)
        const ground=impact+.0024
        const lee=exposure(world,x,z,sky.climate)
        const lamp=nearestLamp(lamps,x,ground+1.7,z)
        // Near columns start lower. Their drops spend more of each cycle in
        // the band that a walker actually sees.
        const mm=dropSize(q,sky.climate.rain),speed=terminal(mm),top=local?6.4:9.2
        cell.push({x,z,ground,bowl,y:max(ground,shelter),speed,offset,brightness:.43+.57*q,phase,
          width:mm*.001,top,lee,lamp,local,odd:null,even:null})
      }
    }
    cells.set(id,cell)
    for(const p of cell)if(close||!p.local)clouds.push(p)
  }
  const drips=outlets(state,ex*6+3,ez*6+3)
  return state.shower={key,tag,clouds,drips,cells,covers}
}

// The dense foreground layer scatters landing points on every arrival.
// Keep the two most recent destinations while the previous splash dies away.
function landing(state,p,cycle,covers){
  if(!p.local||p.y!==p.ground)return p
  const hit=cycle&1?(p.odd??={}):(p.even??={})
  if(hit.cycle===cycle)return hit
  const phase=p.offset*87+cycle*2.4
  let x=p.x+.129*sin(phase*3.13),z=p.z+.129*cos(phase*2.38)
  let height=groundAt(state.world,x,z)
  if(height===null||roofAt(state.world,x,z,state.sky.climate.hour,covers)>height){
    x=p.x;z=p.z;height=groundAt(state.world,x,z)
  }
  const point=wetPoint(state.contact,x,z,height)
  hit.x=x;hit.z=z;hit.y=hit.ground=point.y+.0024
  hit.bowl=point.bowl;hit.lamp=p.lamp;hit.cycle=cycle
  return hit
}

export function airborne(state,t,eye,emit,pixel=.0017) {
  const {sky,stock}=state
  const c=sky.climate
  const {rain,wetness,direction:[dx,dz]}=c
  const dist=(x,z)=>(x-eye.x)**2+(z-eye.z)**2
  for(let i=0;i<stock.steam.length;i++){
    const {pos:[x,y,z],radius:R,weight}=stock.steam[i]
    if(dist(x,z)>215)continue
    const {rate,rise,density,bowl}=vapour(stock.steam[i],c,state.clockSecond)
    const phase=x*1.87+z*3.17
    const roof=roofAt(state.world,x,z,c.hour)
    const wind=gust(c,t,x,z)*exposure(state.world,x,z,c,roof>y)*(roof===Infinity?.24:.78)
    // Curled threads share a slowly moving core. The outer edge of each
    // thread disperses above the rim and drifts away from the hot surface.
    const count=bowl?14:20
    for(let j=0;j<count;j++){
      const seed=j*2.417+phase
      const u=frac(j/count+t*rate*(1+.074*cos(seed)))
      const bend=u*u*wind*(bowl?.102:.21),eddy=t*.624+phase+u*4.34
      const cx=x+sin(seed+u*2.59)*R*.60+bend*dx+.038*u*sin(eddy)
      const cz=z+cos(seed+u*1.71)*R*.56+bend*dz+.026*u*cos(eddy*.83)
      const cy=y+u*rise*(1.15-.15*u)
      const size=(bowl?.049+R*.61:.063+R*.77)*(.59+1.49*u)
      const fade=(1-u)**1.68*smooth(0,.14,u)
      emit(steam,cx,cy,cz,size,size*1.31,.292*density*fade,seed)
    }
  }
  if(rain>.008||wetness>.74){
    const {clouds,drips,covers}=showers(state,eye)
    if(rain>.008)for(const p of clouds){
      if(p.phase>(p.local?rain*1.1:.13+rain*1.44))continue
      const d=dist(p.x,p.z)
      if(d>(p.local?36:249)||d<.1296)continue
      const fade=(p.local?1-smooth(16,36,d):1-smooth(98,249,d))*smooth(.13,1.4,d)
      const clock=p.offset+p.speed*t/p.top
      const cycle=floor(clock),age=(clock-cycle)*p.top/p.speed
      const fall=p.top-age*p.speed
      const seed=cycle*2.39996+p.offset*TAU
      const bend=gust(c,t,p.x,p.z)*.074*mix(p.lee,1,smooth(.2,7,fall))
      // Motion blur spreads each drop along the path it covers while the eye
      // integrates. A drop narrower than a pixel only covers part of it.
      const length=p.speed*shutter+p.width
      const width=max(p.width,1.15*pixel*Math.sqrt(d))
      const alpha=30*fade*(p.width/length)*min(1,p.width/width)**.7
      // Expose a short segment behind the moving head. Its lower endpoint
      // reaches the tread exactly at the beginning of the ballistic spray.
      const mid=fall+length*.5
      const dest=landing(state,p,cycle+1,covers)
      const x=dest.x-mid*bend*dx,z=dest.z-mid*bend*dz,y=dest.y+mid
      if(fall>=3.2||roofAt(state.world,x,z,c.hour,covers)<=y)
        emit(streak,x,y,z,width,length,alpha,bend*dx,bend*dz,0,lampGlint(p.lamp,x,y,z))
      if(p.y===p.ground&&d<65&&age<.245){
        const energy=p.brightness*(.86+.14*cos(seed))
        const hit=landing(state,p,cycle,covers)
        if(energy>.55-.17*hit.bowl&&!(state.world.solids&&blocked(state.world,hit.x,hit.z,.004)))
          spray(state,hit,age,seed,d,energy,emit)
      }
    }
    for(const p of drips){
      const d=dist(p.x,p.z)
      if(d<106)runoffDrops(state,p,t,d,emit)
    }
  }
}
