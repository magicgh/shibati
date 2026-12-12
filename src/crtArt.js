// The TV broadcasts are original vector artwork. Paint once with the sign atlas.
// Paths use a 640 x 480 design frame, then the glass distorts it in crt.js.
import { addCard } from './inkAtlas.js'
import { rng, sin, cos, PI, TAU } from './math.js'

function gradient(ctx, x0, y0, x1, y1, colors) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
  return g
}

function shape(ctx, path, fill, stroke, width = 1) {
  const p = new Path2D(path)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill(p, 'evenodd')
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke(p)
  }
}

function oval(ctx, x, y, rx, ry, color, width = 0, angle = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU)
  if (width) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  } else {
    ctx.fillStyle = color
    ctx.fill()
  }
}

// Letterforms for small broadcast identifiers, independent of installed fonts.
const strokes = {
  重:'M3 4L19 2 M1 7H23 M5 10H19V17H5Z M5 13.5H19 M3 20H21 M1 23H23 M12 3V23',
  庆:'M10 1L14 4 M23 5H4V12Q4 19 1 23 M6 12H23 M14 6Q14 19 6 23 M14 12Q17 20 23 23',
  电:'M3 17V5H21V16H3 M3 10.5H21 M12 1V20Q12 22 15 22H20Q23 22 23 18',
  视:'M4 1L7 4 M1 6H9Q6 12 1 15 M6 10V23 M6 12L10 16 M12 16V3H21V16 M17 6V12Q17 20 9 23 M17 14V20Q17 22 19 22H21Q23 22 23 18',
  台:'M10 1L3 10L20 9 M16 4L22 11 M5 23V14H19V23 M5 22H19',
  山:'M12 1V20 M3 7V22 M3 20H21 M21 7V22',
  城:'M1 8H9 M5 3V18 M1 20L8 17 M7 23Q11 18 10 6H23 M10 11H14L13 17H11 M16 1Q17 22 22 23L23 18 M21 10Q19 18 13 23 M19 2L21 4',
  气:'M6 1Q4 6 1 9 M5 4H22 M5 8H20 M2 12H17Q17 21 22 23L23 18',
  象:'M8 1L2 6 M7 3H16L12 7 M4 7H20V11H4Z M12 7V11 M13 11Q9 15 1 16 M10 13Q16 16 13 22Q12 24 9 22 M12 15Q7 19 2 19 M13 18Q8 22 2 23 M14 12Q16 19 23 22 M21 13L17 16',
  江:'M3 2L7 6 M1 9L6 12 M2 22L7 15 M10 5H22 M16 5V21 M8 21H23',
  夜:'M10 1L14 4 M1 5H23 M8 7Q5 13 1 16 M6 12V23 M15 7Q12 13 8 16 M13 10H21Q19 20 8 23 M11 14Q14 20 23 23 M15 12L17 14',
  色:'M9 1L2 7 M8 3H17L12 8 M5 14H21V8H5V20Q5 22 8 22H19Q22 22 22 17 M13 8V14',
  两:'M1 3H23 M4 23V8H21V22H18 M9 3V10Q9 16 5 19 M9 14L12 18 M16 3V10Q16 16 12 19 M16 14L19 18',
}

function word(ctx, text, x, y, size, color, tracking = 2) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(size/24,size/24)
  ctx.lineCap='square'
  ctx.lineJoin='round'
  for(const glyph of text){
    shape(ctx,strokes[glyph],null,color,2.2)
    ctx.translate(24+24*tracking/size,0)
  }
  ctx.restore()
}

function station(ctx) {
  // Twin wakes meeting at Chaotianmen, with a compact enamel-red channel bug.
  ctx.save()
  ctx.translate(33,29)
  oval(ctx,26,17,26,15,'#17375bc4',0,-.34)
  shape(ctx,'M0 23Q8 -3 42 2Q17 6 0 23Z M2 26Q23 10 50 7Q32 40 2 26Z','#f24925','#ffd798',1.3)
  shape(ctx,'M5 24Q34 12 45 10Q36 22 5 24','#fff1db')
  word(ctx,'重庆电视台',64,9,20,'#132635ca')
  word(ctx,'重庆电视台',62,7,20,'#f3f3df')
  ctx.restore()
}

