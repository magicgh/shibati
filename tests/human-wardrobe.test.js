import assert from 'node:assert/strict'
import test from 'node:test'
import { meshProfile } from '../src/figure.js'
import { arms, legs, torso } from '../src/humanClothes.js'
import { luggage } from '../src/humanGear.js'
import { frameFor, Rig } from '../src/humanRig.js'
import { M, stride } from '../src/math.js'
import { portrait } from '../src/model.js'
import { actors, gait, MAX_PEOPLE, spawnPeople } from '../src/people.js'
import { print, seller, trades, textile } from '../src/wardrobe.js'
import { hairPlan } from '../src/portraitLocks.js'

const runs=[{x1:-1,x2:1,z1:6,z2:9,count:10,y:0,drop:1.4},
  {x1:-1,x2:1,z1:16,z2:20,count:12,y:-1.4,drop:1.6}]
const landings=[{z:0,z1:-3,z2:6,y:0},{z:12,z1:9,z2:16,y:-1.4},{z:23,z1:20,z2:26,y:-3}]
const street={runs,landings,shelters:[],loops:[{stairs:runs,flats:landings}]}
const day={index:215,month:7,period:'lunch',hour:13.33,temp:32,rain:0}
const visitors=(hour,seed,rain=0)=>spawnPeople(street,{...day,hour,rain},seed)

test('one walker per occupation, one separate cart keeper and a fixed combined cap',()=>{
  const pool=trades.map(t=>t.role)
  assert.equal(new Set([...pool,seller]).size,pool.length+1)
  for(const hour of [2,5.5,6,7.6,9,11.5,13,16.5,18.5,20.5,21.5,23]){
    for(const seed of [0,9,25489,0xff215c8a])for(const rain of [0,.54]){
      const people=visitors(hour,seed,rain)
      const roles=people.map(p=>p.role).filter(Boolean)
      assert.equal(roles.length,new Set(roles).size)
      assert.ok(!roles.includes(seller)&&people.length<=MAX_PEOPLE)
      for(const role of roles){
        const work=trades.find(t=>t.role===role)
        assert.ok(work.hours.some(([a,b])=>hour>=a&&hour<b))
        if(work.dry)assert.ok(!rain)
      }
      if(hour===9&&!rain)assert.deepEqual(roles.sort(),['clerk','porter','post','produce','repair'])
      if(hour===13&&!rain)assert.deepEqual(roles.sort(),['clerk','porter','produce','repair','tailor'])
    }
  }
  for(const pets of [2,5,12,20]){
    const scene={sky:{climate:day},world:{...street,groups:[],animals:Array(pets)}}
    actors(scene,0,{x:0,y:0,z:180})
    assert.ok(scene.people.length<=Math.max(0,19-pets))
    if(pets===5)assert.ok(scene.people.some(p=>p.porter))
  }
})

test('quiet nights can be empty and a visit does not place the same trade at the entrance',()=>{
  let empty=0,busy=0
  const initial=new Set(),directions=new Set()
  for(let seed=0;seed<80;seed++){
    const late=visitors(2,seed)
    assert.ok(late.length<=1)
    if(!late.length)empty++
    if(late.length)assert.ok(gait(late[0],0).center[2]>2)
    const midday=visitors(12,seed)
    busy+=midday.length
    const near=midday.filter(p=>!p.alley).sort((a,b)=>gait(a,0).center[2]-gait(b,0).center[2])
    initial.add(near[0].role)
    const porter=midday.find(p=>p.porter)
    directions.add(Math.sign(Math.cos(gait(porter,0).heading)))
  }
  assert.ok(empty>=60&&busy>80*11&&initial.size>=4)
  assert.equal(directions.size,2)
})

function apparel(part,p,lod){
  legs(part,p,lod)
  const waist=torso(part,p,lod)
  arms(part,p,lod)
  luggage(part,p,lod)
  return waist
}

test('temperatures alter layers, while a worker sees the same outfit as the live pose',()=>{
  const people=visitors(day.hour,119)
  const winter=spawnPeople(street,{...day,temp:6},119)
  assert.ok(winter.every(p=>p.coat&&p.jacket&&p.sleeve===0&&p.footwear!=='sandal'))
  assert.ok(people.every(p=>!p.jacket&&!p.coat))
  assert.ok(people.some(p=>p.age>.82))
  assert.equal(people.find(p=>p.porter).look,'singlet')
  assert.equal(winter.find(p=>p.porter).look,'porter')
  assert.ok(new Set(people.map(p=>p.look)).size>=9)
  assert.ok(new Set(people.map(p=>p.footwear)).size>=4)
  assert.ok(new Set(people.map(p=>p.cut)).size>=5)
  assert.deepEqual(people.map(meshProfile),visitors(day.hour,119).map(meshProfile))
  assert.notDeepEqual(people.map(meshProfile),visitors(day.hour,127).map(meshProfile))
  for(const p of people){
    const profile=meshProfile(p)
    for(const key of ['role','look','footwear','cut','pattern','parcel'])assert.equal(profile[key],p[key])
    assert.ok(!('path' in profile)&&!('eaves' in profile))
  }
})

