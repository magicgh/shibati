// Shared by the tea room only. Coordinates for the pencil and paint artwork
// are kept in their original drawing units. Allocate pixels by physical size.
import { M, PI, cos, sin, rng } from './math.js'

const pixels={
  山城江景:[548,240],盖碗茶:[268,304],重庆晚报:[352,464],
  竹篮:[192,118],茶:[152,288],兰:[152,252],梅:[152,252],
  楚河汉界:[276,36]
}

export function print(f,label,w,h,W,H,art,bg=0xd8cdb0,variant=''){
  const key='tea:'+label+variant
  let id=f.w.labels.findIndex(s=>s.key===key)
  if(id<0){
    const [widthPx,heightPx]=pixels[label]||(W===50&&H===50?[40,40]:[W,H])
    const paint=(c,tw,th)=>{
      c.save()
      c.scale(tw/W,th/H)
      art(c,W,H)
      c.restore()
    }
    id=f.w.labels.length
    f.w.labels.push({label,bg,fg:0x322a21,kind:'tea',key,widthPx,heightPx,paint,w,h})
  }
  return (u=0,v=0,du=1,dv=1)=>[id+.002+.996*u,.002+.996*v,du*.996,dv*.996]
}

// Pressure varies by stroke and a few bristles split off the tip. The pot,
// tea canisters, price tags and packet labels use different pigments.
const pen={
  毛:'M73 7Q51 16 18 18M15 40L85 30M5 64L95 48M44 18L43 78Q42 94 67 89L87 86L95 65',
  峰:'M6 32L7 73L31 69L33 32M20 10L20 69M58 8L36 30M51 18L82 14Q73 36 36 45M48 24Q65 39 95 40M45 53L86 51M43 66L87 64M36 81L93 78M65 42L65 95',
  老:'M16 26L71 21M48 6L47 43M4 48L94 41M83 10Q53 54 5 71M36 56L35 80Q35 92 55 89L83 86L90 74M73 52L37 73',
  荫:'M5 20L94 15M32 8L32 29M69 5L65 28M11 36L10 94M12 36L40 32L27 52Q53 71 22 76M54 34Q54 76 36 93M54 35L85 31L85 87L79 93L68 85M55 52L83 50M52 71L83 68',
  春:'M17 18L84 14M19 32L81 29M5 47L95 42M48 5Q43 52 4 69M61 46Q74 61 97 64M30 61L29 93M31 61L74 58L72 92M30 77L72 73M30 91L72 89',
  香:'M76 6L20 15M7 30L94 26M50 14L49 56M42 31Q24 51 5 57M58 29Q76 47 95 52M24 59L23 94M25 60L79 56L78 92M25 77L77 73M24 92L77 89',
  茗:'M4 19L94 14M31 6L31 28M70 4L66 27M45 28L12 52M37 36L80 31Q61 61 6 72M34 44L49 53M31 66L31 94M32 65L81 61L80 91L32 93',
  山:'M13 37L12 82L85 78M50 8L49 79M85 32L84 88',
  城:'M4 35L34 31M21 9L21 75M4 84L34 71M43 29Q43 73 29 93M43 28L94 23M44 48L59 46L56 71L47 68M66 7Q68 77 91 92L96 75M79 7L87 15M88 40Q75 76 53 92',
  牌:'M9 11Q13 70 4 92M11 37L36 34M26 7L25 35M11 58L32 55L31 92M62 5L53 16M43 18L43 56M43 18L87 15L86 52L42 55M43 37L87 33M65 17L63 40Q61 62 43 70M33 74L95 70M71 58L71 94',
  厂:'M18 18L92 10M19 17Q21 71 6 94',
  搪:'M4 29L30 25M19 10L18 89L8 83M3 61L30 48M59 6L68 16M39 23L94 19M39 23Q41 73 27 94M49 36L85 33L84 59L48 61M43 50L96 45M66 27L65 64M48 72L47 94M49 72L86 69L85 91L48 93',
  瓷:'M11 9L29 17M6 43L36 25M54 5L36 27M48 14L90 11L84 24M63 21Q57 41 32 47M61 24Q75 43 96 44M9 55L94 51M33 55L24 92L52 84M34 68L68 65Q68 98 90 90L94 80M45 72L55 80'
}