function city(ctx, night) {
  const r = rng(913171)
  const sky = night ? ['#172345','#354977','#d27d78'] : ['#366694','#8db8cd','#f2cca4']
  ctx.fillStyle=gradient(ctx,0,0,0,313,sky)
  ctx.fillRect(0,0,640,480)
  const glint=ctx.createRadialGradient(506,159,5,506,159,134)
  glint.addColorStop(0,night?'#ffc99965':'#ffefa2c4')
  glint.addColorStop(1,'#ffc07e00')
  ctx.fillStyle=glint
  ctx.fillRect(366,20,274,275)
  if (night) oval(ctx,506,159,21,21,'#ffdcb9')
  // Successive ridges and three bands of the peninsula skyline.
  for(let k=0;k<3;k++) {
    let p='M0 326'
    for(let x=0;x<=648;x+=9){
      const y=186+32*k+33*sin(x*.013+k*3.1)+9*sin(x*.063)+r(-5,6)
      p+='L'+x+' '+y
    }
    shape(ctx,p+'L640 326Z',(night?['#6c5470','#444570','#283656']:['#a39fa6','#778ba0','#667d88'])[k])
  }
  for(let k=0;k<3;k++){
    const color=(night?['#434572','#2f3757','#1c2741']:['#89959e','#596c7f','#354f60'])[k]
    for(let x=-6;x<640;){
      const w=r(10,26)+4*k
      const peak=Math.exp(-(((x-221)*.0078)**2))
      const h=26+r(18,84)+peak*r(62,177)*(1-k*.27)
      const z=314-h
      ctx.fillStyle=color
      ctx.fillRect(x,z,w,h)
      ctx.fillStyle=night?'#111e36bb':'#40495787'
      ctx.fillRect(x+w*.71,z,w*.29,h)
      ctx.fillStyle=night?'#fd9986':'#d8cebb'
      if(h>157){
        ctx.fillRect(x+w*.36,z-21,1.4,25)
        ctx.fillRect(x+1,z+1,w-.8,1.5)
      }
      for(let y=z+6;y<314;y+=6)for(let i=3;i<w-1;i+=5){
        if(r()<.43)continue
        ctx.fillStyle=night?(r()<.7?'#ffc66d':'#85cbf8'):'#c1ccd366'
        ctx.fillRect(x+i,y,2.8,2)
      }
      x+=w+r(-1,6)
    }
  }
  ctx.fillStyle=gradient(ctx,0,307,0,480,night?['#292441','#123558','#121b2e']:['#b29c77','#5c8990','#284257'])
  ctx.fillRect(0,306,640,174)
  for(let i=0;i<930;i++){
    const y=r(308,468)
    const x=r(-50,654)
    ctx.fillStyle=night?'#aedaef28':'#ddd8bd53'
    ctx.fillRect(x,y,r(2,39),(y-300)/131+1)
  }
  for(let i=0;i<28;i++) {
    const x=r(18,622)
    ctx.fillStyle=(i%5?'#ffcb81':'#9ce8ec')+(night?'94':'80')
    for(let j=0;j<13;j++)ctx.fillRect(x+r(-j,j),308+r(0,5)*j,r(1,13),r(.8,3.6))
  }
  // A twin red truss arch spanning the river, with a dark lower deck.
  const steel=night?'#ec784c':'#9a3e33'
  for(const off of [13,0]){
    ctx.save()
    ctx.translate(off,off*.38)
    const arch=x=>336-.00124*x*(563-x)
    let p=''
    for(let x=0;x<=561;x+=3)p+=(x?'L':'M')+(x+44)+' '+arch(x)
    shape(ctx,p,null,off?'#652f34':steel,6)
    for(let x=46;x<522;x+=18){
      ctx.fillStyle=steel
      ctx.fillRect(x+44,arch(x),1.6,284-arch(x))
    }
    ctx.restore()
  }
  ctx.fillStyle='#1a2d45'
  ctx.fillRect(0,280,640,9)
  ctx.fillRect(0,299,640,4)
  for(let x=0;x<646;x+=19)shape(ctx,'M'+x+' 289l9 10 10 -10',null,'#2b3750',2)
  for(const x of [47,599]){
    ctx.fillStyle='#353042'
    ctx.fillRect(x,289,21,52)
    ctx.fillRect(x-7,338,35,9)
  }
  for(let i=0;i<640;i+=9){
    ctx.fillStyle=night?'#ffd297':'#e6b092'
    ctx.fillRect(i,279,5,2)
  }
  if(night){
    for(let x=0;x<=561;x+=9)oval(ctx,x+44,336-.00124*x*(563-x),1.8,1.8,'#ffe4a1')
    shape(ctx,'M-8 378L197 378L170 438H-8Z','#1e2850e9')
    shape(ctx,'M-8 435H171L167 441H-8Z','#e9a252')
    word(ctx,'两江夜色',39,394,27,'#fff0ca',4)
  }
}

