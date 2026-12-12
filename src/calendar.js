import { calendar, monthLength, yearDay } from './climate.js'
import { skyTime } from './solar.js'

const DAY=1440
const currentMinutes=d=>d.getHours()*60+d.getMinutes()
const pad=n=>String(n).padStart(2,'0')

// The clock wraps directly from 31 December to 1 January. It does not inherit
// DST gaps or a leap day from the viewing device.
export function advanceClock(date,minutes){
  const base=yearDay(date.getMonth(),date.getDate())*DAY+currentMinutes(date)
  const year=365*DAY
  const offset=((base+Math.floor(minutes))%year+year)%year
  let d=Math.floor(offset/DAY),m=0
  while(d>=monthLength[m])d-=monthLength[m++]
  return calendar(m,d+1,offset%DAY)
}

function twilight(m,d) {
  const samples=[]
  for(let i=0;i<=32;i++){
    const sky=skyTime(calendar(m,d,i*45))
    const h=sky.horizon.map(v=>Math.round(Math.sqrt(v/(v+.7))*255))
    samples.push('rgb('+h.join(' ')+')')
  }
  return 'linear-gradient(90deg,'+samples.join(',')+')'
}

export function almanac(settings,readDate,display,local,translate,months) {
  const get=id=>document.getElementById(id)
  const month=get('calMonth'),hour=get('calHour'),minute=get('calMinute')
  const days=get('dates'),scrub=get('scrub'),play=get('play'),speed=get('timeSpeed')
  let dateKey='',monthKey='',seconds=0
  const options=(el,n,format)=>el.replaceChildren(...Array.from({length:n},(_,i)=>new Option(format(i),i)))
  options(hour,24,pad)
  options(minute,60,pad)
  const check=get('calLocal')
  function switches() {
    check.checked=local.checked=settings.local
    play.setAttribute('aria-pressed',settings.playing)
    get('playText').textContent=translate(settings.playing?'pause':'play')
    get('playIcon').setAttribute('d',settings.playing?'M6 4h4v16H6zM15 4h4v16h-4z':'M6 4 20 12 6 20Z')
  }
  function sync(date){
    const m=date.getMonth(),d=date.getDate()
    const mon=m+settings.lang
    if(mon!==monthKey){
      monthKey=mon
      const zh=settings.lang==='zh'
      options(month,12,k=>zh?k+1+'月':months[k])
      month.value=m
      const count=monthLength[m]
      const buttons=Array.from({length:count},(_,i)=>{
        const btn=document.createElement('button')
        btn.type='button'
        btn.textContent=String(i+1)
        btn.setAttribute('aria-label',zh?(m+1)+'月'+(i+1)+'日':months[m]+' '+(i+1))
        btn.onclick=()=>manual(m,i+1)
        return btn
      })
      days.replaceChildren(...buttons)
    }
    if(dateKey!==mon+d){
      dateKey=mon+d
      for(let i=0;i<days.children.length;i++)days.children[i].setAttribute('aria-pressed',i===d-1)
      scrub.style.background=twilight(m,d)
    }
    hour.value=date.getHours()
    minute.value=date.getMinutes()
    scrub.value=currentMinutes(date)
    scrub.setAttribute('aria-valuetext',pad(date.getHours())+':'+pad(date.getMinutes()))
    switches()
  }
  function stop(){
    settings.playing=settings.local=false
    seconds=0
    switches()
  }
  function manual(m,d,mins=currentMinutes(readDate())){
    stop()
    display(calendar(m,d,mins))
    sync(readDate())
  }
  function shift(step){
    const now=readDate()
    manual((12+now.getMonth()+step)%12,now.getDate())
  }
  month.onchange=()=>manual(+month.value,readDate().getDate())
  get('previous').onclick=()=>shift(-1)
  get('next').onclick=()=>shift(1)
  hour.onchange=minute.onchange=()=>manual(+month.value,readDate().getDate(),+hour.value*60+ +minute.value)
  scrub.oninput=()=>manual(+month.value,readDate().getDate(),+scrub.value)
  local.onchange=check.onchange=event=>{
    settings.local=event.currentTarget.checked
    settings.playing=false
    seconds=0
    if(settings.local)display(new Date())
    switches()
  }
  play.onclick=()=>{
    settings.local=false
    settings.playing=!settings.playing
    switches()
  }
  let elapsed=0
  function tick(dt=1){
    if(settings.local){
      elapsed+=dt
      if(elapsed>=1){elapsed%=1;display(new Date())}
    } else if(settings.playing){
      seconds+=dt*Number(speed.value)
      if(seconds<60)return
      display(advanceClock(readDate(),seconds/60))
      seconds%=60
    }
  }
  return {sync,tick,manual}
}
