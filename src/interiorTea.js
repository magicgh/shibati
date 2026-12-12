import { M, PI, TAU, cos, sin, rng, tint, ink, steel, scales, smooth } from './math.js'
import { cupRing } from './interiorWear.js'
import { lamp, stool } from './props.js'
import { anchor, cylinder, turned, aluminium, bambooPrint, drape, ceilingFan, table, seat, cupboard, enamel, blue, thermos, basin } from './interiorProps.js'
import { print, tag, caddy, vacuumMark, enamelMark, ledgerBook, railTag } from './interiorTeaLabels.js'
import teaTuo from './brands/tea.js'
import fava from './brands/fava.js'
import { bindPrint } from './brands/print.js'
import { teaDay, game, contact, infusion } from './routines/teaDay.js'
import { painted, sunflower } from './routines/teaGlaze.js'

function line(c,pts,stroke,width=1){
  c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.strokeStyle=stroke
  c.lineWidth=width
  c.stroke()
}

function printType(c,label,x,y,size,color,face='serif'){
  c.font='bold '+size+'px "KaiTi","STKaiti","Noto Serif CJK SC","Songti SC","Microsoft YaHei",'+face
  c.fillStyle=color
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(label,x,y)
}

// A two-colour print of the river looking across the old quay. The distant
// ridges, bridge, boats and tile-roof houses are drawn by hand, then distressed.
function riverPrint(c,r,mono=false){
  const palette=mono?
    ['#d3cab2','#bbb5a5','#9a9386','#898577','#6a6d64','#676256','#5a534a','#49483f','#d2c8ad']:
    ['#d6bb8b','#c0b08c','#959978','#758370','#4b6b63','#8f5432','#453b30','#383831','#dfc69b']
  const color=i=>palette[i]
  const box=(x,y,w,h,i)=>{c.fillStyle=color(i);c.fillRect(x,y,w,h)}
  const shape=(p,i)=>{
    c.beginPath()
    for(const [x,y] of p)c.lineTo(x,y)
    c.fillStyle=color(i);c.fill()
  }
  box(0,0,800,350,0)
  c.beginPath();c.arc(632,74,40,0,TAU);c.fillStyle=mono?color(1):'#bc5336';c.fill()
  for(let layer=0;layer<3;layer++){
    const pts=[[0,245]]
    for(let x=0;x<=800;x+=4){
      const y=92+layer*48+39*sin(.011*x+layer*2)+14*cos(.043*x-.77*layer)+r(-4,4)
      pts.push([x,y])
    }
    shape([...pts,[800,245]],layer+1)
  }
  for(let i=0;i<113;i++){
    let x=r(4,798),h=r(24,88)-(x<420?0:19),y=245-h,w=r(7,26)
    if(i%4===0)box(x+w*.6,y-9,2,9,4)
    box(x,y,w,h,4);box(x,y,w*.36,h,i%3?2:1)
    for(let j=4;j<h;j+=7)box(x+w*.5,y+j,w*.4,1.8,j%3?2:3)
  }
  box(0,245,800,105,2)
  for(let i=0;i<538;i++)box(r(0,800),r(246,350),r(2,36),r(.7,3.1),i%5===1?0:3)
  for(let i=0;i<3;i++){
    let x=62+i*275
    box(x-6,203,13,55,6)
    box(x-12,199,26,9,5)
    line(c,[[x,204],[x+71,169],[x+201,169],[x+275,204]],color(5),5)
    for(let a=0;a<16;a++){
      const y=t=>204-Math.min(35,Math.min(t,16-t)*9)
      line(c,[[x+a*17.2,y(a)],[x+(a+.5)*17.2,204],[x+(a+1)*17.2,y(a+1)]],color(5),2)
    }
  }
  box(0,202,800,6,6)
  for(const [x,y,n] of [[521,286,1],[419,308,2],[683,319,4]]){
    shape([[x-2*n,y],[x+30*n,y],[x+24*n,y+4*n],[x+3*n,y+4*n]],7)
    box(x+5*n,y-5*n,15*n,5*n,8);box(x+3*n,y-6*n,20*n,n,5)
    box(x+15*n,y-12*n,1.6*n,7*n,6)
    for(let k=0;k<4;k++)box(x+(7+3.2*k)*n,y-4*n,2*n,2*n,6)
  }
  for(let row=0;row<4;row++){
    for(let i=0;i<7;i++){
      const x=i*59-18*row-24,y=109+row*52+i*18+r(-13,16)
      shape([[x-6,y],[x+83,y+8],[x+82,y+103],[x-6,y+89]],6)
      shape([[x-6,y],[x+51,y+7],[x+51,y+54],[x-6,y+48]],i%3?0:1)
      for(let k=0;k<3;k++)box(x+3+k*16,y+18+k*1.45,10,17,6)
      for(let k=0;k<6;k++)box(x-3+k*15,y+45,3,53,7)
      shape([[x-16,y+4],[x+6,y-14],[x+75,y-8],[x+97,y+13]],7)
      for(let k=1;k<12;k++)line(c,[[x+5+k*6,y-14+k*.57],[x-14+k*8,y+4+k*.76]],color(3),1.2)
      line(c,[[x-11,y+43],[x+87,y+52]],color(5),5)
    }
  }
  for(let k=0;k<4;k++){
    const x=360+k*44,y=69+sin(k)*17
    line(c,[[x,y],[x+7,y+4],[x+13,y-1]],color(6),1.8)
  }
  c.fillStyle='#382b2150'
  for(let k=0;k<3200;k++)c.fillRect(r(0,800),r(0,350),r(.3,2),r(.3,1.6))
}

// Hand-cut marks for the wooden pieces, independent of installed fonts.
const cuts={
  士:'M8 41L92 37M50 8L50 87M16 89L83 85',
  仕:'M34 6Q23 34 5 50M22 29L21 92M31 43L94 39M63 10L62 85M37 88L87 84',
  车:'M8 24L90 20M44 6L17 54L84 50M54 33L53 94M6 73L94 68',
  马:'M19 14L78 10L71 52M25 28L22 55L88 50L81 88L75 94L59 87M8 75L66 69',
  炮:'M10 27L7 50M24 8Q28 64 4 90M38 25L26 40M21 56L37 76M57 7L38 36M51 22L91 19L86 65L77 61M46 39L72 37L70 55L47 58M47 40L45 81Q45 90 56 90L84 89L93 79',
  帅:'M10 26L9 61M31 9Q35 73 13 91M47 30L46 75M47 31L89 28L87 74L78 71M68 6L67 93',
  将:'M11 24L24 39M8 70L28 54M30 8L29 92M61 6L40 29M52 17L83 14Q77 33 43 44M55 28L63 35M36 57L94 53M78 42L77 89L63 85M47 66L57 78',
  相:'M6 31L43 28M27 9L25 91M25 31L5 67M28 42L42 58M50 16L49 90M50 17L87 13L86 88M50 39L85 36M50 61L85 58M50 86L85 83',
  象:'M39 5L11 31M32 15L68 11L55 28M18 30L17 50M19 30L84 26L83 46L18 49M50 29L49 47M43 49Q37 57 9 65M43 51Q69 62 56 91L43 87M50 60Q37 71 10 78M54 71Q36 84 12 92M82 51L63 66M60 61Q73 80 93 84',
  兵:'M75 8L26 17L24 62M25 38L83 34M64 36L64 63M7 65L94 61M36 74L12 92M61 73L86 90',
  卒:'M42 5L54 16M10 24L90 20M32 31L14 57M26 43L40 53M70 30L53 56M65 42L85 53M6 69L94 65M51 55L50 94',
  楚:'M9 21L43 18M28 6L28 44M26 22L8 42M30 25L43 35M54 20L90 17M71 6L70 43M68 22L51 40M74 20L93 38M16 52L86 48L78 58M53 50L53 86M54 68L79 65M30 62L13 93M26 73Q50 91 92 90',
  河:'M12 10L24 21M6 36L21 44M8 85L25 60M33 17L93 13M81 14L80 89L66 85M38 37L37 70M39 38L62 35L61 65L38 67',
  汉:'M12 10L24 21M6 36L21 44M8 85L25 60M33 19L84 15Q77 63 32 91M40 28Q52 69 94 87',
  界:'M18 10L18 46M18 12L82 9L81 44L18 46M18 29L82 26M50 11L50 45M47 45Q35 63 5 71M53 46Q67 62 94 67M36 65Q35 85 21 93M65 63L65 94',
  重:'M77 7L24 14M8 28L92 24M20 38L19 69M20 39L82 36L81 65L19 69M19 54L81 51M50 11L50 88M18 79L84 76M5 92L96 88',
  庆:'M43 5L56 15M19 23L92 18M20 21Q23 73 5 93M28 49L92 44M59 26Q58 77 24 94M59 48Q69 79 95 89',
  晚:'M9 21L8 81M10 22L33 19L32 75L9 78M10 50L32 47M55 6L36 34M49 18L78 15L65 34M43 35L42 59M43 35L88 32L87 55L42 58M65 35Q65 75 32 94M68 58L68 83Q68 92 77 90L89 88L94 78',
  报:'M6 30L36 26M23 7L22 89L11 84M6 60L37 46M46 12L45 92M47 15L85 12L80 33L67 31M48 45L87 42Q83 71 53 91M54 48Q72 79 94 89'
}

