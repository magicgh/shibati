import { residentRoster } from './residentWalk.js'
import { changeShift, hidden, neighbours } from './neighbours.js'
import { streetTrades, shiftMask, outfit } from "./wardrobe.js"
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
// A footfall on a steep flight takes longer than one on the level: the
// cadence falls to about 87% climbing and 97% descending, and further for
// an elder or a loaded porter. Each footfall keeps its own duration, so the
// pose remains a pure function of the clock.
const cadences=new WeakMap()
function cadence(person){
  const {path,circuit}=person
  const old=smooth(.47,.928,person.age??.5),loaded=person.gear===4
  const up=.87-.14*old-(loaded?.03:0),down=.97-.12*old-(loaded?.04:0)
  const key=Math.round(up*1e3)*1e4+Math.round(down*1e3)+(circuit?.5:0)
  let tables=cadences.get(path)
  if(!tables)cadences.set(path,tables=new Map())
  let table=tables.get(key)
  if(table)return table
  const n=path.length-1,period=circuit?n+1:2*n
  const get=circuit?i=>path[wrap(i,n+1)]:i=>path[n-abs(wrap(i,n*2)-n)]
  const cost=new Float64Array(period),sum=new Float64Array(period+1)
  for(let i=0;i<period;i++){
    // The body rises or falls by half of each neighbouring riser.
    const grade=clamp((get(i+1)[1]-get(i-1)[1])/.3,-1,1)
    cost[i]=1/mix(1,grade>0?up:down,abs(grade))
    sum[i+1]=sum[i]+cost[i]
  }
  tables.set(key,table={period,cost,sum})
  return table
}
function stepTime({period,cost,sum},x){
  const q=floor(x),i=wrap(q,period)
  return (q-i)/period*sum[period]+sum[i]+(x-q)*cost[i]
}
function stepAt({period,cost,sum},s){
  const cycles=floor(s/sum[period]),r=s-cycles*sum[period]
  let lo=0,hi=period-1
  while(lo<hi){
    const mid=(lo+hi+1)>>1
    if(sum[mid]<=r)lo=mid
    else hi=mid-1
  }
  return cycles*period+lo+clamp((r-sum[lo])/cost[lo])
}
function gait(person,seconds){
  const {path,pace,at}=person
  const n=path.length-1
  const elapsed=seconds-(person.arrival||0),rhythm=person.rhythm||0
  const advance=elapsed*pace+rhythm*(sin(.49*elapsed+at)-sin(at))
  let value=at+advance,rest=0,rate=1
  // Residents pausing on a district route already slow on their climbs.
  if(!person.hold&&n>1){
    const table=cadence(person)
    value=stepAt(table,stepTime(table,at)+advance)
    rate=1/table.cost[wrap(floor(value),table.period)]
  }
  if(person.hold){
    const {stop,hold}=person
    const d=wrap(value-stop+2,n+1+hold)-2
    value=stop+(d<0?d:d>hold?d-hold:0)
    rest=smooth(-1,0,d)*(1-smooth(hold,hold+1,d))
  }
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
    ...cycle,center,heading,phase:wrap(value,2),cadence:rate,
    footYaw:side?[movingYaw,plantedYaw]:[plantedYaw,movingYaw],
    swing:1-side,seconds
  }
  if(rest>0){
    pose.rest=rest
    pose.foot=pose.foot.map((point,i)=>point.map((v,k)=>mix(v,center[k],rest*.975)))
    pose.footYaw=pose.footYaw.map(yaw=>yaw+deltaAngle(yaw,heading)*rest)
    pose.footPitch=pose.footPitch.map(p=>p*(1-rest))
  }
  if(person.gear===4)pose.loads=loadOffsets(person,pose)
  return pose
}
const skinTones=[0xc68a67,0xae7854,0xc18b6d,0xdca685,0xce9674,0xb98565,0xd0a27f]
// Visitors enter between the first market deliveries and the evening
// meal. Fractional overnight values allow an entire quiet street, including
// stretches of time when the only motion is a cat, the trees or the rain.
const footfall=[.594,.238,.071,.147,.812,3.61,7.77,11.48,13.84,14.62,12.79,13.98,
  15.41,14.28,11.46,10.94,11.79,12.38,10.68,8.24,6.21,4.12,2.13,1.28]
