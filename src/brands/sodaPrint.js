import {card} from './print.js'
import {jot} from '../handwriting.js'
import {rng,TAU} from '../math.js'

// Baked enamel is printed directly on the glass. These paths follow the
// sloping baselines of the two names, not type from a menu or a price card.
function mark(ctx,d,col) {
  ctx.fillStyle=col
  ctx.fill(new Path2D(d))
}

function seven(ctx){
  mark(ctx,'M4 33 C5 15,8 11,19 13 C110 22,138 11,169 0 Q166 28,134 62 C98 108,85 139,94 187 L29 200 Q16 133,112 48 Q60 59,5 51 L0 57Z','#eef0e4')
  ctx.save()
  ctx.translate(164,109)
  ctx.transform(.91,-.31,0,1,0,0)
  ctx.fillStyle='#5b291d'
  ctx.beginPath();ctx.ellipse(-1,1,64,51,0,0,TAU);ctx.fill()
  ctx.fillStyle='#bb3021'
  ctx.beginPath();ctx.ellipse(0,0,62,49,0,0,TAU);ctx.fill()
  // Compressed rounded 喜. Keep the openings in both white cartouches.
  mark(ctx,'M-34 -25Q-35 -30,-29 -30H-8V-35H9V-30H33Q33 -25,28 -25H8V-21H30Q30 -16,24 -16H-30Q-30 -21,-25 -21H-8V-25Z M-29 -13L29 -13Q31 1,17 1L-22 1Q-31 1,-29 -13Z M-26 2H-12L-9 7H7L11 2H25L22 7H38Q36 13,30 13H-36Q-36 7,-30 7H-24Z M-29 15H30Q33 28,22 30H-23Q-32 30,-29 15Z','#faf0dd')
  mark(ctx,'M-15 -9L16 -9Q16 -4,11 -4H-12Q-15 -4,-15 -9 M-15 20H15Q15 25,10 25H-12Q-15 25,-15 20','#bc3826')
  ctx.restore()
}

