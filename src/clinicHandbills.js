import { jot } from './handwriting.js'
import { rng, cos, sin, min, max, abs, M } from './math.js'

// Three chunky, slightly flared display sorts from one set of type. Their
// counters remain open at street-view scale, including without a CJK font.
const month='M8 5H42V86Q42 96 32 96H22L18 84H27Q30 84 30 81V68H19Q18 84 10 98L1 90Q8 75 8 48Z M20 16V31H30V16Z M20 42L19.8 56H30V42Z'
const sorts=[
  month+'M48 11L94 10V23H78L77 78H98V91H44V79L63 78V23L48 24Z',
  month+'M48 6H92V16L69 36L97 35L95 69Q94 95 83 96L72 97L69 85L77 85Q84 85 84 69L85 47H80Q76 82 56 98L47 91Q65 76 70 47H65Q61 68 48 80L42 71Q51 64 55 47H45V37L69 17H48Z',
  'M4 10Q24 8 41 2L47 13L32 17V30L47 29V41H33L32 43Q41 49 50 60L42 70L32 57V97H20L21 63Q16 74 8 83L1 71Q13 59 19 41H3V30H20V19L7 21Z M56 8Q66 14 73 21L65 30L48 17Z M53 33L71 46L63 56L45 42Z M46 66L76 60V3H89V57L98 55L99 68L89 70V97H76V73L48 79Z'
]

function masthead(c,x,y,w,h,ink,shade,vertical=false){
  for(let i=0;i<sorts.length;i++){
    c.save()
    c.translate(x+(vertical?0:w*i/3),y+(vertical?h*i/3:0))
    c.scale(w/(vertical?100:306),h/(vertical?311:100))
    c.transform(1,[.003,-.015,.007][i],-.015,1,1,1)
    const sort=new Path2D(sorts[i])
    // The second plate slipped a fraction of a millimetre to one side.
    c.translate(vertical?-1.8:2.5,2.1)
    c.fillStyle=shade;c.fill(sort,'evenodd')
    c.translate(vertical?1.8:-2.5,-2.1)
    c.fillStyle=ink;c.fill(sort,'evenodd')
    c.restore()
  }
}

// A printer's manicule cut from a little line drawing. Cuff, fingernail,
// folded knuckles and hatching share the same ink as the timetable.
function pointer(c,path,x,y,scale,ink,stock){
  c.save()
  c.translate(x,y);c.scale(scale,scale);c.rotate(-.071)
  c.lineJoin='round';c.lineCap='round'
  const fist='M3 8L19 10L20 13L33 10Q41 7 47 9L79 11Q93 12 94 15Q94 19 84 19L61 19L57 21Q63 25 58 30Q59 35 54 38Q51 45 44 43L33 41L21 37L17 39L2 37Z'
  path(c,fist,stock);path(c,fist,ink,2.3)
  path(c,'M4 9L13 11L11 37L2 36ZM18 13L16 39H11L14 10Z',ink)
  path(c,'M19 12L18 38M33 24L40 22Q49 26 56 21M56 21Q42 16 37 18L27 16M58 29Q47 35 39 26L41 23M56 36Q44 40 36 34Q34 31 40 28M49 43Q35 39 34 36L36 34M27 29Q29 20 35 20M69 12L68 15M83 12Q78 16 91 16',ink,1.55)
  for(let i=0;i<8;i++){
    const d=i*1.64
    path(c,'M'+(20+d)+' '+(24+d*.7)+'l-2.3 6.5',ink,.91)
  }
  c.restore()
}

// Dilute ink dragged by the duplicator, with little fibres that still show
// through the large, dark letters. The paper tide and fold are shared with
// the rest of the handbills.
function misfeed(c,r,stock,blue){
  c.save()
  for(let i=0;i<16;i++){
    const x=r(11,248),y=r(3,298)
    c.strokeStyle=i%6?stock:blue
    c.globalAlpha=r(.045,.134);c.lineWidth=r(.36,1.7)
    c.beginPath();c.moveTo(x,y);c.lineTo(x+r(-.6,.6),y+r(26,153));c.stroke()
  }
  for(let i=0;i<13;i++){
    const x=r(12,251),y=r(14,332)
    c.fillStyle=stock;c.globalAlpha=r(.15,.68)
    for(let k=0;k<19;k++){
      const t=r(-1,1)
      c.fillRect(x+r(-1,1)*10,y+t*3,r(.36,2.29),r(.3,.91))
    }
  }
  const fade=c.createLinearGradient(29,4,158,327)
  fade.addColorStop(0,'#f8e7c20b');fade.addColorStop(.66,'#ffefcb19')
  fade.addColorStop(.85,'#e8d4a62d');fade.addColorStop(1,'#b59d6a25')
  c.globalAlpha=1;c.fillStyle=fade;c.fillRect(0,0,256,344)
  c.restore()
}

