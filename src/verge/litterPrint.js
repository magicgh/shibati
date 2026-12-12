import { addCard, cardUV } from '../inkAtlas.js'
import { jot } from '../handwriting.js'
import { M, cos, rng, sin, TAU } from '../math.js'

// One sheet. The old writing survives in the folds. Never allocate
// a new tile when scraps change with the market season.
const key='cq5/litter'
const grounds=[0xd8d0ad,0xc8945c,0x932b22,0xbcb39d,0xc9ae7c,0xa62e1d,
  0xdfd6be,0xbfcfc8,0xdbceb2,0xde9977,0xc9c1ac,0x9f7c52]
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
  // Street food, the former bus terminus, the cassette hall and the
  // neighbourhood alteration shops leave quite different pieces of paper.
  function cup(){
    const ink='#285c6d'
    box(0,4,96,2,ink);box(0,91,96,8,ink)
    for(let i=-1;i<=5;i++){
      g.save();g.translate(i*21,77)
      draw('M-14 2Q-12 -12 9 -15Q0 -8 3 2Q16 17 26 4L23 13L-14 13Z','#54838b')
      draw('M-13 11Q1 4 5 8L16 10',ink,1.2)
      spot(9,-7,3,4,'#54838b')
      g.restore()
    }
    for(let j=0;j<2;j++){
      type('清凉一夏',24+48*j,36,24,18,ink)
      draw('M'+(10+j*48)+' 49h28',ink,.74)
    }
    for(let k=0;k<17;k++)spot(r(0,96),r(0,29),r(.21,1.83),r(.7,6.3),'#96662d57')
  }
  function bus(){
    const col='#165358'
    for(let i=0;i<9;i++)for(let j=0;j<7;j++){
      spot(i*12+6,j*16+8,8,5,'#50797418',.5)
    }
    box(0,23,96,2,col)
    box(0,90,96,1.3,col)
    for(let i=0;i<5;i++)box(13+i*18,28,.65,55,col)
    type('重庆公交  客票',48,13,72,16,col)
    type('普通车',49,40,32,18,col)
    box(17,49,64,28,'#b2c7b7')
    type('壹 元',49,63,32,23,col)
    type('B 068472',48,99,72,13,rust)
    draw('M6 4L7 104H91V5Z',col,.88)
  }
  function sleeve(){
    const fresh='#346942'
    // Three consecutive sections of one long sleeve. The green
    // pinstripes continue through each junction.
    for(const y of [4,39,74]){
      for(const edge of [3.3,28.7])box(0,y+edge,96,1.44,fresh)
      box(0,y+6,96,.78,'#809259')
    }
    draw('M8 28Q36 16 88 13M19 25Q44 8 61 11',fresh,1.4)
    draw('M29 21Q49 20 58 29Q39 29 29 21ZM47 17Q58 8 70 12Q63 16 47 17ZM60 16Q77 16 84 26Q73 26 60 16Z',fresh)
    type('卫生筷',48,56,49,19,rust)
    type('请勿重复使用',48,91,74,14,fresh)
  }
  function cinema(){
    box(0,16,96,2,rust);box(7,92,83,.85,rust)
    for(let i=0;i<8;i++)box(81,3+i*15,.6,9,black)
    type('录像放映',41,9,55,10,rust)
    type('入场券',41,40,67,29,rust)
    type('当日有效',42,67,44,12,rust)
    type('No.15627',39,100,60,13,blue)
    for(let i=0;i<3;i++)type('存根联'[i],88,29+i*18,12,13,black)
    g.beginPath();g.arc(16,89,21,0,TAU);g.strokeStyle='#a41b197a';g.lineWidth=2;g.stroke()
  }
  function claim(){
    type('取 件 凭 单',49,13,78,14,blue)
    for(let j=0;j<4;j++)box(5,26+j*21,86,.8,'#596a75')
    box(31,25,.75,63,blue)
    for(const [i,s] of ['姓名','数量','单价'].entries())type(s,18,36+i*21,19,9,blue)
    pen('王',44,24,17,19,blue,355)
    pen('二',52,47,22,14,blue,987)
    pen('五角',39,68,37,20,blue,914)
    type('NO. 02731',48,100,49,9,rust)
  }
  function carton(){
    const ink='#6f3b23'
    draw('M8 32H43V86H8ZM28 21H76V60H50ZM13 31V16H19V32ZM32 16V30H37V16Z',ink,1.7)
    draw('M20 42v31h4V42h8L22 31L11 42ZM32 80H12V75H32Z',ink)
    type('小心轻放',65,69,51,14,ink)
    type('玻璃制品',65,83,44,8,ink)
    type('12 瓶装',40,99,48,9,ink)
    for(let i=0;i<18;i++)spot(r(0,96),r(2,107),r(.8,8),r(.9,3),'#59332136')
    box(0,12,96,2,ink)
  }
  for(const [k,paint] of [ruled,wrapper,pack,news,spice,sweet,cup,bus,sleeve,cinema,claim,carton].entries()){
    g.save()
    g.translate(k%3*96,Math.floor(k/3)*112)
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
addCard(key,288,448,proof)

export function printFragment(f,site,index,points,shade,u,v,s,t){
  const sheet=cardUV(site.signs??f.w.printed,key)
  if(!sheet){f.face(...points,M.cloth,grounds[index],shade);return}
  const [x,y,w,h]=sheet
  const uv=[x+w*(index%3*96+3+u*89)/287,y+h*((3-Math.floor(index/3))*112+3+v*105)/447,
    w*(s-u)*89/287,h*(t-v)*105/447]
  f.face(...points,M.sign,0xffffff,shade,uv)
}
