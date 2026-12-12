import { M, PI, TAU, min, max, cos, sin, rng } from './math.js'

// Original small-print illustrations for a neighbourhood grocer. The ink is
// drawn once, alongside the other signs, before the Three.js material loads.
// A single copy of each design wraps curved bottles and creased packets.
const labels = new Map()
const placement = new WeakMap()
const hex = c => '#' + c.toString(16).padStart(6,'0')
const paper=0xf4e7c2,red=0xaa2521,dark=0x423426

function art(id,label,widthPx,heightPx,bg,fg,draw){
  const key='provisions/'+id
  const paint=(ctx,W,H)=>{
    ctx.save()
    let seed=2836
    for(const ch of key)seed=Math.imul(seed,7887)^ch.charCodeAt(0)
    const rand=rng(seed)
    ctx.scale(W/200,H/200)
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=hex(c);ctx.fillRect(x,y,w,h)}
    const oval=(x,y,w,h,c,r=0)=>{
      ctx.beginPath()
      ctx.ellipse(x,y,w,h,r,0,TAU)
      ctx.fillStyle=hex(c)
      ctx.fill()
    }
    const curve=(path,c,n=0)=>{
      const v=new Path2D(path)
      if(n){
        ctx.strokeStyle=hex(c);ctx.lineWidth=n;ctx.lineJoin='round';ctx.lineCap='round'
        ctx.stroke(v)
      }else{ctx.fillStyle=hex(c);ctx.fill(v)}
    }
    const text=(str,x,y,w,h,c,italic=0,serif=false,edge)=>{
      ctx.save();ctx.translate(x,y)
      ctx.font='900 100px '+(serif?'"STKaiti","KaiTi","Noto Serif CJK SC",serif':'"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif')
      ctx.textAlign='center';ctx.textBaseline='middle'
      const m=ctx.measureText(str)
      ctx.scale(w/max(1,m.width),h/100)
      ctx.transform(1,0,-italic,1,0,0)
      if(edge){ctx.lineWidth=10;ctx.strokeStyle=hex(edge);ctx.strokeText(str,0,3)}
      ctx.fillStyle=hex(c);ctx.fillText(str,0,3);ctx.restore()
    }
    const rotate=(x,y,t,fn)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(t);fn();ctx.restore()
    }
    rect(0,0,200,200,bg)
    draw({rect,oval,curve,text,rotate,ctx,rand},label,bg,fg)
    // Inexpensive printing, chalk dust and small spots of missing ink.
    const g=ctx.createLinearGradient(0,155,200,90)
    for(const [d,s] of [[0,'#44221339'],[.12,'#a6723e14'],[.66,'#ffd58a0c'],[1,'#54271720']])g.addColorStop(d,s)
    ctx.fillStyle=g;ctx.fillRect(0,0,200,200)
    for(let j=0;j<340;j++){
      ctx.globalAlpha=rand(.035,.19)
      rect(rand(0,200),rand(0,200),rand(.4,2),rand(.3,1.6),j%3?0xffeabd:0x4e4237)
    }
    ctx.restore()
  }
  labels.set(id,{label,bg,fg,key,widthPx,heightPx,w:widthPx,h:heightPx,kind:'number',paint})
}

// The sign packer maps integer label IDs to real UV rectangles. The stock
// rebuilt during the day reuses the same packed rectangles without rebaking.
export function registerArt(f,signs){
  const lookup=new Map()
  for(const [id,card] of labels){
    if(signs){
      const packed=signs.cards?.get(card.key)
      if(packed){lookup.set(id,packed);continue}
      const found=signs.labels?.find(c=>c.key===card.key)
      if(found)lookup.set(id,[found.x/signs.width,found.y/signs.height,
        found.widthPx/signs.width,found.heightPx/signs.height])
    }else {
      const ix=f.w.labels.push({...card})-1
      lookup.set(id,[ix+.001,.001,.998,.998])
    }
  }
  placement.set(f.w,lookup)
}

