import test from 'node:test'
import assert from 'node:assert/strict'
import { anatomy } from '../src/humanFace.js'
import { Rig } from '../src/humanRig.js'
import { orbital, eyeSurface } from '../src/portraitEyes.js'
import { ear } from '../src/portraitEar.js'
import { lipLine } from '../src/portraitMouth.js'
import { M, rng, stride } from '../src/math.js'

function visitor(variant,age,feminine,build=1){
  return {variant,age,feminine,build,hair:0x211a16,skin:0xc68a67,hairStyle:2,style:feminine?1:2}
}

test('the visible cornea sits in front of the socket and between both lids',()=>{
  const r=rng(67413)
  for(let i=0;i<72;i++){
    const h=anatomy(visitor(r(),r(),i%2===0,r(.91,1.15)))
    for(const side of [-1,1]){
      const eye=orbital(h,side)
      const center=eye.at(.5)
      const projection=center.globe(eye.irisY)-h.depth(center.x,eye.irisY)
      assert.ok(projection>3.7&&projection<10,'corneal projection in millimetres '+projection)
      assert.ok(center.bottom<eye.irisY&&center.top>eye.irisY)
      for(let i=0;i<=10;i++){
        const a=eye.at(i/10)
        assert.ok(a.top>=a.bottom)
        if(i<2||i>8)continue
        for(const v of [.25,.5,.75]){
          const y=a.bottom+(a.top-a.bottom)*v
          assert.ok(a.globe(y)>h.depth(a.x,y),'the sclera cuts into the socket')
        }
      }
    }
  }
})

test('iris coordinates and vertex colours survive each rendered corneal mesh',()=>{
  for(const p of [visitor(.99,.95,false),visitor(.292,.42,true)]){
    const h=anatomy(p)
    for(let lod=0;lod<3;lod++){
      const rig=new Rig(p,lod,part=>part('head',f=>{
        for(const side of [-1,1])eyeSurface(f,p,lod,h,side)
      }))
      const globes=[[],[]]
      for(let k=0;k<rig.rest.length;k+=stride){
        const b=rig.rest
        if(b[k+8]!==M.plain)continue
        const u=b[k+6]+64
        const v=b[k+7]-8*Math.round(b[k+7]/8)
        globes[b[k]>0?1:0].push({r:Math.hypot(u,v),red:b[k+9]})
      }
      for(const samples of globes){
        assert.ok(samples.some(q=>q.r<.58&&q.red<.39),'dark iris missing in the CPU mesh')
        assert.ok(samples.some(q=>q.r>1.16&&q.red>.6),'white of the eye missing')
        assert.ok(samples.every(q=>q.r<3.92),'UV out of cornea range')
      }
    }
  }
})

test('the conchal cavity remains visible on broad and narrow heads',()=>{
  for(const p of [visitor(.671,.18,false,1.08),visitor(.255,.18,true),
    visitor(.031,.51,false,.911),visitor(.99,.97,false),visitor(.779,.96,true)]){
    const h=anatomy(p)
    const rig=new Rig(p,0,part=>part('head',f=>{
      for(const side of [-1,1])ear(f,p,0,h,side)
    }))
    let count=0
    for(let k=0;k<rig.rest.length;k+=stride){
      const b=rig.rest
      // The first radial row is the centre of the concha.
      if(b[k+7]!==0)continue
      const width=h.sectionMM(1000*b[k+1])[2]
      assert.ok(Math.abs(b[k])*1000>width+.2)
      count++
    }
    assert.ok(count>0)
  }
})

test('age narrows the eyes without cloning the resting expression',()=>{
  const r=rng(531492)
  let old=0,young=0,raised=0,lowered=0
  for(let j=0;j<72;j++){
    const seed=r(),feminine=j%2===0
    const a=anatomy(visitor(seed,.13,feminine)),b=anatomy(visitor(seed,.98,feminine))
    const span=h=>{const {top,bottom}=orbital(h,1).at(.5);return top-bottom}
    young+=span(a)
    old+=span(b)
    assert.ok(b.halfEye<a.halfEye)
    const smile=lipLine(b,1)-lipLine(b,0)
    if(smile>2)raised++
    if(smile< -1.5)lowered++
  }
  assert.ok(young-old>47,'different age groups should have distinct apertures')
  assert.ok(raised>8&&lowered>8,'both soft smiles and downturned mouths')
})
