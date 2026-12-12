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
  长:'M7 2V23L14 20 M2 11H23 M19 2L12 8 M11 11Q14 20 23 22',
  索:'M3 4H21 M12 1V7 M2 11V7H22V11 M10 8L6 12H13 M16 10L5 16L19 15 M16 13L21 17 M12 16V23H9 M7 18L2 22 M17 18L22 22',
  道:'M2 2L5 5 M1 10H5V18L2 22 M5 18Q7 23 23 22 M10 1L12 4 M19 1L17 4 M7 5H23 M15 5L13 8 M9 19V8H21V19H9Z M9 12H21 M9 15H21',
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
  // Blue local-service flag and silver channel tab from the SD era.
  ctx.save()
  ctx.translate(34,29)
  ctx.fillStyle='#06122583';ctx.fillRect(1,2,149,32)
  ctx.fillStyle=gradient(ctx,0,0,0,32,['#218dd2','#00559b','#03224f'])
  ctx.fillRect(0,0,92,32)
  ctx.fillStyle=gradient(ctx,0,0,0,32,['#818287','#383e42','#090c11'])
  ctx.fillRect(92,0,57,32)
  shape(ctx,'M0 0H92V9L16 5L0 1Z','#c5fcff45')
  const silver=gradient(ctx,0,0,0,32,['#fffffe','#eef5fc','#b2bdcc'])
  shape(ctx,'M34 12A14 14 0 1 0 34 20M31 13A10.6 10.6 0 1 0 31 19',null,silver,2.5)
  const world=ctx.createRadialGradient(17,11,1,20,16,8)
  world.addColorStop(0,'#ffbfa2');world.addColorStop(.46,'#d9473a');world.addColorStop(1,'#bb031a')
  oval(ctx,20.2,16,8,8,world)
  shape(ctx,'M15 10L22 8L19 12L17 11L16 16L20 22L17 22L13 17L13 13Z','#f2ecd7ba')
  shape(ctx,'M34 5H64L74 21L84 5H87L74 26L62 7H35Z M36 9H46V30H43.7V11.4H37Z M48 30V9H61L74 29L88 5H91L75.4 31H72.6L60 11.4H50.5V30Z',silver)
  const news='M103 4V6M96 7H110M99 9L100 13M107 9L106 13M96 14H110M103 15V28M96 18H110M99 20L97 27M107 20L109 27M120 5H113V18L112 28M113 12H121M118 12V28 M123 11V28M123 5L126 6M128 6H145V27H141 M127 10H141 M129 11V23 M139 11V27M129 14H139M129 18H139M127 23H141'
  ctx.lineJoin='bevel'
  ctx.lineCap='square'
  shape(ctx,news,null,silver,2.2)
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

// Broadcast graphics for the 4:3, standard-definition news channel. The
// aluminium letter faces, sides and rims use separate lighting directions.
const tian='M4 4H101V23H62V37H109V56H68Q78 79 113 87L104 108Q70 99 53 70Q39 97 4 108L-4 87Q28 79 38 56H-2V37H42V23H4Z'
// A single casting prevents dark seams at the joins of the 6, 3 and 0.
const figures='M86 -6Q41 -7 19 27Q1 54 5 95Q9 131 47 134Q80 138 89 107L94 123Q123 120 125 137Q128 154 111 158Q96 163 84 144L64 159Q83 189 116 182Q158 174 145 125Q156 135 175 136C226 133 222 50 172 48Q151 48 139 63Q121 28 81 57Q63 44 38 51Q48 24 88 19Z ' +
  'M46 71Q66 69 67 90Q68 110 48 111Q30 110 29 91Q28 75 46 71Z ' +
  'M94 100Q96 84 92 75Q102 61 111 66Q121 70 119 81Q118 100 94 100Z ' +
  'M173 72C194 72 198 112 175 112C154 112 153 72 173 72Z'

function cast(ctx,path,x,y,s,d){
  ctx.save()
  ctx.translate(x,y)
  ctx.transform(s,.018*s,-.022*s,s,0,0)
  const shine=gradient(ctx,-12,0,88,109,['#a0adb4','#fffffd','#fcf9f0','#929ea8','#f7f9fe','#bec8cc'])
  const edge=gradient(ctx,0,0,0,178,['#8da8c8','#182741','#bac7d2','#4f5262','#131e34','#a3a9b0','#373746'])
  for(let i=d;i>0;i-=1.5){
    ctx.save()
    ctx.translate(-i*.58,i)
    shape(ctx,path,edge,i>d-2?'#13234b':edge,1.7)
    ctx.restore()
  }
  shape(ctx,path,shine,'#eeeae2',1.1)
  ctx.restore()
}

function headline(ctx){
  ctx.save()
  ctx.transform(1,.045,0,1,18,-17)
  cast(ctx,tian,38,166,1.045,9)
  cast(ctx,tian,181,176,1.045,10)
  cast(ctx,figures,319,143,1.20,9)
  ctx.restore()
}

