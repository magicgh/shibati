// Drawn directly in film coordinates. The oblique black characters are one
// signwriter's lock-up, including the white plate underneath the black ink.
import { rng, TAU, sin, cos, clamp } from '../math.js'
import { lettering } from '../handwriting.js'

const rice='#fff9e8', ink='#160f10', red='#d50018', light='#ffdf3d'
const brush=[
 // 怪. Separate dry edge and hanging stroke at the left.
 'M39 8Q43 1 51 3Q57 4 56 11L53 31L47 53Q51 56 46 61L44 69L39 68L40 76L36 76L37 83L34 86L34 104L39 110Q43 116 38 121L31 123Q27 122 28 118L27 99L26 76L25 64Q24 73 17 71Q10 70 12 54L14 36Q18 18 23 18Q27 18 25 30Q33 12 39 8ZM30 62L29 72L31 75L33 62Z',
 'M29 78L32 80L32 90L29 94ZM24 51L22 68L19 66Z',
 'M71 21Q69 13 77 13Q95 12 105 18Q112 22 101 39Q124 45 137 54Q146 61 142 65Q138 69 125 64L124 62Q108 55 93 49Q83 59 65 58Q50 57 48 50Q48 42 61 39Q75 35 91 39L96 30Q97 26 87 26L75 25Q71 24 71 21ZM83 45Q67 43 59 48Q60 53 72 51Q81 50 83 45Z',
 'M85 54Q86 47 92 51L102 56Q106 56 109 63Q119 65 114 72Q110 75 101 78L97 94Q104 95 113 100Q120 108 115 112Q110 115 101 109Q90 104 82 104L79 102L74 103Q64 99 68 91Q72 89 73 81Q62 79 60 72Q57 66 64 67L78 66L81 63Z',
 // 味.
 'M51 116Q54 111 60 116Q74 112 80 119Q84 125 79 134L76 140Q71 146 57 146Q45 147 45 136Q45 124 51 116ZM60 122L57 134Q64 135 66 131L68 123Z',
 'M100 111Q101 106 105 109L113 113Q119 113 116 122Q126 126 116 130L113 131L112 144L127 142Q133 142 131 146Q129 149 112 150L111 160Q106 170 91 167L88 166Q85 164 93 161L97 151Q83 155 62 166Q54 169 55 164Q56 161 67 157L91 136Q82 135 81 130Q81 124 91 125Q74 120 89 118L99 117Z',
 // 胡.
 'M14 177Q17 169 22 173L26 175Q35 176 28 186L27 193Q38 195 29 201Q17 209 9 208Q1 206 7 198L14 191Q-5 191 1 187L12 183ZM23 198L19 197L11 203L17 202Z',
 'M34 176Q37 173 40 177Q45 172 52 170Q56 167 58 171Q57 173 54 181L55 202L60 220Q62 226 55 227Q47 229 45 224L50 223L49 210Q43 212 41 207L41 195L38 193L37 208Q36 224 18 231Q10 235 10 232L22 220Q30 213 30 200Q29 188 34 176ZM46 178L42 179L42 185L46 188ZM48 194L46 194L48 203Z',
 // 豆.
 'M66 193Q68 190 75 191Q93 184 112 183L129 180Q139 181 135 188Q131 191 124 191L112 201Q125 205 129 213Q132 220 123 226Q109 237 92 237Q75 237 71 231Q66 225 71 219Q77 211 88 201Q71 205 66 200Q62 195 66 193ZM103 211L94 224Q103 222 111 218Z',
 'M83 241Q82 237 87 239L94 242Q97 244 95 247L95 254L100 253L103 238Q106 231 111 236L116 248L134 245Q142 246 140 252Q135 257 112 258L82 264Q65 265 64 261Q65 259 84 257Z'
]
function nameplate(c,x,y,w,h){
 c.save()
 c.translate(x,y)
 c.scale(w/145,h/267)
 c.lineJoin='round'
 c.lineCap='round'
 c.strokeStyle=rice
 c.fillStyle=strip(c,52,0,68,263,[[0,'#100a0c'],[.43,'#1b0d0e'],[.56,'#291e1d'],[.68,'#120e0e'],[1,'#0d0b0c']])
 c.lineWidth=4.63
 const shapes=brush.map(d=>new Path2D(d))
 for(const p of shapes)c.stroke(p)
 for(const p of shapes)c.fill(p,'evenodd')
 c.lineWidth=.91
 for(const p of shapes)c.stroke(p)
 // Small signs of the two plates wearing out in different places.
 patch(c,'M29 59L31 52L31 63L34 61L33 73L30 82L29 65L28 66Z',rice)
 patch(c,'M18 50L16 62L16 67ZM22 36L21 48L24 37Z','#e4d7b0a6')
 patch(c,'M25 29L31 22L27 36L25 33Z',rice)
 patch(c,'M38 60L40 47L41 53L39 66Z','#ad988f')
 patch(c,'M38 174L44 175L47 170L43 181L39 187ZM33 183L34 192L32 188Z',rice)
 patch(c,'M70 107L74 97L79 98L75 103L84 106L81 109Z',rice)
 patch(c,'M115 158L113 153L121 154L119 157Z',rice)
 c.restore()
}
function label(c,s,x,y,w,h,color,face='serif',border=0){
 c.save()
 c.fillStyle=color
 c.font=(face==='light'?'400':face==='serif'?'650':'700')+' 100px '+(face==='brush'?'"STKaiti", "KaiTi","Noto Serif CJK SC",serif':face==='serif'?'"Songti SC","Noto Serif CJK SC",serif':'"Noto Sans CJK SC",sans-serif')
 c.textBaseline='middle'
 c.textAlign='center'
 c.translate(x,y)
 c.scale(w/Math.max(1,c.measureText(s).width),h/100)
 if(border){
   c.strokeStyle=rice;c.lineJoin='round';c.lineWidth=border
   c.strokeText(s,0,2)
 }
 c.fillText(s,0,2)
 c.restore()
}
function line(c,s,x,start,step,w,h,color,face,border){
 for(let i=0;i<s.length;i++)label(c,s[i],x,start+i*step,w,h,color,face,border)
}
function patch(c,d,color){
 c.fillStyle=color
 c.fill(new Path2D(d))
}
function oval(c,x,y,rx,ry,color,r=0){
 c.beginPath()
 c.ellipse(x,y,rx,ry,r,0,TAU)
 c.fillStyle=color
 c.fill()
}
function rect(c,x,y,w,h,color){
 c.fillStyle=color
 c.fillRect(x,y,w,h)
}
function strip(c,a,b,x,y,stops){
 const g=c.createLinearGradient(a,b,x,y)
 for(const [u,v] of stops)g.addColorStop(u,v)
 return g
}
// Six circular petals. The butterfly in the middle is negative print.
function butterfly(c,x,y,width){
 c.save();c.translate(x,y);c.scale(width/80,width/80)
 for(let i=0;i<6;i++){
   const a=i*TAU/6,u=24*sin(a),v=-24*cos(a)
   oval(c,u,v,16,16,rice)
 }
 for(let i=0;i<6;i++){
   const a=i*TAU/6,u=24*sin(a),v=-24*cos(a)
   oval(c,u,v,13,13,red)
   oval(c,u,v,4.6,4.6,rice)
 }
 for(const s of [-1,1]){
   c.save();c.scale(s,1)
   patch(c,'M0 8Q-7 26 -15 16L-16 10Q-22 8 -24 -5L-30 -12Q-16 -15 -8 -9Q-2 -6 0 8Z',rice)
   patch(c,'M-2 3Q-10 -17 -25 -10Q-21 -7 -21 -3Q-20 6 -14 7Q-15 18 -11 18Q-8 20 -2 3Z',red)
   patch(c,'M-2 3Q-10 -14 -23 -8Q-19 -4 -20 -3Q-18 6 -13 7Q-13 15 -10 16Q-7 16 -2 3Z',rice)
   patch(c,'M0 5Q4 -12 -14 -17Q-1 -10 0 5Z',red)
   c.restore()
 }
 oval(c,0,1,2,10,rice)
 oval(c,0,1,1.15,7.3,red)
 for(const [s,x,y,a] of [['蝶',-24,-37,-.48],['花',0,-46,0],['牌',24,-37,.48]]){
   c.save();c.translate(x,y);c.rotate(a)
   label(c,s,0,0,15,14,ink)
   c.restore()
 }
 oval(c,44,-24,6.2,6.2,ink)
 oval(c,44,-24,5,5,light)
 label(c,'注',44,-24,8,8,ink)
 c.restore()
}
// A lithographed pile of sugar-coated beans. Each lumpy shell has a
// different chipped silhouette, a burnt underside and glints of cane sugar.
function sugared(c,r,x,y,w,h,rot,heat){
 c.save();c.translate(x,y);c.scale(w*.506,h*.516);c.rotate(rot)
 const a=r(0,TAU),b=r(0,TAU),k=r(.69,1.05),breakage=r(.084,.22)
 // Each coat swells in two uneven lobes at the split between cotyledons.
 const radius=(u,v,t)=>{
   const pinch=1-breakage*Math.exp(-12*(u-.173*sin(3*v+a))**2)
   const corner=1/Math.pow(Math.abs(u)**2.55+Math.abs(v)**2.55,.392)
   return pinch*corner*(1+.09*sin(t*3+a)+.074*sin(t*5+b)+.063*cos(4*t-b)+.042*cos(t*12+a))
 }
 const p=new Path2D()
 for(let j=0;j<=55;j++){
   const t=j*TAU/55,dx=cos(t),dy=sin(t),q=radius(dx,dy,t)*r(.949,1.055)
   const u=dx*q,v=dy*q
   if(j===0)p.moveTo(u,v)
   else p.lineTo(u,v)
 }
 p.closePath()
 const g=c.createRadialGradient(-.56,-.71,.13,-.21,-.22,1.17)
 g.addColorStop(0,heat>.72?'#ffd575':'#ef9b35')
 g.addColorStop(.28,heat>.44?'#df6413':'#e34004')
 g.addColorStop(.66,heat>.63?'#d53b05':'#ad2203')
 g.addColorStop(.91,'#801204')
 g.addColorStop(1,'#420602')
 c.save();c.translate(.012,.116)
 c.fillStyle='#370903'
 c.fill(p);c.restore()
 c.fillStyle=g;c.fill(p);c.clip(p)
 // The face on the left of the seam has a different burn from the other half.
 const q=strip(c,-.87,-.82,.55,.75,[[0,'#ffda8699'],[.3,'#f49a3d80'],[.56,'#e34f1b3b'],[.84,'#8c1e0573'],[1,'#6a0007b2']])
 patch(c,'M-1 -1L0 -1 C-.42 -.06 .42 .2 -.015 1L-1.3 1Z',q)
 for(let m=0;m<15;m++){
   const t=r(0,TAU),u=r(.09,1.04),dx=u*cos(t),dy=u*sin(t)
   oval(c,dx,dy,r(.098,.45),r(.031,.22),m%3?'#5a0b034b':'#fff9945a',t+.9)
 }
 if(heat>.17){
   c.save()
   c.rotate(r(-.21,.21));c.scale(k,r(.6,1.12))
   patch(c,'M.08 -1.12L.016 -.83L-.122 -.72L-.196 -.425L-.12 -.29L-.048 -.158L.174 -.031L.138 .11L.2 .26L.055 .58L.1 .896L.3 .825L.301 .475L.399 .12L.25 -.04L.214 -.154L.059 -.24L-.054 -.483L.052 -.78Z','#5c0801a0')
   patch(c,'M.066 -1.2Q-.388 -.37 .035 -.1Q.36 .28 .16 .97C.58 .1 .067 -.152 .058 -.119Q-.212 -.431 .066 -1.2Z','#420903ba')
   patch(c,'M.015 -.9L-.094 -.723L-.28 -.548L-.23 -.182L-.117 -.068L.094 .01L.2 .226L.07 .136L-.29 .025L-.37 -.25L-.379 -.512Z','#ffdb836d')
   patch(c,'M.133 -.799L.054 -.509L.117 -.207L.212 -.198L.267 -.077L.248 -.251L.136 -.357L.07 -.531L.188 -.792Z','#ffa421b0')
   c.restore()
 }
 // Offset-print granules. Group individual cane sugar / chilli flecks by
 // pigment to keep tiny draw calls out of the main atlas upload path.
 const grains=Array.from({length:10},()=>new Path2D())
 const pigment=['#4908009c','#6615019a','#922004c7','#cc0b079a','#f23e0a8b',
   '#fd8114e6','#f6a328bd','#ffcf61eb','#ffe992cf','#fff7d2f1']
 for(let j=0;j<83;j++){
   const t=r(0,TAU),z=Math.sqrt(r())*1.144
   const u=cos(t)*z,v=sin(t)*z
   const high=clamp(.53-.22*u-.39*v+r(-.2,.23))
   const dark=r()>.43+high*.45,bright=r()<high-.094
   const hue=dark?1:bright?7:4
   const n=4+(j%5)
   for(let i=0;i<n;i++){
     const ox=u+r(-.13,.12),oy=v+r(-.096,.08)
     const l=r(.021,.117),h=r(.019,.11)
     const dye=hue+(i%3===0?-1:i%3===1?1:0)
     grains[dye].rect(ox,oy,l,h)
     if(i%2===1)grains[hue+2].rect(ox-.017,oy-.024,l*.9,h*.72)
   }
   if(j%5===1){
     const zone=grains[dark?2:3]
     zone.moveTo(u,v)
     zone.lineTo(u+.157,v-.072)
     zone.lineTo(u+.124,v+.014)
     zone.lineTo(u+.035,v+.084)
     zone.closePath()
   }
 }
 for(let j=0;j<grains.length;j++){
   c.fillStyle=pigment[j]
   c.fill(grains[j])
 }
 c.restore()
}
const pile=[
 [10,345,55,43],[55,330,48,51],[101,338,72,55],[164,342,82,61],
 [253,341,72,56],[299,335,66,52],[350,338,58,40],[385,330,38,54],
 [26,368,70,52],[69,364,46,50],[107,368,48,43],[309,365,39,40],
 [350,366,58,40],[387,366,52,44],[9,406,53,47],[51,404,53,60],
 [94,398,32,40],[130,404,53,40],[267,403,50,48],[306,397,50,38],
 [340,391,51,31],[377,403,50,53],[398,444,42,60],[10,454,49,61],
 [79,431,63,56],[124,432,41,45],[162,430,46,42],[200,425,48,38],
 [243,428,61,51],[297,431,53,44],[331,424,38,34],[361,452,43,49],
 [4,489,54,59],[47,471,40,36],[81,479,36,48],[129,478,59,51],
 [185,463,64,56],[226,466,41,64],[274,461,57,47],[322,477,72,60],
 [29,517,41,42],[70,514,46,37],[116,520,57,41],[159,511,48,33],
 [206,510,59,31],[246,513,43,42],[277,508,40,32],[355,523,52,60],
 [390,489,50,51]
]
function beans(c,r){
 c.save()
 c.beginPath();c.rect(0,282,400,243);c.clip()
 rect(c,0,343,400,186,'#451204')
 for(const [x,y,w,h] of pile)sugared(c,r,x,y,w,h,r(-1.08,1.08),r(.18,1))
 c.restore()
}

