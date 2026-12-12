import { rng } from '../math.js'
import { card } from './print.js'

// Measured against the small yellow-sleeved 鲜味生抽 on the second shelf
// in the Upstream News factory visit. Registration and wear are drawn once.
// The reverse type and fold are a reconstruction. See the QA source notes.
const lacquer='#b0211c', cream='#fff5dd', dark='#301f16'

function shape(ctx,d,c){
  ctx.fillStyle=c
  ctx.fill(new Path2D(d),'evenodd')
}

function fineType(ctx,line,x,y,w,h,c,weight=450){
  ctx.save()
  ctx.font=weight+' 52px "Noto Serif CJK SC", "Songti SC", SimSun, serif'
  ctx.translate(x,y)
  ctx.scale(w/Math.max(1,ctx.measureText(line).width),h/52)
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillStyle=c
  ctx.fillText(line,0,2)
  ctx.restore()
}

// White-on-vermilion double keyline seal. Each centre character is built
// as part of the die: square counters in 黄, paired open terminals in 花.
function emblem(ctx,x,y,width){
  ctx.save()
  ctx.translate(x-width*.5,y-.22*width)
  ctx.scale(width/220,width/220)
  function rim(delta,color){
    const l=delta,r=220-delta,t=delta,b=96-delta,o=22+delta*.53,a=220-o
    shape(ctx,'M'+l+' 48L'+o+' '+t+'H'+a+'L'+r+' 48L'+a+' '+b+'H'+o+'Z',color)
  }
  rim(0,'#e49b48')
  rim(1,cream)
  rim(3.8,lacquer)
  rim(6.5,cream)
  rim(9,lacquer)
  rim(11.4,cream)
  rim(13.5,'#bd201e')
  ctx.fillStyle=cream
  for(const x of [48,69])ctx.fillRect(x,24,7.4,12)
  for(const [x,y,w,h] of [[39,27,46,6],[37,37,50,5.7],[59,41,7.2,24],[41,45,42,5.2],[41,53,42,4.9],[41,61,42,5.2],[41,47,6,18],[77,47,6,18]]){
    ctx.fillStyle=cream
    ctx.fillRect(x,y,w,h)
  }
  shape(ctx,'M49 66H58L51 73H41ZM68 66H77L85 73H75Z',cream)
  shape(ctx,'M89 27H97V24H104V27H110V34H104V37H97V34H89ZM118 27H124V24H131V27H138V34H131V37H124V34H118Z',cream)
  shape(ctx,'M89 43H96L99 39H108L105 43H110V50H104L98 73H89L96 50H89ZM115 39H123V44L137 40V48L123 51V63Q123 66 127 66H138V73H124Q115 73 115 65Z',cream)
  shape(ctx,'M143 25H186V72H143ZM150 31V65H179V31Z',cream)
  shape(ctx,'M154 35H175V41H154ZM152 44H177V50H171V55Q171 57 177 57V63H171Q165 63 165 58V50H162Q162 60 153 63V56Q156 54 156 50H152Z',cream)
  ctx.restore()
}

