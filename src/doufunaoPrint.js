import { addCard, cardUV } from './inkAtlas.js'
import { jot } from './handwriting.js'
import { chopped, curdSkin, pulledChicken, spot } from './doufunaoLayers.js'
import { rng, PI, TAU, cos, sin, sqrt } from './math.js'

// Printed on the street's shared atlas. Only the grime, worn lettering and
// the bottom layers inside the food containers are flat artwork.
const widthPx=716,heightPx=1074
const tiles={
  banner:[4,4,438,185],vinegar:[450,4,126,56],soy:[450,67,126,56],
  pepper:[450,132,126,52],salt:[584,132,126,52],bowl:[584,4,126,118],
  jacket:[4,198,706,168],oil:[5,374,226,226],soup:[242,374,226,226],beans:[479,374,226,226],
  onion:[5,608,226,226],garlic:[242,608,226,226],pickle:[479,608,226,226],
  dressed:[5,842,226,226],curd:[242,842,226,226],whey:[479,842,226,109],
  chicken:[479,959,226,109]
}
const key='doufunao:stall'

function paper(ctx,w,h,r){
  const cloth=ctx.createLinearGradient(0,0,w,h)
  cloth.addColorStop(0,'#ad9f7c');cloth.addColorStop(.27,'#ede4c8')
  cloth.addColorStop(.61,'#dcd7bf');cloth.addColorStop(1,'#cbc2a2')
  ctx.fillStyle=cloth;ctx.fillRect(-2,-2,w+4,h+4)
  for(const y of [6,9,h-12,h-9]){
    ctx.fillStyle=y===6||y===h-12?'#1e5b6b':'#a63223'
    ctx.fillRect(0,y,w,1.5)
  }
  for(let j=0;j<5;j++){
    const x=r(4,405),y=r(19,h-5)
    for(let i=0;i<29;i++){
      const scale=r(.2,2)
      spot(ctx,x+r(-12,11),y+r(-9,10),scale*2,scale,r(-2,1),'rgba(120,50,15,.25)')
    }
  }
  ctx.save()
  ctx.translate(87,23);ctx.rotate(-.031)
  jot(ctx,'豆',4,-1,97,142,'#1a1713','pen',12,.02,'pen')
  jot(ctx,'腐',108,3,108,143,'#191410','pen',77,.02,'pen')
  jot(ctx,'脑',218,-2,116,135,'#1f1a14','pen',360,.02,'pen')
  ctx.restore()
  ctx.save()
  ctx.translate(16,39);ctx.rotate(-.072)
  ctx.strokeStyle='#923123';ctx.lineWidth=1.8;ctx.strokeRect(0,0,62,120)
  jot(ctx,'麻',3,4,57,60,'#98261c','pen',44,.02,'pen')
  jot(ctx,'辣',5,60,55,57,'#a42619','pen',17,.02,'pen')
  ctx.restore()
  // Fray, a reverse crease, and the coarse warp of a repurposed sack.
  for(let i=0;i<w;i+=2){
    ctx.fillStyle=i%6?'#50462b10':'#f2ebcf27'
    ctx.fillRect(i,0,.82,h)
  }
  for(let i=0;i<h;i+=3){
    ctx.fillStyle='#49362310';ctx.fillRect(0,i,w,.84)
  }
  for(const y of [48,117]){
    ctx.fillStyle='#70442a35';ctx.fillRect(0,y,w,1.3)
    ctx.fillStyle='#fffde851';ctx.fillRect(0,y+2,w,.98)
  }
  for(let i=0;i<240;i++){
    ctx.fillStyle=i%3?'#d0c3a356':'#7b4f31b0'
    ctx.fillRect(r(0,w),r(h-22,h),r(.5,2.6),r(.42,1.6))
  }
}