export function clinicArt({path,type,rect}){
  return [
    ['肛肠科',0xe6dec6,0xa53228,(c,r)=>{
      const blue='#214573',red='#a4352d',paper='#e6dec6'
      rect(c,0,0,256,344,paper)
      c.strokeStyle=blue;c.lineWidth=1.7;c.strokeRect(9,9,238,322)
      c.lineWidth=.74;c.strokeRect(12,12,232,315)
      rect(c,17,17,222,29,blue)
      type(c,'专 科 门 诊',57,19,142,24,paper,900,true)
      for(const x of [24,206])for(const y of [28,32,36])rect(c,x,y,26,1.1,paper)
      masthead(c,17,56,221,93,red,'#355b827e')
      rect(c,18,159,221,1.2,red);rect(c,18,163,221,3.8,red)
      type(c,'接 诊 时 间',62,174,132,19,blue,800,true)
      rect(c,23,200,208,1.35,blue);rect(c,23,232,208,1,blue)
      rect(c,23,264,208,1.4,blue);rect(c,79,200,1.2,64,blue)
      for(const [period,times,y] of [['上午','8:00—12:00',205],['下午','2:00— 5:30',237]]){
        type(c,period,27,y,45,21,blue,700)
        type(c,times,91,y-1,129,22,blue,800,true)
      }
      pointer(c,path,21,280,.95,red,paper)
      jot(c,'请上二楼',117,280,112,35,'#243753','pen',9714,.009,'pen')
      path(c,'M119 316 Q162 312 227 314','#2f4659a8',1.36)
      misfeed(c,r,paper,blue)
    },'横排'],
    ['肛肠科',0xd7c8a7,0x234769,(c,r)=>{
      const blue='#1e435a',red='#9c4235',paper='#d7c8a7'
      rect(c,0,0,256,344,paper)
      rect(c,10,10,235,4,red);rect(c,10,18,235,1.25,red)
      rect(c,10,320,235,1.25,red);rect(c,10,325,235,4,red)
      masthead(c,17,26,96,281,blue,'#a3332687',true)
      rect(c,118,25,.9,282,blue);rect(c,121,25,1.65,282,blue)
      c.save()
      c.translate(128,35);c.rotate(-.043)
      c.lineWidth=2.5;c.strokeStyle=red;c.strokeRect(2,1,105,50)
      c.lineWidth=1;c.strokeRect(5,4,99,44)
      type(c,'门诊',9,6,90,38,red,900)
      c.restore()
      type(c,'每周二、四',131,101,103,20,blue,750)
      type(c,'上午应诊',131,133,103,22,blue,800)
      rect(c,132,163,102,1,red)
      type(c,'八点至十二点',131,171,104,18,blue)
      rect(c,132,196,102,1.2,red)
      pointer(c,path,133,214,1.04,blue,paper)
      jot(c,'上楼',132,267,93,37,'#7d351e','paint',973,.008,'brush')
      misfeed(c,r,paper,blue)
    },'竖排']
  ]
}

// The two exposed return walls are the brickwork by the upper landing and
// a narrow boarded end farther down the west lane. Leave the other flyers
// in their original arrangement, especially the hairpin turns and shop bays.
export function clinicSite(f,width,height){
  if(width<1.46||height<1.9||f.c<.99)return
  if(abs(f.x+4.4)<.36&&abs(f.z-3.5)<.28)return {x:.027,y:1.151,w:.381,angle:-.048}
  if(abs(f.x+4.24)<.41&&abs(f.z-162.2)<.48)return {x:-.079,y:1.037,w:.348,angle:.071,vertical:true}
}

// The lower strip has been pulled off across a wrinkle. Shared vertices
// keep the columns aligned right up to the uneven, delaminated paper edge.
export function pasteClinic(f,site,atlas,fragment){
  if(!atlas)return
  const {x,y,w,angle,vertical}=site,h=w*344/256
  const r=rng(vertical?2361:81401),cs=cos(angle),sn=sin(angle)
  const lift=(u,v)=>{
    const a=vertical?1-u:u
    const curl=max(0,1-a*4.88-v*6.9)
    return .01*curl*curl
  }
  function at(u,v){
    const edge=lift(u,v)
    const a=(u-.5)*w+edge*(vertical?-.36:.36),b=(v-.5)*h+edge*.412
    const fold=.00021*sin(29*u+4*v)+.00012*cos(18*v-13*u)+.00019*sin(37*v+5*u)
    return [x+a*cs-b*sn,y+a*sn+b*cs,-.0052+fold-edge]
  }
  const rows=[0,.06,.19,.47,.504,.535,.68,.91,1]
  const tones=[.763,.963,.992,.93,1.05,.965,1,.991,.948]
  const n=30
  const column=i=>{
    const q=i/n
    const t=vertical?(q-.49)*6.7:(q-.853)*7.22
    const rip=(vertical?.118:.079)*max(0,1-t*t)**.72
    const bottom=r(.003,.017)+rip*r(.63,1.13)
    const top=.998-r(0,.0057)-.052*max(0,1-8*(1-q))**1.5
    const strip=rows.map((v,j)=>{
      let u=q
      if(i===0)u=r(.001,.013)+.017*max(0,1-abs(v-.46)*16)
      if(i===n)u=1-r(.001,.008)
      const y=j===0?bottom:j===1?bottom+.023:j===rows.length-1?top:v
      const shade=(vertical?.816:.923)*r(.953,1.022)*tones[j]
      return {p:at(u,y),uv:[u,y],shade}
    })
    const [a,b,d]=strip[0].p
    strip.foot=[a,b-r(.0009,.0023),d+.00016]
    strip.shadow=[a+.001,strip.foot[1]-.002-min(.0032,.39*max(0,-d-.005)),-.00429]
    return strip
  }
  let prior=column(0)
  for(let i=1;i<=n;i++){
    const next=column(i)
    for(let j=1;j<rows.length;j++){
      const cell=[prior[j-1],next[j-1],next[j],prior[j]]
      fragment(f,cell.map(a=>a.p),cell.map(a=>a.uv),atlas,cell.map(a=>a.shade))
    }
    f.face(prior.shadow,next.shadow,next.foot,prior.foot,M.render,0x64503d,[.48,.52,.61,.65])
    f.face(prior.foot,next.foot,next[0].p,prior[0].p,M.cloth,0xd4bb91,[.68,.78,.968,.925])
    prior=next
  }
}