// Small brush cut of the four product characters, independent of the
// shopkeeper's handwriting. Ink tails run into the following character.
const fresh=[
  'M22 6Q31 8 31 12L23 21L37 16Q39 15 44 22L32 33L28 32L34 22Q29 25 20 26L8 37L6 36Q20 17 22 6Z',
  'M10 40L18 42L16 64L13 66Q9 62 10 55ZM15 39Q23 36 38 31Q44 29 48 34L45 40Q42 57 38 61L34 60L37 38Q26 43 15 43Z',
  'M25 39L30 39L28 60L23 61ZM15 51Q22 48 38 45L37 49L16 55ZM14 62L38 54Q43 56 38 59L14 66Z',
  'M5 76Q16 76 48 63L48 66L10 84Q6 83 5 76ZM12 77L37 67L34 70L14 79Z',
  'M51 12Q60 15 62 23Q61 30 56 26Q51 22 51 12ZM76 4Q83 3 86 10Q80 18 68 24L66 23Q75 11 76 4Z',
  'M45 31Q53 33 75 25Q81 23 84 29Q77 32 53 37Q47 37 45 31Z',
  'M48 46Q59 46 77 39L84 43L82 45Q65 48 56 52Q50 52 48 46Z',
  'M41 61Q56 59 75 53Q88 48 96 57Q91 57 87 58L80 57Q58 60 49 67Q45 67 41 61Z',
  'M61 33Q67 30 71 35L69 54L68 72L66 95Q61 94 60 83L63 41Z'
]
const taste=[
  'M8 34L14 36L14 58L10 65Q7 65 7 57ZM12 35Q15 33 27 28L34 33L30 53L24 55L26 35L14 40Z',
  'M11 56Q18 54 28 50Q34 51 33 55L14 61Z',
  'M35 32Q48 31 60 25Q68 22 75 20Q82 19 84 24L61 30L44 36Q40 38 35 32Z',
  'M31 47Q44 46 63 38Q85 32 90 35L92 39Q65 41 44 51Q35 54 31 47Z',
  'M50 10Q60 9 62 14Q59 28 60 51L58 83Q55 89 52 83L51 62L53 25Z',
  'M54 43Q53 57 32 72L18 77Q40 60 45 46ZM57 44C68 47 74 59 94 60L98 62Q94 66 80 68Q70 65 57 44Z'
]
const raw=[
  'M23 23Q31 21 33 26Q28 40 8 52L7 50Q21 32 23 23Z',
  'M25 36Q47 31 65 24Q76 21 79 29Q68 30 55 34L30 41Z',
  'M41 9Q49 9 54 14L51 28L49 52L47 79L39 80Q41 54 43 32Z',
  'M22 57Q29 57 51 48L66 44Q73 44 75 50L58 53L31 63Q26 63 22 57Z',
  'M5 82Q16 83 48 74Q70 68 82 68Q91 68 96 76L76 75L82 73Q64 73 39 80Q12 91 9 88Z'
]
const draw=[
  'M4 34Q11 35 25 28Q38 23 42 29L36 32Q27 32 13 39Q7 40 4 34Z',
  'M19 12Q27 10 31 15L28 45L26 74L23 88Q19 88 8 74L18 77Q21 52 21 29Z',
  'M2 57Q12 55 39 39L39 42Q27 53 7 65Q4 64 2 57Z',
  'M42 43L49 45L47 70L44 75Q41 75 40 68Q42 57 42 43Z',
  'M44 43Q60 36 79 29Q87 27 91 34L86 47Q83 64 77 71L74 70L79 36Q64 42 48 48Z',
  'M61 10Q69 12 70 17L66 39L63 65L56 68Q61 34 61 10Z',
  'M45 56L71 47L77 50L73 53L46 61ZM44 69L68 61Q86 56 90 64Q65 65 47 74Z'
]
function title(ctx){
  const glyph=(paths,x,y,w,h)=>{
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(w/100,h/100)
    ctx.transform(1,.015,-.046,1,3,-2)
    for(const path of paths){
      const p=new Path2D(path)
      ctx.save()
      ctx.translate(-.78,.53)
      ctx.fillStyle='#9c541877'
      ctx.fill(p)
      ctx.restore()
      ctx.fillStyle='#251d16'
      ctx.fill(p)
    }
    ctx.restore()
  }
  glyph(fresh,105,116,95,95)
  glyph(taste,197,114,94,95)
  glyph(raw,111,217,89,95)
  glyph(draw,201,209,92,95)
}

