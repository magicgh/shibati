import { PI, TAU, abs, clamp, cos, sin, hypot, max, mix, smooth, rng } from '../math.js'
import { region, surfaceHeight, blocked } from '../terrain.js'

const span=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
const wrap=a=>a-TAU*Math.round(a/TAU)

// Tree sparrows feed on crumbs at the foot of the shop fronts, where fewer
// people tread. Without walkable paving nothing is placed.
function paving(world,x,z){
  const a=region(world,x,z)
  if(!a||blocked(world,x,z,.06))return null
  return surfaceHeight(a,x,z,true)
}
export function forage(world){
  const sites=[]
  if(!world.patches?.length)return sites
  for(const i of [1,3,4,5,6,8,9,12,13,14,15,17]){
    const a=world.landings[i]
    if(!(a?.x2>a?.x1))continue
    const r=rng(5101+977*i)
    for(let k=0;k<16;k++){
      const side=r()<.5?-1:1,inset=r(.5,.9)
      const x=side<0?a.x1+inset:a.x2-inset,z=r(a.z1+.9,a.z2-.9)
      if(paving(world,x,z)==null||blocked(world,x,z,.5))continue
      if(world.animals?.some(h=>hypot(h.x-x,h.z-z)<2.6))continue
      sites.push({x,z,side,count:3+Math.floor(r(0,2.99))})
      break
    }
  }
  return sites
}

export function hatch(sites){
  return sites.map((site,f)=>({site,last:-1e9,birds:Array.from({length:site.count},(_,j)=>{
    const id=8*f+j,r=rng(Math.imul(id+1,0x9e3779b1)^77003)
    return {id,site,look:(f+j)%4,r,keen:r(),shy:r(),phase:r(0,40),mode:'away',until:0}
  })}))
}

// Sparrows are most numerous at the morning and late afternoon feeds. They
// go up to the eaves at dusk and in steady rain.
function wanted(b,c,dayMix){
  const busy=.5+.5*max(bell(c.hour,7.6,1.8),bell(c.hour,16.4,1.7))
  return dayMix>.3+.2*b.shy&&c.rain<.26+.16*b.shy&&b.keen<busy
}

function settle(b,world,t){
  const r=b.r,{site}=b
  for(let k=0;k<12;k++){
    const a=r(0,TAU),d=r(0,.55),x=site.x+d*sin(a),z=site.z+d*cos(a)
    const y=paving(world,x,z)
    if(y==null)continue
    b.p=[x,y,z];b.yaw=r(-PI,PI);b.mode='ground';b.hop=null;b.next=t+r(.1,1.6);b.landed=t-1
    return true
  }
  return false
}

function threatAt(p,threats){
  for(const q of threats){
    if(abs(q[1]-p[1])<1.6&&hypot(q[0]-p[0],q[2]-p[2])<q[3])return q
  }
  return null
}

function launch(b,t,to,kind){
  const d=hypot(to[0]-b.p[0],to[2]-b.p[2]),heading=Math.atan2(to[0]-b.p[0],to[2]-b.p[2])
  b.mode='air'
  b.flight={t0:t+.05+.05*b.shy,dur:.42+.2*d+(kind?.3:0),from:b.p,to,kind,yaw:b.yaw+wrap(heading-b.yaw)}
}
// The eaves on the shop side of the landing, where the flock roosts.
function eave(b,p,lean=0){
  const r=b.r,s=b.site.side
  return [p[0]+s*r(1,1.5),p[1]+r(3.1,3.6),p[2]+lean+r(-1.2,1.2)]
}

// Flee from the threat to clear paving nearby, or up to the eaves when the
// landing is crowded.
function flush(b,t,world,threat,threats){
  const r=b.r,away=Math.atan2(b.p[0]-threat[0],b.p[2]-threat[2])
  for(let k=0;k<8;k++){
    const a=away+r(-.8,.8),d=r(1.3,2.8)
    const x=b.p[0]+d*sin(a),z=b.p[2]+d*cos(a),y=paving(world,x,z)
    if(y==null||abs(y-b.p[1])>.5)continue
    if(hypot(x-b.site.x,z-b.site.z)>3.2)continue
    if(threats.some(q=>hypot(q[0]-x,q[2]-z)<q[3]+1))continue
    return launch(b,t,[x,y,z],null)
  }
  launch(b,t,eave(b,b.p,1.5*cos(away)),'leave')
}

// Sparrows hop with both feet together and never walk. Short runs of hops
// alternate with longer pauses for pecking and looking round.
function hop(b,world){
  const r=b.r,{site}=b,t0=b.next
  let yaw=b.yaw+r(-.95,.95)
  const dx=site.x-b.p[0],dz=site.z-b.p[2]
  if(hypot(dx,dz)>.8){
    const home=Math.atan2(dx,dz)
    yaw=b.yaw+wrap(home+.35*wrap(yaw-home)-b.yaw)
  }
  const length=r(.03,.095),x=b.p[0]+length*sin(yaw),z=b.p[2]+length*cos(yaw)
  const y=paving(world,x,z)
  const ok=y!=null&&abs(y-b.p[1])<.19
  const dur=ok?.1+.35*length+.12*abs(y-b.p[1]):.14
  b.hop={t0,dur,from:b.p,to:ok?[x,y,z]:b.p,yaw0:b.yaw,yaw1:ok?yaw:b.yaw+r(.9,1.6)*(r()<.5?-1:1)}
  b.next=t0+dur+(r()<.58?r(.06,.24):r(.6,3.2))
}

