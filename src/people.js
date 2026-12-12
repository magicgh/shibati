import { humanGroup } from "./figure.js"
import { floor, max, hypot, mix, smooth, abs, sin, PI, TAU, clamp, cos, rng } from "./math.js"
import { umbrella } from "./humanGear.js"
import { loadOffsets } from "./humanRig.js"
import { stepCycle } from "./humanStride.js"
import { pedestrianPoses } from "./separation.js"

const MAX_PEOPLE=17 // Reserve space for the hawker, a cat and a dog.
function visitSeed(){
  if(typeof crypto!=='undefined'&&crypto.getRandomValues)return crypto.getRandomValues(new Uint32Array(1))[0]
  return (Date.now()^floor(Math.random()*4294967296))>>>0
}
// Footfalls land at the actual centre of every tread. Only the flats interpolate
// the shifting axis of neighbouring flights.
function footpath(w,lane,offset=0,stride=.536){
  const runs=lane?lane.stairs:w.runs,flats=lane?lane.flats:w.landings
  const route=[]
  const axis=v=>(v.x1+v.x2)/2+offset
  for(let k=0;k<=runs.length;k++){
    const a=flats[k],r=runs[k],prev=runs[k-1]
    const a0=axis(prev||r),a1=axis(r||prev)
    // The first footfall on each landing completes the previous flight.
    // Leave half a tread after that final riser, before returning to a
    // comfortable stride. This keeps the heel clear in either direction.
    const z0=k===0?a.z+.1+stride*.5:a.z1+(prev.z2-prev.z1)/(2*prev.count)
    const z1=(k===runs.length?a.z-.1:a.z2)-stride*.5
    const n=max(1,Math.round(hypot(a1-a0,z1-z0)/stride))
    for(let i=0;i<=n;i++){
      const t=i/n
      route.push([mix(a0,a1,smooth(0,1,t)),a.y,mix(z0,z1,t)])
    }
    if(r)for(let i=0;i<r.count;i++)
      route.push([axis(r),r.y-r.drop*i/r.count,mix(r.z1,r.z2,(i+.5)/r.count)])
  }
  return route
}

