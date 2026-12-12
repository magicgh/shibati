import { M, PI, abs, cos, floor, hypot, max, min, mix, rng, sin, smooth, tint } from '../math.js'
import { grade, local, plan } from '../geography.js'
import { bend } from './nanbin.js'
import { podium, slopeBlock } from './slopeBlocks.js'
import { arcade } from './arcade.js'
import { skylineBatch } from './cells.js'
import { roadLots, westRoad, workshops } from './westRoad.js'

// The visible buildings must stay on the same lots when the far scenery
// changes. Test oriented rectangles in plan, including roofs that turn away
// from the main stair. No distant street creates a navigation surface.
function block(x,z,w,d,a){
  const c=cos(a),s=sin(a),u=w*.5,v=d*.5
  return {x,z,c,s,u,v,dx:abs(c)*u+abs(s)*v,dz:abs(s)*u+abs(c)*v}
}
function meets(p,q){
  const x=p.x-q.x,z=p.z-q.z
  if(abs(x)>p.dx+q.dx||abs(z)>p.dz+q.dz)return false
  const c=abs(p.c*q.c+p.s*q.s),s=abs(p.s*q.c-p.c*q.s)
  return abs(x*p.c-z*p.s)<p.u+q.u*c+q.v*s&&abs(x*p.s+z*p.c)<p.v+q.u*s+q.v*c&&
    abs(x*q.c-z*q.s)<q.u+p.u*c+p.v*s&&abs(x*q.s+z*q.c)<q.v+p.u*s+p.v*c
}

export function cityLots(w){
  const road=roadLots(block)
  const sites=[...road,block(0,125,63,289,0)]
  if(w.east)sites.push(block(-112.5,99,187,140,0))
  const towers=[]
  return {
    house(f,d,bays){
      const [x,,z]=f.at(0,0,d*.5)
      const lot=block(x,z,bays*2.94+.72,d+.85,f.a)
      if(road.some(q=>meets(lot,q)))return false
      sites.push(lot)
      return true
    },
    tower(f,w,d,index,kind){
      sites.push(block(f.x,f.z,w+1.04,d+1.05,f.a))
      if(index<20)towers.push({f,w,d,index,kind})
    },
    free(x,z,w,d,a,keep=true){
      const p=block(x,z,w,d,a)
      if(sites.some(q=>meets(p,q)))return false
      if(keep)sites.push(p)
      return true
    },
    towers
  }
}

// Preserve the original subgrade of the mapped lanes. Outside them the
// terrace turns from the stair axis to the river, ending at the quay stones.
// Keep the low road visible between a stair of roof gardens and the water.
function level(x,z){
  const [west,south]=plan(x,z)
  const edge=x<0?smooth(201,318,-x):smooth(48,207,x)
  const drop=max(0,mix(z,south,edge))
  const apron=-6.28-grade*drop
  const shoulder=smooth(264,675,hypot(x,z*.65))
  const hill=(12+9.2*cos(.019*west)+6.74*sin(.032*south)+3.02*sin(.073*west))*shoulder
  let y=apron+hill*(1-smooth(70,353,south))
  const shelf=smooth(222,249,z)*(1-smooth(117,241,abs(x)))
  y=mix(y,min(y,-42.8-.083*(z-231)),shelf)
  y=mix(y,-55.47+.031*(385-south)+1.29*sin(.028*west),smooth(257,383,south))
  return mix(y,-62.08,smooth(475,568+bend(west-108)*.18,south))
}

function ground(f){
  const xs=[-1440,-1160,-943,-790,-680,-578]
  for(let x=-520;x<=520;x+=26)xs.push(x)
  xs.push(585,681,794,940,1154,1373,1621)
  const zs=[-970,-740,-612,-475,-371,-288,-222,-168,-121,-83,-43,-16]
  for(let z=4;z<364;z+=20)zs.push(z)
  zs.push(379,409,449,487,525,548,568)
  let last
  for(const s of zs){
    const row=xs.map(w=>{
      const [x,z]=local(w,s+.18*bend(w-108)*smooth(383,566,s))
      return [x,s===568?-61.8:level(x,z)-.45,z]
    })
    if(last)for(let k=1;k<row.length;k++){
      const a=last[k-1],b=last[k],c=row[k],d=row[k-1]
      const shade=.644+.052*sin(.114*a[0])+.041*cos(.061*d[2])
      f.face(a,b,c,d,M.detail,0x665f4b,[shade,shade*.91,shade*.96,shade*.98],
        [xs[k-1]/45,s/38,(xs[k]-xs[k-1])/45,hypot(a[0]-d[0],a[2]-d[2])/38])
    }
    last=row
  }
}

export function nearLane(x,z){
  const d=hypot(max(0,abs(x)-24),max(0,z-262,-15-z))
  const e=hypot(max(0,x+18,-183-x),max(0,z-153,49-z))
  return min(d,e)
}

