import { TAU, sin, cos, rng } from '../../math.js'
import { addCard, cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'

const key='q6/greengrocer/market'
const patches={
  cane:[3,3,440,144], dial:[3,152,148,148], sign:[3,305,148,132],
  pork:[156,152,287,198], tag:[156,355,287,82],
  rings:[3,442,143,143], boards:[151,442,292,143], crate:[3,590,177,28]
}

function weather(c,w,h,r,n){
  for(let i=0;i<n;i++){
    c.fillStyle=r()>.43?'#3025212f':'#ffe8b33d'
    c.fillRect(w*r(),h*r(),r(.25,3.7),r(.41,1.54))
  }
}

function weave(c,w,h,r){
  c.fillStyle='#412f24'
  c.fillRect(0,0,w,h)
  // The binding alternates at every upright. Unequal widths, curling splints
  // and a few broken ends interrupt the pattern.
  for(let k=-1;k<=22;k++){
    const x=k*20+3
    c.fillStyle=['#84603a','#a17b4e','#bb935e'][(k+3)%3]
    c.fillRect(x,0,9,h)
    c.fillStyle='#51391c'
    c.fillRect(x,0,2,h)
  }
  for(let i=-1;i<15;i++)for(let j=-1;j<12;j++){
    const x=j*40+20*(i%2)+9,y=i*10+r(-1,1)
    const band=c.createLinearGradient(x,0,x+37,0)
    band.addColorStop(0,'#624125')
    band.addColorStop(.27,r()<.54?'#bb9052':'#977245')
    band.addColorStop(.62,r()<.6?'#d2ac6c':'#ab824c')
    band.addColorStop(1,'#6b4322')
    c.fillStyle=band
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+17,y-1,x+36,y+.8)
    c.lineTo(x+36,y+r(6,10));c.quadraticCurveTo(x+19,y+7,x,y+8.6);c.fill()
    c.fillStyle='#f2ca7f66'
    c.fillRect(x+2,y+.2,r(13,32),.9)
  }
  weather(c,w,h,r,1850)
}
function dial(c,w,h,r){
  c.fillStyle='#939788';c.fillRect(0,0,w,h)
  c.translate(w/2,h/2)
  for(const [rad,tone] of [[74,'#484841'],[71,'#a0865f'],[68,'#dbd3af'],[50,'#c5bfa2'],[47,'#e5dbb8']]){
    c.fillStyle=tone;c.beginPath();c.arc(0,0,rad,0,TAU);c.fill()
  }
  for(let j=0;j<100;j++){
    c.save();c.rotate(j*TAU/100)
    c.fillStyle=j%10?'#342d24':'#922918'
    c.fillRect(-.72,-65,j%10?1.1:2,j%10===0?14:j%5===0?10:6);c.restore()
  }
  for(let j=0;j<10;j++){
    const a=TAU*j/10
    jot(c,String(j),sin(a)*40-5,-cos(a)*40-6,10,12,'#292929','pen',j+97,.019,'pen')
  }
  jot(c,'公斤',-16,10,32,14,'#674128','pen',215,.015)
  c.fillStyle='#a2361b';c.beginPath()
  c.moveTo(-1.8,-62);c.lineTo(4,15);c.lineTo(-3,15);c.fill()
  c.fillStyle='#3e3326';c.beginPath();c.arc(0,0,5,0,TAU);c.fill()
  c.translate(-w/2,-h/2);weather(c,w,h,r,158)
}

