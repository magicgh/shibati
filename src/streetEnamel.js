import { M, rng, PI, sin, cos } from './math.js'
import { northUp } from './geography.js'

// The three registers follow the blue enamel signs photographed on the
// steps. The two Roman lines are pronunciation and a road abbreviation.
const names = {
  十八梯:'SHIBATI', 轿铺巷:'JIAOPU', 清真寺巷:'QINGZHENSI', 善果巷:'SHANGUO',
  水沟巷:'SHUIGOU', 月台坝:'YUETAIBA', 永兴巷:'YONGXING', 瞿家沟:'QUJIAGOU',
  下回水沟:'XIAHUISHUIGOU', 厚慈街:'HOUCI', 守备街:'SHOUBEI', 花街子:'HUAJIEZI',
  响水桥:'XIANGSHUIQIAO', 凤凰台:'FENGHUANGTAI', 大巷子:'DAXIANGZI',
  较场口:'JIAOCHANGKOU', 中兴路:'ZHONGXING', 解放西路:'JIEFANGXI',
  响水桥街:'XIANGSHUIQIAO', 凤凰台街:'FENGHUANGTAI',
}

// Project the right edge into the same north-up plan used by the map.
// +z descends south-southwest. A sign on the opposite wall must have its
// arrows reversed. Use compass points where lane endpoints are uncertain.
function directions(f,name){
  const [x,z]=northUp(0,0),[u,v]=northUp(f.c,-f.s)
  const east=u-x,north=z-v
  const vertical=Math.abs(north)>Math.abs(east)
  const pair=name==='十八梯'?['较场口','厚慈街']:
    name==='厚慈街'?['守备街','中兴路']:
    name==='善果巷'?['月台坝','十八梯']:
    vertical?['北','南']:['东','西']
  return (vertical?north:east)>0?pair.reverse():pair
}