function wear(ctx,width,height,seed){
  const rand=rng(seed)
  ctx.save()
  const glaze=ctx.createLinearGradient(0,0,width,0)
  for(const [x,a] of [[0,'#5111002e'],[.16,'#ffdeb217'],[.22,'#fffcdf36'],[.23,'#fffbd622'],[.29,'#fffccd03'],[.73,'#5113000b'],[.932,'#ffe9be39'],[1,'#420b0017']])glaze.addColorStop(x,a)
  ctx.fillStyle=glaze
  ctx.fillRect(0,0,width,height)
  for(let k=0;k<width*2;k++){
    ctx.fillStyle=k%3?'#65391b':'#fffbed'
    ctx.globalAlpha=rand(.008,.165)
    ctx.fillRect(rand(0,width),rand(0,height),rand(.26,2),rand(.38,1.7))
  }
  for(let k=0;k<53;k++){
    const y=k%2?0:height-.75
    ctx.fillStyle=k%3?'#f2dbc1':'#864d26'
    ctx.globalAlpha=rand(.13,.48)
    ctx.fillRect(rand(0,width),y,rand(.58,7.9),rand(.32,1.5))
  }
  ctx.restore()
}

export const face=card('huanghuayuan/front','黄花园鲜味生抽',350,368,(ctx,W,H)=>{
  ctx.save()
  ctx.scale(W/400,H/400)
  // Red wrap, yellow field and a strip of colour misregistration.
  const ground=ctx.createLinearGradient(0,0,31,410)
  ground.addColorStop(0,'#f7e439')
  ground.addColorStop(.27,'#f8ed25')
  ground.addColorStop(.73,'#f4e920')
  ground.addColorStop(1,'#f4d72f')
  ctx.fillStyle=ground
  ctx.fillRect(54,0,292,400)
  for(const x of [54,346]){
    ctx.fillStyle='#e17924'
    ctx.fillRect(x-1.9,0,3.8,400)
    ctx.fillStyle='#fffca999'
    ctx.fillRect(x===54?x+2.3:x-3.4,0,1.2,400)
    ctx.fillStyle='#b04c214e'
    ctx.fillRect(x===54?x+6:x-7,0,1,400)
  }
  ctx.strokeStyle='#c766211a'
  ctx.lineWidth=1.3
  for(const x of [69,319])for(let j=0;j<14;j++){
    const y=14+j*27
    ctx.stroke(new Path2D('M'+x+' '+y+'c-7 10 6 8 7 14s-16 6-5 13'))
  }
  emblem(ctx,200,57,115)
  ctx.strokeStyle='#ab2f1c'
  ctx.lineWidth=1.28
  ctx.beginPath();ctx.arc(264,36,5.1,0,Math.PI*2);ctx.stroke()
  shape(ctx,'M262 39V33H264Q268 34 265 36L267 39H265L263 36V39ZM263 34V35H265V34Z',lacquer)
  title(ctx)
  // The small bottom slug is deliberately less saturated than the seal.
  shape(ctx,'M128 331L271 331L267 350H131Z','#b45227')
  fineType(ctx,'酿 造 酱 油',200,340,95,13,cream,600)
  fineType(ctx,'净含量 500毫升',200,368,107,13,'#854416')
  // Edge abrasion, highlighting the lifting cut edge and a crease in the
  // lower margin. No offset transparent cards over the cylinder.
  shape(ctx,'M34 388L61 373L85 357L67 372L56 379L76 373L48 386Z','#5e241827')
  shape(ctx,'M40 387L72 367L70 370L44 387Z','#ffeac69c')
  shape(ctx,'M51 400L72 384L76 386L79 384L90 400Z','#65351c40')
  shape(ctx,'M49 400L69 385L74 390L77 388L86 400Z','#fff0b990')
  shape(ctx,'M288 2L309 63L299 22L295 14L294 4Z','#fffbde20')
  shape(ctx,'M327 204L330 226L335 318L332 311Z','#642a1919')
  shape(ctx,'M328 203L331 221L335 294L334 260Z','#fff9c861')
  ctx.restore()
  wear(ctx,W,H,6826)
},0xb12518)

