import assert from 'node:assert/strict'
import test from 'node:test'
import { anatomy, buildFace, blinkLayer } from '../src/humanFace.js'
import { attachKeys, faceKeys, faceShapes, keyBuffers, keyNames } from '../src/faceKeys.js'
import { expression, faceFade, visible } from '../src/faceExpression.js'
import { build } from '../src/humanBuilder.js'
import { frameFor, Rig } from '../src/humanRig.js'
import { humanGroup, phoneTier, rigFor } from '../src/figure.js'
import { World } from '../src/world.js'
import { rng, stride } from '../src/math.js'

function visitor(variant,age,feminine,hairStyle){
  return {variant,age,feminine,hairStyle,build:1,hair:0x251e19,skin:0xc68a67,trim:0x483e37,
    style:feminine?5:2,glasses:age>.8,cap:false,scale:1,gear:0}
}
const people=[visitor(.4174,.52,false,1),visitor(.6247671281453222,.27,true,1),visitor(.3940606713294983,.834,false,0)]
const pose={center:[0,0,0],heading:0,phase:.3,foot:[[-.1,0,0],[.1,0,0]],footYaw:[0,0],seconds:2,slope:0,
  strideA:[.5,0],strideB:[.5,0]}
const index=Object.fromEntries(keyNames.map((n,i)=>[n,i]))
function capture(make){
  const w=new World(813),c=w.cell(0,0)
  w.cell=()=>c
  make(w.root)
  return c.buffer.slice(0,c.n)
}
// Mean displacement of the face vertices selected by `where`, in millimetres.
function shift(p,shapes,lod,name,where){
  const rest=capture(f=>buildFace(f,p,lod)),s=shapes.head,span=s.keys*6
  const sum=[0,0,0]
  let n=0
  for(let i=0;i<s.count;i++){
    const k=i*stride,x=rest[k]*1000,y=rest[k+1]*1000,z=rest[k+2]*1000
    if(!where(x,y,z,rest[k+8]))continue
    const r=s.slot[i]
    n++
    if(r<0)continue
    for(let c=0;c<3;c++)sum[c]+=s.delta[r*span+index[name]*6+c]*1000
  }
  assert.ok(n>0,'no vertices selected for '+name)
  return sum.map(v=>v/n)
}

test('every shape key keeps the vertex layout of the resting face',()=>{
  const random=rng(5150)
  for(let j=0;j<5;j++){
    const p=visitor(random(),random(),j%2===1,j%4)
    for(const lod of [0,1]){
      const count=capture(f=>buildFace(f,p,lod)).length
      const lids=lod===0?capture(f=>blinkLayer(f,p,0)).length:0
      for(const key of faceKeys){
        const q={...p,faceKey:key.traits}
        assert.equal(capture(f=>buildFace(f,q,lod)).length,count,key.name+' face at detail '+lod)
        if(lod===0)assert.equal(capture(f=>blinkLayer(f,q,key.lids??0)).length,lids,key.name+' lids')
      }
    }
  }
})

test('keys exist at both close detail levels and attach to the rig',()=>{
  for(const p of people.slice(0,2))for(const lod of [0,1]){
    const shapes=faceShapes(p,lod)
    assert.deepEqual(shapes.names,keyNames)
    assert.equal(!!shapes.lids,lod===0)
    const rig=new Rig(p,lod,build)
    const head=rig.parts.find(q=>q.name==='head')
    assert.ok(attachKeys(rig,shapes))
    assert.equal(head.keys,shapes.head)
    assert.ok(shapes.head.count<(head.to-head.from)/stride,'haircut stays unkeyed')
    for(const name of ['head','lids'])if(shapes[name]){
      const s=shapes[name]
      assert.ok(s.delta.every(Number.isFinite))
      assert.ok(s.delta.length>0&&s.slot.some(v=>v>=0))
    }
    // Shared skinning never merges vertices that move differently.
    const slot=(part,v)=>{
      const i=v-part.from/stride
      return part.keys&&i<part.keys.count?part.keys.slot[i]:-1
    }
    for(const part of rig.parts)for(let v=part.from/stride;v<part.to/stride;v++){
      const q=rig.shared[v]
      if(q>=0)assert.equal(slot(part,q/stride),slot(part,v))
    }
  }
  assert.equal(faceShapes(people[0],2),null)
  // A different face never accepts another visitor's keys.
  const other=new Rig(people[1],1,build)
  assert.equal(attachKeys(other,faceShapes(people[0],1)),false)
})

