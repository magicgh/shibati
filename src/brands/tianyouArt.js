// The two characters join at a common horizontal. Coordinates follow the
// old local dairy's short red seal, with a square left shoulder.
export function tianyouSeal(ctx,x,y,w,h){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w/90,h/100)
  ctx.fillStyle='#ce004b'
  ctx.fill(new Path2D('M0 0H45C70 0 90 22 90 50S70 100 45 100 0 78 0 50Z'))
  ctx.strokeStyle='#fffbed'
  ctx.lineWidth=4.8
  ctx.lineCap='butt'
  ctx.lineJoin='round'
  ctx.stroke(new Path2D('M12 27H44 M6 40H81 M29 27C29 44 24 55 10 67 M28 43Q34 55 46 62 M61 24Q59 53 42 69 M56 49H74Q68 62 58 69 M55 50Q63 63 81 69'))
  ctx.restore()
}

const paper='#f6f4eb', cobalt='#08538a', blue='#056ea8'
function brush(ctx,W,H,w,h){
  ctx.save()
  ctx.scale(W/w,H/h)
  function oval(x,y,a,b,color,t=0){
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.ellipse(x,y,a,b,t,0,Math.PI*2)
    ctx.fill()
  }
  function path(d,c,width=0){
    const p=new Path2D(d)
    if(!width){ctx.fillStyle=c;ctx.fill(p)}
    else{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke(p)}
  }
  function rect(x,y,w,h,c){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
  }
  function grad(x,y,u,v,...stops){
    const b=ctx.createLinearGradient(x,y,u,v)
    for(let i=0;i<stops.length;i+=2)b.addColorStop(stops[i],stops[i+1])
    return b
  }
  // Only technical copy uses small movable-type lettering.
  function type(str,x,y,width,height,color,heavy=500,edge=0){
    ctx.save()
    ctx.translate(x,y)
    ctx.font=heavy+' 100px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.scale(width/Math.max(1,ctx.measureText(str).width),height/100)
    if(edge){ctx.strokeStyle=blue;ctx.lineWidth=edge;ctx.lineJoin='round';ctx.strokeText(str,0,3)}
    ctx.fillStyle=color;ctx.fillText(str,0,3)
    ctx.restore()
  }
  function wear(seed,count){
    let s=seed
    const r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
    for(let i=0;i<count;i++){
      rect(w*r(),h*r(),r()*.83+.23,r()*1.3+.38,i%3?'#53372318':'#fffeca29')
    }
    rect(0,0,w,h,grad(0,0,w,0,0,'#17242b33',.016,'#65747e15',.031,'#fffaff24',.053,'#fffdf800',.94,'#fffaf800',.962,'#3240450f',.988,'#fffdfa68',1,'#5c556022'))
    rect(0,0,w,h,grad(0,0,0,h,0,'#31708730',.009,'#fffcea1c',.023,'#795e4c0e',.043,'#ffeecc00',.95,'#37333900',.991,'#614a4334',1,'#493a3833'))
    for(let i=0;i<6;i++){
      const x=(i%3===0?r()*.19:1-r()*.19)*w,side=i%2?1:-1,y=side===1?0:h
      ctx.save();ctx.translate(x,y);ctx.scale(i%3===0?-1:1,side)
      path('M0 0L10 1 26 24 11 9Z','#72748019')
      path('M9 1L27 24 17 8Z','#fffced5e')
      ctx.restore()
    }
  }
  return {oval,path,rect,grad,type,wear}
}

