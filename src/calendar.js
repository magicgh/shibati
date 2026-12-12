import {saveClock} from './clockState.js'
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

export function clockText(h,m,lang){
  return lang==='en'?(h%12||12)+':'+pad(m)+(h>=12?' PM':' AM'):pad(h)+':'+pad(m)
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

export function almanac(settings,readDate,display,translate,months,saved) {
  const get=id=>document.getElementById(id)
  const month=get('calMonth'),hour=get('calHour'),minute=get('calMinute')
  const days=get('dates'),scrub=get('scrub'),play=get('play'),speed=get('timeSpeed')
  let dateKey='',monthKey='',seconds=saved?.seconds??0
  let rate=1
  const save=()=>saveClock(readDate(),settings,seconds,rate)
  const rates=speed.querySelectorAll('button')
  function setRate(button){
    rate=Number(button.dataset.speed)
    for(const b of rates)b.setAttribute('aria-pressed',b===button)
  }
  for(const button of rates)button.onclick=()=>{setRate(button);save()}
  setRate([...rates].find(b=>Number(b.dataset.speed)===saved?.rate)??rates[0])
  const check=get('calLocal'),period=get('meridiem')
  const clockHour=h=>settings.lang==='en'?h%12||12:h
  const ticks=get('dayline').querySelectorAll('span')
  period.onclick=()=>{
    const d=readDate()
    manual(d.getMonth(),d.getDate(),(currentMinutes(d)+720)%DAY)
  }
  function switches() {
    check.checked=settings.local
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
      const names=zh?['00','06','12','18','24']:['12 AM','6 AM','12 PM','6 PM','12 AM']
      ticks.forEach((item,k)=>{item.textContent=names[k]})
      period.hidden=zh
      month.textContent=zh?m+1+'月':months[m]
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
    hour.value=pad(clockHour(date.getHours()))
    period.textContent=date.getHours()>=12?'PM':'AM'
    minute.value=pad(date.getMinutes())
    scrub.value=currentMinutes(date)
    scrub.setAttribute('aria-valuetext',clockText(date.getHours(),date.getMinutes(),settings.lang))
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
    save()
  }
  function shift(step){
    const now=readDate()
    manual((12+now.getMonth()+step)%12,now.getDate())
  }
  get('previous').onclick=()=>shift(-1)
  get('next').onclick=()=>shift(1)
  const enterTime=()=>{
    const current=readDate()
    const input=hour.value===''?current.getHours():Math.min(24,+hour.value)
    const h=settings.lang==='en'&&input>0&&input<=12?input%12+(period.textContent==='PM'?12:0):input%24
    const m=minute.value===''?current.getMinutes():Math.min(59,+minute.value)
    manual(current.getMonth(),current.getDate(),h*60+m)
  }
  for(const el of [hour,minute]){
    el.onfocus=()=>el.select()
    el.onclick=()=>el.select()
    el.oninput=()=>{
      el.value=el.value.replace(/[^0-9]/g,'').slice(0,2)
      stop()
      if(el.value.length===2)enterTime()
    }
    el.onblur=()=>{
      const current=readDate()
      if(el.value!==pad(el===hour?clockHour(current.getHours()):current.getMinutes()))enterTime()
    }
    el.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();enterTime();el.blur()}
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault()
        const d=readDate()
        const delta=(e.key==='ArrowUp'?1:-1)*(el===hour?60:1)
        manual(d.getMonth(),d.getDate(),(DAY+currentMinutes(d)+delta)%DAY)
        el.select()
      }
    }
  }
  scrub.oninput=()=>{
    const date=readDate()
    manual(date.getMonth(),date.getDate(),+scrub.value)
  }
  check.onchange=event=>{
    settings.local=event.currentTarget.checked
    settings.playing=false
    seconds=0
    if(settings.local)display(new Date())
    switches()
    save()
  }
  play.onclick=()=>{
    if(settings.local)seconds=new Date().getSeconds()
    settings.local=false
    settings.playing=!settings.playing
    switches()
    save()
  }
  function checkpoint(){
    if(!settings.local&&settings.playing)save()
  }
  window.addEventListener('pagehide',checkpoint)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()})
  let elapsed=0
  function tick(dt=1){
    if(settings.local){
      elapsed+=dt
      if(elapsed>=1){elapsed%=1;display(new Date())}
    } else if(settings.playing){
      seconds+=dt*rate
      if(seconds<60)return
      display(advanceClock(readDate(),seconds/60))
      seconds%=60
      save()
    }
  }
  return {sync,tick,manual,get second(){return settings.local?new Date().getSeconds():seconds}}
}