export const colorOf=id=>labels.get(id).bg
export function ink(f,id,u=0,v=0,w=1,h=1){
  const tile=placement.get(f.w)?.get(id)
  if(!tile)return [M.cloth,colorOf(id)]
  const [x,y,dx,dy]=tile
  return [M.sign,0xffffff,[x+u*dx,y+v*dy,w*dx,h*dy]]
}
export function panel(f,id,x,y,z,w,h,s=1){
  const [m,c,uv]=ink(f,id)
  f.panel(x,y,z,w,h,m,c,s,uv)
}

// Grease-pencil price slips, inherited by loose product bins and rack fronts.
const pen={
  '0':'M30 37C14 63 17 94 42 90C66 86 91 16 60 11Q40 9 28 40',
  '1':'M27 34L56 10Q52 46 38 93',
  '2':'M17 37C24 20 52 1 67 15C88 33 23 70 11 89Q54 81 76 89',
  '3':'M20 30Q54 -1 69 14Q78 24 39 48Q82 33 71 65Q52 101 21 85',
  '4':'M48 11L9 64L77 57M63 23L45 92',
  '5':'M71 13L34 15L22 49C82 17 89 74 39 90Q21 95 13 77',
  '6':'M68 13Q43 9 21 59C8 95 47 103 66 67C75 46 56 30 23 59',
  '7':'M19 21L76 10Q44 52 33 92',
  '8':'M27 29C36 -3 83 9 69 33C59 49 19 59 20 80C27 104 73 80 66 64Q58 50 27 29',
  '9':'M63 44C24 82 13 43 35 20C48 6 75 9 68 37Q63 61 32 92',
  '.':'M49 81L45 88',
  '元':'M27 17Q57 12 78 14M12 39Q55 34 90 36M41 39Q36 75 9 89M63 36L57 79Q58 91 89 80L90 69',
  '斤':'M79 9Q48 18 28 16Q32 65 9 90M29 40L88 36M64 37Q62 70 60 94',
  '角':'M39 7Q29 21 12 34M30 20L68 14L48 35M17 36Q23 74 8 94M20 37L80 33L77 93L62 86M21 53L77 51M18 71L78 68M47 37L45 82',
  '冰':'M10 28L24 40M11 84L31 52M35 40L49 37Q42 63 22 78M59 7L56 92L43 82M92 24L66 45M59 38Q76 66 91 75',
  '糕':'M7 23L14 33M37 19L29 35M3 45L37 41M22 10L19 92M18 44L3 76M23 51L35 60M49 10L59 24M79 7L70 23M44 28L90 23M43 45L86 41M37 67L94 62M65 28L62 65M46 76L37 92M58 77L61 90M71 75L77 88M84 73L94 86',
  '糖':'M7 25L14 35M33 22L28 37M3 46L34 42M21 10L18 91M18 46L3 78M20 52L32 62M59 7L67 16M43 25L91 21M43 24Q42 77 28 93M53 36L84 33L81 59L52 61M45 49L94 44M68 23L65 69M51 72L52 93M52 72L83 69L81 90L53 91',
}
function write(a,word,x,y,w,h,col,n=6){
  const {ctx,curve,rand}=a
  const total=[...word].reduce((s,c)=>s+(c==='.'?.38:1),0)
  const cell=w/total
  let u=x
  for(const c of word){
    const span=c==='.'?.38*cell:cell
    ctx.save()
    ctx.translate(u+span*.5,y+h*.5+rand(-1.7,1.7))
    ctx.rotate(rand(-.076,.063))
    ctx.scale(min(cell,span*1.9)/100,h/100)
    ctx.translate(-47,-50)
    if(pen[c]){
      curve(pen[c],col,n)
      ctx.globalAlpha=.38;ctx.translate(-1.4,.7);curve(pen[c],col,n*.56)
      ctx.globalAlpha=1
    }
    ctx.restore()
    u+=span
  }
}
const rates=['3角','5角','1元','1.5元','2元','2.5元','3元','3.5元','4元','5元','6元','8元','10元','12元','15元','18元','22元']
for(const [index,str] of rates.entries()){
  art('price'+index,str,111,59,index%3===1?0xf1cf7e:0xe8e2c6,index%4===1?0x21335b:0x9b291b,(a,t,b,c)=>{
    const {curve,rect,rand}=a
    if(index%3){
      rect(5,8,188,2,0xce7956);rect(6,181,188,2,0xce7956)
      rect(9,15,2,169,0xd3875a);rect(189,15,2,169,0xd3875a)
    }else for(let i=0;i<5;i++)rect(0,29+i*38,200,.9,0xa99a74)
    write(a,t,21,24,161,148,c,6.8)
    if(index%2===0)curve('M70 180Q114 173 153 174',c,2.7)
    rect(rand(35,100),0,62,12,0xceb989)
  })
}

