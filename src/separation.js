import { streetFrame } from './residentFrame.js'
import {platformAt,onBelt,riderPose,beltAdvance} from './transport.js'
import {carryPedestrian} from './live/support.js'
import {distanceSq,near} from './terrain.js'
import { abs, clamp, cos, max, min, mix, sin, smooth } from './math.js'

const acrossX=(p,d)=>p.streetAngle?d*cos(p.streetAngle):d
const acrossZ=(p,d)=>p.streetAngle?-d*sin(p.streetAngle):0

// One body and, where needed, separate circles for carried objects. A porter
// has room to pass shoulder to shoulder even with a basket at each end.
function footprint(p,pose,offset,turn,lean){
  const x=pose.center[0]+acrossX(p,offset),z=pose.center[2]+acrossZ(p,offset),scale=p.scale
  const circles=[{x,z,r:(p.gear===1?.399:.354)*scale}]
  if(p.gear===3||p.gear===4){
    const c=cos(pose.heading+turn)*scale,s=sin(pose.heading+turn)*scale
    function extra(u,v,r,level){
      circles.push({x:x+u*c+v*s,z:z+v*c-u*s,r:r*scale,level})
    }
    if(p.gear===3){
      const radius=p.alley?.462+.043*p.variant:.508+.084*p.variant
      extra(-.073+lean*.91,.202,radius+.036,'high')
    }
    else for(const [u,,v] of pose.loads)extra(u,v,.267,'low')
  }
  return circles
}

function clearOf(x,z,r,circles,level){
  for(const b of circles){
    if(level&&b.level&&b.level!==level)continue
    if((x-b.x)**2+(z-b.z)**2<(r+b.r)**2)return false
  }
  return true
}

export function crowdClear(crowd,x,z){
  for(const c of crowd){
    // The swinging foot can extend past the torso on a crossing stride.
    const clearance=c.r+(c.level?.235:.31)
    if((x-c.x)**2+(z-c.z)**2<clearance**2)return false
  }
  return true
}

// The viewer can walk up inside a pedestrian's clearance. Let that
// pedestrian keep stepping away instead of freezing in front of them.
function receding(a,disks,eye){
  const was=a.disks
  if(!was||was===disks||was.length!==disks.length)return false
  return disks.every((c,i)=>crowdClear([c],eye.x,eye.z)||
    (eye.x-c.x)**2+(eye.z-c.z)**2>(eye.x-was[i].x)**2+(eye.z-was[i].z)**2+1e-6)
}

function fits(a,disks,agents,eye){
  if(!crowdClear(disks,eye.x,eye.z)&&!receding(a,disks,eye))return false
  for(const b of agents){
    if(a===b||abs(disks[0].z-b.disks[0].z)>2.6||abs(disks[0].x-b.disks[0].x)>2.6)continue
    for(const d of disks)if(!clearOf(d.x,d.z,d.r,b.disks,d.level))return false
  }
  return true
}

const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const forwardSpeed=a=>cos(a.base.heading)*a.person.pace*(a.base.cadence??1)*a.base.strideB[0]*a.speed

function fitsLane(walker,person,x,z){
  if(!walker.valid(x,z,.337))return false
  if(person.gear!==3)return true
  const rim=person.alley?.55:.665
  return walker.region(x-rim,z)&&walker.region(x+rim,z)
}