test('keys move the expected regions of the face',()=>{
  for(const p of people)for(const lod of [0,1]){
    const h=anatomy(p),shapes=faceShapes(p,lod)
    const mouth=h.mouth,width=h.lipWidth
    const corners=(x,y,z)=>Math.abs(Math.abs(x)-width)<4&&Math.abs(y-mouth)<4&&z>40
    const smile=shift(p,shapes,lod,'smile',corners)
    assert.ok(smile[1]>1.5,'smile lifts the corners '+smile[1])
    const down=shift(p,shapes,lod,'mouthDown',corners)
    assert.ok(down[1]<-1,'the corners fall '+down[1])
    const chin=shift(p,shapes,lod,'jawOpen',(x,y,z)=>Math.abs(x)<12&&y<mouth-14&&y>mouth-34&&z>40)
    assert.ok(chin[1]<-4&&chin[2]<0,'the chin drops and retracts '+chin)
    const lower=shift(p,shapes,lod,'jawOpen',(x,y,z)=>Math.abs(x)<8&&y<mouth-2&&y>mouth-9&&z>60)
    assert.ok(lower[1]<-3,'the lower lip follows the jaw '+lower[1])
    const upper=shift(p,shapes,lod,'jawOpen',(x,y,z)=>Math.abs(x)<8&&y>mouth+2&&y<mouth+9&&z>60)
    assert.ok(Math.abs(upper[1])<.6,'the upper lip stays '+upper[1])
    const joined=shift(p,shapes,lod,'jawOpen',(x,y,z)=>Math.abs(Math.abs(x)-width)<1.5&&Math.abs(y-mouth)<3&&z>40)
    assert.ok(Math.abs(joined[1])<.15*Math.abs(lower[1]),'the corners stay joined '+joined[1])
    const forehead=shift(p,shapes,lod,'jawOpen',(x,y)=>y>0)
    assert.ok(Math.hypot(...forehead)<.01)
    const brows=(x,y)=>Math.abs(Math.abs(x)-h.eye)<12&&Math.abs(y-h.brow)<5
    assert.ok(shift(p,shapes,lod,'browRaise',brows)[1]>1)
    const medial=(x,y)=>Math.abs(Math.abs(x)-h.eye+14)<5&&Math.abs(y-h.brow)<5
    assert.ok(shift(p,shapes,lod,'browKnit',medial)[1]<-.5)
    const pucker=shift(p,shapes,lod,'pucker',(x,y,z)=>x>width-4&&x<width+2&&Math.abs(y-mouth)<3&&z>40)
    assert.ok(pucker[0]<-1.5,'the corners come together '+pucker[0])
  }
})

test('animated weights deform the keyed rig and zero weights reproduce it',()=>{
  const p=people[0]
  for(const lod of [0,1]){
    const plain=new Rig(p,lod,build),keyed=new Rig(p,lod,build)
    assert.ok(attachKeys(keyed,faceShapes(p,lod)))
    const bones=frameFor(p,pose)
    const zero=new Float32Array(keyNames.length)
    const a=plain.animate(p,{...pose,bones},[],zero).buffer.slice()
    const b=keyed.animate(p,{...pose,bones},[],zero).buffer.slice()
    assert.deepEqual(a,b)
    // Weights too small to see are dropped, without a step at the threshold.
    const faint=keyed.animate(p,{...pose,bones},[],zero.map(()=>.004)).buffer.slice()
    assert.deepEqual(a,faint)
    assert.equal(visible(.008),.008)
    assert.ok(visible(.006)>0&&visible(.006)<.006&&visible(.0061)>visible(.006))
    const open=zero.slice()
    open[index.jawOpen]=1
    const c=keyed.animate(p,{...pose,bones},[],open).buffer
    const head=keyed.parts.find(q=>q.name==='head')
    let moved=0,outside=0
    for(let k=0;k<c.length;k+=stride){
      const d=Math.hypot(c[k]-a[k],c[k+1]-a[k+1],c[k+2]-a[k+2])
      if(d>1e-4){if(k>=head.from&&k<head.to)moved++;else outside++}
    }
    assert.ok(moved>100)
    assert.equal(outside,0)
  }
})

