import test from 'node:test'
import assert from 'node:assert/strict'
import { AnimalRig } from '../src/animalRig.js'
import { animals } from '../src/animals.js'
import { pugLocation, pugMotion } from '../src/pugMotion.js'
import { stride } from '../src/math.js'

const dog={kind:'pug',cat:false,edited:true,x:1.038,y:.028,z:-1.448,yaw:.151,walk:1.106,start:37.285,phase:1.539}
const day={hour:13,temp:33,rain:0}
const night={hour:2,temp:14,rain:0}
const point=(m,p)=>{
  const {x,z,yaw}=m.root
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+.001*(p.x*c+p.z*s),z+.001*(p.z*c-p.x*s)]
}
const close=(a,b,e=2e-8)=>assert.ok(Math.abs(a-b)<e,`${a} differs from ${b}`)

test('placement time, walking strip and turn direction agree with the collision centre',()=>{
  const fixed={x:dog.x,y:dog.y,z:dog.z,yaw:dog.yaw}
  assert.deepEqual(pugLocation({...dog,edited:false},dog.start+4,day),fixed)
  assert.deepEqual(pugLocation({...dog,kind:'cat'},dog.start+4,day),fixed)
  assert.deepEqual(pugLocation(dog,dog.start-1,day),fixed)
  for(const [yaw,phase,walk] of [[0,.3,0],[1.61,4.24,.367],[-2.386,1.539,1.106],[.318,5.218,2.5]]){
    const p={...dog,yaw,phase,walk}
    const initial=pugMotion(p,p.start,day)
    let furthest=0
    for(let j=0;j<1500;j++){
      const t=(initial.home+8.5)*j/1499
      const q=pugLocation(p,p.start+t,day)
      const shifted=pugMotion({...p,start:0},t,day)
      for(const k of ['x','y','z','yaw'])close(q[k],shifted.root[k])
      const dx=q.x-p.x,dz=q.z-p.z
      close(dx*Math.cos(yaw),dz*Math.sin(yaw))
      const ahead=dx*Math.sin(yaw)+dz*Math.cos(yaw)
      assert.ok(ahead>=-1e-8&&ahead<=walk+1e-8)
      furthest=Math.max(furthest,ahead)
    }
    close(furthest,walk)
    assert.deepEqual(pugLocation(p,p.start+initial.home+6,day),{...fixed,yaw})
  }
})

test('the four paws remain fixed in street space during every stance, including turns',()=>{
  for(const phase of [1.53,4.26]){
    const p={...dog,phase,yaw:phase-.73}
    const raised=new Set(),landed=new Set()
    const end=pugMotion(p,p.start,day).home+8.66
    let previous
    for(let j=0;j/90<end;j++){
      const m=pugMotion(p,p.start+j/90,day)
      const planted=m.paws.filter(a=>a.y<1e-6)
      assert.ok(planted.length>=2,'no support')
      for(const [i,paw] of m.paws.entries()){
        if(paw.y>18)raised.add(paw.name)
        if(!previous)continue
        const q=previous.paws[i]
        if(q.y>1e-6&&paw.y<1e-6)landed.add(paw.name)
        if(!q.planted||!paw.planted)continue
        const [x,z]=point(m,paw),[u,v]=point(previous,q)
        close(x,u);close(z,v)
      }
      previous=m
    }
    assert.equal(raised.size,4)
    assert.deepEqual(raised,landed)
  }
})

