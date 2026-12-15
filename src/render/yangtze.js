import { waterfront } from '../skyline/waterfront.js'
import { pierce } from '../skyline/luminaire.js'
import { If, exp, fract, abs, sin, max, clamp, cos, pow, vec3, float, dot, normalize, mix, smoothstep } from 'three/tsl'

// At this distance individual ripples are subpixel. Integrate broad groups
// of waves. The oblique reflection is bluer along the banks and a warm
// current band carries silt through mid-channel after heavy summer rain.
export function riverLight(u,p,dir,pigment,shade,result,fog){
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
  // Continue the reflected ray as far as the south bank in the same plan
  // coordinates used by its street lights. Rough water breaks up the image
  // along the current. Tall fascias reflect farther than the sodium lamps.
  const night=smoothstep(.19,.83,u.dayMix).oneMinus()
  const ribbons=vec3(0).toVar()
  If(night.greaterThan(.001),()=>{
    const d=max(1,float(1203).sub(south))
    const dx=dir.x.mul(.92425).add(dir.z.mul(.38172))
    const dz=max(.125,dir.z.mul(.92425).sub(dir.x.mul(.38172)))
    const shift=a.mul(4.79).add(b.mul(3.72)).add(c.mul(9.13))
    const west=east.negate().sub(75).add(d.mul(dx.div(dz))).add(shift)
    const height=dir.y.negate().mul(d).div(dz).add(a.mul(3.83)).add(b.mul(2.13))
    const band=abs(fract(west.add(450).div(40)).sub(.5)).mul(40)
    const street=exp(band.mul(band).mul(-.054)).mul(.39)
    const vertical=height.sub(14.11)
    const lamps=street.mul(exp(vertical.mul(vertical).mul(-.0042)))
    ribbons.addAssign(vec3(1,.491,.133).mul(lamps))
    for(const [x,color,power,w] of waterfront){
      const center=west.sub(x).mul(1.72/w)
      const hot=exp(center.mul(center).mul(-.89))
      const above=height.sub(24)
      const level=hot.mul(exp(above.mul(above).mul(-.00123))).mul(power*.96)
      const hue=vec3((color>>16)/255,((color>>8)&255)/255,(color&255)/255)
      ribbons.addAssign(hue.mul(hue).mul(level))
    }
    const streak=smoothstep(-.057,.754,b.add(c.mul(1.72)).add(a.mul(.42)))
    ribbons.mulAssign(night.mul(streak.mul(.77).add(.13)).mul(smoothstep(222,490,south.sub(587))).mul(pierce(fog)))
  })
  result.assign(mix(body,reflected,horizon).mul(float(1).add(a.mul(.11)).add(b.mul(.057))).add(glint).add(ribbons))
}
