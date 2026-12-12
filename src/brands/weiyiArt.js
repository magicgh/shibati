import { card, ink } from './print.js'
import { rng } from '../math.js'

// Label coordinates are unrolled circumferential distances, not a flat view.
// The leaf mark, the round counter of 唯, and the 90 button are separate dies.
const pine='#075337',deep='#003922',white='#fffdef',red='#c42629'
function gradient(g,stops){
  for(const [u,color] of stops)g.addColorStop(u,color)
  return g
}
const wash=(c,x,y,u,v,stops)=>gradient(c.createLinearGradient(x,y,u,v),stops)
function line(c,d,color,w=0){
  const shape=typeof d==='string'?new Path2D(d):d
  if(w){
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke(shape)
  }else{
    c.fillStyle=color
    c.fill(shape,'evenodd')
  }
}
function oval(c,x,y,w,h,color){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,Math.PI*2)
  c.fill()
}
function type(c,text,x,y,w,h,color,weight=600,tilt=0){
  c.save()
  c.fillStyle=color
  c.font=weight+' 100px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.translate(x,y)
  c.transform(1,0,-tilt,1,0,0)
  c.scale(w/Math.max(1,c.measureText(text).width),h/100)
  c.fillText(text,0,-3)
  c.restore()
}

function wordmark(c,accent,base){
  // Keep slanted counters in both 口 forms even when only a few texels wide.
  const dies=[
    'M46 2H58L56 12H65L67 2H79L78 12H87L86 22H77V28H86L85 36H76V42H85L84 50H75V55L85 54L84 63L39 70L40 52L40 24Z M54 22H65V28H54Z M53 37L64 36V42L53 43Z M52 52L63 51V57L52 58Z',
    'M94 7L100 7L97 60L91 61Z M103 3L112 2L109 58L100 59Z M115 10H119V30H113Z',
    'M132 2H143L132 17L142 16L141 10H149L153 24L118 27Z',
    'M115 46Q116 36 129 30Q146 23 151 32Q154 43 139 53Q124 62 117 56Q113 53 115 46Z M124 46C123 55 140 47 141 39C142 31 126 36 124 46Z',
    'M1 40C2 23 20 15 35 19Q56 25 54 40C53 54 40 66 23 65C7 64 -2 54 1 40Z M14 41C13 54 37 56 40 42C43 28 17 28 14 41Z'
  ].map(d=>new Path2D(d))
  c.lineJoin='round'
  for(const shape of dies)line(c,shape,base,8)
  for(const shape of dies)line(c,shape,accent)
  line(c,dies[4],base,1.7)
}
function logo(c){
  const body='M136 142C111 101 155 72 171 118L193 186L215 115C228 76 272 97 255 140L229 232C215 282 164 278 153 230Z'
  line(c,body,'#115b2f',9)
  line(c,body,white,5)
  line(c,body,gradient(c.createRadialGradient(195,172,5,193,168,113),[
    [0,'#29c653'],[.68,'#009649'],[.85,'#007d3d'],[1,'#005235']
  ]))
  line(c,'M133 124Q130 106 150 104M161 109Q166 112 177 153M211 149Q218 119 224 111M174 252Q192 269 211 253','#aee79b',2.7)
  c.save()
  c.translate(112,155)
  c.scale(1,1.04)
  c.transform(1,.004,-.037,1,0,0)
  wordmark(c,white,deep)
  c.restore()
  c.save()
  c.translate(248,233)
  c.scale(.88,.89)
  c.translate(-239,-222)
  oval(c,239,222,22.5,22.4,deep)
  oval(c,239,222,19.3,19.3,wash(c,222,212,254,236,[[0,'#ffefa1'],[.7,'#f1d443'],[1,'#dbb533']]))
  // Numerals are drawn in the condensed, pointed oval style of the badge.
  line(c,'M228 229C228 236 236 236 237 223C239 210 235 208 231 209C225 210 223 226 231 224L233 223Q233 233 230 231L230 228ZM231 212Q235 207 233 219Q230 226 231 212ZM244 209C237 210 236 237 245 234C253 232 254 207 244 209ZM244 212Q248 207 246 226Q243 239 243 223Q243 215 244 212Z',deep)
  c.restore()
}