export const back=card('huanghuayuan/back','黄花园酱油背标',192,210,(ctx,W,H)=>{
  ctx.save()
  ctx.scale(W/400,H/400)
  ctx.fillStyle='#f2ce62'
  ctx.fillRect(48,0,304,400)
  ctx.fillStyle='#efe3b6'
  ctx.fillRect(55,12,290,374)
  ctx.strokeStyle='#91351d'
  ctx.lineWidth=1.6
  ctx.strokeRect(61,18,278,362)
  emblem(ctx,107,44,76)
  fineType(ctx,'鲜味生抽酱油',235,43,151,25,lacquer,700)
  ctx.fillStyle='#92281d'
  ctx.fillRect(73,69,254,2)
  const lines=[
    '产品名称　鲜味生抽酱油',
    '产品类别　酿造酱油',
    '配料　水、大豆、小麦、食用盐',
    '食用方法　炒菜、拌面、点蘸',
    '贮存方法　置于阴凉干燥处',
    '开瓶后请盖紧瓶盖',
    '生产日期见瓶盖'
  ]
  for(const [i,s] of lines.entries()){
    const w=s.length*17
    fineType(ctx,s,78+w/2,91+i*22,w,17,dark)
  }
  ctx.fillRect(74,240,249,1.5)
  fineType(ctx,'重庆黄花园酿造调味品有限责任公司',199,257,251,16,dark,700)
  // Ink bars only. No encoded product ID or contact number.
  ctx.fillStyle='#fffae3'
  ctx.fillRect(82,282,135,77)
  ctx.fillStyle='#32271c'
  const rand=rng(194)
  for(let x=89;x<209;){
    const w=[1.6,1.6,2.9,3.9][Math.floor(rand(0,4))]
    ctx.fillRect(x,288,w,(x<95||x>199)?65:60)
    x+=w+rand(1.3,3.5)
  }
  fineType(ctx,'净含量',274,303,67,17,lacquer)
  fineType(ctx,'500毫升',273,331,83,21,dark,600)
  for(const x of [9,391]){
    ctx.fillStyle='#461c1d30'
    ctx.fillRect(x,0,1.3,400)
  }
  ctx.restore()
  wear(ctx,W,H,8811)
},0xb12518)

export const neck=card('huanghuayuan/neck','黄花园封口',128,84,(ctx,W,H)=>{
  const sheen=ctx.createLinearGradient(0,0,W,0)
  for(const [u,c] of [[0,'#cca12b'],[.25,'#f7e74f'],[.33,'#fff8a2'],[.46,'#f3e446'],[.79,'#e6c935'],[1,'#bd912a']])sheen.addColorStop(u,c)
  ctx.fillStyle=sheen
  ctx.fillRect(0,0,W,H)
  ctx.fillStyle='#805a1c80'
  ctx.fillRect(0,0,W,1.35)
  ctx.fillRect(0,H-2,W,.7)
  ctx.save()
  ctx.globalAlpha=.24
  emblem(ctx,65,36,43)
  ctx.restore()
  const rand=rng(1812)
  for(let i=0;i<17;i++){
    const x=rand(0,W)
    shape(ctx,'M'+x+' 84l1 -'+rand(5,52)+'l2 47Z',i%2?'#ad692520':'#fff9dd37')
  }
  wear(ctx,W,H,6521)
},0xe9c849)

