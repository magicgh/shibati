import { clamp, floor, rng, smooth } from './math.js'
import { outfit, trades } from './wardrobe.js'
import { residentRoute } from './residentRoutes.js'

const records=new WeakMap()
const occupations=new Set(trades.map(q=>q.role))
function source(scene){
  const list=new Map()
  for(const layer of [scene.world,scene.extra]){
    for(const item of layer?.residents??[]){
      if(!Number.isFinite(item.x)||!Number.isFinite(item.z))continue
      const id=Number.isFinite(item.id)?item.id:
        (Math.imul(floor(item.x*1000),0x8743e73)^Math.imul(floor(item.z*1000),0x33db49d))>>>0
      list.set(id,item)
    }
  }
  return list
}
function costume(scene,id,spec,skinTones){
  const role=occupations.has(spec.role)?spec.role:''
  const porter=role==='porter',loaded=porter||role==='produce'
  const seed=(Math.imul(id^0x149717,0x735a2d97)^scene.visit)>>>0
  const r=rng(seed),pick=values=>values[floor(r(0,values.length))]
  const {temp,rain,month,index,hour,period}=scene.sky.climate
  const choice=spec.gender==='female'||spec.gender!=='male'&&!porter&&r()<.46
  const years=Number.isFinite(spec.age)?clamp(spec.age,1,110):r(porter?31:19,80)
  const age=clamp((years-17)/66,.035,.994)
  const old=smooth(.57,.944,age)
  const chill=temp+r(-2.7,2.7),coat=chill<12.8
  const jacket=chill<18.4||rain>.29&&chill<22.5,warm=chill>23.4
  const style=choice?pick([1,4,5]):porter||role==='repair'?3:pick([0,2,3])
  const gear=loaded?4:role==='post'?5:role?1:rain>.045?3:period==='morning'?1:0
  const speed=Number.isFinite(spec.speed)?clamp(spec.speed,.4,1.65):1
  const p={residentId:id,edited:true,age,years,feminine:choice,role,style,gear,porter,warm,jacket,coat,
    variant:r(),skin:pick(skinTones),hair:pick(age>.82?[0x625b54,0x737169,0x3d3731]:
      [0x231e1b,0x191817,0x2a201c,0x181716]),
    build:r(.91,1.088)+(coat?.065:0),hairStyle:floor(r(0,4)),glasses:r()<(age>.67?.43:.161),
    cap:porter?rain>.03||r()<.39:style===3||style===0&&r()<.391,
    scale:r(.958,1.069)*(choice?.958:1)*(1-.027*age)*clamp(.511+.032*years,.572,1),
    sling:r()<.5?-1:1,produce:month??floor(index/30.5),
    pace:(r(1.586,1.797)-.196*old-(loaded?.131:0))*speed,rhythm:r(.117,.263),
    eaves:gear===3?scene.world.shelters:null}
  const attireSeed=(seed^Math.imul(index,7919)^floor(hour)*141417)>>>0
  outfit([p],scene.sky.climate,attireSeed)
  if(Number.isInteger(spec.color))p.shirt=clamp(spec.color,0,0xffffff)
  return {p,stride:.536-.051*old-(loaded?.018:0)}
}

// Build only on a real edit or wardrobe change. The people array may have
// been dropped by a layer rebuild. Keep the original arrival time, path,
// step and identity when the same resident appears in the replacement.
export function residentRoster(scene,time,eye,refresh,limit,circuit,skinTones){
  const before=records.get(scene)
  if(!scene.world.residents?.length&&!scene.extra?.residents?.length){
    if(!before)return null
    records.delete(scene)
    return []
  }
  const specs=source(scene)
  const climate=scene.sky.climate
  const stamp=[scene.visit,limit,climate.index,floor(climate.hour),climate.rain>.045,
    climate.temp<12.8,climate.temp<18.4,climate.temp>23.4]
  for(const [id,p] of specs)stamp.push(id,p.x,p.y,p.z,p.yaw,p.role,p.gender,p.age,p.speed,p.color,p.direction)
  const key=stamp.join('|')
  if(!refresh&&scene.people&&before?.key===key)return null
  const next=new Map()
  for(const [id,spec] of specs){
    if(next.size>=limit)break
    const {p,stride}=costume(scene,id,spec,skinTones)
    const old=before?.entries.get(id)
    const plan=[spec.x,spec.z,spec.yaw,spec.direction,stride].join('/')
    const route=old?.plan===plan?old.route:residentRoute(scene,spec,eye,p,stride,circuit)
    if(!route)continue
    Object.assign(p,route)
    p.arrival=old?.route===route?old.p.arrival:time
    next.set(id,{p,plan,route})
  }
  records.set(scene,{key,entries:next})
  return Array.from(next.values(),q=>q.p)
}