function ovalFlower(ctx,x,y,size,pigment){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size*(.988+.046*sin(x)));ctx.rotate(.116*cos(x))
  ctx.strokeStyle=pigment;ctx.lineWidth=1.9
  for(let i=0;i<10;i++){
    ctx.rotate(PI/5)
    ctx.beginPath()
    ctx.moveTo(-3,6);ctx.bezierCurveTo(-21,38,2,i%2?52:42,5,12)
    ctx.stroke()
    spot(ctx,0,17,2,8,.14,pigment)
  }
  spot(ctx,0,0,6,6,0,pigment)
  ctx.restore()
}
function jacket(ctx,w,h,r){
  const paint=ctx.createLinearGradient(0,0,w,0)
  for(const [offset,color] of [[0,'#7c1b14'],[.12,'#b13722'],[.28,'#c84b32'],
    [.34,'#e66740'],[.41,'#be402b'],[.52,'#a92a19'],[.7,'#c4472a'],[.91,'#a83923'],[1,'#851811']]){
    paint.addColorStop(offset,color)
  }
  ctx.fillStyle=paint;ctx.fillRect(-3,-3,w+6,h+6)
  for(const y of [9,15,151,157]){
    ctx.fillStyle=y===9||y===151?'#f3bf68':'#7a2017';ctx.fillRect(0,y,w,2)
  }
  for(const x of [81,187,395,517,651]){
    ovalFlower(ctx,x,74+13*sin(x),x===395?1.28:.89,'#dfae67')
    spot(ctx,x-24,117,23,4,.29,'#ddb75a')
    spot(ctx,x+26,115,28,5,-.55,'#e3bd76')
  }
  // A tension seam runs behind the worn thermos decal.
  ctx.fillStyle='#6f251d';ctx.fillRect(4,0,3,h)
  ctx.fillStyle='#eb9c68';ctx.fillRect(8,0,1,h)
  ctx.save();ctx.translate(243,44);ctx.rotate(-.057)
  ctx.fillStyle='#a69d73';ctx.fillRect(-3,-3,110,81)
  ctx.fillStyle='#cdc29d';ctx.fillRect(0,0,104,75)
  ctx.strokeStyle='#752517';ctx.lineWidth=1.4;ctx.strokeRect(5,5,94,65)
  jot(ctx,'不锈钢',20,8,64,20,'#3b3430','pen',1298,.011,'pen')
  jot(ctx,'保温桶',10,30,83,33,'#922219','pen',7118,.015,'pen')
  ctx.restore()
  for(let i=0;i<380;i++){
    const x=r(-3,w+3),y=i<223?r(103,h+8):r(-8,h)
    ctx.fillStyle=i%3?'#936046':'#513f36'
    const s=r(.16,1.6)
    for(let j=0;j<6;j++){
      const a=x+r(-6,6)*s,b=y+r(-2,2)*s,d=r(.6,6)*s,l=r(.4,3.2)*s
      ctx.fillStyle=i%4?'#654835b0':'#efbe8580';ctx.fillRect(a,b,d,l)
      ctx.fillStyle=j%3?'#a19a85b3':'#dedacc7a';ctx.fillRect(a+.47,b+.53,d*.85,l*.58)
    }
  }
  for(let j=0;j<109;j++){
    ctx.fillStyle=j%3?'#291f172c':'#fff9df38'
    ctx.fillRect(r(0,w),r(0,h),r(4,18),r(.3,1.2))
  }
}

