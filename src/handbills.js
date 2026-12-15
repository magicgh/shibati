import { clinicArt, clinicSite, pasteClinic } from './clinicHandbills.js'
import { wearCard } from './wallMasks.js'
import { jot } from './handwriting.js'
import { rng, M, clamp, min, max, cos, sin, mix, floor, tint, abs, stride } from './math.js'
import { addCard, cardUV } from './inkAtlas.js'
import { wallAds } from './smallAds.js'

const path = (c,d,color,width=0)=>{
  const shape=new Path2D(d)
  if(width){
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke(shape)
  }else{
    c.fillStyle=color
    c.fill(shape)
  }
}

function hand(c,r,text,x,y,width,height,color,weight=7){
  const nib=height>50?'paint':'pen'
  jot(c,text,x,y,width,height,color,nib,Math.floor(r(3119,978031)),weight*.00105)
}

const font = '"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
function type(c,s,x,y,w,h,col,weight=600,fit=false){
  c.save()
  c.fillStyle=col
  c.font=weight+' 48px '+font
  c.textBaseline='alphabetic'
  c.translate(x,y)
  c.scale(w/(fit?c.measureText(s).width:48*s.length),h/48)
  c.fillText(s,0,40)
  c.restore()
}

function rect(c,x,y,w,h,col){
  c.fillStyle=col
  c.fillRect(x,y,w,h)
}

function ring(c,x,y,r,col,line){
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  if(line){
    c.strokeStyle=col
    c.lineWidth=line
    c.stroke()
  }else{
    c.fillStyle=col
    c.fill()
  }
}

// One-ink duplicated flyer. The stubs along its foot are cut on the wall,
// so some of them carry away the last part of the printing.
function appliance(c,r) {
  const blue='#224674', paper='#e3dfcf'
  rect(c,0,0,256,344,paper)
  c.strokeStyle=blue;c.lineWidth=1.9;c.strokeRect(9,9,238,262)
  rect(c,15,15,226,25,blue)
  type(c,'十八梯便民服务',30,19,196,15,paper)
  hand(c,r,'家电维修',14,48,228,61,blue,9.1,.17)
  rect(c,15,115,226,3,blue)
  rect(c,15,121,226,1,blue)
  // Television with telescoping aerial, perforated speaker and channel dial.
  path(c,'M27 129L54 147L82 133M27 196V204M96 196V204',blue,3.5)
  path(c,'M22 146Q17 146 17 151L18 194Q18 199 23 199H97Q102 199 102 194V151Q102 146 97 146Z',blue)
  path(c,'M26 156C32 151 68 151 74 155C79 159 79 186 73 190C65 194 31 194 26 190C22 186 22 160 26 156Z',paper)
  path(c,'M28 174Q27 160 37 158M84 178H96M84 182H96M84 186H96M84 190H96',paper,1.8)
  for(const y of [156,169]){
    ring(c,90,y,4.8,paper)
    path(c,'M87 '+(y+2)+'l6 -4',blue,1.4)
  }
  type(c,'彩电　冰箱',110,134,126,25,blue,900)
  type(c,'空调　音响',110,167,125,24,blue,900)
  type(c,'洗衣机　热水器　电风扇',16,210,223,19,blue,800)
  rect(c,14,234,228,31,blue)
  type(c,'附近可上门',25,238,204,21,paper)
  for(let i=0;i<8;i++){
    const x=10+i*29.5
    for(let y=277;y<344;y+=5)rect(c,x,y,.8,3,'#4e637c')
    for(const [j,t] of Array.from('张师傅').entries())type(c,t,x+7,278+j*16,15,14,blue)
    rect(c,x+6,327,17,1.2,blue)
    type(c,'维修',x+5,331,19,9,blue)
  }
}