function carved(c,ch,x,y,size,color,weight=7){
  const path=new Path2D(cuts[ch])
  c.save()
  c.translate(x-size*.47,y-size*.46)
  c.scale(size*.01,size*.01)
  c.transform(1,-.042,-.049,1,0,0)
  c.lineCap='round';c.lineJoin='round'
  c.lineWidth=weight;c.strokeStyle=color;c.stroke(path)
  c.translate(1.77,.52);c.lineWidth=weight*.54;c.globalAlpha=.55;c.stroke(path)
  c.restore()
}

function press(c){
  const r=rng(3872),ink='#393832'
  c.fillStyle='#d8cfb6';c.fillRect(0,0,416,548)
  c.save();c.translate(17,120);c.scale(.309,.309);riverPrint(c,r,true);c.restore()
  for(let j=0;j<4;j++){
    c.save();c.translate(42+j*51,39+sin(2*j)*2);c.transform(1,-.047,-.099,1,0,0)
    carved(c,'重庆晚报'[j],0,0,49,'#863129',7.42)
    c.restore()
  }
  printType(c,'渝中 · 市井',312,30,17,ink)
  printType(c,'本埠新闻　第四版',312,52,11,ink)
  for(let y of [73,77,109,261,264,410,530])line(c,[[15,y],[401,y]],ink,y===73?3:1)
  printType(c,'两 江 风 光 入 画 来',206,91,23,ink)
  printType(c,'江上行舟远　灯火照山城',138,242,12,ink)
  printType(c,'街巷记事',337,130,21,ink)
  printType(c,'老街坊聚在茶馆中',138,286,20,ink)
  printType(c,'棋逢对手',335,299,23,ink)
  printType(c,'声 音',61,434,17,ink)
  // A type case seen from above resolves as broken strokes and little gaps.
  for(let col=0;col<4;col++){
    const x=17+col*97
    if(col)line(c,[[x-5,310],[x-5,526]],'#776b5a',.7)
    const runs=[[col===3?145:305,col===3?251:401],[col===0?453:422,526]]
    if(col===3)runs.push([322,402])
    for(const [top,end] of runs)for(let y=top;y<end;y+=8.4){
      const count=r()<.12?r(4,13):14
      for(let j=0;j<count;j++){
        const u=x+j*6.25
        c.fillStyle=r()<.46?'#625c4e':'#494538'
        c.fillRect(u,y+1,4.6,1.02);c.fillRect(u+1.1,y,1,5.1)
        c.fillRect(u+3.7,y+1.6,.87,3.4);c.fillRect(u+r(0,1),y+3.4,r(2,5),.8)
      }
    }
  }
  for(let i=0;i<3400;i++){
    c.fillStyle=i%3?'#a584571b':'#f6e9c83c'
    c.fillRect(r(0,416),r(0,548),r(.2,3),r(.1,2))
  }
  line(c,[[0,269],[415,271]],'#a1937960',2)
}

// Reserve the same handwritten labels once, even when arriving after closing.
// The moving geometry samples their final atlas rectangles directly.
function playingCards(f){
  print(f,'重庆晚报',.261,.342,416,548,press)
  print(f,'楚河汉界',.334,.039,348,42,ctx=>{
    ctx.fillStyle='#b98751';ctx.fillRect(0,0,348,42)
    for(let j=0;j<4;j++)carved(ctx,'楚河汉界'[j],[40,105,241,306][j],21,33,'#663315',6.1)
  })
  for(const k of [0,1])for(const letter of k?'车马象士将炮卒':'车马相仕帅炮兵'){
    print(f,letter,.023,.023,50,50,ctx=>{
      ctx.fillStyle='#d9a970';ctx.fillRect(0,0,50,50)
      carved(ctx,letter,25,25,48,k?'#241915':'#a12516',7.28)
    },0xd9a970,k?'黑':'红')
  }
}

function teaInk(signs,key){
  const id='tea:'+key
  let rect=signs?.cards?.get(id)
  if(!rect){
    const a=signs?.labels?.find(a=>a.key===id)
    rect=a?[(a.x+.5)/signs.width,(a.y+.5)/signs.height,(a.widthPx-1)/signs.width,(a.heightPx-1)/signs.height]:[0,0,0,0]
  }
  return (u=0,v=0,w=1,h=1)=>[rect[0]+rect[2]*u,rect[1]+rect[3]*v,rect[2]*w,rect[3]*h]
}

function paper(f,x,y,z,a,read,signs){
  const q=f.child(x,y,z,a),w=.261,h=read?.342:.171
  q.box(0,.003,0,w,.006,h,M.cloth,0xb7aa8e)
  for(let i=0;i<3;i++){
    const g=q.child(.002*i,.006+.0015*i,0,.009*i)
    g.floor(0,0,0,w,h,M.plain,i%2?0xd8cba9:0xc7b998)
  }
  if(read)q.w.detail(3,()=>glasses(q))
  const uv=teaInk(signs,'重庆晚报')
  const pt=(u,v)=>[(u-.5)*w,.01+.002*sin(9*u)**2+.004*Math.exp(-130*(v-.49)**2)+.017*Math.max(0,1-6*(u+v))**2,(v-.5)*h]
  for(let u=0;u<6;u++)for(let v=0;v<8;v++){
    const l=u/6,r=l+1/6,b=v/8,t=b+.125
    q.face(pt(l,b),pt(r,b),pt(r,t),pt(l,t),M.sticker,0xffffff,1,uv(l,read?b:.5+.5*b,1/6,read?.125:.0625))
  }
}

function gaiwan(f,x,y,z,cup,lid,steam,signs,colour){
  if(!cup)return
  x+=cup.drift[0];z+=cup.drift[1]
  const q=f.child(x,y,z,cup.yaw)
  const white=[0xe4e1cf,0xd8d6c7,0xe9e0cd,0xe7e5d6,0xdad8c5,0xe3dfcd][cup.glaze]
  contact(f,x,y,z,.071,.071,colour)
  const pattern='glaze'+(cup.glaze%2)
  turned(q,0,0,0,[[0,.031,.7],[.006,.034],[.011,.062],[.019,.082],[.022,.083]],white,M.plain,16)
  painted(q,signs,pattern,[[.022,.083],[.016,.06,.97],[.012,.031,.74]],16,white,cup.yaw*2.2)
  cylinder(q,0,.0197,0,.0828,.0026,blue,M.plain,16,.083,false)
  cylinder(q,0,.01,0,.032,.007,white,M.plain,16,.029,false)
  turned(q,0,0,0,[[.015,.026,.76],[.027,.039],[.049,.047],[.067,.056],[.08,.067],[.082,.066],[.068,.053],[.047,.044]],white,M.plain,16)
  cylinder(q,0,.077,0,.0647,.003,blue,M.plain,16,.067,false)
  cylinder(q,0,.029,0,.0404,.002,blue,M.plain,16,.041,false)
  if(cup.off){
    turned(q,0,0,0,[[.047,.044],[.029,.036],[.022,.026]],white,M.plain,16)
    infusion(q,cup,steam,signs)
    contact(f,x+lid[0],y,z+lid[1],.073,.073,colour)
  }
  const v=cup.off?f.child(x+lid[0],y-.076,z+lid[1],-cup.yaw):q
  cylinder(v,0,.076,0,.063,.003,white,M.plain,14,.064,false)
  painted(v,signs,pattern,[[.079,.064,.91],[.085,.054],[.092,.035],[.093,.012,.83]],14,white,cup.yaw*1.7)
  cylinder(v,0,.078,0,.064,.0026,blue,M.plain,14,.062,false)
  cylinder(v,0,.092,0,.012,.014,enamel,M.plain,10,.021,false)
  cylinder(v,0,.106,0,.021,.002,blue,M.plain,10)
  cylinder(v,0,.108,0,.017,.0006,white,M.plain,10)
  q.w.detail(3,()=>{
    // Little cobalt brush marks follow the expanding side of the porcelain.
    for(let i=0;i<6;i++){
      const t=q.child(0,0,0,i*PI/3)
      t.face([-.006,.039,-.0447],[-.004,.039,-.0447],[.005,.064,-.0553],[.004,.064,-.0553],M.plain,blue)
      t.face([-.003,.046,-.047],[.004,.045,-.047],[.014,.055,-.051],[.005,.054,-.051],M.plain,0x2c5786)
      t.face([.001,.055,-.051],[-.006,.057,-.052],[-.013,.069,-.0575],[-.004,.065,-.056],M.plain,blue)
      t.face([.004,.062,-.054],[.01,.063,-.055],[.012,.071,-.059],[.005,.068,-.058],M.plain,0x56708b)
    }
  })
}

