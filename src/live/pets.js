import {region,blocked,surfaceHeight,polygon} from '../terrain.js'
import {homeward,pugLocation,sleepingPug} from '../pugMotion.js'
import {cos,sin,PI,abs,min} from '../math.js'

function outline(p){
  const c=cos(p.yaw),s=sin(p.yaw)
  return polygon([[-.161,-.24],[.161,-.24],[.169,.309],[-.169,.309]]
    .map(([u,v])=>[p.x+c*u+s*v,p.z-s*u+c*v]))
}
export function petFootprint(p,t,climate){
  return outline(pugLocation(p,t,climate))
}

// Inspect the whole shoulder-width strip, not just the initial position.
// Keep a resting pet on its spot when there isn't room for a complete step.
export function walkingSpace(state,layer,p){
  if(!p.edited||p.kind!=='pug'||!state.world.patches.length)return
  const world=state.world
  const floor={patches:world.patches,solids:(world.baseSolids??world.solids).concat(layer.solids.filter(a=>a!==p.anchor))}
  function fits(x,z){
    if(blocked(floor,x,z,.423))return false
    for(let j=0;j<12;j++){
      const u=x+.415*cos(j*PI/6),v=z+.415*sin(j*PI/6)
      const h=surfaceHeight(region(floor,u,v),u,v,true)
      if(!Number.isFinite(h)||abs(h-p.y)>.027)return false
    }
    return true
  }
  if(!fits(p.x,p.z))return
  const eye=state.walker
  const facing=p.yaw
  let best=.19
  for(const offset of [0,.33,-.33,.65,-.65,.93,-.93,1.21,-1.21,1.55,-1.55,1.83,-1.83,PI]){
    const yaw=facing+offset
    for(let n=1;n<=14;n++){
      const walk=.081*n
      const x=p.x+sin(yaw)*walk,z=p.z+cos(yaw)*walk
      if(!fits(x,z)||eye&&Math.hypot(eye.x-x,eye.z-z)<.86)break
      const merit=walk-abs(offset)*.056
      if(merit>best){best=merit;p.yaw=yaw;p.walk=walk}
    }
  }
  if(!p.walk)return
  const index=layer.solids.indexOf(p.anchor)
  if(index>=0)layer.solids.splice(index,1)
  layer.movingSolids.push(outline(p))
  p.start=state.seconds??0
  p.lastTime=p.start
}

export function movingPets(state,layer,t,eye,out){
  const c=state.sky.climate,clock={...c,hour:(c.hour+(state.clockSecond||0)/3600)%24}
  for(const p of layer.animals??[]){
    if(!p.walk||p.kind!=='pug')continue
    // A dog out on its round at bedtime walks it home first. Then restart at
    // the bed after a night, even if the world clock jumped. Breathing and
    // blinking still use the running simulation time.
    if(sleepingPug(clock,p)){
      p.homeward=(p.homeward||p.awake)&&homeward(p,t,clock)
      p.awake=false
      if(!p.homeward){
        p.placed??=p.start??t
        p.start=t
      }
    }else{
      p.homeward=false
      p.awake=true
    }
    const dt=Math.max(0,min(t-p.lastTime,.25))
    const next=pugLocation(p,t,clock)
    const prev=pugLocation(p,t-dt,clock)
    const near=body=>Math.hypot(next.x-body.x,next.z-body.z)<.643&&
      Math.hypot(next.x-body.x,next.z-body.z)<Math.hypot(prev.x-body.x,prev.z-body.z)
    if(near(eye)||state.walker?.crowd?.some(near)||blocked(state.world,next.x,next.z,.316))p.start+=dt
    out.push(petFootprint(p,t,clock))
    p.lastTime=t
  }
}