// A single set of square-cut stencils for the enamel plates. Each drawing
// uses a 100-unit cell. Dense characters need a slightly lighter stroke
// to leave room for the counters when the player sees the plate at an angle.
const tree='M3 28H35 M20 4V96 M19 30Q14 51 3 69 M21 39L35 55 '
const water='M10 9L26 21 M4 36L21 48 M7 91L24 62 '
const car='M3 20H41 M23 4L9 49H41 M27 32V96 M3 75L43 67 '
const stencils={
  十:[11,'M4 42H96 M50 3V97'],
  八:[11,'M34 13C32 46 25 74 5 89 M64 9C69 50 77 72 95 88'],
  梯:[8,tree+'M46 6L55 21 M83 5L75 21 M38 23H88V41H46L42 60H92Q91 81 85 84H75 M66 22V96 M64 60Q54 79 32 90'],
  轿:[8,car+'M90 8Q72 13 47 14 M43 32H96 M69 13Q67 42 40 58 M73 32Q81 48 96 54 M56 53Q57 85 41 93 M82 53V96'],
  铺:[7.6,'M21 4Q16 23 3 36 M17 17H37 M10 37H35 M3 56H38 M22 37V89L37 78 M39 21H96 M68 4V96 M80 5L90 15 M46 96V36H89V88Q89 93 79 92 M46 53H89 M46 70H89'],
  巷:[8,'M10 19H90 M34 4V39 M66 4V39 M4 39H96 M34 39Q23 57 3 64 M66 39Q76 55 96 62 M26 55H72V70H27 M27 54V85Q27 91 35 91H75Q82 91 83 79'],
  清:[7.5,water+'M34 13H91 M37 26H89 M30 39H96 M63 3V38 M42 96V51H85V88Q85 93 72 92 M43 64H85 M43 77H85'],
  真:[7.5,'M8 13H92 M50 3V25 M23 73V25H77V73 M23 37H77 M23 49H77 M23 61H77 M4 73H96 M36 79Q22 89 7 93 M64 79L92 93'],
  寺:[9,'M14 20H86 M50 4V39 M4 39H96 M7 58H93 M70 39V86Q70 93 51 91 M23 65L39 83'],
  善:[7,'M25 4L34 15 M75 4L66 15 M9 16H91 M15 29H85 M6 41H94 M50 16V60 M21 45L28 57 M80 45L73 57 M3 59H97 M19 96V71H81V96 M19 90H81'],
  果:[8,'M17 12H83V46H17Z M17 29H83 M50 12V96 M4 61H96 M45 61Q29 82 5 90 M55 61Q71 82 95 90'],
  水:[9,'M7 32H34Q30 65 5 82 M49 4V85Q49 93 30 91 M50 20Q62 66 95 81 M89 20L62 46'],
  沟:[8.5,water+'M49 5Q43 26 29 42 M42 23H90Q90 72 86 85Q84 95 65 91 M57 37L38 75L74 70 M63 54L77 79'],
  月:[9,'M23 10V54Q23 82 9 93 M23 12H79V86Q79 93 58 91 M22 37H80 M21 61H80'],
  台:[9,'M45 5Q32 26 12 40L84 36 M65 17Q84 34 93 48 M18 96V57H82V96 M18 89H82'],
  坝:[8,'M4 34H36 M21 6V76 M4 83L38 70 M45 70V13H87V70 M66 26V45Q66 80 32 92 M68 71L94 92'],
  永:[8.5,'M33 6L64 17 M21 29H51V85Q51 94 34 91 M5 47H33Q26 72 5 84 M52 35Q64 70 95 82 M88 29L61 51'],
  兴:[9.5,'M12 12L27 39 M40 6L52 36 M85 6L64 51 M4 51H96 M38 60Q27 82 6 93 M63 61Q81 76 93 93'],
  瞿:[6.2,'M11 40V8H43V38H11 M11 18H43 M11 28H43 M57 38V8H89V40 M57 38H89 M57 18H89 M57 28H89 M30 41Q20 57 3 66 M23 52V97 M52 42L61 52 M23 53H93 M23 65H88 M23 77H88 M22 90H96 M58 53V90'],
  家:[7.6,'M44 3L55 15 M11 32V16H89V32 M21 31H79 M46 31Q30 45 7 50 M38 39Q68 58 56 85Q53 95 35 91 M47 48Q31 62 6 69 M54 61Q34 81 5 89 M87 41L60 60 M65 57Q76 78 96 85'],
  下:[10,'M5 15H95 M46 16V96 M49 39L84 64'],
  回:[9,'M11 96V11H89V96 M11 87H89 M33 34H67V65H33Z'],
  厚:[7.5,'M17 9V52Q17 83 5 94 M16 10H95 M32 22H81V48H32Z M33 35H81 M28 60H82L58 73V87Q58 93 43 91 M21 75H96'],
  慈:[7.3,'M24 4L33 15 M76 4L67 15 M6 17H94 M30 18L15 38L35 36 M41 26L10 59L40 55 M34 45L44 63 M73 18L58 38L79 36 M86 26L55 59L85 55 M79 45L90 63 M19 68L7 89 M33 67V84Q33 91 42 91H67Q74 91 75 79 M46 66L59 79 M80 69L94 88'],
  街:[7.7,'M27 5Q17 20 4 26 M29 28Q19 47 3 56 M18 41V96 M35 21H65 M49 4V42 M30 42H68 M49 48V81 M33 62H66 M28 86L68 79 M71 13H94 M69 38H97 M84 38V87Q84 93 70 91'],
  守:[9,'M43 4L54 18 M11 37V20H89V37 M5 46H95 M67 27V86Q67 94 47 91 M24 54L41 74'],
  备:[8,'M36 4Q24 22 7 29 M30 14H79Q55 43 4 51 M26 19Q51 45 96 50 M19 96V55H81V96 M19 72H81 M19 89H81 M50 55V90'],
  花:[8.5,'M5 18H95 M31 4V32 M69 4V32 M39 35Q26 57 5 70 M24 54V96 M57 36V84Q57 91 65 91H83Q90 91 92 75 M90 43Q67 63 37 73'],
  子:[9.5,'M14 12H83L51 37V84Q51 94 31 91 M4 53H96'],
  响:[8,'M8 83V24H30V75H8 M58 4L51 20 M42 96V21H90V86Q90 94 77 91 M57 75V41H76V71H57'],
  桥:[8,tree+'M89 8Q72 13 42 15 M38 32H96 M65 14Q63 43 36 58 M71 32Q80 49 97 54 M53 53Q54 85 37 93 M82 53V96'],
  凤:[9,'M19 11V52Q19 82 5 94 M18 12H80Q78 91 90 91Q94 91 95 75 M29 29H66Q58 64 24 86 M32 35Q58 61 73 85'],
  凰:[7.4,'M15 8V55Q15 81 4 95 M14 9H84Q82 92 92 92Q95 92 96 76 M48 11L42 23 M30 23H69V49H30Z M30 36H69 M26 61H73 M28 75H71 M23 89H76 M49 61V89'],
  大:[10,'M6 34H94 M50 4Q51 70 5 92 M51 34Q62 76 95 92'],
  较:[7.7,car+'M59 4L69 18 M42 20H95 M57 27L39 49 M77 27L95 48 M80 43Q72 80 36 94 M51 44Q62 79 96 92'],
  场:[8,'M4 34H35 M21 6V76 M4 83L36 70 M40 13H83L44 42H92Q91 73 86 86Q83 95 69 91 M55 42Q52 65 32 77 M74 42Q68 78 39 92'],
  口:[10,'M13 94V15H87V94 M13 84H87'],
  中:[9.5,'M10 73V24H90V73 M10 64H90 M50 4V96'],
  路:[7.8,'M10 12H36V40H10Z M25 40V84 M25 60H39 M10 50V88 M4 91L43 80 M63 4Q56 22 42 33 M56 17H86Q76 43 40 55 M52 24Q65 44 96 54 M51 96V60H87V96 M51 89H87'],
  解:[7,'M24 4L4 32 M18 13H40L30 31 M12 30V59Q12 83 4 94 M12 31H45V87Q45 93 35 92 M12 50H45 M12 68H45 M28 32V88 M51 10H92Q91 36 84 36H77 M67 11Q64 30 50 38 M60 43L50 68 M56 56H94 M48 75H97 M75 42V96'],
  放:[8,'M15 4L25 19 M3 23H48 M19 23Q18 77 4 92 M18 42H40Q40 80 35 88Q33 93 21 91 M65 5Q60 30 44 48 M58 26H96 M85 27Q77 78 42 93 M56 33Q62 76 96 92'],
  西:[8.5,'M5 13H95 M12 96V34H88V96 M12 87H88 M38 13V38Q38 59 18 71 M61 13V60Q61 65 68 65H88'],
  东:[9,'M4 22H96 M43 4L20 52H92 M56 34V85Q56 91 50 91H37 M30 66Q21 80 7 89 M73 65L94 88'],
  北:[9,'M7 36H35 M35 6V94 M4 82L35 70 M60 6V81Q60 91 69 91H83Q93 91 93 71 M93 26Q76 42 60 48'],
  南:[8,'M4 16H96 M50 4V34 M13 96V34H87V85Q87 92 81 92H72 M32 39L41 53 M67 39L59 53 M26 54H74 M24 70H76 M50 55V92'],
}

