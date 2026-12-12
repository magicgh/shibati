import { cornea } from './portraitCornea.js'
import { Discard, If, abs, attribute, clamp, cos, dot, float, floor, fract, int, length, max, mix, mod, normalize, pow, sin, texture, select,
  smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'

// The small exposed portion of each cornea has a second coordinate space,
// centred on the pupil. Keep the same opaque draw as the rest of the rig.
export function shadePortrait(u,maps,a,dir,normal,result,ac,lit,range){
  // Taper the tips of the fringe into interleaved fibres. The pattern
  // stays on the lock as the wearer turns and walks.
  const hair=abs(a.z.sub(M.hair)).lessThan(.3)
  If(hair.and(a.y.greaterThan(2.78)).and(a.y.lessThan(3.02)),()=>{
    const grain=sin(a.x.mul(891).sub(a.y.mul(3.72))).mul(.021)
      .add(sin(a.x.mul(2146).add(a.y.mul(4.6))).mul(.014))
    const edge=sin(a.x.mul(164).sub(a.y.mul(2.9))).mul(.023)
      .add(sin(a.x.mul(67)).mul(.021)).add(grain).add(2.896)
    If(a.y.greaterThan(edge),()=>{Discard()})
  })
  const bundle=a.y.greaterThanEqual(8).and(a.y.lessThan(9.08))
  If(hair.and(a.y.lessThan(-.99).or(bundle).or(a.y.greaterThan(1.981).and(a.y.lessThan(3.02)))),()=>{
    // A rough highlight follows the brushed grain as it turns away from
    // the crown. The cap of a close cut breaks into shorter fibres.
    const clipped=a.y.lessThan(-2.9)
    const noise=texture(maps.surfaces,a.xy.mul(vec2(.91,1.27))).depth(int(M.hair)).level(0)
    const buzz=a.y.lessThan(-4.91)
    const profile=attribute('pigment','vec3')
    const grey=smoothstep(.146,.481,profile.g)
    const base=a.y.lessThan(-.99)
    const root=a.y.add(select(buzz,6,select(clipped,4,2)))
    const hairs=sin(a.x.mul(1721).sub(root.mul(11.36))).mul(.014)
      .add(sin(a.x.mul(3449).add(root.mul(3.17))).mul(.017))
    If(base.and(root.lessThan(hairs.add(.026))),()=>{Discard()})
    const crop=texture(maps.surfaces,a.xy.mul(vec2(.91,2.33))).depth(int(M.detail)).level(0)
    const grain=crop.r.sub(.565)
    const flow=select(buzz,grain.mul(1.96),noise.r.sub(.651))
    const view=normal.y.mul(.926).add(dir.y.mul(.411)).sub(.566)
      .add(flow.mul(.284)).add(grain.mul(.093))
    const sheen=smoothstep(.019,.284,abs(view)).oneMinus()
    const response=select(clipped,.419,select(bundle,.837,1))
    const litSky=u.dayMix.mul(ac.y)
    const gloss=sheen.mul(.0169).mul(litSky).mul(response)
    const silver=grey.mul(.634).add(.124)
    const spread=lit.mul(u.flux).mul(.408).add(.09).mul(silver)
    result.mulAssign(spread.oneMinus())
    // Adjacent dark and silver fibres reflect differently across the
    // parting. Fade fine streaks before the face is only a few pixels high.
    const close=smoothstep(1.139,4.535,range).oneMinus()
    const contrast=select(clipped,.69,select(bundle,.453,.281))
    const glossTint=mix(vec3(.871,.917,1),vec3(.983,.951,.914),grey)
    const glimmer=glossTint.mul(gloss).mul(flow.mul(1.117).add(1))
    result.addAssign(glimmer.add(vec3(.007,.0064,.0058).mul(grey).mul(litSky)))
    result.mulAssign(max(.41,float(1).add(flow.mul(contrast).mul(close))))
  })
  If(a.z.lessThan(.3).and(abs(a.x.add(64)).lessThan(3.92)).and(a.y.greaterThan(4)),()=>{
    cornea(u,a,dir,normal,result,ac,lit,range)
  })
  If(abs(a.z.sub(M.skin)).lessThan(.3),()=>{
    // Hands and the nape use the same falloff as the jaw. Extra skin
    // work is restricted to the front of the head at conversational range.
    // Approximate broad scattering by transferring a small proportion of
    // the directional term from sun-facing planes to adjacent slopes.
    // The pigment and the shadow-map sample belong to this fragment, so
    // direct light never bleeds into rooms or through the shade of a hat.
    const dye=attribute('pigment','vec3')
    const ndl=dot(normal,u.sun)
    const cosine=clamp(ndl.mul(.8).add(.2),0,1)
    const day=clamp(lit.mul(u.flux),0,1)
    const scatter=smoothstep(-.714,.143,ndl).mul(cosine.oneMinus())
    const skin=dye.mul(dye).mul(ac.x)
    const bounce=skin.mul(vec3(.186,.117,.086)).mul(scatter).mul(day)
    result.mulAssign(day.mul(cosine).mul(-.341).add(1))
    result.addAssign(bounce)
    const facing=clamp(dot(dir,normal).negate(),0,1)
    const ray=dir.add(normal.mul(facing.mul(2)))
    const sky=smoothstep(.079,.817,ray.y)
    const fresnel=pow(facing.oneMinus(),3).mul(.021).add(.014)
    const light=sky.mul(fresnel).mul(ac.x).mul(ac.y).mul(u.dayMix)
    const overhead=normal.y.mul(.153).add(.923)
    result.mulAssign(mix(1,overhead,u.dayMix))
    result.addAssign(vec3(.972,.947,.938).mul(light))
    If(a.y.greaterThan(4).and(range.lessThan(8.6)),()=>{
      complexion(u,maps,a,normal,result,range,dir,ac,lit)
    })
  })
}

// Soft compression along one side of a fold and a little bounced light
// along the opposite ridge. Width and offset are in facial millimetres.
function crease(d,w) {
  const line=smoothstep(.021,w,abs(d)).oneMinus()
  const roll=smoothstep(.03,w*1.61,abs(d.add(w*.87))).oneMinus()
  return line.sub(roll.mul(.499))
}

function ageLines(x,y,age,grain,seed) {
  const d=abs(x)
  const wave=sin(x.mul(.247).add(seed.mul(.73)).add(age.mul(4))).mul(.64)
    .add(sin(x.mul(.072).add(seed)).mul(1.19)).add(grain.mul(2.19))
  const forehead=y.sub(wave).add(d.mul(.034)).add(sin(seed.mul(3.36)).mul(2.71))
  const interrupted=sin(x.mul(.191).sub(1.42).add(seed.mul(.237))).mul(.417).add(.553)
  const middle=crease(forehead.sub(33.97),.82).mul(interrupted)
  const upper=crease(forehead.sub(42.3).add(sin(x.mul(.13))),.64)
    .mul(smoothstep(21,46,d).oneMinus()).mul(.63)
  const lower=crease(forehead.sub(27.6).sub(cos(x.mul(.135)).mul(.79)),.73)
    .mul(smoothstep(14,32,d)).mul(.77)
  const cross=sin(x.mul(.097).add(seed.mul(1.06)).add(y.mul(.811))).mul(.262)
    .add(sin(y.mul(.713).sub(x.mul(.212))).mul(.221)).add(.727)
  const front=middle.add(upper).add(lower).mul(smoothstep(24,51,d).oneMinus()).mul(cross)
  const furrow=crease(d.sub(7).sub(y.sub(16).mul(.23)).add(wave.mul(.31)),.89)
    .mul(smoothstep(9,18,y)).mul(smoothstep(19,31,y).oneMinus())
  const dx=d.sub(31)
  const z=y.add(10.47).sub(dx.mul(dx).mul(.015)).add(grain.mul(1.89)).add(wave.mul(.48))
  const eyelid=crease(z,.88).add(crease(z.add(3.69).add(wave.mul(.51)),.61).mul(.67))
    .mul(smoothstep(8,17,abs(dx)).oneMinus())
  const outer=d.sub(43.4).add(cos(seed.mul(.93)))
  const corner=y.add(.92).add(grain.mul(2)).add(wave.mul(.47))
  const fan=crease(corner.add(outer.mul(.39)).add(.81),.85)
    .add(crease(corner.sub(outer.mul(.17)).sub(.39),.68).mul(.72))
    .add(crease(corner.add(outer.mul(.84)).add(.73),.58).mul(.48))
    .mul(smoothstep(-2,4,outer)).mul(smoothstep(6,16,outer).oneMinus())
  const upperFace=front.mul(.453).add(furrow.mul(.31)).add(eyelid.mul(.194)).add(fan.mul(.214))

  // The creases around the cheeks and mouth deepen on older faces.
  const cheek=d.sub(41).add(y.add(32).mul(.72)).add(wave)
  const lowerFace=crease(cheek.add(sin(y.mul(.31)).mul(.76)),.78)
    .add(crease(cheek.sub(3.73).add(grain),.59).mul(.61))
    .mul(smoothstep(-58,-32,y)).mul(smoothstep(-31,-9,y).oneMinus())
  const smile=d.sub(25.1).add(y.add(58).mul(.29)).add(wave.mul(.54))
  const lip=crease(smile.add(1.64),.82).add(crease(smile.sub(1.94),.61).mul(.42))
    .mul(smoothstep(-78,-68,y)).mul(smoothstep(-56,-37,y).oneMinus())
  const folds=crease(d.sub(12).sub(y.add(50).mul(.36)).add(grain),.87)
    .mul(smoothstep(-57,-53,y)).mul(smoothstep(-51,-39,y).oneMinus())
  const weight=age.mul(age).mul(age)
  return upperFace.mul(age).add(lowerFace.mul(.132).add(lip.mul(.17)).add(folds.mul(.151)).mul(weight))
}

function complexion(u,maps,a,normal,result,range,dir,ac,lit){
  const male=mod(floor(a.y).sub(4),32).greaterThan(15)
  const group=floor(a.y.sub(4).div(32))
  const age=mod(floor(a.y).sub(4),16).div(15)
  const p=vec2(fract(a.x).sub(.5).mul(200),fract(a.y).sub(.5).mul(250))
  const pixels=u.angles.z.div(range).mul(.001)
  const fade=smoothstep(.261,1.62,pixels)
  const near=smoothstep(4.6,8.42,range).oneMinus()
  const face=smoothstep(-109,-65,p.y).mul(near)
  const lip=a.x.greaterThan(2).and(a.x.lessThan(5))
  const lower=a.x.lessThan(3)
  const d=abs(p.x)
  const pigment=texture(maps.surfaces,a.xy).depth(int(M.skin)).level(1)
  const fine=texture(maps.surfaces,p.mul(.0217).add(group.mul(.173))).depth(int(M.skin)).level(float(3).sub(fade.mul(3)))
  const pores=texture(maps.surfaces,p.mul(.0139).sub(group.mul(.126))).depth(int(M.detail)).level(float(2.87).sub(fade.mul(2.87)))
  const rough=pores.r.sub(.568)
  const grain=fine.g.sub(.508)
  const uneven=fine.r.sub(.746)
  const lines=ageLines(p.x,p.y,age,grain,group).mul(fade)
  // Skin has much finer colour structure than the general material atlas.
  // Rebalance its low frequencies, keeping the ear/neck colour continuous.
  const low=pigment.r.sub(.747)
  const blood=pigment.g.sub(.51)
  const neutral=vec3(1).sub(low.mul(1.76)).sub(vec3(-.088,.249,.318).mul(blood))
  const detail=vec3(1).add(vec3(1.76,2.11,2.32).mul(uneven))
    .add(vec3(.176,.237,.287).mul(rough).mul(fade))
    .add(vec3(.048,-.078,-.103).mul(grain))
  const patch=grain.mul(.466).add(rough.mul(.328))
  const pore=smoothstep(.013,.053,abs(fine.a.sub(.5))).mul(fade)
  const tone=detail.mul(neutral).mul(lines.oneMinus())
    .mul(pore.mul(age.mul(.091).add(.077)).oneMinus())
  result.mulAssign(mix(vec3(1),tone,face))

  // Light from the opening above the lane is much brighter than the
  // walls. Scatter a little warm light back into the underside of the
  // nose, the lower eyelids and the cheeks. Control highlights smoothly.
  const crown=length(vec2(d.sub(31).mul(.057),p.y.sub(1).mul(.083)))
  const arch=smoothstep(.407,1.34,crown).oneMinus()
  const sun=max(0,dot(normal,u.sun))
  const direct=clamp(sun.mul(.79).add(.21).mul(lit).mul(u.flux),0,1)
  const sheltered=direct.oneMinus()
  const day=u.dayMix.mul(sheltered)
  const bright=smoothstep(.193,.92,max(result.r,result.g))
  const skyBand=normalize(vec3(u.sun.x.mul(.351).add(.543),.86,u.sun.z.mul(.318).sub(.361)))
  const fill=dot(skyBand,normal)
  const side=normalize(vec3(.927,.17,-.28))
  const north=dot(side,normal)
  const gradient=fill.mul(.389).add(north.mul(.172))
  const base=day.mul(.417).add(.081).mul(bright.mul(.729).oneMinus())
  const soft=normal.y.mul(-.196).add(.041)
  const light=base.add(gradient.add(soft).mul(day))
  const occlusion=ac.x.mul(.664).add(.336)
  const warm=vec3(1.067,.946,.927).mul(light.mul(occlusion))
  const angle=pow(clamp(dot(dir,normal).add(1),0,1),1.79)
  const volume=angle.mul(day).mul(-.213).add(1)
  const spectral=vec3(1.009,.969,.993)
  const browShade=direct.mul(.356).mul(arch).oneMinus()
  const broad=vec3(1).add(warm).mul(volume).mul(spectral)
    .mul(bright.mul(-.216).add(1)).mul(browShade)
  result.mulAssign(mix(vec3(1),broad,face))
  const occluded=ac.x.mul(.993).oneMinus()
  const red=occluded.mul(day).mul(vec3(.027,.0094,.0061))
  result.addAssign(red.mul(face))

  // Broken reflection of sky, including a narrow highlight on the
  // oily T-zone. Very oblique scattering recovers warmth at the rim.
  const ray=dir.sub(normal.mul(dot(dir,normal).mul(2)))
  const horizon=dot(ray,skyBand)
  const strip=smoothstep(.228,.877,ray.y).mul(.376)
    .add(pow(max(0,horizon),5.37).mul(.716))
  const nose=length(vec2(p.x.mul(.051),p.y.add(17).mul(.032)))
  const bridge=smoothstep(.471,1.133,nose).oneMinus()
  const forehead=smoothstep(15,31,p.y).mul(smoothstep(41,68,p.y).oneMinus())
  const cheek=length(vec2(d.sub(43),p.y.add(24)).mul(vec2(.052,.081)))
  const cheekbone=smoothstep(.211,1.33,cheek).oneMinus()
  const oil=bridge.mul(.074).add(forehead.mul(.033)).add(cheekbone.mul(.026)).add(.019)
  const lamps=ac.z.add(ac.w).mul(u.lampGain)
  const litSky=ac.y.mul(u.dayMix)
  const scatter=angle.mul(litSky.mul(.027).add(lamps.mul(.011))).mul(ac.x)
  const fresnel=occlusion.mul(.568).add(.432)
  const variance=rough.mul(1.63).sub(pore.mul(.487)).add(1)
  const gloss=strip.mul(oil).mul(fresnel).mul(variance)
    .mul(bright.mul(.556).oneMinus()).mul(age.mul(-.352).add(1))
  const spectralGloss=vec3(.809,.921,1).mul(litSky).add(vec3(1,.582,.346).mul(lamps.mul(.344)))
  result.addAssign(spectralGloss.mul(gloss).add(vec3(1,.447,.263).mul(scatter)).mul(face))

  // Irregular sun exposure: sparse larger marks share the cheek with
  // smaller broken patches, especially between the cheekbone and ear.
  const exposed=length(vec2(d.sub(44),p.y.add(32)).mul(vec2(.046,.054)))
  const cell=p.mul(.146).add(grain.mul(.109))
  const id=dot(floor(cell),vec2(12.36,81.293))
  const seed=fract(sin(id.add(age.mul(15)).add(group.mul(1.417))).mul(1736.1))
  const jitter=fract(vec2(seed.mul(13.39),seed.mul(7.86))).sub(.5).mul(.533)
  const spot=length(fract(cell).sub(.5).add(jitter)).add(patch.mul(.147))
  const size=seed.mul(.187).add(.037)
  const fleck=smoothstep(.01,size,spot).oneMinus().mul(smoothstep(.566,.807,seed))
  const zone=smoothstep(.54,1.32,exposed).oneMinus().mul(smoothstep(-12,1,p.y).oneMinus())
  const freckle=smoothstep(.123,.319,patch).mul(.36)
  const stain=zone.mul(fleck.add(freckle)).mul(age.mul(.496).add(.109)).mul(fade)
  result.mulAssign(vec3(1).sub(vec3(.674,.883,.917).mul(stain)))

  If(male.and(lip.not()),()=>{
    // Follicles are fine in a clean shave, dark at the jaw and chin.
    const moustache=length(vec2(p.x.mul(.052),p.y.add(49).mul(.213)))
    const jaw=p.y.negate().add(d.mul(.331))
    const stubble=smoothstep(73,94,jaw).add(smoothstep(.42,1.179,moustache).oneMinus())
    const hair=smoothstep(.044,.246,rough.negate()).mul(fade)
    const strength=hair.mul(.561).add(.166).mul(age.mul(.46).add(.54))
    result.mulAssign(vec3(1).sub(vec3(.291,.236,.143).mul(stubble).mul(strength)))
  })
  If(lip,()=>{
    const wetness=sin(p.x.mul(4.24).add(p.y.mul(.406)).add(grain.mul(4.36)))
    const wet=pow(max(0,normal.y),1.85).mul(select(lower,.034,.0067))
    const sheen=wetness.mul(.327).add(1).mul(wet).mul(litSky.add(lamps.mul(.27)))
    result.mulAssign(wetness.mul(fade).mul(.054).add(1))
    result.addAssign(vec3(1,.81,.73).mul(sheen))
  })
}
