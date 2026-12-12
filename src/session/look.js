import {siteKey} from '../live/sites.js'
import {visibleSites} from './sites.js'
import {visibleFlights} from '../live/escalator.js'
import { Walker } from '../nav.js'
import { region, surfaceHeight, blocked } from '../terrain.js'

const round=n=>Math.round(n*1000)/1000
const fields=(from,list)=>Object.fromEntries(list.map(k=>[k,round(from[k])]))
export function observe(world,camera){
  const frame=fields(camera,['x','y','z','yaw','pitch'])
  const walker=new Walker(world)
  const {x,z,yaw}=frame,c=Math.cos(yaw),s=Math.sin(yaw)
  const distance=p=>Math.hypot(p.x-x,p.z-z)
  // Project candidates onto landings, including the one down the next
  // flight. The grade is handled by the sightline, not a fixed Y cutoff.
  const candidates=[],spots=[]
  const radii=[.17,.26,.35,.48,.62,.83,1.08,1.33]
  for(const ahead of [1.4,1.9,2.43,2.96,3.54,4.19,4.85,5.43,6.1,6.8,7.55,8.4,9.28,10.1]){
    for(const fraction of [0,.22,-.22,.44,-.44,.64,-.64]){
      const side=ahead*fraction
      const a=round(x+c*side+s*ahead),b=round(z-s*side+c*ahead)
      const tile=region(world,a,b)
      if(!tile||tile.steps||!walker.valid(a,b,.17))continue
      const y=surfaceHeight(tile,a,b,true)
      const tilt=Math.atan2(y+.47-camera.y,ahead)-camera.pitch
      if(Math.abs(tilt)>.82)continue
      let visible=true
      for(let l=.16;l<ahead-.15;l+=.18){
        const t=l/ahead,u=x+(a-x)*t,v=z+(b-z)*t
        const py=walker.height(u,v,true)
        if(!Number.isFinite(py)||py>camera.y+(y+.38-camera.y)*t-.02||blocked(world,u,v,.019)){
          visible=false;break
        }
      }
      if(!visible)continue
      let width=0
      for(const radius of radii){
        if(!walker.valid(a,b,radius*1.08))break
        let level=true
        for(let i=0;i<12;i++){
          const h=walker.height(a+radius*Math.cos(i*Math.PI/6),b+radius*Math.sin(i*Math.PI/6),true)
          if(!Number.isFinite(h)||Math.abs(h-y)>.025){level=false;break}
        }
        if(!level)break
        width=round(radius*1.414)
      }
      if(!width)continue
      const score=.34*Math.abs(ahead-2.85)+Math.abs(tilt)*1.8+Math.abs(fraction)*1.4
        +Math.max(0,.82-width)*6+(fraction===0?.29:0)
      candidates.push({score,x:a,y:round(y),z:b,yaw:round(Math.atan2(a-x,b-z)),width})
    }
  }
  for(const {score,...p} of candidates.sort((a,b)=>a.score-b.score)){
    if(spots.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>.85))spots.push(p)
    if(spots.length===6)break
  }
  // Test the line of sight to the middle of each run and plant both
  // brackets on the same tread. Leave clearance above the walking path.
  const spans=[]
  for(const run of world.runs??[]){
    const a=(run.x1+run.x2)/2,width=round(run.x2-run.x1-.16)
    for(let i=0;i<run.count;i++){
      const b=run.z1+(run.z2-run.z1)*(i+.5)/run.count
      const ahead=(b-z)*c+(a-x)*s,side=(a-x)*c-(b-z)*s
      if(ahead<2.8||ahead>14||Math.abs(side)>ahead*.66||width<1.85)continue
      const feet=walker.height(a,b,true),top=feet+3.48
      if(!Number.isFinite(feet)||Math.abs(Math.atan2(top-.58-camera.y,ahead)-camera.pitch)>.72)continue
      if([-1,1].some(d=>Math.abs(walker.height(a+d*width/2,b,true)-feet)>.036))continue
      const cost=Math.abs(ahead-4.3)+Math.abs(side)
      spans.push({cost,x:round(a),y:round(top),feet:round(feet),z:round(b),yaw:0,width})
    }
  }
  const cables=[]
  for(const {cost,...v} of spans.sort((a,b)=>a.cost-b.cost)){
    if(cables.every(p=>Math.abs(v.z-p.z)>2.05))cables.push(v)
    if(cables.length===4)break
  }
  const nearby=[]
  for(const room of [...world.interiors,...world.stalls]){
    const [x,y,z]=room.pos
    if(world.hiddenPlots?.has(siteKey(x,y,z)))continue
    nearby.push({kind:room.trade??room.kind,x,y,z,angle:room.angle,width:room.width,depth:room.depth})
  }
  for(const name of ['coolCart','doufunao','coldNoodles']){
    const thing=world[name]
    if(thing){
      const [x,y,z]=thing.pos
      nearby.push({kind:name,x,y,z,angle:thing.angle})
    }
  }
  const buildings=visibleSites(world,frame,world.hiddenPlots??new Set()).slice(0,4)
    .map(({room,form,levels,door:[x,y,z,angle]})=>({kind:room??form??'house',levels,...fields({x,y,z,angle},['x','y','z','angle'])}))
  return {...frame,buildings,flights:visibleFlights(world,frame),spans:cables,spots:spots.slice(0,6),nearby:nearby.sort((a,b)=>distance(a)-distance(b)).slice(0,7)
    .map(p=>({kind:p.kind,...fields(p,Object.keys(p).filter(k=>Number.isFinite(p[k])))}))}
}
