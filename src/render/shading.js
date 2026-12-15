import { celestialUniforms, setCelestial, celestial, nightGlow, cityGlow } from './celestial.js'
import { shadeWardrobe } from "../wardrobeShader.js"
import { patina } from './patina.js'
import { glowSkyline, cityShade, roomTint } from '../skyline/luminaire.js'
import { riverLight } from './yangtze.js'
import { grade, field, lightRect } from '../geography.js'
import { bottleGlass } from './bottle.js'
import { rainSlopes, waterMask, reflectWater } from './water.js'
import { shadePortrait, skinRelief, skinSky, skinWrap } from "../portraitShader.js"
import { extinction } from './atmosphere.js'
import { shadeBroth } from "../hotpotShader.js"
import { figSeason, balconySeason } from "../phenology.js"
import {displacement,nearShadow} from './sun.js'
import {
  DataArrayTexture, DataTexture, RepeatWrapping, LinearFilter, NearestFilter,
  LinearMipmapLinearFilter, FloatType, RGFormat, RedFormat, Vector2, Vector3, Vector4,
  NodeMaterial, DoubleSide, BackSide
} from 'three/webgpu'
import {
  uniform, uniformArray, vec2, vec3, vec4, float, int, ivec2, texture, textureLoad, attribute,
  length, clamp, max, min, abs, mix, smoothstep, dot, normalize, exp, pow, fract, sin,
  Fn, If, Loop, Discard, select, varying, positionGeometry
} from 'three/tsl'
import {M} from '../math.js'

export function uniforms(){
  const v = (x=0,y=0,z=0)=>uniform(new Vector3(x,y,z))
  const people=Array.from({length:20},()=>new Vector4(-999,0,-999,0))
  const lanterns=Array.from({length:12},()=>new Vector4())
  const soles=Array.from({length:40},()=>new Vector4(-999,0,-999,0))
  return {
    ...celestialUniforms(),
    power:uniformArray(new Float32Array(64).fill(1),'float'),
    sun:v(), ambient:v(),sunPower:v(),zenith:v(),horizon:v(),haze:v(),
    crown:uniform(new Vector4()),balcony:uniform(new Vector4()),doy:uniform(0),canopy:uniform(0),
    dayMix:uniform(1),lampGain:uniform(1),amber:uniform(1),flux:uniform(1),
    trace:uniform(0),pools:uniform(0),wetness:uniform(.4),wind:uniform(1),drift:v(),air:v(),rain:uniform(0),mist:uniform(1),
    lanterns,festoon:uniformArray(lanterns,'vec4'),litCount:uniform(0,'int'),
    eye:v(),shadowAB:uniform(new Vector2()),shadowDim:uniform(new Vector2()),
    time:uniform(0), resolution:uniform(new Vector2()), angles:v(), people,
    foot:uniformArray(people,'vec4'),soles,shoe:uniformArray(soles,'vec4'),count:uniform(0,'int'),exposure:uniform(1)
  }
}
export function setSky(u,sky,shadow){
  setCelestial(u,sky)
  u.power.array.set(sky.power)
  for (const k of ['sun','ambient','sunPower','zenith','horizon','haze'])u[k].value.fromArray(sky[k])
  for (const k of ['dayMix','lampGain','amber','flux'])u[k].value=sky[k]
  for (const k of ['wetness','wind','rain','mist','pools'])u[k].value=sky.climate[k]
  const {direction,windPhase,aerosol,inversionFog,smog}=sky.climate
  u.drift.value.set(direction[0],direction[1],windPhase)
  u.air.value.set(aerosol,inversionFog,smog)
  const {turn,fall,flush,droop}=figSeason(sky.climate)
  const {bloom,ivy,russet,drought}=balconySeason(sky.climate)
  u.crown.value.set(turn,fall,flush,droop)
  u.doy.value=sky.climate.index+sky.climate.hour/24
  u.balcony.value.set(bloom,ivy,russet,drought)
  u.shadowAB.value.set(shadow.A,shadow.B)
  u.shadowDim.value.set(shadow.W,shadow.H)
}

