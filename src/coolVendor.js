import { print, seller } from './wardrobe.js'
import { humanGroup } from './figure.js'
import { at, basis, bone, compose, forearm, humerus, shin, solve, thigh } from './humanRig.js'
import { PI, TAU, blend, cos, cross, dot, floor, hypot, plus, rng, sin, smooth, sub, times, unit } from './math.js'

const profiles=new WeakMap()
const stand=.71

// Keep one face and set of clothes through each shift. Only scalar fields
// go to the mesh worker. The apron is separate from the street wardrobe.
function profile(seed,layer){
  const r=rng(seed),pick=a=>a[floor(r(0,a.length))]
  const feminine=r()<.67,age=r(.64,.988),coat=layer===3,jacket=layer>=2
  const hair=age>.81?pick([0x5a554e,0x706b63,0x413b35]):pick([0x30241d,0x1e1916,0x352d25])
  const person={
    vendor:true,role:seller,feminine,age,hair,jacket,coat,warm:layer===0,gear:0,
    footwear:layer===0?'sandal':'cloth',cut:layer===0?'crop':'wide',
    variant:r(),style:feminine?pick([4,5]):pick([2,3]),
    hairStyle:feminine?pick([1,3,3,3]):pick([0,1,2,3]),
    glasses:r()<(age>.8?.5:.27),cap:!feminine&&r()<.31,
    motif:coat?0:feminine?pick([0,2,3,3]):pick([1,2,3,4]),
    scale:feminine?r(.926,.973):r(.965,1.019),build:r(.925,1.116)+(coat?.058:0),
    skin:pick([0xbc8060,0xcf9876,0xc38c6b,0xb97c59,0xc18a67]),
    pants:pick([0x403a32,0x36363d,0x35445a,0x35383a,0x464538]),
    shirt:pick(jacket?[0x555246,0x703c34,0x4e5361,0x68414b,0x4b4c46]:
      feminine?[0xb27e7c,0x769092,0x933c3b,0xa58f86,0x748498]:[0xb1ab97,0x738b98,0xcbbea6,0x81897c]),
    trim:pick([0x7a4131,0x674536,0x49382a]),
    apron:pick([0x395976,0x36534a,0x844137,0x374b61,0x4b5554,0x897051]),
    floral:feminine&&(coat||r()<.43)
  }
  // The street wardrobe's hat shapes, chosen without another random draw.
  person.hat=person.cap?person.warm&&person.variant<.5?'straw':'cap':''
  const {apron,shirt}=person
  person.pattern=jacket?print.twill:person.floral?print.linen:feminine?
    person.motif===2?print.pindot:print.flower:person.motif===2?print.stripes:print.gingham
  if(person.floral)person.apron=0xc9b89f
  else if(hypot((shirt>>16)-(apron>>16),((shirt>>8)&255)-((apron>>8)&255),(shirt&255)-(apron&255))<72){
    person.apron=(shirt>>16)>(shirt&255)?0x35516b:0x824335
  }
  return person
}

// Align the back of each hand with its palm rotation, without twisting
// the upper arm. Its fingers run down the local y-axis, thumb along +z.
function palm(wrist,forward,sign,pronation,brush){
  const y=times(unit(forward),-1)
  const out=blend([1-pronation,sign*pronation,0],[0,0,sign],brush)
  const x=unit(sub(out,times(y,dot(out,y))))
  return {p:wrist,x,y,z:cross(x,y)}
}
function wristwatch(bones,elbow,wrist,hour){
  const x=unit(sub(wrist,elbow)),out=bones.hand1.x
  const z=unit(sub(out,times(x,dot(x,out))))
  const watch=bones.watch={p:sub(wrist,times(x,.012)),x,y:cross(z,x),z}
  bones.watchHour=compose(watch,basis([0,0,0],0,0,hour*TAU/12))
  bones.watchMinute=compose(watch,basis([0,0,0],0,0,hour*TAU))
}

