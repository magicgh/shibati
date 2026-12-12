import { rng, PI } from '../math.js'
import { card } from './print.js'

// These two kraft-paper packs are visible both from the alley and behind
// the till. Artwork is in 220 x 300 printer coordinates. The dominant
// characters are outlined by hand, the small offset print uses local type.
const red='#a01f14',ink='#30221a',cream='#ffebc5'
function print(ctx,width,height,wheat,back){
  ctx.save()
  ctx.scale(width/220,height/300)
  const r=rng(wheat?9234:1770)
  const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
  const line=(d,fill,t=1)=>{
    ctx.lineJoin='round';ctx.lineCap='round'
    ctx.lineWidth=t;ctx.strokeStyle=fill
    ctx.stroke(new Path2D(d))
  }
  const shape=(d,fill)=>{ctx.fillStyle=fill;ctx.fill(new Path2D(d))}
  const oval=(x,y,u,v,c,ang=0)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,u,v,ang,0,PI*2);ctx.fill()
  }
  function text(t,x,y,w,h,c=ink,family='serif'){
    ctx.save()
    ctx.translate(x,y)
    ctx.font='bold 64px "Noto Serif CJK SC","SimSun",'+family
    ctx.scale(w/Math.max(ctx.measureText(t).width,1),h/64)
    ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(t,0,3)
    ctx.restore()
  }
  const vert=(s,x,y,h,c=ink,step=1.15)=>{
    for(const [i,ch] of [...s].entries())text(ch,x,y+h*i*step,h*.96,h,c)
  }
  const paper=ctx.createLinearGradient(0,0,220,0)
  for(const [p,c] of [[0,'#b08a5b'],[.066,'#d9b580'],[.16,'#c89d65'],[.32,'#e5bf83'],[.8,'#dbb57c'],[.9,'#c59d6d'],[1,'#e8c48f']])paper.addColorStop(p,c)
  rect(0,0,220,300,paper)
  if(wheat){
    // Red upright logotype with fine white keyline and the original diagonally
    // narrowing strip underneath. Keep the lettering above the viewing port.
    const mark='M2 7L16 4L10 20Q22 30 8 35 M4 8L3 43 M17 14L43 10 M29 3L19 25L42 21 M31 15L31 36Q31 46 24 37 M22 26L13 37 M37 25L45 31 '+
    'M53 9L54 25L76 20L78 4L53 9M55 16L76 12 M50 28L52 44M51 28L81 22L80 39L52 43 M52 35L80 30 '+
    'M97 5L86 23 M92 14L105 10 M91 21L103 17 M86 28L103 25 M96 21L96 39L104 32M108 8L109 39L119 32 M108 9L128 3L126 19L109 24 M111 16L127 11 M116 24Q124 35 135 38 M124 28L133 19'
    ctx.save();ctx.translate(28,75);ctx.rotate(-.037);ctx.scale(.738,.808)
    const draw=()=>{line(mark,'#fff3d2',6.8);line(mark,'#ba291a',3.4)}
    if(back){ctx.translate(27,-24);ctx.scale(.67,.67)}
    draw()
    for(const [x,y,t] of [[158,25,'麻'],[190,22,'花']]){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.06)
      const d=t==='麻'?'M-9 -10L14 -12 M1 -18L4 -14 M-9 -11Q-8 9 -17 16 M-9 -2L.5 -4 M-3 -9L-4 15 M-5 0L-10 10 M-3 0L1 4 M2 -5L15 -8 M8 -10L7 13 M6 -4L0 11 M9 -4L17 6':
        'M-17 -7L15 -10 M-8 -14L-6 -3 M9 -16L5 -4 M-3 -2L-16 10 M-10 5L-10 16 M4 -3L4 10Q4 17 18 12L19 6 M16 0L-2 9'
      line(d,cream,5.7);line(d,ink,3.1);ctx.restore()
    }
    // Keep the small red stamp clear of the crimp on the right.
    ctx.save();ctx.translate(205,48);ctx.rotate(-.31)
    rect(-9.4,-8,21,21,'#fce8bf')
    rect(-8,-6.7,18,18,'#c03928')
    text('原味',1,2.8,16,7,'#fff2c7')
    ctx.restore()
    shape('M2 48Q59 32 140 45Q63 44 2 62Z','#ac2818')
    ctx.rotate(-.066)
    text('千年磁器口',39,50,55,8,'#fff3be')
    ctx.restore()
    ctx.save();ctx.translate(36,46);ctx.rotate(-.27)
    line('M8 -5 C-4 -17 -12 -1 0 0 S3 18 -8 7','#fce6bd',8)
    line('M8 -5 C-4 -17 -12 -1 0 0 S3 18 -8 7',red,5)
    ctx.restore()
    text('重庆特产',164,51,52,10)
    if(!back){
      const port='M6 123Q23 143 54 143C128 146 113 215 60 214C24 214 18 190 12 171Z'
      line(port,'#f6dda4',3)
      shape(port,'#774125')
      ctx.save();ctx.clip(new Path2D(port))
      // Printed reflections over the fried dough are visible in the low
      // detail pack. A foreground bag has a recessed, braided insert too.
      for(let j=0;j<6;j++){
        ctx.save();ctx.translate(9+j*17,167+r(-12,12));ctx.rotate(r(-.9,.84))
        for(let i=-4;i<=5;i++){
          oval(r(-1,2),i*7+2,13,6,'#6b301b',.72)
          oval(0,i*7,12,6,r()>.5?'#a65024':'#bf6f2a',.69)
          oval(-1,i*7-2,10,2.5,'#eda64d',.52)
          for(let t=0;t<13;t++)oval(r(-6,6),i*7+r(-4,4),.9,.64,t%2?'#efbb70':'#7f441f')
        }
        ctx.restore()
      }
      shape('M14 130L45 211L36 213L12 153Z','#fcfaf047')
      shape('M18 159L72 147L27 160Z','#fff5dd73')
      ctx.restore()
      // Cup-shaped equipment award, scalloped paper seal and stamped flavour.
      ctx.save();ctx.translate(165,160)
      shape('M-17 -14 Q-19 -3 -8 5 L-3 11L-5 20H-13V26H13V20H6L3 11L10 5Q17 1 17 -14Z','#392b21')
      shape('M-13 -12 Q-12 1 -1 7L-3 -12Z','#ede1c9')
      line('M-17 -13Q-30 -15 -14 0L-7 4 M17 -13Q30 -15 14 0L7 4 M-15 -15H15 M-12 22H11',ink,1.9)
      line('M-9 23H5M7 -10L3 0','#c1a575',1.5)
      ctx.restore()
      text('【原 味】',166,200,63,11)
      text('手工小麻花',166,214,54,8)
      // Fine ink drawing of the sloping roof lines and stilt houses.
      for(let j=0;j<19;j++){
        const x=j*13-7,y=242+Math.sin(j*.78)*6+r(-9,7)
        ctx.save();ctx.translate(x,y)
        rect(-5,1,12,27,'#a68150')
        shape('M-9 2Q-5 4 1 -6Q5 3 11 0L8 4L-6 5Z',ink)
        for(const k of [-5,0,6])rect(k,4,1.2,24,ink)
        for(const k of [5,8,14,16,21])rect(-6,k,14,1.1,ink)
        for(let n=0;n<9;n++)rect(r(-6,6),r(4,19),r(.8,3),r(1,6),ink)
        ctx.restore()
      }
      for(let i=0;i<550;i++)oval(r(-2,222),r(247,274),r(.18,1.65),r(.26,1.35),ink)
      rect(16,267,188,15,'#392a1f')
      text('重庆市磁器口陈麻花食品有限公司',110,274,173,9,'#fae3b3')
    }
  }else{
    // The classic red, unbleached-paper seed envelope. All title strokes
    // and the tall characters are independent ink outlines.
    const logo=(x,y,w,c)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(w/76,w/76)
      const ch='M1 4L7 7M0 13L6 15M2 30L9 20M10 15L23 2L36 14 M17 14L29 14 M14 20L14 31L31 31L31 20L14 20'
      for(let a=0;a<2;a++){line(ch,c,3.8);ctx.translate(39,0)}
      ctx.restore()
    }
    rect(20,19,180,23,red)
    logo(80,22,39,cream)
    text('食品',138,30.9,35,15,cream)
    oval(67,30,7.1,7.1,cream)
    shape('M60 24L67 26L72 20L71 29L65 33Z',red)
    for(let i=0;i<43;i++)rect(21+i*4.15,47,2.4,1.35,'#792216')
    rect(22,51,176,1.25,'#802415')
    rect(23,60,174,192,'#b22316')
    rect(23,262,174,24,'#9c2016')
    text('洽洽食品股份有限公司',111,274,144,9,'#f7d792')
    if(!back){
      rect(117,60,62,173,'#f6d59b')
      oval(148,218,36,35,'#f6d59b')
      logo(126,64,42,red)
      ctx.save();ctx.translate(121,86)
      const sealInk='#29180e'
      shape('M6 4Q24 -2 47 1Q46 6 29 6L28 9L51 8L52 13L32 14Q40 18 52 18L48 22Q36 22 28 16L26 22H20L21 16Q12 23 0 22L2 18Q10 18 16 14H0V10H21V7L7 8Z',sealInk)
      line('M10 26Q9 33 11 38L43 37L44 25Q27 24 10 26M11 32L42 31',sealInk,4.3)
      ctx.translate(0,39)
      line('M45 1Q31 5 11 4Q12 26 2 33M24 6L21 31L31 29M31 24L34 32 M34 4Q37 21 51 30',sealInk,5.7)
      ctx.translate(0,38)
      line('M7 1Q24 0 43 1Q40 4 25 10Q32 38 15 31M1 15L50 13',sealInk,5.9)
      ctx.restore()
      line('M177 218C177 253 119 255 119 220C119 193 155 179 174 204','#ae2012',4.7)
      ctx.save();ctx.translate(145,220);ctx.rotate(-.16)
      text('神',14,-13,17,15);text('秘',16,4,18,15)
      text('配',-6,-2,19,15);text('方',-6,15,19,15)
      ctx.restore()
      const lines=['精选葵花籽','配以天然香料','独特的煮制工艺','香气浓郁','一颗一颗慢慢品味','洽洽香瓜子']
      for(let i=0;i<lines.length;i++)vert(lines[i],103-12.5*i,73,6.8,'#301917',1.26)
      vert('百煮入味香',70,166,15,'#231613',1.04)
      vert('葵花籽',37,205,7,'#502217')
      oval(173,21,12,10,red,-.4)
      line('M164 28L181 17','#efd897',1.2)
    }
  }
  if(back){
    const c=wheat?'#4e2d16':'#371711',start=wheat?76:67
    rect(29,start,161,182,wheat?'#cda472':'#ebc58d')
    text(wheat?'陈昌银麻花':'洽洽香瓜子',110,start+14,123,14,c)
    const copy=wheat?['原味小麻花','配料　小麦粉、植物油','白砂糖、芝麻、食用盐','重庆市沙坪坝区磁器口','置于阴凉干燥处']:
       ['香瓜子','配料　葵花籽、食用盐','白砂糖、食用香料','洽洽食品股份有限公司','开袋后请尽快食用']
    copy.forEach((s,i)=>text(s,110,start+34+i*14,Math.min(139,s.length*10.6),10,c))
    for(let k=0;k<3;k++)rect(39,start+103+11*k,141,1,c)
    for(let k=0;k<6;k++)rect(39+k*28,start+103,1,22,c)
    for(let k=0;k<7;k++)text(['配料','包装','产地','净含量','工艺','贮藏','日期'][k],52+(k%5)*28,start+109+Math.floor(k/5)*11,18,7,c)
    for(let k=0,x=63;x<153;k++){let t=r(.9,2.7);rect(x,start+135,t,k%11?23:27,c);x+=t+r(.7,2.3)}
    text('生产日期见封口',110,start+171,94,9,c)
  }
  for(let i=0;i<3400;i++){
    const x=r(0,220),y=r(0,300)
    rect(x,y,r(.27,1.7),r(.23,.96),i%4?'#40271015':'#fff8d528')
  }
  const fold=ctx.createLinearGradient(0,0,220,0)
  for(const [p,c] of [[0,'#5d341763'],[.047,'#ffe9c149'],[.08,'#2d160511'],[.2,'#ffecbd0a'],[.76,'#f4f6f206'],[.83,'#30190723'],[.91,'#fff3c02f'],[1,'#4e2e1a66']])fold.addColorStop(p,c)
  rect(0,0,220,300,fold)
  for(const y of [8,11,289,293]){
    rect(0,y,220,.98,'#502c1646')
    rect(0,y+1,220,.92,'#fff4cd82')
  }
  for(let k=0;k<7;k++){
    const x=k%2?0:220,y=k%3?286:39
    const dx=r(16,65)*(x?-1:1),dy=r(7,31)*(y>150?-1:1)
    shape('M'+x+' '+y+'l'+dx+' '+dy+'L'+x+' '+(y+r(-7,5))+'Z',k%2?'#2f1f1024':'#fff7e433')
  }
  if(!back){
    oval(110,10,3.6,3.4,'#eed8ad')
    oval(110,10.9,3.3,3.1,'#392618')
  }
  ctx.restore()
}

export const packets={
  cracker:[
    card('kraft/ciqikou','陈昌银麻花',218,298,(c,w,h)=>print(c,w,h,true,false)),
    card('kraft/ciqikou-back','磁器口麻花配料',114,154,(c,w,h)=>print(c,w,h,true,true))
  ],
  seeds:[
    card('kraft/sunflower','洽洽香瓜子',214,290,(c,w,h)=>print(c,w,h,false,false)),
    card('kraft/sunflower-back','香瓜子背签',110,148,(c,w,h)=>print(c,w,h,false,true))
  ]
}
