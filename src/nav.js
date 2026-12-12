import { region, surfaceHeight, blocked, polygon, distanceSq } from './terrain.js'
import { min, clamp, TAU, max, hypot, sin, cos, exp, mix, abs } from "./math.js"
import { crowdClear } from "./separation.js"

class Walker {
  constructor(world,start){
    this.w=world
    const room=world.interiors?.find(a=>a.kind==='hotpot'&&a.pos)
    if(room){
      const {pos:[x,,z],angle,width,depth}=room
      const s=sin(angle),c=cos(angle),w=width*.5-.403
      const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
      this.door={x,z,w,depth,s,c,closed:false,shape:polygon([
        at(-w,-.104),at(w,-.104),at(w,-.025),at(-w,-.025)
      ])}
    }
    this.start=start||{x:.94,z:3.26,yaw:-.127,pitch:-.215}
    this.reset()
  }
  reset(){
    const {x,z,yaw,pitch}=this.start
    this.x=x;this.z=z;this.yaw=yaw;this.pitch=pitch
    this.y=this.height(x,z)+1.58
    this.speedX=0;this.speedZ=0;this.step=0;this.bob=0
  }
  region(x,z){
    return region(this.w,x,z)
  }
  height(x,z,raw=false){
    return surfaceHeight(this.region(x,z),x,z,raw)
  }
  // If closing time arrives while the viewer is inside, keep the exit
  // clear until they have crossed the sill. Approaching a closed door
  // from the lane cannot release the latch.
  closeHotpot(closing){
    const a=this.door
    if(!a)return false
    const dx=this.x-a.x,dz=this.z-a.z
    const v=dx*a.s+dz*a.c
    const occupied=Math.abs(dx*a.c-dz*a.s)<a.w+.386&&v<=a.depth&&
      (v>=0||(!a.closed&&v>-.375))
    a.closed=closing&&!occupied
    return closing&&occupied
  }
  valid(x,z,r=.215){
    if(this.door?.closed&&distanceSq(this.door.shape,x,z)<r*r)return false
    const diag=r*.707
    if(!this.region(x,z)||!this.region(x+r,z)||!this.region(x-r,z)||
       !this.region(x,z+r)||!this.region(x,z-r)||
       !this.region(x-diag,z-diag)||!this.region(x+diag,z-diag)||
       !this.region(x-diag,z+diag)||!this.region(x+diag,z+diag))return false
    return !blocked(this.w,x,z,r)
  }
  canStep(x,z){
    return (!this.crowd||crowdClear(this.crowd,x,z))&&this.valid(x,z)
  }
  orient(dx,dy){
    this.yaw=(this.yaw+dx)%TAU
    this.pitch=clamp(this.pitch+dy,-1.38,1.33)
  }
  update(dt,side,forward,fast=false,reduced=false){
    if(!(dt>0&&Number.isFinite(dt)))return
    dt=min(.1,dt)
    let length=max(1,hypot(side,forward))
    const speed=(fast?4.25:2.18)/length,sy=sin(this.yaw),cy=cos(this.yaw)
    const vx=(side*cy+forward*sy)*speed,vz=(forward*cy-side*sy)*speed
    let N=max(1,Math.ceil(dt*85)),h=dt/N,acc=1-exp(-h*18)
    for(let i=0;i<N;i++){
      this.speedX=mix(this.speedX,vx,acc);this.speedZ=mix(this.speedZ,vz,acc)
      let dx=this.speedX*h,dz=this.speedZ*h
      if(abs(dx)>1e-7&&this.canStep(this.x+dx,this.z))this.x+=dx;else dx=0
      if(abs(dz)>1e-7&&this.canStep(this.x,this.z+dz))this.z+=dz;else dz=0
      const distance=hypot(dx,dz)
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
