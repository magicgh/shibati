import { abs, clamp, dot, float, mix, max, min, normalize, pow, smoothstep, vec3, sin } from 'three/tsl'

// Curved recycled glass. A thin grazing edge is essentially uncoloured,
// whereas a longer path through the body absorbs the blues of a warm lager.
// Reflect narrow shop lights and the broader, brighter opening to the lane.
export function bottleGlass(u,uv,view,n,ink,light,sky,result,noise,range){
  const nd=clamp(dot(n,view.negate()),0,1)
  const ray=view.add(n.mul(nd.mul(2)))
  const fresnel=pow(nd.oneMinus(),5).mul(.96).add(.04)
  const mouth=smoothstep(.877,.957,uv.y)
  const foot=smoothstep(.011,.081,uv.y)
  const thickness=smoothstep(.19,.93,nd).mul(foot.mul(.76).add(.24))
  const tint=mix(vec3(.73,.84,.75),ink.mul(.92).add(.08),mouth.oneMinus())
  const pane=normalize(vec3(-.28,.18,-1))
  const angle=dot(pane,vec3(ray.x,0,ray.z))
  const ripple=noise.sub(.47).mul(.018).add(sin(uv.y.mul(35)).mul(.0036))
  const slit=abs(angle.add(ripple))
  const outline=smoothstep(.016,.112,slit).oneMinus().mul(.84)
    .add(smoothstep(.008,.033,abs(slit.sub(.158))).oneMinus().mul(.316))
  const vertical=smoothstep(-.84,-.31,ray.y).mul(smoothstep(.44,.95,ray.y).oneMinus())
  const window=outline.mul(vertical).mul(u.dayMix).mul(sky.mul(1.3).add(.19))
  const tube=pow(max(0,dot(ray,normalize(vec3(.124,.847,-.471)))),93)
  const flash=pow(max(0,dot(ray,u.sun)),168).mul(u.flux).mul(sky)
  const band=vec3(.75,.84,.96).mul(window).add(vec3(1,.942,.868).mul(tube.mul(.95).add(flash.mul(1.86))))
  const soft=u.ambient.mul(.052).add(light.mul(.25)).mul(fresnel)
  const glint=band.mul(float(.207).add(fresnel.mul(1.12))).add(soft)
  const body=result.mul(mix(vec3(.29,.35,.367),vec3(.985,.99,1.03),thickness))
    .add(tint.mul(tint).mul(sky.mul(.054).add(.031)).mul(foot))
  result.assign(body.add(glint.mul(float(.78).add(noise.mul(.42)))))
}