// Split pea-shaped buds are irregularly spaced on the die. The two far
// columns have more horizontal spread to compensate for the turning glass.
function wreath(c){
  for(const [x,y,a,s,t,g] of [
    [71,86,-.92,1.46,1.08,0],[146,62,-.39,.95,.91,1],[234,52,.42,1.04,1.18,1],
    [286,95,1.09,.76,.65,0],[317,161,1.59,1.29,1.32,1],
    [282,244,2.23,1.17,1.07,0],[237,283,2.66,.69,.79,0],
    [173,290,3.54,1.17,1.07,1],[95,250,3.99,1.21,1.07,0],[52,178,4.71,1.46,1.54,1]
  ]){
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.scale(s,t)
    const shape='M-29 -8Q-36 -32 -21 -20Q-11 -10 -5 -8Q-7 -28 2 -27Q12 -24 11 -7Q19 -9 25 -20Q36 -34 34 -13Q27 10 6 13Q-19 16 -29 -8Z'
    c.translate(1.5,3)
    line(c,shape,'#033d2c80')
    c.translate(-1.5,-3)
    line(c,shape,wash(c,-16,-20,8,15,g?
      [[0,'#fff79e'],[.42,'#ffdb4c'],[.71,'#f6bd23'],[1,'#e6ac27']]:
      [[0,'#d8ef99'],[.55,'#b6e473'],[1,'#71bb4e']]))
    line(c,'M-26 -12Q-17 4 2 6Q17 6 27 -10',g?'#ffec8d':'#dff9ad',2.4)
    c.restore()
  }
}

// Fine plate grain, the narrow white reflection of a shop doorway, and a
// second much softer streak from the ceiling tube. Printed paper is opaque.
function glaze(c,seed){
  const r=rng(seed)
  for(let i=0;i<790;i++){
    c.fillStyle=i%4?'#fff4ba13':'#1536260e'
    c.fillRect(r(0,384),r(0,512),r(.4,1.42),r(.6,1.77))
  }
  c.fillStyle=wash(c,0,16,383,12,[[0,'#00392722'],[.08,'#ffffff00'],[.165,'#10382417'],
    [.173,'#ffffff1b'],[.197,'#fcffeb45'],[.228,'#fcffe30d'],[.261,'#f4ffef00'],
    [.37,'#f4ffef00'],[.675,'#f4ffef00'],[.735,'#ffffff37'],
    [.768,'#ffffff0c'],[.84,'#baba8a00'],[.964,'#00392716'],[1,'#00392722']])
  c.fillRect(0,0,384,512)
  // Beads of moisture catch a narrow, offset highlight above the darker
  // lower edge of each drop. Avoid obscuring the wordmark.
  for(let j=0;j<122;j++){
    const x=r(3,381),y=r(4,501),a=r(.7,2.26),b=r(1,1.72)*a
    if(x>101&&x<263&&y>92&&y<265)continue
    oval(c,x,y+.46,a,b,'#09312038')
    oval(c,x,y-.22,a*.94,b*.81,'#fffdf621')
    oval(c,x-.22*a,y-.48*b,a*.57,b*.32,'#fffdf68b')
  }
}
function stamps(c){
  // These marks represent the small inked devices on either side of the
  // slogan. No fictitious registration numbers or scan targets.
  line(c,'M44 424L78 410L111 424L78 421Z M46 431L79 445L108 430L77 433Z','#449cc2')
  type(c,'蓝剑饮品',78,455,54,11,'#477d99')
  line(c,'M285 430Q304 401 324 429Q305 417 285 430 M286 436Q304 452 323 435Q324 448 305 451Q288 449 286 436 M291 433 Q306 421 317 433Q304 446 291 433',pine)
  type(c,'植物饮品',304,460,55,11,pine)
  line(c,'M129 461Q152 438 189 454Q228 473 263 412M131 466Q158 443 190 460Q222 480 257 433',pine,2.1)
  type(c,'喝唯怡',165,432,56,17,'#158553',650,.18)
  type(c,'更美丽',219,432,52,17,'#0b7243',800,.18)
}

export const front=card('weiyi/front','唯怡90植物蛋白饮品',312,388,(c,w,h)=>{
  c.scale(w/384,h/512)
  c.lineCap='round'
  c.lineJoin='round'
  line(c,'M0 0H384V204C327 251 285 323 192 323S57 251 0 204Z',
    wash(c,43,0,34,322,[[0,'#006439'],[.36,'#00753a'],[.72,'#009e3e'],[1,'#5ebf3c']]))
  type(c,'蓝剑饮品',43,36,66,15,'#daead8')
  oval(c,192,173,99,107,'#004e3290')
  oval(c,192,172,96,103,gradient(c.createRadialGradient(178,137,18,197,183,119),[
    [0,'#bce98f'],[.46,'#7ed55b'],[.89,'#3db34d'],[1,'#13893a']
  ]))
  logo(c)
  wreath(c)
  type(c,'花生 · 大豆',192,345,164,23,'#157c43',850,.16)
  type(c,'天 然 维 生 素',192,369,131,14,'#43835a',500)
  type(c,'植物蛋白饮品',192,395,155,27,pine,780)
  line(c,'M66 396H103M280 396H316','#61966b',1.5)
  stamps(c)
  line(c,'M0 478H273V488H0Z',red)
  type(c,'净含量245',329,482,96,17,'#274339')
  glaze(c,3241)
},0xfff8e4)

