import {
  DataArrayTexture, DataTexture, RepeatWrapping, LinearFilter, NearestFilter,
  LinearMipmapLinearFilter, FloatType, RedFormat, Vector2, Vector3, Vector4,
  NodeMaterial, DoubleSide, BackSide
} from 'three/webgpu'
import {
  uniform, uniformArray, vec2, vec3, vec4, float, int, ivec2, texture, textureLoad, attribute,
  length, clamp, max, min, abs, mix, smoothstep, dot, normalize, exp, pow, fract, sin,
  Fn, If, Discard, select, positionGeometry
} from 'three/tsl'
import {M} from '../math.js'

export function uniforms(){
  const v = (x=0,y=0,z=0)=>uniform(new Vector3(x,y,z))
  const people=Array.from({length:12},()=>new Vector4(-999,0,-999,0))
  return {
    sun:v(), ambient:v(),sunPower:v(),zenith:v(),horizon:v(),haze:v(),
    dayMix:uniform(1),lampGain:uniform(1),amber:uniform(1),flux:uniform(1),
    wetness:uniform(.4),wind:uniform(1),rain:uniform(0),mist:uniform(1),
    eye:v(),shadowAB:uniform(new Vector2()),shadowDim:uniform(new Vector2()),
    time:uniform(0), resolution:uniform(new Vector2()), angles:v(), people,
    foot:uniformArray(people,'vec4'),exposure:uniform(1)
  }
}
export function setSky(u,sky,shadow){
  for (const k of ['sun','ambient','sunPower','zenith','horizon','haze'])u[k].value.fromArray(sky[k])
  for (const k of ['dayMix','lampGain','amber','flux'])u[k].value=sky[k]
  for (const k of ['wetness','wind','rain','mist'])u[k].value=sky.climate[k]
  u.shadowAB.value.set(shadow.A,shadow.B)
  u.shadowDim.value.set(shadow.W,shadow.H)
}

export function makeTextures(state) {
  const {tex,signs,shadow}=state
  const surfaces=new DataArrayTexture(tex.pixels,tex.N,tex.N,tex.count)
  surfaces.wrapS=surfaces.wrapT=RepeatWrapping
  const shopSigns=new DataTexture(signs.pixels,signs.width,signs.height)
  for(const t of [surfaces,shopSigns]) {
    t.generateMipmaps=true
    t.minFilter=LinearMipmapLinearFilter
    t.magFilter=LinearFilter
    t.anisotropy=4
    t.needsUpdate=true
  }
  const light=new DataTexture(shadow.map,shadow.W,shadow.H,RedFormat,FloatType)
  light.minFilter=light.magFilter=NearestFilter
  light.needsUpdate=true
  return {surfaces,shopSigns,light}
}

function solarShadow(u,light,world,incidence){
  const h=world.y.add(world.z.mul(.214))
  const st=world.xz.sub(u.shadowAB.mul(h)).add(vec2(32,14)).div(vec2(64,200))
  const texel=st.mul(u.shadowDim)
  const ij=ivec2(texel),blend=fract(texel)
  const bias=abs(incidence).oneMinus().mul(74).div(u.shadowDim.x).add(.014)
  const z=h.add(bias)
  const at=(x,y)=>float(textureLoad(light,ij.add(ivec2(x,y))).r.lessThanEqual(z))
  const lit=mix(mix(at(0,0),at(1,0),blend.x),mix(at(0,1),at(1,1),blend.x),blend.y)
  const within=abs(st.sub(.5))
  return select(max(within.x,within.y).lessThan(.499),lit,1)
}

export function skyMaterial(u, maps){
  const sky=new NodeMaterial()
  sky.side=BackSide
  sky.depthWrite=false
  sky.fragmentNode=Fn(()=>{
    const ray=normalize(positionGeometry.mul(vec3(1,1,-1)))
    const skyUV=ray.xz.div(abs(ray.y).add(.6))
    const cloud=texture(maps.surfaces,skyUV.add(u.time.mul(.00074))).depth(int(0)).r
    const t=smoothstep(-.19,.62,ray.y)
    const facing=max(0,dot(ray,u.sun))
    const corona=pow(facing,20).mul(.85).add(pow(facing,300).mul(1.4)).add(pow(facing,2410).mul(4)).mul(u.flux)
    const color=mix(u.horizon,u.zenith,t)
      .add(vec3(.23,.19,.17).mul(cloud).mul(u.dayMix))
      .add(vec3(1,float(.82).sub(u.amber.mul(.23)),float(.65).sub(u.amber.mul(.42))).mul(corona))
    return vec4(color,300)
  })()
  return sky
}