// Connect the two walking lanes on the level landings. The turn takes several
// steps, so nobody reverses on the spot or walks through an oncoming crowd.
function circuit(w,lane,offset,stride){
  const down=footpath(w,lane,-offset,stride)
  const up=footpath(w,lane,offset,stride).reverse()
  function turn([x,y,z],sign){
    const arc=[]
    for(let j=1;j<4;j++){
      const t=PI*j/4
      arc.push([x+sign*offset*(1-cos(t)),y,z+sign*offset*sin(t)])
    }
    return arc
  }
  return [...down,...turn(down.at(-1),1),...up,...turn(up.at(-1),-1)]
}
function wrap(i,n){return (i%n+n)%n}
function deltaAngle(a,b){return wrap(b-a+PI,TAU)-PI}
function gait(person,seconds){
  const {path,pace,at}=person
  const n=path.length-1
  const elapsed=seconds-(person.arrival||0),rhythm=person.rhythm||0
  const value=at+elapsed*pace+rhythm*(sin(.49*elapsed+at)-sin(at))
  const step=floor(value),t=value-step
  const get=person.circuit?
    i=>path[wrap(i,n+1)]:
    i=>path[n-abs(wrap(i,n*2)-n)]
  const a=get(step-1),b=get(step),c=get(step+1)
  const side=wrap(step,2),cycle=stepCycle(person,a,b,c,t,side,get(step+2))
  // Quadratic B-spline between consecutive contact midpoints. The
  // incoming and outgoing velocities agree at each change of support.
  const u=.5*(1-t)**2,v=.5*t*t
  const center=[0,1,2].map(i=>b[i]+u*(a[i]-b[i])+v*(c[i]-b[i]))
  const direction=(p,q)=>Math.atan2(q[0]-p[0],q[2]-p[2])
  const left=direction(a,b),right=direction(b,c)
  const heading=left+deltaAngle(left,right)*smooth(0,1,t)
  const plantedYaw=direction(a,c)
  const fromYaw=direction(get(step-2),b),toYaw=direction(b,get(step+2))
  const movingYaw=fromYaw+deltaAngle(fromYaw,toYaw)*cycle.reach
  const pose={
    ...cycle,center,heading,phase:wrap(value,2),
    footYaw:side?[movingYaw,plantedYaw]:[plantedYaw,movingYaw],
    swing:1-side,seconds
  }
  if(person.gear===4)pose.loads=loadOffsets(person,pose)
  return pose
}
const summer=[0xd6cab4,0x7d9db2,0xb6a18f,0xae5548,0x88a6a0,0xc68e56,0xd7b9a0,0x497382,0xd1c2b8,0xb87574,0x374f78]
const winter=[0x36465a,0x716457,0x753428,0x424a42,0x544b41,0x293e5f,0x6c654a,0x60394d,0x345649,0x854c3a,0x764855]
const accessories=[0x89301e,0xb39b55,0x58706a,0x35474b,0x984d2f,0x69442b,0x314566,0x57333f]
const skinTones=[0xc68a67,0xae7854,0xc18b6d,0xdca685,0xce9674,0xb98565,0xd0a27f]
function spawnPeople(w,conditions,seed){
  const {hour,temp,index,rain,period}=conditions
  const r=rng((seed^Math.imul(index,7919)^(floor(hour)*141417))>>>0)
  const pick=arr=>arr[floor(r(0,arr.length))]
  const target=period==='late'?(hour<4?3:5):period==='morning'?14:period==='lunch'?16:period==='afternoon'?12:10
  const count=clamp(target+floor(r(-2,3))-(rain>.34?3:0),2,MAX_PEOPLE)
  const secondaries=floor(count*.27),main=count-secondaries
  const pace=r(1.57,1.81)
  const people=[]
  const market=hour>=5.5&&hour<18.5&&rain<.18
  const fruit=market&&r()<.74?2:-1
  // The carrying trade has its own daytime shift. Reserve one of the
  // existing walkers, independent of the seasonal produce baskets.
  const dayShift=hour>=6&&hour<19
  for(let i=0;i<count;i++){
    const side=i>=main?w.loops[(i+index)%w.loops.length]:null
    const porter=dayShift&&i===1,loaded=porter||i===fruit
    const age=porter?r(.484,.884):r(),style=loaded?3:floor(r(0,6)),chill=temp+r(-2.7,2.7)
    const feminine=style===1||style===4||style===5
    const coat=chill<12.8,jacket=chill<18.4||(rain>.29&&chill<22.5)
    const warm=chill>23.4
    const old=smooth(.57,.944,age)
    const stride=.536-.051*old-(loaded?.018:0)
    const path=circuit(w,side,side?r(.313,.396):r(.527,.63),stride)
    let at=(i+r(.29,.65))/main*(path.length/2)
    if(i===0)at=path.findIndex(p=>p[2]>=w.landings[1].z)+r(-1.4,1.6)
    if(porter){
      const lower=w.landings[1],arrival=mix(lower.z1,lower.z,r(.217,.628))
      at=path.findIndex(p=>p[2]>=arrival)+r(-.31,.31)
    }else if(i===1||dayShift&&i===2){
      at=path.findIndex(p=>p[2]>=w.landings[2].z)+r(-.9,4.3)
    }
    if(side)at=r(.09,.91)*(path.length/2)
    if(i%2===1)at=path.length-1-at
    // Shopping bags in the morning, shoulder bags after work, umbrellas in rain.
    const gear=loaded?4:rain>.045&&r()<(rain>.35?.984:.85)?3:
      r()<(period==='morning'?.49:.21)?1:r()<.43?2:r()<.45?5:0
    people.push({
      path,circuit:true,age,at,style,feminine,jacket,coat,warm,gear,porter,
      alley:!!side,eaves:gear===3?w.shelters:null,
      pace:(side?r(1.45,1.86):pace)-.188*old-(loaded?.127:0),rhythm:r(.098,.321),
      scale:r(.953,1.075)*(feminine?.954:1)*(1-.027*age),
      build:r(.875,1.13)+(coat?.065:0),hair:age>.82?pick([0x625b54,0x737169,0x3d3731]):pick([0x231e1b,0x191817,0x2a201c,0x181716]),
      shirt:pick(jacket?winter:summer),pants:pick([0x393b42,0x334555,0x292823,0x665741,0x424638,0x41444c,0x38475b]),
      bag:pick(accessories),skin:pick(skinTones),trim:pick(accessories),
      cap:style===3||style===0&&r()<.48,glasses:r()<(age>.67?.42:.16),
      hairStyle:floor(r(0,4)),motif:floor(r(0,5)),variant:r(),
      sling:r()<.5?-1:1,produce:conditions.month??floor(index/30.5),
    })
    if(porter){
      const p=people[i]
      p.cap=rain>.03||r()<.39
      p.glasses=false
      p.build=r(.891,1.036)+(coat?.055:0)
      p.scale=r(.947,1.031)
      p.motif=pick([0,0,1,4])
      p.skin=pick([0xac7250,0xb87950,0xad7658,0xb88363])
      p.shirt=pick(jacket?[0x425568,0x5b5d47,0x53534a]:[0xb9a26d,0x7b9293,0xb0a690,0x4a586b,0x8b8e82])
      p.trim=pick([0x256b5f,0x377365,0x39566e,0x93362a])
      p.wet=rain>.042
    }
  }
  return people
}
function actors(scene,time,eye,refresh=false){
  const w=scene.world,V=scene.sky.climate
  if(!scene.people||refresh){
    scene.people=spawnPeople(w,V,scene.visit??98641)
    for(const p of scene.people)p.arrival=time
  }
  scene.staticCount??=w.groups.length
  w.groups.length=scene.staticCount
  const feet=scene.feet=[],soles=scene.soles=[]
  const poses=pedestrianPoses(scene,time,eye,gait)
  for(const [i,person] of scene.people.entries()){
    const pose=poses[i]
    const [x,y,z]=pose.center
    const distance=hypot(x-eye.x,y+1-eye.y,z-eye.z)
    if(distance>35)continue
    const group=humanGroup(person,pose,distance,w.lamps,scene.gpuSkin)
    w.groups.push(group)
    soles.push(...group.soles)
    feet.push([x,y,z,person.scale])
  }
}

export { MAX_PEOPLE, visitSeed, footpath, gait, umbrella, spawnPeople, actors }