function rent(c,r) {
  const pencil='#2c2826', biro='#213956', red='#a04434'
  rect(c,0,0,256,344,'#e5d9bd')
  // Re-used exercise paper with a few narrow rings pulled out.
  for(let i=0;i<17;i++)rect(c,7,i*19+16,249,.74,'#577e995b')
  rect(c,26,0,.88,344,'#a235365c')
  for(let y=20;y<335;y+=26){
    ring(c,5,y,3.2,'#7f745e')
    ring(c,5,y+.8,2.6,'#49473e')
    path(c,'M5 '+y+'l-6 -1', '#554936',1.1)
  }
  hand(c,r,'房屋出租',17,21,230,68,pencil,7,1.03)
  path(c,'M19 103Q98 91 243 94M35 106Q105 99 226 98',red,1.9)
  hand(c,r,'一室一厅',40,122,176,42,biro,6.7,1.47)
  hand(c,r,'有水电',38,177,109,45,biro,6.1,1.23)
  hand(c,r,'面议',146,218,74,36,pencil,6.2,1.4)
  path(c,'M218 214C236 219 227 248 207 256Q133 276 141 236Q149 213 213 214',red,1.9)
  path(c,'M92 274Q128 270 181 268',biro,1.1)
  hand(c,r,'看房上楼',32,279,151,37,biro,6.7,1.1)
  path(c,'M194 299Q214 304 235 285L222 287M235 285L231 301M198 302Q222 305 232 291',biro,2.8)

}

// Tiny woodcut of the river and the old rooftops for a neighbourhood paper.
function river(c,r) {
  const ink='#5d5849', sky='#b9b3a1'
  c.save()
  c.beginPath();c.rect(14,85,136,70);c.clip()
  rect(c,14,85,136,70,sky)
  path(c,'M12 110L35 104L51 108L75 94L92 99L120 93L151 111V127H12Z','#918e7f')
  for(let x=18;x<155;){
    const roof=r(99,117),w=r(3,13)
    rect(c,x,roof,w,126-roof,'#7c7868')
    for(let y=roof+2;y<124;y+=2.9)rect(c,x+1,y,w*.56,.8,sky)
    x+=w+.6
  }
  for(let i=0;i<62;i++)rect(c,r(10,148),r(128,154),r(3,23),r(.22,.91),'#736e605c')
  path(c,'M17 122L146 116M39 121L38 133M89 119L89 127M134 116L135 125',ink,2.3)
  path(c,'M19 122L38 112L57 120L90 108L125 116L136 112L150 116',ink,1.3)
  for(let x=21;x<148;x+=3.7)rect(c,x,118-(x-20)*.05,1,4,ink)
  for(let x=10;x<75;x+=15){
    const y=r(130,136)
    rect(c,x,y,18,155-y,'#887c69')
    path(c,'M'+(x-2)+' '+y+'l8 -6l14 4l-5 4h-18Z',ink)
    rect(c,x+3,y+5,4,6,'#4d4a40')
    rect(c,x+9,y+5,4,6,'#4d4a40')
  }
  path(c,'M85 137H118L114 141H89ZM95 133H109V137H95ZM102 129H105V133H102Z',ink)
  path(c,'M89 143H118M104 146H128',ink,.8)
  // Three crossing screens of ink dots give the small picture a print texture.
  for(let x=14;x<152;x+=2.8)for(let y=85;y<155;y+=2.3)rect(c,x+(y%2),y,1.23,1.17,'#4b473969')
  c.restore()
}