// Irregular ripples and a crown above the meniscus. Front and back are
// printed from a single plate, including the strokes of the tall white title.
export function faceArt(ctx,W,H){
  const {oval,path,rect,grad,type,wear}=brush(ctx,W,H,280,490)
  rect(0,0,280,490,grad(16,55,218,474,0,'#07529f',.32,'#045dc7',.77,'#004cae',1,'#004798'))
  path('M-1 41Q134 120 281 40V-1H-1Z',paper)
  path('M-1 39Q137 119 281 38L281 56Q132 132 -1 56Z',grad(0,0,280,0,0,'#176da9',.47,'#003278',.72,'#04559a',1,'#189ab4'))
  path('M-1 55Q59 89 121 88L121 92Q44 85 -1 59Z','#eee6cb')
  path('M98 81Q173 93 281 46L281 52Q179 99 98 84Z','#f1e3b9')
  tianyouSeal(ctx,113,9.5,54,60)
  const title='M52 145L41 207H51 M62 189L42 253H61 M41 279H61 M65 160H98 M82 143V275Q82 283 89 283H99 M65 187V232Q65 245 72 245H91Q97 245 97 235V187 M119 144L116 175H158 M112 234H164 M139 142V283 M173 162H194Q197 261 173 282 M180 142V230Q180 247 186 255L198 282 M200 145H227L219 206H224Q229 206 229 213V275Q229 282 222 282H214 M206 146L202 282'
  ctx.lineCap='butt'
  ctx.lineJoin='miter'
  path(title,'#004f946d',5.9)
  path(title,'#fffef4',4.55)
  // Thin, condensed lettering keeps the two smaller lines clear on a
  // curved carton. An offset dark pass suggests ink spreading under white.
  ctx.save()
  ctx.translate(104,301)
  ctx.scale(1.11,1.17)
  const category='M0 1H16 M1 6L4 11 M15 5L11 11 M8 3Q8 15 0 19 M8 7Q10 17 16 19 M23 2H41M28 0V5 M36 0V5 M24 19V6H40V19 M24 18H40 M27 9L37 8 M27 12H37 M32 9V17 M32 12L27 16 M33 12L37 16 M46 3L55 1 M47 5L49 8 M51 4L52 8 M56 4L54 8 M47 10H55L51 13V18H48 M46 14L56 13 M59 0V17Q59 18 60 18H64V14'
  path(category,'#143c6873',1.95)
  path(category,'#fffdf5',1.27)
  ctx.restore()
  path('M72 338H89M191 338H208','#d4edf5',1)
  type('好牧场 好牛奶',140,338,95,15,'#e8f7fc',430)

  // Thin layers of refracted light around the splash. The two rings fade
  // towards the right and the front lip rolls under itself at the left.
  path('M-1 406Q139 388 281 405V491H-1Z',grad(0,390,6,496,0,'#fffdfa',.29,'#d2d1d7',.62,'#eee9e6',1,'#eae7e6'))
  path('M0 406Q133 387 280 405','#fffdfa',2)
  const ripple=ctx.createRadialGradient(131,417,2,131,417,137)
  ripple.addColorStop(0,'#81797f')
  ripple.addColorStop(.4,'#958e9b')
  ripple.addColorStop(.73,'#aea7b77c')
  ripple.addColorStop(1,'#ddd6d700')
  oval(136,418,131,23,ripple)
  path('M22 433C-16 401 106 392 237 404C153 403 31 397 22 433',grad(34,410,182,410,0,'#61586d2a',.15,'#fffdfa66',1,'#eee2d900'))
  path('M10 419C31 453 161 443 263 429C157 445 38 459 10 419',grad(27,416,243,408,0,'#fffefaad',.48,'#c7c4cb55',1,'#d2ced906'))
  path('M29 422C20 417 44 409 92 403C53 411 37 417 58 423C81 430 162 431 240 419Q71 451 29 422Z',grad(37,427,220,428,0,'#aaa2b3b6',.09,'#fffefa',.55,'#f8f7f5a3',1,'#fffdfa03'))
  path('M44 423C73 438 186 430 234 422Q109 447 44 423',grad(48,418,181,421,0,'#675d7365',.24,'#90899a4f',1,'#9388ac07'))
  const pool=ctx.createRadialGradient(140,416,2,140,416,84)
  pool.addColorStop(0,'#887b8f')
  pool.addColorStop(.65,'#aba4b2')
  pool.addColorStop(1,'#fffdf300')
  oval(141,417,92,16,pool)
  path('M39 371C67 391 71 391 74 382Q94 403 82 363C106 390 119 391 125 375Q143 402 181 367Q195 397 208 377C199 403 201 384 229 374C205 392 201 403 197 413C181 435 93 433 80 411Q68 388 39 371Z',grad(125,370,134,428,0,'#fffcf1',.39,'#edeaea',.67,'#aaa5b2',.9,'#e7e2e6',1,'#f7f4f0'))
  path('M81 363C106 391 118 391 125 375Q142 403 181 367Q195 397 208 377','#fffefb',2.1)
  path('M80 370Q92 397 124 396L89 404Z',grad(82,380,99,408,0,'#a69eb044',.55,'#fffdf95a',1,'#aea6b78a'))
  path('M126 379Q157 414 182 368Q172 390 191 395C165 419 150 404 126 379Z',grad(144,384,169,407,0,'#ffffff',.66,'#a89eac77',1,'#dad3d900'))
  path('M38 371C83 407 86 398 93 387Q113 409 134 395C163 410 175 408 196 385Q199 400 229 374C193 410 199 422 161 427C72 437 97 403 38 371Z',grad(75,410,195,395,0,'#dbd5dc',.2,'#fffef7',.42,'#e3dfdf',.72,'#f7f4f1',.82,'#d5d0d8',1,'#faf8f4'))
  path('M56 383Q81 405 93 387Q112 410 134 395Q159 409 182 398','#fffdf9',1.66)
  path('M84 408Q109 432 193 408Q169 432 102 421Z',grad(127,408,131,429,0,'#fffdfa00',.63,'#938a9980',1,'#f7f7f2'))
  for(const [x,y,r] of [[39,371,2.9],[74,382,2.5],[82,363,3],[125,375,2.8],[181,367,3.4],[208,377,3.5],[229,374,2.98],[93,387,2.7],[196,385,2.9]]){
    oval(x,y,r,r*1.25,grad(x-2,y+2,x+2,y-2,0,'#aaa6b8',.51,'#fffcf5',1,'#f8f4ed'),.47)
    oval(x+.5,y-1,r*.41,r*.31,'#fffdfa')
  }

  // Condensed weight line, drawn with a two-pass contour like the central
  // title. This also keeps it legible if the device has no Chinese fonts.
  ctx.save()
  ctx.translate(76.6,442)
  ctx.scale(.982,1.44)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  const net='M0 3L3 7 M3 11L0 17 M10 0L5 6 M9 2H15L12 6 M6 6H16V14H6 M4 10H18 M11 6V19H8 M22 7Q28 5 31 0Q34 5 40 7 M30 5L32 7 M25 9H37L33 12 M24 19V13H38V19 M24 18H38 M46 1H60V6H46Z M46 3.5H60 M44 8H62 M46 10H60V15H46Z M46 12H60 M53 10V19 M46 17H60 M44 19H62 M67 6V7 M67 14V15 M72 5C72 -1 79 0 79 5C79 10 72 12 72 18H79 M89 1H83V9C86 7 89 7 89 13C89 21 82 20 82 15 M96 1C100 1 100 18 96 18C92 18 92 1 96 1Z M111 0V2 M104 3H119 M107 5H117V8H107Z M104 13V10H119V13 M116 11L104 13 M105 16L117 14 M110 13V18H118V16 M128 1L123 3 M126 3Q127 14 122 18 M121 8H135 M132 1V19'
  path(net,blue,4.2)
  path(net,'#fffdf8',1.46)
  ctx.restore()
  wear(422,1100)
  ctx.restore()
}


