import {PI, TAU, sin, cos, rng} from '../math.js'
import {card} from './print.js'

// Printed outlines, drawn at the press size with a lower resolution back.
// Quantities and sales-era references are documented in qa/r4/pickles.
function plate(ctx,W,H,salt,back){
  const height=salt?336:352
  const rnd=rng((salt?983:8155)+(back?18:2))
  ctx.scale(W/240,H/height)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  function path(d,c,w=0){
    const p=new Path2D(d)
    if(w>0){
      ctx.lineWidth=w
      ctx.strokeStyle=c
      ctx.stroke(p)
    }else{
      ctx.fillStyle=c
      ctx.fill(p)
    }
  }
  function box(x,y,w,h,c){
    ctx.fillStyle=c
    ctx.fillRect(x,y,w,h)
  }
  function oval(x,y,w,h,c,angle=0){
    ctx.fillStyle=c
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,angle,0,TAU)
    ctx.fill()
  }
  function fade(x,y,X,Y,...stops){
    const g=ctx.createLinearGradient(x,y,X,Y)
    for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i])
    return g
  }
  function move(x,y,sx,sy,r,draw){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(r)
    ctx.scale(sx,sy)
    draw()
    ctx.restore()
  }
  // Secondary typesetting on a packet, separate from the grocer's own tickets.
  function type(str,x,y,width,h,c,weight=600,serif=false,halo){
    ctx.save()
    ctx.font=weight+' 60px "Noto '+(serif?'Serif':'Sans')+' CJK SC","Songti SC","SimSun",serif'
    ctx.textAlign='center'
    ctx.textBaseline='alphabetic'
    const m=ctx.measureText(str)
    const asc=m.actualBoundingBoxAscent||50
    const desc=m.actualBoundingBoxDescent||5
    ctx.translate(x,y)
    ctx.scale(width/Math.max(1,m.width),h/(asc+desc))
    const line=(asc-desc)*.5
    if(halo){
      ctx.strokeStyle=halo
      ctx.lineWidth=6
      ctx.strokeText(str,0,line)
    }
    ctx.fillStyle=c
    ctx.fillText(str,0,line)
    ctx.restore()
  }
  function barcode(x,y,w,h){
    // A fragment of print at the seam, deliberately not a valid code.
    box(x,y,w,h,'#fff6e3')
    let i=x+3
    while(i<x+w-4){
      const width=rnd(.67,2.69)
      box(i,y+2,width,h-7,'#2a2934')
      i+=width+rnd(.63,2.3)
    }
    box(x+5,y+h-4,w-10,1,'#433f43')
  }
  function lines(copy,x,y,w,h,c){
    for(const [i,str] of copy.entries())type(str,x+.46*w,y+i*h,w*.92,h*.74,c,500)
  }
  return {ctx,height,back,rnd,path,box,oval,fade,move,type,barcode,lines}
}

// Small orange arch and two black characters above the blue thought bubble.
function saltMaker({path,box,oval,move},x,y,k){
  move(x,y,k,k,0,()=>{
    const arch='M2 17Q2 10 10 2L8 7Q18 -3 28 6L27 2Q37 11 36 18Q35 24 23 22L20 19Q29 20 29 16Q28 9 20 4Q15 2 10 13Q7 20 17 19L12 22Q1 24 2 17Z'
    path(arch,'#a22816')
    path('M4 19 Q4 5 17 3 Q12 6 10 12Q7 18 9 21Z M29 9 Q35 15 34 19 Q32 22 23 20 Q33 20 29 9Z','#e84b1f')
    oval(38,3,2.25,2.25,'#574236')
    oval(38,3,1.5,1.5,'#fbf7e6')
    for(const [u,v,w,h] of [[5.4,24.5,9.7,6.6],[2,31.9,7.7,7.5],[11.1,31.9,7.7,7.5]]){
      box(u,v,w,h,'#201c1a')
      for(const y of [.2,.59])box(u+1.8,v+y*h,w-3.6,h*.22,'#faf9ef')
    }
    path('M27 24L31 27L30 29L26 25ZM23 30Q24 36 20 37L19 35ZM25 29L28 30L27 36Q27 38 32 37L33 33Q37 40 29 40Q24 40 25 35ZM34 30Q40 31 38 35L36 36Z','#201c1a')
    for(let i=0;i<6;i++)box(3.6+5.6*i,42,2.6,1.18,'#6f655a')
  })
}