function news(c,r) {
  const ink='#454338', red='#863f34'
  rect(c,0,0,256,344,'#c9bfa8')
  hand(c,r,'山城小报',8,7,139,34,ink,8,.7)
  type(c,'渝中街坊简讯',168,10,78,11,red,700)
  type(c,'十八梯　　生活版',168,28,77,8,ink,500)
  rect(c,8,45,240,2,red)
  rect(c,8,49,240,.72,red)
  type(c,'老巷子里话家常',14,56,222,22,ink,800)
  river(c,r)
  const text='一早又有人上梯坎买菜了，茶馆陆续来了街坊。黄葛树下，几位婆婆把竹椅挪到太阳底下，边择菜边摆龙门阵。坡下卖菜的担子穿过小巷，今天新到的豌豆尖格外嫩。街角摆摊的老师傅笑着说，忙完还要去接孙儿放学。' +
    '早晨把桌椅摆到门口，巷子里的茶客们就坐下了。有人拎着菜篓，有人夹了几张报纸，眼镜搁在茶碗边上，转眼一碗茶就掺了好几次水。小小的茶馆里，老街坊们有说不完的家常。院里修鞋的老张，补起鞋来又快又好。这两天太阳出来了，铺子里人来人往，大家都赶着把换季的衣裳晾干收好。' +
    '风里的竹帘轻轻摇晃，一只花猫卧在屋檐下打着盹。春天还没过完，梯坎上的黄叶已落了满地。黄葛树新长出来的嫩叶，在阳光下闪着红褐色的光。沿着石梯朝下走，远处的江水在屋顶之间露出来一小截。不时有轮船的汽笛声传过来，听起来比窗外的叫卖声还要亲切。' +
    '小时候常跟外婆到街上买东西，经过的小面馆门口总摆着一排高高低低的板凳。读书的时候，每天一早都要在这里吃一碗小面，卖面的嬢嬢记得我们每个人的口味。我喜欢多加葱花，弟弟喜欢多放青菜。离开这里好多年，再回来时嬢嬢还是一眼认出了我。' +
    '雨过天晴，街坊们把后院的花盆搬到阳台上，有茉莉，也有三角梅，来串门的小朋友总爱用小水壶给花浇水。门口的收音机里正放着川剧，老人们一边打着拍子，一边给新栽的花松土。住在楼上的王婆婆告诉我们，等到夏天，开满了花的院子会更热闹。' +
    '失物招领　有街坊在梯坎口拾到蓝布提包一个，内有儿童课本和文具，请失主到巷口茶馆认领。便民服务　每周日上午，修伞、磨刀和补鞋的师傅到院坝集中摆摊，遇雨移至屋檐下。邻里互助　院子里新添了两把竹椅，街坊们可以坐下来歇歇脚。'
  let j=0
  const column=(x,y,letters,lines)=>{
    for(let row=0;row<lines;row++){
      const count=row===lines-1?floor(letters*.62):letters
      const s=text.slice(j,j+count)
      j=(j+count)%text.length
      type(c,s,x,y+row*6.6,5.63*count,5.9,ink,400)
    }
  }
  column(156,85,16,11)
  column(13,163,20,10);column(133,163,20,10)
  rect(c,128,161,.7,70,'#766e5c')
  rect(c,12,231,234,1.6,ink)
  type(c,'下半城的春天',12,239,129,16,ink,750)
  column(12,262,23,12)
  rect(c,148,239,97,94,'#595344')
  rect(c,150,241,93,90,'#ccc4b1')
  type(c,'便民栏',154,246,84,17,red,700)
  j=text.indexOf('失物招领')
  column(155,270,15,9)
}

function porter(c,r) {
  const red='#88352e',ink='#5a3630'
  rect(c,0,0,256,344,'#ca9e89')
  rect(c,14,13,228,2,red)
  type(c,'山城棒棒',49,21,151,22,ink)
  hand(c,r,'搬家',21,47,214,95,red,8.3,.47)
  rect(c,17,153,222,3,red)
  type(c,'挑货　抬家具',26,165,204,30,ink,850)
  // Two wicker baskets on a curved bamboo pole.
  path(c,'M27 222Q131 195 230 214',ink,4.8)
  for(const x of [55,200]){
    c.save();c.translate(x,215)
    path(c,'M-24 28L-18 53H17L25 28Z',ink,2.6)
    path(c,'M-24 28L0 -2L25 28M-21 36H21M-20 43H20M-20 49H20',ink,1.8)
    for(let i=-2;i<=2;i++)path(c,'M'+i*8+' 29L'+i*6+' 53',ink,1.23)
    c.restore()
  }
  type(c,'当面议价',85,235,85,21,red,800)
  rect(c,13,281,230,37,red)
  type(c,'梯坎口找老陈',22,287,212,23,'#ddb197',800)
  rect(c,13,325,230,1.6,red)
}