function chinese(ctx,name,cx,cy,step,size) {
  const chars=Array.from(name)
  const drawn=chars.every(c=>stencils[c])
  ctx.save()
  ctx.lineCap='butt'
  ctx.lineJoin='miter'
  ctx.miterLimit=2.8
  ctx.strokeStyle=ctx.fillStyle
  if(!drawn){
    ctx.font='bold 98px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
  }
  for(const [i,ch] of chars.entries()){
    ctx.save()
    ctx.translate(cx+(i-(chars.length-1)/2)*step-size/2,cy-size/2)
    ctx.scale(size/100,size/100)
    if(drawn){
      const [weight,path]=stencils[ch]
      ctx.lineWidth=weight*1.045
      ctx.stroke(new Path2D(path))
    }else ctx.fillText(ch,50,50,98)
    ctx.restore()
  }
  ctx.restore()
}

function print(ctx,name,pair) {
  const roman=names[name],step=Math.min(144,513/Array.from(name).length)
  ctx.fillStyle='#d7d3bc'
  ctx.fillRect(0,219,640,37)
  ctx.fillStyle='#453f36'
  ctx.fill(new Path2D('M61 237L80 225V249Z M579 237L560 225V249Z'))
  ctx.fillStyle='#373736ed'
  chinese(ctx,pair[0],pair[0].length===1?116:156,237,45,25)
  chinese(ctx,pair[1],pair[1].length===1?524:484,237,45,25)
  ctx.fillStyle='#ebe8d7'
  if(!roman){
    chinese(ctx,name,320,108,step,Math.min(115,step*.86))
    return
  }
  chinese(ctx,name,320,71,step,Math.min(91,step*.85))
  const [suffix,short]=({巷:[' XIANG','Ln'],路:[' LU','Rd'],街:[' JIE','St']})[name.at(-1)]||['','Rd']
  ctx.font='700 34px Arial,"Liberation Sans",sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='alphabetic'
  ctx.fillText(roman+suffix,320,153,498)
  ctx.fillStyle='#e4e3d4ac'
  ctx.fillRect(3,166,634,3.1)
  ctx.fillStyle='#e4e2d2'
  ctx.fillText(roman+'     '+short,320,209,516)
}