// Preview new obstacles down the path before a foot has already landed.
// A zero lateral offset still has to respect the outline of a recent edit.
function hitsEdit(w,x,z,r){
  for(const list of [w.editedSolids,w.movingSolids]){
    if(!list?.length)continue
    for(const shape of near(list,x,z,r))if(distanceSq(shape,x,z,null,r*r)<r*r)return true
  }
  return false
}
function detour(a,walker,goal,gait){
  const w=walker.w
  if(!w.editedSolids?.length&&!w.movingSolids?.length)return goal
  const [x,,z]=a.base.center
  const forward=cos(a.base.heading)
  const ahead=sign=>walker.own?hitsEdit(w,...walker.own(x+goal,z+sign*forward),.319):
    hitsEdit(w,x+goal,z+sign*forward,.319)
  if(!ahead(0)&&!ahead(.28)&&!ahead(.58)&&!ahead(.91)&&!ahead(1.28))return goal
  const steps=[a.base,...[.27,.54,.84,1.14].map(t=>gait(a.person,a.clock+t))]
  let cost=Infinity,best=goal
  for(let i=-13;i<=13;i++){
    const shift=i*.116
    if(steps.some(p=>!fitsLane(walker,a.person,p.center[0]+shift,p.center[2])))continue
    const score=abs(shift-goal)+abs(shift-a.offset)*.73+(shift*forward>0?.035:0)
    if(score<cost){cost=score;best=shift}
  }
  return best
}

// Move sideways across the current tread. Plan ahead to the likely meeting
// point, favouring the outside of the walking lane when both sides are clear.
function passingOffset(a,agents,walker,eye,gait){
  const {base,person,clock,offset}=a
  const [x,,z]=base.center,dz=eye.z-z
  const near=person.gear===4?1.68:1.16
  const spacing=person.gear===3?(person.alley?.884:.979):person.gear===4?.886:.788
  const closing=forwardSpeed(a)-walker.speedZ
  const crossing=abs(closing)>.06?dz/closing:Infinity
  if(abs(dz)>near&&(crossing<0||!Number.isFinite(crossing)||abs(dz)>near+abs(closing)*1.62)){
    a.side=0
    return 0
  }
  const ahead=abs(dz)<near?0:min(1.57,max(0,crossing))
  const predicted=ahead?gait(person,clock+ahead):base
  const future=predicted.center
  const px=eye.x+clamp(walker.speedX*ahead,-.64,.64)
  const delta=px-future[0]
  if(abs(delta)>(person.gear===4?1.53:spacing+.117)&&abs(offset)<.02){
    a.side=0
    return 0
  }
  // Look a tread beyond the meeting point. A meter box or planter on the
  // next riser must not lure a pedestrian into a gap too narrow to exit.
  const exitZ=eye.z+Math.sign(cos(base.heading))*.24
  const preview=abs(walker.speedZ)<.15&&abs(dz)<near+.6&&walker.region(future[0],exitZ)
  let score=Infinity,target=0,side=0
  for(const sign of [-1,1]){
    // A carrying pole sweeps sideways as the route bends across a landing.
    let gap=spacing
    if(person.gear===4){
      for(const {heading,loads} of [base,predicted])for(const [u,,v] of loads){
        const reach=.267-sign*(u*cos(heading)+v*sin(heading))
        gap=max(gap,.334+reach*person.scale)
      }
    }
    let d=sign*clamp(sign*delta+gap,0,1.42)
    while(abs(d)>.015){
      if(fitsLane(walker,person,x+d,z)&&fitsLane(walker,person,future[0]+d,future[2])
        &&(!preview||fitsLane(walker,person,future[0]+d,exitZ)))break
      d=approach(d,0,.082)
    }
    let cost=abs(d)+max(0,gap-(d-delta)*sign)*9
    if(sign*cos(base.heading)>0)cost+=.23
    if(a.side&&sign!==a.side)cost+=.48
    if(abs(dz)<near&&(x+offset-eye.x)*sign<-.235)cost+=3.65
    for(const b of agents){
      if(a===b)continue
      const c=b.disks[0]
      if(abs(c.z+forwardSpeed(b)*ahead-future[2])<1.68&&abs(c.x-future[0]-d)<.94)cost+=3
    }
    if(cost<score){score=cost;target=d;side=sign}
  }
  a.side=side
  return target
}