test('the lids blink, squint and widen with keys attached',()=>{
  const p=people[1],rig=new Rig(p,0,build)
  const lids=rig.parts.find(q=>q.name==='lids')
  const before=lids.target
  assert.ok(attachKeys(rig,faceShapes(p,0)))
  const bones=frameFor(p,pose)
  const zero=new Float32Array(keyNames.length)
  const open=rig.animate(p,{...pose,bones:{...bones,lids:{...bones.lids,blink:0}}},[],zero).buffer.slice()
  const shut=rig.animate(p,{...pose,bones:{...bones,lids:{...bones.lids,blink:1}}},[],zero).buffer.slice()
  const wide=rig.animate(p,{...pose,bones:{...bones,lids:{...bones.lids,blink:-.1}}},[],zero).buffer.slice()
  // A blink takes over from a squint rather than closing the lids twice.
  const squint=Float32Array.from(keyNames,n=>n==='squint'?1:0)
  const blinking=rig.animate(p,{...pose,bones:{...bones,lids:{...bones.lids,blink:1}}},[],squint).buffer.slice()
  // Compare against the stored closed target in head coordinates.
  const plain=new Rig(p,0,build)
  const reference=plain.animate(p,{...pose,bones:{...bones,lids:{...bones.lids,blink:1}}},[],zero).buffer
  let worst=0,widened=0
  for(let k=lids.from;k<lids.to;k+=stride){
    for(let c=0;c<3;c++)worst=Math.max(worst,Math.abs(shut[k+c]-reference[k+c]),Math.abs(blinking[k+c]-reference[k+c]))
    widened=Math.max(widened,Math.hypot(wide[k]-open[k],wide[k+1]-open[k+1],wide[k+2]-open[k+2]))
  }
  assert.ok(worst<2e-5,'closed lids '+worst)
  assert.ok(widened>1e-4)
  assert.equal(before.length,lids.to-lids.from)
})

test('worker results carry their keys across a transfer',()=>{
  const p=people[2],rig=new Rig(p,1,build)
  attachKeys(rig,faceShapes(p,1))
  const transfer=[rig.rest.buffer,rig.shared.buffer,rig.group.buffer.buffer,...keyBuffers(rig.keys)]
  const copy=structuredClone({rig},{transfer}).rig
  assert.equal(rig.rest.length,0)
  const clone=Object.assign(Object.create(Rig.prototype),copy)
  assert.equal(clone.parts.find(q=>q.name==='head').keys,clone.keys.head)
  const weights=new Float32Array(keyNames.length).fill(.5)
  const fresh=new Rig(p,1,build)
  attachKeys(fresh,faceShapes(p,1))
  const bones=frameFor(p,pose)
  assert.deepEqual(clone.animate(p,{...pose,bones},[],weights).buffer,fresh.animate(p,{...pose,bones},[],weights).buffer)
  const keys=faceShapes(p,0)
  const moved=structuredClone({keys},{transfer:keyBuffers(keys)}).keys
  assert.ok(moved.lids.blink&&moved.head.delta.length>0)
})