export const back=card('weiyi/back','唯怡配料与净含量',192,228,(c,w,h)=>{
  c.scale(w/384,h/512)
  c.lineJoin='round'
  line(c,'M0 0H384V204C351 183 362 42 306 42H78C22 42 33 183 0 204Z',pine)
  type(c,'唯怡植物蛋白饮品',193,77,193,22,pine,810)
  const rows=[
    '产品类别　植物蛋白饮料','主要原料　水、白砂糖、花生、大豆','本品含有花生、大豆及其制品',
    '请置于阴凉干燥处保存，避免日晒','少许沉淀属正常现象，饮用前请摇匀','开瓶后请尽快饮用',
    '请勿撞击玻璃瓶身，空瓶请回收','生产日期及批号见瓶盖或瓶身'
  ]
  for(let i=0;i<rows.length;i++){
    const line=rows[i]
    const span=Math.min(261,line.length*16.7)
    type(c,line,62+span*.5,112+i*21,span,15.7,'#345e3c',450)
  }
  line(c,'M56 279H325M56 282H325','#1f6441',1.7)
  type(c,'四川斯比泰饮料食品有限公司',190,308,257,18,pine,750)
  type(c,'四川　什邡',109,336,102,16,'#305a3b',450)
  type(c,'净含量　245毫升',241,336,132,16,'#305a3b',450)
  // A small, unnumbered row of bars for the reverse-facing checkout edge.
  const r=rng(245)
  for(let x=77;x<311;){
    const t=r(1,4.4)
    c.fillStyle=x%4<.45?'#274938':'#334a37'
    c.fillRect(x,365,t,72+(x<83||x>303||Math.abs(x-195)<3?9:0))
    x+=t+r(1,3.1)
  }
  type(c,'玻璃瓶循环使用',193,457,136,12,pine,500)
  line(c,'M56 478H384V488H56Z',red)
  type(c,'毫升',25,482,39,17,'#274339')
  line(c,'M349 0L351 512','#6b604a25',2.3)
  glaze(c,96455)
},0xfff8e4)