function title(ctx) {
  ctx.fillStyle=gradient(ctx,0,0,0,480,['#13254f','#246eb3','#91c9cf','#265ea1','#172746'])
  ctx.fillRect(0,0,640,480)
  const halo=ctx.createRadialGradient(287,221,5,287,221,308)
  halo.addColorStop(0,'#ffffff')
  halo.addColorStop(.51,'#b7f7fe99')
  halo.addColorStop(1,'#a9dbfd00')
  ctx.fillStyle=halo
  ctx.fillRect(0,0,640,480)
  for(let i=0;i<4;i++) {
    oval(ctx,332,230,344+i*27,55+i*23,'#c5ffff66',2.2,-.41)
    oval(ctx,350,246,415+i*41,99+i*19,'#fdf1cea0',1.8,.09)
  }
  // The 6:30 clock forms a dark counterweight to the raised vermilion figures.
  ctx.save()
  ctx.translate(325,237)
  oval(ctx,0,0,173,173,'#20446c66')
  for(let i=0;i<60;i++) {
    ctx.rotate(TAU/60)
    ctx.fillStyle=i%5?'#b3eefb':'#ffe594'
    ctx.fillRect(-1.8,145,i%5?2.3:5,i%5?8:15)
  }
  oval(ctx,0,0,168,168,'#c6edff',2)
  oval(ctx,0,0,175,175,'#0a3977',4)
  ctx.restore()
  shape(ctx,'M-12 291Q154 412 695 197L647 285Q217 411 -12 340Z','#1d448588')
  shape(ctx,'M-12 302Q196 422 707 237Q363 424 -12 330Z','#fff7ca')
  shape(ctx,'M-12 319Q182 425 677 258Q312 445 -12 346Z','#efa83a')
  const tian='M10 7H96L93 22H59L57 39H103L100 55H65Q73 77 99 87L86 104Q63 95 50 69Q39 94 9 104L2 89Q30 77 37 55H1L4 39H41L43 22H7Z'
  const six='M103 1H63C29 30 5 70 6 105Q7 153 60 153Q110 153 113 102C114 72 95 50 61 54Q73 35 103 1ZM79 99C79 71 42 72 41 101C40 131 79 129 79 99Z'
  const three='M125 8Q169 -5 198 9C229 26 221 60 199 72C222 79 228 115 206 139Q178 164 121 146L122 116C160 133 188 122 183 102Q180 88 143 91V63Q184 65 184 45Q183 25 126 39Z'
  const zero='M281 1C205 1 201 153 280 154C363 154 363 1 281 1ZM281 32C311 32 311 123 280 123C252 123 253 32 281 32Z'
  const enamel=gradient(ctx,0,4,0,157,['#fff3ab','#f68e16','#dc4112','#a21611'])
  const gold=gradient(ctx,0,1,0,101,['#fff9f0','#fff4b7','#ffcb6c'])
  const logo=(x,y,s,path,fill)=>{
    ctx.save()
    ctx.translate(x,y)
    ctx.transform(s,-.087,-.178,s,0,0)
    for(let k=9;k>=0;k-=3){
      ctx.save()
      ctx.translate(k*.73,k)
      shape(ctx,path,k?'#861923':fill,k?'#511b31':'#fff3c0',k?5:3)
      ctx.restore()
    }
    ctx.restore()
  }
  logo(57,198,.86,tian,gold)
  logo(150,191,.86,tian,gold)
  logo(252,163,1.04,six+three+zero,enamel)
  for(const [x,y] of [[110,198],[345,152],[560,249]]) {
    ctx.save()
    ctx.translate(x,y)
    shape(ctx,'M-24 0L-3 -2L0 -18L2 -2L25 0L2 2L0 26L-3 2Z','#fff9cf')
    ctx.restore()
  }
}

