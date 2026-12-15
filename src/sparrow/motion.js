import { PI, TAU, clamp, cos, sin, mix, smooth, blend, plus, sub, max, min } from '../math.js'
import {gust} from '../breeze.js'
import {wireSurface} from './perches.js'

const span=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
const point=(v,p)=>[v[0]*p,v[1]*p,v[2]*p]

// Local basis with +Z pointing from tail to beak, +Y towards the crown.
// Positive pitch tips the bill downwards, opposite the camera convention.
function basis(p,yaw=0,pitch=0,roll=0){
  const a=sin(yaw),b=cos(yaw),c=sin(pitch),d=cos(pitch),e=sin(roll),f=cos(roll)
  return {p,x:[b*f+a*c*e,d*e,-a*f+b*c*e],y:[-b*e+a*c*f,d*f,a*e+b*c*f],z:[a*d,-c,b*d]}
}
function rotate(b,[x,y,z]){
  return [0,1,2].map(i=>x*b.x[i]+y*b.y[i]+z*b.z[i])
}
function mount(b,a){
  return {p:plus(b.p,rotate(b,a.p)),x:rotate(b,a.x),y:rotate(b,a.y),z:rotate(b,a.z)}
}
function pivot(frame,at){
  frame.p=plus(frame.p,sub(at,rotate(frame,at)))
  return frame
}

// The first bird makes short crossings over the landing. Recover on the
// opposite wire, hop a half-turn, then fly back. The reverse journey banks
// to the other side. Both feet release before a change in heading.
function shuttle(wires,t){
  const a=wires[0],b=wires[2]
  if(!b)return {wire:a,sign:1}
  t%=24.61
  for(const [start,turn,sign,from,to,duration] of [
    [4.24,10.46,1,a,b,1.16],[14.52,20.68,-1,b,a,1.29]
  ]){
    if(t<start-.11)continue
    const u=(t-start)/duration
    if(u<=1+.138){
      const v=clamp(u)
      const glide=span(v,.207,.365,.523,.676)
      const fly=span(u,.001,.142,.878,1)
      const spread=span(u,-.081,.091,.92,1.109)
      // Depart on a leg impulse and flare asymmetrically on approach.
      const d=v+.139*(sin(v*TAU)*-.83+sin(v*PI)*.43)
      const progress=clamp(d)
      const curve=sin(v*PI),bow=curve*curve
      const p=blend(from.at,to.at,progress)
      p[1]+=curve*(sign===1?.42:.51)+.076*sin(v*TAU)+.022*fly*sin(6*v*PI)
      p[0]+=bow*(sign===1?.226:-.316)
      const facing=mix(from.heading,to.heading,progress)
      const yaw=facing+fly*(.243+.183*sin(TAU*v+.68*sign))
      const angle=Math.atan2(from.X[1],from.Y[1]),other=Math.atan2(to.X[1],to.Y[1])
      const bank=mix(angle,other,progress)+fly*(.127-.313*bow)
      const flutter=TAU*(t-start)*(10.36+.89*v)
      const stroke=spread*(.16+.827*sin(flutter))*(1-.92*glide)
      const jump=span(u,-.086,-.044,-.012,.023)
      const land=span(u,.989,1.016,1.033,1.12)
      return {wire:v<.51?from:to,sign,p,yaw,bank,fly,spread,stroke,jump,land,glide,
        flare:span(v,.69,.823,.95,1),dive:span(v,.251,.465,.69,.84)}
    }
    if(t<turn)return {wire:to,sign}
    if(t<turn+.227){
      const r=(t-turn)/.227
      return {wire:to,p:plus(to.at,[0,4*r*(1-r)*.061,0]),sign:r<.5?sign:-sign,
        yaw:to.heading+PI*(sign===1?0:1)+PI*smooth(.09,.91,r),turn:true}
    }
    if(t<14.41||sign===-1)return {wire:to,sign:-sign}
  }
  return {wire:a,sign:1}
}
export function track(wires,id,t,rest){
  const wire=wires[id===0?0:id===1?1:id+1]
  if(!wire)return
  if(id===0)return shuttle(wires,t)
  if(id!==2||rest>.75)return {wire,sign:id===1?-1:1}
  const phase=t%17.44
  const side=span(phase,3.42,3.639,9.178,9.402)
  const up=4*side*(1-side)
  const p=plus(wire.at,point(wire.X,min(.129,wire.room-.041)*side))
  p[1]+=up*.066
  return {wire,p,sign:1,jump:span(phase,3.29,3.375,3.412,3.463)+span(phase,9.067,9.124,9.154,9.195),
    bank:-.176*up+Math.asin(wire.X[1]),spread:up*.143}
}