function headcount(hour,rain,r){
  const key=floor(hour)%24
  const target=mix(footfall[key],footfall[(key+1)%24],hour-floor(hour))
  const wet=1-.287*smooth(.026,.69,rain)
  const jitter=(Math.imul(floor(r()*4294967296),0x9e3779b1)>>>0)/2147483648-1
  const spread=target<1?0:target<4?.97:2.11
  const shift=hour>=6&&hour<19?3:0
  return clamp(floor((target+spread*jitter)*wet+.5+.5*jitter),shift,MAX_PEOPLE)
}

// Partition the route into stretches and shuffle them separately from the
// clothing draw. On a quiet night a lone passer-by can start well below
// the entrance. Porters get the same choice of direction as their neighbours.
function starts(main,hour,seed,porter=-1){
  const random=rng(seed^0x7874b689)
  const quiet=hour<5.5||hour>=22
  const approach=!quiet&&main>3&&random()<.73
  const lower=quiet?.164:approach?.106:.072
  const phases=[]
  if(approach)phases.push(random(.021,.079))
  const first=phases[0]
  const rest=main-phases.length
  for(let j=0;j<rest;j++){
    phases.push(mix(lower,.978,(j+random(.097,.917))/rest))
  }
  for(let j=phases.length-1;j>0;j--){
    const k=floor(random(0,j+1)),t=phases[j]
    phases[j]=phases[k];phases[k]=t
  }
  // Visitors come to these steps expecting a removal porter. On half of
  // the visits the porter takes the next place below the entrance walker.
  if(porter>=0&&porter<main&&rng(seed^0x2d9e4f1b)()<.5){
    let near=-1
    for(let j=0;j<main;j++)if(phases[j]!==first&&(near<0||phases[j]<phases[near]))near=j
    const swap=phases[near]
    phases[near]=phases[porter]
    phases[porter]=swap
  }
  return phases.map(q=>random()<.5?q:-q)
}

