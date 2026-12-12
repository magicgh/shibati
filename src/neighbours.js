import { errands } from './errands.js'
import { abs, floor, hypot, max, min, rng, smooth } from './math.js'
import { near, outside } from './terrain.js'
import { exchangeWalks } from './separation.js'

const range=(eye,p)=>hypot(eye.x-p[0],eye.z-p[2])
const gap=(p,q)=>hypot(p[0]-q[0],p[2]-q[2])

// No change of route in sight. A change of view alone does not count as
// cover. Use a closed multi-storey building, well inside the solid footprint,
// or wait until the person has gone beyond the 35 m drawing distance.
export function hidden(w,eye,p){
  const d=range(eye,p)
  if(d>37)return true
  if(d<12||!w.mapBlocks?.length)return false
  for(let i=4;i<d-3;i+=1.54){
    const u=i/d,x=eye.x+(p[0]-eye.x)*u,z=eye.z+(p[2]-eye.z)*u
    for(const b of near(w.mapBlocks,x,z)){
      if(b.trade!==-1||b.levels<2||!b.door||outside(b,x,z)>-1.37)continue
      const y=eye.y+(p[1]+1.1-eye.y)*u-b.door[1]
      if(y>1.51&&y<b.levels*2.44-1.51)return true
    }
  }
  return false
}

// At a natural clock boundary, the customer already on the steps should
// finish the visible part of their errand. An explicit date/time jump or
// a fresh visit still gets a complete change of cast and seasonal clothes.
export function changeShift(scene,fresh,time,eye,gait){
  const prev=scene.neighbours,V=scene.sky.climate
  if(!prev||prev.list!==scene.people||prev.visit!==scene.visit||!scene.motion||
     prev.day!==V.index||V.hour<=prev.hour||V.hour-prev.hour>.034)return fresh
  const keep=[]
  for(const [i,p] of scene.people.entries()){
    const a=scene.motion.agents[i]
    if(p.edited||!a||hidden(scene.world,eye,a.base.center))continue
    keep.push(p.home??p)
  }
  const next=keep.slice()
  for(const p of fresh){
    if(next.length>=fresh.length)break
    if(p.role&&keep.some(k=>k.role===p.role))continue
    for(let j=0;j<12;j++){
      if(hidden(scene.world,eye,gait(p,time).center)){next.push(p);break}
      p.at=(p.at+p.path.length/12)%p.path.length
    }
  }
  prev.pool=next
  return next
}

function local(person,trip,step,time,V){
  const {id,path}=trip
  const p=path[step],q=path[(step+1)%path.length]
  const hot=V.temp>24&&V.rain<.04&&V.hour>=14
  const loaded=person.gear===4
  const market=id.includes('shop')||id.includes('moon')
  const duty=market&&V.hour>16&&V.hour<20
  const rest=V.rain>.045?1.65:loaded?2.85:duty?6.7:hot?7.6:3.4
  const hold=(.71+.68*person.variant)*rest*person.pace
  // Pause on the level turning apron. Advance through that pause only once
  // per round trip. Starting halfway through the walk must retain its phase.
  const stop=(person.variant<.5?path.length/2:path.length)-2.5
  return {...person,home:person,district:id,path,arrival:time,alley:true,hold,stop,
    at:step+(step>stop?hold:0),fanning:hot&&!loaded&&!person.role,packing:duty&&person.gear===1,
    pace:person.pace*(V.rain>.045?1.015:loaded?.945:.972),
    streetAngle:Math.atan2(q[0]-p[0],q[2]-p[2])}
}