// A cook in a folded paper toque mixing a yellow filling in a red bowl.
function saltCook({path,oval,move},x,y,k){
  const skin='#f4b285',edge='#462e26',fold='#bfcec4',cloth='#f6f1df'
  move(x,y,k,k,0,()=>{
    const silhouette=(d,c,n=1.1)=>{
      path(d,c)
      path(d,edge,n)
    }
    silhouette('M14 63 Q25 49 34 47L49 46 Q65 45 75 54 L83 67L64 77L50 86L19 81Z',cloth)
    path('M19 62Q27 61 35 72L49 74Q39 88 26 80Z M68 52Q62 54 59 66Q64 61 73 60Z',fold)
    path('M27 65Q30 55 36 52M28 55L26 63M67 54Q63 57 63 65M54 58L53 66M47 56L49 63',edge,1.1)
    for(let i=0;i<3;i++)oval(33+1.4*i,58+4*i,1,1,edge)
    silhouette('M26 33C24 24 39 21 51 28Q58 30 60 37Q68 34 66 43Q65 47 60 47Q55 59 44 57Q30 58 26 48Q21 45 26 41Z',skin)
    path('M29 50Q48 61 61 42L58 49Q51 59 40 56Q34 55 29 50Z','#d4825b')
    silhouette('M49 27L60 31L61 38L54 36Z','#d99331')
    path('M62 41Q64 37 64 41M30 45Q40 47 46 41M45 40L48 43M33 41Q28 42 28 39Q28 37 32 38',edge,1.05)
    oval(31,35.5,3,2.6,cloth)
    oval(42,35.4,3.1,2.8,cloth)
    oval(30.6,35,1.35,2.1,edge)
    oval(41.2,35,1.45,2.1,edge)
    path('M27 32Q30 28 34 31M38 31Q43 27 47 32',edge,1.65)
    silhouette('M25 31 L25 17Q15 13 26 5Q31 2 35 4Q44 -2 52 3Q61 4 60 10Q70 14 63 23L56 24L57 32Q41 26 25 31Z',cloth)
    path('M26 14Q33 21 51 21Q43 18 40 10Q48 21 60 22Q51 23 54 29Q44 26 45 24Q39 24 34 19Q29 17 26 22Z',fold)
    path('M25 19L27 15 M29 14Q34 21 39 21 M41 12 Q46 22 56 24',edge,1.05)
    silhouette('M19 62Q27 83 48 91Q56 86 59 78Q57 67 19 62Z','#d13916')
    silhouette('M18 61 Q28 59 47 68T59 80Q48 83 18 61Z','#f75b16')
    silhouette('M23 62Q44 66 55 78 Q47 82 23 62Z','#ffca36',.85)
    silhouette('M17 58Q6 63 6 71Q7 78 20 83Q25 88 32 88L38 90Q42 90 40 86L37 84Q43 85 40 82L34 79Q29 78 26 77L20 69L23 64Z',skin)
    path('M13 61Q18 61 22 66L24 63Q21 59 17 58 M29 82L34 87 M32 81L38 86 M9 70L7 67',edge,1)
    silhouette('M65 61Q76 55 81 58Q92 68 82 74Q77 76 56 73L49 71L53 66L65 67Z',skin)
    silhouette('M41 75L74 57Q78 57 76 60L44 77Z','#e9bf32')
    silhouette('M51 65Q50 62 54 64Q56 61 58 64Q64 62 62 67Q61 70 57 71Q48 74 51 65Z',skin)
    path('M55 64L54 69 M59 64L58 68 M66 58Q73 53 81 58',edge,.95)
  })
}

