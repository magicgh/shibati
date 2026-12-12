import {DataUtils} from 'three'
import {blocked,inside,region,surfaceHeight} from './terrain.js'
import {wetPoint} from './runoff.js'
import {gust} from './breeze.js'
import {M,stride,rng,abs,max,min,sin,cos,floor,clamp,smooth,sqrt} from './math.js'

export const splash=2,bead=4
const seams=new WeakMap()

// Keep the light reference, not a baked intensity. runLights() changes it
// whenever a shop opens, closes or switches from daylight to electric light.
export function nearestLamp(lamps,x,y,z){
  let best=0,light
  for(const lamp of lamps){
    const [a,b,c]=lamp.p
    const d=(a-x)**2+(b-y)**2+(c-z)**2
    if(d>=lamp.r*lamp.r)continue
    const score=(lamp.rated??lamp.strength)/(1+d)
    if(score>best){best=score;light=lamp}
  }
  return light
}

export function lampGlint(lamp,x,y,z){
  if(!lamp?.strength)return 0
  const [a,b,c]=lamp.p
  const d=(a-x)**2+(b-y)**2+(c-z)**2
  const falloff=max(0,1-d/(lamp.r*lamp.r))
  const strength=min(1,lamp.strength*falloff*falloff/(.83+.29*d))
  return lamp.warm>.55?strength:-strength
}

// Use actual vertices on the hanging hems in awning.js and marketCanopy.js.
// The static district is packed by the lighting worker. Stall cloth is rebuilt
// when the market opens, so its geometry still has the original vertex layout.
function hems(g){
  if(seams.has(g))return seams.get(g)
  const v=g.packed?.xyzuv??g.buffer,step=g.packed?6:stride,uv=g.packed?4:7
  const list=[]
  for(let i=0;i<v.length;i+=step*4){
    const kind=floor(v[i+uv+1])
    if(kind!==M.laundry&&kind!==M.cloth)continue
    const cloth=kind===M.cloth,t=v[i+uv]
    if(cloth?abs(t-.014)>.0001||abs(v[i+3*step+uv]-.174)>.0001:
      abs(t-.791)>.0001&&abs(t-.86)>.0001)continue
    const open=g.packed?DataUtils.fromHalfFloat(g.packed.light[i/step*4+1]):v[i+13]
    const flex=cloth?0:(1-t)*.11*clamp(open*.84+.29,.26,1)
    list.push({x:v[i],y:v[i+1],z:v[i+2],flex,cloth})
  }
  seams.set(g,list)
  return list
}

function clear(world,x,z,r){
  return !(world.solids&&blocked(world,x,z,r))&&!world.interiors.some(a=>inside(a,x,z,.022))
}

export function outlets(state,cx,cz){
  const {world,stock}=state
  const tips=[],points=[]
  function scan(g,market){
    if(g.lod!==0||(g.x-cx)**2+(g.z-cz)**2>(17+(g.radius??8))**2)return
    for(const p of hems(g)){
      if(p.cloth!==market||(p.x-cx)**2+(p.z-cz)**2>16**2)continue
      if(!market&&!world.shelters.some(a=>a.edge&&inside(a,p.x,p.z,.13)&&abs(a.edge[0][1]-p.y)<.17))continue
      tips.push(p)
    }
  }
  const n=world.staticCount??world.groups?.length??0
  for(let i=0;i<n;i++)scan(world.groups[i],false)
  for(const g of stock.groups??[])scan(g,true)
  // Low corners collect the runoff first. Retain separated points so that
  // individual streams follow the scallops instead of forming a curtain.
  tips.sort((a,b)=>a.y-b.y)
  for(const p of tips){
    const {x,y,z}=p
    if(points.some(q=>(x-q.x)**2+(z-q.z)**2<q.space))continue
    const patch=region(world,x,z)
    if(!patch||!clear(world,x,z,.055))continue
    const ground=surfaceHeight(patch,x,z,true)
    if(y-ground<1||y-ground>3.9)continue
    const r=rng(floor(x*57821+z*76391+y*4553))
    const lamp=nearestLamp(world.lamps??[],x,y-.8,z)
    points.push({...p,ground,lamp,space:r(.39,.87)**2,offset:r(),freq:r(.71,2.3),size:r(.0067,.0101)})
  }
  return points
}