// The face and the screws share the 640 x 256 drawing space. Pigment flakes
// gather around exposed edges, mounting holes and old patches of adhesive.
function flake(ctx,r,x,y,a,b,ink) {
  ctx.beginPath()
  for(let i=0;i<9;i++){
    const t=i*2*PI/9,d=r(.52,1.29)
    ctx.lineTo(x+a*d*cos(t),y+b*d*sin(t))
  }
  ctx.closePath()
  ctx.fillStyle=ink
  ctx.fill()
}

// Water creeps under a chip in the enamel. A darker steel core, pale
// fractured rim and a thin tail of oxide all share the same point of origin.
function corrosion(ctx,r,x,y,size,len) {
  const plume=ctx.createRadialGradient(x,y,0,x,y,size*2.25)
  plume.addColorStop(0,'#5e2d18ba')
  plume.addColorStop(.5,'#a0602e5a')
  plume.addColorStop(1,'#9b622f00')
  ctx.fillStyle=plume
  ctx.fillRect(x-size*2.3,y-size*2.3,size*4.6,size*4.6)
  const stain=ctx.createLinearGradient(0,y,0,y+len)
  stain.addColorStop(0,'#60341ec0')
  stain.addColorStop(.35,'#8e492564')
  stain.addColorStop(1,'#a9683900')
  for(let i=0;i<4;i++){
    const w=size*r(.09,.56),h=len*r(.4,1),dx=x+r(-w,w),k=r(-2.45,2.45)
    ctx.fillStyle=stain
    ctx.beginPath()
    ctx.moveTo(dx-w,y)
    ctx.bezierCurveTo(dx-w+k,y+h*.46,dx-k,y+h*.67,dx+k,y+h)
    ctx.quadraticCurveTo(dx+w-k,y+h*.47,dx+w,y)
    ctx.fill()
  }
  flake(ctx,r,x,y,size*1.07,size,'#c5ab80be')
  flake(ctx,r,x,y,size,size*.93,'#864423e0')
  flake(ctx,r,x,y,size*.76,size*.75,'#2e2926dd')
  for(let j=0;j<7;j++)flake(ctx,r,x+r(-size,size),y+r(-size,size),r(.3,2),r(.5,2),'#b16a32ab')
}