// Reverse type on the old blue sack. The short flared ends of the strokes
// are wider than the thin rules printed at such a small size.
const titleBlocks=[
  'M4 27L18 27L19 5L32 7L30 27L40 27L45 21L54 29L51 34L49 82Q49 95 32 96L29 88L21 84L36 85L39 34L29 34Q26 79 4 96L1 93Q16 64 17 34L5 34Z M57 20L69 25H83L89 19L98 26L95 31V90L83 93V84H69V91L57 94Z M69 31V77H83V31Z',
  'M2 13H25L31 6L40 19H25Q24 30 18 43L25 43L29 38L37 44L34 51V83L25 86V80H17V88L8 91V58L2 62L0 58Q11 38 13 19H4Z M17 49V74H25V49Z M40 21L49 25H54V4L64 6V25H69V4L79 6V25H83L88 20L96 26L93 31V66L96 62L100 72H35L33 66H40Z M49 31V45H54V31Z M64 31V45H69V31Z M79 31V45H84V31Z M49 51V66H54V51Z M64 51V66H69V51Z M79 51V66H84V51Z M49 74L63 80L43 95L32 98L31 95Q43 86 49 74Z M73 75Q95 79 97 90Q94 98 89 95L72 78Z',
  'M43 1L60 5L57 9Q71 21 99 26L91 38L79 33L76 36V58L69 61H54L65 73L81 58L91 66L71 76Q79 82 98 84L90 96Q57 88 48 61H32V81L55 77L56 80L25 96L17 86L20 80V34L2 40L1 36Q31 20 43 1Z M27 29L32 31H47L41 18Q56 20 57 26L55 31H63L68 27L53 12Q43 20 27 29Z M32 37V43H65V37Z M32 49V55H65V49Z',
  'M13 5L27 11H75L81 4L94 13L90 17V83Q90 96 72 96L70 89L60 84L77 85V62H57V91L44 93V62H25Q19 87 3 97L1 94Q14 74 13 31Z M26 17V33H44V17Z M57 17V33H77V17Z M26 39L25 55H44V39Z M57 39V55H77V39Z',
  'M21 2L36 5L34 20H41L47 13L54 26H34V41L52 37L53 40L9 58L3 46L21 43V26H5L3 20H21Z M59 1L74 5L72 19Q91 21 96 33Q95 43 88 40L72 25V49L59 51Z M15 52L27 57H74L81 50L91 58L87 62V86L94 79L100 92H3L1 86H15Z M27 63V86H35V63Z M47 63V86H56V63Z M68 63V86H76V63Z'
]
function sackTitle({move,ctx},x,y,w,h){
  for(const [i,d] of titleBlocks.entries()){
    move(x+i*w/5,y,w*.00191,h*.01,0,()=>{
      ctx.fillStyle='#fffdf0'
      ctx.fill(new Path2D(d),'evenodd')
    })
  }
}

