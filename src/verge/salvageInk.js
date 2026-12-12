import {rng,TAU,cos,sin} from '../math.js'
import {jot} from '../handwriting.js'
import {card,ink} from '../brands/print.js'

// Six salvaged kitchen labels are cut from different kinds of paper.
// The other four islands are shared by woven baskets, newsprint and stove tins.
const W=384,H=288
const windows=[
  ...Array.from({length:6},(_,i)=>[88*(i%3),56*Math.floor(i/3),88,56]),
  [264,0,120,120],[0,112,192,176],[192,120,192,92],[192,212,192,76]
]
const scraps=[
  ['老陈醋','#ddc69a','#39262a'],['花椒油','#ca7050','#291c19'],
  ['酸梅汤','#e2dfc4','#244562'],['菜籽油','#dbc179','#59292a'],
  ['白醋','#9eafb0','#202532'],['红油','#ebdcb4','#5f1d0e']
]
function fill(ctx,col,x,y,w,h){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function flecks(ctx,r,w,h,n){
  for(let i=0;i<n;i++){
    fill(ctx,i%2?'#f3e0ab39':'#20170e3b',r(0,w),r(0,h),r(.26,2.1),r(.31,1.6))
  }
}
function ellipse(ctx,x,y,rx,ry,c){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=c;ctx.fill()
}
function scrawl(ctx,i,W,H,r){
  const [text,base,ink]=scraps[i]
  fill(ctx,base,0,0,W,H)
  if(i===0||i===2){
    for(let j=0;j<5;j++)fill(ctx,i?'#1c5c8c44':'#a3322442',0,8+j*11,W,.77)
    fill(ctx,'#c03c3660',11,0,.89,H)
  }else if(i===1||i===4){
    ctx.strokeStyle=i===4?'#2e476f7f':'#842b2370'
    ctx.lineWidth=1.4;ctx.strokeRect(5,5,W-10,H-10)
    ctx.lineWidth=.7;ctx.strokeRect(8,8,W-16,H-16)
  }else{
    fill(ctx,'#7a55283c',r(17,31),0,r(4,7),H)
    fill(ctx,'#fff4c449',r(65,70),0,1.4,H)
  }
  const hand=['pen','brush','pen','paint','pen','brush'][i]
  jot(ctx,text,r(9,13),r(11,15),r(63,68),r(25,33),ink,hand,3546+i*3833,.006,hand)
  for(let j=0;j<19;j++){
    ellipse(ctx,j%2?r(0,7):r(W-7,W),r(0,H),r(.6,7),r(1,5),'#60341636')
  }
  flecks(ctx,r,W,H,145)
}
// The black holes in an exhausted briquette have an ochre crumbly lip,
// deep lower edge and a little grey daylight along the chipped upper rim.
function coal(ctx,i,W,H,r){
  fill(ctx,'#a77953',0,0,W,H)
  const ramp=ctx.createRadialGradient(57,71,8,61,61,60)
  ramp.addColorStop(0,'#685141');ramp.addColorStop(.81,'#a07554')
  ramp.addColorStop(.91,'#d2ab7d');ramp.addColorStop(1,'#71553f')
  fill(ctx,ramp,0,0,W,H)
  flecks(ctx,r,W,H,2200)
  for(let b=0;b<4;b++)for(let a=0;a<4;a++){
    if((a===0||a===3)&&(b===0||b===3))continue
    const x=(a-1.5)*26+60+r(-1,1),y=(b-1.5)*26+60+r(-1,1),k=r(8.25,9.45)
    ellipse(ctx,x-.5,y+.8,k+2,k+2.4,'#e9c89d8f')
    ellipse(ctx,x,y,k+1,k+1,'#643724')
    ellipse(ctx,x,y,k,k,'#1d1917')
    ellipse(ctx,x+.21,y-.64,k*.83,k*.86,'#100f10')
    for(let j=0;j<20;j++){
      const t=r(0,TAU),d=k+r(-.75,2.2)
      fill(ctx,j%3?'#a06a4f93':'#21161596',x+d*cos(t),y+d*sin(t),r(.6,2),r(.4,2))
    }
  }
  for(let j=0;j<3;j++){
    ctx.strokeStyle='#3d2a2187';ctx.lineWidth=r(.6,1.2);ctx.beginPath()
    ctx.moveTo(0,j*47)
    for(let k=1;k<=8;k++)ctx.lineTo(k*8+r(-2,2),j*47+r(-5,5)+k*3)
    ctx.stroke()
  }
}
function news(ctx,i,W,H,r){
  fill(ctx,'#d5c9ad',0,0,W,H)
  fill(ctx,'#4e493e',6,22,180,1.4)
  ctx.fillStyle='#3a3932';ctx.font='bold 15px "Noto Serif CJK SC",serif'
  ctx.fillText('市民生活',8,18,72)
  ctx.font='10px "Noto Serif CJK SC",serif';ctx.fillText('老街巷里的烟火',103,17,72)
  const copy=['过了路口便是长长的梯坎','几位街坊坐在门边聊着天','上午的菜市场已经热闹起来',
    '在旁边摆着的小摊上还有','从南岸运过来的时令蔬菜','巷子上下家家户户都熟悉',
    '夏天一到院坝里就很凉快','树荫下的人们已经摆开了','竹椅小凳和一壶新泡的茶']
  ctx.font='4.15px "Noto Serif CJK SC",serif'
  for(let k=0;k<4;k++){
    if(k)fill(ctx,'#57564e91',4+k*46,28,.6,H-31)
    ctx.fillStyle='#373b35'
    for(let j=0;j<23;j++){
      if((k===1||k===2)&&j<11)continue
      const t=copy[(k*7+j)%copy.length]
      ctx.fillText(t,6+k*46,32+j*6.15,(j+3*k)%6===1?r(21,34):42)
    }
  }
  // An irregular riverside skyline, printed as a coarse halftone.
  fill(ctx,'#ada793',52,28,88,51)
  for(let j=0;j<17;j++){
    const x=52+j*5,h=r(8,30)
    fill(ctx,j%2?'#534f44':'#7c7867',x,64-h,5,h)
    for(let k=0;k<h-4;k+=4)fill(ctx,'#d4cfac',x+.5,65-h+k,1.6,2)
    fill(ctx,'#615d5270',x,65,r(2,4),r(1,11))
  }
  fill(ctx,'#34372e',56,56,79,1.3)
  ctx.strokeStyle='#46463d';ctx.lineWidth=.86;ctx.beginPath()
  ctx.moveTo(56,56);ctx.quadraticCurveTo(90,19,132,56);ctx.stroke()
  ctx.fillStyle='#363431';ctx.font='bold 9px "Noto Serif CJK SC",serif'
  ctx.fillText('两江边上的夏天',56,90,81)
  for(let j=0;j<111;j++)fill(ctx,'#fff6d219',4,23+j*1.35,183,.45)
  fill(ctx,'#4c403229',89,0,3,H);fill(ctx,'#fff8d65e',92,0,2,H)
  flecks(ctx,r,W,H,1010)
}
function wicker(ctx,i,W,H,r){
  fill(ctx,'#2c1d13',0,0,W,H)
  for(let x=0;x<W;x+=12){
    fill(ctx,'#93663c',x+1,0,8,H);fill(ctx,'#c7a069',x+1,0,1.5,H)
  }
  for(let y=-1,j=0;y<H+5;y+=6,j++){
    for(let x=(j%2)*12-24;x<W;x+=24){
      const h=r(4.1,5.8),b=y+r(-.74,.74)
      const g=ctx.createLinearGradient(x,b,x+22,b)
      g.addColorStop(0,'#4f321b');g.addColorStop(.24,'#a67240')
      g.addColorStop(.5,j%3?'#cfa265':'#b18d54');g.addColorStop(.8,'#926438')
      g.addColorStop(1,'#482d18')
      fill(ctx,g,x,b,21,h);fill(ctx,'#ffdfa34c',x+3,b,15,.86)
      fill(ctx,'#472e1d39',x+1,b+h*.7,19,1)
    }
  }
  flecks(ctx,r,W,H,520)
}
function rust(ctx,i,W,H,r){
  fill(ctx,'#7f725e',0,0,W,H)
  for(let j=0;j<132;j++){
    const x=r(0,W),y=r(0,H)
    fill(ctx,j%2?'#c49a711e':'#3b231834',x,y,r(.2,4),r(2,51))
    if(j%5===1){
      const rad=r(3,21)
      for(let k=0;k<48;k++){
        const phi=r(0,TAU),t=rad*r()
        ellipse(ctx,x+t*cos(phi),y+.52*t*sin(phi),r(.3,2.5),r(.4,2.6),
          k%3===1?'#9e411381':k%3===2?'#56291889':'#291c1584')
      }
    }
  }
  for(let j=0;j<48;j++){
    fill(ctx,j%2?'#352b253c':'#e6c68f31',r(0,W),r(0,H),r(1,31),r(.36,1.13))
  }
  flecks(ctx,r,W,H,1570)
}
const sheet=card('verge/salvage','巷口旧纸和旧器物',W,H,ctx=>{
  for(let i=0;i<windows.length;i++){
    const [x,y,w,h]=windows[i]
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    const draw=i<6?scrawl:[coal,news,wicker,rust][i-6]
    draw(ctx,i,w,h,rng(Math.imul(i,64543)^141991))
    ctx.restore()
  }
},0x847054)
export function patch(f,index,u=0,v=0,a=1,b=1){
  const [x,y,w,h]=windows[index]
  return ink(f,sheet,(x+2+u*(w-4))/(W-1),(H-y-h+2+v*(h-4))/(H-1),
    a*(w-4)/(W-1),b*(h-4)/(H-1))
}
