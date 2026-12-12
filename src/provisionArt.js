import { cases, backs } from './pantryArt/cartons.js'
import { pantryArt } from './brands/pantry.js'
import dougan from './brands/dougan.js'
import guoba from './brands/guoba.js'
import plum from './brands/plum.js'
import { M, TAU, max, cos, sin, rng } from './math.js'
import { bindPrint } from './brands/print.js'
import { write, grocerNotes } from './provisionHand.js'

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
  if(signs)bindPrint(f,signs)
  if(!signs&&placement.has(f.w))return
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

grocerNotes(art)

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
// Individually lettered fronts on the three short runs of hanging bags.
// Keep the original stock IDs and pack these with the rest of the groceries.
const snacks=[
  ['dougan','奇爽麻辣豆干',0xded3b5,0xad211e,dougan],
  ['chips','太阳锅巴',0x203882,0xa5331d,guoba],
  ['plum','佳宝九制话梅',0x551616,0xfce1bd,plum],
]
for(const [id,name,bg,fg,draw] of snacks){
  art(id,name,196,224,bg,fg,({ctx})=>{
    ctx.save()
    ctx.scale(200/196,200/224)
    draw(ctx,196,224)
    ctx.restore()
  })
}

// Separate press artwork for each kind of jar, bottle and folded carton.
pantryArt(art)