function flask(f,x,y,z,c,a=0,signs){
  const q=f.child(x,y,z,a)
  thermos(q,0,0,0,c)
  q.w.detail(2,()=>{
    cylinder(q,0,0,0,.068,.011,0x3d3426,M.metal,12,.076,false)
    cylinder(q,0,.357,0,.049,.008,0xae8448,M.metal,12,.05,false)
    // The old transfer print wraps around the flask instead of facing camera.
    for(let i=0;i<3;i++){
      const p=q.child(0,0,0,-.42+i*TAU/3)
      for(let j=0;j<3;j++){
        const t=p.child(0,.081+.034*j,0,(j-1)*.157)
        t.face([-.003,-.026,-.0797],[.001,-.026,-.0797],[.016,.021,-.079],[.013,.024,-.079],M.plain,0xa4b186)
        for(let s of [-1,1]){
          t.face([0,-.014,-.08],[s*.015,-.009,-.078],[s*.026,.011,-.074],[s*.011,.004,-.078],M.plain,s<0?0xabc184:0x69825b)
        }
        if(j===0)continue
        for(let k=0;k<5;k++){
          const a=k*TAU/5
          const pt=(u,b,d)=>[u*cos(a)+b*sin(a),.017+u*sin(a)-b*cos(a),d]
          t.face(pt(0,0,-.081),pt(.009,.005,-.08),pt(.015,0,-.0786),pt(.008,-.005,-.08),M.plain,i%2?0xebbbb0:0xe4c885)
        }
      }
    }
    if(signs)q.panel(0,.212,-.082,.049,.024,M.sticker,0xffffff,1,teaInk(signs,'山城牌')())
    else vacuumMark(q,hand)
    for(let s of [-1,1])q.bar([0,.255,s*.074],[0,.255,s*.084],.013,M.metal,steel,6,.011,1)
  })
}

function earCup(q){
  // Folded blue rim and a pressed strap handle. The little flat facets at
  // either end of the strap are welded to the mug.
  cylinder(q,0,0,0,.042,.092,enamel,M.plain,24,.045,false)
  cylinder(q,0,.091,0,.047,.006,blue,M.plain,24,.047,false)
  cylinder(q,0,.008,0,.039,.059,tint(enamel,.63),M.plain,24,.041,false)
  cylinder(q,0,.006,0,.039,.002,tint(enamel,.51),M.plain,24,.039)
  cylinder(q,0,.067,0,.041,.03,tint(enamel,.7),M.plain,24,.044,false)
  q.w.detail(2,()=>{
    enamelMark(q,hand)
    const arc=[[.042,.077],[.052,.08],[.062,.08],[.071,.077],[.076,.069],
      [.077,.055],[.076,.04],[.073,.032],[.066,.026],[.055,.023],[.041,.025]]
    let last
    for(let i=0;i<arc.length;i++){
      const [x,y]=arc[i],a=arc[Math.max(0,i-1)],b=arc[Math.min(arc.length-1,i+1)]
      const t=Math.atan2(b[1]-a[1],b[0]-a[0]),z=i===0||i===arc.length-1?.009:.0062
      const s=sin(t)*.0023,c=cos(t)*.0023
      const corners=[[x-s,y+c,-z],[x+s,y-c,-z],[x+s,y-c,z],[x-s,y+c,z]]
      if(last)for(let k=0;k<4;k++){
        const j=(k+1)%4
        q.face(last[k],last[j],corners[j],corners[k],M.plain,enamel,k===1?.69:k===3?1.04:.92)
      }
      last=corners
    }
    // A line of old tea above today's fill and a pair of small chips.
    cylinder(q,0,.074,0,.04152,.0016,0x906738,M.plain,24,.04168,false)
    const foot=q.child(0,0,0,-.312)
    for(let i=0;i<12;i++){
      const a=i*.243+.52,b=a+.174
      const pt=(a,d)=>[d*sin(a),.00043,-d*cos(a)]
      foot.face(pt(a,.043),pt(b,.043),pt(b,.0446),pt(a,.0455),M.wood,0x59301e)
    }
  })
}

function kettle(f,x,y,z,angle){
  const p=f.child(x,y,z,angle),c=0xc2c1af
  aluminium(p,[[0,.111,.43],[.028,.143,.63],[.109,.154],[.183,.141],[.212,.103,1.17],[.219,.082,.76]],c,24)
  cylinder(p,0,.219,0,.093,.016,0xd3c8a5,M.glass,16,.069)
  cylinder(p,0,.232,0,.026,.029,ink,M.plain,8,.034)
  p.bar([.109,.096,0],[.201,.133,0],.054,M.glass,c,10,.033)
  p.bar([.201,.133,0],[.27,.246,0],.033,M.glass,c,10,.023,1)
  p.bar([.269,.245,0],[.272,.248,0],.018,M.plain,ink,8,.018,1)
  p.wire([0,.175,-.137],[0,.175,.137],-.222,.012,steel,11)
  p.wire([0,.343,-.078],[0,.343,.078],-.047,.022,ink,7)
  p.w.detail(2,()=>{
    // Rolled lid, two handle pivots and riveted straps on the water kettle.
    cylinder(p,0,.217,0,.094,.005,0x796955,M.glass,24,.094,false)
    cylinder(p,0,.221,0,.095,.004,0xd6cdb8,M.glass,24,.093,false)
    for(let s of [-1,1]){
      p.bar([0,.167,s*.132],[0,.167,s*.156],.024,M.metal,0x77644b,10,.023,1)
      p.bar([0,.167,s*.155],[0,.167,s*.162],.01,M.glass,0xbaa881,8,.007,1)
      for(let i of [-1,1])p.bar([.014*i,.158,s*.14],[.014*i,.158,s*.158],.004,M.glass,0xe4d4b6,6,.003,1)
    }
    p.bar([.264,.236,0],[.271,.248,0],.025,M.glass,0xa3987c,10,.026,1)
    p.bar([.27,.247,0],[.272,.25,0],.019,M.plain,0x3c3123,10,.019,1)
    // A cold rolled seam at the bottom darkens where it sits over the ring.
    cylinder(p,0,.019,0,.136,.005,0x716454,M.glass,24,.14,false)
    cylinder(p,0,.023,0,.14,.005,0xb69e82,M.glass,24,.144,false)
    cylinder(p,0,.028,0,.144,.003,0x867866,M.glass,24,.144,false)
  })
  return p
}

function bambooChair(f,x,z,a){
  f.barrier(x,z,.449,.454)
  // The back row is tucked partly below the table apron, inside the
  // existing collision footprint. Leave room to walk past the rear bench.
  const inset=cos(a)<0?(x<0?.125:.105):0
  const q=f.child(x,0,z-inset,a),r=rng(Math.round(x*1138+143*z)),gold=tint(0xb18248,r(.85,1.14)),shade=0x7d512c
  q.box(0,.415,0,.391,.033,.385,M.plank,shade)
  const cane=(a,b,w,c,joints=[],tip=w)=>{
    q.bar(a,b,w,M.wood,c,6,tip,1)
    q.w.detail(3,()=>{
      const pos=t=>a.map((v,i)=>v+(b[i]-v)*t)
      for(let t of joints){
        const size=w+t*(tip-w)+.0022
        q.bar(pos(t-.014),pos(t+.008),size,M.wood,tint(c,.71),6,size+.0008)
        q.bar(pos(t+.008),pos(t+.013),size+.0008,M.wood,tint(c,1.27),6,size)
      }
    })
  }
  for(let t of [-1,1]){
    const u=t*.189
    cane([u,.009,.207],[u,.585,.187],.023,gold,[.042,.36,.678,.94],.019)
    cane([u,.009,-.212],[u,.434,-.182],.024,gold,[.086,.558,.933],.02)
    cane([u,.426,-.182],[u,.876,-.255],.02,gold,[.076,.439,.902],.018)
    cane([u,.582,-.216],[u,.582,.224],.019,gold,[.13,.732],.021)
    q.bar([u,.583,.211],[u,.561,.228],.02,M.wood,shade,6,.013,1)
    for(let h of [.169,.414]){
      q.bar([u,h,-.191],[u,h,.191],.016,M.wood,gold,6)
      q.bar([-.189,h,u],[.189,h,u],.016,M.wood,shade,6)
    }
  }
  for(let h of [.631,.847])cane([-.209,h,-.219-(h-.631)*.17],[.209,h,-.219-(h-.631)*.17],.023,gold,[.085,.808],.022)
  q.w.detail(2,()=>{
    for(let j=-4;j<=4;j++){
      const u=j*.041
      q.bar([u,.635,-.219],[u,.84,-.251],.011,M.wood,j%2?gold:shade,5)
      const c=tint(gold,r(.78,1.24))
      q.box(u,.437,.004,.039,.018,.385,M.wood,c,1,4)
      q.floor(u+.001,.4464,0,.004,.356,M.wood,tint(c,1.14))
    }
    for(let i of [-1,1]){
      for(const [h,v] of [[.414,-.183],[.414,.187],[.56,-.212],[.556,.187],[.813,-.245]]){
        cylinder(q,.189*i,h-.015,v,.024,.031,0x73502c,M.wood,6,.024,false)
        for(let k=0;k<3;k++)cylinder(q,.189*i,h-.013+k*.01,v,.0246,.005,0xc09a66,M.wood,6,.0246,false)
      }
    }
  })
}