function sideArt(ctx,W,H){
  const {rect,grad,type,path,wear}=brush(ctx,W,H,240,288)
  rect(0,0,240,288,paper)
  for(let i=0;i<2;i++){
    ctx.save();ctx.translate(i*120,0)
    rect(1,0,118,288,grad(0,0,0,288,0,'#cdd3d9',.19,'#fffef3',.8,'#f3efe5',1,'#dfdfdd'))
    path('M1 0L53 63Q60 71 67 63L119 0Z','#7d859154')
    path('M0 0Q55 56 59 62L120 0Z','#e0e0de')
    path('M-1 0L55 57Q60 62 65 57L120 0Z',paper)
    if(i){
      tianyouSeal(ctx,52,66,16,18)
      type('天 友 纯 牛 奶',60,95,84,12,cobalt,800)
      const notes=['配料  生牛乳','产品类别  灭菌乳','净含量  250毫升','生产日期见盒顶','请置于阴凉干燥处','开启后请尽快饮用']
      for(const [n,line] of notes.entries())type(line,14+line.length*4.2,114+n*12,line.length*8.4,9.1,cobalt)
      rect(14,183,92,1.2,cobalt)
      type('重庆市天友乳品二厂有限公司',60,194,93,8,cobalt,700)
      type('产地  重庆',60,206,46,8,cobalt)
      // Short and tall guard strokes on the flexo-print side panel.
      rect(11,217,98,55,'#fffdf3')
      let x=15
      for(const s of '1112331131212123131241111232211312422211131112112331132111'){
        rect(x,220,+s*.48,x<19||x>99?41:37,'#142737')
        x+=+s*.48+.71
      }
      type('天  友  乳  业',60,265,63,6.9,cobalt)
    }else{
      type('纯 牛 奶',60,78,68,15,blue,800)
      type('营养成分表',60,102,71,13,cobalt,700)
      rect(12,114,96,104,blue)
      type('项 目',30,125,23,9,paper,600)
      type('每100毫升',80,125,41,8,paper,600)
      rect(15,132,90,.97,paper)
      for(const [n,[name,value]] of [['能量','269千焦'],['蛋白质','3.0克'],['脂肪','3.6克'],['碳水化合物','5.0克']].entries()){
        type(name,19+name.length*4,146+18*n,name.length*8,10,paper)
        type(value,84,146+18*n,value.length*7.2,10,paper)
      }
      type('非脂乳固体≥8.1%',60,231,90,10,blue)
      type('请将空盒投入垃圾箱',60,265,91,9,cobalt)
      rect(14,248,92,.9,cobalt)
    }
    ctx.restore()
  }
  wear(179,615)
  ctx.restore()
}