// Broader crowns rise in the gaps between plots. Their rough edges hide
// parts of the supporting walls but never cross the sightline over the water.
function grove(p,w,h,r){
  // Branching and leaf placement must not advance the parcel stream.
  const twig=rng(floor(7469*p.x+1783*p.z))
  const c=tint(r()<.5?0x475d34:0x3a5132,r(.832,1.036)),bark=0x584536
  const near=nearLane(p.x,p.z)<80
  const count=near?8:5
  const joint=[w*.085,h*.458,-w*.136],heel=[-.17,-6.38,.19]
  p.bar(heel,joint,w*.082,M.bark,bark,5,w*.042)
  const point=(a,t,k)=>[w*t*cos(a),h*k,w*t*sin(a)]
  function leaves(root,az,alt,size,tone){
    // The stem in the ivy atlas starts at u=.48 on the lower edge.
    // Keep every stem on a limb and cap the leaf size at street range.
    const g=p.child(...root,az)
    const a=.481*size,z=size*cos(alt),y=size*sin(alt)
    g.face([-a,0,0],[size-a,0,0],[size-a,y,z],[-a,y,z],M.ivy,tone,
      [.591,.648,1.101,1.047],[0,0,1,1])
  }
  for(let i=0;i<count;i++){
    const az=i*2*PI/count+twig(-.219,.22)
    const rise=.844+.106*cos(az*1.94),length=twig(.387,.664)
    const q=point(az,length,rise-.105)
    p.bar(joint,q,w*.036,M.bark,bark,3,.048)
    const shoots=near?3:2
    for(let j=0;j<shoots;j++){
      const off=(j/(shoots-1)-.5)*1.043,angle=az+off
      const tip=point(angle,length+twig(-.111,.24),rise+twig(-.043,.093))
      p.bar(q,tip,.056,M.bark,bark,3,.019)
      const tone=tint(c,twig(.957,1.289))
      for(let k=0;k<(near?3:2);k++){
        const size=near?twig(1.397,2.37):twig(2.218,3.421)
        const a=PI*.5-angle+twig(-1.493,1.547)
        leaves(k?tip:q,a,twig(.126,1.449),size,k?tone:c)
      }
    }
  }
}

function alleyTrees(f,lots){
  const r=rng(419311)
  const tree=(x,z,w,h)=>{
    if(!lots.free(x,z,1.393,1.644,0))return
    grove(f.child(x,level(x,z)+2.69,z,r(-PI,PI)),w,h,r)
  }
  // Figs at the edge of the Shanguo Alley yards. Their crowns project
  // over the party walls. Nothing is planted inside a street or house.
  tree(-138.751,170.19,4.913,13.28)
  for(let x=-193;x< -46;x+=r(8.31,18.441)){
    tree(x,r(170.03,171.65),r(3.186,5.743),r(9.412,16.817))
  }
  for(let z=23;z<167;z+=r(7.451,23.61)){
    tree(r(-209.971,-207.574),z,r(4.118,6.621),r(10.672,18.947))
  }
  for(let x=-192;x< -50;x+=r(7.193,15.39)){
    tree(x,r(24.148,27.894),r(4.121,6.418),r(11.842,17.512))
  }
  for(let z=31;z<245;z+=r(9.18,22.661)){
    tree(r(61.427,63.266),z,r(3.353,5.217),r(13.717,21.113))
  }
}

function annexes(f,lots){
  for(const {f:g,w,d,index,kind} of lots.towers){
    const r=rng(173459+index*13279)
    // Develop the side facing the old city first. Lower and broken
    // shoulders retain a distinct tower, including its own original plinth.
    const sides=[0,1,2,3].map(i=>{
      const p=f.child(g.x,g.y,g.z,g.a+PI*i*.5)
      const reach=p.s*(p.x+66)+p.c*(p.z-127)
      return {i,p,reach}
    }).sort((a,b)=>b.reach-a.reach)
    for(const {i,p} of sides.slice(0,2)){
      const l=i%2?d:w,t=i%2?w:d
      const b=r(7.23,11.61),span=l*r(1.073,1.485)
      const h=r(10.6,15.7)+(kind===4?3.16:0)
      const q=p.child(l*r(-.093,.083),-.23,-(t+b)*.5+.227)
      // An attached podium shares a few centimetres with the parent slab.
      // Keep its projected front out of adjacent parcels.
      const [x,,z]=q.at(0,0,-.53)
      if(!lots.free(x,z,span+.78,b-1.051,q.a))continue
      podium(q,span,b,h,kind,index*9567+i)
      break
    }
  }
}