function chess(f,x,y,z,plan,signs){
  const q=f.child(x,y,z,plan.boardTurn),r=rng(plan.seed+plan.start)
  contact(f,x,y,z,.226,.25,0x825332,plan.boardTurn)
  q.box(0,.009,0,.424,.018,.473,M.wood,0x99663b)
  // Two hinged halves of a wooden board. Keep cutouts in the ink mesh so that
  // the board has continuous grain. Red faces the street-side player.
  for(let s of [-1,1]){
    q.floor(0,.0185,s*.1183,.419,.234,M.wood,s<0?0xd2a163:0xe0b16f)
    q.floor(0,.0189,s*.216,.385,.002,M.plain,0x713519)
    q.floor(s*.192,.0189,0,.002,.432,M.plain,0x713519)
    q.box(s*.209,.012,0,.008,.013,.045,M.metal,0x80603e)
  }
  const c=0x5a311b
  for(let i=0;i<10;i++)q.floor(0,.019,.045*(i-4.5),.36,.0025,M.plain,c)
  for(let i=-4;i<=4;i++){
    for(let j of [-1,1])q.floor(i*.045,.019,j*.1125,.0025,.18,M.plain,c)
  }
  for(let j of [-1,1]){
    q.floor(j*.18,.019,0,.0025,.045,M.plain,c)
    for(let i of [-1,1])q.bar([.045*i,.019,.1125*j],[-.045*i,.019,.2025*j],.001,M.plain,c,3)
  }
  q.floor(0,.0193,0,.352,.041,M.sticker,0xffffff,.981,teaInk(signs,'楚河汉界')())
  for(const piece of game(plan.ply)){
    const {x:a,z:b,k,text,pile}=piece
    const p=a===null?
      f.child(x+(k?.305:-.314)+r(-.014,.014),y,z+(k?-.119:-.027)+pile*.048+r(-.002,.002),r(-PI,PI)):
      q.child(.045*a*plan.mirror+r(-.0019,.0019),.019,.045*(b-4.5)+r(-.002,.002),k*PI+r(-.19,.19))
    cylinder(p,0,0,0,.0176,.011,0xb5824b,M.wood,10,.0188,false)
    cylinder(p,0,.011,0,.0188,.002,0xe9b46a,M.plain,10,.0167)
    p.floor(0,.0133,0,.023,.023,M.sticker,0xffffff,1,teaInk(signs,text+(k?'黑':'红'))())
  }
  q.w.detail(3,()=>{
    for(const [a,b] of [[-3,2],[3,2],[-3,7],[3,7],[-2,3],[0,3],[2,3],[-2,6],[0,6],[2,6]]){
      for(const i of [-1,1])for(const j of [-1,1]){
        q.floor(a*.045+i*.0065,.0193,(b-4.5)*.045+j*.004,.006,.0012,M.plain,c)
        q.floor(a*.045+i*.004,.0193,(b-4.5)*.045+j*.0065,.0012,.006,M.plain,c)
      }
    }
  })
}

function tableWear(f,x,y,z,seed){
  const p=f.child(x,y,z),r=rng(seed)
  for(let i=0;i<5;i++){
    const u=r(-.338,.36),v=r(-.324,.37),rad=r(.03,.056)
    cupRing(p,u,.0007,v,rad,i%3?0x512c19:0xb39069)
  }
  for(let i=0;i<41;i++){
    const u=r(-.436,.431),v=r(-.429,.414),w=r(.004,.045),s=r(-.006,.006)
    p.face([u,.00079,v],[u+.0012,.00079,v],[u+s+.0006,.00079,v+w],[u+s,.00079,v+w],
      M.wood,i%3?0xb3895c:0x452813)
  }
  for(let s of [-1,1]){
    p.floor(s*.434,.0007,0,.002,.835,M.wood,0x42230e)
    p.floor(0,.0007,s*.417,.868,.002,M.wood,0x42230e)
    for(let t of [-1,1])p.floor(s*.396,.0008,t*.384,.018,.018,M.wood,0x673414)
  }
}

function seeds(f,x,y,z,key,eaten,signs){
  const r=rng(key),p=f.child(x,y,z),left=x<0
  contact(f,x,y,z,.077)
  turned(p,0,0,0,[[0,.044],[.005,.052],[.018,.075],[.024,.079]],enamel,M.plain,16)
  cylinder(p,0,.021,0,.0776,.0033,blue,M.plain,16,.0791,false)
  painted(p,signs,'glaze'+(left?1:0),[[.024,.079],[.01,.055,.91],[.009,0,.78]],16,enamel,.77)
  // Whole seeds sit on the dished surface. As the serving dwindles the
  // porcelain shows through, and split pale husks accumulate on the wood.
  const count=Math.max(6,62-eaten*6)
  for(let i=0;i<count;i++){
    const t=i*2.39996+r(-.27,.27),d=.043*Math.sqrt((i+r())/count)
    const s=p.child(cos(t)*d,.009+d*.018,sin(t)*d,r(-PI,PI))
    const l=r(.0074,.0105),w=r(.0028,.0043),h=r(.0037,.0054)
    sunflower(s,signs,l,w,h,r(.74,1.18))
  }
  const shell=rng(key+151),total=Math.min(14,eaten*2)
  for(let i=0;i<total;i++){
    // Distinct cones keep the sweepings on the right side of each plate
    // and away from the chessboard, cup handles and paper folds.
    const t=left?shell(.22,2.098):shell(1.41,3.83)
    const d=left?shell(.094,.114):shell(.092,.131)
    const q=p.child(cos(t)*d,0,sin(t)*d,shell(-PI,PI))
    const w=shell(.0024,.0037),l=shell(.005,.0107),h=shell(.0023,.0041)
    const a=[0,h*.34,-l],b=[-w,h,.001],tip=[w*.28,h*.43,l*.84]
    const ivory=i%3?0xdccaa2:0xb69c7c
    q.face(a,b,tip,[0,0,.001],M.plain,ivory,[.84,1.18,.94,.8])
    q.face(a,[0,0,.001],tip,[w,h*.57,.002],M.plain,ivory,.95)
    q.face(a,[-w-.0003,h*.96,.001],tip,[-w,0,.001],M.plain,0x574a3b,.83)
    if(i%3===2)q.face([w,.00013,l*.62],[w*1.7,.00029,l*.7],
      [w*2,.0008,l],[w*1.62,.00031,l*1.15],M.plain,0xbf9e64)
  }
}

// Chalk handwriting transcribed as independent pen strokes. Keep the grain of
// the erased board under the next day's prices, especially at the bottom.
const hand={
 花:'M6 22L92 19M30 9L33 33M67 6L64 30M38 36Q26 55 6 67M26 52L24 92M51 35L50 78Q49 91 68 88L84 87Q93 86 93 71M84 40Q70 59 39 73',
 茶:'M4 19L96 14M29 7L31 31M70 4L66 29M52 25Q31 47 6 55M51 28Q75 48 95 49M25 63L79 59M50 48L49 89Q49 95 39 88M34 71L12 88M66 71Q82 78 87 86',
 沱:'M13 9L25 19M6 32L20 40M25 56L13 90M56 6L62 15M37 21L34 36M37 22L91 18L88 34M48 37L45 80Q44 89 55 88L81 86Q90 85 91 71M83 40Q67 55 45 58',
 绿:'M25 6L7 36L26 34M34 19L8 63L34 55M5 87L32 77M43 11L80 9L77 43M39 29L81 25M32 45L96 42M62 44L61 89Q61 94 50 86M38 56L48 65M32 83L61 63M88 51L73 63M63 53Q74 73 95 82',
 盖:'M24 7L35 19M73 5L60 19M11 24L90 21M50 23L49 56M20 39L82 36M7 55L95 52M20 64L21 88M20 65L80 62L78 88M40 65L39 88M60 64L59 86M5 90L95 87',
 碗:'M6 17L37 14M22 17Q18 41 4 57M13 41L12 79M13 43L32 41L30 74L13 75M60 6L66 14M43 20L40 34M43 21L94 19L91 32M52 37L35 64M48 46L61 43Q57 76 34 92M41 60L51 67M70 40L90 38L87 66L78 62M70 40L68 80Q67 91 79 88L90 86L95 76',
 元:'M21 17L80 11M7 43L93 38M38 42Q36 76 8 92M61 41L59 80Q59 91 70 87L87 85L92 70',
 2:'M15 33Q42 -9 71 19Q88 42 11 85Q54 78 87 82',
 3:'M14 22Q40 10 77 12L33 45Q94 28 74 68Q54 101 16 82',
 5:'M83 10L29 14L18 47Q79 21 75 58Q70 92 13 88'
}