art('back','说明',101,136,0xe4cda3,dark,({rect,text,rand})=>{
  text('产品说明',100,20,125,16,dark)
  for(let i=0;i<9;i++){
    const count=i%3===2?11:16
    for(let j=0;j<count;j++)rect(16+j*10.1,36+i*8,rand(5,9.1),rand(2,5),0x79674a)
  }
  rect(21,111,161,42,0xe9dfc3)
  for(let j=0;j<36;j++)rect(26+j*4.1,114,rand(.8,3.2),29,dark)
  text('6  923581  537741',100,150,148,12,dark)
  text('置于阴凉干燥处',100,179,153,11,red)
})
cases(art)
art('soda','冰镇汽水',310,92,0xb62c21,0xfaedca,(a,name,b,c)=>{
  const {curve,rect,text}=a
  curve('M0 133Q112 202 200 67V145Q86 228 0 164Z',0xf3b75b)
  rect(0,177,200,3,paper)
  a.ctx.save();a.ctx.translate(38,93);a.ctx.scale(.72,2.2);fruit(a,0,0,27,0xf08719);a.ctx.restore()
  text(name,130,90,114,107,0x8e1e12,.15)
  text(name,129,83,114,107,c,.15)
})
art('call','公用电话',154,196,0xe1d4a5,0x23504c,({rect,curve,text})=>{
  rect(4,3,192,194,0x395d54);rect(8,6,184,188,0xe8d5a2)
  rect(10,9,180,81,0x235d52)
  curve('M27 38Q39 13 97 13Q169 13 173 39L166 45L132 42L128 32Q95 26 72 32L67 42L31 45Z',paper)
  curve('M73 35L84 34L84 42L116 42L116 34L127 35L139 58L150 64L150 79L49 79L49 64L60 58Z',paper)
  curve('M79 52L121 52L121 70L79 70Z',0x235d52)
  for(let j=0;j<3;j++)for(let k=0;k<2;k++)rect(83+j*12,55+7*k,8,4,paper)
  text('公用电话',99,112,164,36,0x244f47)
  rect(20,137,159,3,0x6e8367)
  text('市话  2角／分钟',99,157,149,19,0xa63523)
  text('可打长途',101,181,91,12,0x584f36)
})
art('dial','秤',309,309,0x315757,dark,({curve,text,oval,rotate})=>{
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
  art(type,cookies?'饼干':'糖',546,182,0x4a3622,0xd59a54,a=>{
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
      write(a,'饼干',88,67,24,45,0x843a23)
      write(a,'5元/斤',91,115,18,19,red)
    }else{
      write(a,'糖',93,67,14,46,0x45221c)
      write(a,'1角',93,115,14,20,red)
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
  text('注意事项',100,22,123,15,0x58352a)
  for(let j=0;j<9;j++)rect(39,41+j*8,j%3?123:102,3.14,0x82604b)
  rect(43,127,113,47,0xeae0b8)
  for(let k=0;k<28;k++)rect(49+k*3.64,133,k%3===1?2.62:1.05,29,0x513727)
  rect(97,0,6,200,0xae8559)
})
art('ice','冰糕',208,120,0xe5d6a6,red,(a)=>{
  a.rect(0,0,200,6,red);a.rect(0,191,200,8,red)
  write(a,'冰糕',7,10,183,177,red)
})
art('buttons','市话',128,146,0xd6ceaf,dark,({text,rect,rand})=>{
  for(let j=0;j<12;j++){
    const u=(j%3+.5)*200/3,v=(Math.floor(j/3)+.5)*50
    rect(u-33.33,v-25,66.667,50,j===9||j===11?0xad8c5f:0xe0d4b4)
    text('123456789*0#'[j],u,v,18,38,0x3c3225)
    for(let k=0;k<12;k++)rect(u+rand(-28,29),v+rand(-19,19),rand(.2,1),rand(.2,1),0x8b6447)
  }
})
art('counter','柜台',498,231,0xaba686,0x655339,({ctx,rand,oval,curve,rect})=>{
  for(let j=0;j<2300;j++){
    ctx.globalAlpha=rand(.035,.188)
    const x=rand(0,200),y=rand(0,200)
    rect(x,y,rand(.071,.83),rand(.074,.94),j%3?0xe7d59d:0x392513)
  }
  for(let j=0;j<214;j++){
    const x=rand(0,195),y=rand(1,199)
    ctx.globalAlpha=rand(.025,.19)
    curve('M'+x+' '+y+'l'+rand(-8,7)+' '+rand(-15,9),j%3?0xf3dc9a:0x654831,rand(.11,.43))
  }
  for(const [x,y,r] of [[175,31,5.6],[164,157,5.7],[126,102,5.5],[52,68,5.2],[96,24,4.9],[165,154,5.7]]){
    ctx.save();ctx.translate(x,y);ctx.scale(1,2.138)
    for(let i=0;i<39;i++){
      ctx.globalAlpha=rand(.038,.237)
      const t=rand(0,TAU),w=r+rand(-.2,.32)
      oval(w*cos(t),w*sin(t),rand(.08,.22),rand(.09,1.35),0x5a311c,t)
    }
    ctx.restore()
  }
  for(let j=0;j<59;j++){
    const x=rand(.2,199.8)
    ctx.globalAlpha=rand(.25,.64)
    curve('M'+x+' 201l'+rand(-2.1,.23)+' '+rand(-5.3,-1.2)+' '+rand(.9,3.1)+' '+rand(.4,2.9)+'Z',0x674022)
  }
  // Soft contact at the fixed jar, telephone and ledger. Their coordinates
  // are converted from counter metres to a top-view print here.
  ctx.globalAlpha=1
  for(const [x,z,w,d] of [[-.299,-.131,.12,.12],[-.563,.049,.157,.13],[-.539,-.221,.108,.117]]){
    const u=100+x*200/1.547,v=100-z*200/.72
    ctx.save();ctx.translate(u,v);ctx.scale(w*200/1.547,d*200/.72)
    const g=ctx.createRadialGradient(0,0,0,0,0,1.44)
    g.addColorStop(0,'#21160dc9');g.addColorStop(.55,'#211a117d');g.addColorStop(.83,'#38211037')
    g.addColorStop(1,'#42261100');ctx.fillStyle=g;ctx.fillRect(-1.5,-1.5,3,3)
    ctx.restore()
  }
})
art('colaPoster','天府可乐',244,312,0xb64932,0xffdda0,a=>{
  const {rect,curve,oval,text,ctx,rand}=a
  rect(4,3,192,194,0xdfbd85);rect(6,5,188,190,0xa63b29)
  oval(117,106,71,65,0xe4b977)
  oval(110,100,64,58,0xe5c890)
  river(a,127,0x733729,0xc27738)
  curve('M25 147L24 96Q24 87 31 82L35 77L38 45L52 45L54 75Q66 88 66 97L64 148Z',0x462a1a)
  curve('M28 142L28 96Q28 90 37 83L40 52L45 51L43 81L35 100L37 141Z',0x854322)
  curve('M37 76L40 53L42 54L39 77Z M27 96L30 93L30 135L27 133Z',0xeab986)
  rect(36,42,19,5,0xd8ad56)
  rect(25,95,39,23,0xaa281c)
  text('天府可乐',45,106,35,6.6,paper,.09)
  for(let i=0;i<37;i++){
    const r=rand(.47,2.1)
    oval(rand(77,164),rand(66,124),r,r,0xffdfac)
  }
  curve('M110 71L174 71L164 146Q144 151 121 144Z',0xe1e4c8)
  curve('M114 84L170 84L162 142L123 141Z',0x6a311c)
  for(let k=0;k<8;k++)oval(rand(123,161),rand(82,96),7,4,0xdab77a,rand(-.5,.5))
  rect(119,77,2,57,0xf8d6a0)
  text('天府可乐',101,25,166,31,0x632016,.149,true)
  text('天府可乐',99,23,166,31,paper,.149,true)
  text('清凉解渴',122,57,83,17,0x962423,.07,true)
  rect(22,157,156,1.2,0xdec08f)
  text('重庆制造',102,176,94,17,0xffdf9a)
  for(let i=0;i<21;i++){
    ctx.globalAlpha=rand(.19,.47)
    curve('M'+rand(7,192)+' '+rand(6,182)+'l'+rand(-1,6)+' '+rand(0,12),0xf4ca86,.49)
  }
  ctx.globalAlpha=1
})
backs(art)
// Chips are built up from an exposed edge, an iron-coloured core and a weak
// wash of rust underneath. Weathering is strongest around the bottom seam.
for(const [id,W,H,bg] of [['compressor',372,192,0xb6b899],['enamel',171,528,0x9e2c23]]){
  art(id,'冰柜',W,H,bg,0xc8b583,({ctx,rect,oval,curve,rand})=>{
    const vertical=id==='enamel'
    const g=ctx.createLinearGradient(0,0,200,0)
    for(const [x,c] of [[0,'#3e281959'],[.053,'#ab6a3b13'],[.39,'#ffe4b908'],[.971,'#39160912'],[1,'#2d1b0c54']])g.addColorStop(x,c)
    ctx.fillStyle=g;ctx.fillRect(0,0,200,200)
    for(let j=0;j<720;j++){
      ctx.globalAlpha=rand(.018,.088)
      oval(rand(1,199),rand(1,199),rand(.15,2.72),rand(.26,.72),j%2?0xdac8ad:0x331810)
    }
    for(const [x,y] of vertical?[[38,106],[91,150],[139,165]]:[[44,153],[95,30],[152,141]]){
      ctx.globalAlpha=.219
      rect(x,y,vertical?28:16,vertical?3:7,0xe0c290)
      for(let j=0;j<38;j++){
        ctx.globalAlpha=rand(.12,.47)
        oval(x+rand(0,vertical?28:16),y+rand(0,vertical?3:7),rand(.1,1.7),rand(.15,.55),0xd6bf8d)
      }
    }
    for(let i=0;i<89;i++){
      const x=i%3===0?rand(1,7):i%3===1?rand(193,202):rand(6,193)
      const y=i%3===2?rand(167,200):rand(12,202)
      ctx.save()
      ctx.translate(x,y);ctx.scale(1,W/H)
      const r=rand(.24,1.92)
      ctx.globalAlpha=rand(.067,.33);oval(.16,y%6,r*1.8,rand(r,9*r),0x7c401e,.038)
      ctx.globalAlpha=.784
      const oxide=rand(.8,1.5)
      for(let k=0;k<8;k++){
        const x=rand(-r,r),y=rand(-r/2,r/2)
        oval(x,y+.46,r*.52,r*.48,0xe3bc7f)
        oval(x,y,r*.56,r*.44,oxide>1.15?0x48372b:0x673814)
      }
      ctx.restore()
    }
    for(let j=0;j<48;j++){
      const x=rand(0,200)
      ctx.globalAlpha=rand(.087,.34)
      curve('M'+x+' '+rand(5,200)+'l'+rand(-9,4)+' '+rand(-4,12),j%2?0xeadbb6:0x4c3522,.24)
    }
    ctx.globalAlpha=1
  })
}
