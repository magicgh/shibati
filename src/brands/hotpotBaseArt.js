import { PI, TAU, rng } from '../math.js'
import { card } from './print.js'

// The individual front and back separations share the district's existing
// atlas. The press area includes the top and bottom heat seals. No photographs
// are loaded by the scene.
const cream='#fff2cb',coal='#281616',gold='#ffda52',paper='#fff7ec'
function press(ctx,w,h,seed){
  ctx.scale(w/240,h/340)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  function path(d,c,width=0){
    const p=new Path2D(d)
    if(width){
      ctx.lineWidth=width
      ctx.strokeStyle=c
      ctx.stroke(p)
    }else{
      ctx.fillStyle=c
      ctx.fill(p,'evenodd')
    }
  }
  function rect(x,y,a,b,c){
    ctx.fillStyle=c
    ctx.fillRect(x,y,a,b)
  }
  function ellipse(x,y,a,b,c,angle=0){
    ctx.beginPath()
    ctx.ellipse(x,y,a,b,angle,0,TAU)
    ctx.fillStyle=c
    ctx.fill()
  }
  function fade(x,y,a,b,...colors){
    const g=ctx.createLinearGradient(x,y,a,b)
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    return g
  }
  function move(x,y,a,b,r,paint){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(r)
    ctx.scale(a,b)
    paint()
    ctx.restore()
  }
  function type(s,x,y,a,b,c,outline,weight=800){
    ctx.save()
    ctx.font=weight+' 64px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='alphabetic'
    const m=ctx.measureText(s)
    const up=m.actualBoundingBoxAscent||52,down=m.actualBoundingBoxDescent||8
    ctx.translate(x,y)
    ctx.scale(a/m.width,b/(up+down))
    const base=(up-down)/2
    if(outline){
      ctx.strokeStyle=outline
      ctx.lineWidth=6.1
      ctx.strokeText(s,0,base)
    }
    ctx.fillStyle=c
    ctx.fillText(s,0,base)
    ctx.restore()
  }
  return {path,rect,ellipse,fade,move,type,r:rng(seed)}
}

function metallized({rect,fade,path,r},side,bottom,top){
  // Corrugations in the two crimps, and a narrow streak in a folded margin.
  const silver=fade(0,0,240,0,'#93857d','#e2dada','#837667','#fffdf3','#b9a899','#ecddd1','#817370')
  for(const [start,end] of [[0,top],[340-bottom,340]]){
    if(end===start)continue
    rect(0,start,240,end-start,silver)
    for(let j=start;j<end;j+=1.8)rect(0,j,240,.64,'#54443f85')
  }
  if(side)for(const x of [0,240-side])rect(x,0,side,340,fade(x,0,x+side,0,'#766d65','#f6ebdd','#817166'))
  for(const x of [0,240])moveFold(x)
  function moveFold(x){
    const a=x? -1:1
    for(let i=0;i<8;i++){
      const cx=x+a*r(3,14),y=r(45,329)
      const inner=cx+a*r(5,34),h=r(-19,19)
      path(`M${cx} ${y}L${inner} ${y+h}l${-a*7} ${-h*.54}Z`,'#3209083a')
      path(`M${cx} ${y-1}L${inner} ${y+h}`,'#fffbe473',r(.3,1.4))
    }
  }
}