export function lidArt(ctx,W,H){
  const {rect,type,grad,wear}=brush(ctx,W,H,160,96)
  rect(0,0,160,96,grad(0,0,0,96,0,'#e5e3d8',.5,'#fffdef',1,'#e4e1de'))
  rect(0,49,160,4,'#ababa9')
  for(let i=0;i<6;i++)rect(0,51+i*1.48,160,.68,i%2?'#faf4e6':'#dbd3ca')
  type('生产批次',52,16,47,10,cobalt,600)
  type('请在此处插入吸管',91,72,73,9,blue)
  const digits={
    '0':[14,17,19,21,25,17,14],'8':[14,17,17,14,17,17,14],
    '1':[4,12,4,4,4,4,14],'7':[31,1,2,4,8,8,8],
    '6':[6,8,16,30,17,17,14],'2':[14,17,1,2,4,8,31],
    '3':[30,1,1,14,1,1,30],':':[0,4,4,0,4,4,0]
  }
  const batch='01  07:28  36'
  for(let n=0;n<batch.length;n++){
    const mask=digits[batch[n]]
    if(!mask)continue
    for(let k=0;k<7;k++)for(let j=0;j<5;j++){
      if(mask[k]&(1<<j))rect(23+(n*6.17+4-j)*1.38,25+k*1.5,1.22,1.15,(n+j+k)%5?'#3c4143':'#858886')
    }
  }
  wear(247,80)
  ctx.restore()
}