test('expressions are continuous, deterministic and fade before the baked levels',()=>{
  const hawker={...people[0],role:'produce',gear:4,path:[]}
  const porter={...people[2],role:'porter',gear:4,porter:true,path:[]}
  const resting={...people[1],path:[]}
  for(const [person,extra] of [[hawker,{}],[porter,{slope:.6}],[resting,{rest:1}],[people[0],{}]]){
    let previous=null,talk=0,peak=new Float32Array(keyNames.length)
    for(let t=0;t<240;t+=1/120){
      const w=expression(person,{...pose,...extra,seconds:t})
      assert.deepEqual(w,expression(person,{...pose,...extra,seconds:t}))
      for(let i=0;i<w.length;i++){
        assert.ok(w[i]>=0&&w[i]<=1.2)
        peak[i]=Math.max(peak[i],w[i])
        // Syllables open and close in about 50 ms. Mood changes over seconds.
        const limit=['jawOpen','lipsPress','pucker','stretch','browRaise'].includes(keyNames[i])?.16:.05
        if(previous)assert.ok(Math.abs(w[i]-previous[i])<limit,keyNames[i]+' jumps at '+t.toFixed(3))
      }
      if(w[index.jawOpen]>.2)talk++
      previous=w
    }
    if(person===hawker||person===resting)assert.ok(talk>120,'speech '+talk)
    if(person===porter)assert.ok(peak[index.browKnit]>.4&&peak[index.squint]>.2)
  }
  // The viewer's reflection has no route and no one to talk to.
  for(let t=0;t<120;t+=.05)assert.ok(expression(people[1],{...pose,rest:1,seconds:t})[index.jawOpen]<.05)
  const fixed=expression({...people[0],expression:{smile:.7,jawOpen:0}},pose)
  assert.ok(Math.abs(fixed[index.smile]-.7)<1e-6&&fixed[index.jawOpen]===0)
  assert.equal(faceFade(4),1)
  assert.equal(faceFade(10.6),0)
  assert.equal(faceFade(3.2,true),1)
  assert.equal(faceFade(4.45,true),0)
  assert.deepEqual(frameFor(people[0],pose).head.keys,expression(people[0],pose))
})

test('faces keep the street clock while the gait clock waits',()=>{
  const person={...people[1],path:[],role:'produce',gear:4}
  const waiting={...pose,seconds:3}
  humanGroup(person,waiting,1,[],true,3)
  assert.ok(attachKeys(rigFor(person,0),faceShapes(person,0)))
  const at=t=>Array.from(humanGroup(person,waiting,1,[],true,t).keys)
  assert.deepEqual(at(20),Array.from(expression(person,{seconds:20,slope:waiting.slope,rest:waiting.rest})))
  assert.notDeepEqual(at(20),at(20.3))
  // Without a street clock the gait clock still drives the face.
  assert.deepEqual(Array.from(humanGroup(person,waiting,1,[],true).keys),Array.from(expression(person,waiting)))
})

test('phones keep expressions on the two nearest faces and ease the others out',()=>{
  phoneTier(true)
  try{
    const crowd=[0,1,2].map(i=>({...people[i],path:[],role:'produce',gear:4}))
    const range=[1.2,2,2.8]
    for(const [i,p] of crowd.entries()){
      humanGroup(p,pose,range[i],[],true,0)
      assert.ok(attachKeys(rigFor(p,0),faceShapes(p,0)))
    }
    const frame=t=>crowd.map((p,i)=>humanGroup(p,{...pose,seconds:t},range[i],[],true,t).keys)
    let keys
    for(let t=0;t<2;t+=1/30)keys=frame(t)
    assert.ok(keys[0].some(w=>w>0)&&keys[1].some(w=>w>0))
    assert.ok(keys[2].every(w=>w===0))
    // The third visitor steps closest. Its face eases in while the one
    // that lost its place eases out.
    range[2]=.8
    keys=frame(2)
    const share=c=>rigFor(crowd[c],0).share
    assert.ok(share(2)>0&&share(2)<.1&&share(1)>.9)
    for(let t=2+1/30;t<3;t+=1/30)keys=frame(t)
    assert.equal(share(2),1)
    assert.equal(share(1),0)
    assert.ok(keys[1].every(w=>w===0))
  }finally{phoneTier(false)}
})
