// Any articulated part can carry a load. A point stays in deck-local metres,
// so yaw, pitch, roll, translation and conveyor motion use the rendered pose.
import {matrix,environment} from './parts.js'
import {stride,clamp,abs,min,max,mix,cos,sin} from '../math.js'
import {region,surfaceHeight,blocked} from '../terrain.js'
const eps=.0001
export const stepHeight=.245

export function deckPoint(m,x,y,z){
  return [m[9]+m[0]*x+m[3]*y+m[6]*z,
          m[10]+m[1]*x+m[4]*y+m[7]*z,
          m[11]+m[2]*x+m[5]*y+m[8]*z]
}

export function deckHeight(deck,x,z,m=deck.frame){
  return m[10]+(deck.top-(x-m[9])*m[3]-(z-m[11])*m[5])/m[4]
}

function contact(deck,x,z,m=deck.frame,margin=0){
  if(!m||m[4]<.74)return
  // Intersect a vertical ray with the top plane, then invert the rotation.
  const dx=x-m[9],dz=z-m[11]
  const dy=deckHeight(deck,x,z,m)-m[10]
  const u=dx*m[0]+dy*m[1]+dz*m[2]
  const v=dx*m[6]+dy*m[7]+dz*m[8]
  const a=u-deck.u,b=v-deck.v
  if(deck.radius?Math.hypot(a,b)>deck.radius-margin:
    abs(a)>deck.width*.5-margin||abs(b)>deck.depth*.5-margin)return
  return {deck,u,v,y:m[10]+dy}
}
export function underfoot(world,x,z,y,previous=null,margin=0){
  let best
  for(const deck of world.carriers??[]){
    const hit=contact(deck,x,z,deck.frame,margin)
    if(!hit||hit.y<surfaceHeight(region(world,x,z),x,z,true)-eps)continue
    if(previous===deck)return hit
    if(hit.y>y+stepHeight||hit.y<y-.16)continue
    if(!best||best.y<hit.y)best=hit
  }
  return best
}

// Conveyors can discharge at a landing. Keep both kinds of passenger
// aboard when an elevated edge has no floor within stepping distance.
function advance(deck,hit,dt,world){
  if(!deck.beltX&&!deck.beltZ)return hit
  const u=hit.u+deck.beltX*dt,v=hit.v+deck.beltZ*dt
  const [x,y,z]=deckPoint(deck.frame,u,deck.top,v)
  if(world&&!contact(deck,x,z)){
    const ground=surfaceHeight(region(world,x,z),x,z,true)
    if(!Number.isFinite(ground)||abs(y-ground)>stepHeight)return hit
  }
  return {u,v}
}
export function carryPoint(deck,hit,dt,world){
  const {u,v}=advance(deck,hit,dt,world)
  const [x,y,z]=deckPoint(deck.frame,u,deck.top,v)
  const yaw=Math.atan2(deck.frame[6],deck.frame[8])-Math.atan2(deck.last[6],deck.last[8])
  return {x,y,z,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw))}
}