// One narrow, shared sheet for glass colour, refracted light in its heavy
// foot and the vertical scores on the cap. Coordinates describe half of the
// bottle. Its counterpart reuses this distribution on the opposite side.
export const glaze=card('huanghuayuan/glaze','釉面与瓶口',160,112,(ctx,W,H)=>{
  const rand=rng(902784)
  const gradient=(x0,y0,x1,y1,stops)=>{
    const g=ctx.createLinearGradient(x0,y0,x1,y1)
    for(const [u,c] of stops)g.addColorStop(u,c)
    return g
  }
  const fog=(x,y,w,h,rgba)=>{
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(w,h)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,rgba)
    g.addColorStop(1,'#c4e6ef00')
    ctx.fillStyle=g
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  // The cold stroke in the shoulder and the short edge just below the
  // collar change slope where the mould turns. Muted sky on either side.
  ctx.fillStyle=gradient(0,0,W,0,[
    [0,'#362523'],[.11,'#271516'],[.21,'#191619'],[.34,'#1a171b'],
    [.37,'#38302b'],[.425,'#17161a'],[.51,'#251918'],[.65,'#1c1211'],
    [.8,'#191518'],[.91,'#312724'],[1,'#362523']
  ])
  ctx.fillRect(0,0,W,112)
  ctx.fillStyle=gradient(0,0,0,71,[
    [0,'#0c0f1280'],[.08,'#2c52633f'],[.24,'#3e536e21'],[.54,'#80a9be38'],
    [.61,'#6f9bb135'],[.79,'#0d081140'],[.996,'#09030338']
  ])
  ctx.fillRect(0,0,W,72)
  fog(76,37,35,15,'#aec9dd78')
  fog(61,60,11,52,'#adc5d77b')
  fog(28,37,23,28,'#9295994c')
  fog(124,41,15,26,'#aaa98c44')
  shape(ctx,'M48 0L53 0Q52 14 59 34L55 41Q49 28 48 0Z','#c1ced467')
  shape(ctx,'M50 0L51 0Q51 18 55 24L54 28Q51 20 50 0Z','#e1f1ef80')
  shape(ctx,'M85 2L89 4L84 12L81 29L77 24Z','#c4d8dd32')
  shape(ctx,'M60 34Q75 37 80 29L90 26L94 33Q93 37 105 42L99 47Q84 42 60 45Z','#a9cbdf73')
  shape(ctx,'M61 35Q69 38 77 35L86 30L93 31L90 35L96 41Q77 38 64 41Z','#ecf7ffe6')
  shape(ctx,'M67 36L79 36L87 31L89 33L84 37L90 39L64 39Z','#fffdf5')
  shape(ctx,'M58 42Q52 54 57 72L61 72Q55 65 63 45Z','#c2d5e15f')
  shape(ctx,'M71 24Q85 24 88 19L84 22Q80 25 71 24Z','#d9f5fa96')
  shape(ctx,'M64 52Q75 49 90 51L86 53Q80 51 64 54Z','#aec6da84')
  shape(ctx,'M111 7L113 8Q114 33 121 38L121 46Q115 43 111 7Z','#d7bf8c39')
  shape(ctx,'M126 29Q130 32 131 44L129 58L127 58Q132 43 126 29Z','#e9edf240')
  for(let i=0;i<187;i++){
    ctx.fillStyle=i%3?'#fdf7ea25':'#0c090848'
    ctx.fillRect(rand(11,148),rand(0,72),rand(.22,.67),rand(.35,1.07))
  }
  // Dark, radiused heel. A mould parting line catches a narrow strip of sky.
  ctx.fillStyle=gradient(0,74,0,91,[
    [0,'#1c1315'],[.39,'#201819'],[.58,'#473627'],[.62,'#644d2d'],
    [.71,'#141316'],[.83,'#47382e'],[1,'#0c090a']
  ])
  ctx.fillRect(0,74,W,17)
  fog(58,81,8,11,'#dce9f479')
  fog(124,80,10,15,'#cbdcde3f')
  shape(ctx,'M35 84Q79 82 109 84L83 85L69 84Z','#a4c6dd91')
  for(let i=0;i<41;i++){
    ctx.fillStyle=i%3?'#190d0a92':'#ffe5b45e'
    ctx.fillRect(i*3.82,87,1.1,2.6)
  }
  // Fine vertical moulding on the split collar.
  ctx.fillStyle=gradient(0,0,W,0,[
    [0,'#cea128'],[.177,'#e5cb2d'],[.315,'#fcf77d'],[.421,'#f3e546'],
    [.683,'#e6c62e'],[.789,'#fae75c'],[1,'#cea128']
  ])
  ctx.fillRect(0,93,W,19)
  for(let i=0;i<44;i++){
    const x=i*W/44
    ctx.fillStyle='#7f4b144d'
    ctx.fillRect(x+.62,96,1,12)
    ctx.fillStyle='#fff5bd8a'
    ctx.fillRect(x+1.68,96,.78,12)
  }
  ctx.fillStyle='#fff4ba86'
  ctx.fillRect(0,94,W,1)
  ctx.fillStyle='#a96e1985'
  ctx.fillRect(0,110,W,1.3)
},0x2c1b13)