function rates(c){
  const r=rng(313)
  c.fillStyle='#2b423c';c.fillRect(0,0,376,428)
  for(let i=0;i<480;i++){
    const x=r(0,376),y=r(0,428)
    line(c,[[x,y],[x+r(-140,120),y+r(-12,13)]],i%3?'#e6e7ce07':'#100e150b',r(.5,10))
  }
  c.lineJoin='round';c.lineCap='round'
  const write=(str,x,y,s,color)=>{
    for(const ch of str){
      c.save();c.translate(x+r(-2,2),y+r(-3,3))
      c.rotate(r(-.067,.059));c.scale(s*.0098,s*.0104);c.transform(1,0,-.083,1,0,0)
      const path=new Path2D(hand[ch])
      c.strokeStyle=color;c.lineWidth=r(4.5,6.8);c.stroke(path)
      c.globalAlpha=.37;c.translate(1,1.4);c.lineWidth=r(4.5,7.3);c.stroke(path)
      c.restore();x+=s*1.16
    }
  }
  write('盖碗茶',79,14,64,'#e3bb75')
  line(c,[[21,96],[176,94],[355,92]],'#cdc5ae',2)
  for(let j=0;j<3;j++){
    const y=119+j*103
    write(['沱茶','花茶','绿茶'][j],31,y,64,'#e5ddc5')
    write(['2','3','5'][j],229,y-3,67,'#e7ba91')
    write('元',302,y+17,48,'#ced4c5')
    for(let i=0;i<4;i++)line(c,[[185+i*8,y+51],[188+i*8,y+50]],'#aaa997',2)
  }
  for(let i=0;i<16500;i++){
    c.fillStyle=i%4?'#27393471':'#ebe9d027'
    c.fillRect(r(1,374),r(1,426),r(.35,2.7),r(.45,2))
  }
}

function hanging(q,w,h,uv,trim=0x603924){
  const l=w/2,k=h/2
  q.box(0,0,-.019,w+.066,h+.063,.038,M.wood,0x38271e)
  q.panel(0,0,-.04,w,h,M.sticker,0xffffff,1,uv())
  for(let t of [-1,1]){
    q.box(t*(l+.016),0,-.048,.034,h+.07,.038,M.wood,trim,1,1)
    q.box(0,t*(k+.016),-.048,w,.034,.038,M.wood,trim,1,1)
    q.panel(0,t*(k-.002),-.043,w,.006,M.wood,0x96836a)
    q.panel(t*(l-.002),0,-.043,.006,h,M.wood,0x96836a)
    q.bar([t*w*.37,k+.032,-.013],[0,k+.154,-.018],.0034,M.plain,0x685039,4)
    for(let s of [-1,1])q.bar([t*(l+.015),s*(k+.013),-.06],[t*(l+.015),s*(k+.013),-.069],.004,M.metal,steel,5,.005,1)
  }
  q.bar([0,k+.158,0],[0,k+.153,-.028],.004,M.metal,steel,5,.007,1)
}

// Small patches break up the dark rail where chair backs strike the wall.
// Only the chipped mortar is exposed here, not full-depth red brick.
function wornBand(p,r,x,y,w,h){
  const n=5+Math.floor(r(0,6))
  let top=y,bottom=y
  for(let j=0;j<n;j++){
    const u=x+w*j/n,v=u+w/n
    const a=y+h*r(.21,.76),b=y-h*r(.07,.68)
    const t=j===n-1?y+.001:a,d=j===n-1?y-.001:b
    const z=-.006
    p.face([u,bottom,z],[v,d,z],[v,t,z],[u,top+.0004,z],
      M.concrete,j%3?0xa59575:0x918568,r(.73,.98))
    p.face([u,top,z],[v,t,z],[v,t+.002,z],[u,top+.002,z],M.plain,0x514d38)
    if(j%3===1)p.face([u,bottom-.009,z],[v,d-.004,z],[v,d-.002,z],[u,bottom-.006,z],M.render,0x8a866a)
    top=t;bottom=d
  }
}

function housePlant(f,x,y,z){
  // Chlorophytum sends long, tapering blades well past the rim. Rotate each
  // blade round the crown independently, giving the leaf edges some torsion.
  const q=f.child(x,y,z),r=rng(3614)
  turned(q,0,0,0,[[0,.103,.63],[.025,.108],[.145,.139],[.149,.151],[.171,.152],[.175,.14]],0xa95834,M.render,14)
  cylinder(q,0,.158,0,.141,.004,0x352315,M.concrete,14)
  cylinder(q,0,.142,0,.146,.007,0xd38a56,M.render,14,.151,false)
  for(let i=0;i<18;i++){
    const t=i*2.39996,p=q.child(0,.161,0,t)
    const h=r(.207,.432),w=r(.014,.029),span=.142+r(.104,.211)
    const drop=i<5?r(.152,.299):Math.min(.119+h,r(.346,.622))
    const side=r(-.119,.119),slope=r(-.63,.61)
    const blade=(t,u)=>[
      side*t*t+w*u*(1-t**3),
      h*(1.88*t-.87*t*t)-drop*t**3.7+w*u*slope*(1-t),
      span*t**1.48+w*t*u*(1.03-t)*.47
    ]
    const col=[0x496c31,0x668138,0x53743f,0x36562b,0x8a913e][i%5]
    for(let j=0;j<7;j++){
      const a=j/7,b=(j+1)/7
      for(let s of [-1,1])p.face(blade(a,s),blade(a,.16*s),blade(b,.16*s),blade(b,s),M.plain,col,[.74,.99,1.06,.87])
      p.face(blade(a,-.16),blade(a,.16),blade(b,.16),blade(b,-.16),M.plain,i%2?0xb7b764:0x8c9844)
    }
  }
}

function wicker(c,w,h){
  const r=rng(38211)
  c.fillStyle='#442c1a';c.fillRect(0,0,w,h)
  for(let i=-1;i<=32;i++)for(let j=-1;j<=26;j++){
    const x=i*12,y=j*9
    c.fillStyle=i%3?'#916336':'#785127'
    c.fillRect(x+2,y,7.5,9)
    if((i+j)%2===0){
      c.fillStyle=r()<.4?'#bb8347':'#a37240'
      c.fillRect(x-5,y+.6,22,7.9)
      c.fillStyle='#d09e5f';c.fillRect(x-1,y+1,11,1)
      c.fillStyle='#624024';c.fillRect(x+11,y+.7,5,7.3)
    }
  }
}

function willowBasket(bench){
  const p=bench.child(.347,.009,-.038,.38),uv=print(p,'竹篮',1.5,.28,384,234,wicker,0x865734)
  const pt=(i,r,h)=>[r*cos(i*TAU/16),h,r*sin(i*TAU/16)]
  for(let i=0;i<16;i++){
    p.face(pt(i,.174,0),pt(i+1,.174,0),pt(i+1,.247,.269),pt(i,.247,.269),M.sticker,0xffffff,[.54,.56,.92,.92],uv(i/8%1,0,.125,1))
    p.bar(pt(i,.247,.269),pt(i+1,.247,.269),.011,M.wood,0xa17844,6)
    p.bar(pt(i,.174,.012),pt(i+1,.174,.012),.008,M.wood,0x694125,5)
  }
  for(let t of [-1,1]){
    let a=[-.071,.269,t*.236]
    for(let i=1;i<=7;i++){
      const b=[-.071+i*.142/7,.269+.09*sin(i*PI/7),t*.236]
      p.bar(a,b,.011,M.wood,0xae7d3d,5);a=b
    }
  }
  cylinder(p,0,.164,0,.213,.006,0x302019,M.wood,12)
  for(let i=0;i<3;i++){
    const c=i?0x958268:0xa79773
    const j=p.child((i-1)*.111,.17,0,i*.19-.08)
    j.box(0,.046,.011,.108,.092,.277,M.cloth,c)
    j.box(0,.092,.011,.107,.004,.279,M.cloth,0x6e5536)
    j.box(0,.01,.011,.11,.027,.281,M.cloth,0x675946)
  }
  drape(p,-.04,.272,-.244,.165,.166,0x777d6a,6)
  p.box(-.04,.268,-.138,.165,.01,.228,M.cloth,0x777d6a)
}

function washBowl(f,x,y,z){
  const p=f.child(x,y,z,-.383)
  basin(p,0,0,0,.159,0xaa5538)
  cylinder(p,0,.078,0,.16,.007,0xd8bb86,M.plain,16,.161,false)
  cylinder(p,0,.045,0,.128,.002,0x907055,M.glass,14)
  for(let s of [-1,1]){
    const u=s*.051,v=s*.011
    cylinder(p,u,.013,v,.044,.076,enamel,M.plain,10,.029,false)
    cylinder(p,u,.081,v,.029,.009,blue,M.plain,10,.028)
    cylinder(p,u,.089,v,.022,.002,0xc6c2a6,M.plain,10)
  }
  p.box(0,.079,-.123,.123,.018,.085,M.cloth,0x7c8572)
  drape(p,0,.086,-.163,.123,.071,0x7c8572,7)
}