// Give the opposite lane room when someone else has stepped out to pass.
// Walkers in the same lane keep their order instead of overtaking in a queue.
function shareLane(a,agents,walker,eye,goal){
  const [x,,z]=a.base.center,forward=cos(a.base.heading)
  const umbrella=a.person.gear===3
  let tilt=umbrella&&a.side?forward*a.side*.166:0
  for(const b of agents){
    if(a===b||forward*cos(b.base.heading)>=0)continue
    const dz=b.disks[0].z-z,bx=b.disks[0].x
    if(abs(dz)>2.4||abs(x+goal-bx)>1.72||dz*forward< -1.3)continue
    const side=Math.sign(x-b.base.center[0])||-Math.sign(forward)
    if(umbrella&&(!a.side||abs(eye.x-x)>1.15||abs(eye.z-z)>1.85))tilt=side*forward*.168
    const gap=(umbrella||b.person.gear===3)?1.035:.884
    const needed=bx+side*gap-x
    if((needed-goal)*side<=0)continue
    if(abs(eye.z-z)<1.94&&abs(eye.x-x-needed)<.83)continue
    const d=clamp(needed,-1.34,1.34)
    if(fitsLane(walker,a.person,x+d,z))goal=d
  }
  return {goal,tilt}
}

function position(a,pose,offset,turn){
  a.base=pose
  a.offset=offset
  a.turn=turn
  a.disks=footprint(a.person,pose,offset,turn,0)
}

// At each end of a circuit the path crosses the plaza sideways. An x-only
// sidestep would trap walkers against a viewer standing on that turning arc.
// Pick a shorter or longer turn before reaching the flat, retaining that arc
// until both feet leave so a moving viewer never drags a planted foot.
function turnsFor(p,walker){
  const path=p.path
  if(!p.circuit||p.streetAngle||p.district||path.length%2||abs(path[0][2]-path.at(-1)[2])>1)return []
  const turns=[]
  for(const sign of [1,-1]){
    const [x,,z]=path[(sign>0?path.length:path.length/2)-2]
    const flat=walker.region(x,z)
    if(!flat||flat.steps)continue
    const length=sign>0?flat.z2-z:z-flat.z1
    turns.push({x,z,sign,length,path})
  }
  return turns
}

function chooseTurn(a,eye,z){
  for(const t of a.turns){
    const {x,sign,length,path}=t
    const near=abs(z-t.z)<length+1.3
    if(near===t.near)continue
    t.near=near
    if(!near){
      if(t.bent)a.person.path=path
      t.bent=false
      continue
    }
    const along=(eye.z-t.z)*sign
    if(abs(eye.x-x)>1.82||abs(along)>1.6)continue
    const margin=a.person.gear===4?1.45:a.person.gear===3?1.07:.867
    const limit=length*.62
    const d=along<max(.4,limit-margin)?clamp(along+margin,0,limit):min(0,along-margin-.28)
    if(abs(d)<.01)continue
    t.bent=true
    a.person.path=path.map(([u,y,v])=>[u,y,v+d*sign*clamp(1-(v-t.z)*sign/length)])
  }
}

