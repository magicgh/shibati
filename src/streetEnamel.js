import { M, rng, PI, sin, cos } from './math.js'

// Street plates on the old road had three registers. The two lines in
// Roman type served different purposes: pronunciation, then the road name.
const names = {
  十八梯:'SHIBATI', 轿铺巷:'JIAOPU', 清真寺巷:'QINGZHENSI', 善果巷:'SHANGUO',
  水沟巷:'SHUIGOU', 月台坝:'YUETAIBA', 永兴巷:'YONGXING', 瞿家沟:'QUJIAGOU',
  下回水沟:'XIAHUISHUIGOU', 厚慈街:'HOUCI', 守备街:'SHOUBEI', 花街子:'HUAJIEZI',
  响水桥:'XIANGSHUIQIAO', 凤凰台:'FENGHUANGTAI', 大巷子:'DAXIANGZI',
  较场口:'JIAOCHANGKOU', 中兴路:'ZHONGXING', 解放西路:'JIEFANGXI',
  响水桥街:'XIANGSHUIQIAO', 凤凰台街:'FENGHUANGTAI',
}

// Worn lettering on the pale strip. Reconstruct the destinations only for
// known junctions, listed uphill to downhill or west to east.
const ends={
  十八梯:['较场口','厚慈街'], 月台坝:['较场口','守备街'],
  响水桥:['守备街','解放西路'], 凤凰台:['厚慈街','解放西路'],
  善果巷:['十八梯','月台坝'], 厚慈街:['凤凰台','守备街'], 守备街:['厚慈街','花街子'],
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

function print(ctx,name,reverse) {
  const roman=names[name],step=Math.min(171,548/Array.from(name).length)
  ctx.fillStyle='#d7d3bc'
  ctx.fillRect(0,219,640,37)
  ctx.fillStyle='#453f36'
  ctx.fill(new Path2D('M74 237L95 227V247Z M566 237L545 227V247Z'))
  const pair=ends[name]
  if(pair){
    ctx.fillStyle='#302e2b7a'
    chinese(ctx,pair[reverse?1:0],180,237,44,22)
    chinese(ctx,pair[reverse?0:1],460,237,44,22)
  }
  ctx.fillStyle='#ebe8d7'
  if(!roman){
    chinese(ctx,name,320,108,step,Math.min(115,step*.86))
    return
  }
  chinese(ctx,name,320,65,step,Math.min(94,step*.85))
  const [suffix,short]=({巷:[' XIANG','Ln.'],路:[' LU','Rd.'],街:[' JIE','St.']})[name.at(-1)]||['','Rd.']
  ctx.font='700 34px Arial,"Liberation Sans",sans-serif'
  ctx.textAlign='center'
  ctx.fillText(roman+suffix,320,153,498)
  ctx.fillStyle='#e4e3d4ac'
  ctx.fillRect(3,176,634,1.65)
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

function weather(ctx,r,wear,blue) {
  for(const x of [12,628])for(const y of [12,244]){
    const len=r(15,82)*wear
    const stain=ctx.createLinearGradient(0,y,0,y+len)
    stain.addColorStop(0,'#402215c9')
    stain.addColorStop(.34,'#753c1e79')
    stain.addColorStop(1,'#85512900')
    for(let j=0;j<6;j++){
      ctx.fillStyle=stain
      ctx.fillRect(x+r(-4.6,4.5),y,r(.5,1.8),len*r(.32,1))
    }
    flake(ctx,r,x,y,5.4,5.7,'#72371bba')
    flake(ctx,r,x,y,4.2,4.4,'#362d2acb')
    ctx.fillStyle='#91826c'
    ctx.beginPath()
    ctx.arc(x,y,2.85,0,2*PI)
    ctx.fill()
  }
  // Water discolours the white direction strip first. Long streaks start
  // under the rolled upper edge and over the two steel mounting straps.
  for(let i=0;i<184;i++){
    const x=r(0,640),y=i<51?r(196,250):r(-21,218)
    ctx.fillStyle=i%3?'#3829110c':'#fcf1c409'
    ctx.fillRect(x,y,r(.35,5),r(5,114))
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

function enamel(ctx,w,h,name,seed,reverse) {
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
  print(ctx,name,reverse)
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

// The post is centred under the sign. A wall frame is at the foot of the
// wall, while a low frame sits at the plate centre on the stepped stonework.
export function streetEnamel(f,name='十八梯',style='post') {
  const parapet=style==='parapet',alley=style==='alley',low=style==='low'
  const standing=parapet||alley||style==='post'
  const w=alley?1.016:standing?1.36:low?1.05:1.2,h=w*.4
  const y=parapet?2.229:standing?2.08+h/2:low?0:2.27
  const plate=f.child(0,y,standing?-.073:-.036)
  let seed=32768
  for(const ch of name)seed=Math.imul(seed,31)+ch.codePointAt(0)|0
  const id=f.w.labels.length
  const widthPx=name==='十八梯'||name==='厚慈街'?840:600
  const reverse=ends[name]&&(name.endsWith('街')||name==='善果巷'?f.c>.5:f.s>.5)
  f.w.labels.push({label:name,kind:'street',key:'enamel:'+name+(reverse?':reverse':''),
    w,h,widthPx,heightPx:widthPx*.4,bg:0x21517c,fg:0xebe8d7,
    paint:(ctx,W,H)=>enamel(ctx,W,H,name,seed,reverse)})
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
      plate.bar([u,t,0],[u,t,-.004],.007,M.metal,0x8e806a,7,.0054,1)
      plate.panel(u,t,-.0045,.007,.0015,M.plain,0x393127)
    }
  })
}

// Set out from the actual branch opening, inside the edge of the paved
// passage. Each offset clears the door swings, food carts and open parasols.
// Entries give the cross-passage edge, inset, clearance and facing angle.
const junctions={
  善果巷:[-1,.946,1.091,1.644],
  水沟巷:[-1,.219,.702,1.472],
  轿铺巷:[-1,.334,.709,1.428],
  永兴巷:[1,.527,.705,1.356],
  瞿家沟:[1,.577,.719,1.439],
  下回水沟:[-1,.331,.714,1.475],
}

export function alleyPlate(f,name,c,y,left){
  // The telephone kiosk and breakfast cart share this threshold. Fasten
  // its smaller plate directly into the plain return of the uphill flight.
  if(name==='清真寺巷'){
    const approach=f.w.runs.find(a=>Math.abs(a.z2-c.z1)<.01)
    if(approach){
      const wall=f.child(approach.x2+.042,y+1.716,c.z1-.741,PI/2)
      streetEnamel(wall,name,'low')
      return
    }
  }
  const [edge,inset,offset,angle]=junctions[name]??[1,.485,.7,1.47]
  const x=left?c.x2-inset:c.x1+inset
  const z=edge>0?c.z2-offset:c.z1+offset
  streetEnamel(f.child(x,y,z,left?-angle:angle),name,'alley')
}