// Optical bands are drawn continuously from the punt to the collar, so the
// Chinese enamel and the glass cannot separate at a shoulder or a mesh seam.
// The two half wraps meet at the forming seams in the sides of the bottle.
function band(ctx,x,y,w,h,stops,vertical=false){
  const ramp=ctx.createLinearGradient(x,y,vertical?x:x+w,vertical?y+h:y)
  for(const [at,c] of stops)ramp.addColorStop(at,c)
  ctx.fillStyle=ramp;ctx.fillRect(x,y,w,h)
}
function droplet(ctx,x,y,s){
  ctx.save()
  ctx.translate(x,y);ctx.scale(s,s)
  mark(ctx,'M-1 0Q-.98 -1.5 .12 -1.35Q1.25 -1.45 1.04 .14C.83 1.2 -.8 1.5 -1 0Z','#00191075')
  mark(ctx,'M-.9 -.28Q-.44 .89 .8 -.08Q.76 .68 .2 .69Q-.82 1 -.9 -.28Z','#baecdaac')
  mark(ctx,'M-.54 -.48Q-.66 -1.09 .27 -1Q.3 -.75 -.54 -.48','#fffae7ef')
  ctx.restore()
}
function glints(ctx,tint){
  // Narrow shop window panes and the warm horizontal break from a shelf.
  // Work in a 200 by 400 drawing so both transfers share the same view.
  const white=tint?'#efffea':'#fffdeb'
  mark(ctx,'M29 33Q37 49 48 126L43 132Q39 88 29 33M42 140L48 136L53 187Q53 189 58 199Q55 228 57 262L53 279L49 205Q48 177 42 140Z',white+'33')
  mark(ctx,'M36 48Q44 73 46 124L43 120Q41 92 36 48M54 182L55 197L54 210L51 196ZM57 218L58 242L57 251Z',white+'82')
  mark(ctx,'M142 14C151 26 180 41 173 78L163 68L150 64L145 36Z',white+'47')
  mark(ctx,'M150 37Q172 43 173 65L166 60Z',white+'b4')
  mark(ctx,'M164 78L174 81L174 97Q168 124 166 175L162 169Q164 122 164 78M162 187C158 213 164 211 160 253L157 274L159 220L158 201ZM160 316L164 335L159 362L159 358Z',white+'52')
  mark(ctx,'M159 125L158 180L156 165ZM159 198L158 209L156 211ZM55 296L58 321L56 366L54 351Z',white+'48')
  mark(ctx,'M15 92L17 129L15 219L13 218L12 194ZM184 162L187 191L184 262L182 261Z',white+'2f')
}
function glass(ctx,W,H,full) {
  const rand=rng(full?1452:2967)
  ctx.save();ctx.scale(W/200,H/400)
  const row=full?
    [[0,'#061e19'],[.053,'#002319'],[.079,'#014a37'],[.112,'#0b6247'],[.14,'#002d23'],[.202,'#108256'],[.237,'#299563'],[.26,'#0d794d'],[.379,'#00753e'],[.48,'#006533'],[.55,'#006d44'],[.71,'#157455'],[.756,'#42a97d'],[.79,'#1e9666'],[.84,'#086541'],[.903,'#003121'],[.934,'#076340'],[1,'#061e19']]:
    [[0,'#22332c'],[.046,'#243e35'],[.08,'#708d74'],[.115,'#132a27'],[.142,'#394638'],[.157,'#89967e'],[.193,'#485348'],[.248,'#a9afa0'],[.274,'#a4aa96'],[.33,'#696557'],[.455,'#413d2c'],[.55,'#635648'],[.6,'#8f7659'],[.69,'#625945'],[.773,'#9d9f85'],[.8,'#d3daca'],[.841,'#616d5c'],[.88,'#33392e'],[.9,'#172b24'],[.94,'#739380'],[.97,'#334740'],[1,'#22332c']]
  band(ctx,0,0,200,400,row)
  if(full){
    // Empty air above the meniscus, including the second line seen through
    // thick flint and the inverted shadow of the print on the far wall.
    band(ctx,0,0,200,400,[
      [0,'#061a1898'],[.024,'#031816b0'],[.048,'#6ccd967e'],[.061,'#001c1477'],
      [.096,'#61d29a58'],[.113,'#3ad5a650'],[.12,'#86ccac8c'],[.122,'#304f3fa1'],
      [.128,'#02160dd4'],[.132,'#a2eddac1'],[.14,'#0d362bb2'],[.156,'#0a45210d'],
      [.258,'#38af6d21'],[.394,'#426d5314'],[.452,'#62db941a'],[.493,'#32b16926'],
      [.59,'#39a86600'],[.825,'#06412141'],[.883,'#021812c3'],[.947,'#00281acb'],
      [.961,'#0b4228c1'],[.976,'#0a1513d2'],[1,'#000807ec']
    ],true)
    mark(ctx,'M46 55Q95 58 154 54L141 58Q94 61 46 55Z','#cff4d2a9')
    mark(ctx,'M24 354Q84 325 168 353L148 358Q86 344 46 357Z','#01271999')
    for(let i=0;i<54;i++){
      const x=rand(17,188),y=rand(53,58)+rand(0,1.2)**13
      ctx.fillStyle=i%5?'#eaffd889':'#12302892'
      ctx.beginPath();ctx.arc(x,y,rand(.09,.9),0,TAU);ctx.fill()
    }
  }else{
    // A rinsed bottle in the return slot. Counter and crate colors turn
    // upside down in the curved shoulders. No liquid line is painted here.
    band(ctx,0,0,200,400,[
      [0,'#eef9f26b'],[.054,'#25453e82'],[.099,'#0b251cbc'],[.12,'#f2e6b935'],
      [.206,'#f7fbe634'],[.258,'#8f553082'],[.279,'#4b241c7e'],[.3,'#201e186e'],
      [.344,'#2c231c6a'],[.46,'#89a07a0a'],[.48,'#b1c5a261'],[.5,'#19362696'],
      [.51,'#ad978294'],[.556,'#24564263'],[.72,'#003330bf'],[.741,'#081c15a4'],
      [.758,'#b7b89675'],[.778,'#233c3383'],[.865,'#a19f6f66'],[.92,'#142f26a4'],
      [.96,'#41534263'],[.976,'#12392ce1'],[1,'#061912d8']
    ],true)
    mark(ctx,'M18 125C40 86 147 87 177 124Q126 105 73 136L25 145Z','#bba7805c')
    mark(ctx,'M35 120Q101 102 158 135L161 138Q102 114 44 139Z','#eff5df3a')
    mark(ctx,'M44 131Q63 115 88 124Q75 138 85 172Q71 154 57 181ZM116 121Q141 127 158 158Q128 153 108 163L133 149Z','#170f2158')
    mark(ctx,'M61 123Q95 107 123 130Q91 120 68 133L76 151Z','#f7deac50')
    mark(ctx,'M43 155Q81 127 121 151Q67 126 60 176ZM92 121L101 124L121 163L102 148Z','#fcce902f')
    mark(ctx,'M84 126Q105 138 91 169Q89 145 81 141ZM110 140L119 142L108 161L104 160Z','#1d2e1c7b')
    mark(ctx,'M29 174Q103 143 173 172Q87 142 58 181L35 183Z','#9bc5a455')
    mark(ctx,'M28 193Q90 201 173 191Q145 207 60 198Z','#f2e4ce9c')
    mark(ctx,'M20 312Q74 293 183 311L182 323Q97 311 22 322Z','#092c2592')
    mark(ctx,'M49 360Q122 337 161 361Q117 352 49 360Z','#09241aba')
    mark(ctx,'M29 368Q100 341 181 372Q114 356 29 368Z','#fbebbaa0')
  }
  // Polished bead at the mouth and the dents under the crown ring.
  // Thin pairs of light and dark arcs sell the thickness at grazing angles.
  const bands=full?[10,14,25,32,51]:[4,12,19,27,39,45]
  for(const y of bands){
    const thickness=rand(.9,3.8)
    band(ctx,0,y-thickness,200,thickness*2.1,[
      [0,'#051d1920'],[.33,'#071817a6'],[.53,'#001c18a9'],
      [.6,'#e0edd9af'],[.73,'#fef2d745'],[1,'#04091000']
    ],true)
    ctx.fillStyle='#f1fae598'
    ctx.fillRect(rand(11,67),y+.3,rand(9,50),rand(.8,2))
  }
  for(const rise of full?[27,61,198,375,384]:[20,41,52,192,201,290,294,382,390]){
    const x=rand(15,52)
    ctx.fillStyle='#e2fadc83'
    ctx.fillRect(x,rise,rand(14,57),.93)
    ctx.fillStyle='#0c2118b7';ctx.fillRect(x-2,rise+1,rand(18,99),1)
  }
  for(let x=4;x<200;x+=9){
    ctx.fillStyle='#bdeada54';ctx.fillRect(x,385,2,3)
    ctx.fillStyle='#11201f8e';ctx.fillRect(x+2,386,2,4)
  }
  ctx.restore()
}

