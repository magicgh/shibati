import {abs,clamp,cos,mix,smooth} from './math.js'

const rideHalf=.51,lift=.267
export const onBelt=(d,z)=>z>=d.from&&z<=d.to
export function platformAt(rides,x,z){
  return rides?.find(d=>abs(x-d.x)<rideHalf+.009&&z>=d.from-.77&&z<=d.to+.77)
}
export function slope(d,z){
  return d.y+lift-d.drop*clamp((z-d.z1)/(d.z2-d.z1))
}
export function treadCenter(d,z,t){
  const first=d.z1+d.speed*t
  return first+(Math.floor((z-first)/d.pitch)+.5)*d.pitch
}
export function deck(d,z,t,raw=false){
  if(!onBelt(d,z)){
    const dist=z<d.from?d.from-z:z-d.to
    return (z<d.from?d.y:d.y-d.drop)+(lift+.014)*clamp((.77-dist)/.57)
  }
  if(raw)return slope(d,treadCenter(d,z,t))
  return slope(d,z)
}
export function driveAt(platforms,x,z){
  const d=platformAt(platforms,x,z)
  if(!d)return 0
  if(onBelt(d,z))return d.speed
  // Walk off the exit comb to flat stone. The short stationary entry
  // ramp on the opposite side never pulls a passer-by onto the belt.
  return (d.sign>0?z>d.to:z<d.from)?d.speed*1.6:0
}

// Solve a rider's path clock from the physical belt displacement. Movement
// along a street circuit is nonlinear even on adjacent stair treads.
export function beltAdvance(d,z,person,clock,dt,gait){
  const dz=d.speed*dt
  let step=dt
  for(let j=0;j<2;j++){
    const diff=gait(person,clock+step).center[2]-z
    if(abs(diff)<1e-7||diff*dz<=0)return dt
    step=clamp(step*dz/diff,dt*.16,dt*2.6)
  }
  return step
}

export function riderPose(platforms,p,t){
  const [x,y,z]=p.center
  const d=platformAt(platforms,x,z)
  if(!d)return p
  // Only a passenger travelling with the belt stands on one tread.
  // An opposing walker still needs independent footfalls.
  const ride=cos(p.heading)*d.speed>.5*abs(d.speed)?smooth(0,.34,Math.min(z-d.from,d.to-z)):0
  const tread=treadCenter(d,z,t)
  const center=[x,mix(deck(d,z,t),slope(d,tread),ride),z]
  const foot=p.foot.map(([u,v,w],j)=>{
    const q=platformAt(platforms,u,w)
    const ground=q?deck(q,w,t,true):v
    const planted=ground+(q&&j===p.swing?.038*Math.sin(Math.PI*p.reach):0)
    return [mix(u,x,ride),mix(planted,center[1],ride),mix(w,tread,ride)]
  })
  const rest=1-ride
  return {...p,center,foot,riding:ride,phase:mix(p.phase,.5,ride),slope:p.slope*rest,
    shoeBack:p.shoeBack.map(v=>v*rest),footPitch:p.footPitch.map(v=>v*rest),
    strideA:p.strideA.map(v=>v*rest),strideB:p.strideB.map(v=>v*rest)}
}