function weather(ctx,r,wear,blue) {
  for(const x of [12,628])for(const y of [12,244]){
    corrosion(ctx,r,x,y,r(5.5,9.7),r(42,136)*wear)
    ctx.fillStyle='#91826c'
    ctx.beginPath()
    ctx.arc(x,y,2.85,0,2*PI)
    ctx.fill()
  }
  // Water discolours the white direction strip first. Long streaks start
  // under the rolled upper edge and over the two steel mounting straps.
  for(let i=0;i<10*wear;i++){
    const top=i%4===0
    corrosion(ctx,r,top?r(10,630):i%2?638:2,top?2:r(24,221),r(2,7),r(12,101))
  }
  for(let i=0;i<84;i++){
    const x=r(0,640),y=i<28?r(196,249):r(-9,14),h=r(9,117)
    ctx.strokeStyle=i%3?'#38291119':'#fcf1c410'
    ctx.lineWidth=r(.35,3.3)
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+r(-3,3),y+h*.46,x+r(-2,2),y+h)
    ctx.stroke()
  }
  for(let i=0;i<101;i++){
    const x=r(0,640),y=r(219,257)
    flake(ctx,r,x,y,r(.5,5),r(2,11),i%3?'#613c1c19':'#1a34422e')
  }
  // The old reflective transfer has gone translucent in places. Clusters
  // of tiny pinholes reveal the blue surface through the white lettering.
  for(let i=0;i<39*wear;i++){
    const x=r(67,563),y=r(22,203)
    for(let j=0;j<13;j++)
      flake(ctx,r,x+r(-20,19),y+r(-11,11),r(.3,4),r(.2,1.82),blue+'98')
  }
  // Broken strips of old paper, some pressed flat, some pulled off in curls.
  for(let i=0;i<Math.floor(6*wear);i++){
    const x=r()<.5?r(1,116):r(524,624),y=r(34,202),d=r(7,35)*wear
    flake(ctx,r,x,y,d,d*.68,'#91856f3c')
    for(let j=0;j<12;j++)
      flake(ctx,r,x+r(-d,d),y+r(-d,d)*.6,r(.4,d*.56),r(.8,3),j%3?'#f7eccca8':'#c5bda2a9')
  }
  for(let i=0;i<74*wear;i++){
    const x=r(0,640),y=r(0,256)
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(x+r(-23,23),y+r(-11,11))
    ctx.strokeStyle=i%2?'#f6ebcf61':'#19293162'
    ctx.lineWidth=r(.28,.98)
    ctx.stroke()
  }
  for(let i=0;i<63*wear;i++){
    const upright=r()<.31
    const cx=upright?(i%2?640:0):r(0,640)
    const cy=upright?r(0,256):i%3?256:0
    for(let j=0;j<7;j++){
      const a=r(.5,2.9),b=r(1,5.6),s=r(-12,12),t=r(-2.5,2.5)
      const x=cx+(upright?t:s),y=cy+(upright?s:t)
      flake(ctx,r,x,y,upright?a:b,upright?b:a,j%3?'#392b25ac':'#854829c2')
    }
  }
  for(let i=0;i<1500;i++){
    ctx.fillStyle=i%3?'#241d1a50':'#f9edd76a'
    ctx.fillRect(r(0,640),r(0,256),r(.2,2.6)*wear,r(.4,2.2))
  }
}

function enamel(ctx,w,h,name,seed,pair) {
  const r=rng(seed),wear=name==='厚慈街'?.99:name==='十八梯'?.47:r(.31,.79)
  ctx.save()
  ctx.scale(w/640,h/256)
  const blue=name==='十八梯'?'#235b82':name==='厚慈街'?'#1b4989':
    ['#164377','#1c5081','#1e4b76','#1c4476'][Math.floor(r(0,4))]
  ctx.fillStyle=blue
  ctx.fillRect(0,0,640,256)
  const wash=ctx.createLinearGradient(58,0,71,243)
  wash.addColorStop(0,'#13141f6c')
  wash.addColorStop(.095,'#b3dbc214')
  wash.addColorStop(.45,'#f1e4c40c')
  wash.addColorStop(.93,'#152b403a')
  ctx.fillStyle=wash
  ctx.fillRect(0,0,640,256)
  for(let i=0;i<29;i++){
    const x=r(0,640),y=r(0,235),rad=r(22,141)
    const cloud=ctx.createRadialGradient(x,y,0,x,y,rad)
    cloud.addColorStop(0,i%3?'#a1c3d01e':'#1026382c')
    cloud.addColorStop(1,'#112f4800')
    ctx.fillStyle=cloud
    ctx.fillRect(x-rad,y-rad,2*rad,2*rad)
  }
  print(ctx,name,pair)
  ctx.strokeStyle='#d9d5bfa1'
  ctx.lineWidth=1.75
  ctx.strokeRect(2,2,636,252)
  weather(ctx,r,wear,blue)
  ctx.restore()
}