function saltFront(p){
  const {path,oval,fade,type,move}=p
  path('M-9 57C53 -8 171 5 253 101L246 271Q186 287 105 248Q39 222 -8 174Z',
    fade(0,0,221,24,'#d9ddda','#faf9f0','#f3f1e6','#e6e8e2'))
  saltMaker(p,38,23,.93)
  path('M78 35Q103 22 137 29T203 27Q174 34 139 32T78 35Z','#21669c')
  oval(120,94,79,28,fade(22,65,203,115,'#105892','#0b417d','#083378'))
  sackTitle(p,52.7,80.2,136,27)
  // Four progressively smaller blue ellipses below the title.
  for(const [i,[x,y,w,h,c]] of [
    [72,141,58,13,'#155e9e'],[64,165,40,10.5,'#257ab0'],[100,186,30,9,'#378bb6'],[137,198,18,6,'#67a6c5']
  ].entries())oval(x,y,w,h,c,i===3?.032:-.02)
  type('精制井矿盐',184,140,42,7,'#557388',500)
  saltCook(p,140,155,.98)
  type('净含量 500克',178,259,68,9.3,'#222326',700)
  type('重庆市盐业总公司专营',128,290,150,10.5,'#f6f8e8',700)
  move(33,257,1,1,-.05,()=>{
    path('M0 0L26 0L26 23L0 23Z',fade(0,0,24,19,'#c6dcd6','#fff6ef','#ddcad6','#b4d9da','#e5e2ad'))
    oval(13,11.5,9,9,'#267a921f')
    type('碘盐',13,12,17,7,'#7fa7a0',700)
  })
}
function saltBack(p){
  const {path,box,oval,type,lines,barcode,fade}=p
  path('M-2 48Q78 -4 130 22Q191 33 245 83V272Q119 260 0 224Z','#eaece9')
  saltMaker(p,26,36,.73)
  oval(163,75,47,15,'#1c608e')
  type('加碘食用盐',163,75,76,13,'#f4f5ed',700,true)
  lines(['品名 加碘食用盐','原料 精制盐 碘酸钾','净含量 五百克','产地 重庆','生产批号见封边'],23,92,77,13,'#254466')
  box(24,153,70,1.5,'#3b77a1')
  lines(['食盐专营','请置于干燥处','开袋后妥善保存'],25,166,68,12,'#245279')
  lines(['重庆市盐业总公司','加碘食用盐','食盐专营','请按袋面标记识别'],139,110,74,14,'#174b7d')
  barcode(140,175,72,47)
  type('净含量 500克',176,237,69,10,'#2c4252')
  box(104,8,26,317,fade(104,8,130,8,'#17344f42','#faf6e69a','#fcfcfc9a','#21436045'))
  for(let j=0;j<7;j++)box(111+j*2,8,1,316,j%2?'#525c7621':'#edf6f4c9')
  type('重庆市盐业总公司专营',118,290,168,12,'#f4f3e4')
}
function saltBase(p){
  const {rnd,height,path,box,oval,move,fade}=p
  box(0,0,240,height,fade(0,0,245,16,'#114579','#0c548c','#0e497f','#0a4770'))
  for(let i=0;i<38;i++){
    const top=i<15,x=rnd(6,234),y=top?rnd(7,54):rnd(223,331)
    const k=rnd(.51,1.49)
    if(i%4===1)oval(x,y,k*1.66,k*1.56,'#f5f4ebdc')
    else move(x,y,k,k,rnd(-.057,.057),()=>{
      path('M0 -10Q.1 -1.5 4 0Q.1 0 0 11Q-.13 1 -4 0Q-.19 .5 0 -10Z','#fdfbed')
      oval(0,0,2,3,'#ffffff69')
    })
  }
  if(p.back)saltBack(p)
  else saltFront(p)
}

// Four individual printing blocks on the strip below the brush logo.
const nameBlocks=[
  'M9 6Q28 7 27 20Q22 26 17 21L7 9Z M2 33Q16 33 20 43Q19 52 11 48Q10 42 2 36Z M4 70L11 70L31 31L33 33L21 72L24 88Q24 99 13 95L12 79L4 74Z M52 3Q72 3 69 15H79L86 9L94 20H32L30 15H57Z M39 23Q56 33 52 41L47 44L43 39L37 24Z M78 22L90 27L72 44H83L90 37L99 50H27L25 44H66Z M35 56L49 60H77L84 54L94 61L90 65V93L78 96V89H48V95L35 97Z M48 66V83H78V66Z',
  'M6 4L17 9H27L33 3L41 12L27 39Q43 53 36 69L26 76L18 65V95L6 97Z M18 15V63L26 61Q28 49 22 40L26 15Z M59 2L73 5L71 16H80L86 9L94 22H71V32H84L90 25L99 38H39L37 32H59V22H43L41 16H59Z M52 39L64 44Q57 55 37 59L36 56Z M70 39Q92 39 95 51Q94 57 88 55L69 42Z M55 50L68 55L63 60H79L85 55L94 63L76 79Q85 84 99 85L91 97Q78 94 66 85Q54 94 20 98L19 94Q49 86 60 79L52 68Q44 75 31 80L29 77Q48 65 55 50Z M57 66L67 75L76 65Z',
  'M17 2L30 5L29 27L33 22L41 33H29V41Q43 42 41 56L36 57L29 47V95L17 97V58L3 77L0 74Q13 54 15 33H4L2 27H17Z M55 3Q73 1 72 15H84L89 9L99 18L86 32L82 30L84 21H48L44 31L38 28Q36 25 42 11L47 15H61Z M56 22L68 27Q60 36 41 41L40 38Z M73 23Q94 29 94 40L89 42L70 27Z M56 36L68 41L64 48H84L90 42L98 54H74V66H82L87 60L95 72H74V82H83L89 76L97 88H74V95L62 98V54Q53 68 37 76L35 73Q50 59 56 36Z',
  'M25 3L38 5L37 13H62V3L75 5L74 13H84L90 5L99 19H74V24L62 26V19H37V25L25 27V19H4L2 13H25Z M82 23L93 31L78 32L91 38L72 52L68 51L76 32Q39 36 10 35L9 32Q53 30 82 23Z M18 37Q34 36 35 48L27 52L16 39Z M42 36Q57 34 57 48L50 52Z M44 51L58 53L56 60H83L90 53L98 66H62Q77 78 100 80L92 93Q65 86 56 68V96L44 98V72Q29 88 3 94L1 91Q23 79 35 66H5L3 60H44Z'
]