function hong(p,back){
  const {rect,path,type,move,fade}=p
  rect(0,0,240,340,fade(0,0,240,0,'#841114','#ee141a','#bf0b0d','#e41015','#a40e11'))
  rect(0,0,240,60,fade(0,0,0,60,'#65060968','#fb1e26a4','#6604019a'))
  for(const y of [57,289])rect(0,y,240,2.4,fade(0,0,240,0,'#ab610e','#ffe994','#ca7215','#ffef72','#b45811'))
  if(back){
    type('美 味 在 身 边　 健 康 伴 年 年',120,42,157,10,cream)
    rect(24,66,192,215,'#ede4d3')
    directions(p,'hong99',30,75,180,198)
  }else{
    type('重庆味道',55,31,66,13,'#fcb748')
    type('专业品质',186,31,66,13,'#fcb748')
    // Red 99 has a broad bent foot on 红 and a pair of interlocking metallic
    // nines. The dark foil is outlined even where the red stock buckles.
    const mark='M47 80L64 90L43 116L55 114L65 105L79 115L49 148L65 144L71 160L32 172L21 157L43 134L29 137L19 122Z M21 180L69 166L70 180L34 202L23 195Z M71 88L118 88L128 99L123 105L110 105L110 164L124 164L136 179L130 183L67 183L62 173L68 165H85V105H74L66 94Z'
    const nine='M2 22Q8 1 31 0Q60 0 60 28V76Q60 109 29 109Q9 109 0 90L18 80Q22 91 31 91Q42 91 41 70Q34 75 24 74Q2 73 1 51ZM22 29V48Q22 58 32 58Q41 58 41 47V29Q41 18 31 18Q22 18 22 29Z'
    const metal=fade(0,89,60,221,'#120e0e','#533e33','#1a1112','#180e12','#72574c','#201312')
    for(const edge of [true,false]){
      const paint=d=>path(d,edge?'#fff7e8':metal,edge?3.4:0)
      for(const x of [167,117])move(x,116,.943,1.02,0,()=>{
        path(nine,edge?'#fff7e8':fade(0,0,35,104,'#1a1012','#2a1c19','#4f3c33','#1d1210','#1f1316'),edge?3.4:0)
      })
      paint(mark)
    }
    type('®',218,103,11,11,coal)
    for(const [x,title] of [[54,'浓缩底料'],[83,'重庆火锅']]){
      Array.from(title,(s,j)=>type(s,x,199+j*24,25,23,gold,'#351915'))
    }
    move(27,232,1,1,PI/2,()=>type('Concentrated Hot-pot Seasoning',0,0,98,5,'#ffc250'))
    type('重庆火锅浓缩底料',138,266,72,7,coal)
    type('重庆红九九食品有限公司',141,277,76,5.7,coal)
    rect(186,237,31,24,fade(186,237,217,264,'#728177','#ffede2','#a49d91','#fbf5dc'))
    for(let i=0;i<6;i++)type('红99 红99',201.5,240+3.5*i,27,2.6,'#8c694e90')
    type('净含量 400克',201,275,38,7,coal)
  }
  type('重 庆 红 九 九 食 品 有 限 公 司',120,303,176,11.4,coal)
  type('CHONGQING HONG JIUJIU FOODS CO., LTD.',120,317,178,5.5,coal)
  metallized(p,0,12,9)
}

// The two characters on the bridge trade mark are separate cut outlines. The
// counters stay open under the heavy, off-white keyline of the old packet.
function bridge({path,move},x,y,s){
  const strokes=[
    'M5 23L31 19M20 4L18 79M18 26Q17 40 3 61M19 30L29 41',
    'M42 11Q59 9 69 4M34 23L76 18M55 10Q49 31 32 38M58 21Q67 31 81 34',
    'M46 34L47 44L64 42L65 32L46 34M35 52L36 77M35 52L77 49L76 77L69 74M47 60L48 69L64 68L64 58L47 60',
    'M91 11L121 8M93 25L95 39L117 37L118 22L93 25M94 48L100 58M116 46L109 60M89 69L121 57',
    'M129 8L163 4M149 8L141 20M131 23L132 57L159 54L160 20L131 23M134 34L158 31M133 46L159 42M140 60Q133 71 118 75M152 59Q161 64 168 77'
  ]
  move(x,y,s,s,-.029,()=>{
    for(const [c,w] of [[paper,11],['#1b1719',6.4]]){
      for(const d of strokes)path(d,c,w)
      path('M18 77L19 82M79 33L83 34M116 76L120 75M168 76L168 79',c,w*.8)
    }
  })
}

export const pods=[[90,139,75,.107],[27,142,86,.584],[26,167,67,.614],
  [33,191,66,1.33],[52,203,71,1.51],[119,162,88,1.706],
  [148,150,70,1.513],[184,169,74,1.26],[203,145,99,1.606],
  [32,231,81,1.73],[64,240,71,1.96],[80,302,77,-1.24],
  [134,255,73,-.09],[114,282,70,-.184],[81,309,96,-.093],[197,256,61,1.61]]