function spawn(scene,time,eye,gait){
  const agents=[]
  const previous=scene.motion
  const elapsed=previous?time-previous.time:Infinity
  for(const person of scene.people){
    const turns=turnsFor(person,scene.walker)
    const a={person:{...person},turns,clock:time,side:0,velocity:0,speed:1,plant:0,lift:0,land:0,lean:0}
    // Preserve the planted foot through weather and layer refreshes. A new
    // coat may also bring a new umbrella, so recheck the actual outline.
    if(elapsed>=0&&elapsed<=.55){
      const prior=previous.agents.find(q=>person.edited?q.person.residentId===person.residentId:
        q.person.path===person.path||q.turns[0]?.path===person.path)
      if(prior&&prior.person.pace===person.pace&&prior.person.arrival===person.arrival&&
        (prior.person.path===person.path||prior.turns[0]?.path===person.path)){
        const kept={...prior,person:{...person,path:prior.person.path},clock:prior.clock+elapsed}
        const pose=gait(kept.person,kept.clock)
        const disks=footprint(person,pose,kept.offset,kept.turn,kept.lean)
        if(fits(kept,disks,agents,eye)&&!disks.some(d=>hitsEdit(scene.walker.w,d.x,d.z,.309))){
          kept.base=pose
          kept.disks=disks
          agents.push(kept)
          continue
        }
      }
    }
    // A date change can place the first step directly underneath the viewer.
    // Choose an unoccupied phase before drawing the new profile.
    for(let i=0;i<person.path.length;i++){
      a.clock=time-i/person.pace
      chooseTurn(a,eye,gait(person,a.clock).center[2])
      position(a,gait(a.person,a.clock),0,0)
      if(fits(a,a.disks,agents,eye)&&clearOf(eye.x,eye.z,.91,a.disks)
        &&!a.disks.some(c=>hitsEdit(scene.walker.w,c.x,c.z,c.level?.158:.309)))break
    }
    agents.push(a)
  }
  return {people:scene.people,time,agents,edits:scene.walker.w.editedSolids}
}

// Replacing a distant walker must not re-run collision placement on their
// neighbours. In particular, someone currently yielding on a narrow tread
// must retain the same planted foot, offset, clock and turn.
export function exchangeWalks(scene,next,time,eye,gait){
  const state=scene.motion
  if(state&&state.people===scene.people&&time>=state.time&&time-state.time<=.55){
    for(let i=0;i<next.length;i++){
      if(next[i]===scene.people[i])continue
      const p=next[i],a=state.agents[i]
      const base=gait(p,state.time),disks=footprint(p,base,0,0,0)
      if(!fits(a,disks,state.agents,eye)||disks.some(d=>hitsEdit(scene.world,d.x,d.z,.316))){
        next[i]=scene.people[i]
        continue
      }
      state.agents[i]={person:{...p},turns:turnsFor(p,scene.walker),clock:state.time,
        side:0,velocity:0,speed:1,plant:0,lift:0,land:0,lean:0,offset:0,turn:0,base,disks}
    }
    state.people=next
  }
  scene.people=next
}

function passenger(a,walker,agents,eye,gait,dt){
  const ride=carryPedestrian(walker.w,a,dt)
  if(!ride)return false
  const {at,heading,deck}=ride
  const p=a.base,[x,y,z]=at
  const stop={...p,heading,center:at,phase:.5,slope:0,riding:1,reach:0,
    foot:p.foot.map(()=>[x,y,z]),footYaw:[heading,heading],footPitch:[0,0],
    shoeBack:[0,0],strideA:[0,0],strideB:[0,0]}
  const disks=footprint(a.person,stop,0,0,0)
  if(!walker.valid(x,z,.288,deck)||!fits(a,disks,agents,eye)){
    a.leave=deck;a.boarded=null
    return false
  }
  position(a,stop,0,0)
  a.plant=a.land=a.lift=a.velocity=0
  if(ride.exit){
    // Resolve the nearest footfall on the same route. A moving walkway
    // can deliver a pedestrian many steps past their boarding position.
    let best=Infinity,next=a.clock
    const maxSteps=a.person.path.length
    for(let k=0;k<maxSteps;k++){
      const t=a.clock+k/a.person.pace
      const q=gait(a.person,t),[i,j,l]=q.center
      const score=(i-x)**2+(j-y)**2+(l-z)**2+.18*(1-cos(q.heading-heading))
      if(score<best){best=score;next=t}
      if(best<.008)break
    }
    const coarse=next
    for(let j=-12;j<=12;j++){
      const t=coarse+j/(12*a.person.pace)
      const q=gait(a.person,t),[i,v,l]=q.center
      const score=(i-x)**2+(v-y)**2+(l-z)**2+.18*(1-cos(q.heading-heading))
      if(score<best){best=score;next=t}
    }
    a.leave=deck;a.boarded=null
    a.clock=next
    const center=gait(a.person,next).center
    const cross=acrossX(a.person,x-center[0])+acrossZ(a.person,z-center[2])
    a.offset=a.plant=a.land=a.lift=cross
    a.base={...stop,center:[x-acrossX(a.person,cross),y,z-acrossZ(a.person,cross)]}
  }
  return true
}