function salvage(c,r){
  const blue='#2b3f50', red='#992f20'
  rect(c,0,0,256,344,'#c6b789')
  type(c,'流动收购',43,12,171,21,blue,700)
  hand(c,r,'收旧',18,35,217,88,red,9,.55)
  type(c,'废纸　书报　空瓶',19,133,220,24,blue,900)
  type(c,'旧电器　旧家具',22,168,211,26,blue,700)
  // Transistor radio with slotted leather front and tuning scale.
  path(c,'M56 276V220H199V276ZM82 219V207H172V219M150 223V274M80 220L25 196',blue,3.6)
  path(c,'M156 228H194V242H156ZM171 229V242',blue,1.81)
  for(let y=227;y<272;y+=5)path(c,'M64 '+y+'h78',blue,1.9)
  for(let x=160;x<193;x+=4)rect(c,x,228,.9,x%8?4:8,blue)
  ring(c,164,259,9,blue,2.7);ring(c,187,259,8,blue,2.7)
  type(c,'公平过秤',61,295,136,24,red,700)
  rect(c,21,284,214,2,red);rect(c,22,326,212,2,red)
}

function parasol(c,r){
  const green='#284e40'
  rect(c,0,0,256,344,'#b6bca8')
  type(c,'配钥匙　补皮鞋',22,16,212,20,green,700)
  hand(c,r,'修伞',28,41,197,82,green,8,.73)
  c.save();c.translate(124,195);c.rotate(.35)
  path(c,'M-93 0C-75 -77 71 -78 93 0Q72 -16 47 0Q25 -18 0 0Q-25 -18 -47 0Q-70 -18 -93 0',green,3.6)
  path(c,'M-47 0Q-40 -48 0 -58Q38 -46 47 0M0 -67V65Q-16 93 -29 66',green,3.6)
  path(c,'M-93 0Q-72 -56 0 -56Q-39 -43 -47 0Q-70 -17 -93 0ZM0 -56Q39 -43 47 0Q22 -15 0 0Z',green)
  c.restore()
  path(c,'M23 287L234 283L234 324L22 330Z',green,1.9)
  type(c,'晴雨伞　换伞骨',32,294,192,24,green,750)
}