function peppers({path,rect,ellipse,move,fade,r}){
  rect(0,116,240,224,fade(20,127,211,338,'#cc5012','#ffab29','#efa11d','#f78913','#ffb027'))
  for(let i=0;i<386;i++)ellipse(r(10,230),r(134,323),r(.3,2.2),r(.24,.9),i%3?'#a731104b':'#fee387a1',r(-PI,PI))
  // Whole dry chillies visible through the unprinted vacuum sleeve, with
  // irregular wrinkled ridges, pale stem sockets and lines of trapped oil.
  for(const [x,y,len,a] of pods)move(x,y,len/80,r(.72,1.18)*(r()<.5?-1:1),a,()=>{
    const pod='M-4 0Q-6 -13 14 -12Q21 -9 31 -10Q49 -10 60 -5Q72 0 82 -3Q72 6 57 8Q45 13 34 10Q31 13 17 11Q-5 13 -4 0Z'
    move(1,3,1,1,0,()=>path(pod,'#7e200a8f'))
    path(pod,fade(0,-13,0,11,'#ff8520','#95170b','#be3210','#7d100b','#bd2705','#da460b'))
    path('M2 -6Q-1 1 3 8M7 -8Q16 -5 32 -8M29 9Q49 2 57 6M58 -4Q65 2 75 0','#fa9036',1.7)
    for(let j=0;j<28;j++){
      const u=r(4,67),v=r(-7,5)*(1-u/116)
      ellipse(u,v,r(1.3,6.9),r(.52,2.6),j%3?'#51070073':'#ef602585',r(-1,1))
    }
    path('M14 -6L23 -4L34 -6L25 -2ZM38 8L45 4L50 5ZM57 -3L61 1L65 1Z','#fff2d8bb')
    if(r()<.72)path('M4 -7Q-3 3 5 6M16 -5L21 -4M33 -8L43 -6M55 5L67 3','#ffdfaa',1.1)
    for(let j=0;j<35;j++){
      const u=r(2,56),v=r(-8,8)*(1-u/113)
      ellipse(u,v,r(.7,3),r(.22,1.23),j%3?'#61170978':'#ff9f3a97',r(-PI,PI))
    }
    ellipse(6,1,r(2.2,5),r(2,4),'#68200d')
    if(r()<.31)ellipse(4,-1,2.1,1.4,'#ffb234')
  })
  for(let j=0;j<112;j++){
    const x=r(12,226),y=r(135,321),a=r(-PI,PI)
    ellipse(x,y,r(.8,4),r(.3,1.5),j%4?'#ffffff48':'#852c0a5c',a)
  }
}

function qiaotou(p,back){
  const {rect,ellipse,path,type,fade,r}=p
  if(!back)peppers(p)
  else{
    rect(0,0,240,340,fade(0,12,37,330,'#ea730f','#c73808','#7b230c','#ac3509'))
    for(let i=0;i<870;i++)ellipse(r(0,240),r(126,329),r(.6,3),r(1.1,4),i%4?'#4513098a':'#ffb942b5',r(0,TAU))
    rect(23,131,194,173,'#f5d99b')
    directions(p,'qiaotou',31,139,178,157)
  }
  rect(0,0,240,118,'#a71512')
  rect(5,5,230,108,'#ffda45')
  rect(9,8,222,102,'#c33a0a')
  rect(12,10,216,97,'#ffc316')
  rect(16,18,208,72,fade(0,18,0,90,'#03512b','#00642f','#0a4d23','#fa5014','#d5290b','#c22613'))
  rect(16,51,208,1.3,gold)
  for(let i=0;i<8;i++)rect(19+i*26.4,8,15,6.6,'#ffdc46')
  for(const y of [14,90,326])for(let x=10;x<224;x+=8)
    path(`M${x} ${y}h8v7h-6v-5h4v3h-2`,y===326?'#a53708':'#8d3412',.86)
  bridge(p,27,26,.545)
  type('一朝桥头　传统风味',171,28,77,5,gold)
  type('地道重庆味',170,41,75,11,gold,coal)
  type('老火锅底料',171,62,91,15,cream,coal)
  ellipse(69,80,36,5.9,'#16284e')
  type('重 庆 特 产',69,80,39,6,gold)
  for(let i=0;i<4;i++){
    ellipse(150+i*15,80,7.1,6.7,cream)
    type('麻辣鲜香'[i],150+i*15,80,10,9.7,'#9d1e0c')
  }
  type('净含量200克',197,101.5,42,6.8,coal)
  type('重庆桥头食品有限公司',111,101.5,87,7,coal)
  rect(0,116,240,4,'#e1c5a9')
  for(let x=1;x<240;x+=2.3)rect(x,116,.62,3.8,'#4b251b77')
  metallized(p,0,0,0)
}

