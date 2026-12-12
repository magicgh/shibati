import test from 'node:test'
import assert from 'node:assert/strict'
import { district } from '../src/district.js'
import { Walker } from '../src/nav.js'
import { errands } from '../src/errands.js'
import { neighbours } from '../src/neighbours.js'
import { actors, spawnPeople, gait, MAX_PEOPLE } from '../src/people.js'
import { pedestrianPoses, crowdClear } from '../src/separation.js'
import { calendar, weather } from '../src/climate.js'

const world=district()
const summer=weather(calendar(7,4,800)),wet=weather(calendar(3,28,552))
const stations=world.east.stations
function sceneAt(id,climate=summer,visit=98641){
  const {x,z}=stations[id]
  const walker=new Walker(world,{x,z,yaw:0,pitch:0})
  return {world,walker,sky:{climate},visit,gpuSkin:true}
}
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2])

test('errands traverse every eastern link, the three approaches to the road and the gate on supported feet',()=>{
  const walker=new Walker(world)
  const trips=errands(world)
  assert.deepEqual(new Set(trips.flatMap(t=>t.roads)),new Set(world.east.links.map(l=>l.id)))
  for(const id of ['books','street','stairs','east','west','gate'])assert.ok(trips.some(t=>t.id===id))
  for(const {id,path} of trips){
    for(const [i,p] of path.entries()){
      const [x,y,z]=p,q=path[(i+1)%path.length]
      assert.ok(walker.valid(x,z,.362),id+' blocked on step '+i)
      assert.ok(Math.abs(walker.height(x,z,true)-y)<.001,id+' left the ground on step '+i)
      assert.ok(distance(p,q)<.668&&Math.abs(p[1]-q[1])<.184,id+' discontinuity')
    }
  }
})

test('the original main-street walkers stay on their walk, with no extra jobs or bodies',()=>{
  const scene=sceneAt('north')
  const {walker}=scene
  walker.x=.94;walker.z=3.26;walker.y=1.58
  const original=spawnPeople(world,summer,scene.visit)
  actors(scene,0,walker.pose())
  assert.equal(scene.people.length,original.length)
  assert.ok(scene.people.some(p=>p.district))
  for(const [i,p] of original.entries()){
    const q=gait(p,0).center
    if(Math.hypot(q[0]-walker.x,q[2]-walker.z)<35)assert.equal(scene.people[i].district,undefined)
    assert.equal(p.role,scene.people[i].role)
  }
})

test('a natural change of shift preserves visible residents and a new day can change them',()=>{
  const scene=sceneAt('shop',weather(calendar(7,4,779)))
  const eye=scene.walker.pose()
  actors(scene,0,eye,true)
  const old=scene.motion.agents.filter(a=>distance(a.base.center,[eye.x,0,eye.z])<10)
  assert.ok(old.length)
  scene.sky.climate=weather(calendar(7,4,780))
  actors(scene,.04,eye,true)
  for(const a of old){
    const b=scene.motion.agents.find(b=>b.person.variant===a.person.variant)
    assert.ok(b&&distance(a.base.center,b.base.center)<.19)
  }
  scene.sky.climate=wet
  actors(scene,.08,eye,true)
  assert.ok(scene.people.some(p=>p.district&&p.gear===3))
})

test('on foot through connected courts, a change of route never replaces a close walker',()=>{
  for(const climate of [summer,wet]){
    const scene=sceneAt('north',climate)
    const {walker}=scene
    const people=spawnPeople(world,climate,scene.visit)
    scene.roster={people};scene.people=people
    let time=0,last=null,rest=0,moved=0
    for(const id of ['northIn','u1','u2','yard35','u2','u3','u4','u5','upper','shop','moon','yard44']){
      const {x,z}=stations[id]
      let best=Infinity,wait=0
      for(let j=0;j<510&&Math.hypot(x-walker.x,z-walker.z)>.35;j++){
        const eye=walker.pose()
        neighbours(scene,time,eye,gait)
        const pos=pedestrianPoses(scene,time,eye,gait)
        assert.ok(crowdClear(walker.crowd,eye.x,eye.z))
        assert.ok(scene.people.length<=MAX_PEOPLE)
        assert.equal(new Set(scene.people.map(p=>p.path)).size,people.length)
        for(const [i,p] of pos.entries()){
          if(!scene.people[i].district)continue
          if(p.rest>.8)rest++
          assert.ok(walker.valid(p.center[0],p.center[2],.29))
          if(!last)continue
          if(last.people[i].path===scene.people[i].path)assert.ok(distance(p.center,last.pos[i].center)<.23)
          else{
            moved++
            assert.ok(distance(p.center,[eye.x,0,eye.z])>11)
            assert.ok(distance(last.pos[i].center,[eye.x,0,eye.z])>11)
          }
        }
        last={people:scene.people,pos}
        walker.yaw=Math.atan2(x-walker.x,z-walker.z)
        walker.update(.05,wait>28?-.98:wait>9?.92:0,wait>9?.11:1,false,true)
        const d=Math.hypot(x-walker.x,z-walker.z)
        if(d<best-.02){best=d;wait=0}else wait++
        time+=.05
      }
      assert.ok(Math.hypot(x-walker.x,z-walker.z)<.39,'cannot enter '+id)
    }
    assert.ok(rest>0&&moved>0)
  }
})
