import { M, TAU, PI, cos, sin, rng } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'
import { cylinder, turned, pipe } from '../interiorProps.js'

// Wedding-gift enamelware and the squeezed tube use a single small print.
// The faded double joy and the tube name are drawn as paths to keep them
// legible on browsers without a Chinese system font.
const key='home-enamel-print',W=384,H=260
const card={key,label:'囍',bg:0xe5dabe,fg:0x993728,kind:'vector',widthPx:W,heightPx:H,w:.287,h:.287}
const joy='M3 6H40M21 1V14M6 14H37M8 21V31H36V21ZM14 32L18 40M30 33L26 40M1 41H42M7 49V62H37V49Z'
const paste=[
  'M7 10Q16 13 22 22M28 37L8 79M58 4Q46 29 28 42M59 5Q71 29 94 36M48 34L59 43M31 52L82 49L61 76M45 68Q61 77 73 91',
  'M1 10H42M6 29L5 92M6 30L38 29L37 91M16 11V38L10 53M26 10V46H36M7 65H36M7 86L36 85M68 5L50 25L87 21M80 13L92 28M61 33L48 46M77 31L91 42M67 40Q58 59 44 66M60 51H85Q77 79 45 92M56 59Q69 82 96 91',
  'M14 9L81 6L79 42M22 27L77 24M10 45L82 41M21 56L34 70M83 53L65 69M49 47Q48 81 8 93M51 60Q65 82 91 90'
]
function prints(){
  const r=rng(82933)
  let scuffs=''
  for(let i=0;i<59;i++){
    const x=r(45,212)|0,y=r(38,224)|0
    scuffs+='<path d="M'+x+' '+y+'l'+(r(-4,9)|0)+' 2" stroke="#f3e4c7" stroke-width="'+r(.45,1.55).toFixed(2)+'"/>'
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="260" viewBox="0 0 384 260">
    <defs>
      <g id="branch">
        <path fill="none" stroke="#5e7451" stroke-width="2" d="M0 0Q38-39 82-1M15-10Q9-31 26-42M59-13Q57-39 83-48"/>
        <path fill="#4b7763" d="M13-21Q-6-24 0-43Q12-36 13-21M15-16Q23-35 39-30Q29-19 15-16M17-19Q0-44 21-57Q25-48 17-19M54-17Q36-30 44-40Q57-29 54-17M61-23Q85-35 93-28Q70-15 61-23M65-31Q53-54 67-62Q74-45 65-31"/>
        <path fill="#ae4238" d="M19-45Q10-54 28-56Q35-73 45-62Q57-67 59-55Q74-45 59-43Q56-26 43-33Q28-25 29-39Q19-32 19-45M69-45Q60-56 77-56Q84-73 88-55Q103-51 86-43Q85-34 77-43Z"/>
        <path fill="#df8166" d="M18-46L36-43L29-58L43-48L54-59L49-44L63-45Q43-36 37-33L40-41Z"/>
        <path fill="#deb454" d="M32-50L39-46L43-54L45-46L53-49L47-41L38-39Z"/>
      </g>
    </defs>
    <rect width="260" height="260" fill="#e9debd"/>
    <g fill="none" stroke="#ae3e2c">
      <circle cx="130" cy="130" r="117" stroke-width="3"/>
      <circle cx="130" cy="130" r="111" stroke-width="1"/>
      <circle cx="130" cy="130" r="64" stroke-width="1.8"/>
      <path d="${joy}" transform="translate(79 94) scale(1.13)" stroke-width="4.2"/>
      <path d="${joy}" transform="translate(131 94) scale(1.13)" stroke-width="4.2"/>
    </g>
    <use href="#branch" transform="translate(71 76) rotate(-16) scale(.83 .68)"/>
    <use href="#branch" transform="translate(179 58) rotate(57) scale(.83 .68)"/>
    <use href="#branch" transform="translate(202 152) rotate(135) scale(.83 .68)"/>
    <use href="#branch" transform="translate(128 205) rotate(160) scale(.79 .63)"/>
    <use href="#branch" transform="translate(62 166) rotate(255) scale(.84 .67)"/>
    ${scuffs}
    <rect x="262" width="122" height="260" fill="#e2e0d1"/>
    <path fill="#21678c" d="M263 0H384V42Q360 23 328 43Q295 59 263 50ZM263 247Q320 245 384 195V260H263Z"/>
    <path fill="#4ca6a6" d="M263 40Q303 61 349 31L299 55Z M263 234Q327 215 384 177V189Q345 223 263 242Z"/>
    <path fill="#9d322d" d="M276 25L287 6L294 23L313 17L300 35L266 41Z"/>
    ${paste.map((d,i)=>'<path d="'+d+'" transform="translate(294 '+(49+i*53)+') skewX(-7) scale(.67 .55)" stroke="#173e7e" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>').join('')}
    <path d="M277 71V99M277 103V138M276 142V182M281 70V186" stroke="#315872" stroke-width="2"/>
  </svg>`
}
addCard(key,W,H,prints())
function tile(p){
  let i=p.w.labels.indexOf(card)
  if(i<0)i=p.w.labels.push(card)-1
  return [i+.001,.001,.998,.998]
}

const ring=(i,r,h)=>[r*cos(i*TAU/24),h,r*sin(i*TAU/24)]
const cream=0xe1d4b3,red=0x9b352a
function flowers(p,r,h,uv,wet){
  const a=ring(0,r,h),center=[0,h,0]
  for(let i=0;i<24;i+=2){
    const corners=[center,ring(i,r,h),ring(i+1,r,h),i===22?a:ring(i+2,r,h)]
    const crop=uv&&corners.flatMap(([x,,z])=>[uv[0]+uv[2]*(130+z/r*127)/W,uv[1]+uv[3]*(130-x/r*127)/H])
    p.face(...corners,uv?M.sign:M.plain,wet?0x92a598:cream,wet?[.52,.37,.32,.41]:[.95,.77,.81,.83],crop)
  }
}

export function basin(p){
  // Both sides of the roll use the same edge. A couple of chips sit on
  // those exact facets, revealing the darker substrate under the glaze.
  const profile=[[.154,.567],[.187,.593,cream],[.239,.692,cream],[.251,.696,red],
    [.251,.702,red],[.23,.702,red],[.226,.687,cream],[.223,.681,red],
    [.206,.646,cream],[.171,.591,cream],[.146,.585,cream]]
  for(let i=0;i<24;i++){
    for(let j=1;j<profile.length;j++){
      const [a,h]=profile[j-1],[b,k,col]=profile[j]
      const shade=j===1?.73:j===5?1.04:j===10?.83:.95
      p.face(ring(i,a,h),ring(i+1,a,h),ring(i+1,b,k),ring(i,b,k),M.plain,col,shade)
    }
    if(i===2||i===8||i===17||i===21){
      const at=(u,v)=>{
        const a=ring(i,u,.70244),b=ring(i+1,u,.70244)
        return a.map((q,k)=>q+v*(b[k]-q))
      }
      p.face(at(.249,.23),at(.249,.39),at(.239,.524),at(.235,.31),M.metal,0x513b30)
      p.face(at(.248,.417),at(.246,.572),at(.244,.529),at(.242,.435),M.plain,0xcd966f)
    }
  }
  flowers(p,.146,.585,tile(p),false)
}

export function washWater(p,c,open,signs){
  // The basin is filled before breakfast and again to wash up at night.
  // The transfer on the enamel is seen through a darker, shallow film.
  const h=c.hour
  if(!open||!(h<8.5||h>=19&&h<22.5))return
  const t=h<8.5?(h-6)/2.5:(h-19)/3.5
  const y=.636-.027*Math.max(0,t)
  const r=.171+.035*(y-.591)/.055
  flowers(p,.1445,y,cardUV(signs,key),true)
  const tone=i=>.88+.129*cos(i*PI/12-.55)+.055*sin(i*PI/4)
  const at=i=>ring(i,.1445,y)
  for(let i=0;i<24;i++){
    // Continuous shading from the window to the shaded wall. The small
    // highlight stays on the meniscus rather than on the enamel print.
    const a=tone(i),b=tone(i+1)
    p.face(at(i),at(i+1),ring(i+1,r,y),ring(i,r,y),M.glass,0xa49e80,[a,b,.83*b,.83*a])
    if(i===3||i===7||i===11||i>17&&i<22)continue
    const edge=k=>ring(k,r-.0017-.0009*cos(k*PI/3),y+.00025)
    p.face(edge(i),edge(i+1),ring(i+1,r,y),ring(i,r,y),M.glass,
      i<6||i>21?0xeddbb8:0x5c6359,[a,b,b*.69,a*.69])
  }
}

function toothpaste(p){
  // The nozzle lies at the front. Flatten and crease the foil toward the
  // tail and turn it back over itself once, as on a partly used tube.
  const uv=tile(p)
  const rows=[[-.076,.009,.017],[-.068,.016,.018],[-.052,.018,.016],
    [-.027,.019,.013],[.013,.022,.01],[.026,.023,.005],[.047,.023,.003],[.055,.022,.002]]
  const pt=(i,j)=>{
    const [z,w,h]=rows[i],t=j/5*Math.PI
    const x=-w*cos(t),y=h*(.97+.97*sin(t))+.001
    return [x+.0008*i,y+sin(t)*.0014*sin(2*i+j),z+sin(i*4+j)*.00052]
  }
  for(let i=1;i<rows.length;i++){
    for(let j=0;j<5;j++){
      const u=(262+j*24)/W,v=.011+.98*i/(rows.length-1)
      p.face(pt(i-1,j),pt(i-1,j+1),pt(i,j+1),pt(i,j),M.sign,0xffffff,
        [.67+sin(j*PI/5)*.3,.67+sin((j+1)*PI/5)*.3,.71+sin((j+1)*PI/5)*.24,.71+sin(j*PI/5)*.24],
        [uv[0]+u,1-v,uv[0]+u+24/W,1-v,uv[0]+u+24/W,1-v+.98/7,uv[0]+u,1-v+.98/7])
    }
    for(const j of [0,5]){
      const a=pt(i-1,j),b=pt(i,j)
      p.face(a,b,[b[0]*.79,0,b[2]],[a[0]*.79,0,a[2]],M.plain,0xadaba2,.86)
    }
  }
  const cap=0xbcc7be
  p.bar([0,.012,-.069],[0,.012,-.095],.0117,M.plain,cap,10,.0117,true)
  p.bar([0,.012,-.084],[0,.012,-.087],.012,M.plain,0x254263,10)
  p.box(.005,.003,.055,.046,.006,.009,M.metal,0x829089)
}

export function soapAndPaste(q){
  const tray=q.child(-.279,.567,-.166,.081)
  // Raised draining ribs support the worn bar. Only the rounded heel of
  // the soap is flat. The dish's base is level with the tabletop.
  const around=(p,data,col,m=M.plain)=>{
    let last
    for(const [y,rx,rz,k,shade] of data){
      const curved=v=>Math.sign(v)*Math.abs(v)**k
      const row=Array.from({length:16},(_,i)=>{
        const a=i*PI/8
        return [rx*curved(cos(a)),y,rz*curved(sin(a))]
      })
      if(last)for(let i=0;i<16;i++){
        const n=(i+1)%16
        p.face(last[i],last[n],row[n],row[i],m,col,shade??1)
      }
      last=row
    }
    const centre=[0,last[0][1],0]
    for(let i=0;i<16;i+=2)p.face(centre,last[i],last[i+1],last[(i+2)%16],m,col,.91)
  }
  around(tray,[[0,.05,.036,.47],[.016,.065,.046,.43,.8],[.02,.064,.045,.43],
    [.019,.059,.04,.49,1.14],[.008,.049,.032,.43,.73]],0x76958e)
  for(let i=-2;i<=2;i++)tray.box(.017*i,.010,0,.004,.004,.051,M.plain,0xa7b1a0)
  const bar=tray.child(-.001,.012,.001,-.052)
  around(bar,[[0,.035,.023,.72],[.004,.043,.027,.67,.85],[.015,.046,.029,.63],
    [.021,.042,.026,.68,1.14],[.026,.031,.019,.76]],0xd2b271)
  for(let i=0;i<4;i++){
    const x=-.014+.009*i
    bar.face([x,.0262,-.009],[x+.004,.0262,-.008],[x+.008,.0263,.006],[x+.006,.0263,.008],M.plain,0xc7a461,.85)
  }
  toothpaste(q.child(.304,.567,-.021,.073))
}

export function brushCup(q){
  const p=q.child(.263,.567,.161,-.14)
  const green=0x385b51,enamel=0xdacdaf
  // The green roll turns into the empty, stained inside of the cup.
  turned(p,0,0,0,[[0,.037,.67],[.004,.041],[.013,.042],[.092,.045]],enamel,M.plain,12)
  turned(p,0,0,0,[[.091,.045],[.094,.047],[.097,.046],[.098,.043],[.096,.041]],green,M.plain,12)
  turned(p,0,0,0,[[.008,.035,.4],[.03,.038,.58],[.096,.041,.87]],enamel,M.plain,12)
  cylinder(p,0,.006,0,.035,.002,0x908973,M.plain,12)
  pipe(p,[[.043,.081,0],[.068,.081,0],[.076,.072,0],[.075,.032,0],[.065,.023,0],[.041,.023,0]],.005,enamel,M.plain)
  // Rest each handle on the floor of the cup and let the neck lean
  // against the rolled rim. One brush is shorter and more worn.
  for(const s of [-1,1]){
    const t=p.child(0,0,0,s>0?-.42:.32)
    const pos=y=>[s*(.011+(y-.009)*.275),y,s*.007]
    const h=s>0?.18:.195,c=s>0?0x386e6e:0xb75338
    t.bar(pos(.009),pos(.107),.0062,M.plain,c,6,.0056,true)
    t.bar(pos(.106),pos(h-.027),.0056,M.plain,c,6,.0035)
    t.bar(pos(h-.028),pos(h),.0044,M.plain,0xc7c4a5,6,.0053,true)
    for(let i=0;i<6;i++){
      const [x,y,z]=pos(h-.024+i*.0043)
      const k=s>0||i===3?.014:.012
      t.bar([x,y,z+.003],[x+.00065*i,y+.0007,z+k],.00225,M.plain,
        i===1||i===4?0x699c93:0xdad2ab,5,.0025,1)
    }
  }
}

// One lidless red measuring dipper, kept in the bucket. The waterline is
// at .270 and the underside of the handle rests on the rolled lip at .329.
export function dipper(q){
  const p=q.child(.018,0,.078)
  turned(p,0,0,0,[[.201,.052,.62],[.211,.066],[.292,.075],[.296,.077],[.301,.076],
    [.301,.071],[.294,.071],[.275,.067,.79]],0x903e2b,M.plain,12)
  cylinder(p,0,.273,0,.067,.002,0x773523,M.plain,12,.067,1)
  const e=[.232,.398,.018]
  p.bar([.069,.296,.006],e,.0128,M.plain,0x8a3225,7,.0096,true)
  p.bar([.206,.382,.016],e,.011,M.plain,0xbc5b3b,7,.013,true)
}
