import { retention } from './runoff.js'
import { atmosphere } from './breeze.js'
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
  const {wetDay,volume}=events[index]
  const r=rng(770411+index*82617)
  // Keep per-day cloud and temperature variations independent of timing.
  if(wetDay)r()
  r();r();r()
  const interval=precipitation(index,hour)
  const {rain,dryHours}=interval
  const humidity=average(C.humidity)*.01
  // An overcast day lets through almost no sun, and the other days in the
  // basin average about half the possible hours. Each month's sunshine
  // fraction sets its share of overcast days, some two hundred a year.
  const overcast=clamp(1-.02*average(C.sunshine)),u=r()
  let cloud=u>1-overcast?.87+.13*(u+overcast-1)/overcast:.18+.56*u/(1-overcast)
  // Broken clouds move in bands over the basin. The phases continue
  // through midnight and wrap across the same 365-day calendar.
  const dayTime=(index+hour/24)/365
  cloud=clamp(cloud+.071*sin(2*PI*dayTime*618)+.037*cos(2*PI*dayTime*1079))
  if(wetDay||rain>0)cloud=max(cloud,.75+rain*.21)
  const wetness=clamp(.108+humidity*.24+rain+.69*exp(-dryHours/3.1)-.275*(1-cloud))
  const temp=average(C.mean)+r(-2.17,2.36)+cos((hour-15)*PI/12)*(average(C.high)-average(C.mean))*(1-.22*cloud)-rain*3
  const warm=temp>23,cold=temp<13
  const season=month===11||month<2?0:month<5?1:month<8?2:3
  const period=hour<5||hour>=22?'late':hour<10?'morning':hour<14?'lunch':hour<17?'afternoon':'evening'
  const air=atmosphere({index,hour,season,rain,humidity,cloud,dryHours,volume})
  const pools=retention(interval.showers,temp,humidity,cloud,air.speed,hour)
  return {month,day,index,hour,period,pools,temp,humidity,cloud,rain,wetDay,volume,wetness,dryHours,warm,cold,season,...air}
}

// Draw a single continuous rain calendar. A shower that begins late in the
// evening may continue past midnight, even at the year-end seam.
const events=monthLength.flatMap((n,month)=>{
  const seed=rng(967371+month*76983)
  const order=Array.from({length:n},(_,i)=>({i,key:seed()})).sort((a,b)=>a.key-b.key).map(q=>q.i)
  return Array.from({length:n},(_,i)=>{
    const index=yearDay(month,i+1)
    const r=rng(770411+index*82617)
    const wetDay=order.indexOf(i)<Math.round(climate.wetDays[month])
    const volume=wetDay?climate.rain[month]*(1088.8/1151.7)/climate.wetDays[month]*r(.39,1.61):0
    const start=r()<.43?r(0,6):r(6,23)
    const duration=clamp(volume*.51+r(2.8,8.4),3.1,18)
    return {wetDay,volume,start,duration}
  })
})
export function precipitation(index,hour){
  let rain=0,dryHours=132
  const showers=[]
  for(let i=0;i<7;i++){
    const {wetDay,volume,start,duration}=events[(index-i+365)%365]
    if(!wetDay)continue
    const since=hour+i*24-start
    if(since<0)continue
    showers.push({volume,duration,since})
    if(since<duration){
      rain=max(rain,(.16+.77*smooth(.6,14,volume))*(.39+.61*sin(PI*since/duration))
        *smooth(0,.29,since)*smooth(0,.44,duration-since))
    }
    dryHours=min(dryHours,max(0,since-duration))
  }
  return {rain,dryHours,showers}
}
export { monthLength, climate, yearDay, calendar, weather }
