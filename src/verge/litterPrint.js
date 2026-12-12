import { addCard, cardUV } from '../inkAtlas.js'
import { jot } from '../handwriting.js'
import { M, cos, rng, sin, TAU } from '../math.js'

// One six-up sheet. The old writing survives in the folds. Never allocate
// a new tile when scraps change with the market season.
const key='cq5/litter'
const grounds=[0xd8d0ad,0xc8945c,0x932b22,0xbcb39d,0xc9ae7c,0xa62e1d]
const colour=n=>'#'+n.toString(16)
function proof(g){
  const r=rng(7881456)
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function draw(d,col,width=0){
    const p=new Path2D(d)
    if(width){g.strokeStyle=col;g.lineWidth=width;g.stroke(p)}
    else {g.fillStyle=col;g.fill(p)}
  }
  function spot(x,y,w,h,ink,a=0){
    g.fillStyle=ink;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()
  }
  function type(s,x,y,w,h,col){
    g.font='bold '+h+'px "Noto Serif CJK SC",serif'
    g.textAlign='center';g.fillStyle=col;g.textBaseline='middle';g.fillText(s,x,y,w)
  }
  function pen(s,x,y,w,h,ink,seed){jot(g,s,x,y,w,h,ink,'pen',seed,.003)}
  const black='#302615',blue='#293843',rust='#822c20',gold='#cb974f'
  function ruled(){
    for(let j=0;j<7;j++)box(0,10+j*15,96,.54,'#68767b')
    box(12,0,.77,112,'#a85a51')
    box(0,8,96,.7,'#a85a51')
    pen('鸡蛋 六个',18,12,66,13,blue,521)
    pen('盐 一袋',15,28,57,13,blue,865)
    pen('白糖 二两',20,42,61,14,blue,317)
    pen('姜 蒜',22,60,43,13,blue,64)
    draw('M17 48Q47 46 81 49L65 50L72 47M18 49L58 51',blue,.91)
    draw('M64 74Q86 76 65 95Q59 98 61 90Q65 82 80 78',rust,1.3)
    spot(14,103,5,2.2,'#352a1988')
  }
  function wrapper(){
    draw('M7 7H90V105H7ZM11 11H86V101H11Z','#8f3419',1.5)
    for(let j=13;j<98;j+=13)draw('M5 '+j+'l4 4 -4 4 -4 -4z','#842c1a')
    for(let i=0;i<12;i++)spot(r(13,75),r(4,107),r(3,24),r(1,19),'#5e390d31',r(-1,1))
    draw('M12 56Q40 64 80 53M7 58Q37 61 53 58',rust,.95)
    type('芝 麻 烧 饼',48,28,64,16,rust)
    pen('甜 二个',19,37,56,20,black,1582)
    pen('咸 一个',21,60,53,19,black,183)
    draw('M29 41Q15 39 18 52Q23 63 35 55Q45 43 30 41',black,1.3)
  }
  function pack(){
    // Worn reverse face of a soft packet, with the brand side against stone.
    for(const x of [6,8,87,89])box(x,2,1,108,gold)
    box(0,13,96,3,gold)
    box(0,20,96,1,gold)
    for(let i=0;i<3;i++){
      g.save();g.translate(i*4,i*2)
      draw('M3 61Q19 49 27 54L39 45L47 44L64 33L74 41L86 40L97 52M4 69Q21 75 36 62L58 50L81 49L96 57',gold,.72)
      g.restore()
    }
    for(let i=0;i<6;i++)box(r(29,45),61+2*i,r(14,29),.75,'#c99769')
    box(0,80,96,27,'#752116')
    box(0,79,96,1.5,gold)
    box(0,104,96,2,gold)
    type('吸烟有害健康',48,92,75,12,'#edcf9b')
    type('烤烟型   20支',48,27,57,7,'#e6bd7a')
    draw('M10 16L18 48L9 62L8 52L6 67L4 36ZM72 93L79 72L80 84L87 86L84 87L92 100Z','#eec69b52')
  }
  function news(){
    box(0,9,96,1.4,'#555045')
    type('夜班车加开班次',48,20,78,12,black)
    box(2,28,92,.8,black)
    const words=['据悉近日客流增加','夜班公交增开班次','车站将有人员引导','乘客可在路口等候','服务时间适当延长','车票仍按原价发售','沿途停靠站点不变']
    for(let k=0;k<2;k++)for(let i=0;i<14;i++){
      type(words[(i+k*5)%7],24+k*46,34+i*5.65,39,4.6,'#37332c')
    }
    box(47,32,.7,80,'#6c5949')
    draw('M29 0L14 36L19 72L29 67L47 22L90 21L65 9Z','#dbc79d65')
  }
  function spice(){
    for(let i=0;i<14;i++)spot(r(48,101),r(45,111),r(4,32),r(1,16),'#6e3f1830',r(-1,1))
    pen('花椒面',17,25,58,21,black,1953)
    pen('一两',30,60,45,22,black,774)
    draw('M14 52Q32 54 85 46',black,.76)
    draw('M56 65Q71 41 82 65Q88 87 53 88Q38 85 40 74Q41 62 62 54',rust,.87)
    for(let i=0;i<39;i++)spot(r(57,94),r(57,87),r(.25,1.8),r(.46,1.46),'#6329126e')
  }
  function sweet(){
    for(let i=0;i<14;i++)box(2+7*i,2,3,108,'#cc773347')
    box(0,25,96,4,'#dcb06e');box(0,77,96,4,'#dcb06e')
    for(let k=0;k<8;k++){
      const a=k*TAU/8
      spot(45+23*cos(a),54+19*sin(a),16,8,'#efcf8bc9',a)
    }
    spot(45,53,25,23,'#eac889')
    pen('麦芽糖',18,42,53,20,rust,4639)
    for(let i=0;i<18;i++)box(i*5.6,0,2,15,'#8a191d55')
  }
  for(const [k,paint] of [ruled,wrapper,pack,news,spice,sweet].entries()){
    g.save()
    g.translate(k%3*96,k<3?0:112)
    g.beginPath();g.rect(0,0,96,112);g.clip()
    box(0,0,96,112,colour(grounds[k]))
    paint()
    const dx=r(31,65),dy=r(-21,27)
    g.save();g.translate(dx,0)
    draw('M2 0L'+dy+' 92L3 112L'+(dy-5)+' 86Z','#3b220f35')
    draw('M4 0L'+(dy+5)+' 99L3 112L'+dy+' 88Z','#fffae443')
    g.restore()
    for(let j=0;j<201;j++)spot(r(0,96),r(0,112),r(.17,1.8),r(.18,.89),j%3===0?'#ffefbb5b':'#40281230',r(-1,1))
    for(let j=0;j<8;j++)spot(r(3,97),r(2,111),r(4,28),r(.34,1.1),'#ffeed656',r(-1,1))
    g.restore()
  }
}
addCard(key,288,224,proof)

export function printFragment(f,site,index,points,shade,u,v,s,t){
  const sheet=cardUV(site.signs??f.w.printed,key)
  if(!sheet){f.face(...points,M.cloth,grounds[index],shade);return}
  const [x,y,w,h]=sheet
  const uv=[x+w*(index%3*96+3+u*89)/287,y+h*((index<3?112:0)+3+v*105)/223,
    w*(s-u)*89/287,h*(t-v)*105/223]
  f.face(...points,M.sign,0xffffff,shade,uv)
}
