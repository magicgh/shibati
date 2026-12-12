// One small sheet for the two faces of the slate, changing programme,
// dog-eared posters and the papers on the tiled jamb. Coordinates in pixels.
import { addCard, cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { rng, PI, sin } from '../../math.js'

const W=592,H=472
const areas={
  chalk:[4,4,232,389], ferry:[244,4,168,249], chase:[420,4,168,249],
  study:[244,261,107,183], rent:[359,261,115,90], drains:[359,359,115,85],
  list:[482,261,106,183], tea:[4,401,232,43],
  upper:[4,451,140,18],lower:[152,451,140,18],car:[300,451,140,18],tape:[448,451,140,18]
}
function box(c,x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function path(c,s,color,l=0){
  const p=new Path2D(s)
  if(l){c.strokeStyle=color;c.lineWidth=l;c.stroke(p)}
  else {c.fillStyle=color;c.fill(p)}
}
function wash(c,w,h,a,b,y=0){
  const g=c.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,a)
  g.addColorStop(1,b)
  box(c,0,y,w,h,g)
}
function scuff(c,r,w,h,board){
  // Chips run down the exposed plywood edge. The old paste between posters
  // keeps the wet paper dark at its folds, pale on the ridges.
  const wear=board?'#dfb36dab':'#e2cda9a2'
  for(let i=0;i<120;i++){
    const k=r(0,h),l=r(.3,5.4),x=i%2?w-l:0
    box(c,x,k,l,r(.5,4.9),wear)
    if(i%3===1)box(c,r(0,w),i%2?0:h-1.5,r(1,12),r(.4,1.8),wear)
  }
  if(!board){
    box(c,0,h*.494,w,2,'#25091636')
    box(c,0,h*.494+2,w,1.1,'#ffdfac4c')
    box(c,w*.46,0,1.56,h,'#15094123')
    box(c,w*.46+1.56,0,1,h,'#f6d9c248')
  }
  for(let i=0;i<w*h*.061;i++){
    box(c,r(0,w),r(0,h),r(.35,1.75),r(.23,1.47),i%4?'#20171b4a':'#fff2cb2a')
  }
}
function chalk(c,r,w,h){
  wash(c,w,h,'#222023','#383234')
  for(let i=0;i<30;i++){
    const y=r(16,h-15)
    path(c,'M10 '+y+' q90 '+r(-18,18)+' 209 -3',i%2?'#dbd2b809':'#241a1c1c',r(2,23))
  }
  // Ghosts of yesterday's programme, partly wiped away with a dry rag.
  jot(c,'下午放',21,146,135,41,'#d5ccb320','pen',149)
  jot(c,'动作片',64,202,159,38,'#a7998c13','pen',583)
  const ink='#efe5cd'
  jot(c,'录',29,53,70,56,ink,'pen',137,.004,'pen')
  jot(c,'像',145,61,62,55,ink,'pen',161,.003,'pen')
  jot(c,'三',17,248,46,50,ink,'pen',44,.019,'pen')
  jot(c,'厅',69,236,50,62,ink,'pen',48,.016,'pen')
  jot(c,'一',128,246,33,47,ink,'pen',85,.013,'pen')
  jot(c,'元',169,239,51,52,ink,'pen',86,.009,'pen')
  for(let i=0;i<1800;i++){
    const x=r(0,w),y=(i%2?52:236)+r(0,68)
    box(c,x,y,r(.3,1.43),r(.3,1.62),'#30293070')
  }
  for(let i=0;i<64;i++){
    const x=r(0,w),y=r(0,h)
    box(c,x,y,r(.25,1.4),r(1,16),'#e3dfcd15')
  }
}
function ferry(c,r,w,h){
  wash(c,w,h,'#70292b','#efbd73')
  c.fillStyle='#f2d492'
  c.beginPath();c.arc(96,85,50,0,2*PI);c.fill()
  for(let k=0;k<3;k++){
    c.beginPath()
    c.moveTo(0,h)
    for(let i=0;i<=w;i+=2){
      const y=92+18*k+28*sin(i/38+k*.7)+8*sin(i/12+.4*k)
      c.lineTo(i,y+r(-2,1))
    }
    c.lineTo(w,h);c.fillStyle=['#ba6340','#7c4131','#482829'][k];c.fill()
  }
  wash(c,w,90,'#cd8956','#3b252b',159)
  for(let i=0;i<96;i++)box(c,r(-3,166),r(160,214),r(1,26),r(.2,1.4),i%3?'#ffd78d62':'#4e2828a1')
  // Cargo junk outlined against the sun. Batten marks follow sail camber.
  path(c,'M38 164 Q89 173 151 151 L137 168 L54 175 Z M64 159 L75 150 L94 149 L104 158 Z','#251d22')
  path(c,'M99 165 L96 48 M64 167 L61 87 M95 52 L137 155 M97 55 L45 164','#291d23',2)
  path(c,'M96 56 Q61 72 73 137 L126 123 Q127 78 96 56 M61 92 Q49 101 47 146 L72 142 Q77 112 61 92','#8d2624')
  path(c,'M96 56 L102 129 M61 92 L63 143 M81 78 Q99 70 111 73 M74 96 Q94 89 121 89 M71 115 Q99 104 125 104 M72 136 L126 122 M51 110 L69 106 M49 125 L72 120 M48 143 L71 137','#482022',1.7)
  for(let i=0;i<21;i++){
    const x=r(0,w),y=r(0,213)
    path(c,'M'+x+' '+y+' l-12 29','#f5d29851',.73)
  }
  c.save()
  c.translate(9,30);c.rotate(-.084)
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)
    jot(c,'夜渡'[i],3-j*3,54*i-j*3,57,60,j?'#f6e5b4':'#3e1821','paint',3224+i,.022,'brush')
  c.restore()
  jot(c,'彩色动作片',86,9,74,14,'#f9deaa','pen',397)
  jot(c,'大江风云',38,193,101,25,'#ffe0a8','brush',243)
  jot(c,'上下集',64,224,40,12,'#dfb893','pen',953)
}
function chase(c,r,w,h){
  wash(c,w,h,'#162333','#918878')
  for(let j=0;j<2;j++)for(let x=-6;x<168;){
    const dx=r(10,25),y=r(11,89)+j*28
    box(c,x,y,dx,160,j?'#223037':'#344856')
    box(c,x,y,2,144,'#877662')
    for(let k=1;k<16;k++)for(let i=3;i<dx-3;i+=4)
      if(r()>.5)box(c,x+i,y+5*k,2.2,2.9,r()<.17?'#ecaa61':'#607275')
    x+=dx
  }
  wash(c,w,111,'#375868','#191821',138)
  for(let i=0;i<42;i++){
    const dx=r(-90,90)
    path(c,'M'+(73+dx*.35)+' 142 l'+dx+' '+r(10,97),i%3?'#e895476d':'#dad7bcd3',r(.4,2))
  }
  c.save()
  c.translate(-6,103);c.rotate(-.081)
  for(let x of [32,117]){
    c.fillStyle='#191821'
    c.beginPath();c.ellipse(x,61,11,16,.2,0,2*PI);c.fill()
    box(c,x-3,54,7,15,'#5e5751')
  }
  path(c,'M20 42 L35 34 L60 15 L94 12 L118 28 L138 32 L149 49 L144 65 L75 68 L18 54 Z','#c65830')
  path(c,'M40 35 L61 17 L92 14 L110 30 L69 39 Z M73 54 L147 48 L145 62 L74 65 Z','#1d1f27')
  path(c,'M65 19 L93 16 L101 25 L79 34 Z M40 37 L60 18 L53 32 Z','#5b6f74')
  path(c,'M68 40 L78 52 L146 46 L117 33 Z','#df8343')
  path(c,'M78 54 L99 53 L100 59 L79 60 Z M132 50 L145 49 L144 55 L131 56 Z','#fff4b7')
  path(c,'M99 56 L183 90 L52 79 L78 54 Z','#fff9bb63')
  path(c,'M16 51 L74 66 L147 61 M39 43 L65 50 M74 51 L145 45','#dcc895',1.35)
  c.restore()
  c.save()
  c.translate(5,44);c.rotate(-.224);c.transform(1,0,-.21,1,0,0)
  for(let j=0;j<2;j++)
    jot(c,'追车令',3-3*j,5-4*j,145,61,j?'#f0c455':'#a32f27','paint',792,.021,'paint')
  c.restore()
  jot(c,'动作大片',39,211,92,20,'#f4dfba','pen',680)
}
function paper(c,r,id,w,h){
  const red='#a6372d',blue='#273951',black='#2a2320'
  if(id==='study'){
    wash(c,w,h,'#30516d','#274260')
    box(c,4,4,w-8,26,'#ead69d')
    jot(c,'培训学校',7,7,92,20,blue,'pen',242,.008)
    jot(c,'电脑',10,40,87,42,'#f5bf53','paint',500,.022,'paint')
    jot(c,'会计',10,87,87,42,'#e57552','paint',531,.022,'paint')
    jot(c,'白天 晚上',7,138,96,19,'#e9deba','pen',146)
    box(c,4,164,w-8,14,'#b04336')
    jot(c,'常年招生',18,164,72,14,'#eddbac','pen',523)
  }else if(id==='rent'){
    wash(c,w,h,'#dbd4b3','#b1a37f')
    jot(c,'单间出租',4,9,105,26,black,'pen',211,.007)
    jot(c,'有水电',14,42,78,19,blue,'pen',178)
    jot(c,'陈姐',42,66,55,18,blue,'pen',1025)
  }else if(id==='drains'){
    wash(c,w,h,'#bf715d','#ce9575')
    jot(c,'疏通管道',6,6,102,29,black,'paint',128,.018,'paint')
    jot(c,'上门服务',15,40,80,19,black,'pen',50)
    for(let i=0;i<5;i++)box(c,3+i*23,65,.61,20,'#643f2c')
    jot(c,'电话',13,66,34,15,black,'pen',314)
  }else if(id==='list'){
    wash(c,w,h,'#e2d7b7','#c6bc9f')
    jot(c,'今日',14,5,76,31,red,'pen',312,.012)
    box(c,4,42,94,2,red)
    jot(c,'夜渡',14,48,73,37,blue,'pen',76,.012)
    jot(c,'追车令',8,92,92,33,blue,'pen',436,.01)
    jot(c,'循环播放',6,143,92,25,red,'pen',913)
  }else if(id==='tea'){
    box(c,0,0,w,h,'#d8c7a4')
    jot(c,'茶水  瓜子  汽水',6,3,220,36,red,'pen',831,.009)
  }else{
    const [title,bg,ink,stamp]={
      upper:['夜渡上集','#d3b869','#8c2820','#973024'],
      lower:['夜渡下集','#c79452','#852e25','#973024'],
      car:['追车令','#455b7d','#e7deb2','#c66e35'],
      tape:['录像带','#736277','#dab078','#323454']
    }[id]
    // Rotate the little printed drawing here and the UVs on the model.
    // Each ideograph is upright on the cassette spine.
    c.translate(0,h);c.rotate(-PI/2)
    box(c,0,0,h,w,bg)
    box(c,0,5,h,11,stamp)
    box(c,4,8,h-8,4,'#eee0ba')
    for(let j=0;j<title.length;j++){
      jot(c,title[j],1,24+18*j,16,16,ink,'paint',25+j,.013,'paint')
    }
    box(c,1,101,h-2,31,stamp)
    for(const y of [105,111,114,123,126])box(c,3,y,h-6,1,'#e1cf93')
  }
}
function paint(c){
  const r=rng(96142)
  box(c,0,0,W,H,'#765a43')
  for(const [id,[x,y,w,h]] of Object.entries(areas)){
    c.save()
    c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    if(id==='chalk')chalk(c,r,w,h)
    else if(id==='ferry')ferry(c,r,w,h)
    else if(id==='chase')chase(c,r,w,h)
    else paper(c,r,id,w,h)
    if(h>18)scuff(c,r,w,h,id==='chalk')
    c.restore()
  }
}
const card={key:'q6/cinema/bills',kind:'vector',label:'录像 三厅一元',w:W,h:H,widthPx:W,heightPx:H,paint,bg:0x372a22,fg:0xe1cfaa}
addCard(card.key,W,H,paint)

export function printing(w){
  let uv=cardUV(w.printed,card.key)
  if(!uv){
    let index=w.labels.indexOf(card)
    if(index<0)index=w.labels.push(card)-1
    uv=[index,0,1,1]
  }
  const [u,v,a,b]=uv
  return (id,s=0,t=0,ds=1,dt=1)=>{
    const [x,y,width,height]=areas[id]
    return [u+a*(x+1+s*(width-2))/W,v+b*(H-y-height+1+t*(height-2))/H,
      ds*a*(width-2)/W,dt*b*(height-2)/H]
  }
}
