import { abs, clamp, dot, float, floor, fract, length, max, min, mix, normalize, sin,
  smoothstep, vec2, vec3 } from 'three/tsl'

// Slopes of short-lived concentric capillary waves. Each advancing front
// catches a thin highlight then vanishes into the reflection. Two offset
// lattices break up cells and keep impact positions fixed to the pavement.
function wake(p,t,hz){
  const cell=floor(p)
  const k=fract(dot(cell,vec2(.867313,.273511)).mul(18.4351))
  const interval=t.mul(hz).mul(k.mul(.63).add(.77)).add(k.mul(153.51))
  const age=fract(interval)
  const seed=k.mul(9.037).add(floor(interval).mul(.33827))
  const point=fract(vec2(seed.mul(4.371),seed.mul(8.219))).sub(.5).mul(.6)
  const v=fract(p).sub(.5).sub(point)
  const r=length(v)
  const wave=r.sub(age.mul(.42).add(.013))
  const strength=smoothstep(0,.074,age).mul(smoothstep(.32,.97,age).oneMinus())
    .mul(smoothstep(.013,.127,abs(wave)).oneMinus())
    .mul(smoothstep(.29,.42,r).oneMinus())
  const slope=sin(wave.mul(85)).mul(strength)
  return v.mul(slope).div(max(.006,r))
}

export function rainSlopes(u,pos,range){
  const a=wake(pos.xz.mul(3.71),u.time,1.38)
  const b=wake(pos.zx.mul(2.514).add(vec2(38.7,11.9)),u.time,1.026).yx
  return a.add(b.mul(.91)).mul(u.rain).mul(smoothstep(4,14,range).oneMinus())
}

export function waterMask(u,area,pockets,macro,grain){
  // A thin film catches sky colour before water connects across adjacent
  // hollows. The edge of each depression dries more quickly than its bed.
  const volume=clamp(u.pools.add(u.rain.mul(.14)),0,1)
  const catchment=smoothstep(.14,.93,area).mul(volume)
  const ripple=macro.sub(.51).mul(.48).add(grain.sub(.54).mul(.072))
  const sink=pockets.mul(1.54).add(ripple).add(u.rain.mul(.101))
  const depth=sink.sub(float(.242).sub(volume.mul(.14)))
  return smoothstep(.008,.174,depth).mul(catchment)
}

export function reflectWater(u,result,nd,normal,gloss,puddle,sky,range,slopes) {
  const incidence=pow5(nd.oneMinus())
  const dielectric=incidence.mul(.978).add(.022)
  const ref=vec3(.75,.876,.94).mul(sky.mul(.85).add(.16)).mul(u.horizon)
  const glint=dot(slopes,vec2(.235,-.34)).mul(u.rain).mul(puddle)
  const grey=clamp(gloss.mul(.136).add(puddle.mul(.49)).add(glint),0,1)
  result.assign(mix(result,ref,grey.mul(dielectric)))
  result.addAssign(ref.mul(max(0,glint)).mul(.33))
}
const pow5=x=>x.mul(x).mul(x).mul(x).mul(x)
