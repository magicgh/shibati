import { cos, max, PI, sin, smooth, sqrt, TAU } from './math.js'

const span=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))

// Sunrise over Yuzhong to within a few minutes, from the day of the year.
export const sunrise=day=>6.95+.95*cos(TAU*(day-355)/365)

// Street animals keep the same night: they settle once the lanes empty and
// wake ahead of first light. The onset drifts a few minutes with the date and
// differs per animal. Everything follows the clock, including its seconds, so
// an animal first seen at three is already asleep and the settling motion
// lasts the same number of clock seconds at any playback rate.
export function bedtime(home,c){
  const day=c.index??172,cat=!!home.cat,seed=(home.phase||0)*2.3
  const drift=k=>.5*sin(day*.977+seed+k)+.5*sin(day*2.31+k*1.7)
  const onset=(cat?22.05:21.65)+.1*drift(cat?1:2)
  const rise=sunrise(day)-(cat?.95:.55)+.08*drift(cat?3:4)
  const since=((c.hour-onset)%24+24)%24,night=((rise-onset)%24+24)%24
  if(since<night)return {asleep:true,t:since*3600,night:night*3600}
  return {asleep:false,t:(since-night)*3600,until:(24-since)*3600}
}

// A cat stands, turns half round on the seat and lowers itself into a coil,
// then tucks its head, wraps its tail and closes its eyes. Once in the night
// it lifts its head, looks about and settles again. At dawn it uncoils,
// finishes the circle and sits up.
export function catSleep(b){
  const t=b.t
  if(b.asleep){
    const stir=span(t-.43*b.night,0,4,17,27)
    return {
      turn:PI*smooth(6,26,t),
      curl:.32*smooth(8,19,t)+.68*smooth(17,31,t),
      head:smooth(21,37,t)-.38*stir,
      eyes:max(.62*span(t,29,30,30.6,31.8),smooth(31,44,t))*(1-.9*span(t-.43*b.night,1,3,13,16)),
      tail:smooth(3,13,t),
      stir
    }
  }
  return {
    turn:PI+PI*smooth(9,27,t),
    curl:1-.68*smooth(7,18,t)-.32*smooth(16,25,t),
    head:1-smooth(2,11,t),
    eyes:1-smooth(0,2.6,t),
    tail:1-smooth(27,40,t),
    stir:0
  }
}

// The dog already lies on its sack. It yawns, lets its head sink, lifts it
// once more and then lays its chin between its paws with a long breath out.
// It wakes by raising its head first and yawning after.
export function dogSleep(b){
  const t=b.t
  if(b.asleep){
    const stir=span(t-.57*b.night,0,2.5,11,19)
    return {
      chin:.42*smooth(6,13,t)-.16*span(t,12.5,14.5,15.5,17.5)+.58*smooth(17,29,t)-.55*stir,
      yawn:span(t,2.2,3.3,4.6,6),
      eyes:max(.55*span(t,9,10.5,12.5,14),smooth(21,31,t))*(1-.85*span(t-.57*b.night,.5,2,8,11)),
      sigh:span(t,25,26.6,28.2,31),
      stir
    }
  }
  return {chin:1-smooth(2.2,8.5,t),yawn:span(t,9,10,11.4,12.8),eyes:1-smooth(.4,2.2,t),sigh:0,stir:0}
}

// Spherical blend of two joint frames: the head swings through the arc
// between its sitting and coiled orientations without shrinking.
function quaternion({x,y,z}){
  const trace=x[0]+y[1]+z[2]
  if(trace>0){
    const s=2*sqrt(1+trace)
    return [s/4,(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s]
  }
  // Near a half turn, start from the largest diagonal term instead.
  if(x[0]>y[1]&&x[0]>z[2]){
    const s=2*sqrt(1+x[0]-y[1]-z[2])
    return [(y[2]-z[1])/s,s/4,(y[0]+x[1])/s,(z[0]+x[2])/s]
  }
  if(y[1]>z[2]){
    const s=2*sqrt(1+y[1]-x[0]-z[2])
    return [(z[0]-x[2])/s,(y[0]+x[1])/s,s/4,(z[1]+y[2])/s]
  }
  const s=2*sqrt(1+z[2]-x[0]-y[1])
  return [(x[1]-y[0])/s,(z[0]+x[2])/s,(z[1]+y[2])/s,s/4]
}
export function turnFrame(a,b,t){
  if(t<=0)return a
  if(t>=1)return b
  const p=quaternion(a),q=quaternion(b)
  let d=p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3]
  if(d<0){for(let i=0;i<4;i++)q[i]=-q[i];d=-d}
  const angle=Math.acos(Math.min(1,d)),s=sin(angle)
  const u=s<1e-5?1-t:sin((1-t)*angle)/s,v=s<1e-5?t:sin(t*angle)/s
  let [w,x,y,z]=[0,1,2,3].map(i=>u*p[i]+v*q[i])
  const l=Math.hypot(w,x,y,z);w/=l;x/=l;y/=l;z/=l
  return {
    p:[0,1,2].map(i=>a.p[i]+(b.p[i]-a.p[i])*t),
    x:[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],
    y:[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],
    z:[2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]
  }
}