test('a crowd mixes garment cuts while each trade keeps its working clothes',()=>{
  const monday={...day,index:317,month:10,hour:7.67,period:'morning',temp:14}
  const garments=new Map()
  let pupils=0
  for(const seed of [3,119,8217,98641]){
    for(const [when,crowd] of [['summer',visitors(day.hour,seed)],['winter',spawnPeople(street,{...day,temp:6},seed)],
      ['monday',spawnPeople(street,monday,seed)],['saturday',spawnPeople(street,{...monday,index:322},seed)]]){
      // No two passers-by wear the same garment cut from the same cloth.
      assert.equal(new Set(crowd.map(p=>[p.top,p.shirt,p.pattern].join())).size,crowd.length)
      assert.ok(new Set(crowd.map(p=>p.top)).size>=Math.min(9,crowd.length-2))
      for(const p of crowd){
        garments.set(p.top+(p.open?'-open':''),p)
        if(p.role==='clerk')assert.ok(p.top==='smock'&&(p.sleeve!==0||p.covers))
        if(p.role==='post')assert.ok(p.top==='post'&&p.legPrint===print.twill)
        if(p.porter)assert.ok((when==='summer'?['singlet','overshirt']:['suit','camo','mao','porter']).includes(p.top))
        if(p.open||p.top==='suit')assert.ok(p.inner!==undefined&&p.innerTop)
      }
      if(when==='monday')pupils+=crowd.filter(p=>p.top==='school'&&p.gear===2&&p.footwear==='trainer').length
      else assert.ok(crowd.every(p=>p.top!=='school'))
    }
  }
  assert.ok(pupils>=2&&garments.size>=30)
  // Lapels, open fronts, oversleeves and taped seams keep valid surfaces.
  for(const person of garments.values()){
    for(const lod of [0,2]){
      const {rest,parts}=new Rig(meshProfile(person),lod,apparel)
      for(const {name,from,to} of parts){
        for(let k=from;k<to;k+=stride){
          const n=rest[k+3]**2+rest[k+4]**2+rest[k+5]**2
          if(!(n>.001&&n<1.02)||!rest.subarray(k,k+stride).every(Number.isFinite))
            assert.fail(person.top+' invalid vertex on '+name+' at LOD'+lod)
        }
      }
    }
  }
})

test('most heads stay bare, straw comes out in the sun and knitted hats in the cold',()=>{
  const winter={...day,index:340,month:11,hour:9.5,period:'morning',temp:4}
  const hats={summer:new Map(),winter:new Map()}
  let people=0,bare=0
  for(let seed=0;seed<24;seed++){
    for(const [when,crowd] of [['summer',visitors(day.hour,seed)],['winter',spawnPeople(street,winter,seed)]]){
      for(const p of crowd){
        people++
        assert.equal(p.cap,!!p.hat)
        if(!p.hat){bare++;continue}
        hats[when].set(p.hat,(hats[when].get(p.hat)??0)+1)
        assert.ok(p.role!=='clerk'&&p.role!=='tailor'&&p.top!=='school')
        // Only short, set hair goes under a hat. Tied and loose hair stays out.
        if(p.feminine)assert.ok(hairPlan(p).waved)
        if(p.hat==='straw')assert.ok(when==='summer'&&p.gear!==3)
        if(p.hat==='knit')assert.ok(p.coat)
      }
    }
  }
  assert.ok(bare>.75*people)
  assert.ok(hats.summer.get('straw')>=6&&!hats.summer.has('knit'))
  assert.ok(hats.winter.get('knit')>=6&&hats.winter.get('army')>=2&&!hats.winter.has('straw'))
})