// Find a substantial walkable face for a moving object whose author supplied
// geometry only. Never infer a ride from a rotor, handle or small decoration.
function infer(part){
  const b=part.raw
  let best
  for(let k=0;k<b.length;k+=4*stride){
    const h=b[k+1]
    let x1=Infinity,z1=Infinity,x2=-Infinity,z2=-Infinity,area=0
    for(let j=0;j<4;j++){
      const at=k+j*stride,n=k+(j+1)%4*stride
      if(abs(b[at+1]-h)>.005){area=0;break}
      area+=b[at]*b[n+2]-b[at+2]*b[n]
      x1=min(x1,b[at]);z1=min(z1,b[at+2]);x2=max(x2,b[at]);z2=max(z2,b[at+2])
    }
    if(abs(area)<.5||min(x2-x1,z2-z1)<.48||abs(area)<1.82*(x2-x1)*(z2-z1))continue
    if(!best||h>best.top)best={u:(x1+x2)/2,v:(z1+z2)/2,width:x2-x1,depth:z2-z1,top:h}
  }
  return best
}
const pose=(part,state,t)=>matrix(part,environment(state.sky,t,part.x,part.z,state.clockSecond??0,state.world))
export function prepareSupports(layer,state,requested=false){
  const decks=layer.carriers=[]
  const explicit=layer.motion?.some(p=>p.support)
  for(const part of layer.motion??[]){
    if(part.tread)continue
    const shape=part.support??(requested&&!explicit&&!layer.platforms?.length?infer(part):null)
    if(!shape)continue
    const {u=0,v=0,top=0,radius=0,width=radius*2,depth=radius*2,beltX=0,beltZ=0}=shape
    if(![u,v,top,radius,width,depth,beltX,beltZ].every(Number.isFinite)||min(width,depth)<.45
      ||max(width,depth,radius)>48||radius<0||Math.hypot(beltX,beltZ)>6)throw Error('transport')
    // Geometry built in a worker carries the instant its poses were sampled.
    const t=layer.sampleTime??state.seconds??0
    const a=pose(part,state,t)
    const d={part,top,u,v,width,depth,radius,beltX,beltZ,last:a,frame:a,time:state.seconds??t}
    let moved=!!(beltX||beltZ),reachable=false
    const [x,y,z]=deckPoint(a,u,top,v)
    const edge=deckPoint(a,u+width*.27,top,v),end=deckPoint(a,u,top,v+depth*.27)
    for(const s of [0,.19,.97,2.2,5.3,9.4,16.7]){
      const p=pose(part,state,t+s)
      if(!p.every(Number.isFinite)||p[4]<.74)throw Error('transport')
      const [px,py,pz]=deckPoint(p,u,top,v)
      const q=deckPoint(p,u+width*.27,top,v),r=deckPoint(p,u,top,v+depth*.27)
      if(Math.hypot(px-x,py-y,pz-z)>.005||q.some((n,i)=>abs(n-edge[i])>.005||abs(r[i]-end[i])>.005))moved=true
      for(const [sx,sz] of [[0,0],[0,-.42],[0,.42],[-.42,0],[.42,0]]){
        const [i,j,k]=deckPoint(p,u+width*sx,top,v+depth*sz)
        const h=surfaceHeight(region(state.world,i,k),i,k,true)
        if(j>=h-eps&&j<=h+stepHeight&&!blocked(state.world,i,k,.215))reachable=true
      }
    }
    if(!moved||!reachable){
      if(part.support)throw Error('transport')
      continue
    }
    decks.push(d)
    part.carrier=d
  }
  return decks
}
export function updateSupports(state,t){
  const w=state.world,a=state.walker
  if(a&&w.platforms?.length)a.transportTime=t
  if(a?.ride&&!w.carriers?.includes(a.ride)){
    a.ride=null
    a.y=a.height(a.x,a.z)+1.58
  }
  if(!w.carriers?.length)return
  const hit=a&&underfoot(w,a.x,a.z,a.y-1.58,a.ride)
  for(const d of w.carriers){
    d.dt=clamp(t-d.time,0,.25)
    d.time=t
    d.last=d.frame
    d.frame=pose(d.part,state,t)
    if(!d.frame.every(Number.isFinite)||d.frame[4]<.74)throw Error('transport')
  }
  if(!a)return
  a.ride=null
  if(!hit)return
  const {last,frame,dt}=hit.deck
  const next=carryPoint(hit.deck,hit,dt,w)
  // Sweep a turntable around its hub. Remove yaw before interpolating
  // translation, belt travel and tilt.
  const yaw=next.yaw,c=cos(yaw),s=sin(yaw)
  const x=a.x-last[9],z=a.z-last[11],dx=next.x-frame[9],dz=next.z-frame[11]
  const tx=c*dx-s*dz,tz=c*dz+s*dx
  const distance=Math.hypot(next.x-a.x,next.z-a.z)+abs(yaw)*Math.hypot(x,z)
  const n=Math.ceil(distance/.06)
  for(let j=1;j<=n;j++){
    const f=j/n,u=mix(x,tx,f),v=mix(z,tz,f)
    const i=mix(last[9],frame[9],f)+u*cos(yaw*f)+v*sin(yaw*f)
    const k=mix(last[11],frame[11],f)+v*cos(yaw*f)-u*sin(yaw*f)
    if(!a.valid(i,k,.215,hit.deck)||a.crowd?.some(q=>Math.hypot(i-q.x,k-q.z)<q.r+.27))break
    a.x=i;a.z=k
  }
  const here=contact(hit.deck,a.x,a.z)
  const ground=surfaceHeight(region(w,a.x,a.z),a.x,a.z,true)
  if(here&&here.y>=ground-eps){
    a.ride=hit.deck
    a.y=here.y+1.58
    a.yaw+=next.yaw
  }else a.y=a.height(a.x,a.z)+1.58
}

export function carryPedestrian(w,a,dt){
  const p=a.base,[x,y,z]=p.center
  if(a.boarded&&!w.carriers?.includes(a.boarded)){
    a.boarded=null
    a.seat=null
  }
  if(!a.boarded){
    const yaw=a.person?.streetAngle??0
    const u=x+a.offset*Math.cos(yaw),v=z-a.offset*Math.sin(yaw)
    const hit=underfoot(w,u,v,y,null,.035)
    if(!hit||a.leave===hit.deck){
      if(!hit&&a.leave&&!contact(a.leave,u,v,a.leave.frame,-.26))a.leave=null
      return false
    }
    a.boarded=hit.deck
    a.seat={u:hit.u,v:hit.v,heading:p.heading-Math.atan2(hit.deck.frame[6],hit.deck.frame[8])}
  }
  const d=a.boarded,h=a.seat
  const seat=advance(d,h,dt,w)
  h.u=seat.u;h.v=seat.v
  const at=deckPoint(d.frame,h.u,d.top,h.v)
  const heading=h.heading+Math.atan2(d.frame[6],d.frame[8])
  const ground=surfaceHeight(region(w,at[0],at[2]),at[0],at[2],true)
  const along=contact(d,at[0],at[2])
  if(at[1]<ground-eps){
    at[1]=ground
    return {at,heading,deck:d,exit:true}
  }
  const stopped=!d.beltX&&!d.beltZ&&abs(at[1]-ground)<.22&&d.frame.slice(0,12).every((v,j)=>abs(v-d.last[j])<eps)
  h.rest=stopped?(h.rest??0)+dt:0
  if(abs(at[1]-ground)>.31)h.lifted=true
  return {at,heading,deck:d,exit:!along||h.rest>.52||(h.lifted&&abs(at[1]-ground)<.18)}
}