function river(a,y,fg,back){
  const {curve,rect}=a
  curve('M0 '+y+'l13 -13 8 2 16 -12 13 10 11 -3 11 9 18 -13 12 7 19 -25 13 13 13 -5 14 14 14 -4 25 10v22H0Z',back)
  for(let j=0;j<17;j++){
    const h=3+((j*11+12)%27)
    rect(8+j*11,y+4-h,8,h,fg)
  }
  rect(0,y+4,200,3,fg)
  for(const x of [43,143])rect(x,y-39,3,49,fg)
  curve('M0 '+(y-9)+' L45 '+(y-37)+' Q99 '+(y+9)+' 144 '+(y-37)+'L200 '+(y-9),fg,1.6)
  for(let j=0;j<8;j++)rect(13+21*j,y+10+(j%3)*4,29,1.7,back)
}

function fruit(a,x,y,r,c){
  const {oval,curve,ctx}=a
  ctx.save();ctx.translate(x,y);ctx.scale(r/40,r/40)
  oval(0,0,45,38,0x9f3713)
  oval(-2,-2,43,37,c)
  oval(-4,-2,39,34,0xffd991)
  oval(-4,-2,35,30,c)
  for(let i=0;i<10;i++){
    const t=.43+i*TAU/10
    curve('M-4 -2L'+(-4+35*cos(t))+' '+(-2+30*sin(t)),0xffd991,1.9)
  }
  oval(-4,-2,5,4,0xfff1a8)
  curve('M-.5 -34Q13 -66 44 -47Q34 -20 -.5 -34',0x2e6936)
  curve('M2 -35L34 -46',0x8bab4c,2.3)
  ctx.restore()
}
function chili(a,x,y,s) {
  a.rotate(x,y,-.28,()=>{
    a.ctx.scale(s,s)
    a.curve('M-34 -15C-17 -29 20 -17 38 15Q25 9 -4 7Q-34 7 -34 -15',0xa7140c)
    a.curve('M-28 -13Q-8 -24 16 -4Q-2 -12 -28 -9Z',0xf88023)
    a.curve('M-48 -31L-35 -19Q-25 -17 -23 -22L-19 -18L-26 -6L-34 -13L-43 -23Z',0x396832)
  })
}
function seal(a,x,y,c,w=17){
  a.oval(x,y,w,w,0xf5dfa1)
  a.oval(x,y,w*.87,w*.87,c)
  a.curve('M'+(x-w*.58)+' '+(y+w*.39)+'l'+w*.46+' '+(-w*.91)+' '+w*.66+' '+w*.84+'Z',0xf4cd78)
}

