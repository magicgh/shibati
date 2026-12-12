import { abs, clamp, cos, max, min, mix, sin, smooth } from './math.js'

// One body and, where needed, separate circles for carried objects. A porter
// has room to pass shoulder to shoulder even with a basket at each end.
function footprint(p,pose,offset,turn,lean){
  const x=pose.center[0]+offset,z=pose.center[2],scale=p.scale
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

function fits(a,disks,agents,eye){
  if(!crowdClear(disks,eye.x,eye.z))return false
  for(const b of agents){
    if(a===b||abs(disks[0].z-b.disks[0].z)>2.6||abs(disks[0].x-b.disks[0].x)>2.6)continue
    for(const d of disks)if(!clearOf(d.x,d.z,d.r,b.disks,d.level))return false
  }
  return true
}

const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const forwardSpeed=a=>cos(a.base.heading)*a.person.pace*a.base.strideB[0]*a.speed

function fitsLane(walker,person,x,z){
  if(!walker.valid(x,z,.337))return false
  if(person.gear!==3)return true
  const rim=person.alley?.55:.665
  return walker.region(x-rim,z)&&walker.region(x+rim,z)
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
  if(!p.circuit||path.length%2||abs(path[0][2]-path.at(-1)[2])>1)return []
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
  for(const person of scene.people){
    const turns=turnsFor(person,scene.walker)
    const a={person:{...person},turns,clock:time,side:0,velocity:0,speed:1,plant:0,lift:0,land:0,lean:0}
    // A date change can place the first step directly underneath the viewer.
    // Choose an unoccupied phase before drawing the new profile.
    for(let i=0;i<person.path.length;i++){
      a.clock=time-i/person.pace
      chooseTurn(a,eye,gait(person,a.clock).center[2])
      position(a,gait(a.person,a.clock),0,0)
      if(fits(a,a.disks,agents,eye)&&clearOf(eye.x,eye.z,.91,a.disks))break
    }
    agents.push(a)
  }
  return {people:scene.people,time,agents}
}

function step(a,agents,walker,eye,gait,dt){
  const {person,base,offset}=a
  chooseTurn(a,eye,base.center[2])
  const {goal,tilt}=shareLane(a,agents,walker,eye,passingOffset(a,agents,walker,eye,gait))
  const speed=approach(a.speed,abs(goal-offset)>.18?1.16:1,dt*2.6)
  const remaining=max(dt,(1-base.phase%1)/(person.pace*speed))
  let velocity=approach(a.velocity,clamp((goal-offset)*5,-1.16,1.16),4.8*dt)
  // Move the torso only as far as the planted leg can reach before the
  // next footfall. A blocked gait still needs a small lateral recovery step.
  const dz=eye.z-base.center[2],closing=forwardSpeed(a)-walker.speedZ
  const contact=person.gear===4?1.45:person.gear===3?1.08:.64
  const inPath=abs(eye.x-a.disks[0].x)<a.disks[0].r+.362
  const urgent=(abs(goal-offset)>.26&&abs(dz)<contact+abs(closing)*.68&&dz*closing>=0)||
    (inPath&&abs(dz)<contact+.13)
  if(!urgent&&a.speed>.32){
    const side=a.plant-offset
    velocity=clamp(velocity,min(0,(side-.222)/remaining),max(0,(side+.222)/remaining))
  }
  const shift=offset+velocity*dt
  const turn=approach(a.turn,velocity*.21*cos(base.heading),dt*1.28)
  const lean=approach(a.lean,tilt,dt*.54)
  const next=gait(person,a.clock+dt*speed)
  const accept=(pose,d,yaw,canopy=lean)=>{
    if(abs(d)>.001&&!walker.valid(pose.center[0]+d,pose.center[2],.315))return false
    const disks=footprint(person,pose,d,yaw,canopy)
    if(!fits(a,disks,agents,eye))return false
    a.disks=disks
    a.base=pose
    a.offset=d
    a.turn=yaw
    a.lean=canopy
    return true
  }
  if(accept(next,shift,turn)||accept(next,shift,a.turn,a.lean)){
    a.clock+=dt*speed
    a.speed=speed
  }else{
    // A sudden change of direction can remove the forward gap mid-step.
    // Keep taking the lateral step, then resume from the same tread.
    if(!accept(base,shift,turn)&&!accept(base,shift,a.turn,a.lean)&&accept(next,offset,a.turn,a.lean)){
      a.clock+=dt*speed
      a.speed=speed
    }else a.speed=.12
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
    return [x+dx,y,z]
  })
  return {...p,center:[p.center[0]+a.offset,p.center[1],p.center[2]],foot,
    heading:p.heading+a.turn,canopyLean:a.lean,seconds:time}
}

export function pedestrianPoses(scene,time,eye,gait){
  const walker=scene.walker
  if(!walker)return scene.people.map(p=>gait(p,time))
  let state=scene.motion
  if(!state||scene.people!==state.people||time<state.time||time-state.time>.55){
    state=scene.motion=spawn(scene,time,eye,gait)
  }
  const {agents}=state
  const elapsed=time-state.time,n=Math.ceil(elapsed/.04)
  for(let i=0;i<n;i++){
    for(const a of agents)step(a,agents,walker,eye,gait,elapsed/n)
  }
  state.time=time
  walker.crowd=agents.flatMap(a=>a.disks)
  return agents.map(a=>poseFor(a,time))
}
