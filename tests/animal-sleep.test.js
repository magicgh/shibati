import test from 'node:test'
import assert from 'node:assert/strict'
import {AnimalRig} from '../src/animalRig.js'
import {bedtime} from '../src/animalSleep.js'
import {birds} from '../src/birds.js'
import {World} from '../src/world.js'
import {stride} from '../src/math.js'

const december={index:345,temp:9,rain:0}

// The first clock hour at which the animal is asleep or awake again.
function edge(home,asleep){
  let previous=bedtime(home,{...december,hour:12}).asleep
  for(let s=12*3600;s<36*3600;s++){
    const hour=(s/3600)%24,now=bedtime(home,{...december,hour}).asleep
    if(now!==previous&&now===asleep)return hour
    previous=now
  }
}

test('the cat and the dog sleep through the night and are up by day',()=>{
  for(const cat of [true,false]){
    const home={cat,x:0,y:0,z:0,yaw:0},rig=new AnimalRig(home,2,1)
    for(const hour of [.58,2,5.5]){
      const pose=rig.move(7,{...december,hour},[],true).skeleton
      assert.ok(pose.body.amount>.99,'curled up or chin on the paws')
      assert.ok(pose.eyes.amount>.95,'eyes closed')
    }
    for(const hour of [10.25,15,19]){
      assert.equal(bedtime(home,{...december,hour}).asleep,false)
      assert.ok(rig.move(7,{...december,hour},[],true).skeleton.body.amount<.01)
    }
  }
})

test('settling down and waking follow the clock seconds without a jump',()=>{
  for(const cat of [true,false]){
    const home={cat,x:0,y:0,z:0,yaw:0},rig=new AnimalRig(home,2,1)
    for(const start of [edge(home,true),edge(home,false)]){
      let last=null
      for(let s=-2;s<45;s+=1/15){
        const g=rig.move(50+s,{...december,hour:(start+s/3600+24)%24},[],false)
        const v=g.buffer.slice(0,g.n)
        if(last)for(let k=0;k<g.n;k+=stride){
          // A swishing tail tip covers about 3 cm in a fifteenth of a second.
          assert.ok(Math.hypot(v[k]-last[k],v[k+1]-last[k+1],v[k+2]-last[k+2])<.045)
        }
        last=v
      }
    }
  }
})

// The skeleton handed to the compute kernel must rebuild the CPU mesh: the
// coiled body as a morph target and the tail as a chain of two batches.
test('the GPU skeleton reproduces the curled cat and its jointed tail',()=>{
  const project=(f,v,j)=>f.p[j]+v[0]*f.x[j]+v[1]*f.y[j]+v[2]*f.z[j]
  const home={cat:true,x:.4,y:.2,z:-.3,yaw:2.96},onset=edge(home,true)
  for(const lod of [0,1,2]){
    const rig=new AnimalRig(home,lod,1),rest=rig.rest,joints=new Map()
    const tail=rig.parts.filter(p=>p.name.startsWith('tail'))
    assert.deepEqual(tail.map(p=>[p.name,p.second]),[['tail','tailMid'],['tailMid','tailTip']])
    for(const {name,second,start,end} of tail)for(let k=start;k<end;k+=stride){
      const id=rest[k]+'/'+rest[k+1]+'/'+rest[k+2],w=rest[k+13]
      const bone=w===0?name:w===1?second:name+'/'+second+'/'+w
      if(joints.has(id))assert.equal(joints.get(id),bone,'a crack between the tail batches')
      else joints.set(id,bone)
    }
    for(const hour of [13,onset+12/3600,onset+27/3600,1.5]){
      const c={...december,hour},cpu=rig.move(31,c,[],false).buffer.slice(),{skeleton}=rig.move(31,c,[],true)
      for(const {name,start,end,second,target} of rig.parts){
        const primary=skeleton[name],other=second&&skeleton[second]
        for(let k=start;k<end;k+=stride*37){
          const p=[0,1,2].map(j=>target?rest[k+j]+(target[k+j-start]-rest[k+j])*primary.amount:rest[k+j])
          for(let j=0;j<3;j++){
            const a=project(primary,p,j),b=other?a+(project(other,p,j)-a)*rest[k+13]:a
            assert.ok(Math.abs(cpu[k+j]-b)<2e-6,name)
          }
        }
      }
    }
  }
})

function street(){
  const w=new World()
  for(let i=0;i<18;i++)w.landings[i]={x1:-3,x2:3,z1:10*i-3,z2:10*i+3,y:-i}
  w.patches=w.landings.map(a=>({...a}))
  w.finish()
  w.staticCount=w.groups.length
  return w
}
function frame(w,t,eye,{dayMix=1,rain=0,feet=[]}={}){
  w.groups.length=w.staticCount
  birds({world:w,sky:{dayMix,climate:{hour:8,temp:20,rain}},feet},t,eye)
  return w.groups.slice(w.staticCount).filter(g=>g.bird)
}

test('sparrows forage on the paving by day, scatter from people and stay away at night',()=>{
  const w=street(),eye={x:0,y:-3+1.58,z:30}
  let flock=frame(w,10,eye)
  assert.ok(flock.length>=3)
  for(let t=10;t<16;t+=1/30)flock=frame(w,t,eye)
  assert.ok(flock.every(g=>g.buffer.every(Number.isFinite)))
  const near=flock.find(g=>Math.abs(g.minY+.143+.007+3)<.01)
  assert.ok(near,'a sparrow on the landing')
  const foot=[near.x,-3,near.z,1]
  for(let t=16;t<19;t+=1/30)flock=frame(w,t,eye,{feet:[foot]})
  assert.ok(flock.every(g=>Math.hypot(g.x-foot[0],g.z-foot[2])>.9))
  assert.equal(frame(w,100,eye,{dayMix:0}).length,0)
  assert.equal(frame(w,200,eye,{rain:.8}).length,0)
})