function oldLime(p,width,seed){
  const r=rng(seed)
  // Scalloped edge of the older coat, interrupted by a coat of green
  // distemper along the dado. Small chips retain their own brick substrate.
  const n=Math.ceil(width/.113)
  const point=(i,y,d)=>[(i/n-.5)*width,y,-d]
  let h=1.254
  for(let i=0;i<n;i++){
    const h2=1.262+.013*sin(i*.34)+r(-.004,.004)
    p.face(point(i,1.05,.005),point(i+1,1.05,.005),point(i+1,h2,.005),point(i,h,.005),
      M.render,0x6e8474,[.57,.58,.95,.96],[i*.043,.166,.043,.09])
    p.face(point(i,h,.005),point(i+1,h2,.005),point(i+1,h2+.015,.005),point(i,h+.015,.005),M.render,0x476258)
    h=h2
    if(r()<.12&&i>0&&i<n-3){
      const x=width*(i/n-.5),y=r(1.08,1.208)
      wornBand(p,r,x,y,r(.054,.173),r(.013,.035))
      wornBand(p,r,x+r(-.035,.052),y+r(.022,.041),r(.018,.067),r(.006,.023))
    }
  }
  for(let i=0;i<7;i++){
    const x=r(-width*.44,width*.44),y=i===0?2.79:i<4?r(2.25,2.69):r(1.32,2.23)
    const radius=i%3===1?.12:.048
    for(let j=0;j<3;j++){
      const u=x+r(-radius*.71,radius*.39),v=y+r(-radius*.41,radius*.26)
      const w=r(.031,.111),h=r(.008,.028),z=-.003-.00035*j
      let top=v+.001,bottom=v
      for(let k=0;k<6;k++){
        const l=u+k*w/6,t=l+w/6
        const a=v+h*r(.03,.79),b=v-h*r(.12,.61)
        p.face([l,bottom,z],[t,b,z],[t,a,z],[l,top,z],M.concrete,
          j%3?0xaf9e79:0x9a8d70,r(.78,.94))
        if(k%3===1)p.face([l,top,z],[t,a,z],[t,a+.004,z],[l,top+.002,z],M.render,0x817259)
        top=a;bottom=b
      }
    }
    if(i%2===0){
      let a=x,b=y
      for(let j=0;j<9;j++){
        const c=a+r(-.053,.049),d=b-r(.016,.061),q=.003-j*.00026
        if(d<1.274)break
        p.face([a,b,-.005],[a+q,b,-.005],[c+q,d,-.005],[c,d,-.005],M.plain,0x65503d)
        a=c;b=d
      }
    }
  }
}

function teaWalls(f,a,d,tx){
  const right=f.child(a,0,d/2,PI/2),back=f.child(0,0,d)
  f.w.detail(2,()=>{
    oldLime(back,2*a,2971)
    oldLime(right,d,73209)
    oldLime(f.child(-a,0,d/2,-PI/2),d,98008)
  })
  const view=back.child(-a+.873,1.872,0)
  const panorama=print(f,'山城江景',1.311,.623,800,350,c=>riverPrint(c,rng(1878)))
  hanging(view,1.311,.623,panorama,0x704530)
  const board=right.child(-.055,1.801,0)
  hanging(board,.729,.794,print(f,'盖碗茶',.729,.794,376,428,rates,0x2b423c),0x71543b)
  board.box(0,-.444,-.066,.793,.021,.105,M.wood,0x735331)
  for(let i=0;i<4;i++){
    const g=board.child(.19-i*.157,-.426,-.092,cos(i*4)*.17)
    g.bar([-.029,0,0],[.013+.018*cos(i),0,0],.007,M.plain,i===1?0xe0a57d:0xd8cfae,6,.006,true)
  }
  // Tea cards on joined string, thumbtacks and a patched section of wiring.
  const rail=back.child(tx,2.293,-.049)
  rail.box(0,0,0,1.61,.027,.038,M.wood,0x694228)
  for(const t of [-1,1])rail.box(t*.748,0,.035,.045,.032,.036,M.wood,0x59391c)
  for(let i=0;i<5;i++){
    const x=(i-2)*.289,h=.237+.011*cos(i*5)
    rail.box(x,-h*.43,-.029,.18,h,.023,M.wood,0x674029)
    railTag(rail,hand,i,x,h)
    rail.bar([x,0,-.034],[x,0,-.051],.005,M.metal,steel,6,.008,1)
  }
  const peg=right.child(-1.145,2.03,-.024)
  peg.box(0,0,0,.684,.072,.049,M.wood,0x583a28)
  for(let j=-1;j<2;j++)peg.bar([j*.238,0,-.013],[j*.238,.021,-.108],.011,M.metal,0x6e5845,6,.014,1)
  for(let k=0;k<2;k++){
    const x=(k-1)*.238,col=k?0x708486:0xb6ab8c
    peg.wire([x-.038,-.035,-.052],[x+.038,-.035,-.056],-.064,.005,col,6)
    drape(peg,x,-.031,-.055,.183,.501+.112*k,col)
  }
}

function blind(f,x,width){
  const q=f.child(x,2.285,.083)
  const n=16
  for(let j=0;j<n;j++){
    const h=j*.026
    q.box(0,-h,.004*cos(j*2.7),width,.022,.016,M.wood,j%3===0?0xba874e:0x90663b,1,8)
  }
  q.bar([-width/2,-.41,0],[width/2,-.41,.01],.063,M.wood,0xad7946,10,.063,true)
  for(let j of [-1,1]){
    const u=j*width*.315
    for(let v of [-1,1])q.bar([u,.055,.014*v],[u,-.423,.056*v],.006,M.plain,0x4c351f,4)
  }
  q.wire([-width*.407,0,-.034],[-width*.441,0,-.034],.698,.004,0x987452,11)
}

// Rice paper is painted only once in the shared sign atlas. Dry-brush
// leaves and blossom marks make each plate different even without CJK fonts.
function folio(c,w,h,kind){
  const r=rng(72254+91*kind)
  const g=c.createLinearGradient(0,0,w,h)
  g.addColorStop(0,'#b19c71');g.addColorStop(.28,'#d7c698')
  g.addColorStop(.72,'#d3bd8d');g.addColorStop(1,'#bba87b')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.save();c.scale(w/240,h/390)
  c.lineCap='round';c.lineJoin='round'
  if(kind===0){
    // Tea scroll. Uneven pressure, split tufts at the tips and a cinnabar seal.
    c.translate(5,72);c.scale(2.28,2.13);c.transform(1,-.056,-.036,1,0,0)
    const strokes=[
      'M13 21Q47 17 88 11L95 15Q95 17 91 17Q47 19 17 27Z',
      'M23 8L33 10L34 31L31 33Q29 31 27 21Z',
      'M64 4Q76 3 71 10L60 29Q59 21 64 4',
      'M48 24Q59 25 51 32Q29 56 3 60Q30 46 48 24',
      'M50 29Q66 41 97 48L83 54Q68 53 50 32Z',
      'M23 62Q47 57 72 56L77 61Q62 61 28 67Z',
      'M44 47Q56 45 53 51L52 88Q50 102 38 84L44 85L47 56Z',
      'M30 69L39 72Q28 85 11 88Q26 77 30 69',
      'M63 68Q84 75 85 83Q86 91 79 86Q76 79 63 68'
    ]
    for(const d of strokes){
      const s=new Path2D(d)
      c.fillStyle='#31251cf1';c.fill(s)
      for(let j=0;j<6;j++){
        c.save();c.translate(r(-1.65,1.5),r(-1,1))
        c.strokeStyle='#3c302345';c.lineWidth=r(.1,.47);c.stroke(s);c.restore()
      }
    }
  }else{
    if(kind===1){
      for(let i=0;i<32;i++){
        const x=r(16,222),y=r(76,293),u=r(-7,21)
        c.beginPath();c.moveTo(108,329)
        c.bezierCurveTo(105+u,218,x,y-86,x+u,y+11)
        c.bezierCurveTo(x+17+u,y-86,85+u,220,108,329)
        c.fillStyle=i%3?'#364830a3':'#50593476';c.fill()
      }
      for(let j=0;j<3;j++){
        const x=[66,143,186][j],y=[102,54,115][j]
        line(c,[[104,321],[98+j*14,187],[x,y]],'#56614c',1.3)
        for(let i=0;i<5;i++){
          c.save();c.translate(x,y);c.rotate(i*TAU/5)
          c.beginPath();c.ellipse(0,9,3,14,0,0,TAU)
          c.fillStyle=i%2?'#e8d9b2':'#efe5cc';c.fill()
          c.strokeStyle='#596039';c.lineWidth=.65;c.stroke();c.restore()
        }
        c.fillStyle='#8d4a2a';c.fillRect(x-2,y-2,5,5)
      }
    }else{
      const bough=(x,y,len,a,n)=>{
        for(let i=0;i<n;i++){
          const u=x+len*sin(a),v=y-len*cos(a)
          line(c,[[x,y],[u,v]],i%3?'#3f3329':'#584839',.71+(n-i)*.94)
          if(i===2||i===4)bough(x,y,len*.635,a+r(-1.44,1.44),n-i-1)
          if(i>n/2){
            for(let j=0;j<4;j++){
              const sx=u+r(-17,18),sy=v+r(-11,17)
              line(c,[[u,v],[sx,sy]],'#5b4331',1.2)
              for(let k=0;k<5;k++){
                const t=k*TAU/5
                c.beginPath();c.arc(sx+4*cos(t),sy+4*sin(t),r(2.2,3.95),0,TAU)
                c.fillStyle=k%2?'#9a3126d8':'#b75335cd';c.fill()
              }
              c.fillStyle='#633526';c.fillRect(sx-1,sy-1,2,2)
            }
          }
          x=u;y=v;a+=r(-.66,.61)
        }
      }
      bough(199,391,38,-.407,10)
      bough(229,316,33,-.86,6)
    }
  }
  c.restore()
  c.fillStyle='#9c3825';c.fillRect(w*.804,h*.832,21,26)
  c.strokeStyle='#d8ae7b';c.lineWidth=1.45
  c.strokeRect(w*.804+3,h*.832+3,15,20)
  for(let j=0;j<3;j++)c.strokeRect(w*.804+5+4*j,h*.832+5,1,16)
  for(let i=0;i<8500;i++){
    c.fillStyle=i%3?'#d8cba42b':'#62483217'
    c.fillRect(r(0,w),r(0,h),r(.3,1.4),r(.35,2.6))
  }
}