export function makeTextures(state) {
  const {tex,signs,shadow,contact}=state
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
  const floor=new DataTexture(contact.pixels,contact.width,contact.height)
  floor.minFilter=floor.magFilter=LinearFilter
  floor.needsUpdate=true
  const water=new DataTexture(contact.water,contact.width,contact.height,RGFormat)
  water.minFilter=water.magFilter=LinearFilter
  water.needsUpdate=true
  const diffuse=new DataTexture(new Uint8Array(field.cols*field.rows*4),field.cols,field.rows)
  diffuse.minFilter=diffuse.magFilter=LinearFilter
  diffuse.needsUpdate=true
  return {surfaces,shopSigns,light,floor,water,diffuse}
}

function solarShadow(u,light,world,incidence){
  const h=world.y.add(world.z.mul(grade))
  const st=world.xz.sub(u.shadowAB.mul(h)).sub(vec2(lightRect.x0,lightRect.z0)).div(vec2(lightRect.w,lightRect.h))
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
    const cloud=texture(maps.surfaces,skyUV.sub(u.drift.xy.mul(u.time.mul(.00074).mul(u.wind)))).depth(int(0)).r
    const t=smoothstep(-.19,.62,ray.y)
    const color=mix(u.horizon,u.zenith,t)
      .add(vec3(.23,.19,.17).mul(cloud).mul(u.dayMix))
    const base=mix(u.haze,color,smoothstep(-.075,.246,ray.y))
    return vec4(celestial(u,ray,cloud,base,maps),2200)
  })()
  return sky
}

