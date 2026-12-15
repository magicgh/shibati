import { abs, clamp, cos, exp, floor, hypot, mix, rng, sin, smooth, times, PI, TAU } from './math.js'
import { frameFor, basis, at, compose } from './humanRig.js'
import { stepCycle } from './humanStride.js'
import { humanGroup } from './figure.js'
import { outfit } from './wardrobe.js'

const eyeHeight=1.58
const turnLimit=1.05
const wrap=a=>a-TAU*Math.round(a/TAU)

// The same thresholds that dress the residents on the street.
function season({temp,rain}){
  return {coat:temp<12.8,jacket:temp<18.4||rain>.29&&temp<22.5,warm:temp>23.4,wet:rain>.045}
}

// Eye line of the resting stance at unit scale. The visitor is scaled so
// that the reflected eyes meet the camera instead of looking up at it.
function standingEye(person){
  const scale=person.scale
  person.scale=1
  const bones=frameFor(person,{center:[0,0,0],heading:0,phase:.554,rest:1,seconds:0,slope:0,
    foot:[[0,0,0],[0,0,0]],strideA:[0,0],strideB:[0,0]})
  person.scale=scale
  return bones.head.p[1]
}

// Keep identity stable over the whole visit. The same head, hair and skin
// survive a change of season, even if a coat is exchanged for a shirt.
export function viewer(seed,climate){
  const r=rng(seed^0x5c0173e)
  const pick=values=>values[floor(r(0,values.length))]
  const style=pick([2,1,4,0]),feminine=style===1||style===4
  const skin=pick([0xc68968,0xc48a69,0xbe805d,0xd09a7b,0xb97d5b])
  r();r()
  const age=r(.223,.571),variant=r(),glasses=r()<.26,build=r(.91,1.046),hairStyle=floor(r(0,4))
  const hair=pick([0x211c19,0x29241c,0x1a1714])
  const {coat,jacket,warm,wet}=season(climate)
  const person={age,gear:0,style,feminine,scale:1,variant,cap:false,glasses,hairStyle,skin,hair,
    build:build+(coat?.065:0),porter:false,sling:-1,coat,jacket,warm,wet,produce:climate.month,
    // Nobody talks to the glass. Speech shapes stay still, mood and blinks remain.
    expression:{jawOpen:0,pucker:0,stretch:0,lipsPress:0,browRaise:0}}
  outfit([person],{temp:climate.temp,rain:climate.rain,period:'afternoon'},seed)
  Object.assign(person,{gear:0,cap:false,role:undefined})
  person.scale=eyeHeight/standingEye(person)
  return person
}

// Rotate the skull around the atlas joint, just below the ear canal, so it
// stays on the neck even when the smoothed camera lags a stair riser.
function attachHead(person,bones,eye){
  const joint=at(bones.body,[.001,.563,.016+.014*person.age])
  const frame=basis(joint,eye.yaw,clamp(-eye.pitch*.81,-.474,.51))
  for(const k of ['x','y','z'])frame[k]=times(frame[k],person.scale)
  const head=compose(frame,basis([0,.046,.016]))
  // Expression weights and the blink travel with the original bones.
  bones.head={...bones.head,...head}
  bones.lids={...bones.lids,...head}
}