// Sheet runoff scatters farther than an ordinary raindrop. A deeper film
// makes a small crown, then a delayed central jet as the cavity closes.
// The water shader handles the travelling ripples independently.
export function spray(state,p,age,seed,d,energy,emit,drip=false){
  const c=state.sky.climate,world=state.world
  const pool=clamp((c.pools+.11*c.rain)*p.bowl)
  const force=energy*(drip?1.08:.87)
  const jet=pool>.41&&d<24
  const count=d>24?1:1+floor(force*(.88+pool*3.6))+(drip?2:0)
  const fade=(1-smooth(23,65,d))*smooth(.05,.73,d)
  const surface=p.ground+.014*pool
  const glint=lampGlint(p.lamp,p.x,surface,p.z)
  for(let i=jet?-1:0;i<count;i++){
    const pulse=sin(seed*5.73+i*3.61)
    const dt=age-(i<0?.026:.004*(1+pulse))
    const vy=i<0?.68+.31*force:.26+force*(.37+.16*pulse+.09*pool)
    const h=dt*(vy-4.905*dt)
    if(h<.0015)continue
    const angle=seed+i*2.4+.42*pulse
    const side=i<0?.047:.12+force*(.22+.137*cos(angle*4.7))
    const vx=cos(angle)*side,vz=sin(angle)*side
    const x=p.x+vx*dt,y=surface+h,z=p.z+vz*dt
    const patch=region(world,x,z)
    if(!patch||!clear(world,x,z,.004))continue
    const level=surfaceHeight(patch,x,z,true)
    if(level>y+.035||abs(level-p.ground)>.085)continue
    const hit=wetPoint(state.contact,x,z,level)
    if(y<hit.y+.0015)continue
    const size=i<0?.0073:.0043+.00155*pulse+.0012*force
    const w=max(size,sqrt(d)*.0017),speed=vy-9.81*dt
    const a=(.33+.29*force)*fade*min(1,size/w)*smooth(0,.013,h)
    emit(splash,x,y,z,w,w*1.13+.008*abs(speed),a,vx,vz,speed,glint)
  }
}

// The wind moves the cloth until the instant of separation. Keep its release
// position fixed thereafter, even as the next gust moves the edge away.
export function runoffDrops(state,p,t,d,emit){
  const c=state.sky.climate
  const load=c.rain>.008?.24+.76*c.rain:c.pools*.35*(1-smooth(0,.72,c.dryHours??0))
  if(load<.01)return
  // Change the number of releases, never the age of drops in flight.
  const rate=p.freq*1.56
  const current=floor(t*rate+p.offset)
  const [dx,dz]=c.direction
  const distance=1-smooth(42,106,d)
  for(let k=current-4;k<=current+1;k++){
    const seed=k*2.473+p.offset*21.39
    const onset=(k+.13*sin(seed)-p.offset)/rate,dt=t-onset
    if(dt<-.132||dt>1.14)continue
    const hash=sin(seed*143.157)*4719.27
    const threshold=.015+.97*(hash-floor(hash))
    const fade=distance*smooth(threshold-.015,threshold+.015,load)
    if(fade<.001)continue
    const start=min(t,onset),wind=gust(c,start,p.x,p.z)
    const wave=start*1.43+p.x*.82+p.z*.54,q=p.flex*wind
    const x=p.x+(sin(wave+p.x*3.4-p.z*2.8)*.61+dx*.53)*q
    const y=p.y+sin(wave)*.15*q
    const z=p.z+(sin(wave*1.27)*.74+dz*.53)*q
    const size=p.size*(1+.18*sin(seed*7.83))
    if(dt<0){
      const w=size*smooth(-.132,0,dt)
      emit(bead,x,y-.33*w,z,w,1.49*w,fade*.69,0,0,0,lampGlint(p.lamp,x,y,z))
      continue
    }
    const bend=wind*(.012+.004*cos(seed*4))
    const sx=dx*bend,sz=dz*bend
    const tx=x+sx*(y-p.ground),tz=z+sz*(y-p.ground)
    const patch=region(state.world,tx,tz)
    if(!patch||!clear(state.world,tx,tz,.012))continue
    const nominal=surfaceHeight(patch,tx,tz,true)
    const hit=wetPoint(state.contact,tx,tz,nominal)
    const travel=y-hit.y-.0024
    if(travel<.9||travel>4.2)continue
    const fall=4.905*dt*dt
    if(fall<travel){
      const h=min(2*(travel-fall),size*1.4+.097*dt)
      const glint=lampGlint(p.lamp,x,y-fall,z)
      emit(bead,x+sx*fall,y-fall,z+sz*fall,size,h,.71*fade,sx,sz,0,glint)
      // A thinner satellite separates from the neck behind large drops.
      if(size>.009&&dt>.06)emit(bead,x+sx*fall,y-fall+dt*.149,z+sz*fall,
        size*.56,h*.59,.38*fade,sx,sz,0,glint)
    }else if(d<65){
      spray(state,{x:x+sx*travel,z:z+sz*travel,ground:y-travel,bowl:hit.bowl,lamp:p.lamp},
        dt-sqrt(travel/4.905),seed,d,.98,emit,true)
    }
  }
}
