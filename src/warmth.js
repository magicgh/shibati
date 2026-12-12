import {clamp, cos, exp, PI, smooth} from './math.js'

// Service times are calendar minutes. A dish cools over the course of its
// serving, whereas a cooker stays over a flame. Particle flight uses real
// seconds, so playing the day at 10x never turns a kettle into a jet.
export function vapour(source,c,seconds=0) {
  const type=source.heat||(source.interior==='hotpot'?'pot':source.interior==='tea'?'kettle':'stove')
  const own=source.offset||0
  const minute=c.hour*60+seconds/60
  const n=minute+own
  const demand=clamp(.32+.55*exp(-((c.hour-7.47)**2)*.62)+.66*exp(-((c.hour-12.1)**2)*.7)+.57*exp(-((c.hour-18.65)**2)*.61))
  const bowl=type==='bowl'
  const kettle=type==='kettle'
  let heat
  if(bowl) {
    // The two bowls are never made at precisely the same time. Wind at the
    // counter and a cold room shorten the time a serving stays hot.
    const age=n%30
    const cooling=13.6+clamp((c.temp-9)/22)*4.1-clamp(c.wind*.38)*2.4
    heat=.069+.97*exp(-age/cooling)
  } else if(kettle){
    const phase=n%22
    heat=.14+.52*smooth(3,10,phase)*(1-smooth(12,20,phase))
  } else if(type==='pot'){
    heat=(.66+.23*demand)*(.83+.17*cos(PI*n/6))
  } else {
    heat=(.47+.55*demand)*(.85+.15*cos(PI*n/3.17))
  }
  const dew=.73+clamp((30-c.temp)/22)*.52+clamp((c.humidity-.68)*3.2)*.22
  const rate=(bowl?.135:kettle?.16:type==='pot'?.178:.202)*(.84+.23*heat)
  const rise=(bowl?.205:kettle?.34:type==='pot'?.373:.405+source.radius*.83)*(.65+.38*heat)
  const density=source.weight*dew*heat
  return {rate,rise,density,bowl}
}