// The figure takes the residents' stride: footfalls are planted where the
// body will pass mid stance and kept there, the swing foot travels between
// them and the hips follow the contact heights over each tread.
export function selfPose(person,walker,eye,t,memory={}){
  const {speedX=0,speedZ=0,step=0}=walker
  const gap=t-(memory.t??-Infinity),recent=gap>0&&gap<.5
  const commanded=hypot(speedX,speedZ)
  let speed=commanded
  // Pressing against a wall moves nothing. Use the distance actually walked.
  if(recent&&memory.step!==undefined){
    const walked=(step-memory.step)/(8.15*gap)
    memory.speed=mix(memory.speed??walked,walked,1-exp(-12*gap))
    speed=Math.min(speed,memory.speed+.05)
  }
  const moving=smooth(.05,.9,speed),rest=1-moving
  const dir=commanded>.01?[speedX/commanded,speedZ/commanded]:[sin(eye.yaw),cos(eye.yaw)]
  // The shoulders lag the view and turn partly into a sideways step. A
  // glance turns the head alone, never past a comfortable neck rotation.
  let course=wrap(Math.atan2(dir[0],dir[1])-eye.yaw)
  if(abs(course)>PI/2)course=wrap(course-PI)
  const target=eye.yaw+clamp(course*moving,-.9,.9)
  let heading=recent&&memory.heading!==undefined?memory.heading:target
  if(recent){
    const off=abs(wrap(target-heading))
    const rate=7*moving+rest*(.8*smooth(.12,.5,off)+3.2*smooth(.6,1,off))
    heading+=wrap(target-heading)*(1-exp(-rate*gap))
  }
  heading=eye.yaw-clamp(wrap(eye.yaw-heading),-turnLimit,turnLimit)
  const s=sin(heading),c=cos(heading)
  const [ahead,across]=memory.offset??[-.1,0]
  const center=[eye.x+ahead*s+across*c,0,eye.z+ahead*c-across*s]
  const ground=(x,z,fallback)=>{
    const y=walker.height(x,z)
    return Number.isFinite(y)&&abs(y-fallback)<.5?y:fallback
  }
  const floorY=ground(center[0],center[2],eye.y-eyeHeight)
  // The walker adds 8.15 to its bob phase per metre. A fresh stride starts
  // in contact at the lowest point of the camera bob, then lengthens with
  // speed: about 0.6 m at a stroll and 0.77 m at the usual brisk pace.
  const pace=clamp(.36+.19*speed,.5,.8)
  const value=recent&&memory.value!==undefined?memory.value+(step-memory.step)/(8.15*pace):(step-1.5*PI)/TAU
  const k=floor(value),u=value-k
  const contact=v=>{
    const x=center[0]+dir[0]*pace*(v-value),z=center[2]+dir[1]*pace*(v-value)
    return [x,ground(x,z,floorY),z]
  }
  // Footfalls are kept only while the walk is continuous. A planted foot is
  // never more than half a step from the body.
  const near=q=>q&&hypot(q[0]-center[0],q[2]-center[2])<.75*pace+.15
  if(!recent||memory.k!==k||!near(memory.b)){
    const held=recent&&memory.k===k-1&&near(memory.c)
    memory.a=held?memory.b:contact(k-.5)
    memory.b=held?memory.c:contact(k+.5)
    memory.yaw=heading
    memory.k=k
  }
  const a=memory.a,b=memory.b,next=memory.c=contact(k+1.5),lead=((k%2)+2)%2
  const cycle=stepCycle(person,a,b,next,u,lead,contact(k+2.5))
  const U=.5*(1-u)**2,V=.5*u*u
  center[1]=mix(floorY,b[1]+U*(a[1]-b[1])+V*(next[1]-b[1]),moving)
  // At rest the arms hang level: the phase where neither shoulder swings.
  const walking=((value%2)+2)%2
  const phase=mix(walking,.554+Math.round(walking-.554),rest)
  const yaws=lead?[heading,memory.yaw]:[memory.yaw,heading]
  function place(){
    const pose={...cycle,center,heading,phase,seconds:t,swing:1-lead,footYaw:yaws,
      slope:cycle.slope*moving,shoeBack:cycle.shoeBack.map(v=>v*moving),
      strideA:cycle.strideA.map(v=>v*moving),strideB:cycle.strideB.map(v=>v*moving)}
    if(rest>0){
      pose.rest=rest
      pose.foot=pose.foot.map(p=>p.map((v,i)=>mix(v,center[i],rest*.975)))
      pose.footYaw=pose.footYaw.map(yaw=>yaw+wrap(heading-yaw)*rest)
      pose.footPitch=pose.footPitch.map(p=>p*(1-rest))
    }
    const bones=frameFor(person,pose)
    attachHead(person,bones,eye)
    pose.bones=bones
    return pose
  }
  // Slide the figure under the camera, then place it again with the feet
  // still on their footfalls.
  let pose=place()
  const eyes=at(pose.bones.head,[0,0,.07])
  center[0]+=eye.x-eyes[0];center[2]+=eye.z-eyes[2]
  center[1]+=ground(center[0],center[2],floorY)-floorY
  pose=place()
  const dx=center[0]-eye.x,dz=center[2]-eye.z
  memory.offset=[dx*s+dz*c,dx*c-dz*s]
  Object.assign(memory,{t,step,heading,value})
  return pose
}

export function reflectionBody(state,eye,t,distance,gpu=false){
  const c=state.sky.climate
  const {coat,jacket,warm,wet}=season(c)
  const key=[state.visit,coat,jacket,warm,wet].join('/')
  if(state.viewer?.key!==key)state.viewer={key,body:viewer(state.visit,c),memory:{}}
  const {body:person,memory}=state.viewer
  // The reflected figure stands twice as far from the eye as the glass.
  return humanGroup(person,selfPose(person,state.walker,eye,t,memory),2*distance,state.world.lamps,gpu)
}