// The two logotype characters are different blocks cut into the same dark
// plate. Tops, ends, dry joins and the wider baseline are independent shapes.
function riverLogotype(p,x,y,k){
  const {path,box,move,oval}=p
  move(x,y,k,k,0,()=>{
    // Brush profiles follow the black plate on the 2010 prospectus cover.
    const wu=[
      'M15 12Q19 8 27 4L29 .4L38 .8L46 4L46 8L40 8L31 11L29 14L43 12Q49 11 47 19L45 26L40 30Q32 29 29 24L37 25Q40 24 40 17L28 16L27 34Q40 31 54 30Q67 32 64 43L59 55Q56 61 47 61Q37 61 34 55L44 55Q51 54 52 50L54 39L28 39L19 40L20 23L18 13Z',
      'M0 44Q20 44 29 41L50 41L48 48Q33 47 20 51L6 55Q0 56 0 44Z'
    ].join(' ')
    const jiang=[
      'M93 12L104 12Q108 12 107 18Q104 22 95 22L97 18L94 15Z',
      'M81 28L96 32L96 38L93 41Q82 39 81 33Z',
      'M84 50Q98 46 107 38L104 51Q99 57 92 60L87 58Z',
      'M115 26Q133 20 139 19L141 19L140 25L136 27Q139 36 134 43L150 40Q157 38 155 49L143 50L119 54L112 57L109 54L109 42L120 45Q124 41 130 35Q129 30 116 29Z'
    ].join(' ')
    const d=wu+' '+jiang
    move(.8,1.3,1,1,0,()=>path(d,'#a13f16',5.2))
    path(d,'#fffae1',4.35)
    path(d,'#141c23')
    path('M22 18L21 27 M11 47L32 44M48 33L56 32M96 14L101 14M127 23L136 20 M137 46L149 44','#6d6651',.49)
    oval(147,13.6,3.6,3.6,'#5e3319')
    oval(147,13.6,2.95,2.95,'#ebc88b')
    path('M146 15L146 12L147 12Q149 12 147 13.5L148 15M146 13.5L147 13.5','#452e1a',.74)
    box(20,63,112,.84,'#6c4728')
    box(20,87,112,.84,'#82572e')
    for(let i=0;i<5;i++){
      box(20+i*28,63,.7,24,'#65422498')
      if(i<4)move(22.8+i*28,65.25,.223,.202,0,()=>{
        p.ctx.fillStyle='#301d12'
        p.ctx.fill(new Path2D(nameBlocks[i]),'evenodd')
      })
    }
  })
}