function spawnPeople(w,conditions,seed){
  const {hour,temp,index,rain,period}=conditions
  const visit=(seed^Math.imul(index,7919)^(floor(hour)*141417))>>>0
  const r=rng(visit)
  const pick=arr=>arr[floor(r(0,arr.length))]
  const count=headcount(hour,rain,r)
  const secondaries=w.loops?.length?floor(count*.27):0,main=count-secondaries
  const pace=r(1.57,1.81)
  const people=[]
  const roles=streetTrades(count,main,conditions,visit)
  const entry=starts(main,hour,visit,roles.indexOf('porter'))
  const dayShift=hour>=6&&hour<19
  for(let i=0;i<count;i++){
    const side=i>=main?w.loops[(i+index)%w.loops.length]:null
    const role=roles[i],porter=role==='porter',loaded=porter||role==='produce'
    const elder=!role&&dayShift&&(i===main-1||i===0&&r()<.56)
    const age=porter?r(.484,.884):elder?r(.836,.993):role==='clerk'?r(.08,.61):
      role==='repair'||role==='produce'?r(.34,.799):role==='post'?r(.18,.75):role==='tailor'?r(.38,.914):r()
    const style=porter||role==='repair'?3:role==='produce'?pick([1,3,4,5]):
      role==='clerk'?pick([1,2,4,0]):role==='post'?pick([2,3,4]):floor(r(0,6))
    const chill=temp+r(-2.7,2.7)
    const feminine=style===1||style===4||style===5
    const coat=chill<12.8,jacket=chill<18.4||(rain>.29&&chill<22.5)
    const warm=chill>23.4
    const old=smooth(.57,.944,age)
    const stride=.536-.051*old-(loaded?.018:0)
    const path=circuit(w,side,side?r(.313,.396):r(.527,.63),stride)
    const phase=side?r(.09,.91)*(i%2?-1:1):entry[i]
    const slot=abs(phase)*(path.length/2-3)
    const at=phase<0?path.length-1-slot:slot
    // Shopping bags in the morning, shoulder bags after work, umbrellas in rain.
    const gear=loaded?4:role==='post'?5:role==='clerk'||role==='repair'||role==='tailor'?1:
      rain>.045&&r()<(rain>.35?.984:.85)?3:
      r()<(period==='morning'?.49:.21)?1:r()<.43?2:r()<.45?5:0
    people.push({
      path,circuit:true,age,at,style,feminine,jacket,coat,warm,gear,porter,role,
      alley:!!side,eaves:gear===3?w.shelters:null,
      pace:(side?r(1.45,1.86):pace)-.188*old-(loaded?.127:0),rhythm:r(.098,.321),
      scale:r(.953,1.075)*(feminine?.954:1)*(1-.027*age),
      build:r(.875,1.13)+(coat?.065:0),hair:age>.82?pick([0x625b54,0x737169,0x3d3731]):pick([0x231e1b,0x191817,0x2a201c,0x181716]),
      skin:pick(skinTones),
      cap:style===3||style===0&&r()<.48,glasses:r()<(age>.67?.42:.16),
      hairStyle:floor(r(0,4)),variant:r(),
      sling:r()<.5?-1:1,produce:conditions.month??floor(index/30.5),
    })
    if(porter){
      const p=people[i]
      p.cap=rain>.03||r()<.39
      p.glasses=false
      p.build=r(.891,1.036)+(coat?.055:0)
      p.scale=r(.947,1.031)
      p.skin=pick([0xac7250,0xb87950,0xad7658,0xb88363])
      p.wet=rain>.042
    }
  }
  return outfit(people,conditions,visit)
}
function actors(scene,time,eye,refresh=false){
  const w=scene.world,V=scene.sky.climate
  // Half-hour shifts and the fruit seller's rain cutoff can also change
  // while the viewer is within a single hour of the calendar.
  const interval=floor(V.hour*2)+(V.rain>=.18?48:0)
  if(scene.tradeInterval!==interval){
    const active=shiftMask(V.hour,V.rain)
    if(scene.activeTrades!==undefined&&scene.activeTrades!==active)refresh=true
    scene.tradeInterval=interval
    scene.activeTrades=active
  }
  const animalCount=(w.animals?.length??2)+(scene.extra&&scene.extra!==w?scene.extra.animals?.length??0:0)
  const limit=Math.max(0,Math.min(MAX_PEOPLE,19-animalCount))
  const edited=residentRoster(scene,time,eye,refresh,limit,circuit,skinTones)
  const roster=scene.roster
  const changed=roster&&roster.visit!==scene.visit
  if(!scene.people||refresh||edited||changed||roster&&roster.limit!==limit){
    // Adding a pet can reserve one of the twenty places. Keep everybody
    // else's route and footfall clock while we adjust that one vacancy.
    const keep=roster&&scene.people&&!refresh&&!changed
    let people=keep?roster.people:w.runs?.length?spawnPeople(w,V,scene.visit??98641):[]
    if(!keep)for(const p of people)p.arrival=time
    if(refresh&&!changed)people=changeShift(scene,people,time,eye,gait)
    const arrivals=edited??(keep?roster.arrivals:[])
    const count=Math.max(0,limit-arrivals.length)
    scene.roster={visit:scene.visit,people,arrivals,limit}
    if(!keep||edited||scene.people.length!==arrivals.length+Math.min(count,people.length)){
      scene.people=[...arrivals,...people.slice(0,count)]
    }
  }
  neighbours(scene,time,eye,gait)
  scene.staticCount??=w.groups.length
  w.groups.length=scene.staticCount
  const feet=scene.feet=[],soles=scene.soles=[]
  const poses=pedestrianPoses(scene,time,eye,gait)
  for(const [i,person] of scene.people.entries()){
    const pose=poses[i]
    const [x,y,z]=pose.center
    const distance=hypot(x-eye.x,y+1-eye.y,z-eye.z)
    if(distance>35||person.district&&hidden(w,eye,pose.center))continue
    const group=humanGroup(person,pose,distance,w.lamps,scene.gpuSkin,time)
    w.groups.push(group)
    soles.push(...group.soles)
    feet.push([x,y,z,person.scale])
  }
}

export { MAX_PEOPLE, visitSeed, footpath, gait, umbrella, spawnPeople, actors }


// Exercise the same router and gait used by the live population, even if
// the viewer has temporarily hidden residents in the display settings.
export function walkingProof(scene,layer,eye){
  if(!layer.residents?.length)return
  const w=scene.world
  const test={...scene,world:{...w,solids:(w.baseSolids??w.solids).concat(layer.solids)},extra:layer,people:null}
  const cap=Math.min(MAX_PEOPLE,19-(w.animals?.length??2)-(layer.animals?.length??0))
  const list=residentRoster(test,0,eye,true,cap,circuit,skinTones)
  if(list?.length!==layer.residents.length)throw Error('walking')
  for(const p of list){
    const a=gait(p,0),b=gait(p,1.04)
    if(!a.center.every(Number.isFinite)||!b.center.every(Number.isFinite)||
      Math.hypot(a.center[0]-b.center[0],a.center[2]-b.center[2])<.08)throw Error('walking')
  }
}