function glasses(q){
  // A single pair folded on the lower page. The curved lenses are left open
  // to keep the underlying type visible in the opaque geometry renderer.
  const p=q.child(.008,.021,-.077,.183),rim=0x3a2c21
  for(const s of [-1,1]){
    const pt=a=>[s*.032+.026*cos(a),.003+.002*sin(a),.016*sin(a)]
    for(let j=0;j<14;j++){
      const a=j*TAU/14,b=(j+1)*TAU/14
      p.bar(pt(a),pt(b),j<7?.0018:.0012,M.glass,j<7?rim:0x947650,4)
    }
    p.bar([s*.058,.003,0],[s*.066,.005,.008],.0025,M.glass,rim,5)
    p.bar([s*.066,.005,.008],[s*.063,-.003,.009],.0021,M.metal,steel,5)
    p.bar([s*.063,-.003,.009],[-s*.034,-.0035,-.005],.00143,M.glass,rim,4)
    p.bar([-s*.034,-.0035,-.005],[-s*.051,-.0085,-.011],.0022,M.glass,rim,5)
  }
  p.bar([-.007,.003,.005],[.007,.003,.005],.0019,M.metal,0xae8950,5)
}

function kettleStand(q){
  // Burn-marked electric ring and the enamel power switch behind the pot.
  const socket=q.child(-.308,.301,.38)
  socket.box(0,0,0,.101,.12,.047,M.plain,0xab9f7b)
  socket.box(0,.014,-.031,.049,.052,.029,M.plain,0x574337)
  socket.panel(0,-.029,-.024,.026,.01,M.plain,0x7d2f1d)
  socket.bar([0,.054,.005],[0,.551,.005],.009,M.plain,0x6f6052,6)
  socket.box(0,.562,0,.042,.033,.045,M.plain,0xb6a888)
  socket.bar([0,.564,.005],[-.13,.61,.005],.007,M.plain,0x625343,5)
  socket.bar([-.13,.61,.005],[-.13,1.815,.005],.007,M.plain,0x625343,5)
  for(let i=0;i<4;i++)socket.box(-.13,.689+i*.299,.004,.027,.016,.039,M.plain,0x9d9076)
  q.wire([-.308,.302,.344],[-.255,.018,.231],.051,.006,0x44362d,7)
  q.wire([-.255,.018,.231],[-.13,.037,.12],.007,.006,0x44362d,6)
  for(let i=0;i<10;i++){
    const p=q.child(0,0,0,-1.37+i*.284)
    p.panel(0,.035,-.193,.025,.022,M.plain,0x211917)
    p.panel(0,.046,-.194,.02,.002,M.plain,0x504537)
  }
  q.bar([0,.041,-.181],[0,.041,-.205],.021,M.metal,0xa28553,10,.019,1)
  q.bar([0,.041,-.204],[0,.041,-.231],.015,M.plain,0x291c17,8,.02,1)
  q.panel(0,.048,-.232,.003,.01,M.plain,0xe0d8b7)
  for(let s of [-1,1]){
    const p=q.child(s*.148,.087,0)
    p.bar([0,0,-.057],[s*.044,0,-.048],.008,M.metal,steel,5)
    p.bar([0,0,.057],[s*.044,0,.048],.008,M.metal,steel,5)
    p.bar([s*.044,0,-.051],[s*.044,0,.051],.013,M.plain,0x312b25,6,.012,true)
  }
}

function shelfStock(f,tx,d){
  const shelf=f.child(tx,1.7975,d-.151)
  for(const t of [-1,1]){
    const x=t*.629
    shelf.box(x,-.211,.139,.053,.419,.027,M.wood,0x67442a)
    shelf.bar([x,-.342,.13],[x,-.047,-.086],.026,M.wood,0x815537,4)
    shelf.bar([x,-.385,.135],[x,-.385,.116],.007,M.metal,steel,6,.009,1)
  }
  const jars=[[-.684,.078,.174,0x405643],[-.501,.087,.212,0x854735],[.114,.092,.198,0x6c4835],[.334,.076,.181,0x48625d]]
  for(let i=0;i<jars.length;i++){
    const [u,r,h,c]=jars[i],p=shelf.child(u,0,.012*cos(i*2),sin(i*4)*.292)
    cylinder(p,0,0,0,r,h,c,M.metal,12)
    cylinder(p,0,h-.013,0,r+.002,.022,i%2?0xb28f57:0x725634,M.metal,12)
    for(let v of [.012,h-.032])cylinder(p,0,v,0,r+.001,.006,0xad8c5d,M.plain,12,r+.001,false)
    p.w.detail(2,()=>caddy(p,hand,i,r,h))
  }
  for(let j=0;j<2;j++){
    const p=shelf.child(-.285+.18*j,0,.009,j?.09:-.116),c=j?0x988052:0xb09a69
    const h=j?.176:.137
    p.box(0,h*.5,0,.163,h,.143,M.cloth,c)
    for(let s of [-1,1]){
      p.face([-.081,h,s*.072],[.081,h,s*.072],[.068,h+.036,s*.008],[-.068,h+.036,s*.008],M.cloth,c)
      p.face([s*.081,h,-.071],[s*.081,h,.071],[s*.068,h+.037,.008],[s*.068,h+.037,-.008],M.cloth,0x806837)
    }
    p.box(0,h+.04,0,.143,.012,.024,M.cloth,0x8a703f)
    p.box(0,h*.58,0,.166,.005,.146,M.plain,0xdbb875)
    p.panel(-.012,h*.509,-.074,.063,.105,M.sticker,0xffffff,.93,tag(p,hand,j)())
    p.panel(.046,(h+.032)*.5,-.074,.004,h+.032,M.plain,0xd5bf91)
  }
  const dishes=shelf.child(.626,0,0)
  for(let i=0;i<4;i++){
    const h=.027*i
    turned(dishes,0,h,0,[[0,.046,.75],[.021,.069],[.049,.091],[.064,.101]],enamel,M.plain,12)
    cylinder(dishes,0,h+.062,0,.101,.004,blue,M.plain,12,.102,false)
  }
  cylinder(dishes,0,.118,0,.083,.005,0xa39b87,M.plain,12)
}

// Cabinet tops are sampled on a coarse lighting grid. Repeat just the grain
// under small objects at a finer pitch where the feet touch the timber.
function counterShade(cx,cz,contacts){
  const sx=1.84/Math.ceil(1.84/.147),sz=.728/Math.ceil(.728/.117)
  const cache=new Map()
  const grid=(i,j)=>{
    const key=i+j*32
    if(cache.has(key))return cache.get(key)
    let d=.121
    for(const [px,pz,w,h=w] of contacts){
      d=Math.min(d,Math.hypot(Math.max(0,Math.abs(i*sx-.92-px)-w),Math.max(0,Math.abs(j*sz-.364-pz)-h)))
    }
    const shade=.53+.47*smooth(-.019,.119,d)
    cache.set(key,shade)
    return shade
  }
  // Match the cupboard's two lighting triangles at the outer boundary.
  return (x,z)=>{
    const u=(x-cx+.92)/sx,v=(z-cz+.364)/sz
    const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
    return grid(i,j)*(1-Math.max(a,b))+grid(i+1,j+1)*Math.min(a,b)
      +(a>b?grid(i+1,j)*(a-b):grid(i,j+1)*(b-a))
  }
}

function counterContact(f,x,z,w,d,r,base,soft=.019,yaw=0){
  const axis=v=>[-v-soft,-v,-v*.68,-v*.28,0,v*.28,v*.68,v,v+soft]
  const us=axis(w),vs=axis(d),k=scales[M.wood],y=.85539,c=tint(0x795138,1.23)
  const shade=(u,v)=>{
    const dx=Math.max(0,Math.abs(u*cos(yaw)-v*sin(yaw))-w+r)
    const dz=Math.max(0,Math.abs(v*cos(yaw)+u*sin(yaw))-d+r)
    const q=smooth(-.002,soft*.77,Math.hypot(dx,dz)-r)
    return .206+(base(x+u,z+v)-.206)*q
  }
  for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){
    const l=us[i],t=us[i+1],b=vs[j],g=vs[j+1]
    if(i>=2&&i<us.length-3&&j>=2&&j<vs.length-3)continue
    f.face([x+l,y,z+b],[x+l,y,z+g],[x+t,y,z+g],[x+t,y,z+b],M.wood,c,
      [shade(l,b),shade(l,g),shade(t,g),shade(t,b)],[(z+b)/k,(x+l)/k,(g-b)/k,(t-l)/k])
  }
}

function feet(f,x,z,w,d){
  for(let i of [-1,1])for(let j of [-1,1]){
    const p=f.child(x+i*(w/2-.066),0,z+j*(d/2-.066))
    p.box(0,.018,0,.073,.018,.074,M.wood,0x3b2818,1,6)
    p.box(0,.081,0,.072,.012,.075,M.metal,0x705435,1,6)
  }
}