// A thumb-worn gold-on-red Baoning label and the yellow paper of the
// Chongqing soy sauce. The two bottles reuse the existing condiment tiles.
function bottleLabel(ctx,name,w,h,r){
  const red=name==='vinegar'
  const dark=red?'#811814':'#9d3018',gold=red?'#eabe5a':'#e2aa1c'
  ctx.fillStyle=red?'#ad2315':'#eac831'
  ctx.fillRect(-2,-2,w+4,h+4)
  for(const x of [1,w-20]){
    ctx.fillStyle=red?'#952110':'#c87a1c';ctx.fillRect(x,0,19,h)
    if(!red){
      ctx.fillStyle='#a62519';ctx.fillRect(x+4,0,7,h)
      ctx.fillStyle='#f7e8ab';ctx.fillRect(x+4,0,1,h)
    }
    for(let j=0;j<10;j++){
      ctx.fillStyle=red?'#eec587':'#ffeda5'
      ctx.fillRect(x+4,11+j*2,r(6,11),.49)
    }
  }
  if(red){
    for(const y of [2,5,45,53]){
      ctx.fillStyle=gold;ctx.fillRect(0,y,w,1.1)
    }
    for(let i=0;i<12;i++){
      const x=25+i*6.7
      ctx.strokeStyle='#e7b86188';ctx.lineWidth=.47
      ctx.beginPath();ctx.arc(x,6,2.94,0,PI);ctx.stroke()
      ctx.beginPath();ctx.arc(x,44,2.8,PI,TAU);ctx.stroke()
    }
    ctx.fillStyle='#f0cc6c'
    ctx.fillRect(39,10,49,7)
    jot(ctx,'保宁牌',46,10,36,6,dark,'paint',419,.024,'paint')
    jot(ctx,'保宁醋',26,18,76,22,'#5b1a12','paint',96,.047,'paint')
    jot(ctx,'保宁醋',25,17,76,22,'#ffde7a','paint',96,.031,'paint')
    jot(ctx,'酿造食醋',46,46,34,6,'#fff0bc','pen',155,.021,'pen')
    ctx.fillStyle='#f4e2bc';ctx.fillRect(6,34,15,9)
    ctx.fillStyle='#2d251a'
    for(let i=0;i<9;i++)ctx.fillRect(7+i*1.5,35,r(.31,1.16),7)
  }else{
    ctx.beginPath()
    ctx.moveTo(39,8);ctx.lineTo(44,2);ctx.lineTo(84,2)
    ctx.lineTo(89,8);ctx.lineTo(84,14);ctx.lineTo(44,14)
    ctx.closePath();ctx.fillStyle='#b1261b';ctx.fill()
    ctx.strokeStyle='#fff2bc';ctx.lineWidth=.93;ctx.stroke()
    jot(ctx,'黄花园',46,3,36,10,'#faf2d6','paint',331,.036,'paint')
    jot(ctx,'鲜味',34,15,57,15,'#281e13','paint',971,.033,'brush')
    jot(ctx,'生抽',36,29,56,15,'#281e13','paint',173,.033,'brush')
    ctx.fillStyle=dark;ctx.fillRect(38,46,53,6)
    jot(ctx,'酿造酱油',43,46,43,5,'#fbdf8b','pen',668,.033,'pen')
  }
  for(let j=0;j<80;j++){
    const y=j%2?r(0,3):r(h-3,h)
    spot(ctx,r(1,w),y,r(.28,3.3),r(.13,.93),r(-.42,.45),j%3?'#51311666':'#fff1c3a1')
  }
  for(let i=0;i<9;i++)spot(ctx,r(6,w-7),r(4,h-4),r(.24,1.19),r(.55,3),.25,'#64270f41')
}

function condiment(ctx,name,w,h,r){
  if(name==='bowl'){
    ctx.fillStyle='#ede2c8';ctx.fillRect(-2,-2,w+4,h+4)
    ctx.fillStyle='#a94833'
    for(const y of [5,10,100,104])ctx.fillRect(-2,y,w+4,1.7)
    ovalFlower(ctx,69,49,.96,'#bc3928')
    spot(ctx,41,86,21,5,.45,'#ac412b')
    spot(ctx,90,84,19,6,-.58,'#8b2e1b')
    return
  }
  if(name==='vinegar'||name==='soy')return bottleLabel(ctx,name,w,h,r)
  ctx.fillStyle='#e9dbb9'
  ctx.fillRect(-2,-2,w+4,h+4)
  ctx.strokeStyle=name==='pepper'?'#862315':'#243839'
  ctx.lineWidth=1.6;ctx.strokeRect(3,3,w-6,h-6)
  const label=name==='pepper'?'花椒面':'味精'
  jot(ctx,label,14,7,w-28,h-16,'#201b17','pen',81+label.charCodeAt(0),.011,'pen')
  for(let i=0;i<7;i++)spot(ctx,r(3,w),r(0,11),r(1,7),r(.7,3),1,'#5a2a153e')
}

