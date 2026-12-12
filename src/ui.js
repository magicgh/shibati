import { almanac } from './calendar.js'
import {monthLength,calendar} from './climate.js'

const zh={
  map:'十八梯街巷图',north:'北',
  calendar:'日期与时间',previous:'上个月',next:'下个月',play:'播放时间',pause:'暂停时间',timeSpeed:'时间流速',
  fps:'帧率上限',sound:'环境音效',volume:'音量',sensitivity:'转向灵敏度',bob:'步行起伏',
  credit:'使用 GPT-6.3 Astra 制作',repository:'GitHub 仓库',
  title:'重庆 · 十八梯',info:'简介',settings:'设置',language:'语言',close:'关闭',move:'移动',
  description:'从较场口顺着青石梯坎往下走，穿过改建前的老十八梯，去往下半城。',
  local:'跟随本地时间',date:'日期',time:'时间',hours:'时',minutes:'分',month:'月',day:'日',
  resolution:'分辨率',auto:'自动',unsupported:'不可用',people:'行人',retry:'重试',
}
const en={
  map:'Shibati map',north:'N',
  calendar:'Date & time',previous:'Previous month',next:'Next month',play:'Play time',pause:'Pause time',timeSpeed:'Time speed',
  fps:'Frame limit',sound:'Ambient sound',volume:'Volume',sensitivity:'Look sensitivity',bob:'Walking motion',
  credit:'Built using GPT-6.3 Astra',repository:'GitHub repository',
  title:'Shibati, Chongqing',info:'About',settings:'Settings',language:'Language',close:'Close',move:'Move',
  description:'Follow the stone steps from Jiaochangkou to the lower city through Shibati as it was before redevelopment.',
  local:'Use local time',date:'Date',time:'Time',hours:'Hour',minutes:'Minute',month:'Month',day:'Day',
  resolution:'Resolution',auto:'Auto',unsupported:'Unavailable',people:'Pedestrians',retry:'Retry',
}
const pad=n=>String(n).padStart(2,'0')
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const get=id=>document.getElementById(id)
const read=key=>{
  try{return localStorage.getItem('shibati.'+key)}catch{return null}
}
const write=(key,val)=>{
  try{localStorage.setItem('shibati.'+key,val)}catch{/* Private browsing may deny storage. */}
}
export function preferences(){
  const lang=read('lang')
  const quality=read('quality')
  return {
    lang:lang==='en'||lang==='zh'?lang:navigator.language.startsWith('zh')?'zh':'en',
    quality:['hd','4k'].includes(quality)?quality:'auto',
    gpu:read('gpu')!=='false'&&!!navigator.gpu,
    autoQuality:!['hd','4k','auto'].includes(quality),
    fps:read('fps')==='60'?60:30,
    playing:false,
    sensitivity:Math.max(.4,Math.min(1.8,Number(read('sensitivity'))||1)),
    volume:Math.max(0,Math.min(1,Number(read('volume')??.55))),
    bob:read('bob')===null?!matchMedia('(prefers-reduced-motion: reduce)').matches:read('bob')==='true',
    people:read('people')!=='false',
    local:true
  }
}

export function progress(fraction){
  get('progress').style.strokeDashoffset=1-fraction
  if(fraction===1){
    get('loading').setAttribute('aria-busy','false')
    get('hud').hidden=false
  }
}

