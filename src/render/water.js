import { Vector4 } from 'three/webgpu'
import { If, Loop, abs, clamp, dot, exp2, float, floor, fract, int, length, max, min, mix, normalize, pow,
  reflect, sin, smoothstep, uniform, uniformArray, vec2, vec3, vec4 } from 'three/tsl'

// A short capillary wave train. The impact's maximum offset plus the
// support of the last crest stays inside its cell, even on a cell corner.
// Only a fraction of the cells is struck in each cycle, set by the rain rate.
function wake(p,t,hz,rate){
  const cell=floor(p)
  const k=fract(dot(cell,vec2(.867313,.273511)).mul(18.4351))
  const interval=t.mul(hz).mul(k.mul(.63).add(.77)).add(k.mul(153.51))
  const age=fract(interval)
  const seed=k.mul(9.037).add(floor(interval).mul(.33827))
  const point=fract(vec2(seed.mul(4.371),seed.mul(8.219))).sub(.5).mul(.26)
  const v=fract(p).sub(.5).sub(point)
  const r=length(v)
  const wave=r.sub(age.mul(.325).add(.008))
  const struck=clamp(rate.sub(fract(seed.mul(7.31))).mul(16),0,1)
  const strength=smoothstep(0,.056,age).mul(smoothstep(.34,.98,age).oneMinus())
    .mul(smoothstep(.013,.104,abs(wave.add(.021))).oneMinus())
    .mul(smoothstep(.30,.36,r).oneMinus()).mul(struck)
  const slope=sin(wave.mul(106)).mul(strength)
  return v.mul(slope).div(max(.006,r))
}

// Ring height depends on drop size, so a drizzle makes as clear a ring as a
// downpour. The rain rate sets how many cells are struck, and a downpour
// adds a third, finer train of impacts.
export function rainSlopes(u,pos,range){
  const slopes=vec2(0).toVar()
  If(u.rain.greaterThan(.004),()=>{
    // Rotate the second field and rotate its slopes back into world space.
    const turn=vec2(dot(pos.xz,vec2(.8,.6)),dot(pos.xz,vec2(-.6,.8)))
    const a=wake(pos.xz.mul(3.12),u.time,1.47,u.rain.mul(1.7))
    const b=wake(turn.mul(2.18).add(vec2(38.7,11.9)),u.time,1.18,u.rain.mul(1.3))
    const c=wake(pos.xz.mul(5.7).add(vec2(17.3,-4.1)),u.time,1.93,smoothstep(.3,.95,u.rain))
    const other=vec2(dot(b,vec2(.8,-.6)),dot(b,vec2(.6,.8)))
    const size=smoothstep(0,.12,u.rain).mul(u.rain.mul(.45).add(.55))
    slopes.assign(a.add(other.mul(.91)).add(c.mul(.7)).mul(size).mul(smoothstep(6,18,range).oneMinus()))
  })
  return slopes
}

export function waterMask(u,area,pockets,macro,grain,range){
  // R encodes 14 units per mm of actual spill depth. Stone grain perturbs
  // the shoreline but cannot turn a sloping, drained flag into a mirror.
  const exposure=smoothstep(.21,.93,area)
  const volume=clamp(u.pools.add(u.rain.mul(.045)),0,1)
  const film=volume.mul(exposure.mul(.43).add(.57))
  const dry=film.oneMinus()
  const loss=dry.mul(dry.mul(4.1).add(.91))
  // Relief of the dressed stone in mm. Beyond a few metres a pixel spans
  // many grains, so only the broad undulation still moves the shoreline.
  const grains=smoothstep(2,8,range).oneMinus().mul(.8).add(.04)
  const relief=macro.sub(.52).mul(1.7).add(grain.sub(.58).mul(grains))
  // A film thinner than the grain stays a dark, glossy stain. Standing water
  // needs about a millimetre over the highest grains, and its edge is sharp.
  const depth=pockets.mul(255/14).sub(loss).sub(1.1).add(relief)
  const water=smoothstep(0,range.mul(.05).add(.2),depth).mul(smoothstep(.074,.47,film))
  return water.mul(exposure).mul(smoothstep(0,.044,pockets)).mul(smoothstep(44,60,range).oneMinus())
}