function pool(ctx,w,h,r,kind){
  const broth=kind==='soup',beans=kind==='beans'
  ctx.translate(w/2,h/2)
  const layer=ctx.createRadialGradient(9,-5,1,0,0,w*.51)
  const colors=beans?['#99641a','#a26c24','#613715']:broth?
    ['#8f3315','#db6320','#b43507']:['#812207','#85150a','#400f06']
  layer.addColorStop(0,colors[0]);layer.addColorStop(.76,colors[1]);layer.addColorStop(1,colors[2])
  ctx.fillStyle=layer;ctx.fillRect(-117,-117,234,234)
  if(beans){
    for(let i=0;i<540;i++){
      const a=i*2.39996,d=108*sqrt(i/540),x=cos(a)*d+r(-2.7,2.7),y=sin(a)*d+r(-2.9,2.9)
      const s=r(3.4,6.7),t=r(-2,2)
      spot(ctx,x,y,s,s*.9,t,'#543019')
      spot(ctx,x,y-1.2,s*.91,s*.82,t,i%3?'#ac681d':'#cf8c28')
      spot(ctx,x-1,y-2,s*.63,s*.55,t,i%2?'#de9c33':'#c78627')
      spot(ctx,x-2,y-3,s*.27,s*.15,t,'#ffdc8a')
    }
    return
  }
  for(let i=0;i<460;i++){
    const t=r(0,TAU),d=109*sqrt(r()),x=cos(t)*d,y=sin(t)*d
    const a=r(.09,1)**3
    ctx.lineWidth=r(.6,1.6)
    ctx.strokeStyle=broth?'#ffa3247c':'#e1540b6e'
    ctx.beginPath();ctx.arc(x,y,a*12+1,t+.72,t+4.2);ctx.stroke()
    spot(ctx,x,y,a*11+1,a*9+1,t,broth?(i%3?'#f7ae224a':'#81140696'):'#4511067a')
    spot(ctx,x-a*5,y-a*4,a*2,.67,t,'#ffe5b852')
  }
  for(let i=0;i<287;i++){
    const a=r(0,TAU),d=r(1,109),hue=i%5?'#2a1408':'#f2a63e'
    spot(ctx,cos(a)*d,sin(a)*d,r(.43,3.1),r(.36,1.96),a,hue)
  }
}

function paint(ctx){
  const random=rng(3156775)
  for(const [name,[x,y,w,h]] of Object.entries(tiles)){
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(-2,-2,w+4,h+4);ctx.clip()
    if(name==='banner')paper(ctx,w,h,random)
    else if(name==='jacket')jacket(ctx,w,h,random)
    else if(name==='oil'||name==='soup'||name==='beans')pool(ctx,w,h,random,name)
    else if(name==='onion'||name==='pickle'||name==='garlic')chopped(ctx,w,h,random,name)
    else if(name==='whey'||name==='chicken'){
      ctx.scale(1,h/226)
      if(name==='chicken')pulledChicken(ctx,random)
      else curdSkin(ctx,w,226,random,name)
    }else if(name==='curd'||name==='dressed')curdSkin(ctx,w,h,random,name)
    else condiment(ctx,name,w,h,random)
    ctx.restore()
  }
}
const page={key,widthPx,heightPx,w:.638,h:.274,label:'豆腐脑',kind:'vector',bg:0xcfc5a8,fg:0x352724,paint}
addCard(key,widthPx,heightPx,paint)

export function cartInk(f,signs){
  let sheet=cardUV(signs??f.w.printed,key)
  if(!sheet){
    if(signs)return null
    let id=f.w.labels.indexOf(page)
    if(id<0)id=f.w.labels.push(page)-1
    sheet=[id,0,1,1]
  }
  const [u,v,W,H]=sheet
  return (name,a=0,b=0,c=1,d=1)=>{
    const [x,y,w,h]=tiles[name]
    return [u+W*(x+w*a)/widthPx,v+H*(1-(y+h-h*b)/heightPx),W*w*c/widthPx,H*h*d/heightPx]
  }
}
