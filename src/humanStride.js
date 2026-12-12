// One step runs from first contact of a supporting foot to first contact
// of its partner. The rear heel is already moving during double support.
// Positive pitch means rolling onto the toe. Distances are in scene metres.
import { abs, blend, clamp, cos, hypot, max, min, mix, PI, sin, smooth } from './math.js'

const incline=rise=>Math.sign(rise)*smooth(.024,.147,abs(rise))
const touch=g=>mix(-.175,g>0?.063:.394,abs(g))
const release=g=>mix(.038,g>0?.205:.47,abs(g))

// Separate the rise from the advance. The tip of the shoe clears both
// uphill nosings while the ankle travels a single, uninterrupted arc.
// Going down, carry the heel out over each lip before dropping the foot.
function swingFoot(a,b,c,t,scale,age,loaded,shoeLength){
  const first=b[1]-a[1],second=c[1]-b[1]
  const from=incline(first),to=incline(second)
  const climb=max(0,from,to),drop=max(0,-from,-to)
  // A foot leaving the last descending riser needs extra clearance as it
  // rotates from a toe-first stair landing to a heel-first level stride.
  const exit=max(0,-from)*(1-abs(to))
  const delay=.006*age+.01*loaded-.054*max(0,from)
  const u=clamp((t-.136-delay)/(.864-delay))
  const late=.204*max(0,from)
  const v=clamp((u-late)/(1-late))
  const walk=v*v*v*(10+v*(6*v-15))
  const advanceCurve=mix(walk,smooth(0,1,v),.569+.282*drop-.279*max(0,from))
  const reach=advanceCurve+.164*max(0,-to)*walk*(1-walk)
  const foot=blend(a,c,reach)
  const clear=sin(PI*u)
  const high=.061-.009*age+.004*loaded
  const low=.02-.004*age
  const level=.024+.023*(.5+.5*cos(PI*3*u))
  const lift=mix(level,climb?high:low,max(climb,drop))*clear**1.34+
    .027*exit*smooth(.36,.677,u)*(1-smooth(.708,1,u))
  const lengthA=hypot(b[0]-a[0],b[2]-a[2]),lengthB=hypot(c[0]-b[0],c[2]-b[2])
  const advance=(lengthA+lengthB)*reach
  const n1=lengthA*.5,n2=lengthA+lengthB*.5
  // The initial and final pitches match the neighbouring stance exactly.
  // Begin plantar flexion before the last point of contact leaves the tread.
  const flex=.88-.06*climb+.021*drop-.021*age
  const heel=clamp(t/(.375+delay-.022*age*climb))
  const roll=heel*(1+heel-heel*heel)
  const push=mix(release(from),flex,mix(smooth(0,1,heel),roll,.37+.63*climb))
  const settle=.812+.124*climb+.11*drop+.078*max(0,-to)
  const relax=.38+.076*drop-.027*climb-.133*exit
  const steep=drop*smooth(.163,.219,-min(first,second)/scale)
  const pitch=mix(push,touch(to),smooth(relax+delay,settle,t))+
    .089*steep*smooth(.47,.75,t)*(1-smooth(.854,1,t))
  // While the heel is still over a stair the inclined outsole must be
  // higher than the lip. Project that plane to the edge, then release the
  // constraint once the entire heel has passed it.
  function fall(edge,drop,nominal){
    const beyond=advance-edge
    const heel=shoeLength*(2.03*cos(pitch)-1)
    const clear=smooth(heel+.004,heel+.026,beyond)
    const plane=(beyond+shoeLength)*Math.tan(pitch)+lift*scale-.011
    return min(nominal,mix(clamp(plane/drop),1,clear))
  }
  foot[1]=a[1]+first*(first>=0?smooth(.001,.449,u):fall(n1,-first,smooth(.233,.662,u)))
              +second*(second>=0?smooth(.227,.65,u):fall(n2,-second,smooth(.553,1,u)))
              +lift*scale
  return {foot,reach,pitch,from,to,lengthA,lengthB}
}

function stepCycle(p,a,b,c,t,side,d){
  const {scale=1,age=.5,gear}=p
  const old=smooth(.47,.928,age),loaded=gear===4?1:0
  const {foot,reach,pitch,from,to,lengthA,lengthB}=swingFoot(a,b,c,t,scale,old,loaded,.119*scale*(p.feminine?.935:1))
  // Descending transfers the load onto the ball of the rear foot
  // sooner. A delayed heel lift would force the ankle into a deep bend.
  const raise=mix(.224,to<0?.617:.273,abs(to))
  const stance=touch(from)*(1-smooth(0,.238+.037*old,t))+
    release(to)*clamp(1+(t-1)/raise)**2
  // On shallow treads the top of the toe box projects farther forward
  // than the outsole when the heel lifts. Reserve room for the whole
  // shoe before planting it. Carry that same adjustment into toe-off.
  const required=(p.feminine?.157:.165)*scale+.006
  const back=(length,rise)=>rise>0?max(0,required-.5*length):0
  const before=back(lengthA,from),current=back(lengthB,to)
  const after=d&&d[1]>c[1]?back(hypot(d[0]-c[0],d[2]-c[2]),1):0
  const pair=(planted,moving)=>side?[moving,planted]:[planted,moving]
  return {
    foot:pair(b,foot),footPitch:pair(stance,pitch),reach,
    shoeBack:pair(current,mix(before,after,reach)),
    slope:mix(from,to,smooth(0,1,t)),
    strideA:[lengthA,b[1]-a[1]],
    strideB:[lengthB,c[1]-b[1]]
  }
}

// Keep an actual contact point of the outsole stationary while the ankle
// rotates. The front of the rubber sole curves up towards the toes.
function footRoll(p,pitch){
  const size=p.feminine?.935:1
  const pivot=(pitch>0?.119:-.117)*size
  return [0,.001+abs(sin(pitch)*pivot)-.0054*cos(pitch)*smooth(0,.18,pitch),pivot*(1-cos(pitch))]
}

// At a change of support the leading leg is straighter on descent, the
// trailing leg on ascent. Transfer weight through the ball of that foot
// without losing reach on longer strides or for shorter pedestrians.
function contactHeight(step,scale){
  if(!step)return .89
  const [length,rise]=step
  const g=incline(rise),pitch=g>0?release(g):touch(g)
  const advance=length*.5/scale+(g<0?.019:g>0?-.018:.007)
  const heelLift=abs(.118*sin(pitch))+.036*sin(pitch)+.075*(cos(pitch)-1)
    -.0054*cos(pitch)*smooth(0,.18,pitch)
  const hip=.076+heelLift+Math.sqrt(max(.01,.861**2-advance**2))-.5*abs(rise)/scale
  return min(.913,hip)
}
function hipPath(p,pose){
  const t=pose.phase%1
  const {scale,age,gear}=p
  const old=smooth(.56,.98,age)
  const g=pose.slope||0,up=max(0,g),down=max(0,-g)
  const start=contactHeight(pose.strideA,scale),end=contactHeight(pose.strideB,scale)
  const h=mix(start,end,smooth(0,1,t))
  const pulse=sin(PI*t)**2
  const flat=(.936-h)*pulse
  const lift=(.912-h)*pulse*(1.56-.56*pulse)-.006*sin(2*PI*t)
  const lower=.009*pulse-.012*sin(2*PI*t)-.002*sin(4*PI*t)
  return h+mix(mix(flat,lift,up),lower,down)-.009*old-(gear===4?.009:0)
}

export { footRoll, hipPath, stepCycle }