// The renderer uses a single opaque pass. Bake two different impressions
// of transmitted light (a pale enamel cooler and a warm restaurant) into
// the long clear part of the neck. The shoulder still catches the live sun.
function transmission(c,x,opened){
  c.save()
  c.translate(x,74)
  c.beginPath()
  c.rect(0,0,85,96)
  c.clip()
  c.fillStyle=wash(c,0,0,85,0,[
    [0,'#b5c0ae'],[.073,'#e1e5dc'],[.109,'#7d8b80'],[.161,'#ebedda'],
    [.219,'#ceced0'],[.279,opened?'#a0977f':'#8d9b8d'],
    [.362,opened?'#827962':'#b6c2bc'],[.47,opened?'#bbb7a0':'#d7dfd6'],
    [.53,opened?'#9a9176':'#c4cbbd'],[.641,opened?'#756f59':'#99aba5'],
    [.69,'#bfc9b6'],[.756,'#e8ebe7'],[.804,'#9caba5'],[.862,'#718074'],
    [.911,'#d8dccc'],[.976,'#acada5'],[1,'#b5c0ae']
  ])
  c.fillRect(0,0,85,96)
  line(c,'M0 33Q38 24 85 33V65Q64 52 47 62Q24 65 0 54Z','#fcfff114')
  line(c,'M0 74Q31 63 79 73L85 90H0Z','#a69b8732')
  // The straw bends slightly in projection through the thick glass. Its
  // un-refracted continuation above the mouth is actual table geometry.
  if(opened){
    const tint=wash(c,39,30,54,31,[[0,'#a2755296'],[.16,'#d89f7ea1'],[.31,'#ffdaacb8'],
      [.59,'#fff0d5ac'],[.91,'#e99a5da1'],[1,'#bd714477']])
    line(c,'M44 0L56 0L54 19L53 29L45 91H36L42 27L45 20Z',tint)
    line(c,'M47 7L48 7L47 20L45 25L39 79L38 83L43 26L45 20Z','#ad5b3848')
  }
  const roll=opened?21:14
  c.save()
  c.translate(0,roll)
  line(c,'M0 -9Q34 -13 85 -8L85 2Q52 11 0 2Z','#fffce784')
  line(c,'M0 1Q41 10 85 1M0 -9Q45 -14 85 -9','#fffcebc9',1.65)
  line(c,'M0 4Q43 14 85 4M0 -6Q39 -11 85 -6','#6f756a80',1.4)
  line(c,'M9 -6C25 -5 16 4 34 4S73 0 76 -5Q57 0 26 -1Z','#c2bba362')
  line(c,'M17 -4Q18 5 28 3L26 0ZM56 -4Q71 -6 61 0Z','#fffdeae8')
  c.restore()
  line(c,'M26 0L29 2L30 17L28 20L26 69L24 73L24 30L26 20Z','#fffff7af')
  line(c,'M58 21L60 22L63 81L59 83Z','#fcfff1a8')
  line(c,'M64 27L65 27L66 83L64 80Z','#fffef2c6')
  line(c,'M13 20L14 79M72 19L75 84','#617b7848',.85)
  c.fillStyle=wash(c,0,64,0,96,[[0,'#fff8df00'],[.47,'#fffbec24'],[.73,'#f4ecc266'],[1,'#fff4d9e5']])
  c.fillRect(0,64,85,32)
  line(c,'M0 86Q7 88 23 87T53 87Q78 88 85 86V96H0Z','#fff2d4')
  line(c,'M0 85Q44 89 85 85','#f8fcf2cc',1.6)
  const rnd=rng(opened?833:832)
  for(let j=0;j<116;j++){
    const u=rnd(1,84),v=rnd(1,88),size=rnd(.22,.89)
    oval(c,u,v,size,size*1.26,'#36484246')
    oval(c,u+.12,v-.31,size*.76,size*.73,'#fffef8a1')
  }
  c.restore()
}
export const neck=card('weiyi/neck','唯怡卷草瓶颈',174,170,c=>{
  transmission(c,0,false)
  transmission(c,89,true)
  c.scale(.5,.5)
  c.lineCap='round'
  const gold=wash(c,0,0,0,95,[[0,'#d3c69d'],[.5,'#927645'],[1,'#b99d64']])
  for(let j=0;j<4;j++){
    c.save()
    c.translate(j*87,0)
    line(c,'M0 30C22 -2 72 13 71 41S43 67 39 49Q35 31 50 30C62 29 62 46 52 43Q48 38 53 35M0 91C47 111 95 64 73 36Q49 6 25 22Q6 34 22 57Q41 90 75 81M0 73Q27 82 34 94',gold,2.6)
    line(c,'M2 82Q18 84 29 96Q8 92 2 82ZM32 78Q53 62 66 74Q42 75 45 83ZM21 55Q13 22 0 18Q4 34 21 55ZM69 30Q91 27 83 9Q73 18 69 30Z',gold)
    oval(c,28,38,4.2,4.2,gold)
    line(c,'M24 24L33 52M16 32L40 45M18 47L38 28',gold,2)
    c.restore()
  }
  c.fillStyle=red
  c.fillRect(0,101,348,12)
  for(let j=0;j<8;j++){
    c.save()
    c.translate(j*43.5,118)
    line(c,'M0 17Q7 -5 21 9Q30 -6 43.5 17Q28 4 24 20Q21 27 18 20Q14 4 0 17Z',pine)
    oval(c,7,18,2.8,3.1,pine)
    oval(c,34,18,2.8,3.1,pine)
    c.restore()
  }
},0xfcefd1)

// The atlas already insets half a texel, so offsets span the centres of the
// outermost texels. Two unpainted rows isolate the ornament from both views.
export function neckInk(f,u,du,a,b,open){
  if(b<=.759)return ink(f,neck,u,98/169,du,71/169)
  const k=95/(169*((open?1:.975)-.759))
  return ink(f,neck,((open?89:0)+84*u)/173,(a-.759)*k,84*du/173,(b-a)*k)
}
export const seal=card('weiyi/crown','唯怡瓶盖',60,60,(c,w,h)=>{
  c.translate(4,h*.29)
  c.scale((w-8)/154,h*.42/70)
  wordmark(c,'#f4e9b6','#0d573a')
},0x18643e)