function brush(c,text,base,r,x,y,size,color,vertical=true,weight=7){
  for(let j=0;j<text.length;j++){
    const ch=text[j],paths=(pen[ch]||base[ch]).split('M').slice(1)
    c.save()
    c.translate(x+r(-.63,.63),y+r(-.7,.7))
    c.rotate(r(-.044,.04))
    c.scale(size*.01,size*.01)
    c.transform(1,-.032,-.055,1,-46,-46)
    c.lineJoin='round';c.lineCap='round'
    c.strokeStyle=color
    for(const stroke of paths){
      const path=new Path2D('M'+stroke)
      c.lineWidth=r(weight*.83,weight*1.23)
      c.stroke(path)
      c.save();c.translate(2.4,1.9);c.globalAlpha=.37;c.lineWidth*=.58;c.stroke(path);c.restore()
    }
    c.restore()
    if(vertical)y+=size*1.09
    else x+=size*1.07
  }
}

const teaNames=['沱茶','花茶','毛峰','绿茶','老荫茶']
export function tag(f,hand,index){
  const label=teaNames[index],h=index===4?128:102,w=74
  return print(f,label,.161,.221,w,h,c=>{
    const r=rng(7254+index*243)
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#896548')
    g.addColorStop(.13,'#c5a16f')
    g.addColorStop(.79,index%2?'#e6c48a':'#d6b97f')
    g.addColorStop(1,'#a87e4d')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<73;j++){
      c.fillStyle=j%4?'#8c602920':'#f2d8ab30'
      c.fillRect(r(0,w),r(-h*.22,h*.22),r(.3,1.1),r(h*.25,h*1.1))
    }
    const ink=index%3?'#613122':'#472f22',sz=index===4?33:39
    brush(c,label,hand,r,w*.51,(h-sz*1.09*(label.length-1))*.5+2,sz,ink,true,7.3)
    c.fillStyle='#9a3625';c.fillRect(5,h-15,6,8)
    for(let j=0;j<477;j++){
      c.fillStyle=j%2?'#51331a37':'#edddac3b'
      c.fillRect(r(0,w),r(0,h),r(.25,1.75),r(.4,2))
    }
  },0xd9b67d,'签')
}

// Frame.bar chooses the same radial basis for every vertical cylinder in
// world space. Split a transfer exactly where that polygon changes faces,
// even after rotating the room or the jar. Offset by the paper thickness.
function shell(q,a,r,y,extra=.0004,step=PI/6){
  const d=(a-q.a)/step
  const distance=r*cos(step*.5)/cos((d-Math.floor(d)-.5)*step)+extra
  return [distance*sin(a),y,-distance*cos(a)]
}
function wrap(q,uv,y,h,r,arc,top=r,step=PI/6){
  const b=y-h/2,t=y+h/2,pt=(a,s,y)=>shell(q,a,s,y,.0004,step)
  let left=-arc*.5,j=Math.floor((left-q.a)/step)+1
  while(left<arc*.5-1e-7){
    const right=Math.min(q.a+j*step,arc*.5)
    if(right-left>1e-7)q.face(pt(left,r,b),pt(right,r,b),pt(right,top,t),pt(left,top,t),
      M.sticker,0xffffff,1,uv(left/arc+.5,0,(right-left)/arc,1))
    left=right
    j++
  }
}

export function caddy(q,hand,index,r,h){
  const label=['春','茶','香','茗'][index]
  const uv=print(q,label,.072,.094,60,78,(c,w,h)=>{
    const r=rng(401+index)
    c.fillStyle='#ceb782';c.fillRect(0,0,w,h)
    c.strokeStyle='#ac6136';c.strokeRect(3,3,54,72);c.strokeRect(5,5,50,68)
    c.beginPath();c.arc(30,36,22,0,2*PI);c.stroke()
    brush(c,label,hand,r,31,37,37,'#642a1d',true,8.1)
    for(let i=0;i<6;i++)c.fillRect(i*5+14,63,3,r(1,4))
    for(let i=0;i<180;i++){
      c.fillStyle=i%2?'#78512f2f':'#e6d8ae68'
      c.fillRect(r(1,58),r(1,76),r(.3,1.47),r(.2,1.04))
    }
  },0xc1ab7b,'罐')
  wrap(q,uv,h*.48,.095,r,PI/3)
}

