import { supply } from './circuits.js'
import { grade, toward } from './geography.js'
import { weather } from "./climate.js"
import { lightMap } from "./lighting.js"
import { PI, TAU, cos, sin, smooth, max, mix } from "./math.js"

// Local wall clock, Shibati latitude and longitude. NOAA fractional-year solar approximation.
function skyTime(date=new Date()){
  const lat=29.552*PI/180,longitude=106.576
  const climate=weather(date),day=climate.index,days=365
  const mins=date.getHours()*60+date.getMinutes()+date.getSeconds()/60
  const g=TAU/days*(day+mins/1440-.5)
  const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
  const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
  const hour=((mins+eq+4*longitude-480)/4-180)*PI/180
  const up=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(hour)
  const west=cos(dec)*sin(hour),south=sin(lat)*cos(dec)*cos(hour)-cos(lat)*sin(dec)
  const [across,down]=toward(west,south)
  const sun=[across,up,down]
  const dayMix=smooth(-.155,.085,up),warmth=1-smooth(.02,.57,up)
  const amber=warmth*smooth(-.104,.014,up)
  const overcast=smooth(.67,.975,climate.cloud)
  const flux=smooth(-.02,.29,up)*(.98-.7*climate.cloud)*(1-.963*overcast)*(1-.43*climate.smog-.19*climate.riverMist)
  const brightness=.33*dayMix+.67*smooth(-.053,.305,up)
  const twilight=max(0,smooth(-.19,-.022,up)*(1-smooth(-.022,.182,up)))
  const lampGain=mix(2.42,1,brightness)
  const sunPower=[1.95*flux,flux*(1.53-.52*amber),flux*(1.12-.72*amber)]
  const ambient=[.054+.87*dayMix+.175*amber,.1+1.02*dayMix+.14*twilight,.17+1.06*dayMix+.51*twilight]
  const zenith=[.012+.545*dayMix+.11*amber,.027+.89*dayMix+.17*twilight,.061+1.15*dayMix+.51*twilight]
  const horizon=[.052+1.49*brightness+.54*amber+.31*twilight,.081+1.42*brightness+.27*amber+.32*twilight,.143+1.14*brightness+.49*twilight]
  const haze=[.026+.566*dayMix+.22*amber,.054+.661*dayMix+.083*amber+.058*twilight,.088+.644*dayMix+.189*twilight]
  // From astronomical twilight to the last windows going out, there is
  // considerably less upward spill from the lower streets. Keep the pool of
  // light directly beneath each surviving bulb, and fade the distant haze.
  const dark=smooth(-.067,-.217,up)
  const quiet=smooth(20.65,23.92,climate.hour)+1-smooth(4.8,6.7,climate.hour)
  const spill=1-dark*(.42+.445*quiet)
  const denom=max(.115,up+grade*down)
  for(let i=0;i<3;i++){
    ambient[i]*=1-.19*climate.rain-.096*overcast*dayMix
    // Smoke and suspended particles dim the blue channel, unlike the
    // neutral light scattered by condensing water along the river.
    const pollution=climate.smog
    haze[i]*=(1-.23*climate.rain)*(1+pollution*[.26,.01,-.21][i])
    haze[i]+=pollution*[.094,.031,.002][i]*(1-dayMix)
    horizon[i]=mix(horizon[i],haze[i],.49*pollution+.23*climate.riverMist)
    ambient[i]*=1-pollution*[.015,.07,.157][i]
    zenith[i]=mix(zenith[i],haze[i],pollution*.6)
    zenith[i]=mix(zenith[i],horizon[i],climate.cloud*.64)
    horizon[i]=mix(horizon[i],haze[i],overcast*.68*dayMix)
    zenith[i]=mix(zenith[i],haze[i],overcast*.49*dayMix)
    horizon[i]*=(1-climate.rain*.26)*spill
    haze[i]*=spill
    zenith[i]*=spill*(1-dark*.89)
    ambient[i]*=1-dark*(.105+.17*quiet)
  }
  return {climate,power:supply(climate,dayMix),sun,sunPower,ambient,zenith,horizon,haze,dayMix,lampGain,amber,A:across/denom,B:down/denom,mins,flux,twilight}
}
function moveSun(scene,calendar){
  const sky=skyTime(calendar),prev=scene.shadow
  if(!prev||sky.flux>.0001)scene.shadow=lightMap(scene.world,scene.tex,sky.A,sky.B,prev?.W||1536)
  scene.sky=sky
}

export { skyTime, moveSun }