function scars(f,seed) {
  // Each little chip follows one facet of the shaft. The surface tapers
  // to an uneven edge instead of leaving square patches on the pipe.
  const r=rng(seed)
  for(let i=0;i<40;i++){
    const a=Math.floor(r(-6,6))*PI/6,b=a+PI/6
    const lower=i<18
    const y=lower?r(.145,.39):r(1.068,1.275),h=r(.003,lower?.017:.028)
    const left=r(.04,.44),right=r(.54,.99),mid=(left+right)/2
    const radius=.0375+(i%3)*.0002
    const p=(t,v)=>[radius*(sin(a)*(1-t)+sin(b)*t),y+h*v,radius*(cos(a)*(1-t)+cos(b)*t)]
    const tone=lower?(i%2?0x6f4931:0x674a36):i%5?0xbfb29a:0x71634f
    const peak=p(mid,1),base=p(r(left,right),0)
    f.face(p(left,.19),base,peak,p(left+.05,r(.41,.92)),M.plain,tone,.91)
    f.face(base,p(right,r(.03,.38)),p(right-.04,r(.42,.8)),peak,M.plain,tone,.91)
  }
}

function post(f,y,h,blue,seed,parapet) {
  const pipe=blue?0x254e72:0x908e83
  if(!parapet)f.barrier(0,0,.19,.19)
  f.box(0,.019,0,.19,.062,.19,M.concrete,0x817967,.88,4)
  f.box(0,.058,0,.159,.016,.159,M.metal,0x594d44,1,4)
  f.bar([0,.064,0],[0,.144,0],.064,M.metal,0x6c5946,12,.048,1)
  f.bar([0,.131,0],[0,y+h*.42,0],.037,M.metal,pipe,12,.037,1)
  f.w.detail(2,()=>{
    for(const x of [-.057,.057])for(const z of [-.057,.057])
      f.bar([x,.066,z],[x,.081,z],.009,M.metal,0x887962,6,.008,1)
    for(const dy of [-.27*h,.27*h]){
      f.bar([0,y+dy-.016,0],[0,y+dy+.016,0],.041,M.metal,0x766a59,12,.041,1)
      for(const side of [-1,1])
        f.box(.043*side,y+dy,-.016,.015,.026,.058,M.metal,0x634c37)
    }
    scars(f,seed)
  })
}

function foldedPlate(f,w,h,id,side,cut){
  const x=w/2,v=h/2,breakX=side*(x-cut)
  // Split off one narrow sliver so a damaged lower corner changes the
  // silhouette as well as the colour. Return the edges to a solid back.
  const profile=(d,z)=>[
    [-x-d,-v-d+(side<0?cut:0),z],[breakX,-v-d,z],[x+d,-v-d+(side>0?cut:0),z],
    [x+d,v+d,z],[breakX,v+d,z],[-x-d,v+d,z],
  ]
  const front=profile(0,0),bead=profile(.002,.002),back=profile(0,.014)
  for(let i=0;i<2;i++){
    const a=i,b=i+1,c=4-i,d=5-i
    const u=(front[a][0]+x)/w,width=(front[b][0]-front[a][0])/w
    f.face(front[a],front[b],front[c],front[d],M.sign,0xffffff,1,
      [id+.001+.998*u,.001,.998*width,.998])
    f.face(back[a],back[b],back[c],back[d],M.metal,0x686657,.91)
  }
  for(let i=0;i<6;i++){
    const j=(i+1)%6
    f.face(front[i],front[j],bead[j],bead[i],M.metal,i===3||i===4?0xacaa93:0x797462)
    f.face(bead[i],bead[j],back[j],back[i],M.metal,0x6e5946)
  }
}