export function pose(track,id,t,climate,rest){
  const {wire,sign,turn=false,stroke=0,spread=0,fly=0,land=0,jump=0,dive=0,flare=0}=track
  const root=basis([0,0,0],(track.yaw??wire.heading)+(sign<0&&!turn?PI:0),0,
    sign*(track.bank??Math.asin(wire.X[1])))
  const s=t*(1+.086*id)+id*7.835
  const awake=1-rest
  const still=1-spread
  const x=(s+.18*sin(.69*s))%10.21
  const glance=span(x,.46,.528,1.81,1.92)-.825*span(x,2.31,2.392,4.712,4.801)
    +.61*span(x,5.117,5.353,6.107,6.193)-.39*span(x,8.25,8.31,8.75,8.82)
  const feed=(s+id)%9.7
  const peck=track.peck??still*awake*(1-jump)*(turn?0:1)*max(span(feed,1.73,1.905,1.956,2.115),span(feed,2.23,2.412,2.489,2.65),span(feed,7.6,7.747,7.856,8.086))
  const side=track.side??(feed<2.17||feed>5?1:-1)*(id%2===0?1:-1)
  const scan=still*awake*(1-peck)
  const yaw=scan*(.98*glance+.098*sin(2.12*s)+.097*sin(3.691*s))
  const breath=sin(4.18*s+.15*sin(2.48*s))
  const bob=still*(.78*breath+1.16*glance*scan)
  const wind=climate.direction?gust(climate,t,wire.at[0],wire.at[2])*scan:0
  const pitch=.546*peck+.42*fly+.224*dive-.343*flare
  const bend=peck*side
  const body=mount(root,basis([4.8*bend,45+bob-9.27*peck-5.32*rest-6*jump-4*land-.9*stroke,-3.4*peck],
    .142*yaw+1.038*bend,pitch,.038*yaw-.263*bend+.027*wind))
  const swell=.058*rest+.036*clamp((13-(climate.temp??18))/12)+.009*breath
  body.x=point(body.x,1+swell)
  body.y=point(body.y,1+swell*.61)
  const head=mount(body,basis([1.8*yaw,18.1+.98*breath-2.31*rest,18.8+2.61*fly+1.6*peck],
    yaw+rest*1.49,.08+.097*glance*scan+.066*sin(2.21*s)+1.034*peck-.281*fly+.25*rest,.12*yaw))
  if(peck>.2){
    // The last few millimetres of neck flexion put the tip against the
    // line. Peck to one side of the planted toes, never through the feet.
    // On paving it picks crumbs just ahead of the feet instead.
    let target=rotate(root,[7*side,7.4,36])
    if(wire.shape){
      const [y,z]=wireSurface(wire.shape,.17,sign)
      target=rotate(root,[27.6*side,y+.2,z])
    }
    const tip=rotate(head,[0,-4.15,28])
    head.p=blend(head.p,sub(target,tip),smooth(.2,1,peck)**2)
  }
  const chirp=span((s+.08*sin(1.21*s))%3.891,.986,1.05,1.131,1.27)*scan
  const jaw=mount(head,pivot(basis([0,0,0],0,.161*chirp+.031*peck),[0,-1.67,14]))
  const blink=max(rest,span((s+.421*sin(.63*s))%4.02,.425,.473,.538,.576))
  const eyes={...head,y:point(head.y,1-.957*blink)}
  eyes.p=plus(head.p,point(head.y,1.38*.957*blink))
  const flick=span(s%4.37,.72,.79,.914,1.14)
  const tail=mount(body,pivot(basis([0,0,0],.11*yaw,
    .13*flick*scan-.142*land+.123*flare+.024*breath-.25*peck+.026*wind),[0,-5,-29]))
  const wing=k=>mount(body,pivot(basis([0,0,0],k*spread*(.093-.15*flare),.041*fly,
    k*(stroke+.079*flare+.044*spread)),[k*13,10,11]))
  const feet=mount(root,pivot(basis([0,0,0],0,.814*fly),[0,36,0]))
  return {body,head,jaw,eyes,tail,left:wing(-1),right:wing(1),feet,spread}
}
