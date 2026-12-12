import {imprint} from './pastryType.js'
import {card,skin} from './print.js'
import {rng,PI,TAU,sin,cos} from '../math.js'

// Shared sheet. All rectangles below use top-left pixel coordinates. Half
// texel padding is already supplied by print.js for the full card.
const W=432,H=300
const areas={
 rice:[1,1,224,260],sweet:[229,1,99,209],pepper:[332,1,99,209],
 ingredients:[229,214,99,84],riceBack:[332,214,99,84],
 sweetLid:[1,264,68,35],pepperLid:[73,264,68,35],code:[145,264,79,35]
}

export function pastryPrint(f,which,pts,s=1,u=0,v=0,w=1,h=1){
  const [x,y,a,b]=areas[which]
  skin(f,'pastry/grocer',pts,s,(x+u*(a-1))/(W-1),1-(y+(1-v)*(b-1))/(H-1),w*(a-1)/(W-1),h*(b-1)/(H-1))
}

const yellow='#f6cd22',red='#d2301d',navy='#20146c',white='#fff5e2',umber='#63221b'
function drawing(ctx){
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function shape(d,c,w=0){
    const p=new Path2D(d)
    if(w){
      ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=c;ctx.stroke(p)
    }else{ctx.fillStyle=c;ctx.fill(p)}
  }
  function dot(x,y,w,h,c,a=0){
    ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,TAU);ctx.fillStyle=c;ctx.fill()
  }
  function text(value,x,y,w,h,col,weight=600){
    ctx.save()
    ctx.fillStyle=col;ctx.font=weight+' 100px "Noto Serif CJK SC","Songti SC",serif'
    ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.translate(x,y)
    ctx.scale(w/Math.max(ctx.measureText(value).width,1),h/100)
    ctx.fillText(value,0,4)
    ctx.restore()
  }
  function sub(name,w,h,draw){
    const [x,y,a,b]=areas[name]
    ctx.save();ctx.translate(x,y);ctx.scale(a/w,b/h)
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    draw();ctx.restore()
  }
  const r=rng(93473)

  // Silver rosette. An eight-point fluted seal is pressed into the upper
  // half of the box. The fine radial ridges catch more light than the centre.
  function award(){
    ctx.save()
    ctx.translate(98,118)
    const tone=ctx.createLinearGradient(-48,-62,43,61)
    for(const [s,c] of [[0,'#8b8986'],[.15,'#d5cbbd'],[.31,'#fffaf1'],[.49,'#e2ddd3'],[.66,'#b4ada3'],[.79,'#fdf8ed'],[1,'#b9b6b2']])tone.addColorStop(s,c)
    const outline=(scale)=>{
      let star=''
      for(let i=0;i<96;i++){
        const theta=i*TAU/96
        const dist=(i%12===0?64.8:i%12===1||i%12===11?60.8:56.5+1.4*(i%2))*scale
        star+=(i?'L':'M')+(cos(theta)*dist)+' '+(sin(theta)*dist)
      }
      return star+'Z'
    }
    shape(outline(1.02),'#89725d')
    shape(outline(1),tone)
    for(let j=0;j<96;j++){
      const a=j*TAU/96,v=j%12===0?61:55
      shape('M'+(45*cos(a))+' '+(45*sin(a))+'L'+(v*cos(a))+' '+(v*sin(a)),j%2?'#77665380':'#fffefcb8',.98)
    }
    for(const [rad,col] of [[49,'#c3b9b0'],[47,tone],[44,'#f3f2eb'],[42,'#b9ae9e'],[40,tone]]){
      dot(0,0,rad,rad,col)
    }
    for(let i=0;i<20;i++){
      const a=(i-4.5)*.127
      const s=i<10?1:-1
      dot(30*sin(a)*s,30*cos(a)*s,2.9,1.22,i%2?'#9e908071':'#fffdf5a7',-a+.46)
    }
    for(const [x,y,ink] of [[0,1.6,'#81796799'],[.5,-1,'#fffbedc8'],[0,0,'#d1c7bd']]){
      text('优质',x,-9+y,49,21,ink)
      text('产品',x,11+y,44,18,ink)
    }
    ctx.restore()
  }
  function riverMark(light){
    const c=light?'#a62e13':'#f5bc82'
    const bg=light?'#f8dec4':'#ca3426'
    ctx.save()
    ctx.translate(90,337)
    dot(0,0,36,23,c)
    dot(0,0,34.6,21.5,bg)
    // Three rivers in the small oval. Keep the taper of the upright spire.
    shape('M-30 -4Q-19 -15 -15 -11L-11 -9L-4 -12L8 -8M6 -8L12 -12Q19 -13 29 -7M-27 8L-14 9L-8 6L8 7L16 11M-11 -1L-6 -3L1 -2L11 -5L19 -3',c,1)
    shape('M-33 -2L-19 -2L-13 4L-2 3L9 1L25 3L30 1L29 4L19 8L11 6L-3 6L-16 2L-23 0L-29 1Z',c)
    shape('M-1 5L2 -14L5 5ZM2 9L5 18L0 16Z',c)
    for(let i=0;i<19;i++)dot(r(-21,19),r(7,14),r(1,3.7),r(.28,.72),c)
    for(let k=0;k<3;k++)rect(-.6,-8+k*3,5,1.2,c)
    ctx.restore()
  }
  function printedSlices(){
    for(let i=0;i<3;i++){
      ctx.save()
      ctx.translate(171-i*21,213+i*11)
      ctx.rotate(-.097-i*.125)
      rect(0,0,54,249,'#d8b9a2')
      rect(1,1,43,249,'#fff4e5')
      for(let j=0;j<68;j++)dot(r(2,36),r(1,210),r(1.5,3.8),r(.4,2),j%2?'#cb8a5728':'#ffffffa0',r(-.3,.2))
      // Walnut fragments appear only along the central cut.
      for(let j=0;j<11;j++){
        const v=13+j*17+r(-5,5),u=29+r(-5,5)
        dot(u,v,7.7,6.3,'#f4d3a8',r(-.3,.6))
        for(let k=0;k<6;k++){
          dot(u+r(-7,5),v+r(-6,4),r(2,6.5),r(.7,3.4),
            ['#b9764c','#dc9b66','#f5d193','#79281f','#bd5136','#ecbe91'][k],r(-1,1))
        }
      }
      rect(0,0,2,223,'#fff8ec')
      ctx.restore()
    }
  }
  function cake(spicy){
    const col=spicy?yellow:red
    const words=spicy?'#a73318':'#ffedce'
    rect(0,0,200,420,col)
    printedSlices()
    const heading='三江牌合川桃片'
    for(let i=0;i<heading.length;i++){
      const a=(i-3)*.27
      ctx.save();ctx.translate(99+88*sin(a),127-88*cos(a));ctx.rotate(a)
      if(i!==2)imprint(ctx,heading[i],-10,-11,21,23,words,words,2.2)
      else text(heading[i],0,0,20,19,words)
      ctx.restore()
    }
    award()
    const gild=ctx.createLinearGradient(40,216,167,267)
    for(const [x,c] of [[0,'#f9e792'],[.27,'#d9a539'],[.42,'#f7d276'],[.63,'#e2b858'],[.75,'#f4e1a8'],[.91,'#dc9e2e'],[1,'#ecd280']])gild.addColorStop(x,c)
    for(const [i,ch] of Array.from('三江牌').entries()){
      imprint(ctx,ch,58+29*i,210,25,22,'#885428','#8d5b16',2)
      imprint(ctx,ch,57+29*i,208,25,22,gild,'#f4d181',1.8)
    }
    for(const [i,ch] of Array.from('合川桃片').entries()){
      const x=[29,65,96,131][i],y=[239,243,241,243][i],w=[45,32,38,36][i]
      imprint(ctx,ch,x+.6,y+1.9,w,41,'#8a4718','#753316',5.4)
      imprint(ctx,ch,x,y,w,41,gild,'#f8d768',2.1)
    }
    dot(29,318,16,28,white);dot(29,318,14,26,'#ecb4b2')
    text(spicy?'椒':'香',29,308,17,18,'#391d16')
    text(spicy?'盐':'甜',29,328,17,18,'#391d16')
    for(const [i,ch] of Array.from('三江牌').entries())imprint(ctx,ch,64+19*i,297,17,14,words,words,2)
    riverMark(spicy)
    text('注册商标',89,368,51,8.5,spicy?umber:white,500)
    text('净含量',164,348,31,11,'#3d2016')
    text('50克',164,365,34,19,'#301610')
    text('重庆市合川区三洲桃片有限公司',95,388,174,12,spicy?'#301710':'#51160f',500)
    rect(0,0,200,3,'#ffde9b8c')
    rect(0,414,200,6,'#57220631')
    rect(0,0,2,420,'#fff6e635')
    rect(197,0,2.8,420,'#922e1e24')
    const glare=ctx.createLinearGradient(43,0,224,24)
    glare.addColorStop(0,'#fff2d300')
    glare.addColorStop(.42,'#ffeece07')
    glare.addColorStop(.5,'#ffe9c717')
    glare.addColorStop(1,'#ffffff00')
    rect(0,0,200,420,glare)
    for(let i=0;i<110;i++)dot(r(0,200),r(3,417),r(.3,1.2),r(.2,.82),i%5?'#fff1bd28':'#62190e4f')
  }
  function rose(){
    ctx.save();ctx.translate(215,313)
    shape('M-25 33Q12 34 17 52L34 84L73 130L68 137L27 91L3 50L-25 43Z','#08613f')
    shape('M40 94L51 75M10 57L-34 46M24 79L-15 90M49 113L15 119M28 72L52 63','#09623f',4)
    for(const [x,y,a,s] of [[-24,-21,-3.12,1.04],[25,-18,-.51,.93],[-26,28,2.63,1.05],[34,16,-.13,.76],[22,79,2.82,.46],[45,105,-.99,.6],[38,123,2.98,.53],[15,57,-.29,.53]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s)
      shape('M0 0Q8 -19 20 -18L21 -15L25 -20L27 -17L34 -20L33 -17L43 -18L42 -16L51 -16L50 -13L59 -12L57 -10L73 -3L60 1L63 4L54 5L57 8L48 9L50 12L42 12L42 15L34 15L34 17L25 16L25 18Q6 17 0 0','#006e47')
      shape('M0 0L64 -2M18 0L32 -14M29 0L41 -11M40 -1L52 -10M16 0L25 11M26 0L38 10M37 -1L48 7','#002921',1.1)
      ctx.restore()
    }
    // Petal breaks are reserved out of the one red ink, with small offsets
    // left at the edge of the white knockout.
    shape('M-47 -23L-28 -37L-11 -48L14 -50L24 -44Q42 -40 46 -22L51 -3L56 11L45 20L34 43Q24 52 14 52L-22 43L-37 30Q-59 27 -53 7L-49 -10Z','#ffdeba')
    shape('M-30 -36L-14 -47Q-8 -39 10 -42L19 -34Q-1 -36 -15 -29Z M-28 -34L-19 -27L-23 -18Q-18 -3 -23 0L-36 10L-40 -18Z M-42 -19L-48 -21L-55 16Q-49 26 -37 25L-28 36Q-14 46 3 42L23 40L31 33L40 6Q23 20 10 31L7 27Q-25 7 -39 19L-43 14Z M-39 17Q-10 3 10 16L21 9L14 -1L-9 6L-21 5L-27 10L-12 11L-5 17Q-14 14 -39 17Z M-17 -26Q-9 -38 9 -32Q-10 -29 -13 -20L-2 -11L16 -29Q24 -15 13 -7L16 -2L10 -4L-1 2Q-11 5 -14 -7L-19 -17Z M-9 -22Q-3 -30 8 -29L-5 -14Z M5 -13L15 -24Q17 -15 7 -10L-2 -5L0 -10Z M-4 -47L12 -48L20 -39Q10 -44 -4 -42Z M22 -40Q41 -38 43 -19L47 -6L39 -3Q39 -24 18 -30Z M17 -28Q30 -24 35 -9L34 -3L24 7L19 -2Q28 -15 17 -28Z M49 -5L54 13L43 21L38 34L29 42L31 32L40 2Z M24 12L33 6L27 29Q20 38 4 38L7 34Z M-17 43L15 44L32 39Q30 51 14 50Z M-48 -21L-32 -32L-39 -20Z','#df210f')
    shape('M-42 -16L-46 10L-39 15Q-28 14 -19 18Q-5 20 6 29M-36 -8L-35 0M-29 26Q-21 26 -12 36M-20 -28Q-10 -22 -14 -11Q-10 2 3 2M-4 -40L16 -42L24 -27','#ffe8cc',2.4)
    ctx.restore()
  }
  function ribbon(){
    const berry='#da2017',light='#ffe8d0'
    const shapeBase='M90 82H338Q362 114 334 145L361 160H69L95 143Q72 112 90 82Z'
    shape(shapeBase,berry)
    shape(shapeBase,light,2.1)
    const shade=ctx.createLinearGradient(153,84,166,176)
    shade.addColorStop(0,'#a9081291');shade.addColorStop(.39,'#ef3c2300');shade.addColorStop(1,'#ff7a3e44')
    shape(shapeBase,shade)
    for(const side of [-1,1]){
      ctx.save()
      ctx.translate(215,0)
      ctx.scale(side,1)
      const tail='M64 159L86 151L98 155Q101 146 112 150L138 162L138 189Q121 189 105 182Q98 199 92 188L64 182Z'
      shape(tail,'#be1e10');shape(tail,light,1.8)
      shape('M73 153L86 151L92 186L75 182Z','#e85737')
      shape('M86 151L95 156L98 187L92 184ZM110 149L106 183L99 187L98 155Z','#911720')
      for(let i=0;i<7;i++){
        const y=155+i*3.6
        shape('M83 '+y+'l9 3M113 '+(y+1)+'l17 6',light,.87)
      }
      ctx.restore()
    }
    const band='M143 155Q216 135 287 155L281 187Q214 172 148 187Z'
    shape(band,'#d74532');shape(band,light,1.65)
    shape('M149 158Q216 140 282 158M151 183Q213 169 280 183',light,.72)
    const word='经典油酥 传统风味'
    for(const [i,ch] of Array.from(word).entries()){
      const a=(i-4)*.063
      ctx.save();ctx.translate(215+187*sin(a),346-185*cos(a));ctx.rotate(a)
      text(ch,0,0,11.5,11.5,light)
      ctx.restore()
    }
    for(const x of [155,275])dot(x,170,1.5,1.5,light)
  }
  function grainStrip(){
    rect(0,249,430,74,'#ae8e62')
    ctx.save()
    ctx.beginPath();ctx.rect(0,249,430,74);ctx.clip()
    const edge=ctx.createLinearGradient(0,241,0,333)
    for(const [s,c] of [[0,'#43260d'],[.19,'#debc83'],[.72,'#bf8c4c'],[1,'#66472d']])edge.addColorStop(s,c)
    rect(0,249,430,74,edge)
    for(let j=0;j<3;j++){
      const l=11+j*137
      ctx.save();ctx.translate(l,247);ctx.rotate(r(-.046,.05))
      rect(-4,0,138,75,'#6e4b30')
      rect(0,3,134,65,'#c39e69')
      for(let k=0;k<367;k++){
        const x=r(3,131),y=r(1,69)
        const a=r(-1.58,1.58),w=r(4,9),h=r(1.8,3.8)
        dot(x-.63,y+1.6,w+.61,h+.74,'#78543a83',a)
        dot(x,y,w,h,['#f3d8a6','#ece0c4','#efddae','#ad7e49','#f9eaca','#cba779'][k%6],a)
        dot(x-.44,y-.7,w*.7,h*.53,'#fffad685',a)
      }
      for(let k=0;k<62;k++)dot(r(0,129),r(2,69),r(2.1,4.7),r(.9,1.9),k%4?'#331d0fd9':'#25170e',r(-1.58,1.58))
      for(let k=0;k<17;k++)dot(r(1,127),r(2,65),r(4.6,7),r(2,5),'#c17731bd',r(-1.58,1.58))
      shape('M-3 65Q44 69 72 63L133 59L123 75L-2 73Z','#fff9e69b')
      shape('M-1 1L8 27Q5 55 12 70L-3 73ZM4 68Q32 60 66 65L127 60L128 63L42 65Z','#fff8e378')
      ctx.restore()
    }
    rect(0,249,10,74,'#fffcf98b')
    rect(421,249,10,74,'#fff8f278')
    ctx.restore()
  }
  function imprintSeals(){
    rect(28,30,117,34,'#ffdcd2ca')
    rect(30,30,30,30,'#a32714')
    shape('M34 56V34H56V57M38 40H51V45H40L39 48H51V53H41M44 34V39M54 57H46','#fff5dd',2.7)
    text('中华老字号',102,43,78,15,'#241439',800)
    rect(64,54,75,.8,'#41223d')
    dot(368,39,26.5,26.5,'#a32d23')
    dot(368,39,21,21,'#efe2d4')
    dot(368,39,19.6,19.6,'#b43020')
    dot(368,39,14.7,14.7,'#f4e0cf')
    shape('M351 39H358L368 28L378 39H385M351 39H358L368 49L378 39H385','#ad261d',2.6)
    for(const [x,y] of [[368,35],[365,39],[371,39],[368,43]])dot(x,y,1.3,1.3,'#b62110')
    for(let i=0;i<20;i++)dot(368+17.3*sin(i*PI/10),39+17.3*cos(i*PI/10),.6,.8,'#f5e5dc')
  }
  function film(){
    const g=ctx.createLinearGradient(0,0,430,0)
    for(const [u,c] of [[0,'#15092e60'],[.039,'#fff3dc16'],[.11,'#e7d7f10e'],[.19,'#00022912'],[.4,'#fffbea05'],[.65,'#0900260a'],[.84,'#ffefe607'],[.967,'#3320461d'],[1,'#0b042b62']])g.addColorStop(u,c)
    rect(0,0,430,500,g)
    for(let i=0;i<86;i++){
      const x=i%2?r(1,52):r(370,429),y=i%3===0?r(78,123):i%3===1?r(377,473):r(0,500)
      ctx.save();ctx.translate(x,y);ctx.rotate(r(-1.5,1.5));ctx.scale(r(.3,2.4),r(.2,1.1))
      shape('M-16 0Q-3 -2 32 1Q2 .3 -16 0',i%4?'#fff6d823':'#17133742')
      ctx.restore()
    }
    shape('M1 408Q33 431 106 413C177 399 202 390 226 406Q282 391 354 357Q408 333 423 266Q419 355 353 374C213 458 109 415 4 438Z','#f8eeef31')
    shape('M3 409Q22 431 114 412Q194 383 213 401M329 363Q402 345 413 301M5 256L5 294Q9 302 10 308M412 131L403 150Q406 188 414 228','#fff0cb31',1.65)
    shape('M45 443Q205 405 280 398L246 422Q228 430 168 430Z','#11052f1c')
    for(let i=0;i<12;i++){
      const x=r(18,411)
      rect(x,1,r(.4,5),r(23,79),'#fffffe1e')
    }
    // A narrow white glint sits inside every broad reflection. Broken
    // creases near the gussets remain visible at a glancing angle.
    const soft=ctx.createLinearGradient(97,81,124,192)
    soft.addColorStop(0,'#8411071e')
    soft.addColorStop(.18,'#fff1dd15')
    soft.addColorStop(.25,'#fff0d334')
    soft.addColorStop(.61,'#fee3d517')
    soft.addColorStop(1,'#fff5e000')
    shape('M21 108Q54 100 93 100T139 104Q170 90 244 95L326 87Q358 112 294 115L172 141Q135 126 98 133Q72 132 51 119Z',soft)
    const folds=[
      'M3 384Q19 384 38 365L35 371Q54 354 59 336L47 361L21 389Z',
      'M319 414Q371 398 406 342L423 314Q407 357 374 394L361 401Z',
      'M103 116L106 92Q124 110 160 100Q132 106 129 115L113 114L109 123Z',
      'M7 178Q29 171 23 154L40 174L28 181Q13 199 14 221L14 188Z',
      'M379 204L391 198Q392 223 420 228L410 239Q402 239 396 219Z',
      'M52 436L79 427L145 416Q188 416 194 423L142 420L84 432Z'
    ]
    for(const p of folds){
      ctx.save();ctx.translate(1,2.3);shape(p,'#1506252a');ctx.restore()
      shape(p,'#ffefd824')
    }
    shape('M51 442Q28 425 4 410Q35 433 50 434L58 431L68 443Z','#15092c54')
    shape('M39 403Q29 382 8 382Q26 377 55 405L69 425L54 400Z','#e0eafa1e')
    for(const y of [250,316]){
      shape('M2 '+y+'q36 4 66 -.5q43 8 61 .5M314 '+y+'q45 -6 109 -1','#f3efcf7a',1.5)
    }
    rect(5,78,421,3,'#27144760')
    rect(6,81,417,1.1,'#f8fcc9a0')
    rect(0,0,430,3,'#f8fff57d')
    rect(0,487,430,9,'#fff7e632')
    for(let j=0;j<6;j++)rect(0,489+j*1.85,430,1.1,j%2?'#5a466532':'#fffbf591')
  }
  function rice(){
    rect(0,0,430,500,navy)
    for(const [y,h] of [[0,79],[451,49]]){
      rect(0,y,430,h,'#d6d0cc')
      for(let j=0;j<16;j++){
        rect(9+27*j,y,13,h,'#312971')
        rect(23+27*j,y,4,h,'#9792af')
      }
    }
    shape('M0 461L61 458L149 466L221 459L345 464L401 473L430 471L430 500H0Z','#ebe6dd')
    shape('M0 465L76 469L133 478L84 479L163 490L214 493L82 488L97 483Z','#ab978a9b')
    shape('M6 479L71 465L119 473L151 484L93 472L26 482Z','#fffdf69e')
    shape('M0 165H68V135L99 149Q56 103 88 79H347Q370 113 339 143L366 135V164H430V248H0Z','#e7ddd8')
    shape('M7 173H74V145L99 151Q65 112 95 79H338Q369 112 329 149L359 144V172H423V242H7Z',navy)
    shape('M16 182H414V233H16Z','#ddd6d8',1.9)
    ribbon()
    for(const [i,ch] of Array.from('玫瑰牌').entries()){
      imprint(ctx,ch,132+i*64,90,39,35,'#fdf1df','#fdddc0',1.03)
    }
    ctx.save()
    ctx.font='900 100px "Noto Sans CJK SC",sans-serif'
    ctx.translate(215,136)
    ctx.scale(.218,.188)
    ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.lineJoin='round';ctx.strokeStyle='#ffecdf';ctx.lineWidth=2.7
    ctx.strokeText('油酥米花糖',0,3)
    ctx.fillStyle='#ffe9d6';ctx.fillText('油酥米花糖',0,3)
    ctx.restore()
    text('江 津 米 花 糖',215,211,153,17,'#f5ede2',800)
    for(const [str,x] of [['江津',43],['特产',389]]){
      for(let i=0;i<2;i++){
        ctx.save();ctx.translate(x,102+32*i);ctx.scale(.37,.298)
        ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineJoin='round'
        ctx.font='900 100px "Noto Sans CJK SC",sans-serif'
        ctx.lineWidth=10;ctx.strokeStyle=white;ctx.strokeText(str[i],0,4)
        ctx.fillStyle='#b63726';ctx.fillText(str[i],0,4)
        ctx.restore()
      }
    }
    imprintSeals()
    grainStrip()
    shape('M338 341H373C384 341 384 358 373 358H338C326 358 326 341 338 341Z','#d1351f')
    text('玫瑰牌',355,349,42,13,'#fff6dd')
    text('净含量 400克（40克×10）',364,405,101,10,white,500)
    text('重庆市江津米花糖有限责任公司出品',107,438,179,11,white,500)
    rose()
    dot(296,428,10,10,'#e7e0cf')
    dot(296,428,8.6,8.6,navy)
    text('注',296,428,11,11,white,600)
    film()
  }
  sub('rice',430,500,rice)
  for(const pepper of [false,true]){
    sub(pepper?'pepper':'sweet',200,420,()=>cake(pepper))
    sub(pepper?'pepperLid':'sweetLid',100,48,()=>{
      rect(0,0,100,48,pepper?yellow:red)
      text('三江牌',50,14,43,10,pepper?umber:white)
      for(const [i,ch] of Array.from('合川桃片').entries())imprint(ctx,ch,13+19*i,21,18,19,pepper?umber:white)
    })
  }
  sub('code',79,35,()=>{
    rect(0,0,79,35,white)
    for(let i=4;i<77;i+=r(1.6,3.1))rect(i,5,r(.6,1.6),24,'#352820')
  })
  for(const rice of [false,true])sub(rice?'riceBack':'ingredients',100,84,()=>{
    rect(0,0,100,84,'#f4e6ca')
    const col=rice?navy:umber
    text(rice?'玫瑰牌米花糖':'三江牌合川桃片',50,12,81,11,col)
    rect(6,20,88,1,col)
    const lines=rice?['配料  糯米、白糖、花生仁','核桃仁、麦芽糖、黑芝麻','玫瑰糖、食用植物油']:['配料 糯米、白砂糖、核桃仁','开盒即食，食后封严','净含量 五十克']
    lines.push('生产日期见封口','请置于阴凉干燥处')
    lines.forEach((s,k)=>text(s,50,29+k*11,Math.min(86,s.length*7),7,col,500))
  })
}

card('pastry/grocer','三江牌合川桃片  玫瑰牌油酥米花糖',W,H,drawing)
