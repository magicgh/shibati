import { Vector4 } from 'three/webgpu'
import { If, clamp, cross, dot, exp, float, int, length, max, mix,
  normalize, pow, smoothstep, sqrt, texture, uniform, vec2, vec3 } from 'three/tsl'
import { M } from '../math.js'
import { toward } from '../geography.js'
import { lunarPosition } from '../lunar.js'

export const celestialUniforms=()=>({
  moon:uniform(new Vector4()),orbit:uniform(new Vector4())
})

export function setCelestial(u,sky){
  const {index,hour,cloud}=sky.climate
  const {direction,radius,solarRadius,illuminated}=lunarPosition(index,sky.mins===undefined?hour:sky.mins/60)
  u.moon.value.set(...direction,radius)
  u.orbit.value.set(solarRadius,illuminated,cloud,index)
}

const lat=29.552*Math.PI/180
const [northX,northZ]=toward(0,-Math.cos(lat))

// Intersect two cloud decks at different heights. The high deck has much
// longer, sheared wisps. Both use the scene's tileable, procedural noise.
// Supplies both the scattering colour and the transmittance to the discs.
function layers(u,ray,grain,maps){
  const sample=(uv,lod=0)=>texture(maps.surfaces,uv).depth(int(M.plain)).level(lod)
  const amount=u.orbit.z
  const flow=u.drift.xy.mul(u.time.mul(u.wind.mul(.00145).add(.00039)))
  const horizon=smoothstep(.006,.235,ray.y)
  const coord=ray.xz.div(max(ray.y,0).add(.165))
  const offset=vec2(.143,.367).mul(u.orbit.w)
  const p=coord.mul(.326).sub(flow).add(offset)
  const warp=sample(p.mul(.484).add(.237),1).rg.sub(vec2(.51,.41))
  const shape=p.add(warp.mul(.157))
  const broad=sample(shape,1)
  const curl=sample(vec2(shape.y.negate(),shape.x).mul(2.41).add(warp.mul(.38)),1)
  const detail=sample(p.mul(5.54).add(curl.rg.mul(.19)),1)
  const billow=broad.r.mul(.58).add(curl.r.mul(.286)).add(detail.r.mul(.134))
  const depth=billow.sub(.507).add(amount.sub(.499).mul(.486)).add(grain.sub(.507).mul(.058))
  const stratus=smoothstep(.67,.961,amount)
  const body=max(stratus,smoothstep(-.047,.098,depth))
  const ridge=smoothstep(-.069,.037,depth).mul(smoothstep(.037,.159,depth).oneMinus())
  const feather=coord.mul(vec2(.186,.65)).sub(flow.mul(.427)).add(warp.mul(.39))
  const cirrus=sample(feather.add(offset.yx),1)
  const veil=smoothstep(.493,.727,cirrus.r.mul(.74).add(cirrus.g.mul(.27)))
    .mul(amount.mul(.56).add(.131))
  const coverage=body.add(veil.mul(body.oneMinus()))
  const cloudShadow=smoothstep(-.019,.227,depth)
  const thickness=cloudShadow.mul(.316).add(u.rain.mul(.224)).add(stratus.mul(.095))
  return {horizon,coverage,body,thickness,ridge,veil}
}

// At night the remaining city glow is concentrated near the skyline. Fog in
// front of a building cannot be brighter than the sky in the same direction.
export function nightGlow(u,y){
  const daylight=smoothstep(-.206,-.063,u.sun.y)
  const dome=smoothstep(-.044,.43,y)
  return mix(float(1),mix(float(.65),float(.079),dome),daylight.oneMinus())
}

// Sodium street lighting below the Jiefangbei towers and along the far
// bank lights the mist and the cloud base over them. The glow lies low
// over the two lit districts and grows with the depth of the river fog.
export function cityGlow(u,dir){
  const night=smoothstep(.1,.24,u.sun.y.negate())
  const flat=dir.xz.div(max(length(dir.xz),.001))
  const south=max(0,dot(flat,vec2(-.34,.94))),north=max(0,dot(flat,vec2(.1,-.995)))
  const lobe=pow(south,5).add(pow(north,7).mul(.72))
  const low=exp(max(dir.y,0).mul(-15))
  const mist=smoothstep(.0015,.012,u.air.x.add(u.air.y.mul(.6))).mul(.55).add(u.orbit.z.mul(.3)).add(.25)
  return vec3(.0046,.0024,.001).mul(lobe.mul(low).mul(mist).mul(night))
}

function disc(distance,radius,pixel){
  return smoothstep(radius.sub(pixel),radius.add(pixel),distance).oneMinus()
}