function passingPlan(a,agents,walker,eye,gait,deck){
  const {person,base,offset}=a
  const {goal:target,tilt}=deck?{goal:deck.x-base.center[0],tilt:0}:
    shareLane(a,agents,walker,eye,passingOffset(a,agents,walker,eye,gait))
  const goal=deck?target:detour(a,walker,target,gait)
  const dz=eye.z-base.center[2],closing=forwardSpeed(a)-walker.speedZ
  const contact=person.gear===4?1.45:person.gear===3?1.08:.64
  const inPath=abs(eye.x-a.disks[0].x)<a.disks[0].r+.362
  const urgent=(abs(goal-offset)>.26&&abs(dz)<contact+abs(closing)*.68&&dz*closing>=0)||
    (inPath&&abs(dz)<contact+.13)
  return {goal,tilt,urgent}
}

function sidePlan(a,agents,walker,eye,gait){
  const {subject,others,pavement,view,predict}=streetFrame(a,agents,walker,eye,gait)
  const plan=passingPlan(subject,others,pavement,view,predict,null)
  a.side=subject.side
  return plan
}

function step(a,agents,walker,eye,gait,dt){
  if(walker.w.carriers?.length&&passenger(a,walker,agents,eye,gait,dt))return
  const {person,base,offset}=a
  const normal=person.streetAngle
  if(person.district){
    // The lane normal turns with the route. Unwrap the direction modulo
    // half a turn to keep the sidestep continuous on the return journey.
    const d=base.heading-person.streetAngle
    person.streetAngle+=clamp(.5*Math.atan2(sin(2*d),cos(2*d)),-1.75*dt,1.75*dt)
  }
  chooseTurn(a,eye,base.center[2])
  const deck=!person.streetAngle&&platformAt(walker.w.platforms,base.center[0]+offset,base.center[2])
  const riding=deck&&onBelt(deck,base.center[2])&&cos(base.heading)*deck.speed>0
  const {goal,tilt,urgent}=person.streetAngle?sidePlan(a,agents,walker,eye,gait):
    passingPlan(a,agents,walker,eye,gait,deck)
  const climb=person.district?max(0,base.slope)*(.105+.135*person.age+(person.gear===4?.073:0)):0
  const speed=approach(a.speed,abs(goal-offset)>.18?1.16:1-climb,dt*2.6)
  const remaining=max(dt,(1-base.phase%1)/(person.pace*(base.cadence??1)*speed))
  let velocity=approach(a.velocity,clamp((goal-offset)*5,-1.16,1.16),4.8*dt)
  // Move the torso only as far as the planted leg can reach before the
  // next footfall. A blocked gait still needs a small lateral recovery step.
  if(!urgent&&a.speed>.32){
    const side=a.plant-offset
    velocity=clamp(velocity,min(0,(side-.222)/remaining),max(0,(side+.222)/remaining))
  }
  const shift=offset+velocity*dt
  const turn=approach(a.turn,velocity*.21*cos(base.heading-(person.streetAngle||0)),dt*1.28)
  const lean=approach(a.lean,tilt,dt*.54)
  const elapsed=riding?beltAdvance(deck,base.center[2],person,a.clock,dt,gait):dt*speed
  const next=gait(person,a.clock+elapsed)
  const accept=(pose,d,yaw,canopy=lean)=>{
    if((abs(d)>.001||person.edited||person.district)&&
      !walker.valid(pose.center[0]+acrossX(person,d),pose.center[2]+acrossZ(person,d),.315))return false
    const disks=footprint(person,pose,d,yaw,canopy)
    if(disks.some(c=>hitsEdit(walker.w,c.x,c.z,c.level?.173:.313)))return false
    if(!fits(a,disks,agents,eye))return false
    a.disks=disks
    a.base=pose
    a.offset=d
    a.turn=yaw
    a.lean=canopy
    return true
  }
  if(accept(next,shift,turn)||accept(next,shift,a.turn,a.lean)){
    a.clock+=elapsed
    a.speed=speed
  }else{
    // A sudden change of direction can remove the forward gap mid-step.
    // Keep taking the lateral step, then resume from the same tread.
    if(!accept(base,shift,turn)&&!accept(base,shift,a.turn,a.lean)&&accept(next,offset,a.turn,a.lean)){
      a.clock+=elapsed
      a.speed=speed
    }else{
      a.speed=.12
      // Turning the lane normal swings a sidestepped body around its route.
      // While that is blocked, keep the old normal and only step sideways.
      if(person.streetAngle!==normal){
        person.streetAngle=normal
        accept(base,shift,a.turn,a.lean)
      }
    }
  }
  a.velocity=(a.offset-offset)/dt

  // Keep the supporting foot planted and steer the lifted foot towards
  // its next contact. Each unmodified y coordinate still belongs to gait().
  if(a.base.swing!==base.swing){
    a.lift=a.plant
    a.plant=a.land
  }
  const reach=.222+.38*(1-a.base.phase%1)
  const planned=approach(a.plant,goal,.429)
  a.land=clamp(approach(a.land,planned,dt*1.51),a.offset-reach,a.offset+reach)
  a.plant=clamp(a.plant,a.offset-.227,a.offset+.227)
}