// In the old pouch photograph the side dish covers a sky-blue oval. The
// crop includes glossy red pepper, translucent stem strips and parsley.
function pickleStillLife(p){
  const {path,box,move,ctx,oval,fade,rnd,type}=p
  const rim='M9 192 Q95 162 231 201 L231 304 L10 310Z'
  ctx.save()
  ctx.clip(new Path2D(rim))
  box(6,163,232,149,fade(17,185,25,284,'#89b0bc','#d4e4d7','#fbf7dc','#b8c1ad'))
  oval(98,284,93,17,'#9c593642')
  oval(120,292,96,10,'#bb451445')
  for(let i=0;i<17;i++){
    move(rnd(17,57),rnd(189,219),rnd(.76,1.12),rnd(.81,1.1),rnd(-1.24,1.08),()=>{
      path('M-4 10Q-13 5 -10 -1L-8 0Q-9 -7 -6 -9L-5 -6Q-3 -16 0 -14Q3 -14 6 -6L7 -8Q9 -6 8 -2L10 -4Q12 2 1 10Z',
        fade(0,-8,0,8,'#9cc040','#348021','#1f5221'))
      path('M-5 -5L0 0L5 -4M0 -8L1 15','#c4c44987',1.25)
    })
  }
  const palette=[
    ['#ba4f0b','#f5c64b','#c4600b','#a13a11'],
    ['#80300c','#ffae27','#d66f17','#9f3913'],
    ['#997513','#e9c746','#b77e16','#79420d'],
    ['#920e09','#fc4b13','#cf2708','#840b07'],
    ['#86360d','#d79b2d','#d98b19','#933014']
  ]
  const cuts=[
    'M-11 -48Q-8 -43 -5 -45L-1 -52L6 -48C4 -32 16 -16 8 -3L13 19L6 24Q12 35 7 43L3 45L-2 40L-5 48L-9 46Q-14 28 -6 18L-11 6Q-6 -12 -12 -23Z',
    'M-11 -46L0 -54L4 -51L5 -42L11 -50C17 -33 7 -18 11 -9L5 -5L6 9C8 14 7 24 19 38L9 45L5 50L-4 42L-3 39Q-14 13 -11 4Q-15 -22 -11 -46Z',
    'M-8 -42L-5 -47L8 -51L10 -30L6 -24Q-4 -5 8 11L17 20L10 44L-2 47L1 38L-9 41Q-2 27 -7 16L-13 5Q-9 -1 -8 -27Z',
    'M-2 -46L9 -57L7 -44L13 -47Q7 -30 15 -4L11 -1L14 6L11 2Q9 27 6 38L0 49L-6 43L-1 23Q0 12 -4 4L-6 -10Q-7 -26 -2 -46Z'
  ]
  // Draw cut faces and fibres within the contours. Short bent ends, torn
  // edges, chilli flecks and reflected oil break up the separate slices.
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
    const pepper=(i+j*4)%5===2||i===1&&j===3
    const colors=palette[pepper?3:[0,1,2,4][(i+2*j)%4]]
    const x=36+i*14.36+rnd(-8,8),y=236+j*7+rnd(-7,6)
    const angle=rnd(-.61,.56)
    move(x,y,rnd(.47,1.18),rnd(.47,.94),angle,()=>{
      const d=cuts[pepper?3:(i+j*2)%3]
      move(1.7,2.9,1,1,0,()=>path(d,'#591609b0'))
      path(d,fade(-10,1,11,-2,...colors))
      ctx.clip(new Path2D(d))
      path('M-11 -46L6 -51Q-4 -33 5 -23L7 -9L-14 3ZM-13 19L-3 13L6 19L2 37L-8 42Z','#fee19046')
      path('M-7 -35Q-4 -43 1 -45 M-6 6Q-4 9 -5 16 M-4 29L-2 33 M6 7L8 14','#fff9b9b8',1.27)
      path('M8 -31L3 -25M6 -22L2 -19M6 -7L-1 -4M8 21L6 28 M-1 37L6 33','#ad450970',1.1)
      path('M-1 -41Q-5 -3 1 17L3 44 M3 -44Q1 -22 6 -8T5 34','#f4cb655f',1.1)
      for(let k=0;k<24;k++){
        const cx=rnd(-11,11),cy=rnd(-47,46)
        oval(cx,cy,rnd(.41,2.06),rnd(.47,2.21),k%3?'#90210db3':'#ffd578ca',rnd(-1,1))
        if(k%5===2)oval(cx-.6,cy-1,1.4,.73,'#fffae4d2')
      }
    })
  }
  for(let i=0;i<156;i++){
    const x=rnd(35,175),y=rnd(216,288),r=rnd(.33,1.47)
    oval(x,y,r*.91,r*1.63,i%4?'#fff0939a':'#fe3d0cca',rnd(-1,1))
    oval(x+.45,y-.58,.74,r*.49,'#fffadbdc')
  }
  ctx.restore()
  // Folded fan in the lower right. The historical portrait itself is omitted.
  const fan='M121 340Q135 291 178 277Q203 270 231 283L231 341Z'
  path('M122 340L144 288Q153 268 171 253Q205 233 231 227L231 335Z',
    fade(153,255,215,291,'#b0a445','#eab84b','#f9ebb0','#afc190'))
  path('M145 289 Q188 254 229 242 M154 284Q182 264 211 259','#eff8bf91',2.5)
  path(fan,fade(124,310,230,344,'#d6e6ea','#eef5ec','#b3cdd7'))
  ctx.save()
  ctx.clip(new Path2D(fan))
  for(let i=0;i<17;i++){
    const x=93+i*9
    path('M208 366L'+x+' 264',i%2?'#6f8a9960':'#ffffffe5',1.63)
  }
  ctx.restore()
  path('M121 340Q135 291 178 277Q203 270 231 283','#425859',1.65)
  type('重庆市涪陵榨菜集团',197,334,58,5.9,'#37322a',700)
  // The small dark-rimmed circular origin mark has a pale centre.
  for(const [i,c] of ['#693214','#ece080','#384222','#ffebac','#e4cc6b'].entries())
    oval(43,282,18-i*2.5,17-i*2.5,c)
  for(let i=0;i<11;i++){
    const a=TAU*i/11
    oval(43+12*cos(a),282+11*sin(a),1.11,1.48,'#fff7d9')
  }
  type('涪陵',43,282,16,7.3,'#853e18',800,true)
  type('净含量100克',43,303,57,8.3,'#242c2d',700)
}