function scuff(ctx,W,H,seed) {
  const r=rng(seed)
  for(let n=0;n<230;n++){
    ctx.fillStyle=n%2?'#f4eed625':'#19241b27'
    ctx.fillRect(r(0,W),r(1,H),r(.2,1.9),r(.2,1))
  }
  for(let i=0;i<6;i++){
    const x=r(0,W),y=r(3,H)
    ctx.strokeStyle=i%2?'#c6eddd53':'#fffed433'
    ctx.lineWidth=r(.3,1.08);ctx.beginPath();ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+r(6,11),y-1,x+r(14,23),y+r(-1,1));ctx.stroke()
  }
}
export const green=card('soda/seven','七喜汽水',172,360,(ctx,W,H)=>{
  glass(ctx,W,H,true)
  for(const [x,y,w,h] of [[.163,.563,.712,.293],[.25,.273,.503,.147]]){
    ctx.save()
    ctx.translate(W*(1.001-x),H*(y-.071))
    ctx.scale(-W*w/220,H*h/200)
    ctx.globalAlpha=.224
    ctx.globalCompositeOperation='multiply'
    ctx.fillStyle='#093222'
    mark(ctx,'M10 10Q144 23,169 0L167 34L139 58L110 126H44L102 49H9ZM144 72Q194 50 219 94L212 132L133 164L109 144Z','#00180e')
    ctx.restore()
    ctx.save()
    ctx.translate(W*x,H*y);ctx.scale(W*w/220,H*h/200)
    seven(ctx)
    ctx.restore()
  }
  ctx.save();ctx.scale(W/200,H/400)
  ctx.fillStyle='#f0f4dd';ctx.textAlign='center';ctx.font='12px "Noto Sans CJK SC",sans-serif'
  ctx.fillText('净含量：200毫升',100,366,91)
  glints(ctx,true)
  const rand=rng(21834)
  for(let i=0;i<41;i++)droplet(ctx,rand(16,182),rand(42,358),rand(.39,1.59))
  ctx.restore()
  scuff(ctx,W,H,4761)
},0x136747)