// Reconstruct the normal on the visible lunar hemisphere. The actual solar
// vector lights its near side, including the changing angle of the crescent.
function lunarSurface(u,delta){
  const axis=vec3(northX,Math.sin(lat),northZ)
  const right=normalize(cross(axis,u.moon.xyz))
  const north=cross(u.moon.xyz,right)
  const uv=vec2(dot(delta,right),dot(delta,north))
  const z=sqrt(max(0,dot(uv,uv).oneMinus()))
  const surface=delta.sub(u.moon.xyz.mul(z))
  const sun=dot(surface,u.sun)
  const sea=(x,y,r,s)=>{
    const q=uv.sub(vec2(x,y)).div(vec2(r,s))
    return smoothstep(.36,1.7,dot(q,q)).oneMinus()
  }
  const maria=sea(-.34,.41,.365,.245).add(sea(.264,.194,.221,.283))
    .add(sea(-.615,.026,.186,.39)).add(sea(.64,.287,.12,.135))
    .add(sea(.481,-.171,.195,.177))
  const albedo=clamp(maria.mul(-.349).add(1),.46,1)
  const direct=smoothstep(-.055,.071,sun).mul(sqrt(max(0,sun)).mul(.435).add(.565))
  return direct.mul(albedo).add(.011)
}

export function celestial(u,ray,grain,background,maps){
  const {horizon,coverage,body,thickness,ridge,veil}=layers(u,ray,grain,maps)
  const pixel=float(.76).div(max(1,u.angles.z))
  const sunRadius=u.orbit.x,moonRadius=u.moon.w
  const sunDist=length(ray.sub(u.sun))
  const delta=ray.sub(u.moon.xyz)
  const moonDist=length(delta)
  const sunNear=exp(sunDist.mul(-4.3))
  const sunset=mix(vec3(1,.901,.774),vec3(1,.441,.148),u.amber)
  const visibility=smoothstep(-.001,.001,ray.y)
  const fog=u.air.z.mul(.738).add(u.air.y.mul(19.43)).add(.024)
  const air=exp(fog.negate().div(max(.064,ray.y).add(.177)))
  const trans=body.oneMinus().mul(veil.mul(.891).oneMinus()).mul(air).mul(visibility)
  const day=u.dayMix
  const clear=smoothstep(.73,.977,u.orbit.z).oneMinus().mul(u.air.z.mul(.75).oneMinus())
  const blue=mix(background.mul(vec3(.54,.82,1.19)),vec3(.213,.564,1.19),smoothstep(.17,.92,ray.y))
  const highSky=mix(background,blue,smoothstep(.028,.617,ray.y).mul(day).mul(clear).mul(.943))
  const dayCloud=mix(vec3(1.18,1.212,1.241),vec3(1.36,1.132,.951),u.amber)
    .mul(thickness.oneMinus()).add(sunset.mul(ridge).mul(sunNear.add(.114)).mul(.682))
  // Apply the night glow to the sky and cloud decks before adding the two discs.
  const dome=smoothstep(-.044,.43,ray.y)
  const skyGlow=nightGlow(u,ray.y)
  const nightCloud=mix(u.haze,vec3(.004,.0053,.008),dome)
    .mul(thickness.oneMinus()).add(vec3(.0021,.0011,.0006).mul(body))
  const cloudTint=mix(nightCloud,dayCloud,day)
  const color=mix(highSky,cloudTint,coverage.mul(horizon)).mul(skyGlow).add(cityGlow(u,ray)).toVar()

  // Forward scattering, a diffuse halo and the limb-darkened solar surface
  // have separate scales, so changing resolution never enlarges the sun.
  const halo=sunNear.mul(.531).add(exp(sunDist.mul(-19.1)).mul(1.23))
    .add(exp(sunDist.mul(-91)).mul(2.24))
  const scatter=mix(float(.11),float(1),trans).mul(u.flux)
  const normalized=sunDist.div(sunRadius)
  const limb=sqrt(max(0,normalized.mul(normalized).oneMinus())).mul(.42).add(.58)
  const solarDisc=disc(sunDist,sunRadius,pixel).mul(limb).mul(12.6).mul(trans)
  const lowSun=smoothstep(-.061,.006,u.sun.y).mul(smoothstep(.047,.347,u.sun.y).oneMinus())
    .mul(visibility).mul(air).mul(clear)
  const glow=exp(sunDist.mul(-4.57)).mul(1.24).add(exp(sunDist.mul(-18)).mul(1.37))
  color.addAssign(sunset.mul(halo.mul(scatter).add(solarDisc).add(glow.mul(lowSun))))

  const moonTint=mix(vec3(1,.612,.304),vec3(.864,.928,1),smoothstep(.013,.362,u.moon.y))
  const intensity=mix(float(1.69),float(.519),day)
  const haloMoon=exp(moonDist.mul(-21)).mul(.098).add(exp(moonDist.mul(-129)).mul(.17))
    .mul(u.orbit.y).mul(day.oneMinus()).mul(trans)
  color.addAssign(moonTint.mul(haloMoon))
  If(moonDist.lessThan(moonRadius.add(pixel)),()=>{
    const light=lunarSurface(u,delta.div(moonRadius))
    const opacity=disc(moonDist,moonRadius,pixel).mul(trans)
    color.addAssign(moonTint.mul(light).mul(intensity).mul(opacity))
  })
  return color
}
