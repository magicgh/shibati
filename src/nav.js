import {underfoot,stepHeight} from './live/support.js'
import {platformAt,driveAt,deck} from './transport.js'
import { region, surfaceHeight, blocked, polygon, distanceSq } from './terrain.js'
import { min, clamp, TAU, max, hypot, sin, cos, exp, mix, abs } from "./math.js"
import { crowdClear } from "./separation.js"
import { latched } from './circuits.js'

class Walker {
  constructor(world,start){
    this.w=world
    this.doors={}
    for(const room of world.interiors??[]){
      if(!room.pos||!latched.includes(room.kind)||this.doors[room.kind])continue
      const {pos:[x,,z],angle,width,depth}=room
      const s=sin(angle),c=cos(angle),w=width*.5-.403
      const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
      this.doors[room.kind]={x,z,w,depth,s,c,closed:false,shape:polygon([
        at(-w,-.104),at(w,-.104),at(w,-.025),at(-w,-.025)
      ])}
    }
    this.door=this.doors.hotpot
    this.start=start||{x:.94,z:3.26,yaw:-.127,pitch:-.215}
    this.reset()
  }
  reset(){
    const {x,z,yaw,pitch}=this.start
    this.x=x;this.z=z;this.yaw=yaw;this.pitch=pitch
    this.y=this.height(x,z)+1.58
    this.ride=null;this.speedX=0;this.speedZ=0;this.step=0;this.bob=0;this.transportTime=0
  }
  region(x,z){
    return region(this.w,x,z)
  }
  height(x,z,raw=false){
    if(this.w.carriers?.length){
      const y=surfaceHeight(this.region(x,z),x,z,raw)
      const hit=underfoot(this.w,x,z,y,this.ride)
      if(hit)return hit.y
    }
    const d=platformAt(this.w.platforms,x,z)
    return d?deck(d,z,this.transportTime??0,raw):surfaceHeight(this.region(x,z),x,z,raw)
  }
  // If closing time arrives while the viewer is inside, keep the exit
  // clear until they have crossed the sill. Approaching a closed door
  // from the lane cannot release the latch.
  closeShop(kind,closing){
    const a=this.doors[kind]
    if(!a)return false
    const dx=this.x-a.x,dz=this.z-a.z
    const v=dx*a.s+dz*a.c
    const occupied=Math.abs(dx*a.c-dz*a.s)<a.w+.386&&v<=a.depth&&
      (v>=0||(!a.closed&&v>-.375))
    a.closed=closing&&!occupied
    return closing&&occupied
  }
  closeHotpot(closing){return this.closeShop('hotpot',closing)}
  valid(x,z,r=.215,ride=this.ride){
    for(const kind in this.doors){
      const door=this.doors[kind]
      if(door.closed&&distanceSq(door.shape,x,z)<r*r)return false
    }
    // A stall set up around a standing visitor still lets them step out.
    if(this.w.timedSolids?.some(a=>a.on&&distanceSq(a,x,z)<r*r&&distanceSq(a,this.x,this.z)>=r*r))return false
    const diag=r*.707
    if(!this.region(x,z)||!this.region(x+r,z)||!this.region(x-r,z)||
       !this.region(x,z+r)||!this.region(x,z-r)||
       !this.region(x-diag,z-diag)||!this.region(x+diag,z-diag)||
       !this.region(x-diag,z+diag)||!this.region(x+diag,z+diag))return false
    if(this.w.movingSolids?.some(a=>distanceSq(a,x,z,ride,r*r)<r*r))return false
    return !blocked(this.w,x,z,r)
  }
  canStep(x,z){
    // A raised or tilted carrier can be left only at a reachable landing.
    // Ordinary tread-to-tread movement keeps the existing ground solver.
    if(this.ride&&abs(this.height(x,z)-this.height(this.x,this.z))>stepHeight)return false
    return (!this.crowd||crowdClear(this.crowd,x,z))&&this.valid(x,z)
  }
  // A rigid part may have entered the standing capsule since the previous
  // tick. Resolve a small intrusion along the nearest surface normal, only
  // to a clear spot on this landing. Never move for a pet or for a person.
  clearMovingPart(){
    const {x,z,ride}=this,r=.215
    for(const shape of this.w.movingSolids){
      if(!shape.contactDistance||distanceSq(shape,x,z,ride,r*r)>=r*r)continue
      const probe=(u,v)=>distanceSq(shape,u,v,ride)
      const dx=probe(x+.002,z)-probe(x-.002,z),dz=probe(x,z+.002)-probe(x,z-.002)
      const angle=hypot(dx,dz)>1e-8?Math.atan2(dx,dz):Math.atan2(2*x-shape.x1-shape.x2,2*z-shape.z1-shape.z2)
      const depth=r+.001-Math.sqrt(probe(x,z))
      for(const offset of [0,.524,-.524,1.047,-1.047]){
        const step=min(.22,depth/cos(offset))
        const u=x+step*sin(angle+offset),v=z+step*cos(angle+offset)
        if(this.canStep(u,v)&&abs(this.height(u,v)-this.height(x,z))<stepHeight){
          this.x=u;this.z=v
          return
        }
      }
    }
  }
  orient(dx,dy){
    this.yaw=(this.yaw+dx)%TAU
    this.pitch=clamp(this.pitch+dy,-1.38,1.33)
  }
  update(dt,side,forward,fast=false,reduced=false){
    if(!(dt>0&&Number.isFinite(dt)))return
    dt=min(.1,dt)
    if(this.w.movingSolids?.length)this.clearMovingPart()
    let length=max(1,hypot(side,forward))
    const speed=(fast?4.25:2.18)/length,sy=sin(this.yaw),cy=cos(this.yaw)
    const vx=(side*cy+forward*sy)*speed,vz=(forward*cy-side*sy)*speed
    let N=max(1,Math.ceil(dt*85)),h=dt/N,acc=1-exp(-h*18)
    for(let i=0;i<N;i++){
      this.speedX=mix(this.speedX,vx,acc);this.speedZ=mix(this.speedZ,vz,acc)
      const carry=this.ride?0:driveAt(this.w.platforms,this.x,this.z)
      this.transportTime+=h
      let dx=this.speedX*h,dz=(this.speedZ+carry)*h
      if(abs(dx)>1e-7&&this.canStep(this.x+dx,this.z))this.x+=dx;else dx=0
      if(abs(dz)>1e-7&&this.canStep(this.x,this.z+dz))this.z+=dz;else dz=0
      const distance=hypot(dx,dz?dz-carry*h:0)
      this.step+=distance*8.15
      this.bob=mix(this.bob,reduced?0:clamp(distance/(2.1*h)),acc)
      const y=this.height(this.x,this.z)+1.58
      this.y=mix(this.y,y,1-exp(-h*17))
    }
  }
  pose(){
    return {x:this.x,y:this.y+.016*this.bob*sin(this.step),z:this.z,yaw:this.yaw,pitch:this.pitch}
  }
}

export { Walker }
