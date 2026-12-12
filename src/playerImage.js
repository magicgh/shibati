import { clamp, cos, sin, smooth, rng } from './math.js'
import { frameFor, basis, compose } from './humanRig.js'
import { humanGroup } from './figure.js'

// Keep identity stable over the whole visit. The same head, hair and skin
// survive a change of season, even if a coat is exchanged for a shirt.
export function viewer(seed,climate){
  const r=rng(seed^0x5c0173e)
  const pick=values=>values[Math.floor(r(0,values.length))]
  const coat=climate.temp<13,jacket=climate.temp<19
  const style=pick([2,1,4,0]),feminine=style===1||style===4
  const skin=pick([0xc68968,0xc48a69,0xbe805d,0xd09a7b,0xb97d5b])
  const summer=pick([0x715c4a,0xa3afab,0x738b94,0x8d5140,0x667888])
  const winter=pick([0x475462,0x354036,0x683a2f,0x344753,0x675951])
  return {
    age:r(.223,.571),gear:0,style,feminine,scale:1,variant:r(),cap:false,glasses:r()<.26,
    build:r(.91,1.046)+(coat?.066:0),hairStyle:Math.floor(r(0,4)),skin,porter:false,
    hair:pick([0x211c19,0x29241c,0x1a1714]),pants:0x3a3b3f,shirt:jacket?winter:summer,
    motif:pick([0,0,1,3]),bag:0x62413c,trim:0x495258,sling:-1,
    warm:climate.temp>23,jacket,coat,wet:climate.rain>.1,produce:climate.month
  }
}

export function selfPose(person,walker,eye,t){
  const {speedX=0,speedZ=0,step=0}=walker
  const speed=Math.hypot(speedX,speedZ)
  const moving=smooth(.04,1.77,speed),c=cos(eye.yaw),s=sin(eye.yaw)
  const stride=.47*moving,phase=step/(Math.PI*1.42)%2
  const length=.5*stride*cos(phase*Math.PI)
  // The eyes sit above and slightly forward of the body's centre line.
  const y=walker.height(eye.x,eye.z)
  const center=[eye.x-.087*s,Number.isFinite(y)?y:eye.y-1.58,eye.z-.087*c]
  const foot=[-1,1].map(sign=>{
    const x=center[0]+sign*length*speedX/Math.max(speed,.01)
    const z=center[2]+sign*length*speedZ/Math.max(speed,.01)
    const ground=walker.height(x,z)
    return [x,(Number.isFinite(ground)?ground:center[1])+.053*moving*Math.max(0,sin(phase*Math.PI)*sign),z]
  })
  const pose={center,heading:eye.yaw,phase,foot,seconds:t,slope:0,strideA:stride,strideB:stride}
  const rest=frameFor(person,{...pose,phase:.5}),bones=frameFor(person,pose)
  // At rest the arms settle to a neutral midway pose. The head follows the
  // actual view pitch and height, independent of the pedestrian glance.
  if(moving<1)for(const [name,bone] of Object.entries(bones)){
    for(const key of ['x','y','z','p']){
      const a=rest[name][key],b=bone[key]
      bone[key]=[0,1,2].map(i=>a[i]+(b[i]-a[i])*moving)
    }
  }
  const pitch=clamp(-eye.pitch,-.79,.71)
  const skull=basis([eye.x,eye.y,eye.z],eye.yaw,pitch)
  const head=compose(skull,basis([0,-.032,-.091]))
  bones.head=head
  bones.lids={...head,blink:bones.lids.blink}
  pose.bones=bones
  return pose
}

export function reflectionBody(state,eye,t,distance){
  const c=state.sky.climate
  const key=[state.visit,c.temp<13,c.temp<19,c.temp>23,c.rain>.1].join('/')
  if(state.viewer?.key!==key)state.viewer={key,body:viewer(state.visit,c)}
  const person=state.viewer.body
  return humanGroup(person,selfPose(person,state.walker,eye,t),distance*1.28,state.world.lamps,false)
}