function pork(c,w,h,r){
  c.fillStyle='#c89571';c.fillRect(0,0,w,h)
  // A narrow stripe of rind, a layer of fat and the darker eye of each cut.
  // The vertical grain follows the hanging strip and wraps at the back.
  const boundary=(x,k)=>{
    c.beginPath();c.moveTo(x,-1)
    for(let y=0;y<h+16;y+=8)c.lineTo(x+sin(y*.038+k)*5+cos(y*.117+k)*2+r(-1.6,1.6),y)
    c.lineTo(w,h+2);c.lineTo(w,-1);c.fill()
  }
  for(const [x,col] of [[11,'#e7bba2'],[44,'#a65549'],[52,'#bb7560'],[58,'#9f4b45'],[74,'#dcc0a7'],[87,'#b55b50'],[104,'#97433f'],[132,'#c4806a'],[138,'#a75549'],[168,'#ead2b0'],[213,'#8d423c'],[239,'#b86353'],[251,'#dba88c'],[279,'#b67456']]){
    c.fillStyle=col;boundary(x,x*.1)
  }
  for(let i=0;i<540;i++){
    const x=r(0,w),y=r(-18,h)
    c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(x+r(-4,4),y+6,x+r(-4,5),y+r(6,26))
    c.strokeStyle=r()<.66?'#fce3bf36':'#72282d40';c.lineWidth=r(.58,2.2);c.stroke()
  }
  // The direction changes where membranes separate two muscles.
  for(let k=0;k<197;k++){
    const x=r(26,263),y=r(0,h),depth=r(7,52)
    c.beginPath();c.moveTo(x,y)
    c.bezierCurveTo(x+r(-17,19),y+depth*.22,x+r(-9,10),y+.64*depth,x+r(-21,18),y+depth)
    c.strokeStyle=k%6?'#f6c9b681':'#6a2b2f83';c.lineWidth=r(.35,1.17)
    c.stroke()
  }
  for(let i=0;i<24;i++){
    const x=r(18,271),y=r(0,h)
    const p=c.createRadialGradient(x,y,.01,x,y,r(6,31))
    p.addColorStop(0,i%2?'#85323a95':'#fbe2c58a')
    p.addColorStop(1,'#80363500')
    c.fillStyle=p;c.fillRect(x-31,y-31,62,62)
  }
  weather(c,w,h,r,1390)
}
function rings(c,w,h,r){
  const stain=c.createRadialGradient(57,68,7,57,68,82)
  stain.addColorStop(0,'#825234')
  stain.addColorStop(.6,'#a7764f')
  stain.addColorStop(1,'#bb8557')
  c.fillStyle=stain;c.fillRect(0,0,w,h)
  for(let j=0;j<49;j++){
    c.strokeStyle=j%3===1?'#5e38234a':'#f0bb7a4c'
    c.lineWidth=r(.31,.84);c.beginPath()
    const radius=j*1.928+1
    for(let k=0;k<80;k++){
      const a=k*TAU/79,d=radius+1.02*sin(4*a+radius*.117)+r(-.42,.56)
      c.lineTo(66+cos(a)*d,75+sin(a)*d*.956)
    }
    c.stroke()
  }
  for(let i=0;i<265;i++){
    const x=r(20,119),y=r(26,116)
    c.beginPath();c.moveTo(x,y)
    c.lineTo(x+r(-8,18),y+r(-11,14))
    c.strokeStyle=r()<.7?'#49231766':'#ddbd8861';c.lineWidth=r(.25,.88);c.stroke()
  }
  for(const a of [.14,1.088,3.83,4.57]){
    c.fillStyle='#4b2718';c.beginPath()
    for(const [l,d] of [[0,80],[.021,44],[.058,70],[.035,81]])c.lineTo(w/2+d*cos(a+l),h/2+d*sin(a+l))
    c.fill()
  }
  weather(c,w,h,r,1177)
}
function boards(c,w,h,r){
  for(let i=0;i<4;i++){
    c.fillStyle=['#8f5c3b','#996341','#a16e47','#925b40'][i]
    c.fillRect(0,h*i/4,w,h/4+1)
    c.fillStyle='#382215';c.fillRect(0,h*i/4,w,1.25)
    c.fillStyle='#d2a36a';c.fillRect(0,h*i/4+1.4,w,.72)
  }
  for(let i=0;i<588;i++){
    const x=r(-66,w),y=r(0,h),len=r(14,153)
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.31,y+r(-1.6,1.8),x+len,y+r(-1,1))
    c.lineWidth=r(.26,1.55);c.strokeStyle=r()>.31?'#4c2d1d2b':'#ebce8c3a';c.stroke()
  }
  for(let j=0;j<29;j++){
    const x=r(0,w),y=r(0,h)
    const s=c.createRadialGradient(x,y,.05,x,y,r(5,27))
    s.addColorStop(0,'#48271643');s.addColorStop(1,'#70321700')
    c.fillStyle=s;c.fillRect(x-30,y-30,60,60)
  }
  weather(c,w,h,r,970)
}
function artwork(c){
  const r=rng(72361)
  const signs={
    crate(c,w,h){
      c.fillStyle='#b88853';c.fillRect(0,0,w,h)
      c.fillStyle='#88382a'
      c.beginPath();c.arc(21,15,9,0,TAU);c.fill()
      c.fillStyle='#605631'
      c.beginPath();c.ellipse(27,5,6,2,-.39,0,TAU);c.fill()
      jot(c,'水果专用',46,2,115,h-4,'#712f1c','paint',388,.012,'paint')
      weather(c,w,h,r,208)
    },
    sign(c,w,h){
      c.fillStyle='#d7c79e';c.fillRect(0,0,w,h)
      c.lineWidth=3;c.strokeStyle='#9f382c';c.strokeRect(4,5,w-9,h-10)
      jot(c,'鲜肉',9,22,w-18,84,'#98291c','paint',462,.034,'brush')
      weather(c,w,h,r,980)
    },
    tag(c,w,h){
      c.fillStyle='#cba974';c.fillRect(0,0,w,h)
      jot(c,'瓢儿白',14,5,w-33,68,'#322224','brush',4401,.019,'pen')
      weather(c,w,h,r,374)
    }
  }
  const paint={cane:weave,dial,pork,rings,boards,...signs}
  for(const [name,[x,y,w,h]] of Object.entries(patches)){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
    paint[name](c,w,h,r);c.restore()
  }
}

const sheet={key,widthPx:448,heightPx:620,w:1,h:1,paint:artwork,label:'鲜肉 瓢儿白 水果专用',kind:'vector',bg:0x877354,fg:0x352a24}
addCard(key,sheet.widthPx,sheet.heightPx,artwork)

export function artworkUV(f,signs,stock=false){
  let uv=cardUV(signs||f.w.printed,key)
  if(!uv&&!stock){
    let index=f.w.labels.indexOf(sheet)
    if(index<0)index=f.w.labels.push(sheet)-1
    uv=[index,0,1,1]
  }
  if(!uv)return null
  return (name,u=0,v=0,du=1,dv=1)=>{
    const [x,y,w,h]=patches[name]
    return [uv[0]+uv[2]*(x+2+(w-4)*u)/448,uv[1]+uv[3]*(sheet.heightPx-y-h+2+(h-4)*v)/sheet.heightPx,
      uv[2]*(w-4)*du/448,uv[3]*(h-4)*dv/sheet.heightPx]
  }
}