function zhaFront(p){
  const {path,box,oval,type,fade,move}=p
  box(0,0,240,352,fade(18,4,227,0,'#c33716','#dd481a','#e95318','#c1300d','#ac2811'))
  box(11,122,218,115,fade(34,114,221,194,'#b42109','#e55113','#efa121','#ffce37','#c72208'))
  // Warm foil and the swept, shadowed fold under the maker's name.
  const gold='M10 6H230V179C150 201 89 111 10 146Z'
  path(gold,'#85210c',5)
  path(gold,fade(106,9,126,175,'#c63613','#d2531d','#ef9e43','#f8d79b','#ffefbe','#d67f2c','#bd3613'))
  path('M10 133C87 96 142 189 230 169L230 178C139 196 91 110 10 144Z',
    fade(12,130,233,181,'#9a4927','#f1d18d','#fff4d3','#ffe58b','#9f2b0d'))
  path('M10 144C93 110 138 201 230 178','#ad3015',3.45)
  path('M10 138C87 106 144 198 229 174','#ffeaca8c',1.4)
  riverLogotype(p,41,24,1.03)
  move(172,163,1,1,-.07,()=>{
    oval(1,2,30,20,'#8a2811')
    oval(0,0,29,19,'#f7c876')
    oval(0,0,27,17.6,'#c12812')
    oval(0,0,24.75,15.2,'#fff1ad')
    oval(0,0,23.8,14.2,fade(-2,-9,3,15,'#ed2c19','#c81008','#ae1d17'))
    type('红 油',0,-6,27,10,'#fff3db',900,true)
    type('榨 菜',0,5.5,33,11.5,'#fff5dc',900,true)
  })
  pickleStillLife(p)
  box(11,311,113,23,fade(11,318,130,323,'#ffd277','#ffdd99','#ffefbf'))
  type('畅销全球20多年',69,322,110,14.5,'#b92111',900,true,'#fff0b2')
}
function zhaBack(p){
  const {box,type,lines,barcode,fade}=p
  const umber='#66230d'
  box(0,0,240,352,fade(5,0,235,0,'#bc3514','#d43b11','#ae240b'))
  box(12,19,216,314,fade(24,1,228,15,'#e2aa51','#fff0ba','#ecc07f'))
  riverLogotype(p,32,33,.51)
  type('红油榨菜',161,52,87,17,'#ad2211',900,true)
  box(24,91,194,1.45,umber)
  lines(['品名　乌江涪陵榨菜　红油榨菜','配料　青菜头、食用盐、辣椒、香辛料','食用方法　开袋即食，佐餐、配粥','储存方法　置于阴凉、干燥处','净含量　100克　　　　产地　重庆','生产日期及批号见封边'],26,111,202,16,umber)
  box(24,202,194,1.56,umber)
  type('重庆市涪陵榨菜集团股份有限公司',118,219,184,11,umber,700)
  type('涪陵榨菜',70,253,79,14,'#b9290e',700,true)
  type('乌江',69,281,57,23,umber,800,true)
  barcode(125,240,87,57)
  type('净含量　100克',120,316,125,12,umber,700)
}

