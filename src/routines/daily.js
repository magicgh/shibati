import { World } from '../world.js'
import { sin, smooth, cos, TAU, exp, clamp } from '../math.js'
import { homeRoutine } from '../interiorHome.js'
import { teaRoutine } from '../interiorTea.js'
import entry from './entry.js'
import verge, {vergeKey} from '../verge/index.js'

// Keep the seed with the property, even if the owner moves a house to a
// different landing. No world coordinates or sequential world RNG here.
const seeds={home:65371,tea:5143,noodles:11441,hotpot:32003,supplies:20281}
const seasons=new WeakMap()
export function seasonalGroups(state,light){
  const {world,signs,contact,sky:{climate:c}}=state
  const key=vergeKey(c)
  const saved=seasons.get(world)
  if(saved&&saved.key===key&&saved.signs===signs&&saved.contact===contact)return saved.groups
  const garden=new World(3137)
  garden.detail(2,()=>verge(garden.root,world,c,signs,contact))
  garden.finish()
  light(garden.groups,world.lamps,.56)
  // Only one season is resident. Unchanged arrays are shared by successive
  // inventories. The renderer handles distance and frustum culling per cell.
  seasons.set(world,{key,signs,contact,groups:garden.groups})
  return garden.groups
}

export function entrances(inside,world,c,signs){
  for(const room of world.interiors||[]){
    const {kind,width,depth,pos,angle}=room
    const seed=seeds[kind]
    if(!seed||!pos)continue
    const g=inside.root.child(...pos,angle)
    inside.seeded(seed,()=>inside.detail(2,()=>entry(g,kind,width,depth,seed,c.hour,c,signs)))
  }
}

export function domestic(inside,a,c,open,steam,signs){
  const run=a.kind==='homeRoutine'?homeRoutine:teaRoutine
  const g=inside.root.child(...a.pos,a.angle)
  inside.seeded(seeds[a.interior]+c.index,()=>inside.detail(2,()=>run(g,a,c,open,steam,signs)))
}

// A fan should not jump to an unrelated blade angle on the minute when
// the weather changes. Integrate its own motion, with a short coast to rest.
const spindles=new WeakMap()
export function fanAngle(a,t,c,open){
  const code=seeds[a.interior]||1
  const phase=(code%281)*.0174
  const target=open?smooth(18,31,c.temp)*(5.3+.92*sin(phase)+.28*cos(c.hour*.57+phase)):0
  let motor=spindles.get(a)
  if(!motor||t<motor.t||t-motor.t>2||motor.day!==c.index||Math.abs(c.hour-motor.hour)>.51){
    motor={t,day:c.index,hour:c.hour,angle:(phase+target*t)%TAU,speed:target}
    spindles.set(a,motor)
    return motor.angle
  }
  const dt=t-motor.t
  const inertia=target>motor.speed?.68:1.31
  const coast=1-exp(-dt/inertia)
  motor.angle=(motor.angle+target*dt+(motor.speed-target)*inertia*coast)%TAU
  motor.speed+=(target-motor.speed)*coast
  motor.t=t
  motor.hour=c.hour
  return motor.angle
}

// Steam height, drift, and the lifetime of each wisp are defined in warmth.js
// and air.js. Keep the thermal clock separate from particle flight. Steam
// from a served dish fades between serving rounds; a boiling kettle pulses.
export function markHeat(sources,begin,interior){
  for(let i=begin;i<sources.length;i++){
    const s=sources[i]
    s.interior=interior
    if(!s.heat)s.heat=interior==='tea'?'kettle':interior==='home'?'bowl':'pot'
    s.stagger=s.offset||0
    if(s.heat==='bowl'){
      s.offset=0
      s.weight*=.97
    }else if(s.heat==='pot')s.weight*=.81
    else if(s.heat==='kettle')s.weight*=.77
    s.output=s.weight
  }
}

export function tendHeat(steam,c,second,t){
  const minute=(c.hour*60+(second||0)/60)%30
  // See vapour() in warmth.js. Its phase is multiplied by the total real
  // uptime, so changing a bowl's flight rate every minute would jump whole
  // wisps on long visits. Use a gentle, constant lift (.88 thermal lifetimes)
  // and let the amount of water released cool from the actual serving time.
  const cooling=13.6+clamp((c.temp-9)/22)*4.1-clamp(c.wind*.38)*2.4
  for(const s of steam){
    if(s.output===undefined)continue
    const phase=s.stagger*.83+(seeds[s.interior]||1)%43
    // No sudden extinguishing at the last mouthful. Do not use simulated
    // calendar speed for the small fluctuations over a real flame.
    const breath=.955+.026*sin(t*.51+phase)+.019*cos(t*.89+phase*1.73)
    let flow=1
    if(s.heat==='bowl'){
      s.offset=.88*cooling-minute
      const tail=1-.84*smooth(19,29.75,minute)
      flow=exp(-minute/(cooling+s.stagger*.28))*tail
    }
    s.weight=s.output*breath*flow
  }
}