test('every hat stands clear of the hair beneath it at each distance',()=>{
  const heads=[{feminine:false,age:.3,hairStyle:2,variant:.31},{feminine:false,age:.86,hairStyle:3,variant:.74},
    {feminine:true,age:.8,hairStyle:0,variant:.52}]
  // Directions from the middle of the skull, in 10 degree cells. The top
  // cell is shared, since every azimuth meets there.
  const cell=(x,y,z)=>{
    const h=Math.hypot(x,z+.004),b=Math.floor((Math.atan2(y-.02,h)/Math.PI+.5)*18)
    const a=Math.floor((Math.atan2(z+.004,x)/Math.PI+1)*18)%36
    return [b>=15?648:a*18+b,Math.hypot(x,y-.02,z+.004)]
  }
  for(const hat of ['cap','post','straw','army','knit','flat'])for(const head of heads)for(const lod of [0,2]){
    const person={...head,hat,cap:true,style:head.feminine?1:0,scale:1,build:1,skin:0xc08060,hair:0x221d1a,
      trim:0x553322,warm:hat==='straw',coat:hat==='knit',jacket:hat!=='straw'}
    const {rest,parts:[{from,to}]}=new Rig(meshProfile(person),lod,(part,p)=>part('head',f=>portrait(f,p,lod===0,lod)))
    const reach=new Float32Array(649)
    for(let k=from;k<to;k+=4*stride){
      const at=(j,c)=>rest[k+j*stride+c]
      if(rest[k+8]!==M.cloth&&rest[k+8]!==M.plain)continue
      for(let s=0;s<=1;s+=.125)for(let t=0;t<=1;t+=.125){
        const q=[0,1,2].map(c=>{
          const near=at(0,c)+(at(1,c)-at(0,c))*s,far=at(3,c)+(at(2,c)-at(3,c))*s
          return near+(far-near)*t
        })
        const [i,d]=cell(...q)
        reach[i]=Math.max(reach[i],d)
      }
    }
    for(let k=from;k<to;k+=stride){
      if(!(rest.subarray(k,k+stride).every(Number.isFinite)&&Math.abs(Math.hypot(...rest.subarray(k+3,k+6))-1)<.01))
        assert.fail(hat+' invalid vertex at LOD'+lod)
      if(rest[k+8]!==M.hair||rest[k+1]<.04)continue
      const [i,d]=cell(rest[k],rest[k+1],rest[k+2])
      if(!(d<reach[i]))assert.fail(`${hat} at LOD${lod}: hair at ${rest[k+1].toFixed(3)} m shows through`)
    }
  }
})

test('workwear and gear have valid normals, UV codes and driving bones across all four LODs',()=>{
  const summer=visitors(day.hour,119),morning=visitors(9,47)
  const winter=spawnPeople(street,{...day,temp:6},8217)
  const sample=[...summer.filter(p=>p.role),morning.find(p=>p.role==='post'),
    ...winter.filter(p=>!p.role).slice(0,3)]
  for(const person of sample){
    const skeleton=frameFor(person,gait(person,.68))
    let high=Infinity
    for(let lod=0;lod<4;lod++){
      const rig=new Rig(meshProfile(person),lod,apparel)
      assert.ok(rig.rest.length<high)
      high=rig.rest.length
      let textured=false
      for(const {name,second,from,to} of rig.parts){
        assert.ok(skeleton[name]&&(!second||skeleton[second]))
        const data=rig.rest
        for(let k=from;k<to;k+=stride){
          const n=data[k+3]**2+data[k+4]**2+data[k+5]**2
          if(!(n>.001&&n<1.02))assert.fail(person.look+' invalid normal on '+name)
          for(let j=0;j<stride;j++){
            if(!Number.isFinite(data[k+j]))assert.fail(person.look+' invalid vertex on '+name)
          }
          if(name==='body'&&data[k+8]===M.cloth&&Math.abs(data[k+7]-textile(person.pattern,0))<1.3)
            textured=true
        }
      }
      assert.ok(textured)
      if(person.role==='clerk')assert.ok(rig.parts.some(p=>p.name==='apron0'&&p.second==='waist0'))
      if(person.gear===1)assert.ok(rig.parts.some(p=>p.name==='shopping'&&p.to>p.from))
    }
  }
})

test('a half-hour handover only refreshes the roster when a shift changes',()=>{
  const scene={sky:{climate:{...day,hour:11.42}},world:{...street,groups:[],animals:[]},visit:74}
  const roster=hour=>{
    scene.sky.climate.hour=hour
    actors(scene,0,{x:0,y:0,z:180})
    return scene.people
  }
  const morning=roster(11.42)
  assert.ok(morning.some(p=>p.role==='post'))
  assert.equal(morning,roster(11.48))
  assert.ok(!roster(11.51).some(p=>p.role==='post'))
  const lunch=roster(13.33)
  assert.equal(lunch,roster(13.61))
  assert.ok(lunch.some(p=>p.role==='produce'))
  scene.sky.climate.rain=.6
  assert.ok(!roster(13.61).some(p=>p.role==='produce'))
})