// Film gathers at the sealing bar, especially at the corners. The long shallow
// creases can catch light independently of the large deformed geometry.
function seal(p,salt){
  const {height:h,path,box,oval,move,rnd,fade}=p
  const dark=salt?'#163a60':'#681c13'
  for(const side of [-1,1])move(side<0?0:240,0,-side,1,0,()=>{
    const w=salt?23:15
    const edge=fade(0,0,w*1.7,0,dark+'7a','#ffe6a50f',dark+'42','#fffaff18','#7f640900')
    box(0,0,w*1.7,h,edge)
    if(!salt){
      box(0,2,9,h-4,'#a4200abd')
      box(8.1,3,1.1,h-6,'#fdf3c289')
      box(9.5,4,1.35,h-8,'#6e08085f')
      for(let y=4;y<h-4;y+=2.7)box(1,y,rnd(5,8),1.2,'#ffc65d61')
    }
    for(let j=0;j<10;j++){
      const y=rnd(21,h-9),x=rnd(10,24),l=rnd(13,56),a=rnd(-.26,.25)
      move(x,y,.98,l/55,a,()=>{
        path('M-2 0Q4 -28 -1 -55Q8 -33 1 -2Z',dark+'36')
        path('M-2 0 Q1 -22 -1 -55Q4 -23 -2 0Z','#fffbea98')
      })
    }
    for(let j=0;j<19;j++){
      const x=rnd(8,24),y=rnd(8,h-10)
      oval(x,y,rnd(.27,1.29),rnd(1,5.5),'#fff7d598',rnd(-.35,.22))
    }
  })
  for(const side of [-1,1])move(0,side<0?0:h,1,-side,0,()=>{
    const k=salt?12:10
    box(0,0,240,k,fade(0,0,0,k,'#46260f61','#fff4e341','#311d2523'))
    box(0,k-.5,240,1.35,'#150b0b51')
    box(0,k-1.8,240,1.27,'#fff3c963')
    for(let i=.8;i<240;i+=2.12){
      const length=rnd(.45,.97)*k
      box(i,0,.9,length,i%4<2?'#faf2db72':'#220e2034')
    }
    for(let j=0;j<14;j++){
      const x=rnd(6,234),k=rnd(.36,1.4),side=x<120?-1:1
      move(x,9,k,k,side*rnd(.08,1.22),()=>{
        path('M-3 -1 L9 31 Q.5 17 -3 -1Z',dark+'36')
        path('M-3 -1L-.7 -1L7 26Z','#fffdeb66')
      })
    }
  })
  // Narrow melt folds at the seam lose their shine in the concave part.
  for(const side of [-1,1])move(side<0?0:240,0,-side,1,0,()=>{
    const pale=salt?'#e9f4fd':'#fff4c9'
    for(let i=0;i<7;i++){
      const x=rnd(11,39),y=rnd(23,h-24)
      move(x,y,rnd(.4,.94),rnd(.76,1.5),rnd(-.98,.98),()=>{
        path('M0 -10L8 0Q8 21 19 46L12 38L4 9Z',
          fade(1,-4,13,9,dark+'00',dark+'46',dark+'00'))
        path('M4 1L12 29L7 19Z',pale+'73')
        path('M6 1L10 13L17 19L9 16Z',pale+'81')
      })
    }
  })
  const plastic=fade(0,186,224,145,'#2d201734','#fff3df2b','#ffffff04','#ffffff00','#fff7eb1e','#33201224')
  box(0,0,240,h,plastic)
  for(let j=0;j<360;j++){
    const x=rnd(0,240),y=rnd(0,h)
    box(x,y,rnd(.24,1.63),rnd(.21,1.48),j%3?'#fff6dd39':'#2a142326')
  }
}
function paint(salt,back){
  return (ctx,w,h)=>{
    const p=plate(ctx,w,h,salt,back)
    if(salt)saltBase(p)
    else if(back)zhaBack(p)
    else zhaFront(p)
    seal(p,salt)
  }
}
export const zha={
  front:card('pickles/front','乌江涪陵榨菜',192,280,paint(false,false),0xcd4111),
  back:card('pickles/back','红油榨菜配料',100,146,paint(false,true),0xc43510)
}
export const iodized={
  front:card('pickles/salt','晶心加碘食用盐',180,252,paint(true,false),0x14618a),
  back:card('pickles/saltBack','食用盐袋背',106,142,paint(true,true),0x19609b)
}
