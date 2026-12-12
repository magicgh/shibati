import { card } from './print.js'
import { cos, sin, PI, TAU, rng } from '../math.js'

// Drawn for an old six-sided tea carton. The fibre breaks along the scored
// corners, but the much larger white fissures belong to the green printing.
const colour={
  dark:'#103a32', green:'#146655', edge:'#906a39', pale:'#bcd2a3',
  red:'#bc3926', gold:'#c38944', paper:'#e6d9b7', ink:'#2d2419'
}

// Cut sides and hooked terminals of the four brush letters on the lid.
// Each path is drawn in its own 100-unit square, without an installed font.
const names=[
  [
    'M22 13Q46 12 72 3L81 6L77 11Q47 19 27 18Z',
    'M7 25Q37 24 61 20L89 17Q96 19 95 23Q63 26 47 28L14 33Z',
    'M21 37L28 35L31 63L25 69Q23 66 21 37Z',
    'M23 35Q53 33 76 28L85 32L80 58L73 63L70 60L74 36L26 42Z',
    'M29 47L71 42L75 46L31 53Z',
    'M26 61L75 54L76 60Q53 62 28 67Z',
    'M44 14Q54 14 55 19L54 87L46 88Q47 46 44 14Z',
    'M18 74L74 66L83 70L80 73Q47 74 25 80Z',
    'M4 89Q44 83 88 80L97 84L94 89Q62 87 13 97Z'
  ],
  [
    'M41 4Q62 2 61 13Q56 17 48 13Z',
    'M15 23Q53 21 87 14L95 18L90 23Q48 24 21 31Z',
    'M16 21L26 25Q25 70 4 90L2 88Q15 68 16 21Z',
    'M27 47Q59 45 85 38L94 41L91 45Q59 48 32 54Z',
    'M53 26L63 28Q63 78 20 94Q55 68 53 26Z',
    'M58 48Q73 70 98 80L84 88Q68 80 55 52Z'
  ],
  [
    'M11 12Q25 12 29 23L25 26L19 24Z',
    'M3 37Q17 36 22 42L21 48L14 49Z',
    'M4 79Q17 73 28 52L30 55L17 93L11 95Z',
    'M49 4Q65 4 67 14L62 18L55 15Z',
    'M33 24L41 22Q41 36 33 42L29 40Z',
    'M36 24L82 17L94 21L92 27L78 38L80 26L40 31Z',
    'M43 39L50 36L55 41L51 74Q50 84 60 84L81 81L90 64L96 81Q95 91 64 93Q40 96 42 74Z',
    'M72 38L83 40Q84 48 50 61L49 57Q63 51 72 38Z'
  ],
  [
    'M6 20Q49 17 88 11L96 15L92 20Q51 20 13 27Z',
    'M24 5L33 8L35 30L29 33Q26 17 24 5Z',
    'M64 4L75 8Q68 23 60 29Q64 13 64 4Z',
    'M45 26Q56 24 56 32Q31 55 2 60Q35 42 45 26Z',
    'M51 30Q69 38 98 47L86 55Q69 51 48 33Z',
    'M22 61L69 55L79 60Q49 63 29 68Z',
    'M44 46Q55 44 54 51L52 88Q50 104 36 84L44 86Q47 67 44 46Z',
    'M29 68L38 71Q35 80 10 89Q26 76 29 68Z',
    'M64 69Q84 73 88 85Q86 91 79 86Z'
  ]
].map(paths=>paths.join(' '))

