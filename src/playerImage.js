import { clamp, cos, sin, smooth, rng } from './math.js'
import { frameFor, basis, at, compose } from './humanRig.js'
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
  // The walker uses the same [horizontal length, rise] pairs as a
  // pedestrian. A nonzero scalar stride would abort the mirror draw.
  const rise=clamp((foot[1][1]-foot[0][1])*cos(phase*Math.PI),-.163,.163)
  const pose={center,heading:eye.yaw,phase,foot,seconds:t,slope:rise/.163,
    strideA:[stride,rise],strideB:[stride,rise]}
  const bones=frameFor(person,pose)
  if(moving<1){
    // Average the two support sides. Otherwise the neck is held off to
    // one side even when both feet are on the floor.
    const a=frameFor(person,{...pose,phase:.5}),b=frameFor(person,{...pose,phase:1.5})
    for(const [name,bone] of Object.entries(bones))for(const key of ['x','y','z','p']){
      const u=a[name][key],v=b[name][key]
      bone[key]=bone[key].map((x,i)=>x*moving+(u[i]+v[i])*.5*(1-moving))
    }
  }
  // Rotate around the atlas joint, just below the ear canal. The head
  // stays attached even when the smoothed camera lags a stair riser.
  const joint=at(bones.body,[.001,.563,.016+.014*person.age])
  const pitch=clamp(-eye.pitch*.81,-.474,.51)
  const head=compose(basis(joint,eye.yaw,pitch),basis([0,.046,.016]))
  bones.head=head
  bones.lids={...head,blink:bones.lids.blink}
  pose.bones=bones
  return pose
}

export function reflectionBody(state,eye,t,distance,gpu=false){
  const c=state.sky.climate
  const key=[state.visit,c.temp<13,c.temp<19,c.temp>23,c.rain>.1].join('/')
  if(state.viewer?.key!==key)state.viewer={key,body:viewer(state.visit,c)}
  const person=state.viewer.body
  return humanGroup(person,selfPose(person,state.walker,eye,t),distance*1.28,state.world.lamps,gpu)
}