// These are original workshop marks, not scans of an existing factory logo.
function factory(c,w,h,base,enamel){
  const r=rng(enamel?825:627)
  c.fillStyle=enamel?'#e5dfc7':'#dec28d';c.fillRect(0,0,w,h)
  const red=enamel?'#a23928':'#89281b'
  const blue=enamel?'#334f76':'#60472b'
  if(enamel){
    c.beginPath();c.arc(54,43,32,0,2*PI);c.strokeStyle=red;c.lineWidth=1.6;c.stroke()
    c.beginPath();c.arc(64,30,12,0,2*PI);c.fillStyle=red;c.fill()
    c.fillStyle=blue
    c.fill(new Path2D('M19 55L37 38L46 45L56 35L93 55L69 49L61 54L49 46L37 44L28 55Z'))
    c.strokeStyle=blue;c.lineWidth=2.2
    for(let i=0;i<3;i++){
      const y=58+i*4
      c.beginPath();c.moveTo(25+i*6,y);c.quadraticCurveTo(47,y-4,81-i*6,y);c.stroke()
    }
    brush(c,'山城牌',base,r,29,92,24,red,false,8)
    brush(c,'搪瓷厂',base,r,36,113,16,blue,false,7.7)
  }else{
    c.strokeStyle=red;c.lineWidth=2.1;c.strokeRect(3,3,w-6,h-6)
    brush(c,'山城牌',base,r,23,27,28,red,false,8.22)
  }
  for(let i=0;i<521;i++){
    c.fillStyle=i%2?'#97683c21':'#ece2c452'
    c.fillRect(r(0,w),r(0,h),r(.2,2),r(.35,1.5))
  }
}
export function vacuumMark(q,base){
  const uv=print(q,'山城牌',.052,.025,106,51,(c,w,h)=>factory(c,w,h,base,false),0xdabe88)
  q.panel(0,.212,-.082,.049,.024,M.sticker,0xffffff,1,uv())
}
export function enamelMark(q,base){
  const uv=print(q,'山城牌搪瓷厂',.045,.057,108,125,(c,w,h)=>factory(c,w,h,base,true),0xe5dfc7)
  wrap(q,uv,.046,.062,.04249,1.27,.04451,PI/12)
  // The folded rim has split by the handle and two flakes are missing.
  const r=rng(950)
  const lip=(angle,rad,y)=>shell(q,angle,rad,y,.00025,PI/12)
  for(let i=0;i<48;i++){
    const a=q.a+i*PI/24,b=a+PI/24
    q.face(lip(a,.047,.097),lip(b,.047,.097),lip(b,.044,.097),lip(a,.044,.097),
      M.plain,0x2a5588,r(.89,1.07))
  }
  for(const [a,span] of [[-.663,.137],[1.088,.082]]){
    let bottom=.095,top=.0954
    for(let j=0;j<8;j++){
      const u=a+span*j/8,v=a+span*(j+1)/8
      const t=j===7?.0943:r(.0953,.097),d=j===7?.0939:r(.0912,.0946)
      q.face(lip(u,.047,bottom),lip(v,.047,d),lip(v,.047,t),lip(u,.047,top),
        M.plain,j%4?0x634233:0x795434)
      bottom=d;top=t
    }
  }
  const p=(a,h)=>shell(q,a,.042+h*.03261,h,.00035,PI/12)
  const cut=[[-.641,.091],[-.608,.0893],[-.572,.0895],[-.549,.087],[-.515,.0883],[-.503,.091]]
  for(let i=0;i<cut.length-1;i++){
    const [a,y]=cut[i],[b,v]=cut[i+1]
    q.face(p(a,y),p(b,v),p(b,.09125),p(a,.09125),M.plain,i%2?0x835536:0x6e432c)
  }
  for(let j=0;j<11;j++){
    const x=r(-1.7,1.29),s=r(.016,.107),y=r(.004,.011)
    const pt=(a,h)=>shell(q,a,.042+h*.03261,h,.00031,PI/12)
    q.face(pt(x,y),pt(x+s,y-.001),pt(x+s*1.48,y+.0015),pt(x+s*.26,y+.001),M.plain,j%4?0x96754d:0x4f4942)
  }
}