function finish(ctx,w,h) {
  // Static phosphor mask and room reflections, baked into the picture.
  const vignette=ctx.createRadialGradient(326,238,139,323,241,400)
  vignette.addColorStop(0,'#070e2500')
  vignette.addColorStop(.73,'#0a173325')
  vignette.addColorStop(1,'#0b152997')
  ctx.fillStyle=vignette
  ctx.fillRect(0,0,640,480)
  shape(ctx,'M12 28L46 21L24 216L10 235Z M52 21L66 17L36 199L29 206Z','#e3e5ce33')
  shape(ctx,'M72 14Q330 -26 530 18L420 38Q329 6 72 18Z','#f1fbfe25')
  ctx.setTransform(1,0,0,1,0,0)
  ctx.fillStyle='#090d2225'
  for(let j=0;j<h;j+=3)ctx.fillRect(0,j,w,1)
  ctx.fillStyle='#52baff11'
  for(let i=0;i<w;i+=3)ctx.fillRect(i,0,1,h)
}

function channel(name,draw) {
  addCard('crt-'+name,448,336,(ctx,w,h)=>{
    ctx.save()
    ctx.scale(w/640,h/480)
    draw(ctx)
    station(ctx)
    finish(ctx,w,h)
    ctx.restore()
  })
}

channel('news',title)
channel('night',ctx=>city(ctx,true))

function weatherDesk(ctx) {
  city(ctx,false)
  // The blue caption safe area is left clear for the modelled temperature.
  shape(ctx,'M33 86H283L263 137H33Z','#c5552a')
  shape(ctx,'M33 130H254V239H33Z','#12335d')
  shape(ctx,'M33 128H267L265 133H33Z M33 239H254V244H33Z','#f5c576')
  word(ctx,'山城气象',55,95,24,'#fff1cb',10)
  ctx.fillStyle='#f8efbf'
  oval(ctx,220,165,6,6,'#fff1bc',3)
  shape(ctx,'M241 173C222 159 214 207 241 201',null,'#f8efbf',3.8)
}
channel('weather',weatherDesk)

// Four icon tiles share a dark background with the weather panel.
addCard('crt-sky',384,96,(ctx,w,h)=>{
  ctx.save()
  ctx.scale(w/384,h/96)
  ctx.fillStyle='#12335d'
  ctx.fillRect(0,0,384,96)
  for(let i=0;i<4;i++){
    ctx.save()
    ctx.translate(48+i*96,43)
    if(i<2){
      ctx.save()
      if(i)ctx.translate(9,-9)
      for(let j=0;j<12;j++){
        ctx.rotate(PI/6)
        ctx.fillStyle='#ffc950'
        ctx.fillRect(-2,25,4,9)
      }
      oval(ctx,0,0,21,21,'#ffc452')
      oval(ctx,0,0,17,17,'#ffe8a2')
      ctx.restore()
    }
    if(i){
      if(i===1)ctx.translate(-4,8)
      shape(ctx,'M-26 13C-46 11 -43 -15 -26 -14C-25 -33 3 -40 10 -19C26 -26 32 -14 31 -9C45 -6 40 13 28 13Z',
        gradient(ctx,0,-28,0,15,['#f7f8f0','#b7c8d6','#8bb0cc']))
      if(i===2)for(let j=-1;j<=1;j++){
        ctx.save()
        ctx.translate(j*21,19)
        shape(ctx,'M-3 0L-13 18M5 0L-2 11',null,'#82ddff',3)
        ctx.restore()
      }
      if(i===3)for(let j=0;j<3;j++){
        ctx.fillStyle='#e3e2c8'
        ctx.fillRect(-30+j%2*8,18+j*8,52,3)
      }
    }
    ctx.restore()
  }
  ctx.restore()
})