export function districtMaterial(u,maps){
  const mesh=new NodeMaterial()
  mesh.side=DoubleSide
  const pos=attribute('position','vec3'),nrm=attribute('faceNormal','vec3')
  const a=attribute('surfaceUV','vec3'),ac=attribute('occlusion','vec4'),color=attribute('pigment','vec3')
  // Decode the per-vertex switch before interpolation. This lets the
  // pool of light under an awning blend with the next doorway.
  const power=varying(u.power.element(int(fract(a.z).mul(1024).add(.5))))
  const is=id=>abs(a.z.sub(id)).lessThan(.3)
  mesh.positionNode=Fn(()=>displacement(u,pos,a))()
  mesh.fragmentNode=Fn(()=>{
    const ray=pos.sub(u.eye)
    const range=length(ray)
    const dir=normalize(ray)
    const sign=is(M.sign).or(is(M.sticker)), leaves=is(M.leaf).or(is(M.ivy)).or(is(M.creeper))
    const albedo=texture(maps.surfaces,a.xy).depth(int(select(is(M.river),M.glass,a.z.add(.1)))).toVar()
    const letters=texture(maps.shopSigns,a.xy).rgb.toVar()
    const skin=is(M.skin),hair=is(M.hair)
    const baseColor=color.toVar()
    const value=albedo.r.mul(255/191).toVar()
    const stain=albedo.g
    If(leaves.and(albedo.r.lessThan(.232)),()=>{Discard()})
    If(is(M.ivy).and(u.canopy.greaterThan(.5)),()=>{
      const cutoff=smoothstep(14,22,range).oneMinus().mul(.89).add(.23)
      If(albedo.r.lessThan(cutoff),()=>{Discard()})
    })
    If(is(M.flower).and(u.balcony.x.lessThan(color.r.mul(.7).sub(.19))),()=>{Discard()})
    If(sign,()=>{
      baseColor.assign(letters);value.assign(1)
    }).ElseIf(skin,()=>{
      baseColor.mulAssign(vec3(1.035,.916,.873).add(vec3(-.056,.167,.223).mul(stain)))
    }).ElseIf(is(M.plain),()=>{
      value.assign(.99)
    }).ElseIf(is(M.stone).or(is(M.block)).or(is(M.concrete)),()=>{
      baseColor.mulAssign(vec3(.91,1.06,1.1).add(vec3(.17,-.1,-.22).mul(stain)))
    }).ElseIf(is(M.brick),()=>{
      baseColor.assign(mix(vec3(1,.97,.87).mul(color.r),baseColor,smoothstep(.08,.49,stain)))
    }).ElseIf(is(M.metal).or(is(M.shutter)),()=>{
      baseColor.assign(mix(baseColor,vec3(.62,.31,.13),stain))
    }).ElseIf(is(M.ivy),()=>{
      baseColor.mulAssign(vec3(.68,.54,.67).add(stain.mul(vec3(.46,.73,.37))))
      baseColor.mulAssign(vec3(1).add(vec3(1.04,.23,-.28).mul(u.crown.x)).add(vec3(.38,.24,.01).mul(u.crown.z)))
    }).ElseIf(is(M.creeper),()=>{
      const dry=u.balcony.z.add(u.balcony.w.mul(.45))
      baseColor.mulAssign(vec3(.81,.83,.84).add(u.balcony.y.mul(.23)).add(vec3(.93,-.22,-.14).mul(dry)))
      baseColor.mulAssign(vec3(1).add(vec3(.194,.104,-.19).mul(stain.sub(.42))))
    })
    const facing=select(dot(nrm,dir).greaterThan(0),nrm.negate(),nrm)
    const flat=abs(facing.y).greaterThan(.72)
    const fieldUV=pos.xz.sub(vec2(field.x0,field.z0)).div(vec2(field.w,field.h))
    const patch=texture(maps.floor,fieldUV).toVar()
    const altitude=abs(pos.y.add(pos.z.mul(grade)).sub(patch.b.mul(255/field.unit).sub(field.zero)))
    const ground=smoothstep(.096,.32,altitude).oneMinus()
    const wet=flat.and(is(M.stone)).and(patch.g.greaterThan(.21))
    const saturation=patch.g.mul(u.wetness)
    const damp=clamp(saturation.mul(.72).add(.29).sub(stain).mul(3.22),0,1).mul(saturation)
    const dirt=patch.a.mul(smoothstep(.04,1.035,altitude).oneMinus()).mul(stain.mul(.58).add(.55))
    If(sign.not().and(leaves.not()),()=>{
      baseColor.mulAssign(vec3(1).sub(vec3(.26,.187,.232).mul(dirt)))
    })
    // Water in the pores of sandstone traps light: soaked stone loses about two fifths of its albedo.
    If(wet,()=>{
      baseColor.mulAssign(float(1).sub(damp.mul(.42)))
    })
    const bump=select(sign.or(is(M.plain)),0,select(is(M.stone),float(1.85).sub(damp.mul(.67)),1.59))
    // A second physical scale breaks up repeating tile edges under close inspection.
    // World alignment keeps a single weathering pattern across adjacent wall panels.
    const grainUV=select(flat,pos.xz,vec2(select(abs(facing.x).greaterThan(abs(facing.z)),pos.z,pos.x),pos.y))
    const micro=texture(maps.surfaces,grainUV.mul(2.85)).depth(int(M.detail))
    const macro=texture(maps.surfaces,grainUV.mul(vec2(.151,.207))).depth(int(M.detail)).g
    // Fine chips inherit the surrounding wall grain. Continuous coverage and
    // a second, room-scale field preserve an uneven fringe as mip levels change.
    const weathered=a.z.greaterThan(M.wallFlake-.25).and(a.z.lessThan(M.wallSkirt+.25))
    const fringe=stain.add(micro.g.sub(.5).mul(.24)).add(macro.sub(.5).mul(.29))
    If(weathered.and(fringe.lessThan(.5)),()=>{Discard()})
    const rough=weathered.or(is(M.stone)).or(is(M.block)).or(is(M.render)).or(is(M.peel)).or(is(M.concrete)).or(is(M.brick)).or(is(M.bark))
    const surface=select(rough,1,select(sign,.24,select(is(M.plain).or(leaves).or(skin).or(hair),.1,.39)))
    const granular=micro.r.sub(.575).mul(.379).add(macro.sub(.53).mul(.223))
    shadeWardrobe(a,range,baseColor,value)
    const chips=patina(u,maps,is,weathered,stain,a.xy,grainUV,facing,dir,range,altitude,dirt,damp,ac.y,macro,value,baseColor)
    value.mulAssign(surface.mul(granular).add(1))
    const normalTex=albedo.ba.sub(128/255).mul(bump)
      .add(micro.ba.sub(128/255).mul(surface).mul(.55)).add(chips)
      .div(range.mul(.084).add(1))
    const uvNormal=select(flat,vec3(normalTex.x,0,normalTex.y),
      select(abs(facing.x).greaterThan(abs(facing.z)),vec3(0,normalTex.yx),vec3(normalTex,0)))
    const normal=normalize(facing.add(uvNormal).add(vec3(0,.00001,0))).toVar()
    skinRelief(a,pos,normal,range,skin,maps)
    const puddle=float(0).toVar(),slopes=vec2(0).toVar(),lift=float(0).toVar()
    If(wet.and(u.pools.greaterThan(.005)).and(range.lessThan(60)),()=>{
      const pools=texture(maps.water,fieldUV).level(0).r
      const mask=waterMask(u,patch.g,pools,macro,micro.r,range)
      puddle.assign(mask.mul(smoothstep(.81,.974,facing.y)))
      lift.assign(pools.mul(puddle).mul(255/14000))
      If(puddle.greaterThan(.003).and(range.lessThan(18)),()=>{
        slopes.assign(rainSlopes(u,pos,range))
      })
      const topNormal=normalize(vec3(slopes.x.mul(.095),1,slopes.y.mul(.095)))
      normal.assign(normalize(mix(normal,topNormal,smoothstep(0,.55,puddle))))
      baseColor.mulAssign(float(1).sub(puddle.mul(.185)))
    })
    const nd=clamp(dot(normal,dir.negate()),0,1)
    const nl=dot(normal,u.sun)
    const lit=nearShadow(u,maps,pos,facing,nl,solarShadow(u,maps.light,pos,nl))
    const cosine=select(leaves,abs(nl).mul(.44).add(.52),select(skin,skinWrap(nl),max(0,nl)))
    const base=ac.x.mul(ac.x.mul(.21).add(.79)).mul(value).mul(value)
    const ambient=select(skin,skinSky(normal,ac,u.sun),normal.y.mul(.157).add(.302).mul(ac.y).add(.079).add(normal.y.mul(.047))
      .mul(normal.x.mul(.106).add(normal.z.mul(.062)).add(1)))
    const lamps=vec3(1.85,.74,.29).mul(ac.z).add(vec3(.54,1.05,.94).mul(ac.w))
    const softLamps=lamps.div(lamps.mul(.21).add(1)).mul(u.lampGain).mul(power)
    const bounce=texture(maps.diffuse,fieldUV).level(0)
    const traced=u.trace.mul(smoothstep(.3,3.95,altitude).oneMinus())
      .mul(smoothstep(.48,.5,max(abs(fieldUV.x.sub(.5)),abs(fieldUV.y.sub(.5)))).oneMinus())
    const occlusion=float(1).sub(bounce.a.mul(traced).mul(.377))
    const indirect=bounce.rgb.mul(traced).mul(vec3(.055,.054,.046))
    const lighting=u.ambient.mul(cityShade(u,pos)).mul(ambient.mul(occlusion).add(indirect))
      .add(u.sunPower.mul(cosine).mul(lit)).add(softLamps)
    const result=baseColor.mul(baseColor).mul(base).mul(lighting).toVar()
    If(u.litCount.greaterThan(0).and(range.lessThan(38)),()=>{
      const spill=float(0).toVar()
      Loop({start:int(0),end:u.litCount,type:'int'},({i})=>{
        const light=u.festoon.element(i)
        const toward=light.xyz.sub(pos)
        const d2=dot(toward,toward)
        const weight=max(0,d2.mul(.037).oneMinus())
        const facing=max(0,dot(normal,toward).div(d2.add(.001).sqrt()))
        spill.addAssign(weight.mul(weight).mul(facing.mul(.85).add(.15)).mul(light.w).div(d2.add(.164)))
      })
      result.addAssign(baseColor.mul(baseColor).mul(base).mul(vec3(2.11,.461,.122)).mul(spill))
    })
    If(is(M.bottle),()=>bottleGlass(u,a.xy,dir,normal,baseColor,softLamps,ac.y,result,stain,range))
    // Only the deli atlas swatches have the exact vertex tag 0x0b4827.
    // The upper tube reflects in the warm stock and across the skin.
    const glaze=is(M.sign).and(length(color.sub(vec3(11/255,72/255,39/255))).lessThan(.001))
    If(glaze,()=>{
      const bulb=normalize(vec3(.382,.904,-.167).sub(dir))
      const oil=max(0,dot(normal,bulb))
      const roughness=smoothstep(.368,.839,micro.r)
      const glint=pow(oil,21).mul(.056).add(pow(oil,111).mul(.187))
      const cover=roughness.mul(.782).add(.32).mul(smoothstep(2,8,range).oneMinus())
      const light=softLamps.mul(.338).add(u.ambient.mul(.871))
      result.addAssign(vec3(1,.824,.564).mul(light).mul(glint).mul(cover))
    })
    If(is(M.stoneware),()=>{
      // The brown slip is opaque. Only the narrow catchlights in the
      // glaze reflect the opening above the stall and its warm bulb.
      const reflected=dir.add(normal.mul(nd.mul(2)))
      const rim=pow(nd.oneMinus(),4)
      const edge=dot(reflected,normalize(vec3(-.61,.76,-.26)))
      const sky=pow(max(0,edge),68).mul(.136).add(pow(max(0,edge),17).mul(.026))
      const direct=pow(max(0,dot(reflected,u.sun)),72).mul(lit).mul(u.flux)
      const lamp=pow(max(0,dot(reflected,normalize(vec3(.19,.89,-.41)))),36)
      const polish=stain.mul(.55).add(.47)
      const sheen=sky.mul(ac.y.mul(.8).add(.2)).add(rim.mul(.014).mul(ac.y))
      const glaze=u.ambient.mul(sheen).add(softLamps.mul(lamp.mul(.195)))
        .add(vec3(1,.89,.73).mul(direct.mul(.64)))
      result.addAssign(glaze.mul(polish).mul(ac.x))
    })
    If(is(M.chiliOil),()=>{
      const spot=texture(maps.surfaces,a.xy.mul(.3)).depth(int(M.detail)).level(0)
      const ripple=normalize(normal.add(vec3(spot.b.sub(.5),0,spot.a.sub(.5)).mul(.13)))
      const catchLight=pow(max(0,dot(ripple,normalize(vec3(.046,.93,-.19).sub(dir)))),82)
      const tint=vec3(.97,.64,.22).mul(.03).mul(smoothstep(.38,.86,spot.r))
      result.mulAssign(spot.g.mul(.4).add(.81))
      result.addAssign(lighting.mul(tint.add(vec3(.35,.19,.09).mul(catchLight))))
    })
    If(is(M.broth),()=>shadeBroth(u,maps,a.xy,dir,result))
    If(wet.or(is(M.glass)).or(is(M.metal)).or(is(M.tile)).or(is(M.shutter)),()=>{
      const gloss=select(wet,clamp(saturation.mul(.41).add(.082).add(damp.mul(.41)).add(puddle.mul(.55)),.05,1.21),
        select(is(M.glass),1,.18))
      const highlight=pow(max(0,nd.mul(2).mul(nl).add(dot(dir,u.sun))),select(wet,62,22)).mul(lit).mul(u.flux)
      const fresnel=pow(nd.oneMinus(),4).mul(.8).add(.034)
      const reflection=gloss.mul(ac.y.mul(.61).add(.1)).mul(fresnel)
        .add(select(is(M.glass),ac.y.add(.32).mul(.07).mul(stain.add(.44)),0))
        .mul(u.dayMix.mul(.83).add(.17))
      result.addAssign(vec3(.78,.94,1.07).mul(reflection).add(vec3(1.2,.92,.63).mul(highlight).mul(gloss)))
      If(wet,()=>{reflectWater(u,result,nd,normal,gloss,puddle,ac.y,range,slopes,dir,pos,reflection,damp)})
    })
    If(leaves,()=>{
      const glow=pow(max(0,dot(dir,u.sun)),2).mul(lit).mul(u.flux)
      const glint=pow(max(0,dot(normal,normalize(u.sun.sub(dir)))),24).mul(lit).mul(u.flux)
      const edge=pow(nd.oneMinus(),3).mul(ac.y).mul(u.dayMix).mul(.034)
      result.addAssign(result.mul(vec3(.72,1.09,.46)).mul(glow))
      result.addAssign(vec3(.89,.99,.9).mul(glint.mul(u.wetness.mul(.19).add(.076)).add(edge)))
    })
    If(skin.or(hair),()=>{
      const halfVector=normalize(u.sun.sub(dir))
      const gloss=max(0,dot(halfVector,normal))
      const skyRim=pow(nd.oneMinus(),3).mul(ac.y).mul(u.dayMix)
      const warm=vec3(1,.72,.48)
      const sheen=pow(gloss,29).mul(.079).mul(lit).mul(u.flux)
      const softRim=warm.mul(skyRim.mul(.032)).add(warm.mul(sheen))
      const fiber=pow(clamp(abs(halfVector.y.add(normal.y.mul(.63))).oneMinus(),0,1),5)
      const glint=fiber.mul(stain).mul(skyRim.mul(.095).add(.024)).mul(u.dayMix)
      result.addAssign(select(skin,softRim,warm.mul(glint.add(sheen.mul(.54)))))
    })
    shadePortrait(u,maps,a,dir,normal,result,ac,lit,range)
    const floorContact=mix(1,patch.r,ground.mul(select(flat,1,.64)))
    result.mulAssign(floorContact)
    // The soft shadow of the body spans a riser. Each sole has a shorter
    // penumbra that disappears as the foot lifts off the stone.
    If(wet.and(range.lessThan(29)),()=>{
      const shadow=float(0).toVar()
      Loop({start:int(0),end:u.count,type:'int'},({i})=>{
        const person=u.foot.element(i)
        const d=pos.sub(person.xyz)
        const r=dot(d,d)
        If(r.lessThan(1.72),()=>{
          const q=d.div(person.w)
          const falloff=max(0,float(1).sub(dot(q,q.mul(vec3(1.81,3.22,1.43)))))
          shadow.addAssign(falloff.mul(falloff).mul(.36))
          for(const foot of [0,1]){
            const shoe=u.shoe.element(i.mul(2).add(foot))
            const offset=pos.sub(shoe.xyz).div(person.w)
            const compact=dot(offset,offset.mul(vec3(55,130,23)))
            const edge=max(0,compact.oneMinus())
            shadow.addAssign(edge.mul(edge).mul(.54))
          }
        })
      })
      result.mulAssign(max(.14,shadow.oneMinus()))
    })
    const emission=select(is(M.light),max(.1,ac.x).mul(2.5),
      select(is(M.night),u.dayMix.oneMinus().mul(.66).add(.06),select(sign,max(0,ac.x.sub(1)),
        select(is(M.skyline).and(stain.greaterThan(.85)),u.dayMix.oneMinus().mul(.62),0))))
    const glowing=select(is(M.skyline),roomTint(a,color),baseColor.mul(baseColor))
    result.addAssign(glowing.mul(value).mul(emission).mul(power).mul(u.lampGain.sqrt()))
    const fog=extinction(u,pos,range)
    glowSkyline(u,a,range,power,color,result,fog)
    If(is(M.river),()=>riverLight(u,pos,dir,color,ac.x,result,fog))
    const scatter=pow(max(0,dot(dir,u.sun)),4).mul(min(range,86).mul(.006).add(.41)).add(lit.mul(.052)).mul(u.flux)
    const air=u.haze.mul(nightGlow(u,dir.y)).add(cityGlow(u,dir)).add(vec3(1,float(.72).sub(u.amber.mul(.23)),float(.47).sub(u.amber.mul(.34))).mul(scatter))
    // Standing water reports the distance to its flat surface, not to the
    // hollow beneath it, so screen-space occlusion and reflections see a pool.
    const pool=range.sub(lift.div(max(.05,dir.y.negate())))
    return vec4(mix(result,air,fog),select(wet.and(puddle.greaterThan(.172)),pool.negate(),range))
  })()
  return mesh
}
