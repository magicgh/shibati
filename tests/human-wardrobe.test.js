import assert from 'node:assert/strict'
import test from 'node:test'
import { meshProfile } from '../src/figure.js'
import { arms, legs, torso } from '../src/humanClothes.js'
import { luggage } from '../src/humanGear.js'
import { frameFor, Rig } from '../src/humanRig.js'
import { M, stride } from '../src/math.js'
import { actors, gait, MAX_PEOPLE, spawnPeople } from '../src/people.js'
import { seller, trades, textile } from '../src/wardrobe.js'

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