// Thin rules on the side and the Chinese wording on the gilt award band.
const pen={
  峨:'M7 30L7 72L29 67L29 26M19 12L19 69M54 10L37 18M48 15L46 89L37 83M33 40L93 33M33 70L60 54M64 5Q66 70 90 89L95 76M79 12L88 21M87 49Q77 73 55 88',
  眉:'M17 12L86 9L83 32L18 35M18 12Q20 69 5 90M49 12L48 33M34 47L34 93M34 47L81 44L80 91L34 93M35 63L80 60M35 78L80 75',
  净:'M10 16L26 28M10 84L30 47M52 6L32 35M47 17L76 15L61 33M38 34L83 32L82 68M30 52L94 49M37 69L82 66M59 34L58 91L45 85',
  重:'M76 6L23 16M7 28L92 25M22 38L22 67M22 39L80 36L80 65L22 68M23 53L79 51M49 14L49 88M17 79L81 76M5 93L95 89',
  克:'M10 22L90 19M50 6L50 37M25 38L25 60M26 38L77 36L77 58L25 60M40 59Q38 82 8 94M60 59L60 83Q60 91 75 89L88 87L93 75',
  中:'M10 29L10 71M10 29L88 25L88 67L11 70M49 6L49 93',
  国:'M12 11L12 93M12 12L89 9L88 90L12 93M27 32L74 30M29 51L72 49M49 31L49 72M25 74L76 72M61 58L68 65',
  四:'M10 21L10 88M10 22L89 18L89 85L10 88M37 22Q39 58 15 68M59 21L59 57Q60 64 70 62L84 60',
  川:'M19 12Q24 73 7 91M49 17L49 83M83 8L84 94',
  庆:'M42 4L54 12M18 23L91 19M18 23Q20 72 5 90M27 49L91 44M57 27Q56 78 23 94M60 47Q74 80 94 88',
  荣:'M10 22L90 19M32 7L32 30M68 5L67 29M13 38L10 49M13 38L90 35L86 48M16 59L83 56M50 44L50 94M45 59L5 87M55 58L94 83',
  获:'M9 20L92 17M32 6L32 28M68 4L67 28M11 39Q46 64 30 92L18 87M35 35L6 58M33 55L7 83M44 56L94 53M68 34Q71 82 42 94M67 55Q77 81 95 90M80 35L88 42',
  世:'M5 40L95 36M23 14L22 88L88 84M49 7L48 66L72 64L73 9',
  界:'M18 10L18 47M18 11L81 9L81 44L18 47M18 30L82 26M50 10L49 45M45 46Q35 62 6 71M55 44Q70 61 94 65M35 64Q33 85 18 95M67 61L67 94',
  金:'M50 5Q31 29 5 42M50 5Q73 31 95 36M27 39L73 35M50 38L50 87M15 58L85 54M21 67L34 81M77 65L65 80M6 91L94 87',
  质:'M83 7L20 15M21 15Q24 65 6 92M22 31L93 26M61 12L53 44M35 46L34 81M35 46L84 43L83 79M60 53Q62 86 23 95M60 78L91 92',
  奖:'M8 10L22 19M7 43L29 27M34 5L33 47M61 6L41 29M53 17L86 15Q77 36 43 46M56 26L69 33M9 60L92 56M49 43Q48 84 8 94M52 59Q69 84 94 88',
  章:'M44 5L53 13M17 21L84 18M30 21L36 34M70 20L63 33M7 36L94 32M22 46L22 70M22 46L79 44L78 69L22 71M22 59L79 56M6 83L95 79M49 71L50 95',
  一:'M7 56L94 49',百:'M8 14L92 12M51 13L44 33M22 35L22 92M22 35L79 32L78 90L22 92M23 63L78 60'
}

