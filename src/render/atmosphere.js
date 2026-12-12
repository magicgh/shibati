import { vec3, float, min, max, dot, exp, sin, cos, smoothstep, mix, clamp } from 'three/tsl'

// Gust phase matches breeze.js. The amplitude of clothes and groundcover
// movement is also scaled by the local visibility of the open sky.
export function gustAt(u,p) {
  const a=u.time.mul(.82).sub(dot(p.xz,u.drift.xy).mul(.31)).add(u.drift.z)
  return u.wind.mul(float(.81).add(sin(a).mul(.27)).add(sin(a.mul(.417).add(4.1)).mul(.15))
    .add(cos(u.time.mul(2.27).sub(p.z.mul(.55)).add(p.x.mul(.2))).mul(.08)))
}

// Approximate the integral of a shallow, advecting river fog layer with
// Simpson samples. The aerosol layer extends well above surrounding roofs.
// The separate terms let a tall building emerge from low cloud at sunrise.
export function extinction(u,p,range){
  const center=p.add(u.eye).mul(.5)
  const density=y=>exp(max(-5,y.add(37)).mul(-.041))
  const height=density(p.y).add(density(u.eye.y)).add(density(center.y).mul(4)).mul(1/6)
  const advect=dot(center.xz,u.drift.xy).sub(u.time.mul(u.wind).mul(.47))
  const pockets=sin(advect.mul(.21).add(sin(center.y.mul(.32)))).mul(.17)
    .add(sin(advect.mul(.063).add(center.z.mul(.13))).mul(.15)).add(.99)
  const airMass=exp(max(0,center.y).mul(-.0087))
  const aerosol=u.air.x.mul(airMass)
  const mist=u.air.y.mul(height).mul(pockets)
  const near=min(range,43).mul(.00184).mul(u.mist.mul(59).add(.62))
  const opticalDepth=aerosol.add(mist).mul(range).add(near)
  return exp(opticalDepth.negate()).oneMinus()
}
