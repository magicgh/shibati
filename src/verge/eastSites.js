import {PI,abs,cos,sin,floor,min,max,clamp,rng} from '../math.js'
import {blocked,inside} from '../terrain.js'

// The lanes east of the main stair run at every heading, so their verge is
// laid out in each link's own frame. Sweepings, seedlings and moss gather
// in the gutter against a doorstep or a house wall where the broom does
// not reach, never in the trodden middle of the lane.
const kinds={litter:[.34,.21,.075,150,.62],meadow:[.44,.232,.31,72,1.2],shade:[.4,.23,.35,28,2.2]}

function stretches(world){
  const out=[]
  for(const l of world.east?.links??[]){
    const d=[sin(l.angle),cos(l.angle)],n=[cos(l.angle),-sin(l.angle)]
    for(const s of l.sections){
      if(s.steps||s.hi-s.lo<1.1)continue
      out.push({l,s,d,n,y:l.y+s.top})
    }
  }
  return out
}

// Index the paving and walls beside each stretch for the support search.
export function eastFlats(world){
  return stretches(world).map(({l,s,d,n,y})=>{
    const xs=[],zs=[]
    for(const t of [s.lo,s.hi])for(const o of [-l.half-.6,l.half+.6]){
      xs.push(l.x+d[0]*t+n[0]*o);zs.push(l.z+d[1]*t+n[1]*o)
    }
    return {x1:min(...xs),x2:max(...xs),z1:min(...zs),z2:max(...zs),y}
  })
}

// Local x runs along the kerb, local z points at it, as in place.js.
export const turned=p=>{
  const c=cos(p.angle),s=sin(p.angle)
  return (u,v)=>[p.x+u*c+v*s,p.z-u*s+v*c]
}

function supports(mesh,at,rx,rz,y,datum,limit){
  const low=max(y-limit,datum-.0146),high=y+limit
  const solid=(u,v)=>{
    const [x,z]=at(u,v),h=mesh.level(x,z,datum)
    return h>=low&&h<=high
  }
  for(let i=-18;i<=18;i++)if(!solid(rx*i/18,0)||!solid(0,rz*i/18))return false
  for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++)if(!solid(rx*i/7,rz*j/6))return false
  return true
}

export function eastVerge(world,mesh,chosen,hash,tradeAt){
  const candidates=[]
  for(const {l,s,d,n,y} of stretches(world))for(const side of [-1,1]){
    const r=rng(hash(l.name+'|'+l.id+'|'+s.lo.toFixed(2)+'|'+side+'|east'))
    const humidity=r()
    for(const [kind,[width,depth,height,,pitch]] of Object.entries(kinds)){
      const tries=Math.ceil((s.hi-s.lo)/pitch)+1
      for(let k=0;k<tries;k++){
        const t=r(s.lo+.3,s.hi-.3)
        const inset=depth*.5+(kind==='litter'?r(.015,.37):r(.008,.075))
        const o=side*(l.half-inset)
        candidates.push({kind,variant:kind,width,depth,height,east:true,
          x:l.x+d[0]*t+n[0]*o,z:l.z+d[1]*t+n[1]*o,y,datum:y,inset,
          angle:l.angle+side*PI/2,side,name:l.name,segment:l.id,main:false,stairs:false,
          seed:floor(r(1,2147483647)),shade:humidity,moisture:clamp(humidity*.74+r(.04,.3)),
          density:r(.42,.97),rank:r()+(kind==='litter'?0:humidity*.45)})
      }
    }
  }
  candidates.sort((a,b)=>b.rank-a.rank)
  const placed={litter:0,meadow:0,shade:0}
  for(const p of candidates){
    const [,,,quota,spacing]=kinds[p.kind]
    if(placed[p.kind]>=quota)continue
    const at=turned(p),rx=p.width/2,rz=p.depth/2
    const {x,z,datum}=p
    if(chosen.some(q=>Math.hypot(q.x-x,q.z-z)<(q.kind===p.kind?spacing:.52)))continue
    if(world.interiors?.some(a=>inside(a,x,z,.3)))continue
    if(blocked(world,x,z,.06))continue
    const y=mesh.level(x,z,datum)
    if(!Number.isFinite(y)||abs(y-datum)>.017)continue
    let clear=true
    for(const u of [-rx,0,rx])for(const v of [-rz,rz]){
      const [a,b]=at(u,v)
      if(blocked(world,a,b,.009)||abs(mesh.level(a,b,datum)-y)>.025)clear=false
    }
    if(!clear)continue
    // Small axis-aligned probes along the turned footprint stand in for a
    // rotated box, so the wall face beside it never reads as an obstacle.
    for(let i=-2;i<=2&&clear;i++)for(const v of [-.5,.5]){
      const [a,b]=at(rx*i/2.5,rz*v)
      if(mesh.busy(a,b,.045,.045,y+.001,y+p.height)){clear=false;break}
    }
    if(!clear)continue
    if(p.kind==='litter'&&!supports(mesh,at,rx,rz,y,datum,.012))continue
    chosen.push({...p,y,ordinal:placed[p.kind],trade:tradeAt(x,z)})
    placed[p.kind]++
  }
}
