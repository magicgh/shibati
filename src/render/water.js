import { If, abs, clamp, dot, float, floor, fract, length, max, mix, sin, smoothstep, vec2, vec3 } from 'three/tsl'

// A short capillary wave train. The impact's maximum offset plus the
// support of the last crest stays inside its cell, even on a cell corner.
function wake(p,t,hz){
  const cell=floor(p)
  const k=fract(dot(cell,vec2(.867313,.273511)).mul(18.4351))
  const interval=t.mul(hz).mul(k.mul(.63).add(.77)).add(k.mul(153.51))
  const age=fract(interval)
  const seed=k.mul(9.037).add(floor(interval).mul(.33827))
  const point=fract(vec2(seed.mul(4.371),seed.mul(8.219))).sub(.5).mul(.26)
  const v=fract(p).sub(.5).sub(point)
  const r=length(v)
  const wave=r.sub(age.mul(.325).add(.008))
  const strength=smoothstep(0,.056,age).mul(smoothstep(.34,.98,age).oneMinus())
    .mul(smoothstep(.013,.104,abs(wave.add(.021))).oneMinus())
    .mul(smoothstep(.30,.36,r).oneMinus())
  const slope=sin(wave.mul(106)).mul(strength)
  return v.mul(slope).div(max(.006,r))
}

export function rainSlopes(u,pos,range){
  const slopes=vec2(0).toVar()
  If(u.rain.greaterThan(.004),()=>{
    // Rotate the second field and rotate its slopes back into world space.
    const turn=vec2(dot(pos.xz,vec2(.8,.6)),dot(pos.xz,vec2(-.6,.8)))
    const a=wake(pos.xz.mul(3.12),u.time,1.47)
    const b=wake(turn.mul(2.18).add(vec2(38.7,11.9)),u.time,1.18)
    const other=vec2(dot(b,vec2(.8,-.6)),dot(b,vec2(.6,.8)))
    slopes.assign(a.add(other.mul(.91)).mul(u.rain).mul(smoothstep(4,13,range).oneMinus()))
  })
  return slopes
}

export function waterMask(u,area,pockets,macro,grain){
  // R encodes 14 units per mm of actual spill depth. Stone grain perturbs
  // the shoreline but cannot turn a sloping, drained flag into a mirror.
  const exposure=smoothstep(.21,.93,area)
  const volume=clamp(u.pools.add(u.rain.mul(.045)),0,1)
  const film=volume.mul(exposure.mul(.43).add(.57))
  const dry=film.oneMinus()
  const loss=dry.mul(dry.mul(4.1).add(.91))
  const pores=macro.sub(.52).mul(2.25).add(grain.sub(.58).mul(2.05))
  const depth=pockets.mul(255/14).sub(loss).sub(.24).add(pores)
  const water=smoothstep(.016,1.86,depth).mul(smoothstep(.074,.47,film))
  // This stain remains below the reflection threshold used by both passes.
  const stain=smoothstep(-3.2,.51,depth).mul(smoothstep(.025,.63,film)).mul(.165)
  return max(water,stain).mul(exposure).mul(smoothstep(0,.044,pockets))
}

export function reflectWater(u,result,nd,normal,gloss,puddle,sky,range,slopes){
  // Damp stone scatters most of the generic specular response. Preserve
  // the sharp lobe and the later traced reflections on standing water.
  const grazing=nd.oneMinus()
  const g2=grazing.mul(grazing),g4=g2.mul(g2)
  const rough=clamp(float(1).sub(normal.y).mul(2.1).add(.28),0,1)
  const scatter=g4.mul(.8).add(.034).mul(gloss).mul(sky.mul(.61).add(.1))
    .mul(u.dayMix.mul(.83).add(.17)).mul(rough).mul(puddle.oneMinus())
  result.subAssign(vec3(.78,.94,1.07).mul(scatter))
  If(puddle.greaterThan(.002),()=>{
    // Capillary wetting darkens the porous rim around each receding pool.
    const rim=puddle.mul(smoothstep(.17,.71,puddle).oneMinus())
    result.mulAssign(rim.mul(.59).oneMinus())
    const dielectric=g4.mul(grazing).mul(.979).add(.021)
    const ref=vec3(.75,.876,.94).mul(sky.mul(.85).add(.16)).mul(u.horizon)
    const glint=dot(slopes,vec2(.235,-.34)).mul(puddle)
    const grey=clamp(puddle.mul(.58).add(glint),0,1)
    result.assign(mix(result,ref,grey.mul(dielectric)))
    result.addAssign(ref.mul(max(0,glint)).mul(.39))
  })
}