// Folds were in the sheet before it was pasted up. Water follows the edges
// and the vertical wrinkles. Draw this once at packing time, never per frame.
function patina(c,r,old){
  const dry=old?1:.85
  c.save()
  for(let i=0;i<17;i++){
    const x=r(-30,279),y=r(-56,395),d=r(27,112)
    const stain=c.createRadialGradient(x,y,0,x,y,d)
    stain.addColorStop(0,'#70532e28')
    stain.addColorStop(1,'#bb934200')
    rect(c,x-d,y-d,d*2,d*2,stain)
  }
  // Diffuse stains and ragged tide marks from the paper wicking up water.
  for(let i=0;i<25;i++){
    const x=r(-10,266),y=r()<.55?r(-41,6):r(334,364)
    const d=r(3,25),h=r(1.1,3.4)*d
    c.save()
    c.translate(x,y)
    c.scale(1,h/d)
    c.beginPath()
    const phase=r(0,7)
    for(let j=0;j<=48;j++){
      const angle=j*Math.PI/24
      const a=d*(1+sin(angle*3+phase)*.19+cos(angle*7+phase)*.12+r(-.053,.078))
      c.lineTo(a*cos(angle),a*sin(angle))
    }
    c.closePath()
    const stain=c.createRadialGradient(0,0,0,0,0,d*1.19)
    stain.addColorStop(0,'#754a2341');stain.addColorStop(.8,'#7353261e');stain.addColorStop(1,'#80553112')
    c.fillStyle=stain;c.fill()
    c.strokeStyle='#653f2322';c.lineWidth=.61;c.stroke()
    c.restore()
  }
  for(let i=0;i<5;i++){
    c.save()
    const side=i<2
    c.translate(side?0:256,0)
    if(!side)c.scale(-1,1)
    const y0=r(-90,230),w=r(1.4,9.3),height=r(48,210)
    c.beginPath()
    c.moveTo(0,y0)
    for(let j=1;j<=21;j++){
      const x=w*(.95+sin(j*2.41)*.15+r(-.24,.25))*sin(j*Math.PI/21)
      c.lineTo(x,y0+height*j/21)
    }
    c.fillStyle='#6d502339';c.fill()
    c.restore()
  }
  // Worn horizontal fold and weak registered lines left by a misfed roller.
  const y=r(147,179),slant=r(-5,5)
  for(const [dy,col,w] of [[0,'#8056353b',2],[1.4,'#fffaea96',.8],[-1.8,'#66402533',.5]]){
    c.beginPath();c.moveTo(0,y+dy)
    c.quadraticCurveTo(98,y+dy+slant*.57,256,y+dy+slant)
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  for(let i=0;i<7;i++){
    const x=r(-25,270)
    c.beginPath()
    c.moveTo(x,0)
    c.quadraticCurveTo(x+r(-3,3),182,x+r(-5,4),344)
    c.lineWidth=i===0?2.45:.56
    c.strokeStyle=i%2?'#fcf4dd4d':'#50301024'
    c.stroke()
  }
  // Fine paper fibres and dry spots inside the ink.
  for(let i=0;i<3840;i++){
    const x=r(0,256),y=r(0,344)
    c.globalAlpha=r(.05,.47)*dry
    rect(c,x,y,r(.38,1.48),r(.38,1.43),i%3?'#fff5d2':'#4e351e')
  }
  c.globalAlpha=1
  c.restore()
}

const pages=[
  ['家电维修',0xe9e6d9,0x163b76,appliance],
  ['房屋出租',0xe5d9bd,0x2c2826,rent],
  ['山城小报',0xc9bfa8,0x454338,news],
  ['搬家',0xd79e85,0x933427,porter],
  ['收旧',0xd2bd82,0x992f20,salvage],
  ['修伞',0xb2c6ae,0x284e40,parasol],
  ...clinicArt({path,type,rect}),
].map(([label,bg,fg,draw,edition=''],i)=>{
  const key='handbill-'+label+edition
  const widthPx=edition?320:256,heightPx=edition?430:344
  const paint=(c,w,h)=>{
    const r=rng(471991+i*1479)
    c.save()
    c.scale(w/256,h/344)
    draw(c,r)
    patina(c,r,i===2||i===4)
    c.restore()
  }
  addCard(key,widthPx,heightPx,paint)
  return {key,label,kind:'handbill',bg,fg,w:.24,h:.323,widthPx,heightPx,paint}
})

// Boards built before packing store the integer index in u. Later district
// batches can sample the registered page directly via their existing atlas.
function sheetUV(w,page) {
  const p=pages[page]
  if(w.printed)return cardUV(w.printed,p.key)
  let id=w.labels.indexOf(p)
  if(id<0)id=w.labels.push(p)-1
  return [id+.001,.001,.998,.998]
}

function shreds(f,r,x,y,width,height) {
  // The torn backing and glue occupy the perimeter of an older sheet. Shreds
  // remain where the paste was thickest, leaving a gap in the middle.
  const n=floor(r(7,13))
  const dx=r(-.076,.076),side=r()<.5?-1:1
  for(let i=0;i<n;i++){
    const top=i%3===0
    const u=x+width*(top?r(-.4,.36):r(.37,.482)*side*(i%4?-1:1))
    const v=y+height*(top?r(.36,.446):r(-.38,.39))
    const h=r(.016,top?.083:.166)*height,b=r(.012,top?.115:.064)*width
    const z=-.0007-i*.000149
    const col=i%3?tint(0xc7b99a,r(.72,1.09)):0x978d75
    wearCard(f,u,v,z,b*2.15,h*1.037,M.wallFlake,col,r(.55,.89),dx*h)
    if(r()<.68)wearCard(f,u+b*r(-.45,.85),v+h*.438,z-.00019,
      b*1.91,h*.297,M.wallFlake,0xd1c49b,.77,dx*h*.21)
  }
}

// Draw the page's four original UVs, including on diagonally torn patches.
// This keeps the lines of type on either side of a rip on the same baseline.
function fragment(f,points,uv,atlas,light){
  const [a,b,c,d]=points.map(q=>f.at(...q))
  const cell=f.w.cell(.5*(a[0]+c[0]),.5*(a[2]+c[2])),k=cell.n
  f.w.emit(a,b,c,d,M.sticker,0xffffff,light,[0,0,1,1])
  for(let i=0;i<4;i++){
    const p=k+i*stride
    cell.buffer[p+6]=atlas[0]+uv[i][0]*atlas[2]
    cell.buffer[p+7]=atlas[1]+uv[i][1]*atlas[3]
  }
}

// The folded corner rolls along a diagonal axis, with its projection shortening
// as it lifts away from the wall. Curvature and z offset are in metres.
function sheet(f,r,kind,x,y,width,base,angle,aged){
  const atlas=sheetUV(f.w,kind)
  if(!atlas)return
  const height=width*344/256,cs=cos(angle),sn=sin(angle)
  const light=aged?r(.39,.66):r(.72,.959)
  const side=r()<.5,turn=aged?r(.04,.14):r(.93,2.03)
  const span=min(aged?.006:.04,width*r(.12,.215)),radius=span/turn
  const loose=kind===0&&!aged
  const waviness=aged?.00027:.00061
  const paper=pages[kind].bg
  const pt=(u,v,z=0)=>{
    let a=(u-.5)*width,b=(v-.5)*height
    const d=max(0,span-((side?u:1-u)*width*.72+v*height*.694))
    const bend=d/radius
    const lift=d-radius*sin(bend)
    a+=(side?.72:-.72)*lift
    b+=.694*lift
    const curl=radius*(1-cos(bend))
    const wrinkle=(sin(v*12+u*8)+.63*cos(u*22+v*8))*waviness
    return [x+a*cs-b*sn,y+a*sn+b*cs,-base-curl+wrinkle-z]
  }
  const columns=loose?[0,.038,.154,.269,.384,.499,.614,.729,.844,.96,1]:
    aged?[0,.109,.15,.22,.365,.39,.54,.64,.73,.78,.9,1]:[0,.062,.153,.48,.56,.81,.936,1]
  const split=r(.24,.72),cut=r(.19,.61),mark=r(-.42,.48)
  const lostTop=aged&&r()<.635
  const tear=u=>clamp(cut+sin(12*u+split*6)*.061+(u-split)*mark+r(-.084,.075),.003,.851)
  const edge=columns.map(u=>aged?tear(u):r(.001,.013))
  const tabs=columns.map(()=>r()<.37)
  if(aged&&kind===2){
    // A wet newsprint tear pulls around the printed columns before fraying.
    // Preserve the larger undulations and break up long, pointed spikes.
    const fray=rng(floor(split*819091))
    const rim=edge.map((h,i)=>.54*h+.23*(edge[i-1]??h)+.23*(edge[i+1]??h))
    for(let i=rim.length-1;i>0;i--){
      const a=columns[i-1],b=columns[i]
      edge[i]=rim[i]
      const n=max(1,Math.round((b-a)*33))
      for(let j=n-1;j>0;j--){
        const t=j/n
        columns.splice(i,0,mix(a,b,t))
        edge.splice(i,0,clamp(mix(rim[i-1],rim[i],t*t*(3-2*t))+fray(-.008,.013),.003,.851))
      }
    }
    edge[0]=rim[0]
  }
  for(let i=1;i<columns.length;i++){
    const tab=loose&&i>1&&i<columns.length-1
    const l=columns[i-1],rr=columns[i]
    const missing=tab&&tabs[i]
    const l0=missing?r(.18,.203):lostTop?.001:edge[i-1]
    const r0=missing?r(.172,.207):lostTop?.001:edge[i]
    const top0=lostTop?1-edge[i-1]:1,top1=lostTop?1-edge[i]:1
    const rows=aged?[]:loose?[.213,.54]:[.05,.215,.52]
    const lightEdge=aged?.63:.85
    const low=[l+(tab?.0029:0),l0],high=[rr-(tab?.0029:0),r0]
    const left=pt(...low),right=pt(...high)
    const rim=aged?.0021:.0014
    const lower=(q,h)=>[q[0],q[1]-h,q[2]+.00023]
    // Paper fibre line on the torn edge and a small ochre contact shadow.
    const a=lower(left,rim*.54),b=lower(right,rim)
    f.face(a,b,right,left,M.cloth,tint(paper,1.04),light)
    const shadow=q=>[q[0]+.0016,q[1]-.0018-.37*max(0,-base-q[2]),-base+.00128]
    f.face(shadow(a),shadow(b),b,a,M.render,0x645339,[.45,.47,.79,.78])
    if(lostTop){
      const topL=pt(l,top0),topR=pt(rr,top1)
      f.face(topL,topR,lower(topR,-.0014),lower(topL,-.00062),M.cloth,paper,light*.92)
    }
    let lo=low,hi=high
    for(let j=0;j<=rows.length;j++){
      const upL=[l,rows[j]??top0],upR=[rr,rows[j]??top1]
      const loShade=j===0?lightEdge:1,hiShade=j===rows.length?.94:1
      const ls=l===0?.92:1,rs=rr===1?.92:1
      const uv=[lo,hi,upR,upL]
      const shade=[light*loShade*ls,light*loShade*rs,light*hiShade*rs,light*hiShade*ls]
      fragment(f,uv.map(q=>pt(...q)),uv,atlas,shade)
      lo=upL;hi=upR
    }
  }
  if(!aged)f.w.detail(3,()=>{
    if(kind===1||r()<.34){
      const mixed=r()<.5?0xb8aa7e:0xd1bb82
      for(const x of [.086,.821]){
        const a=x+r(-.023,.022),b=a+r(.081,.118)
        f.face(pt(a,.941,.0013),pt(b,.927,.0013),pt(b+.02,1.052,.0013),
          pt(a+.015,1.041,.0013),M.cloth,mixed,[.78,.89,.93,.72])
        f.face(pt(a,.951,.0015),pt(b,.943,.0015),pt(b,.96,.0015),
          pt(a,.957,.0015),M.plain,0xaea27e,.89)
      }
    }
  })
}

// Local origin is at ground level in the centre of a blank area facing -z.
// No use of World.random, lights, barriers or time-dependent allocations.
export function billWall(f,width,height,seed=22,subject){
  if(width<.27||height<.32)return
  const site=clinicSite(f,width,height)
  // The two plain side walls have no drain or window trim at this height.
  // Return the paper stack to the wall under the 19 mm weathering envelope.
  if(site)f=f.child(0,0,.0183)
  const r=rng(Math.imul(seed^0x24120a,0x5bd1e995))
  const maxWidth=min(.391,width*.687,height*.557)
  const band=min(width,1.83)
  const start=clamp((width-band)*r(-.34,.34),-.71,.71)
  const y=min(1.247,height*.585)+min(.091,height*.058)*r(-1,1)
  const level=(y,w)=>clamp(y,w*.85,height-w*.85)
  const place=(x,w)=>clamp(x,w*.68-width*.5,width*.5-w*.68)
  const n=width<.61?1:width<1.14?2:r()<.43?3:r()<.52?4:2
  const q=band/n
  const titles=[0,1,3,4,5]
  for(let i=titles.length-1;i>0;i--){
    const j=floor(r(0,i+1))
    ;[titles[j],titles[i]]=[titles[i],titles[j]]
  }
  f.w.detail(2,()=>{
    if(!site)wallAds(f,width,height,seed)
    const main=subject??(r()<.52?0:1)
    const others=titles.filter(t=>t!==main)
    const newsWidth=min(maxWidth,q*.93)
    const newsX=place(start+r(-.18,.18)*band,newsWidth)
    if(width>.68||r()<.61){
      const h=level(y+r(-.196,.177),newsWidth)
      shreds(f,r,newsX,h,newsWidth,newsWidth*1.38)
      sheet(f,r,2,newsX,h,newsWidth,.0037,r(-.106,.1),true)
    }
    for(let i=0;i<n;i++){
      const u=start+q*(i-(n-1)*.5)
      const w=min(maxWidth,q*r(.55,.84),r(.207,.322))
      const candidate=place(u+r(-.33,.33)*q,w)
      // The left 21 cm of the boarded panel hide behind a brick return.
      const x=site?.vertical?max(candidate,-.435):candidate
      const h=level(y+r(-.221,.214)+(site?.vertical&&i===0?.172:0),w)
      const k=i===0?(site?.vertical?5:main):others[i-1]
      shreds(f,r,x,h,w*1.25,w*1.55)
      if(r()<.57&&width>.42){
        const a=min(w*1.14,maxWidth*.91)
        const u=level(h+r(-.138,.112),a)
        const anchor=place(x+r(-.45,.36)*w,a)
        sheet(f,r,titles[(i+3)%titles.length],anchor,u,a,.0055,r(-.21,.16),true)
      }
      sheet(f,r,k,x,h,w,.0083+i*.0025,r(-.107,.105),false)
    }
    if(site)pasteClinic(f,site,sheetUV(f.w,site.vertical?7:6),fragment)
  })
}