function path(c,d,colour,weight){
  if(weight){c.strokeStyle=colour;c.lineWidth=weight;c.stroke(new Path2D(d))}
  else{c.fillStyle=colour;c.fill(new Path2D(d))}
}
function small(c,name,x,y,width,h,colour,bold=6){
  const step=width/name.length
  c.save()
  c.lineCap='square';c.lineJoin='round'
  for(let j=0;j<name.length;j++){
    const d=pen[name[j]]
    if(!d)continue
    c.save()
    c.translate(x+step*j+step*.054,y);c.scale(step*.00897,h*.01)
    path(c,d,colour,bold)
    c.restore()
  }
  c.restore()
}
function title(c,x,y,w,h,fg,outline){
  const lean=[-.071,.036,-.053,.062]
  c.save();c.lineJoin='round'
  for(let i=0;i<4;i++){
    c.save();c.translate(x+(i+.49)*w/4,y+h*(.51+.018*sin(3.7*i)))
    c.rotate(lean[i]);c.scale(w/398,h/100);c.translate(-50,-50)
    path(c,names[i],outline,5.3)
    path(c,names[i],fg)
    c.restore()
  }
  c.restore()
}
function circle(c,x,y,r,fill,stroke,width){
  c.beginPath();c.arc(x,y,r,0,TAU)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function gradient(c,x,y,w,h,start,mid,end){
  const g=c.createLinearGradient(x,y,w,h)
  g.addColorStop(0,start);g.addColorStop(.49,mid);g.addColorStop(1,end)
  return g
}

// White branching lines printed in the mint field. These are separate
// from the tiny pinholes and beige paper wear at the actual tuck folds.
function pattern(c,r,x,y,w,h){
  c.fillStyle=gradient(c,x,y,x+w,y+h,'#9cba8b','#c2d7a2','#a5c29a')
  c.fillRect(x,y,w,h)
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  const branch=(u,v,a,n,strong)=>{
    c.beginPath();c.moveTo(u,v)
    for(let j=0;j<n;j++){
      const l=r(.02,.085)*w;a+=r(-.71,.73)
      u+=l*cos(a);v+=l*sin(a);c.lineTo(u,v)
    }
    c.strokeStyle=strong?'#f1eacfbc':'#fff6dd8c';c.lineWidth=strong?1.62:.91;c.stroke()
  }
  for(let i=0;i<16;i++){
    const u=r(x,x+w),v=r(y,y+h),a=r(0,PI)
    branch(u,v,a,9,true);branch(u,v,a+PI-.46,8,true);branch(u,v,a+1.79,6,false)
  }
  c.restore()
}

function wear(c,r,w,h,count){
  for(let j=0;j<count;j++){
    c.fillStyle=j%4?'#3b2b1f13':'#ffefd72d'
    c.fillRect(r(0,w),r(0,h),r(.13,1.14),r(.18,.91))
  }
  for(let i=0;i<112;i++){
    const x=i%2?r(0,3.5):w-r(0,3.1),y=r(0,h)
    c.fillStyle=i%3?'#ceb79268':'#f2e4c0bb'
    c.fillRect(x,y,r(.14,2.6),r(.19,3.2))
  }
}

function side(c,w,h){
  const r=rng(93814)
  c.fillStyle=colour.green;c.fillRect(0,0,w,h)
  pattern(c,r,0,12,w,h-24)
  title(c,7,42,w-14,49,colour.ink,'#ac8b52')
  small(c,'中国 四川 重庆',20,106,w-40,17,'#a44731',6.1)
  wear(c,r,w,h,1602)
}

function seal(c,w,h){
  c.fillStyle=gradient(c,0,0,w,h,'#155e53','#197668','#126156')
  c.fillRect(0,0,w,h)
  circle(c,66,49,39,'#efe5ce','#eaddc1',1.5)
  circle(c,66,49,35.8,null,colour.red,3)
  path(c,'M38 66L51 36L58 46L66 21L74 43L82 32L95 66Z',colour.red)
  path(c,'M66 55Q59 51 66 44Q72 51 66 55M65 60Q55 61 51 53Q62 53 65 60M67 60Q75 60 81 53Q72 52 67 60M61 66L66 61L71 66Z','#efe5ce')
  small(c,'峨',44,41,13,12,'#fff7e5',8)
  small(c,'眉',75,42,13,12,'#fff7e5',8)
  small(c,'峨眉',53,68,26,10,colour.red,7)
  small(c,'净重一百克',23,98,86,16,'#152d28',6.3)
  wear(c,rng(1952),w,h,1246)
}

// Brass disc with the original two-tone idea, redrawn for the scale of
// the lid. The faint engraving depicts a globe under a suspension bridge.
function relief(c,x,y){
  c.save();c.translate(x,y)
  const gold=gradient(c,-35,-24,29,39,'#95622b','#d9a658','#99652e')
  circle(c,0,0,34,gold,'#edd397',1.24)
  for(const s of [32,30,25])circle(c,0,0,s,null,'#764520',.7)
  circle(c,0,0,19,null,'#946131',1)
  c.lineWidth=.74;c.strokeStyle='#855023'
  for(let i=0;i<3;i++){
    c.beginPath();c.ellipse(0,0,5+i*5,19,0,0,TAU);c.stroke()
    c.beginPath();c.ellipse(0,0,19,4+i*4,0,0,TAU);c.stroke()
  }
  path(c,'M-20 7H21M-13 11V-10H-10V11M9 11V-10H12V11M-20 4L-12 -10Q0 10 11 -10L20 4','#663718',1.32)
  for(let i=0;i<56;i++){
    c.rotate(TAU/56)
    c.fillStyle=i%2?'#9f6126':'#e2b46a';c.fillRect(0,25.9,.82,3)
  }
  c.restore()
}

function lid(c,w,h){
  const r=rng(4921),x=w/2,y=h/2
  c.fillStyle=gradient(c,0,0,w,h,'#105649','#207b6a','#0b5447')
  c.fillRect(0,0,w,h)
  c.save();c.translate(x,y)
  for(let j=0;j<6;j++){
    c.save();c.rotate(j*PI/3)
    c.fillStyle=colour.edge;c.fillRect(-46,-118,92,1.5)
    c.rotate(PI/6);c.translate(0,-136)
    path(c,'M0 0Q-6 9 -2 19L0 23L3 18Q6 11 0 0M-3 8Q-23 4 -25 18Q-15 18 -3 8M4 8Q19 2 24 18Q14 18 4 8',colour.edge)
    c.restore()
  }
  c.restore()
  c.save();c.beginPath();c.arc(x,y,112,0,TAU);c.clip()
  pattern(c,r,32,12,224,224)
  title(c,64,37,160,45,'#a43f20','#dcb068')
  c.save();c.translate(100,87);c.rotate(-.102)
  small(c,'峨眉',0,0,91,39,'#c05b2f',10);c.restore()
  c.fillStyle=colour.green;c.fillRect(26,140,242,36)
  small(c,'荣获世界',46,150,60,15,'#142e2a')
  small(c,'金质奖章',183,150,60,15,'#142e2a')
  relief(c,144,158)
  c.save();c.translate(x,y)
  const bottom='中国 四川 重庆'
  for(let i=0;i<bottom.length;i++){
    c.save();c.rotate((3.5-i)*.196)
    small(c,bottom[i],-8,91,16,13,'#353323',6.3)
    c.restore()
  }
  c.restore()
  c.restore()
  wear(c,r,w,h,4550)
  // Pressure and repeated opening abrade the green along each folded lip.
  c.save();c.translate(x,y)
  for(let j=0;j<6;j++){
    c.save();c.rotate(j*PI/3)
    for(let i=0;i<78;i++){
      const x=i%4?r(-69,69):(i%8?-1:1)*r(59,72),y=r(-124.2,-121.45)
      c.fillStyle=i%3?'#d9c7a0b2':'#e8d9bdaa'
      c.fillRect(x,y,r(.46,4.1),r(.26,1.93))
    }
    c.restore()
  }
  c.restore()
}

card('tea/name','重庆沱茶',168,158,side,0x15705e)
card('tea/seal','峨眉',132,128,seal,0x156657)
card('tea/lid','重庆沱茶',288,248,lid,0x15665c)

// Dry, curled blades in the pressed nest. Wrap crossing strokes in both
// directions. The longer stems sticking out of the pressing are actual mesh.
function leaves(c,w,h){
  const r=rng(531963)
  const palette=['#1e1715','#362827','#222324','#423329','#342b28','#694838',
    '#372e2d','#523f36','#251f1f','#6a5038','#5f5042','#73513d']
  c.lineCap='round'
  for(let i=0;i<2010;i++){
    const x=r(0,w),y=r(0,h),length=r(2.4,12.8),width=r(.52,2.48)
    const roll=r(-1.9,2.27),curve=r(-.52,.52)*length,kink=r(-.32,.32)*length
    const colour=i%23===2?'#b49268':palette[Math.floor(r(0,palette.length))]
    const dx=x<18?w:x>w-18?-w:0,dy=y<18?h:y>h-18?-h:0
    for(let j=0;j<=Number(!!dx);j++)for(let k=0;k<=Number(!!dy);k++){
      c.save();c.translate(x+j*dx,y+k*dy);c.rotate(roll)
      c.beginPath();c.moveTo(0,-length*.34)
      c.bezierCurveTo(curve,-length*.05,kink,length*.28,kink*.3,length*.66)
      c.strokeStyle='#100d0cd7';c.lineWidth=width*1.6;c.stroke()
      c.strokeStyle=colour;c.lineWidth=width;c.stroke()
      c.beginPath();c.moveTo(-width*.24,-length*.26)
      c.quadraticCurveTo(curve*.61-width*.24,length*.009,kink*.62-width*.24,length*.23)
      c.strokeStyle=i%7?'#dfc19e66':'#f4d5a7ac';c.lineWidth=width*.24;c.stroke()
      c.restore()
    }
  }
}

// Fold memory radiates outwards from where the paper was twisted shut.
// Narrow ridges and stain marks continue over the wider geometric creases.
function wrapper(c,w,h){
  const r=rng(712531)
  const stains=c.createRadialGradient(w*.5,h*.5,9,w*.5,h*.5,w*.49)
  stains.addColorStop(0,'#784b23ac')
  stains.addColorStop(.56,'#94592558')
  stains.addColorStop(.88,'#eab36129')
  stains.addColorStop(1,'#edd6ae09')
  c.fillStyle=stains;c.fillRect(0,0,w,h)
  for(let i=0;i<61;i++){
    const a=r(0,TAU),b=r(.18,.49)*w
    c.save();c.translate(w/2,h/2);c.rotate(a)
    c.beginPath();c.moveTo(b,r(-3,3));c.lineTo(b+r(2,12),r(-6,5));c.lineTo(b+r(13,26),r(-7,9))
    c.strokeStyle='#88552d73';c.lineWidth=r(.53,2.04);c.stroke()
    c.translate(0,1.13);c.strokeStyle='#fff7dcba';c.lineWidth=1.12;c.stroke()
    c.restore()
  }
  for(let i=0;i<2200;i++){
    c.fillStyle=i%3?'#5b45211c':'#fff5da88'
    c.fillRect(r(0,w),r(0,h),r(.37,1.02),r(.25,1.14))
  }
}
card('tea/leaves','压制茶叶',154,108,leaves,0x35241b)
card('tea/wrapper','沱茶包纸',116,116,wrapper,0xdecdb0)