// All targets are in the vendor's local, unscaled metres. Only the rag is
// fixed in the cart's frame. Neither gaze nor movement tracks the camera.
function frame(person,center,heading,t,hour,cartRise=0){
  const {scale,build,age,feminine,variant}=person
  const cycle=t*(.94+.13*variant)+variant*41.3
  const u=cycle%31.7
  const beat=(a,b,c,d)=>smooth(a,b,u)*(1-smooth(c,d,u))
  const reach=beat(2.42,3.58,5.41,6.52)
  const lean=beat(2.02,3.39,5.49,6.89)
  const down=beat(1.37,2.57,5.23,6.72)
  const tuck=beat(10.39,11.29,12.13,13.24)
  const drop=beat(15.09,16.28,21.84,23.23)
  const check=beat(18.01,19.06,20.74,21.69)
  const glance=beat(18.3,19.08,20.51,21.21)
  const rest=beat(24.56,25.86,28.24,29.83)
  const breath=sin(1.51*cycle+.32*sin(.77*cycle))
  const shift=.8*sin(.55*cycle)+.2*sin(1.19*cycle)
  const sway=.022*shift-.024*lean+.016*rest
  const bones={}
  const hip=bones.hip=basis([sway,.925+.002*breath-.011*lean-.005*rest,-.041-.01*lean],
    .029*shift-.035*lean,0,.017*shift)
  const body=bones.body=basis(hip.p,
    .053*sin(.331*cycle)-.095*lean+.103*check,
    .04+.055*age+.007*breath+.156*lean+.057*check,-.027*shift+.039*lean)
  const scan=.19*sin(.63*cycle)+.081*sin(1.14*cycle)+.36*rest-.25*beat(8.2,8.8,9.6,10.4)
  const yaw=scan*(1-.92*down-.93*glance)-.412*down-.142*glance
  const pitch=-.029+.042*sin(.71*cycle)+.571*down+.679*glance+.355*tuck
  bones.head=compose(body,basis([.003,.609+.0016*breath,.035*age+.015],yaw,pitch,.019*shift-.043*down))
  const shoulder=(feminine?.16:.18)*(.58+.42*build)
  const hips=.089*(.73+.27*build)
  for(let i=0;i<2;i++){
    const s=2*i-1
    // Keep the ball of the foot planted even while easing a heel up.
    const heel=i?0:.092*rest
    const shoe=bones['shoe'+i]=basis([s*.107,.002+.119*sin(heel),-s*.028],s*.119,heel)
    const ankle=at(shoe,[0,.075,-.036]),top=at(hip,[s*hips,0,-.007])
    const knee=solve(top,ankle,thigh,shin,[s*.093,0,1])
    bones['thigh'+i]=bone(top,knee,thigh)
    bones['shin'+i]=bone(knee,ankle,shin,thigh)

    const joint=at(body,[s*shoulder,.382,-.003])
    let wrist,forward,turn
    if(!i){
      // Brush the pocket welt, then wipe the fingertips on the folded
      // cloth at the back edge. Approach from above to clear the lip.
      const idle=at(hip,[-.208+.009*shift-.036*drop,-.056+.012*breath-.057*drop,.21+.015*shift-.143*drop])
      const depth=.193+.062*(build-1)+(person.coat?.018:person.jacket?.01:0)
      const brush=at(hip,[-.126+.016*sin(5*cycle),.069+.003*cos(5*cycle),depth])
      const rag=times([-.229+.012*sin(5.34*cycle),.8796+cartRise,stand-.399+.014*sin(6.3*cycle)],1/scale)
      // The longest finger's last knuckle varies with hand size and curl.
      rag[1]+=.317*(.074+.081*(feminine?.956:1))+.0294*(.874+.161*sin(variant*17.3))
      wrist=blend(blend(idle,brush,tuck),rag,reach)
      wrist[1]+=.119*sin(PI*reach)
      forward=blend(blend([.124,-.814-.16*drop,.55-.35*drop],[.924,-.338,.173],tuck),[.051,-.317,.947],reach)
      turn=.273+.68*reach-.157*drop
    }else{
      wrist=blend(at(hip,[.174+.01*breath,.047+.017*shift-.061*rest,.243-.029*rest]),
        at(body,[.038,.255,.319]),check)
      forward=blend([-.37,-.68,.626],[-.928,.239,.287],check)
      turn=.39+.61*check
    }
    const elbow=solve(joint,wrist,humerus,forearm,[s*.531,-1,-.72+.34*check*i])
    bones['upper'+i]=bone(joint,elbow,humerus)
    bones['lower'+i]=bone(elbow,wrist,forearm,humerus)
    bones['hand'+i]=palm(wrist,forward,s,turn,i?0:tuck)
    if(i)wristwatch(bones,elbow,wrist,hour)
  }
  const turn=basis(center,heading)
  for(const k in bones){
    const b=bones[k]
    bones[k]=compose(turn,{p:times(b.p,scale),x:times(b.x,scale),y:times(b.y,scale),z:times(b.z,scale)})
  }
  const blinkTime=cycle%(3.42+1.81*variant)
  const blink=smooth(0,.083,blinkTime)*(1-smooth(.107,.207,blinkTime))
  bones.lids={...bones.head,blink}
  return {center,bones}
}

// Called after walking actors only while this cart is trading. The same rig,
// light and two sole-shadow slots are used as for a single pedestrian.
export function coolVendor(state,cart,t,eye){
  const {world,feet,soles}=state
  if(!cart||feet.length>=18)return
  const {angle,pos,groundY=pos[1]}=cart
  const center=plus(pos,[stand*sin(angle),groundY-pos[1],stand*cos(angle)])
  const distance=hypot(center[0]-eye.x,center[1]+1-eye.y,center[2]-eye.z)
  if(distance>35)return
  const {index,hour,temp,rain}=state.sky.climate
  const layer=temp<13?3:temp<19||rain>.28&&temp<22?2:temp<24?1:0
  const shift=hour<11?0:hour<14?1:hour<18?2:3
  const seed=state.visit^Math.imul(index+1,0x9e3779b1)^Math.imul(shift,0x71bce549)
  let item=profiles.get(state)
  if(!item||item.seed!==seed||item.layer!==layer){
    item={seed,layer,person:profile(seed,layer)}
    profiles.set(state,item)
  }
  const person=item.person
  const pose=frame(person,center,angle+PI,t,hour+(state.clockSecond||0)/3600,pos[1]-groundY)
  const group=humanGroup(person,pose,distance,world.lamps,state.gpuSkin,t)
  world.groups.push(group)
  feet.push([...center,person.scale])
  soles.push(...group.soles)
  return group
}