// Printing styles are shared across related products, but the labels have
// different silhouettes, emblems, drawings and paper colours.
const goods={
  dougan:['麻辣豆干',0xe89924,0xad211e,'pepper'],
  pickles:['涪陵榨菜',0x28633c,0xefe6b6,'pepper'],
  fava:['怪味胡豆',0xae231c,0xffd468,'bean'],
  seeds:['香瓜子',0x1b6268,0xfbda91,'seeds'],
  cracker:['小麻花',0x923721,0xffda7d,'bean'],
  chips:['锅巴',0xe9c453,0xa5331d,'pepper'],
  plum:['话梅',0x46586c,0xfce1bd,'bean'],
  sugar:['白砂糖',0xe7dcc0,0xab2622,'cane'],
  salt:['井盐',0xeee8d8,0x246a8b,'hill'],
  cake:['桃片糕',0xf2dca9,0xc02822,'hill'],
  biscuits:['牛奶饼干',0xc9422a,0xfde5b8,'cookie'],
  tea:['沱茶',0xb6a262,0x294a2a,'hill'],
  soy:['黄豆酱油',0xe6bc68,0x901a16,'hill'],
  vinegar:['陈醋',0xa1351e,0xf7dc90,'hill'],
  broad:['豆瓣酱',0xdfc283,0xa41e1a,'pepper'],
  chilli:['油辣子',0x9c2714,0xffdc85,'pepper'],
  orange:['桔子汽水',0xf6d66a,0xbd3715,'orange'],
  beer:['山城啤酒',0xd2c477,0x176141,'hill'],
  clear:['凉汽水',0x31748d,0xf1f1cc,'hill'],
  milk:['鲜奶',0xf4e5c9,0x287556,'hill'],
  spirit:['高粱酒',0xeee1bc,0x9e281f,'cane'],
  water:['矿泉水',0x4372a4,0xfff4d7,'hill'],
  powder:['麦乳精',0x3a817c,0xffeda8,'hill'],
  malt:['罐头',0xd26326,0xffe089,'orange'],
  soap:['皂角洗衣皂',0xe4cc6d,0x155961,'cane'],
  tooth:['薄荷牙膏',0xdbc499,0xaa3127,'leaf'],
  shampoo:['洗发香波',0x275750,0xfad983,'leaf'],
  suds:['洗衣粉',0x8cc5ce,0xb82f28,'hill'],
  coil:['盘香',0x156051,0xf3d17d,'spiral'],
  cooling:['花露水',0xadd3a3,0x2c5d43,'leaf'],
  haw:['山楂片',0xcc4b3a,0xf5dcb6,'bean'],
  gift:['芝麻糖',0xad2517,0xf3d17d,'hill'],
  moon:['月饼',0xa02217,0xffca6f,'moon'],
}
for(const [id,[label,bg,fg,graphic]] of Object.entries(goods)){
  const wrap=['soy','chilli','broad','beer','vinegar','orange','spirit','clear','water','milk','shampoo','cooling'].includes(id)
  const long=['tooth','soap','haw'].includes(id)
  art(id,label,wrap?200:long?182:158,wrap?122:long?77:186,bg,fg,(a,name,bg,fg)=>{
    const {rect,oval,text,ctx,curve,rand}=a
    const loud=['pepper','bean','cookie','seeds','orange'].includes(graphic)
    if(loud){
      curve('M0 132Q78 102 200 37L200 183Q119 194 0 162Z',0xe4a13d)
      curve('M0 105Q119 140 200 65L200 197L0 183Z',0xf3ca6c)
      for(let j=0;j<7;j++)curve('M96 140L'+(j*43-30)+' 158L'+(j*43-11)+' 178Z',0xefbb42)
    }else {
      rect(7,14,186,172,fg);rect(10,17,180,166,bg)
      rect(13,21,174,3,fg);rect(13,176,174,3,fg)
    }
    if(long){
      rect(10,32,183,3,fg)
      rect(10,159,183,3,fg)
    }else if(graphic==='pepper'||graphic==='bean'||graphic==='seeds'||graphic==='cookie'){
      oval(100,132,68,27,0x9c562e)
      oval(100,129,68,26,0xf7e8c5)
      for(let i=0;i<17;i++){
        const x=rand(59,142),y=rand(114,142)
        const seed=graphic==='seeds',cookie=graphic==='cookie'
        const c=seed?0x312a21:cookie?0xe8a338:rand()>.45?0xbd5a19:0xa04417
        const w=seed?12:cookie?16:11,h=seed?3.6:cookie?11:7
        const angle=rand(-1.2,1.2)
        oval(x,y,w,h,c,angle)
        oval(x+1,y-1,7,1.73,seed?0x807865:0xf6bd57,angle)
      }
      if(graphic==='pepper')chili(a,128,148,.96)
    }else if(graphic==='orange'){
      fruit(a,115,132,37,0xf48922);fruit(a,76,142,24,0xf2a42d)
    }else if(graphic==='leaf'||graphic==='cane'){
      for(let i=0;i<5;i++){
        const x=50+i*21,y=118+13*sin(i*1.2)
        oval(x,y,9,28,i%2?0x2b5c2c:0x6d9e3f,.9)
        curve('M'+(x-18)+' '+(y+18)+'l36 -36',0xafd080,2)
      }
    }else if(graphic==='spiral'){
      for(let i=0;i<6;i++)oval(101,131,37-i*5,33-i*4,i%2?bg:0x273328)
    }else if(graphic==='moon'){
      oval(98,126,37,35,fg)
      cloud(a,99,146,bg)
    }else{
      river(a,146,fg,id==='milk'?0x769960:0xad914f)
    }
    if(!long){
      seal(a,26,25,red,14)
      text('两江出品',69,28,61,11,fg)
      rect(120,25,52,1.9,fg)
    }
    rect(0,0,200,5,fg);rect(0,194,200,6,fg)
    const border=loud?(fg>0xd5d4a0?0x78351b:paper):undefined
    text(name,101,long?97:69,wrap?152:166,long?89:48,fg,loud?.137:.01,!loud,border)
    if(!long)text(wrap?'重庆  ·  老字号':'精选原料  传统风味',100,172,104,10,loud?dark:fg)
    for(let i=0;i<28;i++){
      const h=rand(2,21)
      rect(i*7.2,198-h,.6,h,fg)
    }
  })
}