const project=(f,v,j)=>f.p[j]+v[0]*f.x[j]+v[1]*f.y[j]+v[2]*f.z[j]
const mix=(a,b,t)=>a+(b-a)*t
test('skinning, feet, muzzle clearance and joint weights agree at all three distances',()=>{
  for(const lod of [0,1,2]){
    const rig=new AnimalRig(dog,lod,0),rest=rig.rest
    let lowNose=1
    const snap=new Map()
    for(const {name,second,start,end} of rig.parts){
      assert.ok(start<end)
      if(!second)continue
      const limb=name.replace(/(High|Low)$/,'')
      for(let k=start;k<end;k+=stride){
        const id=limb+'/'+rest[k]+'/'+rest[k+1]+'/'+rest[k+2]
        const w=rest[k+13]
        const bone=w===0?name:w===1?second:name+'/'+second+'/'+w
        if(snap.has(id))assert.equal(snap.get(id),bone)
        else snap.set(id,bone)
      }
    }
    for(const t of [0,.583,1.071,1.293,2.197,3.116,3.62,3.881,4.232,5.27,6.488,8.344,9.623,11.13,15.711]){
      const time=dog.start+t
      const cpu=rig.move(time,day,[],false),gpu=rig.move(time,day,[],true)
      const v=cpu.buffer,{skeleton}=gpu
      const m=pugMotion(dog,time,day)
      let low=1,radius2=0
      assert.ok(Object.keys(skeleton).length>=20)
      for(const {name,start,end,second,target} of rig.parts){
        const primary=skeleton[name],other=skeleton[second]
        let floor=1
        for(let k=start;k<end;k+=stride){
          const y=v[k+1]-dog.y
          floor=Math.min(floor,y)
          low=Math.min(low,y)
          radius2=Math.max(radius2,(v[k]-cpu.x)**2+(v[k+2]-cpu.z)**2)
          if(name==='head'&&rest[k+1]>-21&&rest[k+1]<-9&&rest[k+2]>94&&Math.abs(rest[k])<14)lowNose=Math.min(lowNose,y)
          if((k-start)%(stride*103)!==0)continue
          const p=[0,1,2].map(j=>target?mix(rest[k+j],target[k+j-start],primary.amount):rest[k+j])
          for(let j=0;j<3;j++){
            const a=project(primary,p,j)
            close(v[k+j],other?mix(a,project(other,p,j),rest[k+13]):a,2e-6)
            assert.ok(Number.isFinite(v[k+j+3]))
          }
        }
        const paw=m.paws.find(a=>a.name===name)
        if(paw&&paw.y<1e-6)close(floor,0,.00025)
      }
      close(low,0,.00025)
      assert.ok(radius2<.39**2,'outside collision allowance')
    }
    assert.ok(lowNose>.005&&lowNose<.024,'sniff above paving')
  }
})

test('scent pause, glance, breathing and overnight rest do not depend on camera movement',()=>{
  const rig=new AnimalRig(dog,2,0)
  const at=(t,c=day)=>rig.move(dog.start+t,c,[],true).skeleton
  const start=at(.29),sniff=at(4.15),glance=at(6.611)
  assert.ok(start.jaw.amount>.44&&sniff.jaw.amount<.005)
  assert.ok(sniff.head.p[1]<start.head.p[1]-.14)
  assert.ok(Math.abs(glance.head.z[0])>.00066)
  assert.ok(Math.abs(at(4.15).head.p[2]-at(4.443).head.p[2])>.0001)
  const asleep=at(43,night)
  assert.ok(asleep.eyes.amount>.95)
  assert.ok(asleep.jaw.amount<.02)
  assert.notDeepEqual(asleep.body,at(43.36,night).body)
  assert.deepEqual(pugLocation(dog,dog.start+43,night),pugLocation(dog,dog.start,night))
})

test('moving paw shadows honour the remaining people and animal slots',()=>{
  for(const count of [1,18,19,20]){
    const world={animals:[dog],groups:[],lamps:[]}
    const s={world,sky:{climate:day,dayMix:1},gpuSkin:true,feet:Array(count).fill([]),soles:Array(count*2).fill([])}
    const t=dog.start+8.634
    animals(s,t,{x:0,y:dog.y+1,z:dog.z-8})
    const m=pugMotion(dog,t,day),slots=Math.min(2,20-count)
    assert.equal(world.groups.length,1)
    close(world.groups[0].x,m.root.x);close(world.groups[0].z,m.root.z)
    assert.equal(s.feet.length,count+slots)
    assert.equal(s.soles.length,s.feet.length*2)
    if(slots===2)for(const [j,paw] of m.paws.entries()){
      const toe=9*Math.cos(paw.pitch)
      const [x,z]=point(m,{x:paw.x+toe*Math.sin(paw.yaw),z:paw.z+toe*Math.cos(paw.yaw)})
      const sole=s.soles[count*2+j]
      close(sole[0],x);close(sole[2],z);close(sole[1],dog.y+(paw.y+9*Math.sin(paw.pitch))*.001)
    }
  }
})
