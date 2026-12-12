import { TAU, rng, sin } from '../math.js'

// Three small vector swatches in the existing ink atlas. They carry no text
// and do not introduce separate texture fetches or draw passes per serving.
export const lacquer=0x0b4827

function patch(c,x,y,w,h,angle,color){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,angle,0,TAU)
  c.fill()
}

function blanch(c,r,W,H,light,dark){
  for(let i=0;i<384;i++){
    const x=r(0,W),y=r(0,H),s=r(1.25,37)
    const wash=c.createRadialGradient(x,y,0,x,y,s)
    const tone=r()<.47?light:dark
    wash.addColorStop(0,tone+'43')
    wash.addColorStop(.43,tone+'20')
    wash.addColorStop(1,tone+'00')
    c.fillStyle=wash
    c.fillRect(x-s,y-s,2*s,2*s)
  }
}

function skin(c,W,H) {
  const r=rng(271953)
  const wash=c.createLinearGradient(0,0,0,H)
  for(const [at,col] of [[0,'#864119'],[.22,'#bd642c'],[.59,'#ba5c22'],[.8,'#c06525'],[1,'#7e300f']]){
    wash.addColorStop(at,col)
  }
  c.fillStyle=wash
  c.fillRect(0,0,W,H)
  blanch(c,r,W,H,'#ffb455','#5a1d09')
  // Follicles follow rows under the skin, flowing around the breast. A fine
  // raised highlight sits on the lip of the darker recess, not at its centre.
  for(let j=-3;j<70;j++)for(let i=-2;i<85;i++){
    const x=i*6.37+j%2*3.18+4.41*sin(j*.137)+r(-1.54,1.54)
    const y=j*5.52+8.6*sin(x*.023+j*.069)+r(-1.17,1.14)
    if(r()<.174)continue
    const a=r(.69,1.51),b=r(.61,1.19),rot=r(-.64,.25)+.31*sin(x*.042)
    patch(c,x+.35,y-.91,a,b,rot,'#ffd28a67')
    patch(c,x,y,a,b,rot,r()<.15?'#521303ad':'#6b210c84')
    patch(c,x+.16,y+.36,a*.45,b*.45,rot,'#4f230c88')
  }
  c.lineCap='round'
  for(let j=0;j<83;j++){
    const x=r(0,W),y=r(0,H),len=r(4,39)
    const h=r(-3.5,7.6)
    for(const d of [0,1.25]){
      c.beginPath()
      c.moveTo(x,y+d)
      c.quadraticCurveTo(x+len*.64,y+h+d,x+len,y+.56*h+d)
      c.lineWidth=r(.41,1.36)
      c.strokeStyle=d?'#ffc0885e':'#52210b77'
      c.stroke()
    }
  }
  for(let i=0;i<817;i++){
    const x=r(0,W),y=r(0,H),s=r(.19,1.43)
    patch(c,x,y,s,r(.17,.84),r(-.66,.66),r()<.64?'#f2c37791':'#351204b8')
  }
}

function shank(c,W,H) {
  const r=rng(529122)
  c.fillStyle='#984e39'
  c.fillRect(0,0,W,H)
  blanch(c,r,W,H,'#e6af86','#551a0b')
  // Each bundle of muscle has a different fibre direction and a narrow
  // seam of cooked collagen. Adjacent cuts of the same shank share veins.
  c.lineCap='round'
  for(let i=0;i<14900;i++){
    const x=r(0,W),y=r(0,H),a=.87*sin(x*.023)+.34*sin(y*.052)
    const len=r(.21,2.88),w=r(.2,.96)
    patch(c,x,y,len,w,a+r(-.68,.68),r()<.47?'#54251486':'#efa88075')
  }
  for(const path of [
    [6,47,60,38,112,126,173,101,8],
    [171,101,225,80,237,34,260,8,4],
    [172,101,139,135,115,191,142,218,5],
    [142,218,183,267,114,298,152,337,9],
    [138,219,111,195,67,267,14,242,4],
    [193,270,213,216,236,231,269,228,8],
    [269,228,326,228,274,116,360,112,6],
    [265,228,336,241,332,293,360,316,4],
    [207,25,132,58,117,20,111,8,3]
  ]) {
    const [x,y,a,b,d,e,u,v,width]=path
    for(const [offset,size,pigment] of [[0,1.9,'#4217075c'],[1,1.26,'#d59d6c76'],[-.46,.67,'#ebbd9889'],[.4,.22,'#f7dabe6c']]){
      c.beginPath()
      for(let k=0;k<=32;k++){
        const t=k/32,q=1-t
        const X=x*q*q*q+3*a*t*q*q+3*d*t*t*q+u*t*t*t+offset+sin(38*t+v)*1.28
        const Y=y*q*q*q+3*b*t*q*q+3*e*t*t*q+v*t*t*t+sin(27*t+x)*1.67
        k?c.lineTo(X,Y):c.moveTo(X,Y)
      }
      c.lineWidth=size*width
      c.strokeStyle=pigment
      c.stroke()
    }
  }
  for(let i=0;i<24;i++){
    const x=r(.067,.871)*W,y=r(.056,.912)*H
    const angle=r(-1,1)
    for(let j=0;j<21;j++){
      const t=r(-7.6,7.6)
      patch(c,x+t*Math.cos(angle),y+t*sin(angle)+r(-1.69,1.69),r(.636,2.71),r(.43,1.26),
        angle,r()<.237?'#edc2a78f':'#e79a6e69')
    }
  }
  for(let i=0;i<4900;i++){
    const x=r(0,W),y=r(0,H)
    patch(c,x,y,r(.42,2.31),r(.3,1.03),r(-1,1),r()<.66?'#7c392394':'#ffd6b774')
  }
}

