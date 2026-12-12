import { sin, max, clamp, cos, pow, vec3, float, dot, normalize, mix, smoothstep } from 'three/tsl'

// At this distance individual ripples are subpixel. Integrate broad groups
// of waves. The oblique reflection is bluer along the banks and a warm
// current band carries silt through mid-channel after heavy summer rain.
export function riverLight(u,p,dir,pigment,shade,result){
  const east=p.x.mul(-.92425).sub(p.z.mul(.38172))
  const south=p.z.mul(.92425).sub(p.x.mul(.38172))
  const t=u.time.mul(.72).add(u.wind.mul(.14))
  const flow=east.mul(.103).sub(t).add(sin(south.mul(.153)).mul(.87))
  const a=sin(flow.add(south.mul(.346))).mul(.52)
  const b=cos(south.mul(.792).add(east.mul(.064)).sub(t.mul(1.33))).mul(.61)
  const c=sin(south.mul(1.47).add(flow.mul(.79)).sub(t.mul(2.57))).mul(.18)
  const nm=normalize(vec3(b.mul(.024),1,a.add(c).mul(.033)))
  const incidence=max(0,dot(nm,dir.negate()))
  const horizon=pow(incidence.oneMinus(),4.9).mul(.658).add(.072)
  const clouds=vec3(.67,.77,.79).mul(u.horizon)
  const reflected=clouds.mul(.36).mul(a.mul(.045).add(.93))
  const silt=clamp(u.wetness.mul(.64).add(u.rain.mul(.36)).add(sin(south.mul(.039).add(flow.mul(.16))).mul(.23)),0,1)
  const deep=mix(vec3(.66,.92,1.08),vec3(1.05,.88,.66),silt)
  const body=pigment.mul(pigment).mul(deep).mul(shade).mul(u.ambient)
  const halflight=normalize(u.sun.sub(dir))
  const glint=pow(max(0,dot(halflight,nm)),611).mul(1.17).mul(u.flux)
  result.assign(mix(body,reflected,horizon).mul(float(1).add(a.mul(.11)).add(b.mul(.057))).add(glint))
}
