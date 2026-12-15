import { clamp, cos, max, min, mix, PI, sin, smooth, TAU } from './math.js'
import { bedtime } from './animalSleep.js'

const secondsPerStep=.484, stance=.622
const span=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))

// Integral of a trapezoidal speed curve, with zero velocity at either end.
function travel(t,duration,ease){
  const v=1/(duration-ease)
  if(t<0)return 0
  if(t>duration)return 1
  if(t<ease)return .5*v*t*t/ease
  if(t>duration-ease)return 1-.5*v*(duration-t)**2/ease
  return v*(t-.5*ease)
}

// A home is the centre of the starting stance. Its heading points along the
// clear strip reserved by the editor. No path depends on the viewer and no
// accumulated animation state is required when a dog re-enters the frame.
export function sleepingPug(c,p={}){
  return bedtime(p,c??{hour:13}).asleep
}
// Slow enough to change the breathing rate without a jump in its phase.
const rest=c=>clamp(smooth(21.1,23.56,c?.hour??13)+smooth(5.28,3.4,c?.hour??13))

function clock(p,t,c){
  const length=Number.isFinite(p.walk)?clamp(p.walk,0,2.5):0
  const phase=p.phase??0
  const walk=length>.04?.423+length/.411:2.618
  const turn=.24+walk+4.072,back=turn+2.608,home=back+walk
  const period=home+8.441
  const night=rest(c),bed=bedtime(p,c??{hour:13})
  const elapsed=max(0,t-(p.start??0))
  // At bedtime the dog finishes the round it is on and only then lies down.
  const u=bed.asleep&&!p.homeward?period-.716:elapsed%period
  const sign=sin(phase+1)>0?1:-1
  return {length,walk,turn,back,home,night,asleep:bed.asleep?smooth(0,40,bed.t):0,u,sign,
    t:p.placed===undefined?elapsed:max(0,t-p.placed),phase}
}
// Still out on the round, away from the final standing pause at home.
export function homeward(p,t,c){
  const s=clock({...p,homeward:true},t,c)
  return s.u>.24&&s.u<s.home+7.725
}

function sample(clock,t){
  const {length,walk,turn,back,home,sign}=clock
  const ramp=min(.349,.32*walk)
  const forward=travel(t-.24,walk,ramp)
  const inward=travel(t-back,walk,ramp)
  const d=length*(forward-inward)
  const yaw=length<.08?0:sign*PI*(travel(t-turn,2.51,.516)-travel(t-home-2.136,2.72,.517))
  return {d,yaw}
}

function root(p,{d,yaw}){
  return {x:p.x+sin(p.yaw)*d,y:p.y,z:p.z+cos(p.yaw)*d,yaw:p.yaw+yaw}
}

// Public collision and placement API. The argument t is absolute simulation
// time. The instant of placement is always p.start, regardless of the clock.
export function pugLocation(p,t,c){
  if(!p.edited||p.kind!=='pug')return {x:p.x,y:p.y,z:p.z,yaw:p.yaw}
  const s=clock(p,t,c)
  return root(p,sample(s,s.u))
}

const pawNames=['backLeft','frontLeft','backRight','frontRight']

// Sole centre and wrist in model millimetres. The same rest positions drive
// the skinned mesh, inverse kinematics and the small shadow under each paw.
export function legRest(s,front){
  const offset=s*(front?-3.2:7.2)-(front?0:13.5)
  const x=(front?65.2:67)*s
  return {
    toe:[x,0,(front?137:-143)+offset],
    wrist:[x,front?45:55,(front?123:-161)+offset],
    knee:[s*65,front?132:128,front?105:-126],
    shoulder:[s*(front?56:59),front?221:222,front?126:-120]
  }
}

const anchors=pawNames.map((name,i)=>{
  const s=i<2?-1:1,front=i%2!==0
  return {name,s,front,...legRest(s,front)}
})

function interest({walk,home},u){
  const q=u-walk-.24
  return span(q,-.367,.527,1.988,2.683)+.76*span(u-home,-.382,.32,1.16,1.93)
}

// The foot target is frozen in street coordinates for the whole stance.
// Linear body travel and turning are both evaluated at the centre of that
// stance. Only the unloaded foot interpolates to the following contact.
function step(clock,now,anchor,i){
  const {u}=clock
  const {s,front,toe}=anchor
  const period=secondsPerStep
  const delay=period*(i*.25+(front?.031:0))
  const phase=(u-delay)/period
  const since=phase-Math.floor(phase)
  const middle=u+(stance*.5-since)*period
  const contact=t=>{
    const {d,yaw}=sample(clock,t)
    const look=interest(clock,t)
    const adjust=front?look*(s===-1?12:27):look*(s===1?-12:4)
    const x=toe[0]+s*(front?3:1.5)*look
    const z=toe[2]+adjust+(front?-3.4:13)
    const a=yaw-now.yaw
    const centre=1000*(d-now.d)
    return [x*cos(a)+z*sin(a)-centre*sin(now.yaw),
      z*cos(a)-x*sin(a)+centre*cos(now.yaw),a]
  }
  const from=contact(middle),to=contact(middle+period)
  const span=Math.hypot(to[0]-from[0],to[1]-from[1])
  const swing=clamp((since-stance)/(1-stance))
  const lift=sin(swing*PI)**1.48*min(1,span/112)
  const stride=smooth(0,1,swing)
  const x=mix(from[0],to[0],stride)+s*lift*(front?5.7:6.8)
  const y=lift*(front?26.2:24.7)*(1+.119*cos(swing*PI))
  const z=mix(from[1],to[1],stride)+lift*(front?6:3.3)
  const yaw=mix(from[2],to[2],stride)
  const pitch=lift*((front?.251:.197)*sin((swing-.454)*PI*1.72)-.043)
  return {...anchor,x,y,z,yaw,pitch,lift,planted:since<=stance}
}

export function pugMotion(p,t,c){
  const beat=clock(p,t,c)
  const {u,walk,back,home,turn,sign}=beat
  const now=sample(beat,u)
  const before=sample(beat,u-.144),after=sample(beat,u+.144)
  const speed=clamp(Math.abs(after.d-before.d)/.118)
  const corner=clamp((after.yaw-before.yaw)/.422,-1,1)
  const active=max(speed,Math.abs(corner))
  const sniff=interest(beat,u)
  const q=u-.24-walk
  const glance=sign*(span(q,2.587,3.259,3.842,4.965)-.617*span(u-home,1.738,2.18,2.747,3.84))
  const lift=span(q,2.188,2.97,3.817,4.567)
  const look=.49*span(u-home,4.67,5.389,6.187,7.27)-.311*span(u,.02,.211,.478,1.184)
  const paws=anchors.map((a,i)=>step(beat,now,a,i))
  return {...beat,root:root(p,now),paws,active,speed,corner,sniff,glance,lift,look,
    phaseOfStep:TAU*u/secondsPerStep,returning:u>back}
}
