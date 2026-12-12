import { toward } from './geography.js'
import { region } from './terrain.js'
import { PI, TAU, sin, cos, smooth, clamp, mix, rng, min, exp } from './math.js'

// Apply the bearing of the steps to the local wind. The Yuzhong rail extension survey describes
// a light northerly flow with a shift to north-west in summer. This is a
// seasonal distribution for an imaginary year, never an AQI measurement.
export function atmosphere({index,hour,season,rain,humidity,cloud,dryHours,volume}){
  const r=rng((index+83)*763829^0xa3bcdc)
  const winter=.5+.5*cos(TAU*(index-4)/365)
  const early=1-smooth(5.6,11.6,hour)+smooth(18.75,23.4,hour)
  const afternoon=smooth(7.5,14,hour)*(1-smooth(15.5,21,hour))
  const azimuth=(r()<.35?r(-1,1)*PI:(season===2?-PI*.25:0)+r(-1.32,1.32))
    +.24*sin(hour*.63+r(0,TAU))-.18*afternoon
  const direction=toward(sin(azimuth),cos(azimuth))
  const speed=(.28+1.94*r()+.3*afternoon-.14*early)*(1-.17*winter)+rain*1.46
  const wind=clamp(speed*.78,.1,2.6)
  const calm=1-smooth(.51,1.99,speed)
  const washed=clamp((1+.13*min(7,volume))*exp(-dryHours/8.5))
  const inversion=clamp(.17+.59*winter+.21*early-.34*afternoon)
  const smog=clamp((.16+.82*calm)*inversion*(.46+.67*r())
    *(1-.87*washed)*(1-min(1,2.7*rain)))
  const dew=smooth(.7,.86,humidity)
  // Cloud droplets collect in the cooler air near the river. Weak winds
  // let this layer persist after sunrise while the higher air clears.
  const condensed=(.22+.78*dew)*(.31+.69*calm)*(.3+.7*r())*(.16+.84*early)
  const riverMist=clamp(condensed*.99+washed*(.09+.32*early)+rain*.46)
  // Attenuation coefficients in 1/m. A rainy or wintry morning has a much
  // shorter sightline than a windy summer afternoon after the rain stops.
  const aerosol=.00064+.00093*cloud+.00048*dew+.0063*smog+.0052*rain
  const inversionFog=.0165*riverMist
  const mist=aerosol+.48*inversionFog
  return {speed,wind,direction,windPhase:r(0,TAU),smog,riverMist,aerosol,inversionFog,mist,washed}
}

// Gust fronts advance along the prevailing wind. All wind-driven effects use
// the same phase, so a shower and a twig at the same corner respond together.
export function gust(c,t,x,z){
  const [dx,dz]=c.direction
  const a=t*.82-(dx*x+dz*z)*.31+c.windPhase
  return c.wind*(.81+.27*sin(a)+.15*sin(a*.417+4.1)+.08*cos(t*2.27-z*.55+x*.2))
}

// Trace upwind along each street. A breeze coming over the wall only
// gradually recovers below eaves. Higher branches feel the full gust.
export function exposure(world,x,z,c,covered=false){
  const [dx,dz]=c.direction
  const base=covered?.36:1
  for(let i=1;i<7;i++){
    const dist=.58*i
    const u=x-dx*dist,v=z-dz*dist
    if(!region(world,u,v))
      return base*mix(.22,1,smooth(.1,4.32,dist))
  }
  return base
}
