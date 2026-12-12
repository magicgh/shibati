import {monthLength} from './climate.js'

const key='shibati.clock'
const rates=[1,2,5,10]

// A manual date belongs to the viewer, never to a model response. Store
// month, day and time directly, with no year, timezone conversion or catch-up.
export function readClock(){
  try{
    const value=JSON.parse(localStorage.getItem(key))
    if(!value)return null
    const {m,d,minutes,seconds,rate,playing}=value
    if(![m,d,minutes].every(Number.isInteger)||m<0||m>=12||d<1||d>monthLength[m]||
      minutes<0||minutes>=1440||!Number.isFinite(seconds)||seconds<0||seconds>=60||
      !rates.includes(rate)||typeof playing!=='boolean')return null
    return {m,d,minutes,seconds,rate,playing}
  }catch{return null}
}

export function saveClock(date,settings,seconds,rate){
  try{
    if(settings.local){
      localStorage.removeItem(key)
      return
    }
    localStorage.setItem(key,JSON.stringify({
      m:date.getMonth(),d:date.getDate(),minutes:date.getHours()*60+date.getMinutes(),
      seconds,rate,playing:settings.playing
    }))
  }catch{/* The clock remains usable when storage is disabled. */}
}
