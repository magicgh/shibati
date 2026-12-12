import { Walker } from '../nav.js'
import { region, surfaceHeight } from '../terrain.js'

const round=n=>Math.round(n*1000)/1000
const fields=(from,list)=>Object.fromEntries(list.map(k=>[k,round(from[k])]))
export function observe(world,camera){
  const frame=fields(camera,['x','y','z','yaw','pitch'])
  const walker=new Walker(world)
  const {x,z,yaw}=frame,c=Math.cos(yaw),s=Math.sin(yaw)
  const distance=p=>Math.hypot(p.x-x,p.z-z)
  // Build a short menu of grounded locations, favouring the edges of a
  // landing. Reject locations that bridge a stair or overlap the player.
  const spots=[]
  for(const ahead of [1.95,2.5,1.52,3.17,3.72,4.33,5.7])for(const side of [.69,-.76,.06,1.35,-1.32]){
    const a=round(x+c*side+s*ahead),b=round(z-s*side+c*ahead)
    const tile=region(world,a,b)
    if(!tile||tile.steps||!walker.valid(a,b))continue
    const y=surfaceHeight(tile,a,b,true)
    if(Math.abs(y-camera.y+1.58)>.83)continue
    if(spots.some(p=>Math.hypot(p.x-a,p.z-b)<1))continue
    let width=0
    for(const radius of [.22,.32,.45,.61,.85]){
      if(!walker.valid(a,b,radius*1.22))break
      let level=true
      for(let i=0;i<8;i++){
        const height=walker.height(a+radius*Math.cos(i*Math.PI/4),b+radius*Math.sin(i*Math.PI/4),true)
        if(!Number.isFinite(height)||Math.abs(height-y)>.025)level=false
      }
      if(!level)break
      width=round(radius*1.73)
    }
    if(width)spots.push({x:a,y:round(y),z:b,yaw,width})
  }
  const nearby=[]
  for(const room of [...world.interiors,...world.stalls]){
    const [x,y,z]=room.pos
    nearby.push({kind:room.trade??room.kind,x,y,z,angle:room.angle,width:room.width,depth:room.depth})
  }
  for(const name of ['coolCart','doufunao','coldNoodles']){
    const thing=world[name]
    if(thing){
      const [x,y,z]=thing.pos
      nearby.push({kind:name,x,y,z,angle:thing.angle})
    }
  }
  return {...frame,spots:spots.slice(0,6),nearby:nearby.sort((a,b)=>distance(a)-distance(b)).slice(0,7)
    .map(p=>({kind:p.kind,...fields(p,Object.keys(p).filter(k=>Number.isFinite(p[k])))}))}
}