export function districtMaterial(u,maps){
  const mesh=new NodeMaterial()
  mesh.side=DoubleSide
  const pos=attribute('position','vec3'),nrm=attribute('faceNormal','vec3')
  const a=attribute('surfaceUV','vec3'),ac=attribute('occlusion','vec4'),color=attribute('pigment','vec3')
  const is=id=>abs(a.z.sub(id)).lessThan(.3)
  mesh.positionNode=Fn(()=>{
    const wave=u.time.mul(1.43).add(pos.x.mul(.82)).add(pos.z.mul(.54))
    const softness=select(is(M.ivy),a.y.mul(.066),select(is(M.leaf),a.y.mul(.021),0))
    return pos.add(vec3(sin(wave),sin(wave.mul(.71)).mul(.23),sin(wave.mul(.55))).mul(softness).mul(u.wind))
  })()
  mesh.fragmentNode=Fn(()=>{
    const ray=pos.sub(u.eye)
    const range=length(ray)
    const dir=normalize(ray)
    const sign=is(M.sign).or(is(M.sticker)), leaves=is(M.leaf).or(is(M.ivy))
    const albedo=texture(maps.surfaces,a.xy).depth(int(a.z.add(.1))).toVar()
    const letters=texture(maps.shopSigns,a.xy).rgb.toVar()
    const baseColor=color.toVar()
    const value=albedo.r.mul(255/191).toVar()
    const stain=albedo.g
    If(leaves.and(albedo.r.lessThan(.232)),()=>{Discard()})
    If(sign,()=>{
      baseColor.assign(letters);value.assign(1)
    }).ElseIf(is(M.plain),()=>{
      value.assign(.99)
    }).ElseIf(is(M.stone).or(is(M.block)).or(is(M.concrete)),()=>{
      baseColor.mulAssign(vec3(.91,1.06,1.1).add(vec3(.17,-.1,-.22).mul(stain)))
    }).ElseIf(is(M.peel).or(is(M.render)),()=>{
      baseColor.assign(mix(baseColor,vec3(.68,.41,.27),smoothstep(.72,.9,stain)))
      baseColor.b.mulAssign(float(1.06).sub(stain.mul(.21)))
    }).ElseIf(is(M.brick),()=>{
      baseColor.assign(mix(vec3(1,.97,.87).mul(color.r),baseColor,smoothstep(.08,.49,stain)))
    }).ElseIf(is(M.metal).or(is(M.shutter)),()=>{
      baseColor.assign(mix(baseColor,vec3(.62,.31,.13),stain))
    }).ElseIf(is(M.ivy),()=>{
      baseColor.mulAssign(vec3(.68,.54,.67).add(stain.mul(vec3(.46,.73,.37))))
    })
    const facing=select(dot(nrm,dir).greaterThan(0),nrm.negate(),nrm)
    const flat=abs(facing.y).greaterThan(.72)
    const wet=flat.and(is(M.stone))
    const bump=select(sign.or(is(M.plain)),0,select(is(M.stone),.68,1.25))
    const normalTex=albedo.ba.sub(128/255).mul(bump).div(range.mul(.084).add(1))
    const uvNormal=select(flat,vec3(normalTex.x,0,normalTex.y),
      select(abs(facing.x).greaterThan(abs(facing.z)),vec3(0,normalTex.yx),vec3(normalTex,0)))
    const normal=normalize(facing.add(uvNormal))
    const nd=clamp(dot(normal,dir.negate()),0,1)
    const nl=dot(normal,u.sun)
    const lit=solarShadow(u,maps.light,pos,nl)
    const cosine=select(leaves,abs(nl).mul(.44).add(.52),max(0,nl))
    const base=ac.x.mul(ac.x.mul(.21).add(.79)).mul(value).mul(value)
    const ambient=normal.y.mul(.14).add(.32).mul(ac.y).add(.073).add(normal.y.mul(.049))
    const lamps=vec3(1.85,.74,.29).mul(ac.z).add(vec3(.54,1.05,.94).mul(ac.w))
    const lighting=u.ambient.mul(ambient).add(u.sunPower.mul(cosine).mul(lit)).add(lamps.mul(u.lampGain))
    const result=baseColor.mul(baseColor).mul(base).mul(lighting).toVar()
    If(wet.or(is(M.glass)).or(is(M.metal)).or(is(M.tile)).or(is(M.shutter)),()=>{
      const gloss=select(wet,smoothstep(.28,.77,stain).mul(.76).add(.24).mul(clamp(u.wetness.mul(1.48).add(.18),.19,1.26)),
        select(is(M.glass),1,.18))
      const highlight=pow(max(0,nd.mul(2).mul(nl).add(dot(dir,u.sun))),select(wet,62,22)).mul(lit).mul(u.flux)
      const fresnel=pow(nd.oneMinus(),4).mul(.8).add(.034)
      const reflection=gloss.mul(ac.y.mul(.61).add(.1)).mul(fresnel)
        .add(select(is(M.glass),ac.y.add(.32).mul(.07).mul(stain.add(.44)),0))
        .mul(u.dayMix.mul(.83).add(.17))
      result.addAssign(vec3(.78,.94,1.07).mul(reflection).add(vec3(1.2,.92,.63).mul(highlight).mul(gloss)))
    })
    const emission=select(is(M.light),max(.1,ac.x).mul(2.5),
      select(is(M.night),.72,select(sign,max(0,ac.x.sub(1)),
        select(is(M.skyline).and(stain.greaterThan(.85)),u.dayMix.oneMinus().mul(.62),0))))
    result.addAssign(baseColor.mul(baseColor).mul(value).mul(emission).mul(u.lampGain.sqrt()))
    const fog=exp(range.negate().mul(u.mist).mul(min(65,range).mul(.000174).add(.005))).oneMinus()
    const scatter=pow(max(0,dot(dir,u.sun)),4).mul(range.mul(.006).add(.41)).add(lit.mul(.052)).mul(u.flux)
    const air=u.haze.add(vec3(1,float(.72).sub(u.amber.mul(.23)),float(.47).sub(u.amber.mul(.34))).mul(scatter))
    return vec4(mix(result,air,fog),select(wet,range.negate(),range))
  })()
  return mesh
}
