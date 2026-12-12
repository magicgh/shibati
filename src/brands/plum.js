// 佳宝九制话梅 · 80 克见同期抽检记录，图样参考较晚的 65 克挂袋。
import { rng } from '../math.js'

export default function paint(ctx,W=196,H=224){
  const c=ctx,white='#fffaf1',black='#160e11',r=rng(78945)
  c.save()
  c.scale(W/196,H/224)
  c.beginPath();c.rect(0,0,196,224);c.clip()
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const path=(d,col,line,thick=1)=>{
    const p=new Path2D(d)
    if(col){c.fillStyle=col;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=thick;c.stroke(p)}
  }
  const text=(s,x,y,w,h,col,halo=0)=>{
    c.save();c.translate(x,y);c.scale(1,h/20)
    c.font='bold 20px "Noto Serif CJK SC",serif';c.textAlign='center';c.textBaseline='middle'
    if(halo){c.strokeStyle=white;c.lineWidth=halo;c.lineJoin='round';c.strokeText(s,0,0,w)}
    c.fillStyle=col;c.fillText(s,0,0,w);c.restore()
  }
  const grad=c.createLinearGradient(100,0,96,185)
  for(const [t,v] of [[0,'#191219'],[.14,'#0e0b10'],[.42,'#300e12'],[.66,'#b80916'],[.81,'#e7161a'],[1,'#8a1613']])grad.addColorStop(t,v)
  box(0,0,196,224,grad)

  // Irregular stone-fruit contours and folded, sugar-dusted skin.
  const plum=(x,y,s)=>{
    c.save();c.translate(x,y);c.rotate(r(-2,2));c.scale(s,s*r(.78,1.04))
    const p=new Path2D('M-12 -6Q-12 -11 -5 -13Q3 -16 9 -10Q15 -8 14 1Q11 10 5 12Q-4 15 -10 10Q-16 4 -12 -6Z')
    const skin=c.createRadialGradient(-4,-5,.5,0,0,15)
    skin.addColorStop(0,'#edb47c');skin.addColorStop(.37,'#b55d31');skin.addColorStop(.81,'#8b4225');skin.addColorStop(1,'#43211a')
    c.save();c.translate(1.5,2.6);c.fillStyle='#33100eba';c.fill(p);c.restore()
    c.fillStyle=skin;c.fill(p);c.strokeStyle='#dbac85';c.lineWidth=.9;c.stroke(p);c.clip(p)
    c.lineCap='round'
    for(let n=0;n<17;n++){
      c.rotate(r(.26,.55))
      const a=r(-6,7)
      const crease='M0 -15Q'+a+' -11 '+r(-1,2)+' -8T'+r(-3,3)+' '+r(-7,-2)
      path(crease,null,'#44190b7a',r(1,2.8))
      c.translate(.72,-.25);path(crease,null,'#ffdfaa78',r(.4,1.5));c.translate(-.72,.25)
    }
    path('M-15 -1Q-10 -7 -2 -6T9 -5L14 -7',null,'#572914b8',2.5)
    path('M-15 0Q-10 -6 -2 -5T9 -4L14 -6',null,'#f3cd9e96',1.1)
    for(let n=0;n<11;n++){
      c.rotate(.63)
      const b=r(-7,7)
      path('M'+b+' -15q-3 4 0 7t0 6',null,n%3?'#ffce9d6a':'#9c401969',r(.35,2.63))
    }
    for(let n=0;n<252;n++)box(r(-13,13),r(-13,13),r(.18,1.28),r(.32,1.36),n%4?'#fff2d4ae':'#672c1a80')
    const rim=c.createRadialGradient(0,0,8,0,0,15)
    rim.addColorStop(0,'#ce845b22');rim.addColorStop(.6,'#48150e37');rim.addColorStop(1,'#3a120ccc')
    box(-15,-15,30,30,rim)
    c.restore()
  }
  for(let j=0;j<4;j++)for(let i=0;i<9;i++){
    if(j===3&&i<3)continue
    plum(i*23+r(-3,3),222-17*j-i*2+r(-4,5),r(.99,1.32))
  }
  plum(154,124,1.17);plum(44,172,1.23);plum(92,183,1.15);plum(175,179,1.29)

  // Oval badge, red ribbon and the two white cutouts of the maker's name.
  c.save();c.translate(12,10);c.transform(.975,0,-.11,.815,3,0)
  path('M4 15C5 -5 54 -6 55 14C54 34 5 34 4 15Z','#f5a60d',white,1)
  path('M6 7C23 -5 46 15 57 3Q65 29 33 24Q8 20 4 28Q-5 16 6 7Z','#da0916',white,1.3)
  path('M4 10Q14 1 34 7T56 5M5 26Q13 19 30 22T55 19',null,'#ff9b59',.9)
  path('M12 7L16 7L14 11V21L11 23V14L7 16ZM21 7H25V9H30V11H25V13H31V15H16V13H21V11H17V9H21ZM21 16H25V17H30V19H25V20H31V22H16V20H21V19H16V17H21Z',white)
  path('M39 8H44L45 10H54V14H51V12H35V14H32V10H40ZM36 13H50V15H45V17H51V19H45V21H53V23H32V21H41V19H34V17H41V15H36ZM47 19L50 19L52 21H49Z',white)
  c.restore()
  text('健康凉果大王',149,34,53,7.4,'#e9be62')

  // Four colour plates, with the first character rotated out of the grid.
  c.save();c.translate(1.2,4.8)
  box(21,87,99,48,white);box(69,44,51,47,white)
  box(73,48,43,39,'#318930');box(73,91,43,40,'#138cd5');box(25,91,44,40,'#ffe11c')
  path('M43 37L74 66L43 94L11 66Z',white)
  path('M43 42L70 66L43 89L17 66Z','#e4111d')
  c.save();c.translate(4.2,5.4);c.scale(.9,.92)
  path('M36 52H44L43 58H54V71Q54 74 56 72L57 66L62 68Q62 77 57 77H49Q46 77 46 74V64H42Q40 74 33 78L27 74Q33 71 35 64H27V58H36Z',white)
  c.restore()
  path('M78 53L84 54V56H86V52H92V56H98V61H92V63H99V69H92V71H99V81H94V76H92V84H86V76H84V82H78V71H86V69H76V63H86V61H82L81 63L76 61ZM100 54H105V75H100ZM107 52H113V79Q113 84 104 83L102 78H107Z',black)
  path('M29 99L35 95L42 101L36 106ZM28 107H40V118L45 116V123L33 128L31 122L33 120V113H28ZM43 97L62 95L66 101L58 102V105H67V111H58V113H65V128H59V126H51V128H45V113H51V111H42V105H51V103L45 104Z',black)
  box(51,118,8,3,'#ffe11c')
  path('M80 96H85V101H89V106H85V107L90 112L87 117L85 114V128H80V116L77 121L74 115L79 106H76V101H80ZM94 95L100 96L99 98H114V102H96L94 105L89 103ZM93 104H112L111 112H115V116H111V119H114V123H110Q110 129 101 128L100 124H105V123H89L90 116H88V112H91Z',white)
  path('M97 108H107V112H96ZM96 116H106V119H95Z','#138cd5')
  path('M99 108L102 107L104 112H101ZM98 116L101 115L103 119H100Z',white)
  c.restore()
  c.save();c.rotate(-.095);c.translate(-16,10)
  const hand=[
    'M4 1L.5 6M2 5L2.1 10M5 3L9 2M7 .5L7 4M4 5L10 4M5 7L9 6M7 6L7 9M4 10L10 8.5',
    'M4 .2L6 1.4M1 2L.2 4M2 2L10 1L9 3M3 4L8 3M5 4L5 8M2 6L8 5M7 6.6L8 7.6M.5 10L10 8',
    'M.5 3L1.1 8M1 3L3 2L3 7L1 7M4 3L9 2M4 5L10 4M7 1L6 10M6 5L3 9M7 5L10 8',
    'M3 1L5 2M8 .1L6 3M3 3L10 2M4 4L4 8M4 4L9 3L8 7L5 8M5 5L8 4.5M5 6.5L7 6M.4 1L1.8 2M.4 5L2 4L1 8L.3 8L10 9',
    'M2 2L9 1M5 .1L5 3M3 4L3 7M3 4L8 3L8 7M4 5L7 4.6M4 6L7 5.8M1 8L10 7M4 8L1 10M7 8L10 9',
    'M3 .1L1 6L4 8M.4 4L5 2L4 6L1 10M5 2L10 1L7 4Q9 9 6 10M5 6L10 5',
    'M4 1L3 6M3 8L3.1 9'
  ]
  c.lineCap='round';c.lineJoin='round'
  for(const pass of [0,1]){
    for(const [i,n] of [0,1,0,1,2,3,4,5,6].entries()){
      c.save();c.translate(i<4?93+i*11:111+(i-4)*11,(i<4?154:166)+.5*Math.cos(i*4))
      c.transform(1,.015*i,-.1,1,0,0)
      path(hand[n],null,pass?black:white,pass?1.24:3)
      c.restore()
    }
  }
  path('M98 180Q133 177 172 177',null,white,3.4);path('M98 180Q133 177 172 177',null,black,1.45)
  c.restore()
  text('广东佳宝集团有限公司',88,202,72,7,black,5)
  text('净含量80克',156,202,40,7,black,5)
  for(let y=1;y<9;y+=1.8)for(const t of [y,224-y])box(0,t,196,.62,'#fff9e839')
  for(const x of [0,188]){
    box(x,0,8,224,'#25171633');box(x+4,0,1,224,'#ffefd333')
  }
  path('M7 11L18 51L11 33L16 78L9 99ZM185 12L173 44L171 93L177 48ZM188 215L177 178L181 198L169 205Z','#fff9ee22')
  c.restore()
}