function title(ctx) {
  ctx.fillStyle=gradient(ctx,0,0,0,480,['#101434','#102562','#10245a','#111739'])
  ctx.fillRect(0,0,640,480)
  const halo=ctx.createRadialGradient(281,267,3,277,241,316)
  halo.addColorStop(0,'#217aee')
  halo.addColorStop(.49,'#0738af9b')
  halo.addColorStop(1,'#05061b80')
  ctx.fillStyle=halo
  ctx.fillRect(0,0,640,480)
  const r=rng(6746)
  for(let k=0;k<13;k++){
    const x=k*54-23, y=r(-48,400)
    const line='M'+x+' -4l'+r(-17,34)+' 502'
    shape(ctx,line,null,'#5685f966',r(.6,1.2))
    shape(ctx,line,null,'#3074eb18',r(5,15))
    ctx.fillStyle=gradient(ctx,x,y,x,y+104,['#72baff00','#8cdfff42','#4288f500'])
    ctx.fillRect(x,y,r(3,85),r(43,135))
  }
  for(const p of ['M-10 34L648 149','M-15 90L659 182','M-3 290L643 338','M-6 387L656 416',
    'M187 0L179 480','M283 -8L274 489','M465 -4L477 480','M32 368H87V293H160V336H237',
    'M508 241H565V366H644','M151 433H364V372H278']){
    for(const [n,col] of [[14,'#1761ff29'],[6,'#6593ed62'],[1.5,'#bbddfcde']])shape(ctx,p,null,col,n)
  }
  for(const p of ['M3 295H62V119H138','M243 357H133V300','M517 322H580V377H647']){
    shape(ctx,p,null,'#fbce407d',9)
    shape(ctx,p,null,'#ffe391',2.3)
  }
  for(const [x,y] of [[281,85],[564,366],[135,302],[276,370],[183,123]]){
    ctx.save()
    ctx.translate(x,y)
    const glint=ctx.createRadialGradient(0,0,0,0,0,31)
    glint.addColorStop(0,'#ffffdb');glint.addColorStop(1,'#53cbff00')
    ctx.fillStyle=glint
    ctx.fillRect(-31,-31,62,62)
    shape(ctx,'M-35 0L-2 -2L0 -35L2 -2L31 0L2 2L0 45L-2 2Z','#d3ecffb3')
    ctx.restore()
  }
  headline(ctx)
}

function finish(ctx,w,h) {
  // Static phosphor mask and room reflections, baked into the picture.
  const vignette=ctx.createRadialGradient(326,238,139,323,241,400)
  vignette.addColorStop(0,'#070e2500')
  vignette.addColorStop(.73,'#0a173325')
  vignette.addColorStop(1,'#0b152997')
  ctx.fillStyle=vignette
  ctx.fillRect(0,0,640,480)
  shape(ctx,'M14 33Q30 26 45 24Q30 104 28 159L10 173Q9 94 14 33Z M49 23L64 20Q47 104 45 149L32 157Q33 109 49 23Z M10 182L27 166L26 211L10 232Z M32 161L45 154L41 191L30 206Z','#e3e5ce30')
  shape(ctx,'M72 14Q330 -26 530 18L420 38Q329 6 72 18Z','#f1fbfe25')
  ctx.setTransform(1,0,0,1,0,0)
  ctx.fillStyle='#090d2225'
  for(let j=0;j<h;j+=3)ctx.fillRect(0,j,w,1)
  for(const [n,ink] of ['#e96d5a0c','#9bc96a0c','#52baff13'].entries()){
    ctx.fillStyle=ink
    for(let i=n;i<w;i+=3)ctx.fillRect(i,0,1,h)
  }
}

function channel(name,draw,width=448) {
  addCard('crt-'+name,width,width*3/4,(ctx,w,h)=>{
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

// The guide ropes and trolley use the same quadratic sag in picture space.
export function cableHeight(x) {
  const u=x/640
  return 86+107*u+35*u*(1-u)
}

channel('field',ctx=>{
  city(ctx,false)
  for(const offset of [-5,0,10]) {
    let rope=''
    for(let x=0;x<=640;x+=32)rope+=(x?'L':'M')+x+' '+(cableHeight(x)+offset)
    shape(ctx,rope,null,'#242b35',offset?1.85:3.5)
  }
  shape(ctx,'M32 382H610L592 439H29Z',gradient(ctx,0,382,0,439,['#4b86d8','#0e4686','#12205b']))
  shape(ctx,'M30 437H592L591 442H30Z M32 378H609L608 382H32Z','#dec597')
  shape(ctx,'M30 374H194L174 440H30Z',gradient(ctx,30,382,157,445,['#2a65b9','#102566','#002279']))
  shape(ctx,'M194 374L174 440',null,'#ffe5b1',3)
  ctx.save()
  ctx.translate(34,352)
  ctx.scale(.233,.226)
  headline(ctx)
  ctx.restore()
  word(ctx,'长江索道',215,394,31,'#fff4de',10)
},352)

// One printed cabin body. The moving hanger is attached separately in crt.js.
addCard('crt-cabin',112,56,ctx=>{
  ctx.fillStyle=gradient(ctx,0,0,0,56,['#a39b8c','#fff6c9','#cfbda1','#776858'])
  ctx.fillRect(0,0,112,56)
  ctx.fillStyle=gradient(ctx,0,35,0,56,['#e37d3f','#b33423','#782619'])
  ctx.fillRect(0,34,112,22)
  const glass=gradient(ctx,0,8,0,32,['#22313d','#6b939f','#233944'])
  for(let i=0;i<7;i++) {
    const x=3+i*15.3
    ctx.fillStyle=glass
    ctx.fillRect(x,8,13.2,23)
    ctx.fillStyle='#202b36'
    ctx.fillRect(x,16,13.2,1.5)
    if(i===3 || i===5)continue
    const cx=x+5+2*sin(i*2.2)
    oval(ctx,cx,21+i%3,2.8,3.6,'#1b2834')
    oval(ctx,cx,28,4.9,3.3,'#1b2834')
  }
  shape(ctx,'M0 2H112 M0 53H112 M29 5V52 M47 5V52 M64 5V52',null,'#3d342c',2)
  shape(ctx,'M0 37H112 M0 41H112',null,'#f6d79a',1.75)
  shape(ctx,'M91 45H95V50H91Z M98 45L102 49L98 50',null,'#efd199',1.2)
})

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