// Split-sum reflectance of water over stone (F0 = .02), after Karis' fit.
function sheen(nd,roughness){
  const r=roughness.mul(vec4(-1,-.0275,-.572,.022)).add(vec4(1,.0425,1.04,-.04))
  const a004=min(r.x.mul(r.x),exp2(nd.mul(-9.28))).mul(r.x).add(r.y)
  const ab=vec2(-1.04,1.04).mul(a004).add(r.zw)
  return ab.x.mul(.02).add(ab.y)
}

// Radiance along a reflected ray in a lane. The baked sky visibility sets
// the elevation at which the facades give way to cloud. Lit facades and
// windows are added by the traced or screen-space reflection passes.
function laneSky(u,ray,open,roughness){
  const edge=open.oneMinus().mul(.9).sub(.08)
  const soft=roughness.mul(.45).add(.06)
  // Low rays along the lane still reach the cloud over its far end.
  const visible=mix(open.mul(open).mul(.5),1,smoothstep(edge.sub(soft),edge.add(soft),ray.y))
  const sky=mix(u.horizon,u.zenith,smoothstep(.08,.8,ray.y)).mul(.62)
  return mix(u.ambient.mul(.07),sky,visible)
}

// Nearby powered lamps, nearest first: position and squared reach, then the
// bulb colour scaled by its present output.
const spots=Array.from({length:12},()=>new Vector4())
const tints=Array.from({length:12},()=>new Vector4())
export const wetLamps={spots,tints,count:uniform(0,'int'),
  spot:uniformArray(spots,'vec4'),tint:uniformArray(tints,'vec4')}

// GGX reflection of each lamp on the water film. At a grazing angle the lobe
// stretches toward the viewer, the long glare of a lamp on a wet street.
function lampSheen(pos,normal,view,nd,roughness){
  const a=max(.05,roughness.mul(roughness)),a2=a.mul(a)
  const sum=vec3(0).toVar()
  Loop({start:int(0),end:wetLamps.count,type:'int'},({i})=>{
    const spot=wetLamps.spot.element(i)
    const toward=spot.xyz.sub(pos)
    const d2=dot(toward,toward)
    const l=toward.div(d2.sqrt())
    const nl=max(0,dot(normal,l))
    const h=normalize(l.add(view))
    const nh=max(0,dot(normal,h))
    const k=nh.mul(nh).mul(a2.sub(1)).add(1)
    const ggx=a2.div(k.mul(k).mul(Math.PI))
    const visibility=float(.5).div(mix(nl.mul(nd).mul(2),nl.add(nd),a).add(.0001))
    const fresnel=pow(clamp(dot(view,h).oneMinus(),0,1),5).mul(.98).add(.02)
    const reach=max(0,d2.div(spot.w).oneMinus())
    const irradiance=reach.mul(reach).div(d2.add(.48))
    sum.addAssign(wetLamps.tint.element(i).rgb.mul(ggx.mul(visibility).mul(fresnel).mul(nl).mul(irradiance)))
  })
  return sum.mul(Math.PI)
}

export function reflectWater(u,result,nd,normal,gloss,puddle,sky,range,slopes,dir,pos,generic,damp){
  // Replace the generic sheen. A damp, matte flag gains a blurred film;
  // standing water is a mirror that transmits what it does not reflect.
  result.subAssign(vec3(.78,.94,1.07).mul(generic))
  const film=clamp(damp,0,1)
  const roughness=mix(mix(.6,.3,film),.045,puddle)
  const share=sheen(nd,roughness)
  const ray=reflect(dir,normal)
  const env=laneSky(u,ray,sky,roughness)
  const weight=max(puddle,film.mul(.88).add(.12))
  result.mulAssign(share.mul(puddle).oneMinus())
  result.addAssign(env.mul(share).mul(weight))
  // Rings on a pool tilt toward the viewer and catch the brighter cloud.
  const tilt=dot(slopes,normalize(dir.xz.add(vec2(.0001,0)))).negate().mul(puddle)
  result.addAssign(env.mul(max(0,tilt)).mul(.16))
  If(wetLamps.count.greaterThan(0).and(range.lessThan(42)),()=>{
    result.addAssign(lampSheen(pos,normal,dir.negate(),nd,roughness).mul(weight))
  })
}