function autumnBrand({move,path,fade},x,y,s){
  // Gold foil 秋霞. The starts, bends and tapered exits follow the two
  // diagonal brush signatures rather than the type on the ingredient panel.
  const cuts=[
    'M10 26Q24 23 35 6Q42 2 46 10Q45 16 10 26Z M1 47Q11 45 41 33Q47 33 48 39Q19 45 4 55Z M22 23L31 19Q29 43 31 64Q30 83 22 86Q18 74 21 63Q25 41 22 23Z',
    'M25 39L25 52Q15 69 0 73Q10 67 25 39Z M31 41Q48 46 43 54Q38 57 31 41Z M54 5Q65 5 66 14Q61 21 58 45Q55 70 32 81Q52 59 54 5Z',
    'M47 26L51 30Q54 45 47 50Q41 49 47 26Z M70 24Q81 24 83 31L62 41Q69 30 70 24Z M58 36Q79 58 103 61Q99 70 85 67Q66 61 58 36Z',
    'M112 9Q145 -5 164 0Q161 6 116 14Z M108 16Q112 22 107 31Q100 35 99 29Z M108 19Q151 5 177 9Q184 13 163 24L165 15Q143 14 108 24Z M131 7L142 5Q136 29 130 34Q126 26 131 7Z',
    'M112 27L127 21L126 26L114 31Z M113 33L125 29L124 34L111 38Z M142 23L159 18L159 23L143 27Z M141 30L159 26L159 31L140 34Z',
    'M117 40L126 38Q127 59 117 86Q109 88 113 76Z M117 42Q133 32 141 37L135 50L123 53L123 48L130 46L132 41L119 46Z M120 59L137 52L136 58L119 65Z M118 69L137 62L136 69L115 76Z',
    'M143 39Q168 29 169 38L161 49L143 51L145 46L156 43L157 39L144 44Z M139 57Q162 47 170 52Q159 74 125 83Q146 71 157 57L139 62Z M143 61Q163 68 189 75Q181 83 161 76Q145 69 143 61Z'
  ]
  move(x,y,s,s,-.077,()=>{
    for(const offset of [3,0])move(offset,offset,1,1,0,()=>{
      const c=offset?'#340d0b':fade(0,0,0,86,'#fff498','#e4a207','#ffde34','#ffed6a','#a46d14')
      for(const d of cuts){
        path(d,c,offset?5:1.7)
        path(d,c)
      }
    })
  })
}

function qiuxia(p,back){
  const {rect,ellipse,path,type,fade,move,r}=p
  rect(0,0,240,340,fade(0,0,240,0,'#690c0b','#dd090c','#a50409','#d70d0a','#730a0a'))
  rect(8,15,91,21,'#141116')
  type('重 庆 特 产',53,25,73,14,paper)
  ellipse(47,58,14.4,14,'#faf0ce')
  ellipse(47,58,12.7,12.5,'#b0150d')
  path('M34 58L42 44H52L56 53L61 58Q54 52 51 55L48 61V68L43 64L41 55Z',paper)
  rect(44,43,6,10,gold)
  type('QIU XIA',47,79,27,5,cream)
  type('重 庆 风 味　麻 辣 鲜 香',168,57,102,5.8,gold)
  rect(7,146,226,175,fade(0,142,0,322,'#47030301','#1e03054a','#370505','#110609'))
  const leaf='M0 0L-8 3L-5 1L-11 -2L-5 -2L-9 -9L-3 -6L-3 -10L0 -17L2 -9L2 -6L9 -11L6 -3L12 -4L6 1L9 3L1 1L1 6L0 6Z'
  for(let k=0;k<8;k++){
    const x0=k%2?237:3,t=x0===237?-1:1,y=k*15+164
    path(`M${x0} ${y}q${t*78} -8 ${t*135} 43`,'#661110',1.4)
    for(let j=0;j<41;j++){
      const u=r(0,1),b=r(.28,1.17)
      const c=['#e6410e','#752008','#eca31d','#562014','#c02409','#fc5815','#b7150a'][Math.floor(r(0,7))]
      move(x0+t*134*u,y+34*u*u+r(-19,19),b,b*r(.43,.95),r(-2.5,2.5),()=>{
        path(leaf,c)
        path('M0 -14V2M-6 -7L0 0L7 -7','#ffb64a75',.72)
      })
    }
  }
  if(back){
    autumnBrand(p,75,74,.56)
    rect(26,131,188,178,'#eacda0')
    directions(p,'qiuxia',34,138,172,163)
  }else{
    autumnBrand(p,26,99,1)
    type('®',191,131,10,10,gold)
    type('火锅底料',145,218,142,35,'#1b0d14','#140e13')
    type('火锅底料',142,215,142,35,paper,'#1b1011')
    type('HOT-POT CONDIMENTS',156,250,105,8,cream,coal)
    type('净含量 150g',52,290,53,8,paper,coal)
  }
  type('重庆秋霞食品餐饮有限公司',120,317,102,6.2,cream,coal)
  metallized(p,4,5,4)
}