// One set of hand-drawn enamel outlines for both the returnable bottles
// and the raised white print on a full-length bottle at the hotpot table.
export const tianfuPaths=[
  'M11 12Q21 14,29 6Q38 10,29 16L17 18Q12 18,11 12ZM3 25Q10 28,18 22L17 17L26 15L27 19Q32 17,38 17Q43 24,30 26Q33 40,48 46Q52 47,55 55Q32 55,22 34Q11 55,1 46Q11 46,15 29L8 31Q6 30,3 25Z',
  'M58 21Q72 27 84 13L80 8Q89 4 100 14Q88 16 78 30Q85 29 91 23L98 21L105 26Q114 27 119 23L123 26L109 31L108 55Q107 63 98 57L96 51L101 52L101 34L91 37Q100 42 94 47Q90 50 86 40L85 55Q84 61 78 56L75 39L72 56Q68 61 65 54L65 31Q58 30 58 21ZM72 27L74 32L81 22ZM85 32L94 29L92 26Z',
  'M119 31Q135 32 154 19Q173 10 183 13Q185 19 173 20L171 52Q171 59 159 56L151 52L163 50L164 21L142 29Q152 24 158 30L159 42L151 42L145 43Q137 42 138 32Q122 39 119 31ZM145 33L146 39L151 38L151 32Z',
  'M191 26L199 8Q205 12,201 17L197 24L201 25L208 2L215 7L216 18L226 10L225 18L218 26L228 23L219 33L209 30L208 35L218 34L226 29L224 39L211 40L227 52Q217 51,210 45L209 60L202 57L202 45Q192 56,181 50L195 40L184 44L180 39L201 34L202 29L193 35L188 32L184 23Z',
  'M207 13L212 13L211 17L206 17ZM205 21L211 19L210 23L204 24Z'
]
export const old=card('soda/tianfu','天府可樂',228,194,(ctx,W,H)=>{
  glass(ctx,W,H,false)
  ctx.save()
  ctx.translate(W*.158,H*.554)
  ctx.scale(W*.684/228,H*.106/60)
  const white='#fcf6e2'
  ctx.fillStyle=white
  for(const d of tianfuPaths.slice(0,4))ctx.fill(new Path2D(d),'evenodd')
  mark(ctx,tianfuPaths[4],'#53665a')
  ctx.fillStyle=white;ctx.textAlign='center';ctx.font='13px "Noto Serif CJK SC",serif'
  ctx.fillText('注 册 商 标',114,80,106)
  ctx.restore()
  ctx.save();ctx.scale(W/200,H/400)
  glints(ctx,false)
  const r=rng(1697)
  for(let i=0;i<14;i++)droplet(ctx,r(23,176),r(56,352),r(.59,1.18))
  for(let i=0;i<56;i++){
    ctx.fillStyle=i%2?'#e7e2c475':'#00171172'
    ctx.fillRect(r(4,194),r(.6,4.5)+[42,192,197,293,382][i%5],r(1,9),r(.31,.97))
  }
  ctx.restore()
  scuff(ctx,W,H,8392)
},0x566860)
export const cap=card('soda/cap','七喜皇冠盖',74,74,(ctx,W,H)=>{
  const g=ctx.createRadialGradient(34,30,14,37,37,37)
  g.addColorStop(0,'#286849');g.addColorStop(.764,'#0c4a37')
  g.addColorStop(.83,'#6e9270');g.addColorStop(.86,'#143727');g.addColorStop(1,'#14543b')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  ctx.save()
  ctx.translate(13,13);ctx.scale(.215,.236);seven(ctx)
  ctx.restore()
  ctx.fillStyle='#f4d28d9c'
  for(let i=0;i<21;i++){
    const x=37+34*Math.cos(TAU*i/21),y=37+34*Math.sin(TAU*i/21)
    ctx.fillRect(x,y,.92+i%3,.81+i%2)
  }
  scuff(ctx,W,H,326)
},0x16563e)
export const deposit=card('soda/deposit','空瓶退五角',198,72,(ctx,W,H)=>{
  const g=ctx.createLinearGradient(2,1,W,H)
  g.addColorStop(0,'#cbb884');g.addColorStop(.34,'#ebd9b0')
  g.addColorStop(.51,'#d8c29d');g.addColorStop(.53,'#f3e4bf');g.addColorStop(1,'#c7b18a')
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  ctx.fillStyle='#94413579';ctx.fillRect(6,57,184,1.2);ctx.fillRect(6,60,184,.9)
  jot(ctx,'空瓶退5角',7,11,183,46,'#142b40','pen',2858,.003)
  scuff(ctx,W,H,4877)
},0xd9bd92)
