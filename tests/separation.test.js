import assert from 'node:assert/strict'
import test from 'node:test'
import { calendar, weather } from '../src/climate.js'
import { district } from '../src/district.js'
import { humanGroup } from '../src/figure.js'
import { stride } from '../src/math.js'
import { Walker } from '../src/nav.js'
import { actors, footpath, gait, MAX_PEOPLE, spawnPeople } from '../src/people.js'
import { crowdClear, pedestrianPoses } from '../src/separation.js'

const world=district(),climate=weather(calendar(6,8,645))
const profile=spawnPeople(world,climate,144)[0]
const flat={solids:[],patches:[{x1:-2,x2:2,z1:-90,z2:90,y:0,steps:0}]}
const pedestrian=(gear=0,x=-.56,z=7.8,direction=1)=>({
  ...profile,gear,scale:1,pace:1.7,rhythm:0,at:50,
  path:Array.from({length:300},(_,i)=>[x,0,z+(i-49.5)*.40*direction])
})

function visit(people,x,z,yaw=0,w=flat){
  const walker=new Walker(w,{x,z,yaw,pitch:0})
  const scene={world:w,walker,people,sky:{climate}}
  const frame=time=>{
    const poses=pedestrianPoses(scene,time,walker.pose(),gait)
    assert.ok(crowdClear(walker.crowd,walker.x,walker.z),'Player entered a person or carried object')
    return poses
  }
  return {scene,walker,frame}
}

test('approaching pedestrians pass a stationary viewer and return to their own lane',()=>{
  for(const gear of [0,3,4]){
    const {walker,frame}=visit([pedestrian(gear)],-.56,13.4)
    const start=walker.pose()
    let last,excursion=0
    for(let i=0;i<780;i++){
      const [pose]=frame(i/60),[x,,z]=pose.center
      if(last&&last.swing===pose.swing){
        const foot=1-pose.swing
        assert.deepEqual(pose.foot[foot],last.foot[foot],'Supporting foot slid')
      }
      if(Math.abs(z-walker.z)<.1)excursion=Math.max(excursion,Math.abs(x-walker.x))
      last=pose
    }
    assert.deepEqual(walker.pose(),start)
    assert.ok(excursion>.73&&Math.abs(last.center[0]-walker.x)<.03)
  }
})

test('both directions of every flight allow passage without leaving the treads',()=>{
  for(const lane of [null,...world.loops])for(const r of lane?.stairs||world.runs){
    for(const dir of [-1,1]){
      const path=footpath(world,lane,-dir*(lane?.355:.575))
      if(dir<0)path.reverse()
      const index=path.findIndex(([,,z])=>Math.abs(z-(r.z1+r.z2)/2)<.21)
      const [x,,z]=path[index]
      const gear=[0,3,4][(r.i+dir+1)%3]
      const person={...pedestrian(gear),path,alley:!!lane,at:index-5.4}
      const {walker,frame}=visit([person],x,z,dir<0?0:Math.PI,world)
      let previous,passed=false
      for(let i=0;i<156&&!passed;i++){
        if(i&&dir>0)walker.update(1/24,0,1,true)
        const [pose]=frame(i/24),[px,,pz]=pose.center
        assert.ok(walker.valid(px,pz))
        if(previous)assert.ok(Math.hypot(px-previous[0],pz-previous[2])<.1,'Pedestrian jumped')
        const [fx,fy,fz]=pose.foot[1-pose.swing]
        assert.ok(walker.valid(fx,fz,.14)&&Math.abs(walker.height(fx,fz,true)-fy)<.01)
        previous=pose.center
        passed=dir*(pz-walker.z)>.15
      }
      assert.ok(passed,`Blocked on ${r.name} flight ${r.i}, direction ${dir}`)
    }
  }
})