function poseFor(a,time){
  const p=a.base
  if(!a.offset&&!a.turn&&!a.plant&&!a.lift&&!a.lean)return p
  const t=p.phase%1
  const foot=p.foot.map(([x,y,z],i)=>{
    const dx=i===p.swing?mix(a.lift,a.land,p.reach??smooth(0,1,t)):a.plant
    return [x+acrossX(a.person,dx),y,z+acrossZ(a.person,dx)]
  })
  return {...p,center:[p.center[0]+acrossX(a.person,a.offset),p.center[1],
    p.center[2]+acrossZ(a.person,a.offset)],foot,
    heading:p.heading+a.turn,canopyLean:a.lean,seconds:time}
}

export function pedestrianPoses(scene,time,eye,gait){
  const walker=scene.walker
  if(!walker)return scene.people.map(p=>gait(p,time))
  let state=scene.motion
  if(!state||scene.people!==state.people||time<state.time||time-state.time>.55){
    state=scene.motion=spawn(scene,time,eye,gait)
  }
  if(state.edits!==walker.w.editedSolids){
    state.edits=walker.w.editedSolids
    for(const a of state.agents){
      if(a.boarded&&!walker.w.carriers?.includes(a.boarded))a.boarded=null
      if(a.leave&&!walker.w.carriers?.includes(a.leave))a.leave=null
      if(a.disks.some(d=>hitsEdit(walker.w,d.x,d.z,.31))){
        for(let k=0;k<a.person.path.length;k++){
          const clock=a.clock-k/a.person.pace
          const p=gait(a.person,clock)
          const disks=footprint(a.person,p,0,0,0)
          if(disks.some(d=>hitsEdit(walker.w,d.x,d.z,.31))||!fits(a,disks,state.agents,eye))continue
          a.clock=clock
          position(a,p,0,0)
          break
        }
      }
    }
  }
  const {agents}=state
  const elapsed=time-state.time,n=Math.ceil(elapsed/.04)
  for(let i=0;i<n;i++){
    for(const a of agents)step(a,agents,walker,eye,gait,elapsed/n)
  }
  state.time=time
  walker.crowd=agents.flatMap(a=>a.disks)
  return agents.map(a=>{
    const pose=poseFor(a,time)
    return walker.w.platforms?.length?riderPose(walker.w.platforms,pose,time):pose
  })
}