// A post starts on the paving or parapet cap. A wall mount starts on the
// actual masonry at the centre of the panel, above the adjoining landing.
export function streetEnamel(f,name='十八梯',style='post') {
  const parapet=style==='parapet',alley=style==='alley',low=style==='low'
  const standing=parapet||alley||style==='post'
  const w=alley?1.016:standing?1.36:low?(name==='水沟巷'?.885:1.05):1.2,h=w*.4
  const y=parapet?2.229:standing?2.08+h/2:low?0:2.27
  const plate=f.child(0,y,standing?-.073:-.036)
  let seed=32768
  for(const ch of name)seed=Math.imul(seed,31)+ch.codePointAt(0)|0
  const id=f.w.labels.length
  const widthPx=name==='十八梯'||name==='厚慈街'?840:600
  const pair=directions(f,name)
  f.w.labels.push({label:name,kind:'street',key:'enamel:'+name+':'+pair.join('/'),
    w,h,widthPx,heightPx:widthPx*.4,bg:0x21517c,fg:0xebe8d7,
    paint:(ctx,W,H)=>enamel(ctx,W,H,name,seed,pair)})
  if(standing)post(f,y,h,name==='厚慈街'||name!=='十八梯'&&(seed&1),seed,parapet)
  const x=w/2,v=h/2
  const side=seed&2?1:-1,cut=.008+((seed>>>5)&7)*.0016
  foldedPlate(plate,w,h,id,side,cut)
  for(const side of [-1,1])
    plate.box(0,side*.27*h,.025,w*.71,.031,.022,M.metal,0x504637,.94,1)
  f.w.detail(2,()=>{
    if(standing){
      // The lowest lip folds under the plate and clamps it to the shaft.
      plate.box(0,-v+.015,-.0026,.073,.035,.0053,M.metal,0x9b9382)
      plate.box(0,-v-.005,.022,.073,.008,.054,M.metal,0x716657)
      for(const sx of [-1,1])
        plate.bar([sx*.023,-v+.015,-.005],[sx*.023,-v+.015,-.009],
          .006,M.metal,0x564a38,6,.005,1)
    }
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const u=sx*(x-12*w/640),t=sy*(v-12*h/256)
      const corner=(dx,dy,z)=>[sx*(x-dx),sy*(v-dy),z]
      if(sx===side&&sy<0)
        plate.face(corner(0,cut,-.0006),corner(cut,0,-.0006),
          corner(cut+.004,0,-.0012),corner(0,cut+.007,-.0012),M.metal,0x64432c)
      else
        plate.face(corner(0,0,-.001),corner(.023,0,-.0007),
          corner(.012,.009,-.0017),corner(0,.017,-.0007),M.metal,0x81725a)
      if(!standing){
        // The two folded rails back onto the wall. Independent steel
        // spacers behind all four screws span the gap to the masonry.
        plate.bar([u,t,.0135],[u,t,.039],.0095,M.metal,0x51463a,6,.011,false)
      }
      plate.bar([u,t,0],[u,t,-.002],.0093,M.metal,0x625649,8,.0089,1)
      plate.bar([u,t,-.0018],[u,t,-.005],.0068,M.metal,sy===sx?0x917e64:0xaca18d,6,.0057,1)
      const a=(seed%29)*.11+sx*1.68+sy*.78,du=.004*cos(a),dv=.004*sin(a)
      plate.bar([u-du,t-dv,-.0051],[u+du,t+dv,-.0051],.00069,M.plain,0x393127,4)
    }
  })
}

// The timber fronts here offer no broad uninterrupted pier at eye level.
// Keep their two posts at the edges of the passage, clear of the doors.
const junctions={
  永兴巷:[1,.527,.705,1.356],
  瞿家沟:[1,.577,.719,1.439],
}

// Local offsets on each wall, measured from the mouth of the lane. The
// offsets are reconstructed from the available surfaces in this district.
// These are not surveyed locations of the lost plates.
const mounts={
  // The exposed brick pier stands 160 mm back from the landing.
  善果巷:[-1.012,1.971,-.16,PI],
  // Retaining-wall returns behind the upper flights. The 6 mm reveal is
  // shared with the end caps of the stone walls. Keep 清真寺巷 just clear
  // of the telephone stand's open parasol and the overhead service drop.
  清真寺巷:[-.19,1.917,-.006,PI],
  轿铺巷:[.488,1.858,-.006,PI],
  下回水沟:[-.486,1.938,-.006,PI],
  // Rendered gable of the upper corner house, between window and quoin.
  水沟巷:[-.006,2.067,-.863,-PI/2],
}

export function alleyPlate(f,name,c,y,left){
  if(mounts[name]){
    const [dx,dy,dz,angle]=mounts[name]
    const wall=f.child((left?c.x2:c.x1)+dx,y+dy,c.z1+dz,angle)
    streetEnamel(wall,name,'low')
    return
  }
  const [edge,inset,offset,angle]=junctions[name]??[1,.485,.7,1.47]
  const x=left?c.x2-inset:c.x1+inset
  const z=edge>0?c.z2-offset:c.z1+offset
  streetEnamel(f.child(x,y,z,left?-angle:angle),name,'alley')
}