// Borrow off-camera members of the current shift. The same cap, job, coat,
// bag, umbrella and visit-specific face follow them into the neighbourhood.
// This is independent of the viewer's yaw, so turning around cannot cause
// a resident to appear. No route or identity owned by the editor is changed.
export function neighbours(scene,time,eye,gait){
  const {world:w,people,roster,walker,sky:{climate:V}}=scene
  if(!w.east?.links?.length||!roster||!walker||!people.length)return
  const prev=scene.neighbours
  const cold=!prev||prev.pool!==roster.people||time<prev.time
  if(!cold&&prev.list===people&&hypot(eye.x-prev.x,eye.z-prev.z)<1.62&&time-prev.time<4.5)return
  const random=rng((scene.visit??0)^Math.imul(V.index+1,18457)^floor(V.hour*2)^floor(time/6))
  const next=people.slice(),available=[],occupied=[],busy=new Set()
  const plans=errands(w)
  // Retain a walk through a user edit that changed the number of pets or
  // inserted a hand-placed resident at the head of the list.
  const restored=!cold&&prev.list!==people?prev.list.filter(p=>p.home):[]
  const old=scene.motion
  const amount=roster.people.length
  const nearEast=smooth(8,51,-eye.x)*smooth(24,48,eye.z)
  const entrance=eye.z>0&&eye.z<17&&abs(eye.x)<6
  const quiet=V.hour<5||V.hour>=22
  const demand=min(amount,Math.round(amount*(quiet?.16:(entrance?.165:.31)+.425*nearEast)))
  let localCount=0
  for(let i=0;i<people.length;i++){
    const person=next[i]=restored.find(q=>q.home===people[i])??people[i]
    const prior=old?.agents.find(q=>q.person.path===person.path||q.turns[0]?.path===person.path)
    const pos=prior?prior.base.center:gait(person,time).center
    const dist=range(eye,pos)
    if(person.edited){occupied.push(pos);continue}
    if(person.district)busy.add(person.district)
    if(person.district&&dist<46){
      busy.add(person.district)
      occupied.push(pos)
      localCount++
    }else if(dist>38||(!cold&&dist>22&&hidden(w,eye,pos))){
      available.push({i,home:person.home??person,pos,dist})
    }else occupied.push(pos)
  }
  // Prefer the furthest donor, leaving the original entrance and adjacent
  // flights at their ordinary density. Keep at most one walker per circuit.
  available.sort((a,b)=>b.dist-a.dist)
  const choices=[]
  for(const route of plans){
    if(busy.has(route.id))continue
    let nearest=Infinity
    for(let j=0;j<route.path.length;j+=5)nearest=min(nearest,range(eye,route.path[j]))
    if(nearest>49)continue
    const salt=random(0,3.25),start=floor(random(0,5))
    for(let k=start;k<route.path.length;k+=5){
      const p=route.path[k],d=range(eye,p)
      if(d>42||d<3.75)continue
      const facing=cold&&Number.isFinite(eye.yaw)?
        ((p[0]-eye.x)*Math.sin(eye.yaw)+(p[2]-eye.z)*Math.cos(eye.yaw))/d:0
      choices.push({route,k,p,d,score:nearest*1.17+abs(d-7.4)*.63+salt+random(0,2.55)-facing*5})
    }
  }
  choices.sort((a,b)=>a.score-b.score)
  while(localCount<demand&&available.length){
    let best=Infinity,selection
    for(const c of choices){
      if(c.score>best)break
      if(busy.has(c.route.id)||c.blocked)continue
      let space=Infinity
      for(const p of occupied)space=min(space,gap(c.p,p))
      if(space<5.4)continue
      const score=c.score+max(0,15-space)*2.47
      if(score>=best)continue
      if(!cold&&!hidden(w,eye,c.p)){c.blocked=true;continue}
      if(!walker.valid(c.p[0],c.p[2],.366)){c.blocked=true;continue}
      // Keep porters on wider routes and let them serve the nearest market.
      const carrier=c.route.freight&&V.rain<.18&&random()<.56?available.find(a=>a.home.gear===4):null
      const pool=available.filter(a=>a.home.gear!==4||c.route.freight)
      const donor=carrier??pool[floor(random(0,min(4,pool.length)))]
      if(!donor)continue
      best=score
      selection={c,donor}
    }
    if(!selection)break
    const {c,donor}=selection
    next[donor.i]=local(donor.home,c.route,c.k,time,V)
    available.splice(available.indexOf(donor),1)
    occupied.push(c.p)
    busy.add(c.route.id)
    localCount++
  }
  for(const {i,home} of available){
    if(next[i]!==home&&range(eye,gait(home,time).center)>39)next[i]=home
  }
  if(next.some((p,i)=>p!==people[i]))exchangeWalks(scene,next,time,eye,gait)
  scene.neighbours={pool:roster.people,x:eye.x,z:eye.z,time,list:scene.people,
    visit:scene.visit,day:V.index,hour:V.hour}
}