const LOW=0,COURT=1,APARTMENTS=2,MARKET=3
// A strip follows a particular hillside contour. Dense breaks of two or
// three plots give way to fire alleys and shared stair landings. Older
// downhill rooflines remain below the view out of Houci Street.
function row(f,lots,a,b,type,seed,extra=0){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz),yaw=-Math.atan2(dz,dx)
  const g=f.child(a[0],0,a[1],yaw),r=rng(seed)
  let u=0,previous=0
  while(u<length-9.5){
    const w=min(length-u,r(type<APARTMENTS?12.4:18.6,type<APARTMENTS?23.4:36.8))
    const bay=u+w*.5
    u+=w+r(.69,3.33)+(r()<.129?r(3.11,7.43):0)
    const l=g.child(bay,0,r(-1.69,1.61),r(-.119,.127))
    const {x,z}=l
    const [,south]=plan(x,z)
    if(south>491)continue
    if(z>266&&abs(x)<min(111,25+.25*(z-266)))continue
    const y=level(x,z)+r(2.337,4.125)
    const distance=nearLane(x,z)
    const d=r(8.178,12.36)+(type===APARTMENTS?3.17:0)
    const quality=distance<56?2:distance<146?1:0
    let count=floor(r([2.4,4.17,6.03,5.46][type],[4.53,7.86,13.7,9.82][type]))+extra
    const family=type===LOW?(r()<.688?0:1):type===MARKET?3:type===APARTMENTS?(r()<.83?2:3):floor(r(0,3))
    const dot=floor(r(1,0x7fffffff))
    if(!lots.free(x,z,w+.749,d+.914,l.a)){
      // A stand of old trees can fit where the next house cannot.
      if(quality&&r()<.273&&lots.free(x,z,5.17,4.76,l.a)){
        grove(l.child(0,y-.54,0),r(3.68,6.117),r(7.516,13.59),r)
      }
      continue
    }
    if(quality&&count===previous&&type>=APARTMENTS)count-=count>8?2:1
    previous=count
    const p=l.child(0,y,0)
    slopeBlock(p,w,d,count,family,quality,dot)
    if(quality&&r()<.221){
      const q=p.child(r(-.36,.36)*w,-.32,(d*.5+1.291)*(r()<.5?1:-1))
      if(lots.free(q.x,q.z,2.1,1.46,q.a))grove(q,r(2.418,4.271),r(6.431,11.29),r)
    }
  }
}

function blocks(f,lots){
  let seed=0x73ad7
  const run=(a,b,type,extra)=>row(f,lots,a,b,type,seed+=14897,extra)
  // Behind Jiaochangkou and along the shoulder above Shanguo Alley.
  run([-206,19],[-27,13],COURT)
  run([-217,1],[-53,-4],MARKET)
  run([-201,-21],[-72,-23],APARTMENTS)
  run([-236,-46],[-81,-39],COURT)
  run([-195,-63],[184,-71],MARKET)
  run([-210,-94],[211,-85],APARTMENTS)
  run([-226,-119],[219,-107],COURT,4)
  run([-246,-137],[234,-132],APARTMENTS)
  run([74,-49],[218,-54],MARKET)
  run([89,-23],[229,-27],COURT)
  // East side, descending above the old gates.
  run([-214,22],[-220,183],COURT)
  run([-231,22],[-240,196],APARTMENTS)
  run([-248,8],[-263,225],MARKET)
  run([-269,29],[-288,274],APARTMENTS,2)
  run([-296,-17],[-300,201],APARTMENTS)
  run([-212,181],[-39,178],LOW,1)
  run([-223,198],[-56,196],COURT)
  run([-234,219],[-42,214],APARTMENTS)
  run([-257,237],[-48,232],COURT)
  run([-264,252],[-69,251],LOW,2)
  for(let z=271;z<392;z+=21)run([-305,z+17],[-139,z],z<312?COURT:LOW)
  // Around the western return paths. Glazed galleries on the upper side
  // become smaller, darker tenements towards the foot of the descent.
  for(const x of [71,91,113,133,158,179,204,223,245]){
    const aft=x===71?LOW:x>113?APARTMENTS:COURT
    run([x,-11],[x-5,124],x>100?APARTMENTS:COURT)
    run([x-5,124],[x+11,256],aft)
    if(x>140)run([x+11,257],[x-4,382],x>165?COURT:LOW)
  }
  // Distant shoulders run parallel to the city grid and to Jiefang West
  // Road. Short gaps in the old residential strips admit scattered trees.
  for(let z=-113;z<389;z+=33){
    for(const [u,v] of [[-538,-222],[296,577]]){
      run(local(u,z),local(v,z+14*cos(z*.018)),z>233?COURT:APARTMENTS)
    }
  }
  for(const z of [345,366,406,427,454,478]){
    for(const [u,v] of [[-490,99],[294,535]]){
      run(local(u,z),local(v,z+7*sin(z*.18)),z<370?COURT:LOW)
    }
  }
}

export function terraces(world,lots){
  const f=world.root.child(0,0,0)
  const batch=skylineBatch(world)
  f.w=batch
  ground(f)
  westRoad(f,grove)
  arcade(f,lots,level)
  annexes(f,lots)
  blocks(f,lots)
  workshops(f,lots,grove)
  alleyTrees(f,lots)
  world.faces+=batch.faces
}