const products={
  hong99:['红99重庆火锅浓缩底料','重庆红九九食品有限公司','400克',hong],
  qiaotou:['桥头老火锅底料','重庆桥头食品有限公司','200克',qiaotou],
  qiuxia:['秋霞火锅底料','重庆秋霞食品餐饮有限公司','150克',qiuxia]
}

function directions({type,move,rect,r},id,x,y,w,h){
  const [name,maker,grams]=products[id]
  move(x,y,w/180,h/184,0,()=>{
    const accent=id==='qiaotou'?'#164225':'#981e13'
    type(name,90,7,133,12,accent)
    rect(0,17,180,1.5,accent)
    const lines=['配料　牛油、辣椒、豆瓣、花椒、食用盐、姜、蒜、香辛料',
      '食用方法','将底料加入锅中，放入清水或鲜汤，加入适量葱段。',
      '待汤汁烧沸，按个人口味烫煮各式菜品。',
      '亦可用于烧菜、炒菜、麻辣烫及调制各式川味小吃。',
      '贮存方法','置于阴凉干燥处，避免日光直射。开袋后请尽快食用。',
      '牛油凝固或融化随气温变化，属正常现象。',
      '净含量　'+grams+'　　　　生产日期见封口','产地　重庆市','生产企业　'+maker]
    lines.forEach((s,i)=>{
      const w=Math.min(178,s.length*6.2),heading=i===1||i===5
      type(s,w*.5,25+i*10.8,w,heading?7.7:6.2,heading?accent:coal,undefined,heading?850:500)
    })
    rect(0,141,180,1,accent)
    type('重 庆 特 产',36,156,61,10,accent)
    type('本品请煮熟后食用',36,171,58,7,coal)
    rect(90,146,89,38,paper)
    for(let u=95;u<174;){
      const a=r()>.67?2.2:.97
      rect(u,149,a,26+r(0,3),coal)
      u+=a+r(.78,2.6)
    }
  })
}

export const baseLabels={}
for(const [i,[id,[name,,grams,paint]]] of Object.entries(products).entries()){
  baseLabels[id]=[false,true].map(back=>card('base/'+id+(back?'/back':'/front'),
    name+' '+grams+(back?' 配料':''),
    back?168:240,back?238:340,(ctx,w,h)=>paint(press(ctx,w,h,7251+i*311+(back?101:0)),back)))
}

// Ground dry chilli, bean paste and pale seeds pressed into the fat. The
// short side of the cut uses a different part of this surface than the top.
export const cutSurface=card('stock/pressed','火锅牛油切面',192,128,(ctx,w,h)=>{
  const {rect,ellipse,fade,r}=press(ctx,w,h,8437)
  rect(0,0,240,340,fade(0,0,0,340,'#762207','#b33b0b','#791e05','#a42d05'))
  const grit=['#590e05','#79250b','#410e07','#c34706','#631502','#ec6d14','#561108']
  for(let i=0;i<3900;i++){
    const x=r(0,240),y=r(0,340),s=i<780?r(1.22,3.88):r(.4,1.63)
    const c=grit[Math.floor(r(0,grit.length))],a=r(0,PI)
    ellipse(x,y+2*s,s*1.25,2.51*s,'#44120268',a)
    ellipse(x,y,s,2.21*s,c,a)
    ellipse(x-.3*s,y-1.6*s,.73*s,.77*s,'#ff851f60',a)
  }
  for(let i=0;i<55;i++){
    const x=r(0,240),y=r(0,340),s=r(.83,2.3),a=r(-1,1)
    ellipse(x,y+1,s*1.14,s*2.41,'#69210f',a)
    ellipse(x,y,s,s*2,i%3?'#f3a040':'#e5630f',a)
    ellipse(x-.5,y-1,s*.75,s*.68,'#ffd06e95',a)
  }
})