// A small cutout beside the side panels simulates the clear, crimped straw
// sleeve. Its ink lines up with the package underneath, without a transparent
// material, a second render pass or a second full-size copy of the label.
export const sleeve={
  plateWidth:272, panelWidth:224, width:40, start:-.064, end:.966, radius:.077,
  point:(u,v)=>[.278-.68*u+.94*v,.902-.88*u-.242*v]
}

export function sideAndFilm(ctx,W,H){
  const {panelWidth,width,start,end,radius,point}=sleeve
  const x0=W-width
  sideArt(ctx,panelWidth,H)
  ctx.save()
  ctx.translate(x0,0)
  ctx.beginPath()
  ctx.rect(0,0,width,H)
  ctx.clip()
  // Map the rear panel coordinates onto the plane of the tilted sleeve.
  const project=(s,t)=>{
    const [x,y]=point(start+(end-start)*t,radius*(1-2*s))
    return [.5-x/.914,1-y/.984]
  }
  const [e,f]=project(0,0),[x1,y1]=project(1,0),[x2,y2]=project(0,1)
  const a=x1-e,b=y1-f,c=x2-e,d=y2-f,det=a*d-b*c
  ctx.save()
  ctx.transform(width*d/det,-H*b/det,-width*c/det,H*a/det,
    width*(c*f-d*e)/det,H*(b*e-a*f)/det)
  faceArt(ctx,1,1)
  ctx.restore()
  const {rect,path,grad}=brush(ctx,width,H,40,264)
  rect(0,0,40,264,grad(0,0,40,0,0,'#12416a43',.07,'#ebf8ff52',.21,'#edf4f72d',.42,'#cee6ee2b',
    .54,'#ffffff85',.65,'#12364260',.87,'#043d6064',.94,'#0d283859',1,'#f4ffff83'))
  rect(2,9,17,88,grad(2,0,19,0,0,'#0f2f4544',.4,'#15487079',.86,'#152e3d66',1,'#3c585501'))
  rect(18,9,21,250,grad(18,0,39,0,0,'#184d6f00',.26,'#15427080',.58,'#1221356b',1,'#284f6401'))
  // Heat-sealed plastic ends and the open side below the short leg. The
  // weld runs almost to the foot of the long leg, at a slight rake.
  for(let row=0;row<88;row++){
    const y=row*3+.5,w=row<2||row>84?40:row<29?5:22
    const extent=w+1.13*Math.cos(row*.57),twist=Math.sin(row*.41)
    ctx.save()
    ctx.translate(0,y)
    ctx.rotate(twist*.036)
    rect(0,0,extent,1.21+.24*twist,row%5?'#f4ffff45':'#faffff97')
    rect(0,1.59,extent-.73,.94,'#05588248')
    if(w<40)rect(37,-.07,3,1.12,'#efffffb4')
    ctx.restore()
  }
  path('M0 82L6 114 9 104 4 99Z M7 108L6 132 10 124Z M0 154L18 143 4 158Z M0 241L21 257 5 246Z M13 176L11 157 15 177 6 220Z','#75b7d679')
  path('M0 98L12 103 16 120 8 105Z M0 158L18 143 8 155Z M1 241L24 256 6 241Z M11 156L13 175 8 189 14 176Z','#faffff87')
  path('M2 8L4 39 1 23Z M1 71L6 62 2 82Z M19 71L24 123 17 94Z M0 146L19 129 24 128 10 137Z M19 202L24 187 17 200Z M18 250L24 242 34 244 23 245Z','#faffffa3')
  path('M0 146L16 135 24 128 16 138Z M14 91L19 85 21 102Z M10 108L24 105 17 109Z M1 185L17 161 5 181Z M18 245L8 252 4 260Z','#0836645f')
  path('M1 13L1.5 84 M16 13L17 84 11 104 M22 120Q18 155 21 178 M39 69Q35 89 39 136 M20 205L21 242','#f5ffffa2',1.37)
  ctx.restore()
  ctx.restore()
}
