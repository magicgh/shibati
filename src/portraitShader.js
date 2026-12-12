import { Discard, If, abs, clamp, cos, cross, dot, float, floor, fract, int, length, max, mix, mod, normalize, pow, sin, texture, select,
  smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'

// The small exposed portion of each cornea has a second coordinate space,
// centred on the pupil. Keep the same opaque draw as the rest of the rig.
export function shadePortrait(u,maps,a,dir,normal,result,ac,lit,range){
  // Taper the tips of the fringe into interleaved fibres. The pattern
  // stays on the lock as the wearer turns and walks.
  If(abs(a.z.sub(M.hair)).lessThan(.3).and(a.y.greaterThan(2.78)),()=>{
    const grain=sin(a.x.mul(891).sub(a.y.mul(3.72))).mul(.021)
      .add(sin(a.x.mul(2146).add(a.y.mul(4.6))).mul(.014))
    const edge=sin(a.x.mul(164).sub(a.y.mul(2.9))).mul(.023)
      .add(sin(a.x.mul(67)).mul(.021)).add(grain).add(2.896)
    If(a.y.greaterThan(edge),()=>{Discard()})
  })
  If(abs(a.z.sub(M.hair)).lessThan(.3).and(a.y.lessThan(-.99)),()=>{
    // A rough highlight follows the brushed grain as it turns away from
    // the crown. The cap of a close cut breaks into shorter fibres.
    const clipped=a.y.lessThan(-2.9)
    const noise=texture(maps.surfaces,a.xy.mul(vec2(.91,1.27))).depth(int(M.hair)).level(0)
    const buzz=a.y.lessThan(-4.91)
    const root=a.y.add(select(buzz,6,select(clipped,4,2)))
    const hairs=sin(a.x.mul(1721).sub(root.mul(11.36))).mul(.014)
      .add(sin(a.x.mul(3449).add(root.mul(3.17))).mul(.017))
    If(root.lessThan(hairs.add(.019)),()=>{Discard()})
    const crop=texture(maps.surfaces,a.xy.mul(vec2(.91,2.33))).depth(int(M.detail)).level(0)
    const grain=crop.r.sub(.565)
    const flow=select(buzz,grain.mul(2.21),noise.r.sub(.66))
    const lay=normal.y.mul(1.12).add(dir.y.mul(.36)).sub(.55).add(flow.mul(.46))
    const sheen=smoothstep(.019,.29,abs(lay)).oneMinus()
    const gloss=sheen.mul(.0193).mul(u.dayMix).mul(ac.y).mul(select(clipped,.49,1))
    result.addAssign(vec3(.92,.95,1).mul(gloss))
    result.mulAssign(max(.41,float(1).add(flow.mul(select(clipped,.967,.51)))))
  })
  If(a.z.lessThan(.3).and(abs(a.x.add(64)).lessThan(3.92)).and(a.y.greaterThan(4)),()=>{
    // Each pair of eyes shares a phase, independent of the viewer. A
    // short shift and hold is followed by a slow return to the path.
    const group=floor(a.y.add(4).mul(.125))
    const clock=u.time.mul(.391).add(group.mul(.2864))
    const phase=fract(clock),direction=floor(clock).mul(14.316).add(group.mul(2.65))
    const move=smoothstep(.142,.174,phase).mul(smoothstep(.371,.449,phase).oneMinus())
    const shift=vec2(sin(direction).mul(.176),cos(direction.mul(2.97)).mul(.084))
    const offset=vec2(a.x.add(64),a.y.sub(group.mul(8))).sub(shift.mul(move))
    const radius=length(offset)
    const streaks=sin(offset.x.mul(67).add(offset.y.mul(31)).div(radius.add(.01)))
    const iris=smoothstep(.871,1.084,radius).oneMinus()
    const dilation=u.dayMix.oneMinus().mul(.18)
    const pupil=smoothstep(.329,.439,radius.sub(dilation)).oneMinus()
    const limbus=smoothstep(.709,.947,radius).mul(iris)
    const lightIris=cos(group.mul(14.73)).mul(.289).add(1)
    const silk=streaks.mul(.289).sub(offset.y.mul(.84)).add(1.28).mul(lightIris)
    const pigment=mix(vec3(.087,.042,.018).mul(silk),vec3(.0058,.0039,.0031),pupil)
    const ambient=u.ambient.mul(.386).add(u.sunPower.mul(lit).mul(max(0,dot(normal,u.sun))))
      .add(vec3(.91,.59,.32).mul(u.lampGain).mul(ac.z.add(ac.w).add(.051)))
    const shade=ac.x.mul(ac.x)
    const color=pigment.mul(ambient).mul(shade).mul(float(1).sub(limbus.mul(.64)))
    result.assign(mix(result,color,iris))

    // A strip of sky between eaves and a finer sun glint slide across
    // the curved eye as the head and camera move relative to one another.
    const ray=dir.sub(normal.mul(dot(dir,normal).mul(2)))
    const right=normalize(cross(vec3(0,1,0),dir))
    const sky=vec2(dot(ray,right).add(.249),ray.y.sub(.189)).sub(shift.mul(move).mul(.366))
    const hot=smoothstep(.027,.118,length(sky.mul(vec2(.95,1.61)))).oneMinus()
    const soft=smoothstep(.02,.32,length(sky.mul(vec2(.82,1.32)))).oneMinus()
    const skyLight=u.dayMix.mul(ac.y).add(u.lampGain.mul(.227))
    const sun=pow(max(0,dot(ray,u.sun)),761).mul(lit).mul(u.flux)
    const clear=clamp(ac.x.mul(2.2).sub(.62),0,1)
    const eaves=sky.y.sub(sky.x.mul(.096)).add(sin(sky.x.mul(12)).mul(.071))
    const opening=smoothstep(-.196,-.139,eaves).mul(smoothstep(.187,.346,eaves).oneMinus())
      .mul(smoothstep(.142,.486,abs(sky.x)).oneMinus())
    const glass=hot.mul(.936).add(soft.mul(.069)).add(opening.mul(.038)).add(.0029)
    result.addAssign(vec3(.89,.97,1).mul(glass.mul(skyLight).add(sun)).mul(clear))
  })
  If(abs(a.z.sub(M.skin)).lessThan(.3),()=>{
    If(a.y.greaterThan(4).and(range.lessThan(5.7)),()=>{
      complexion(u,maps,a,normal,result,range,dir,ac,lit)
    })
    // Broad, oily reflection of the open sky, even on a cloudy day.
    const glancing=clamp(dot(dir,normal).negate(),0,1).oneMinus()
    const rayY=normal.y.mul(dot(dir,normal)).mul(-2).add(dir.y)
    const sky=smoothstep(.088,.81,rayY)
    const fresnel=pow(glancing,3).mul(.024).add(.029)
    const lowerLip=a.x.greaterThan(2).and(a.x.lessThan(3))
    const face=a.y.greaterThan(4)
    const brightness=select(face.and(lowerLip.not()),.69,1)
    const light=sky.mul(fresnel).mul(ac.x).mul(ac.y).mul(u.dayMix).mul(brightness)
    const overhead=normal.y.mul(.39).add(normal.z.mul(-.15)).add(.922)
    result.mulAssign(mix(1,overhead,u.dayMix.mul(select(face,.416,.92))))
    result.addAssign(vec3(1,.922,.849).mul(light))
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
  const wave=sin(x.mul(.217).add(seed.mul(.73)).add(age.mul(4))).mul(.64)
    .add(sin(x.mul(.072).add(seed)).mul(1.19)).add(grain.mul(1.11))
  const forehead=y.sub(wave).add(d.mul(.034)).add(sin(seed.mul(3.36)).mul(2.71))
  const interrupted=sin(x.mul(.191).sub(1.42).add(seed.mul(.237))).mul(.326).add(.674)
  const middle=crease(forehead.sub(33.97),.82).mul(interrupted)
  const upper=crease(forehead.sub(42.3).add(sin(x.mul(.13))),.64)
    .mul(smoothstep(21,46,d).oneMinus()).mul(.63)
  const lower=crease(forehead.sub(27.6).sub(cos(x.mul(.135)).mul(.79)),.73)
    .mul(smoothstep(14,32,d)).mul(.77)
  const front=middle.add(upper).add(lower).mul(smoothstep(24,51,d).oneMinus())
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
  const upperFace=front.mul(.355).add(furrow.mul(.326)).add(eyelid.mul(.337)).add(fan.mul(.439))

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
  return upperFace.mul(age).add(lowerFace.mul(.198).add(lip.mul(.278)).add(folds.mul(.21)).mul(weight))
}

function complexion(u,maps,a,normal,result,range,dir,ac,lit){
  const male=mod(floor(a.y).sub(4),32).greaterThan(15)
  const group=floor(a.y.sub(4).div(32))
  const age=mod(floor(a.y).sub(4),16).div(15)
  const p=vec2(fract(a.x).sub(.5).mul(200),fract(a.y).sub(.5).mul(250))
  const pixels=u.angles.z.div(range).mul(.001)
  const fade=smoothstep(.319,1.57,pixels)
  // Sample at a physical scale small enough for pores. The explicit mip
  // keeps the detail stable as the camera approaches or walks past.
  const fine=texture(maps.surfaces,p.mul(.0217).add(group.mul(.173))).depth(int(M.skin)).level(float(3).sub(fade.mul(3)))
  const grain=fine.g.sub(.5)
  const uneven=fine.r.sub(.746)
  const lines=ageLines(p.x,p.y,age,grain,group).mul(fade)
  const textureColor=vec3(1).add(vec3(1.17,1.36,1.41).mul(uneven))
    .add(vec3(-.039,.071,.112).mul(grain))
  const pores=smoothstep(.011,.032,abs(fine.a.sub(.5))).mul(fade)
  const relief=pores.mul(age.mul(.071).add(.086)).oneMinus()
  result.mulAssign(textureColor.mul(lines.oneMinus()).mul(relief))

  // Diffuse skylight wraps around the cheek and jaw. Compress its
  // strength in direct sunlight and fade at the neck and far LOD.
  const face=smoothstep(-109,-58,p.y).mul(smoothstep(3.54,5.59,range).oneMinus())
  const sheltered=clamp(u.flux.mul(lit).mul(max(0,dot(normal,u.sun))),0,1).oneMinus()
  const highlights=smoothstep(.247,.737,max(result.r,result.g))
  const fill=face.mul(sheltered).mul(ac.x).mul(u.dayMix.mul(.784).add(.216))
    .mul(highlights.mul(.89).oneMinus())
  result.mulAssign(highlights.mul(face).mul(-.167).add(1))
  result.mulAssign(vec3(1).add(vec3(.573,.629,.653).mul(fill)))

  // In overcast weather a wide band of sky between the roofs is the
  // principal specular source. Break the reflection up at pore scale.
  const ray=dir.sub(normal.mul(dot(dir,normal).mul(2)))
  const broad=pow(max(0,dot(ray,normalize(vec3(.286,.881,-.366)))),3.1)
  const skylight=smoothstep(.114,.924,ray.y).mul(.68).add(broad.mul(.49))
  const bridge=length(vec2(p.x.mul(.063),p.y.add(13).mul(.032)))
  const oil=smoothstep(.496,1.368,bridge).oneMinus().mul(.031).add(.031)
  const spec=oil.mul(skylight).mul(ac.x).mul(ac.y).mul(face).mul(u.dayMix)
    .mul(highlights.mul(.29).oneMinus())
    .mul(pores.mul(-.51).add(1)).mul(age.mul(-.279).add(1))
  const grazing=pow(clamp(dot(dir,normal).add(1),0,1),2)
  const scatter=grazing.mul(softLight(u,ac)).mul(fill)
  result.addAssign(vec3(.933,.961,1).mul(spec).add(vec3(1,.39,.19).mul(scatter)))

  // Sun spots on exposed cheeks and temples have different centres,
  // radii and pigmentation. Keep the lower eyelids and vermilion clear.
  const cheek=length(p.abs().sub(vec2(43,32)).mul(vec2(.044,.052)))
  const cell=p.mul(.165)
  const id=dot(floor(cell),vec2(12.36,81.293))
  const seed=fract(sin(id.add(age.mul(15)).add(group.mul(1.417))).mul(1736.1))
  const jitter=fract(vec2(seed.mul(13.39),seed.mul(7.86))).sub(.5).mul(.61)
  const spot=length(fract(cell).sub(.5).add(jitter))
  const size=seed.mul(.168).add(.041)
  const fleck=smoothstep(.01,size,spot).oneMinus().mul(smoothstep(.53,.81,seed))
  const zone=smoothstep(.54,1.32,cheek).oneMinus().mul(smoothstep(-12,1,p.y).oneMinus())
  const stain=zone.mul(fleck).mul(age.mul(.414).add(.079)).mul(fade)
  result.mulAssign(vec3(1).sub(vec3(.74,.96,.97).mul(stain)))

  If(male,()=>{
    // The blue-grey shadow of short whiskers weakens over the cheeks.
    const moustache=length(vec2(p.x.mul(.054),p.y.add(50).mul(.198)))
    const stubble=smoothstep(69,83,p.y.negate()).add(smoothstep(.63,1.26,moustache).oneMinus())
    const hairs=smoothstep(.005,.019,fine.b.sub(.5).abs()).mul(fade)
    result.mulAssign(vec3(1).sub(vec3(.361,.29,.187).mul(stubble).mul(hairs)))
  })
  If(a.x.greaterThan(2),()=>{
    const lines=sin(p.x.mul(6.15).add(p.y.mul(.32)).add(grain.mul(1.96)))
    const wet=pow(max(0,normal.y),2).mul(select(a.x.lessThan(3),.037,.003)).mul(u.dayMix)
    result.mulAssign(lines.mul(fade).mul(.056).add(1))
    result.addAssign(vec3(1,.788,.674).mul(wet))
  })
}

function softLight(u,ac){
  return ac.y.mul(.029).mul(u.dayMix).add(ac.z.add(ac.w).mul(.009).mul(u.lampGain))
}