function bean(c,W,H){
  const r=rng(74171)
  c.fillStyle='#af6027'
  c.fillRect(0,0,W,H)
  blanch(c,r,W,H,'#faaa44','#54210c')
  for(let i=0;i<2100;i++)patch(c,r(0,W),r(0,H),r(.29,1.47),r(.24,1.11),r(-1,1),r()<.47?'#62240786':'#ffc57285')
  for(let i=0;i<150;i++){
    const x=r(0,W),y=r(0,H),w=r(2,21)
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(x+w*.41,y+r(-3,3),x+w,y+r(-2,2))
    c.lineWidth=r(.4,1.27)
    c.strokeStyle=r()<.59?'#6d2f1162':'#eec07c89'
    c.stroke()
  }
}

// A scoured stainless pan catches amber oil at its lowest points. Pools
// spread from each serving. They dry towards the rolled sides of the tray.
function pan(c,W,H) {
  const r=rng(192817)
  const metal=c.createLinearGradient(0,0,W*.74,H)
  for(const [t,h] of [[0,'#807666'],[.191,'#b8b296'],[.353,'#cecab3'],[.64,'#aaa189'],[1,'#d3c7ac']]){
    metal.addColorStop(t,h)
  }
  c.fillStyle=metal
  c.fillRect(0,0,W,H)
  for(let i=0;i<821;i++){
    const x=r(-70,W),y=r(0,H)
    c.strokeStyle=r()<.51?'#39332627':'#f2efe538'
    c.lineWidth=r(.3,.91)
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+r(14,154),y+r(-2.2,2.2))
    c.stroke()
  }
  for(let j=0;j<2;j++){
    const x=W*(.246+.467*j),y=H*(.451+.091*j)
    const wash=c.createRadialGradient(x,y,0,x,y,H*.579)
    wash.addColorStop(0,'#381907e1')
    wash.addColorStop(.46,'#5e3515d1')
    wash.addColorStop(.77,'#8d4a1b7c')
    wash.addColorStop(1,'#96511100')
    c.fillStyle=wash
    c.fillRect(0,0,W,H)
    for(let i=0;i<24;i++){
      const u=x+r(-.126,.126)*W,v=y+r(-.247,.213)*H
      const a=r(7,42),b=r(4,27)
      c.fillStyle=r()<.533?'#64301363':'#aa561365'
      c.beginPath()
      for(let k=0;k<=43;k++){
        const rad=k*TAU/43,edge=1+.127*sin(rad*3+u)+.104*sin(rad*6+v)+r(-.043,.043)
        const A=u+Math.cos(rad)*a*edge,B=v+sin(rad)*b*edge
        k?c.lineTo(A,B):c.moveTo(A,B)
      }
      c.closePath()
      c.fill()
      c.lineWidth=.67
      c.strokeStyle='#451c0466'
      c.stroke()
    }
  }
  for(let k=0;k<613;k++){
    const x=r(4,W-5),y=r(8,H-7),a=r(.023,1)**3*4.4+.43,b=a*r(.57,1.23),t=r(-1.5,1.45)
    patch(c,x,y,a,b,t,r()<.37?'#8a2f09a8':'#b3551778')
    patch(c,x-.336*a,y-b*.393,a*.379,b*.166,t,'#ffd99bc3')
  }
  for(let i=0;i<4;i++){
    c.strokeStyle=['#847b6e','#e7dcbf','#99886d','#b4aa83'][i]
    c.lineWidth=r(.52,1.64)
    const inset=3+i*2.47
    c.beginPath()
    c.roundRect(inset,inset,W-2*inset,H-2*inset,12-i)
    c.stroke()
  }
}

export function deliSwatches(f) {
  const index=(key,paint,widthPx,heightPx,bg)=>f.w.labels.push({
    key:'cooked/serving/'+key,label:key,kind:'vector',w:1,h:1,paint,widthPx,heightPx,bg,fg:bg
  })-1
  return {
    goose:index('卤皮',skin,512,352,0xa34411),
    beef:index('牛腱',shank,360,336,0x975033),
    bean:index('豆干',bean,224,218,0xa94f23),
    pan:index('钢盘',pan,352,248,0xb4a78c)
  }
}