export function menu(settings,callback){
  const local=get('local'),month=get('month'),day=get('day'),hours=get('hours'),minutes=get('minutes')
  const select=(el,n,start=0,format=pad)=>{
    el.replaceChildren(...Array.from({length:n},(_,i)=>new Option(format(i+start),i+start)))
  }
  const show=(id,name)=>{
    const btn=get(id),dialog=get(name)
    btn.onclick=()=>dialog.showModal()
    dialog.querySelector('.close').onclick=()=>dialog.close()
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect()
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
    }
  }
  show('clock','calendar')
  show('settings','preferences')
  get('openCalendar').onclick=()=>{
    get('preferences').close()
    get('calendar').showModal()
  }
  show('info','about')
  let date=new Date(),last=''
  const word=key=>(settings.lang==='zh'?zh:en)[key]
  const picker=almanac(settings,()=>date,display,local,word,months)
  function display(value,force=false){
    const m=value.getMonth(),d=Math.min(value.getDate(),monthLength[m])
    const h=value.getHours(),i=value.getMinutes()
    const key=[m,d,h,i].join('-')
    if(last===key&&!force)return
    last=key
    date=calendar(m,d,h*60+i)
    const chinese=settings.lang==='zh'
    get('date').textContent=chinese?m+1+'月'+d+'日':months[m]+' '+d
    get('hour').textContent=pad(h)+':'+pad(i)
    get('hour').dateTime=pad(h)+':'+pad(i)
    month.value=m
    if(day.options.length!==monthLength[m]||force){
      select(day,monthLength[m],1,v=>chinese?v+'日':pad(v))
    }
    day.value=d;hours.value=h;minutes.value=i
    picker.sync(date)
    if(!force)callback.date(date)
  }
  function translate(){
    const strings=settings.lang==='en'?en:zh
    document.documentElement.lang=settings.lang==='en'?'en':'zh-CN'
    document.title=strings.title
    for(const node of document.querySelectorAll('[data-text]'))node.textContent=strings[node.dataset.text]
    for(const node of document.querySelectorAll('[data-label]'))node.setAttribute('aria-label',strings[node.dataset.label])
    for(const btn of document.querySelectorAll('[data-lang]'))btn.setAttribute('aria-pressed',btn.dataset.lang===settings.lang)
    select(month,12,0,i=>settings.lang==='zh'?i+1+'月':months[i])
    display(date,true)
  }
  for(const el of [month,day,hours,minutes])el.onchange=()=>{
    picker.manual(+month.value,+day.value,+hours.value*60+ +minutes.value)
  }
  for(const btn of document.querySelectorAll('[data-lang]'))btn.onclick=()=>{
    settings.lang=btn.dataset.lang
    write('lang',settings.lang)
    translate()
  }
  select(hours,24)
  select(minutes,60)
  translate()
  const quality=get('quality'),gpu=get('gpu'),people=get('people')
  quality.value=settings.quality
  quality.onchange=()=>{
    write('quality',settings.quality=quality.value)
    callback.resize()
  }
  function supported(value){
    get('unavailable').hidden=value
    gpu.disabled=!value
  }
  gpu.checked=settings.gpu
  if(!navigator.gpu)supported(false)
  else if(!settings.gpu)navigator.gpu.requestAdapter().then(adapter=>supported(!!adapter)).catch(()=>supported(false))
  gpu.onchange=async()=>{
    const enabled=gpu.checked
    gpu.disabled=true
    const current=await callback.backend(enabled)
    gpu.checked=settings.gpu=current==='webgpu'
    write('gpu',settings.gpu)
    supported(!enabled||settings.gpu)
  }
  people.checked=settings.people
  people.onchange=()=>{
    write('people',settings.people=people.checked)
    callback.people()
  }
  const audio=callback.audio
  const sound=get('sound'),volume=get('volume'),row=get('gainRow')
  sound.checked=false
  sound.disabled=!audio.supported
  get('noAudio').hidden=audio.supported
  volume.value=Math.round(settings.volume*100)
  audio.setVolume(settings.volume)
  sound.onchange=async()=>{
    sound.disabled=true
    sound.checked=await audio.enable(sound.checked)
    row.hidden=!sound.checked
    sound.disabled=false
  }
  volume.oninput=()=>{
    write('volume',settings.volume=Number(volume.value)/100)
    audio.setVolume(settings.volume)
  }
  const sensitivity=get('sensitivity'),bob=get('bob'),fps=get('fps')
  sensitivity.value=settings.sensitivity*100
  sensitivity.oninput=()=>write('sensitivity',settings.sensitivity=Number(sensitivity.value)/100)
  bob.checked=settings.bob
  bob.onchange=()=>write('bob',settings.bob=bob.checked)
  fps.value=settings.fps
  fps.onchange=()=>write('fps',settings.fps=Number(fps.value))
  return {
    tick:picker.tick,
    manual:picker.manual,
    get date(){return date},
    unsupported(){gpu.checked=settings.gpu=false;supported(false)}
  }
}