// Specular bands and fine creases on the foil. Break the large highlights
// into sheared islands near the pressure points and leave the die cut clean.
function foil(c,r){
 rect(c,0,101,400,421,strip(c,0,205,400,219,[
  [0,'#b58400'],[.04,'#ccb10f'],[.095,'#ffea56'],[.198,'#ad7602'],[.22,'#dcba06'],
  [.301,'#ffec59'],[.445,'#cf980a'],[.695,'#e1b51a'],[.78,'#ffdd18'],
  [.86,'#eeba08'],[.897,'#fff04f'],[.966,'#f9c91b'],[1,'#a17500']
 ]))
 const planes=[
  ['M5 106H128L120 121L77 117L2 125Z','#190b00e1'],
  ['M12 111L41 121L27 145L20 217L29 188L14 184Z','#412901a8'],
  ['M12 128L40 170L30 116L68 116L48 121L43 139Z','#fff798c7'],
  ['M44 127L67 179L93 201L78 195L105 257L66 243L43 215L69 246L48 180Z','#633e009c'],
  ['M27 153L70 208L59 195L80 234L47 190L40 184L23 183Z','#fdef8196'],
  ['M41 297L73 283L92 241L73 243L67 250L45 287L55 264L52 254Z','#593407a9'],
  ['M94 314L117 288L87 301L118 299L114 320Z','#fff6baca'],
  ['M5 319L31 315L21 288L39 310L18 307L7 291Z','#47350c78'],
  ['M269 108L391 105L370 117L384 124L344 108L298 120L312 107L287 115Z','#461e086b'],
  ['M293 287L327 266L341 256L355 183L339 215L332 228L311 237Z','#fffb988d'],
  ['M340 213L317 257L338 217L336 235L324 253L317 273Z','#935c065f'],
  ['M367 111L382 167L388 185L394 139L385 168Z','#fff28cb7'],
  ['M0 106H133L128 131L82 115L60 112L19 120L0 118Z','#322807f1'],
  ['M12 103L24 121L55 124L67 116L106 118L114 126L125 117L135 124L140 104L62 105Z','#25190497'],
  ['M5 109L22 119L44 118L72 113L79 109L20 112Z','#f4dc29ae'],
  ['M2 137L24 117L12 160L34 192L28 244L14 246L0 190Z','#fde94bd2'],
  ['M0 117L22 118L15 155L8 169L0 168Z','#4933037e'],
  ['M18 117L33 132L39 188L32 233L40 321L25 304L26 271L33 220L32 168Z','#fff3a9be'],
  ['M19 114L42 159L45 241L31 330L42 189L37 146Z','#593c025e'],
  ['M24 123L36 153L39 177L22 153Z','#5b46029c'],
  ['M32 142L49 163L41 218L37 165Z','#fffbb0e3'],
  ['M39 119L77 114L95 131L70 122L65 134L54 131Z','#fff8b891'],
  ['M36 167L100 115L63 176L53 183L72 211Z','#ffec6180'],
  ['M81 176L119 225L94 191L123 188L105 166Z','#aa730038'],
  ['M60 236L106 257L79 247L118 289L105 290L73 244Z','#9a550440'],
  ['M40 222L84 248L53 236L49 231L58 295Z','#fff98675'],
  ['M75 264L108 273L119 292L102 288L89 273Z','#77500368'],
  ['M6 302L51 329L0 325Z','#4a2d038c'],
  ['M13 312L37 338L16 333L0 303Z','#fff254ad'],
  ['M283 119L358 136L379 126L394 112L400 109L400 105L269 105Z','#92640871'],
  ['M286 121L350 110L395 122L338 116Z','#fffba7c0'],
  ['M305 135L340 128L383 176L343 147Z','#ffffc064'],
  ['M330 142L378 166L345 159L367 190Z','#ad75055f'],
  ['M284 127L294 151L279 197L288 164Z','#fffa8bcb'],
  ['M395 136L371 164L382 192L399 242L392 196Z','#fdf48b96'],
  ['M274 272L342 181L338 214L331 226L298 258Z','#fff17cdf'],
  ['M276 278L320 240L337 185L375 147L342 203L325 224L323 253Z','#b3800a96'],
  ['M353 231L391 190L377 248L367 290L376 208Z','#fff875e3'],
  ['M370 259L393 168L380 206L363 273Z','#795109a4'],
  ['M368 267L357 277L369 255L384 247L371 260L360 279L344 249Z','#ffe08aae'],
  ['M300 308L327 235L311 314L343 300Z','#8a550332'],
  ['M384 290L373 251L368 311L381 331Z','#fffcc593']
 ]
 for(const [d,col] of planes)patch(c,d,col)
 for(let i=0;i<165;i++){
   const x=r()<.5?r(-28,140):r(270,405),y=r(104,346)
   c.save();c.translate(x,y);c.rotate(r(-2.9,2.9));c.scale(r(.08,1.8),r(.3,2.6))
   patch(c,'M0 0L25 -2L12 0L11 2L3 1Z',i%3===1?'#835b001e':'#fff79644')
   c.restore()
 }
}
function band(c,r,back){
 // Uneven lacquer layer over a bright yellow tear strip.
 const redFilm=strip(c,18,18,389,42,[[0,'#d70d06'],[.17,'#df0705'],[.79,'#d50a06'],[1,'#ef1c0c']])
 rect(c,0,0,400,600,redFilm)
 foil(c,r)
 beans(c,r)
 const gold=strip(c,0,211,400,208,[[0,'#f79a16'],[.075,'#ffef49'],[.29,'#c38918'],[.58,'#ffc116'],[.75,'#fff990'],[1,'#ffbd1d']])
 rect(c,0,97,400,3,gold)
 rect(c,0,100,400,3,'#9c1600')
 rect(c,0,103,400,1.2,'#fff26b')
 rect(c,0,521,400,4,gold)
 rect(c,0,525,400,3,'#b51b09')
 rect(c,0,528,400,2.5,'#ffce22')
 const bronzed=strip(c,112,62,287,77,[[0,'#bb7e08'],[.27,'#8b5204'],[.32,'#ecbb31'],[.975,'#ffe063'],[1,'#ee9a12']])
 for(let i=0;i<4;i++){
   const t='重庆特产'[i],x=140+i*40
   label(c,t,x+.64,77,33,28,'#992009','light')
   label(c,t,x,76,33,28,bronzed,'light')
 }
 const producer='重庆缙云食品有限公司'
 c.save()
 c.translate(104,547)
 for(let i=0;i<producer.length;i++){
   c.save();c.translate(i*20,1.4*sin(i*2.1));c.rotate(.053*cos(i*3.61));c.fillStyle='#fff7de'
   if(i===2){
     c.scale(.84,.8);c.translate(-11,-10)
     patch(c,'M6 1Q7 2 2 8L6 7Q9 3 8 7L4 13L8 12L2 16Q0 15 4 11L4 10Q-2 13 6 1ZM8 15L2 18L1 20L7 18ZM9 2L20 0Q23 1 11 3ZM10 4L15 3L16 7L18 3L20 4L17 8L21 7L22 8L8 11L8 10L12 9L9 6L10 6L13 8Z M11 12L20 10L20 20L18 21L17 12L12 13L12 22L10 20ZM12 16L18 14L18 15L12 17ZM12 19L17 17L18 18L12 20Z',rice)
   }else if(!lettering(c,producer[i],'brush',20,16,.015))label(c,producer[i],0,0,18,14,rice,'brush')
   c.restore()
 }
 c.restore()
 butterfly(c,back?48:68,145,49)
}
function finish(c,r){
 // Narrow channels pressed by the closing jaw. Front and back close on the
 // same centreline at the physical rim and the real through-hole.
 for(const side of [-1,1]){
   c.save();c.translate(0,side<0?600:0);c.scale(1,side)
   rect(c,0,0,400,22,strip(c,0,0,0,22,[[0,'#ffd9904e'],[.15,'#69230018'],[.8,'#d33a2100'],[1,'#fff68e18']]))
   for(let x=-30;x<400;x+=3.8){
     c.save();c.translate(x,0)
     patch(c,'M0 0L1 0L20 20L19.3 20Z','#ffdf9525')
     patch(c,'M1 20L2 20L20 0L19.2 0Z','#75201216')
     if(r()<.46)patch(c,'M20 0L22 0L21 7Z','#ffe49558')
     c.restore()
   }
   for(let j=0;j<12;j++){
     c.save();c.translate(r(0,400),0);c.rotate(r(-.54,.54));c.scale(r(.25,2),r(.45,1.25))
     patch(c,'M0 0Q1 4 1 10L2 5L4 0Z','#fff2cd33')
     c.restore()
   }
   c.restore()
 }
 // Broken, acute highlights along the rolled shoulders of the foil.
 const strokes=[
  ['M5 95L16 108L29 128L35 151L41 166L36 172L33 142Z','#fffaac85'],
  ['M19 119L46 177L35 235L44 281L32 341L38 260L32 215L36 173Z','#fffed77b'],
  ['M30 145L38 169L39 233L33 346L36 361L39 318L42 223L38 152Z','#fffde567'],
  ['M40 295L43 347L29 414L39 477L24 525L35 485L32 437L20 410L39 350Z','#fffcd847'],
  ['M4 511L14 458L39 409L24 457Z','#fffff042'],
  ['M72 132L97 154L82 153L96 165L72 159Z','#fffba052'],
  ['M96 236L61 250L71 275L95 265L74 283L62 247Z','#6f4b0056'],
  ['M56 238L67 220L80 254L71 218L42 180L52 210Z','#3b300648'],
  ['M1 217L21 242L15 246L6 253L17 240L6 239Z','#ffdaa477'],
  ['M23 134L32 156L33 237L42 141Z','#fff6c439'],
  ['M299 230L325 256L341 244L389 120L328 196Z','#fffdf437'],
  ['M317 235L298 264L363 198L340 251Z','#fffeda6f'],
  ['M310 250L355 177L326 227L301 277L324 234L348 211L340 216L338 207Z','#71421098'],
  ['M12 115L14 128L23 140L25 152L35 154L26 142L16 125L59 133Z','#fff993cc'],
  ['M3 591L21 532L16 560L64 527L27 565Z','#f8cfaf2c'],
  ['M12 579L14 565L48 551L87 549L29 558Z','#ffdbc52d'],
  ['M259 592L372 587L394 571L400 570L400 588Z','#be07114a'],
  ['M382 598L379 555L349 534L375 544Z','#ffe8cd3d'],
  ['M381 564L368 514L373 466L370 443L384 407L367 459L375 501Z','#fff8cc58'],
  ['M378 393L354 432L387 474L364 432L380 422L373 422Z','#fff8d797'],
  ['M396 367L353 409L393 409L358 412L374 388Z','#ffffeba1'],
  ['M400 344L381 383L392 359L379 386L387 397L357 409Z','#fffced85'],
  ['M362 331L372 266L375 327L385 360L369 348Z','#fffa9372'],
  ['M349 45L379 82L390 121L388 99L379 58Z','#fff76621'],
  ['M366 0L388 39L395 96L387 61L399 93L400 0Z','#ffbea73c'],
  ['M376 5L388 17L399 80L390 25Z','#ffbf7491']
 ]
 for(const [d,col] of strokes)patch(c,d,col)
 for(let j=0;j<700;j++){
   const x=r(0,400),y=r(10,579)
   rect(c,x,y,r(.12,1.86),r(.1,.91),j%2?'#fffae21f':'#220f081e')
 }
}
function nameField(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/149,h/316)
 rect(c,0,0,149,316,rice)
 rect(c,2.4,0,144,313.6,strip(c,0,0,0,314,[[0,'#750503'],[.17,'#980100'],[.44,'#aa0d0c'],[.678,'#ca0407'],[1,'#d80003']]))
 patch(c,'M5 20H35L3 79L36 54L96 33L48 44L135 21L77 48L23 69L6 115Z','#ff582525')
 patch(c,'M77 20L120 25L139 39L128 27L111 12Z','#ff8a704d')
 patch(c,'M2 90L92 121L4 101L2 102Z','#ff6a1d47')
 patch(c,'M8 157L59 150L34 135L74 139L102 125L146 120L146 125L42 167L2 197L2 173Z','#ff820256')
 patch(c,'M85 175L143 123L142 191L78 189L125 175Z','#ff571434')
 patch(c,'M139 122L74 130L81 120L113 105L78 122L123 126L146 109Z','#ff63471f')
 nameplate(c,8,6,132,299)
 // Thin glints appear across, not just beside, the overprinted characters.
 patch(c,'M6 43L19 40L53 55L87 60L109 59L84 64L54 60L34 54L15 52Z','#ffdab01f')
 patch(c,'M10 55L46 57L28 58L20 62Z','#fff7d71a')
 patch(c,'M80 123L116 108L95 127L146 133L131 135L92 128Z','#eee9cb3b')
 c.restore()
}
export function front(c,w,h){
 const r=rng(82341)
 c.save();c.scale(w/400,h/600)
 band(c,r,false)
 nameField(c,125,104,149,316)
 line(c,'始于北碚',108,160,31,17,16,ink)
 line(c,'蝶花牌',311,132,37,36,23,red,'serif',8)
 line(c,'油炸类炒货',343,125,16,11,14,ink)
 line(c,'重庆名牌农产品',367,127,16.7,13,14,ink,'light')
 line(c,'传统工艺',70,233,15,14,14,ink,'brush')
 rect(c,60,190,21,19,'#614210')
 rect(c,61.5,191.5,18,16,'#dfa917')
 label(c,'碚',71,200,16,14,'#674507')
 line(c,'香甜酥脆麻辣咸鲜',56,220,8,6.4,6.6,'#65410d')
 label(c,'净含量 185克',323,301,69,12,ink)
 label(c,'开袋即食',323,312,48,7.1,'#714512')
 c.save();c.translate(301,466);c.rotate(-.042)
 rect(c,-47,-20,94,40,rice);rect(c,-45,-18,90,36,'#edba43');rect(c,-44,-17,88,34,'#fff9df')
 patch(c,'M47 -13Q58 -4 40 12Q53 0 46 -7ZM-41 17Q-29 27 -13 18Q-22 29 -41 21Z','#f8da7f')
 label(c,'中国名食',0,0,78,18,red,'sans')
 c.restore()
 finish(c,r)
 c.restore()
}
// The barcode at the base of the matching 185 g pack. The thin black bars
// are generated from the visible digits, with no embedded picture or font.
function barcode(c){
 const digits='6924591587693'
 const lightCodes=['0001101','0011001','0010011','0111101','0100011',
   '0110001','0101111','0111011','0110111','0001011']
 const invert=row=>row.replace(/[01]/g,t=>t==='0'?'1':'0')
 let data='101'
 // Left parity of a code beginning with 6.
 for(let j=0;j<6;j++){
   const row=lightCodes[Number(digits[j+1])]
   data+='LGGGLL'[j]==='L'?row:invert([...row].reverse().join(''))
 }
 data+='01010'
 for(let j=7;j<13;j++)data+=invert(lightCodes[Number(digits[j])])
 data+='101'
 c.save()
 c.translate(278,452)
 c.scale(.82,.87)
 rect(c,0,0,109,67,rice)
 for(let i=0;i<data.length;i++)if(data[i]==='1')
   rect(c,8+i,4,1,(i<3||i>=45&&i<50||i>91)?52:47,ink)
 label(c,digits[0],4,55,5.7,8,ink)
 for(let i=0;i<2;i++)label(c,digits.slice(1+i*6,7+i*6),31+i*47,56.5,39,10,ink,'light')
 c.restore()
}
function reversePanel(c){
 // The right-hand inset on the back has the same oblique lock-up at half
 // scale. Leave the export sticker, QR codes and recent site details off.
 nameField(c,253,105,77,159)
 line(c,'重庆特产',348,128,19,19,18,'#ab180a')
 line(c,'北碚风味',368,145,15,13,13,ink)
 const outline='M106 136H249Q267 136 267 155V384Q268 389 278 396Q302 423 269 430V434Q268 451 247 451H114Q92 451 92 433V206Q62 195 86 166L92 159V149Q92 136 106 136Z'
 patch(c,outline,rice)
 const path=new Path2D(outline)
 c.lineWidth=2.7
 c.strokeStyle='#e1b630';c.stroke(path)
 patch(c,'M96 161Q80 183 91 195L93 189Q88 181 96 161ZM96 176L94 187L98 181ZM266 390Q292 412 268 423Q279 409 266 390Z','#ecbd38')
 for(const [text,y] of [
   ['蝶花牌怪味胡豆',157],['重庆缙云食品有限公司',379]
 ])label(c,text,180,y,139,y===157?17:13,'#6e140a')
 const words=[
   '甜咸麻辣，香酥松脆。此品色泽茶黄，',
   '颗粒形如桑椹，是北碚传统风味小吃。',
   '可供居家佐茶、伴酒，旅途携带。',
   '',
   '品名：怪味胡豆',
   '产品类别：炒货食品（油炸类）',
   '配料：蚕豆、白砂糖、饴糖、植物油、',
   '甜酱、辣椒、食用盐、花椒、香辛料、',
   '芝麻、味精。',
   '净含量：185克',
   '产地：重庆市',
   '生产日期：见包装封口处',
   '贮藏条件：置于阴凉干燥处，避免日晒。',
   '食用方法：开袋即食，请尽快食用。'
 ]
 for(const [i,s] of words.entries())if(s){
   const w=Math.min(151,s.length*8)
   label(c,s,105+w*.5,184+i*11.5,w,8.9,'#382019','light')
 }
 rect(c,104,170,151,.8,'#8d5e16')
 rect(c,104,349,151,.9,'#b78219')
 rect(c,104,354,151,.5,'#b78219')
 label(c,'蝶花牌',134,396,57,12,'#571d13')
 label(c,'净含量 185克',146,417,82,11,ink,'light')
 label(c,'请爱护环境',220,434,60,9,ink,'light')
 // Period dispose-of-wrapper emblem.
 oval(c,221,400,3,3,ink)
 patch(c,'M218 404L224 404L226 412L230 422H227L222 415L220 422H216L218 410L213 412L209 409L214 410Z',ink)
 rect(c,201,414,13,1.5,ink)
 patch(c,'M202 416L204 423H212L214 416L210 422H205L203 416Z',ink)
 oval(c,207,409,1.6,1.7,ink)
}
export function rear(c,w,h){
 const r=rng(82341)
 c.save();c.scale(w/400,h/600)
 band(c,r,true)
 reversePanel(c)
 barcode(c)
 finish(c,r)
 c.restore()
}