function cloud(a,x,y,c){
  a.oval(x,y,41,7,c);a.oval(x-27,y-4,15,9,c);a.oval(x+9,y-3,18,12,c)
}

art('back','说明',101,136,0xe4cda3,dark,({rect,text,rand})=>{
  text('产品说明',100,20,125,16,dark)
  for(let i=0;i<9;i++){
    const count=i%3===2?11:16
    for(let j=0;j<count;j++)rect(16+j*10.1,36+i*8,rand(5,9.1),rand(2,5),0x79674a)
  }
  rect(21,111,161,42,0xe9dfc3)
  for(let j=0;j<36;j++)rect(26+j*4.1,114,rand(.8,3.2),29,dark)
  text('6  923581  537741',100,150,148,12,dark)
  text('重庆市食品厂',100,179,153,11,red)
})
for(const [i,title] of ['玻璃瓶','副食品','小百货'].entries())art('carton'+i,title,196,124,0xaf895c,0x643e2b,({rect,text},str)=>{
  const c=i%2?0x873a29:0x634932
  rect(11,11,178,178,c);rect(13,15,174,170,0xbc9865)
  text(str,100,82,126,45,c)
  text('重 庆',100,35,65,16,c)
  text('向 上   轻 放',97,148,131,19,c)
  for(let j=0;j<4;j++)rect(64+14*j,172,11,4,c)
})
art('soda','冰镇汽水',380,112,0xb62c21,0xfaedca,(a,name,b,c)=>{
  const {curve,rect,text}=a
  curve('M0 133Q112 202 200 67V145Q86 228 0 164Z',0xf3b75b)
  rect(0,177,200,3,paper)
  a.ctx.save();a.ctx.translate(38,93);a.ctx.scale(.72,2.2);fruit(a,0,0,27,0xf08719);a.ctx.restore()
  text(name,130,90,114,107,0x8e1e12,.15)
  text(name,129,83,114,107,c,.15)
})
art('poster','山城汽水',322,440,0x195a60,0xffe8b7,(a)=>{
  const {rect,text,oval,curve}=a
  rect(4,3,192,194,0xd5c79f);rect(6,4,188,192,0x245d65)
  oval(124,122,70,66,0xe1a344)
  oval(108,102,80,60,0xe9ca8d)
  river(a,131,0x963924,0xc86e34)
  curve('M72 127L72 89Q66 80 67 73L68 54L56 54L54 79Q44 85 44 93L43 127Z',0x4a6642)
  curve('M67 125L68 94L62 88L63 59L59 57L59 79L51 94L48 125Z',0xe2841a)
  rect(55,51,15,5,0xbe2919)
  rect(43,93,28,21,red)
  text('山城',56,104,26,7,paper)
  fruit(a,81,151,27,0xee8727);fruit(a,43,147,17,0xe79823)
  text('山城汽水',101,30,171,32,0x9a3626,.13,true)
  text('山城汽水',99,28,171,32,paper,.13,true)
  text('清凉解暑',132,60,87,13,red)
  text('重庆饮料厂',123,182,105,11,paper)
})
art('call','公用电话',154,196,0xe1d4a5,0x23504c,({rect,curve,text})=>{
  rect(4,3,192,194,0x395d54);rect(8,6,184,188,0xe8d5a2)
  rect(10,9,180,81,0x235d52)
  curve('M36 65Q31 21 97 20Q161 20 160 64L126 67L121 45Q99 37 74 45L70 67Z',paper)
  rect(65,53,61,20,0x235d52)
  text('公用电话',99,112,164,36,0x244f47)
  rect(20,137,159,3,0x6e8367)
  text('市话  2角／分钟',99,157,149,19,0xa63523)
  text('可打长途',101,181,91,12,0x584f36)
})
art('dial','秤',225,225,0xe7dfc1,dark,({ctx,curve,text,oval,rotate})=>{
  oval(100,100,99,99,0xeee7d1);oval(100,100,95,95,0x514b41);oval(100,100,93,93,0xe6dcbe)
  for(let j=0;j<100;j++){
    rotate(100,100,j*TAU/100,()=>curve('M0 -90L0 '+(j%10===0?-78:j%5===0?-82:-86),j%10?dark:red,j%5===0?1.9:.8))
    if(j%10===0)text(String(j/10),100+65*sin(j*TAU/100),100-65*cos(j*TAU/100),12,17,j?dark:red)
  }
  text('双江牌',100,72,54,16,red)
  text('10 kg',100,126,41,10,dark)
  text('重庆衡器厂',100,140,59,9,dark)
  curve('M96 126L102 126L103 95L100 13L97 92Z',red)
  oval(100,100,7,7,0x504a39);oval(100,100,4,4,0x928568)
})
// Printed foil, twisted cellophane and reflected strips of daylight. The seam
// sits against the back of each jar so the price label faces the counter.
for(const type of ['candyGlass','biscuitGlass']){
  const cookies=type==='biscuitGlass'
  art(type,cookies?'饼干':'糖',590,197,0x4a3622,0xd59a54,a=>{
    const {rect,oval,curve,ctx,text,rand}=a
    const colors=[0xad3021,0xcd8118,0xbf211a,0x356877,0xc9ab4f,0xc4c5a2,0x337050,0x8f271c]
    const candy=()=>{
      const color=colors[Math.floor(rand(0,colors.length))]
      curve('M-12 -13L-5 -6L6 -8L12 -16L11 10L6 5L-6 7L-11 14Z',0x7a5a36)
      curve('M-11 -13L-6 -5L-5 2L-11 11L-9 1Z M7 -7L11 -14L10 2L11 9L6 5Z',color)
      oval(-.5,1,6.4,11,0x43311b)
      oval(0,-1,6.3,10,color)
      rect(-3.6,-8,.5,14,0xe3ba6c)
      rect(3.6,-8,.5,14,0xf5d29b)
      curve('M-4 -8Q0 -13 4 -8L2 -6Q0 -9 -4 -5Z',0xf1c976)
      curve('M-1.8 0Q-2 -6 2 -4L-.2 4L2.4 2',0xffe3aa,.84)
    }
    const biscuit=()=>{
      oval(.1,2,8,12,0x603c20);oval(0,0,7.7,11.4,0xb47427)
      oval(.1,-3,7.3,9.8,rand()>.3?0xe6ab5c:0xcf8734)
      for(let j=-2;j<=2;j++)oval(j*2.05,-2+1.5*cos(j*1.5),.63,1.45,0x915219)
      curve('M-6 -8Q0 -17 6 -8',0xffdd9b,1.3)
    }
    ctx.save();ctx.scale(.37,1)
    for(let j=0;j<12;j++){
      for(let k=0;k<31;k++){
        ctx.save()
        const x=(k+j%2/2)*18.4+rand(-4,4)
        ctx.translate(x,22+j*16.3+rand(-4,4))
        ctx.rotate(rand(-1.84,1.09))
        if(cookies)biscuit()
        else candy()
        ctx.restore()
      }
    }
    ctx.restore()
    ctx.globalAlpha=.22
    rect(0,0,200,200,0x534935)
    ctx.globalAlpha=.8
    for(let i=0;i<12;i++){
      const x=i*16.667
      ctx.globalAlpha=.065
      rect(x,1,4,198,0xdeebdb)
      rect(x+5,0,.58,197,0xf9f8d9)
      rect(x+13,0,1.7,198,0x3a2813)
    }
    ctx.globalAlpha=1
    rect(83,60,34,87,0x6a3d2a)
    rect(83,58,34,87,0xe1d0a4)
    rect(84,60,32,80,red)
    rect(84.6,62,30.8,76,0xe3d6ad)
    if(cookies){
      text('饼干',100,90,24,45,0x843a23,.069,true)
      write(a,'5元斤',91,115,18,19,red,7.1)
    }else{
      write(a,'糖',93,67,14,46,0x45221c,7.4)
      write(a,'1角',93,115,14,20,red,7.1)
    }
    for(let j=0;j<16;j++){
      const x=j*13.333+rand(-2.2,3.1)
      ctx.globalAlpha=rand(.11,.41)
      const y=rand(1,39)
      curve('M'+x+' '+y+'l1 3 2.2 123 -2 -6Z',0xe9faf0)
      ctx.globalAlpha=.54
      rect(x+.3,y,.52,rand(13,59),0xf2fff1)
    }
    ctx.globalAlpha=.59;rect(0,15,200,2,0xd4dbc7)
    ctx.globalAlpha=.27;rect(0,185,200,3,0xebedc4)
    ctx.globalAlpha=.67;rect(0,4,200,6,0x6b674f)
    ctx.globalAlpha=.34;rect(0,181,200,2,0x413c25)
    ctx.globalAlpha=1
  })
}
art('reverse','说明',94,117,0xceb886,0x694833,a=>{
  const {rect,text}=a
  for(const x of [6,174])rect(x,4,16,195,0xb59d67)
  text('配料说明',100,22,123,15,0x58352a)
  for(let j=0;j<9;j++)rect(39,41+j*8,j%3?123:102,3.14,0x82604b)
  rect(43,127,113,47,0xeae0b8)
  for(let k=0;k<28;k++)rect(49+k*3.64,133,k%3===1?2.62:1.05,29,0x513727)
  rect(97,0,6,200,0xae8559)
})
art('ice','冰糕',208,120,0xe5d6a6,red,(a)=>{
  a.rect(0,0,200,6,red);a.rect(0,191,200,8,red)
  write(a,'冰糕',7,10,183,177,red,6.8)
})
art('passbook','账簿',157,216,0xd9c9a3,dark,({rect,curve,rand,text})=>{
  text('进销登记簿',100,15,99,11,dark)
  for(let i=0;i<=16;i++)rect(12,28+i*10,177,.96,0x927b53)
  for(const x of [12,35,106,133,162,189])rect(x,28,1,160,0x9e5f4c)
  for(let j=0;j<11;j++)for(const [x,w] of [[17,13],[38,rand(22,61)],[113,13],[138,18],[166,16]]){
    let line='M'+x+' '+(36+10*j)
    for(let k=0;k<6;k++)line+='l'+rand(.001,w/13)+' '+rand(-8,-4)+' '+rand(.01,w/9)+' '+rand(4,8)
    curve(line,j===6?red:0x3d5367,1.22)
  }
})