const counterItems=[[-.412,0,.172],[.316,.051,.169,.076],[.662,-.099,.133],[-.749,-.101,.087,.116],
  [.016,-.123,.043],[-.126,-.109,.046,.044]]

function tea(f,a,d){
  anchor(f,'tea','teaRoutine',0,0,0,{width:2*a,depth:d})
  playingCards(f)
  const x=a-.883,y=.766
  blind(f,-a+.858,1.455)
  teaWalls(f,a,d,a-.98)
  for(let j of [-1,1]){
    const tz=j<0?1.133:1.446,tx=j*x
    table(f,tx,tz,.928,.886,y,0x825332,M.wood)
    f.w.detail(2,()=>feet(f,tx,tz,.928,.886))
    f.w.detail(3,()=>tableWear(f,tx,y,tz,j+6021))
    bambooChair(f,tx-.064,tz-.669,j*.196)
    bambooChair(f,tx+.023,tz+.707,PI-j*.155)
    if(j<0)seat(f.child(0,-.004,0),tx-.694,tz+.068,.2,false,.31)
  }
  const tx=a-.98,tz=d-.402
  const covered=counterItems
  cupboard(f,tx,tz,1.84,.728,.855,0x795138,M.wood,3,covered)
  drape(f,tx-.612,.863,tz-.414,.286,.438,0x9e937b)
  f.box(tx-.612,.859,tz-.358,.286,.008,.135,M.cloth,0x9e937b)
  const hob=f.child(tx-.412,.858,tz)
  cylinder(hob,0,-.003,0,.185,.071,0x332f28,M.metal,14,.196)
  cylinder(hob,0,.068,0,.164,.052,0x66503b,M.metal,14,.157)
  f.w.detail(2,()=>kettleStand(hob))
  flask(f,tx+.209,.855,tz+.056,0xa63222,-.44)
  flask(f,tx+.428,.855,tz+.047,0x226e70,.18)
  washBowl(f,tx+.683,.855,tz-.099)
  const cup=f.child(tx+.016,.855,tz-.123,.305)
  earCup(cup)
  f.w.detail(2,()=>{
    ledgerBook(f.child(tx-.749,.855,tz-.101,-.065),hand)
    teaTuo(f.child(tx-.126,.855,tz-.109,.196),{seed:193})
    const light=counterShade(tx,tz,covered)
    counterContact(f,tx+.016,tz-.123,.042,.042,.042,light,.021)
    counterContact(f,tx-.749,tz-.101,.091,.121,.012,light,.029,-.065)
    counterContact(f,tx+.209,tz+.056,.069,.069,.069,light)
    counterContact(f,tx+.428,tz+.047,.069,.069,.069,light)
    counterContact(f,tx-.126,tz-.109,.047,.044,.017,light,.014,.196)
  })
  f.box(tx,1.772,d-.143,1.733,.051,.263,M.wood,0x805332)
  shelfStock(f,tx,d)
  f.box(tx,.022,tz,1.763,.026,.658,M.wood,0x392719,1,6)
  const bench=f.child(-a+1.137,0,d-.487)
  table(bench,0,0,1.926,.681,.701,0x714528,M.wood,[[-.648,.045,.136]])
  f.w.detail(2,()=>{
    feet(bench,0,0,1.926,.681)
    willowBasket(bench)
  })
  // The bench stool is already pulled under the table. Keep the former
  // footprint so existing routes and the ambient occlusion grid agree.
  bench.barrier(-.278,-.533,.311,.311)
  stool(bench.child(-.278,.009,-.467,-.123),0,0,0,.311,false)
  f.w.detail(2,()=>{
    housePlant(bench,-.648,.701,.045)
  })
  // A cloth-mounted tea scroll and slim wooden rollers.
  const scroll=f.child(-.467,1.677,d-.087)
  scroll.panel(0,0,0,.711,1.35,M.cloth,0x7c7654)
  const brush=print(scroll,'茶',.576,1.111,232,442,(c,w,h)=>folio(c,w,h,0))
  scroll.panel(0,0,-.004,.576,1.111,M.sticker,0xffffff,1,brush())
  for(let t of [-1,1])scroll.bar([-.392,t*.676,0],[.392,t*.676,0],.023,M.wood,0x654729,7,.023,true)
  scroll.wire([-.299,.673,.014],[.299,.673,.014],-.134,.006,ink,7)
  scroll.bar([0,.811,.09],[0,.807,.004],.006,M.metal,steel,6,.01,true)
  for(let s of [-1,1])scroll.box(s*.302,-.676,.055,.019,.029,.079,M.wood,0x60422e)
  const panel=f.child(-a+.072,0,1.65,-PI/2)
  for(let i=0;i<3;i++){
    const u=(i-1)*.649
    if(i===1)bambooPrint(panel,u,1.786,0,.531,.846,1.31*i)
    else{
      const uv=print(panel,i?'梅':'兰',.487,.804,232,384,(c,w,h)=>folio(c,w,h,i||1))
      panel.box(u,1.786,.022,.531,.846,.048,M.wood,0x503424)
      panel.panel(u,1.786,-.004,.487,.804,M.sticker,0xffffff,1,uv())
    }
    panel.box(u,1.786,.054,.445,.76,.042,M.wood,0x60422e)
  }
  ceilingFan(f,'tea',0,1.587,.658)
  lamp(f,-x,2.964,1.264,.641)
  lamp(f,x-.063,2.964,2.943,.671)
  f.lamp(-.546,2.326,2.682,.643,1.98,3.7)
}

// The kettle and cups share the half-hour service pass. Keep the actual
// spout frame so a turned pot always emits from its own mouth.
function teaRoutine(f,a,c,open,steam,signs){
  const half=a.width*.5,d=a.depth,tx=half-.98,tz=d-.402
  const hob=f.child(tx-.412,.858,tz)
  const plan=teaDay(c,open),x=half-.883,y=.766
  const {slot,seed,left,right,bench}=plan
  f.w.detail(2,()=>{
    const spout=kettle(hob,0,.12,0,plan.kettle)
    if(!plan.cold){
      steam.push({kind:'steam',interior:'tea',pos:spout.at(.272,.252,0),
        radius:.041,weight:.79,heat:'kettle',offset:.32})
      for(let i=0;i<10;i++)hob.child(0,0,0,-1.37+i*.284)
        .panel(0,.043,-.1944,.017,.004,M.plain,0xc2632d)
    }
    if(!open)return
    bindPrint(f,signs||{})
    const mug=f.child(tx+.016,.855,tz-.123,.305)
    const level=.016+.054*(1-slot%4*.29)
    const radius=.039+(level-.008)*.034
    painted(mug,signs,'brew1',[[level,radius,.76],[level,0,.84]],24,0x6a3e1f)
    const light=counterShade(tx,tz,counterItems)
    if(plan.exposed){
      teaTuo(f.child(tx-.078,.855,tz-.257,-.126),{seed:253,variant:'open'})
      counterContact(f,tx-.078,tz-.257,.064,.059,.012,light,.012,-.126)
    }
    if(plan.snack){
      fava(f.child(tx+.302,.855,tz-.195,-.229),
        {variant:'open',flat:true,w:.136,h:.196,d:.037,seed:1091})
      counterContact(f,tx+.302,tz-.195,.055,.079,.03,light,.02,-.229)
    }
    const l=1.133,r=1.446
    if(plan.playing){
      chess(f,-x,y,l,plan,signs)
      if(slot>plan.start)f.w.detail(3,()=>seeds(f,-x+.334,y,l+.177,seed+plan.start,slot-plan.start,signs))
    }
    gaiwan(f,-x+.245,y,l-.314,left[0],[.135,.077],steam,signs)
    gaiwan(f,-x-.334,y,l+.204,left[1],[-.03,.154],steam,signs)
    if(right[0]||right[1]){
      contact(f,x+.291,y,r+.216,.09)
      flask(f,x+.291,y,r+.216,0x1a7869,-.409,signs||{})
    }
    gaiwan(f,x-.138,y,r-.29,right[0],[-.153,-.012],steam,signs)
    gaiwan(f,x-.204,y,r+.246,right[1],[.151,.041],steam,signs)
    if(plan.paper){
      const z=plan.read?-.078:-.052
      contact(f,x+.129,y,r+z,.14,plan.read?.18:.095,0x825332,plan.read?-.195:.119)
      paper(f,x+.129,y,r+z,plan.read?-.195:.119,plan.read,signs)
    }
    if(right[1])f.w.detail(3,()=>seeds(f,x-.317,y,r-.027,seed+134,right[1].age,signs))
    const b=f.child(-half+1.137,0,d-.487)
    gaiwan(b,-.116,.701,-.053,bench[0],[.132,.086],steam,signs,0x714528)
    gaiwan(b,.524,.701,-.057,bench[1],[-.158,-.011],steam,signs,0x714528)
    if(bench[0]||bench[1]){
      contact(b,.693,.701,.115,.092,.092,0x714528)
      flask(b,.693,.701,.115,0x92653e,.29,signs||{})
    }
  })
}

export { tea, teaRoutine }