export function step(flock,t,world,threats,c,dayMix){
  const {birds}=flock
  if(t<flock.last||t-flock.last>4){
    for(const b of birds){
      if(!wanted(b,c,dayMix)||!settle(b,world,t)){b.mode='away';b.until=t+b.r(2,30)}
    }
  }
  flock.last=t
  let alarm=null
  for(const b of birds){
    if(b.mode==='away'){
      if(t<b.until||!wanted(b,c,dayMix))continue
      // Drop in from the eaves to a free spot near the flock.
      if(!settle(b,world,t)||threatAt(b.p,threats)){b.mode='away';b.until=t+b.r(4,12);continue}
      const to=b.p
      b.p=eave(b,to)
      launch(b,t-.1,to,'arrive')
      continue
    }
    if(b.mode==='air'){
      const f=b.flight
      if(t<f.t0+f.dur*1.12)continue
      b.p=f.to;b.yaw=f.yaw
      if(f.kind==='leave'){b.mode='away';b.until=t+b.r(14,40);continue}
      b.mode='ground';b.hop=null;b.next=t+b.r(.3,1.2);b.landed=f.t0+f.dur
    }
    if(!wanted(b,c,dayMix)){launch(b,t,eave(b,b.p),'leave');continue}
    const threat=threatAt(b.p,threats)
    if(threat||b.startle&&t>=b.startle){
      flush(b,t,world,threat??b.cause,threats)
      b.startle=null
      alarm??=threat
      continue
    }
    for(let k=0;k<24;k++){
      if(b.hop&&t>=b.hop.t0+b.hop.dur){b.p=b.hop.to;b.yaw=b.hop.yaw1;b.landed=b.hop.t0+b.hop.dur;b.hop=null}
      if(!b.hop&&t>=b.next){hop(b,world);continue}
      break
    }
  }
  // The rest of the flock goes up a moment after the first.
  if(alarm)for(const b of birds){
    if(b.mode==='ground'&&!b.startle){b.startle=t+b.r(.05,.3);b.cause=alarm}
  }
}

// Wing and leg values follow the conventions of the wire shuttle. The root
// sits 7 mm under the paving, where the flat toes rest.
export function scene(b,t){
  const ground={slot:-1,shape:null,X:[1,0,0],Y:[0,1,0],Z:[0,0,1],heading:b.yaw,at:b.p}
  if(b.mode==='air'){
    const f=b.flight,u=(t-f.t0)/f.dur,v=clamp(u),{from,to,kind}=f
    if(u<0){
      return {wire:ground,sign:1,p:[from[0],from[1]-.007,from[2]],yaw:mix(b.yaw,f.yaw,smooth(-1.4,0,u)),
        jump:span(u,-1.2,-.5,-.05,.05),peck:0}
    }
    const fly=span(u,.001,.142,.878,1),spread=span(u,-.081,.091,.92,1.109)
    const glide=kind?0:span(v,.3,.42,.55,.68)
    const ease=kind?1-(1-v)**2:smooth(0,1,v)
    const p=kind==='leave'?[mix(from[0],to[0],v),mix(from[1],to[1],ease),mix(from[2],to[2],v)]
      :[mix(from[0],to[0],ease),mix(from[1],to[1],ease),mix(from[2],to[2],ease)]
    if(!kind)p[1]+=(.18+.16*hypot(to[0]-from[0],to[2]-from[2]))*sin(PI*v)
    p[1]-=.007
    const flutter=TAU*(t-f.t0)*(12.4+.9*v)
    ground.at=p
    return {wire:ground,sign:1,p,yaw:f.yaw+.12*fly*sin(TAU*v),bank:.11*fly*sin(PI*v),fly,spread,glide,
      stroke:spread*(.16+.827*sin(flutter))*(1-.92*glide),
      land:span(u,.95,1.01,1.04,1.12),flare:kind==='leave'?0:span(v,.7,.83,.95,1),dive:0,peck:0}
  }
  const h=b.hop
  if(h&&t>=h.t0){
    const u=clamp((t-h.t0)/h.dur),rise=h.to[1]-h.from[1]
    const arc=(.016+.7*max(rise,0)+.2*max(-rise,0))*4*u*(1-u)
    const p=[mix(h.from[0],h.to[0],u),h.from[1]+rise*u+arc-.007,mix(h.from[2],h.to[2],u)]
    ground.at=p
    return {wire:ground,sign:1,p,yaw:mix(h.yaw0,h.yaw1,smooth(0,.7,u)),
      jump:span(u,-.5,-.1,.05,.35),land:span(u,.7,1,1.1,1.6),peck:0}
  }
  // A crouch before the next hop and a dip as the last one lands. Pecks fill
  // the longer pauses and stop short of the next hop.
  const since=t-b.landed,k=Math.floor(max(0,since-.18)/.47)
  const peck=span(since-.18-.47*k,0,.1,.16,.3)*smooth(.12,.42,b.next-t)*(k<5?1:0)
  return {wire:ground,sign:1,p:[b.p[0],b.p[1]-.007,b.p[2]],yaw:b.yaw,peck,side:(k+b.id)%2?1:-1,
    jump:span((t-b.next)/.14,-.6,-.15,.2,.3),land:1-smooth(0,.12,since)}
}
