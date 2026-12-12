import { abs, clamp, cos, hypot, max, min, PI, sin } from './math.js'
import { blocked, region, surfaceHeight } from './terrain.js'

function distance(x,z,a){
  const dx=x-clamp(x,a.x1,a.x2),dz=z-clamp(z,a.z1,a.z2)
  return dx*dx+dz*dz
}

// Existing flights have a pair of walking lines. Use the same loop as
// the other pedestrians, including its exact tread centres and end turns.
// A link drawn at an angle can provide the same sections in local metres.
function nearest(w,spec){
  const {x,z}=spec
  let best=Infinity,street=null
  function consider(d,candidate){
    if(d>=best)return
    best=d
    street=candidate
  }
  for(const lane of [null,...w.loops??[]]){
    const stairs=lane?lane.stairs:w.runs
    const flats=lane?lane.flats:w.landings
    if(!stairs?.length||flats?.length!==stairs.length+1)continue
    const road={lane,angle:0}
    for(const a of stairs)consider(distance(x,z,a),road)
    for(const a of flats){
      consider(distance(x,z,a),road)
      if(a.crossing&&distance(x,z,a.crossing)<best)consider(distance(x,z,a.crossing),{cross:a.crossing,y:a.y})
    }
  }
  for(const link of w.east?.links??[]){
    if(!link.sections?.length)continue
    const c=cos(link.angle),s=sin(link.angle)
    const dx=x-link.x,dz=z-link.z
    const out=max(0,abs(dx*c-dz*s)-link.half)
    const along=dx*s+dz*c
    // Some short stair sections end directly at a polygonal junction.
    // The station centres include the flat room for both turning arcs.
    const endpoint=(id,fallback)=>{
      const q=w.east.stations?.[id]
      return q?(q.x-link.x)*s+(q.z-link.z)*c:fallback
    }
    const first=min(0,endpoint(link.from,0))
    const last=max(link.length,endpoint(link.to,link.length))
    const beyond=along-clamp(along,first,last)
    consider(out*out+beyond*beyond,{link,first,last})
  }
  return best<2.16**2?street:null
}

function turnLoop(x,z,y,angle,length,stride,width){
  const offset=min(.443,width*.173)
  const radius=offset+.347
  const flat=length-2*radius
  if(flat<.78)return null
  const path=[],count=max(2,Math.round(flat/stride))
  const c=cos(angle),s=sin(angle)
  const emit=(u,v)=>path.push([x+u*c+v*s,y,z-u*s+v*c])
  for(const side of [1,-1]){
    const a=side===1?radius:length-radius
    for(let i=0;i<=count;i++)emit(-side*offset,a+side*flat*i/count)
    for(let i=1;i<4;i++){
      const t=i*PI/4
      emit(-side*offset*cos(t),a+side*(flat+offset*sin(t)))
    }
  }
  return {path,streetAngle:angle,alley:true}
}

function angled(w,{link,first,last},stride,circuit){
  const {angle,x,y,z,sections,width}=link
  const flats=[],stairs=[]
  for(const {lo,hi,top,steps} of sections){
    const q={x1:-width*.5,x2:width*.5,z1:lo,z2:hi,y:y+top}
    if(!steps){flats.push(q);continue}
    const s=sin(angle),c=cos(angle)
    const mid=region(w,x+s*(lo+hi)*.5,z+c*(lo+hi)*.5)
    if(!mid?.steps)return null
    stairs.push({...q,count:steps,drop:mid.dy})
  }
  if(!stairs.length)return turnLoop(x+first*sin(angle),z+first*cos(angle),y,angle,last-first,stride,width)
  if(flats.length!==stairs.length+1)return null
  flats[0].z1=first
  flats[0].z=first+.493
  flats.at(-1).z2=last
  flats.at(-1).z=last-.493
  const s=sin(angle),c=cos(angle)
  const path=circuit(w,{stairs,flats},min(.408,width*.149),stride)
    .map(([u,h,v])=>[x+c*u+s*v,h,z+c*v-s*u])
  return {path,streetAngle:angle,alley:true}
}

// A cross street or court without a flight still needs a walk near the
// requested position. Survey the available flat, including room to turn.
// Stop at a change of level rather than skipping intervening treads.
function levelWalk(w,walker,spec,stride){
  if(!w.patches?.length)return null
  const {x,z}=spec
  const ground=(x,z)=>surfaceHeight(region(w,x,z),x,z,true)
  const y=ground(x,z)
  if(!Number.isFinite(y))return null
  const clear=(x,z)=>abs(ground(x,z)-y)<.042&&
    (walker?walker.valid(x,z,.337):!w.solids||!blocked(w,x,z,.337))
  let best=null,score=0
  const yaw=spec.yaw??0
  for(const a of [yaw,0,PI/2,PI/4,-PI/4]){
    const c=cos(a),s=sin(a)
    const available=t=>[-.412,0,.412].every(u=>clear(x+s*t+c*u,z+c*t-s*u))
    if(!available(0))continue
    let lo=0,hi=0
    while(lo>-13&&available(lo-.241))lo-=.241
    while(hi<13&&available(hi+.241))hi+=.241
    const value=hi-lo+.571*abs(cos(yaw-a))
    if(value>score&&hi-lo>=2.4){
      score=value
      best=turnLoop(x+s*lo,z+c*lo,y,a,hi-lo,stride,2.34)
    }
  }
  return best
}

function initial(route,spec,eye,person,walker){
  const {path,streetAngle=0}=route
  const half=path.length*.5
  const down=spec.direction==='down'?true:spec.direction==='up'?false:
    Number.isFinite(spec.yaw)?cos(spec.yaw-streetAngle)>=0:person.variant>.5
  const start=down?0:half
  let best=Infinity,at=start+1.5
  const margin=person.gear===4?2.374:person.gear===3?1.778:1.369
  const view=eye?.yaw
  for(let i=start;i<start+half-3;i++){
    const [x,y,z]=path[i]
    const d=(x-spec.x)**2+(z-spec.z)**2
    if(d>=best)continue
    const vx=x-eye.x,vz=z-eye.z
    const range=hypot(vx,vz)
    const behind=Number.isFinite(view)?max(0,.749*range-vx*sin(view)-vz*cos(view)):0
    const delta=Number.isFinite(spec.y)?spec.y-y:0
    const cost=d+.33*delta*delta+max(0,margin-range)*83+2.8*behind*behind
    if(cost>=best||walker&&!walker.valid(x,z,.316))continue
    best=cost
    at=i+.5
  }
  return at
}

export function residentRoute(scene,spec,eye,person,stride,circuit){
  const {world:w,walker}=scene
  const choice=nearest(w,spec)
  let route=null
  if(choice?.link)route=angled(w,choice,stride,circuit)
  else if(choice?.cross){
    const {x1,x2,z1,z2}=choice.cross
    route=turnLoop(x1,(z1+z2)*.5,choice.y,PI/2,x2-x1,stride,z2-z1)
  }else if(choice){
    const {lane}=choice
    const offset=(lane?.334:.517)+.072*person.variant
    route={path:circuit(w,lane,offset,stride),alley:!!lane,streetAngle:0}
  }
  route??=levelWalk(w,walker,spec,stride)
  if(!route&&w.runs?.length)route={path:circuit(w,null,.539,stride),alley:false,streetAngle:0}
  if(!route)return null
  return {...route,circuit:true,at:initial(route,spec,eye,person,walker)}
}