test('a lateral sprint clears actual moving bodies, shoes, baskets and umbrellas',()=>{
  for(const gear of [0,1,2,3,4,5]){
    const person={...pedestrian(gear),variant:.995,scale:1.075,build:1.18}
    const {walker,frame}=visit([person],1.55,8.3,-Math.PI/2)
    let nearest=Infinity
    for(let i=0;i<52;i++){
      if(i)walker.update(1/24,0,1,true)
      const [pose]=frame(i/24)
      if(Math.hypot(pose.center[0]-walker.x,pose.center[2]-walker.z)>1.55)continue
      const {buffer}=humanGroup(person,pose,1)
      for(let k=0;k<buffer.length;k+=stride){
        const dy=buffer[k+1]-walker.y
        if(dy< -1.7||dy>.12)continue
        nearest=Math.min(nearest,(buffer[k]-walker.x)**2+(buffer[k+2]-walker.z)**2)
      }
    }
    assert.ok(nearest>.18**2&&nearest<1,`Unexpected clearance for gear ${gear}`)
  }
})

test('two umbrellas pass each other without intersecting or stopping',()=>{
  const pair=[pedestrian(3,-.54),pedestrian(3,.54,13.8,-1)]
  for(const p of pair){p.variant=.99;p.scale=1.075}
  const {scene,frame}=visit(pair,0,25)
  let passed=false
  for(let i=0;i<130;i++){
    const [a,b]=frame(i/15)
    const [u,v]=scene.motion.agents.map(agent=>agent.disks[1])
    assert.ok(Math.hypot(u.x-v.x,u.z-v.z)>=u.r+v.r)
    passed=a.center[2]>b.center[2]+1
  }
  assert.ok(passed)
})

test('a viewer on either end plaza leaves room to turn and walk back',()=>{
  const path=profile.path
  for(const sign of [1,-1])for(const gear of [0,3,4]){
    const end=sign>0?world.landings[0]:world.landings.at(-1)
    const at=(sign>0?path.length:path.length/2)-12.16
    const person={...profile,gear,at,scale:1.075,variant:.999,pace:1.7,rhythm:0}
    const {frame,walker}=visit([person],(end.x1+end.x2)/2,end.z,0,world)
    let last
    for(let i=0;i<300;i++){
      const [pose]=frame(i/20)
      const [x,,z]=pose.center
      if(last)assert.ok(Math.hypot(x-last[0],z-last[2])<.105,'Turn skipped a step')
      const [fx,fy,fz]=pose.foot[1-pose.swing]
      assert.ok(Math.abs(walker.height(fx,fz,true)-fy)<.01)
      last=pose.center
    }
    assert.ok(sign*(last[2]-end.z)>4,'Pedestrian never finished turning')
  }
})

test('even the busiest lunch crowds leave room for three animals',()=>{
  const busy={...climate,hour:13,period:'lunch',rain:0}
  assert.equal(MAX_PEOPLE,17)
  for(let i=0;i<12;i++)assert.ok(spawnPeople(world,busy,i).length+3<=20)
})

test('a narrow passage stops contact and permits backing away',()=>{
  const corridor={...flat,patches:[{...flat.patches[0],x1:-.48,x2:.48}]}
  const {walker,frame}=visit([pedestrian(0,0)],0,10,Math.PI,corridor)
  for(let i=0;i<100;i++){
    if(i)walker.update(1/30,0,1,true)
    assert.ok(frame(i/30)[0].center[2]<walker.z)
  }
  const stopped=walker.z
  for(let i=100;i<120;i++){
    walker.update(1/30,0,-1)
    frame(i/30)
  }
  assert.ok(walker.z>stopped+.9)
})

test('enabling or reseeding a crowd never hides a nearby person or drops their shadows',()=>{
  const rendered={...world,groups:[...world.groups]}
  const {scene,walker}=visit([],0,0,0,rendered)
  for(let i=0;i<4;i++){
    walker.crowd=null
    const person=spawnPeople(rendered,climate,68+i)[0]
    const [x,,z]=gait(person,0).center
    walker.x=x;walker.z=z;walker.y=walker.height(x,z)+1.58
    scene.people=[person]
    actors(scene,0,walker.pose())
    assert.ok(crowdClear(walker.crowd,x,z))
    assert.equal(scene.feet.length,1)
    assert.equal(scene.soles.length,2)
    assert.equal(rendered.groups.length,scene.staticCount+1)
  }
})
