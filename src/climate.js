import { clamp, floor, min, mix, abs, rng, smooth, sin, PI, max, exp, cos } from "./math.js"

// A non-leap calendar. Shapingba station normals (1991–2020) proxy monthly
// patterns. Annual precipitation is scaled to Yuzhong's 1088.8 mm mean.
const monthLength=[31,28,31,30,31,30,31,31,30,31,30,31]
const climate={
  mean:[8.1,10.4,14.5,19.2,22.6,25.4,28.9,28.9,24.4,18.9,14.5,9.5],
  high:[10.4,13.6,18.6,23.9,27.4,29.8,33.7,33.9,28.5,22,17.3,11.7],
  wetDays:[10,8.9,11.5,13.6,16,16,11.3,11.5,12.6,15.8,11.3,10.6],
  rain:[20.7,22.4,55.6,103.4,142.5,212.1,174.2,125.7,124.7,95.3,50.4,24.7],
  humidity:[82,78,75,75,76,79,73,70,77,84,83,84],
  sunshine:[5,10,19,27,26,24,40,43,28,13,11,6]
}
const yearDay=(m,d)=>monthLength.slice(0,m).reduce((s,k)=>s+k,d-1)
function calendar(month,day,minutes){
  const m=clamp(floor(month),0,11),d=clamp(floor(day),1,monthLength[m])
  // Keep manual wall times intact even in a browser with daylight-saving changes.
  const t=clamp(floor(minutes),0,1439)
  return {getMonth:()=>m,getDate:()=>d,getHours:()=>floor(t/60),getMinutes:()=>t%60,getSeconds:()=>0}
}
function weather(date){
  const month=date.getMonth(),day=min(date.getDate(),monthLength[month])
  const index=yearDay(month,day),hour=date.getHours()+date.getMinutes()/60
  const n=monthLength[month],C=climate
  const previous=(month+11)%12,next=(month+1)%12
  const average=values=>{
    const t=(day-.5)/n-.5
    return mix(values[month],values[t<0?previous:next],abs(t))
  }
  const seed=rng(967371+month*76983)
  let events=Array.from({length:n},(_,i)=>({i,key:seed()})).sort((a,b)=>a.key-b.key).map(q=>q.i)
  const r=rng(770411+index*82617),wetDay=events.indexOf(day-1)<Math.round(C.wetDays[month])
  const volume=wetDay?C.rain[month]*(1088.8/1151.7)/C.wetDays[month]*r(.39,1.61):0
  const start=r()<.43?r(0,6):r(6,23),duration=clamp(volume*.51+r(2.8,8.4),3.1,18)
  const since=(hour-start+24)%24
  const rain=wetDay&&since<duration?(.16+.77*smooth(.6,14,volume))*(.39+.61*sin(PI*since/duration)):0
  const humidity=average(C.humidity)*.01
  let cloud=clamp(1-.014*average(C.sunshine)+r(-.32,.18))
  if(wetDay)cloud=max(cloud,.75+rain*.21)
  const wetness=clamp(.14+humidity*.26+rain+(wetDay?.58*exp(-max(0,since-duration)/3.1):0)-.26*(1-cloud))
  const nightFog=1-smooth(5,11,hour)+smooth(20,24,hour)
  const mist=.66+.31*humidity+.38*cloud+.41*rain+.21*nightFog+.25*smooth(.76,.85,humidity)
  const temp=average(C.mean)+r(-2.17,2.36)+cos((hour-15)*PI/12)*(average(C.high)-average(C.mean))*(1-.22*cloud)-rain*3
  const warm=temp>23,cold=temp<13
  const season=month===11||month<2?0:month<5?1:month<8?2:3
  const period=hour<5||hour>=22?'late':hour<10?'morning':hour<14?'lunch':hour<17?'afternoon':'evening'
  const wind=(.38+r(.03,.77)+rain*.74)*(cold?.78:1)
  return {month,day,index,hour,period,temp,humidity,cloud,rain,wetDay,volume,wetness,mist,warm,cold,season,wind}
}

export { monthLength, climate, yearDay, calendar, weather }