// The clock and temperature remain entirely vector drawn, even without CJK fonts.
const digits=[
  'M12 4Q4 4 4 14V24Q4 34 12 34Q20 34 20 24V14Q20 4 12 4Z',
  'M5 10L13 4V34M7 34H19',
  'M4 11C5 1 20 1 20 11C20 18 7 24 4 34H21',
  'M4 8C9 1 20 3 20 10Q20 17 11 18Q20 18 20 26C20 35 9 37 4 30',
  'M17 34V4L3 25H22',
  'M20 4H6L5 17C19 10 24 24 18 31Q11 38 4 30',
  'M19 7C14 -1 4 5 4 20V25C4 37 20 37 20 25C20 13 4 14 4 25',
  'M4 4H21L8 34',
  'M12 18C2 18 2 34 12 34C23 34 23 18 12 18C22 18 22 4 12 4C2 4 2 18 12 18Z',
  'M5 31C10 39 20 33 20 18V13C20 1 4 1 4 13C4 25 20 24 20 13',
  'M12 12V13M12 26V27',
  'M5 20H19'
]
addCard('crt-number',360,46,(ctx,w,h)=>{
  ctx.save()
  ctx.scale(w/360,h/46)
  ctx.fillStyle='#12335d'
  ctx.fillRect(0,0,360,46)
  ctx.translate(3,4)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  for(const d of digits) {
    shape(ctx,d,null,'#fbefc9',4.5)
    ctx.translate(30,0)
  }
  ctx.restore()
})

// A sun-faded repair sticker with a seal and a ballpoint note on the casing.
addCard('crt-repair', 160, 102, ctx => {
  ctx.save()
  ctx.fillStyle=gradient(ctx,0,0,152,97,['#a79a71','#e5d79e','#c4ae82'])
  ctx.fillRect(0,0,160,102)
  shape(ctx,'M6 5H154V96H6Z M7 45H154 M62 46V96',null,'#436074',2.2)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  ctx.translate(47,5)
  ctx.scale(1.36,1.36)
  shape(ctx,'M6 3L1 11L6 10M8 6L1 17L8 15M1 22L8 20M14 2L8 11M11 7V23M17 2L19 5M11 6H23M11 11H22M11 16H22M11 21H23M17 6V21',null,'#345875',2)
  ctx.translate(28,0)
  shape(ctx,'M6 2L1 11M4 7V23M8 6V18M14 2L10 8M13 5H21Q18 11 10 13M13 6Q17 11 23 12M17 12L11 16M20 14Q16 18 11 19M22 17Q18 22 10 23',null,'#345875',2)
  ctx.restore()
  oval(ctx,34,70,20,18,'#ac5342',2,-.24)
  shape(ctx,'M17 72L48 65M20 76L47 70M29 58L35 64L42 57L38 66L45 68L36 71L36 77L32 72L26 77L28 69L23 66L31 65Z','#a33e33aa')
  shape(ctx,'M96 51C67 66 68 97 87 80Q98 69 80 72C80 67 84 60 96 51M95 84L96 81M105 67L116 56L105 84M130 70C118 61 136 49 140 58C143 68 119 70 122 80C126 92 144 77 130 70',null,'#405180',3)
})

// Fine dust and the faint ring left by an enamel cup on the plastic case.
// This strip fits between taller cards in the existing atlas.
addCard('crt-dust', 384, 72, (ctx,w,h) => {
  const r = rng(796815)
  ctx.fillStyle=gradient(ctx,0,0,w*.17,h,['#464745','#5c5f5c','#5a5b56','#70716a'])
  ctx.fillRect(0,0,w,h)
  for(let j=0;j<150;j++){
    ctx.fillStyle=j%2?'#e3e4ba09':'#2e281b09'
    ctx.fillRect(r(0,w),r(0,h),r(2,32),r(.4,2.5))
  }
  for(let j=0;j<1600;j++){
    ctx.fillStyle=r()<.84?'#efedc333':'#17180f3d'
    ctx.fillRect(r(0,w),r(0,h),r(.25,1.75),r(.25,1.34))
  }
  for(let j=0;j<190;j++){
    const angle=r(.3,5.51),d=r(21,22.4)
    ctx.fillStyle=j%2?'#30211115':'#ecd6ac0b'
    ctx.fillRect(71+cos(angle)*d,36+sin(angle)*d,r(.65,2),r(.55,2))
  }
})