const ledgerPen={
  水:'M45 6L48 86Q48 94 31 84M8 40L34 36Q26 66 6 80M87 23L61 44M53 32Q65 64 95 76',
  账:'M10 13L10 71M10 15L38 11L38 69M24 28Q28 77 5 93M28 73L42 87M56 6L55 91L74 81M87 12L64 36M43 49L95 44M65 48Q73 74 95 86',
  正:'M11 16L85 11M51 15L50 84M51 48L82 44M24 42L23 86M7 89L94 84'
}
function ledger(c,w,h,base){
  const r=rng(64222),blue='#354775'
  c.fillStyle='#dcc99d';c.fillRect(0,0,w,h)
  c.fillStyle='#9b643a';c.fillRect(0,0,7,h)
  const ink={...base,...ledgerPen}
  brush(c,'茶水账',ink,r,54,22,24,blue,false,6.6)
  c.strokeStyle='#a96853';c.lineWidth=1.4;c.strokeRect(14,41,126,153)
  for(let i=0;i<4;i++)c.fillRect(14+i*42,41,1,153)
  for(let i=0;i<7;i++){
    c.fillStyle='#a86657';c.fillRect(14,62+i*22,126,.94)
    const kind=[1,0,1,3,0,1,0][i]
    brush(c,teaNames[kind],ink,r,27,52+i*22,15,blue,false,5.6)
    brush(c,'正',ink,r,74,52+i*22,14,blue,false,6.1)
    if(i===4||i===6)continue
    brush(c,{0:'2',1:'3',3:'5'}[kind],ink,r,116,51+i*22,16,blue,false,6.8)
  }
  c.strokeStyle=blue;c.lineWidth=1.2
  c.beginPath();c.moveTo(18,123);c.lineTo(130,107);c.stroke()
  for(let i=0;i<2;i++){
    c.beginPath();c.arc(6,68+i*95,2.8,0,PI*2);c.fillStyle='#443b2a';c.fill()
  }
}
export function ledgerBook(f,base){
  const w=.173,d=.231,uv=print(f,'茶水账',w,d,152,204,(c,w,h)=>ledger(c,w,h,base),0xdcca9c)
  f.box(0,.004,0,w+.009,.008,d+.011,M.cloth,0x4c6053)
  f.box(.002,.011,0,w,.006,d,M.cloth,0xbea875)
  f.floor(.002,.0144,0,w,d,M.sticker,0xffffff,1,uv())
  const p=f.child(-.076,.018,0,.065)
  p.bar([0,0,-.068],[0,0,.057],.0039,M.wood,0x944429,6)
  p.bar([0,0,.057],[0,0,.067],.0039,M.wood,0xd3af72,6,.00094)
  p.bar([0,0,.067],[0,0,.071],.00093,M.plain,0x292323,5,.00019)
  p.bar([0,0,-.062],[0,0,-.072],.0041,M.metal,0xa98f67,8)
  p.bar([0,0,-.072],[0,0,-.078],.0038,M.plain,0xb56e63,6,.0036,1)
}

// The paper labels on the tins are glued on. These larger cards curl off the
// wooden plank below a single nail. The UVs run continuously through the fold.
export function railTag(f,hand,index,x,height){
  const h=height-.018,w=.161,uv=tag(f,hand,index)
  const angles=[-.034,.026,.011,-.022,.044]
  const a=angles[index],b=.1+.063*(index%3)
  const pt=(u,v)=>{
    const dx=(u-.5)*w,dy=(v-.5)*h
    const peel=Math.max(0,1-v/b)
    return [x+dx-a*dy,-height*.436+dy+a*dx+.002*peel,-.042-(.002+.009*u)*peel*peel]
  }
  f.w.detail(2,()=>{
    for(const [l,r] of [[0,b],[b,1]]){
      f.face(pt(0,l),pt(1,l),pt(1,r),pt(0,r),M.sticker,0xffffff,[.84,.98,1,.972],uv(0,l,1,r-l))
    }
    const p=pt(.935,.026),q=pt(1,.033)
    f.face([p[0],p[1]-.002,p[2]-.0004],[q[0],q[1],q[2]-.0006],
      [q[0],q[1]+.013,q[2]-.0005],[p[0],p[1]-.001,p[2]-.004],M.cloth,0xbda375)
  })
}
