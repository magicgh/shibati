import {pocketDevice} from './device.js'
import {readClock} from './clockState.js'
import { almanac, clockText } from './calendar.js'
import {monthLength,calendar} from './climate.js'

const zh={
  apiSettings:'API 设置',reset:'恢复原场景',map:'十八梯街巷图',north:'北',
  calendar:'日期与时间',previous:'上个月',next:'下个月',play:'播放',pause:'暂停',timeSpeed:'时间流速',
  tracing:'光线追踪',fps:'帧率上限',sound:'环境音效',sensitivity:'转向灵敏度',bob:'步行起伏',
  credit:'使用 GPT-6.3 Astra 制作',repository:'GitHub 仓库',
  title:'十八梯',aboutTitle:'十八梯',info:'简介',settings:'设置',language:'语言',close:'关闭',move:'移动',
  disclosure:'实时场景编辑由第三方 API 提供，相关费用及生成内容与本站无关。',
  description:'从较场口顺着青石梯坎往下走，穿过改建前的老十八梯，去往下半城。',
  local:'跟随本地时间',date:'日期',time:'时间',hours:'时',minutes:'分',month:'月',day:'日',
  resolution:'分辨率',auto:'自动',unsupported:'不可用',people:'行人',retry:'重试',
}
const en={
  apiSettings:'API settings',reset:'Reset scene',map:'Shibati map',north:'N',
  calendar:'Date & time',previous:'Previous month',next:'Next month',play:'Play',pause:'Pause',timeSpeed:'Time speed',
  tracing:'Ray tracing',fps:'Frame limit',sound:'Ambient sound',sensitivity:'Look sensitivity',bob:'Walking motion',
  credit:'Built using GPT-6.3 Astra',repository:'GitHub',
  title:'Shibati',aboutTitle:'Shibati',info:'About',settings:'Settings',language:'Language',close:'Close',move:'Move',
  disclosure:'A third-party API provides real-time scene editing. This site is not responsible for its charges or generated content.',
  description:'Follow the stone steps of old Shibati from Jiaochangkou to the lower city before redevelopment.',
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
  const saved=read('lang')
  const quality=read('quality')
  const lang=saved==='en'||saved==='zh'?saved:navigator.language.startsWith('zh')?'zh':'en'
  // Name the tab in one language while the district is still being built.
  document.title=(lang==='en'?en:zh).title
  document.documentElement.lang=lang==='en'?'en':'zh-CN'
  return {
    lang,
    quality:['720p','1080p','2k','4k'].includes(quality)?quality:
      quality==='hd'||pocketDevice()||matchMedia('(pointer: coarse)').matches?'720p':'1080p',
    gpu:!!navigator.gpu&&(read('gpu')==='true'||!pocketDevice()&&read('gpu')!=='false'),
    tracing:read('tracing')!=='false',
    fps:read('fps')==='60'?60:30,
    playing:false,
    sensitivity:Math.max(.4,Math.min(1.8,Number(read('sensitivity'))||1)),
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
  show('info','about')
  const saved=readClock()
  if(saved){settings.local=false;settings.playing=saved.playing}
  let date=saved?calendar(saved.m,saved.d,saved.minutes):new Date(),last=''
  const word=key=>(settings.lang==='zh'?zh:en)[key]
  const picker=almanac(settings,()=>date,display,word,months,saved)
  function display(value,force=false){
    const m=value.getMonth(),d=Math.min(value.getDate(),monthLength[m])
    const h=value.getHours(),i=value.getMinutes()
    const key=[m,d,h,i].join('-')
    if(last===key&&!force)return
    last=key
    date=calendar(m,d,h*60+i)
    const chinese=settings.lang==='zh'
    get('date').textContent=chinese?m+1+'月'+d+'日':months[m]+' '+d
    get('hour').textContent=clockText(h,i,settings.lang)
    get('hour').dateTime=pad(h)+':'+pad(i)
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
    display(date,true)
  }
  for(const btn of document.querySelectorAll('[data-lang]'))btn.onclick=()=>{
    settings.lang=btn.dataset.lang
    write('lang',settings.lang)
    translate()
  }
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
  const tracing=get('tracing')
  tracing.checked=settings.tracing
  tracing.onchange=()=>write('tracing',settings.tracing=tracing.checked)
  people.checked=settings.people
  people.onchange=()=>{
    write('people',settings.people=people.checked)
    callback.people()
  }
  const audio=callback.audio
  const sound=get('sound')
  sound.checked=false
  sound.disabled=!audio.supported
  get('noAudio').hidden=audio.supported
  sound.onchange=async()=>{
    sound.disabled=true
    sound.checked=await audio.enable(sound.checked)
    sound.disabled=false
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
    get second(){return picker.second},
    unsupported(){gpu.checked=settings.gpu=false;supported(false)}
  }
}
