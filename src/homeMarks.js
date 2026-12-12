import { M, PI, TAU, sin, cos, ink, rng } from './math.js'
import { addCard } from './inkAtlas.js'
import { cylinder, turned, pipe } from './interiorProps.js'

// One small vector sheet for everything in this room. Each section is sampled
// independently, including the curved neck and body labels on the condiments.
const key='home-paper-marks',W=480,H=448
const tile={key,label:'福',bg:0x94271b,fg:0xe7c682,kind:'vector',w:.32,h:.32,widthPx:W,heightPx:H}
// Pen outlines of the handwritten reminder. No system fonts or text nodes.
const brush={
  出:'M18 20Q22 17 26 24L24 44Q46 41 73 39L77 21Q84 20 84 27L81 47Q77 51 74 45Q45 47 21 52Q15 50 16 44ZM45 6Q51 3 55 11L52 83L45 85Q48 34 45 6M11 61Q18 60 19 67L17 83L80 78L84 57Q89 53 92 61L88 89Q84 97 80 86Q45 87 14 92Q9 92 9 85Z',
  门:'M21 5Q34 9 36 21Q33 29 26 20Q22 15 21 5M10 26Q18 22 19 31L16 85Q12 100 8 91L10 62ZM44 15Q63 11 83 10L91 16L88 69Q89 95 80 96Q69 92 61 81Q71 84 78 84Q82 46 81 18Q60 20 49 22Z',
  关:'M20 8Q35 10 37 24Q30 31 20 8M66 6Q75 4 75 12Q61 28 54 27ZM14 32L82 25Q91 28 86 32Q47 33 21 39ZM7 53Q46 47 88 45Q97 48 93 52Q47 52 12 60ZM44 35Q53 30 54 37Q52 81 5 96Q42 71 44 35M53 54Q67 74 98 86L84 92Q63 81 48 58Z',
  水:'M44 6Q53 5 53 11L51 86Q49 98 43 96L28 82L42 84Q46 62 44 6M4 38L31 33L39 36Q29 72 3 84Q21 62 27 43L10 46ZM82 21Q92 22 88 32L62 49L57 49Q70 39 82 21M52 30Q67 64 97 79L84 87Q64 73 49 39Z',
  电:'M10 23Q19 22 20 31L19 64Q17 74 12 74ZM17 25Q44 20 78 18L85 22L83 66L75 64L76 25L19 32ZM17 43L78 37L80 43L17 50ZM17 60L79 55L80 62L17 67ZM43 6Q50 2 52 10L50 74Q50 87 61 86L82 85L89 69Q99 88 89 92Q67 97 52 93Q41 90 42 75Z',
}
// Small packaging type and machine plates. One rounded centreline per stroke.
const pen={
  山:'M16 35L14 82L83 80M50 10L48 80M84 33L83 88',
  城:'M4 39L33 36M19 14L18 75M5 82L34 69M41 29Q42 79 27 94M42 29L93 23M42 47L59 45L56 69L47 67M66 7Q67 69 87 91L94 75M79 9L86 16M85 40Q75 77 49 91',
  重:'M78 8L20 14M7 24L92 20M19 35L18 64M20 35L80 32L80 60L18 64M20 49L79 46M50 12L48 87M18 76L81 72M7 90L94 86',
  庆:'M42 7L52 15M19 24L91 20M19 24Q20 70 6 93M29 46L89 43M55 28Q55 77 23 93M56 49Q69 81 91 89',
  有:'M8 27L91 21M46 7Q30 42 6 60M31 44L29 94M31 44L78 40L77 89Q76 96 65 89M32 59L76 56M31 75L76 71',
  线:'M30 6L9 38L28 34M36 22L8 64L37 55M5 85L37 72M45 33L88 24M41 55L93 43M58 8Q62 86 88 92L94 77M76 7L84 13M82 54Q66 80 36 92',
  彩:'M48 8L7 17M9 25L15 35M26 21L31 32M47 19L39 35M5 48L50 45M29 39L27 92M26 48Q19 69 4 81M29 56L47 70M87 9L57 34M91 34L58 60M94 59Q83 79 48 93',
  色:'M38 6L9 36M31 16L65 13L47 36M21 38L82 34L80 60L21 63M51 37L50 61M21 38L19 80Q19 91 30 91L77 89Q90 88 91 71',
  视:'M14 8L24 20M6 33L37 30Q26 53 5 67M22 51L23 94M25 54L40 67M48 14L47 63M48 14L87 12L86 63M67 28Q68 79 35 94M71 55L71 84Q72 94 90 89L94 77',
  机:'M7 36L41 33M25 9L24 92M24 35L4 71M25 42L40 55M52 15Q53 80 37 93M53 16L78 14L77 83Q77 95 92 89L95 79',
  检:'M4 34L36 31M21 7L20 93M20 34L3 70M21 41L35 54M65 8Q51 30 35 42M65 8Q76 27 95 36M48 41L81 40M42 55L50 74M60 50L67 69M87 48L76 82M36 88L95 85',
  修:'M25 5Q19 23 5 40M17 27L16 92M33 26L32 73M60 5L42 27M54 15L85 14Q74 36 40 43M51 23Q69 38 95 40M72 45Q59 54 46 57M81 56Q63 71 44 74M90 69Q72 87 40 94',
  合:'M50 7Q35 30 5 45M50 7Q64 26 95 41M26 43L74 40M22 58L21 92M22 58L78 56L77 91M23 88L77 86',
  格:'M5 34L36 32M22 7L21 94M21 34L4 69M22 42L36 54M58 5L36 35M51 18L85 15Q70 47 35 58M47 25Q61 44 94 53M47 61L46 93M47 61L84 59L83 92M46 90L82 88',
  酱:'M7 11L21 20M6 39L29 27M31 5L30 45M59 5L43 23M54 13L86 11Q74 30 44 36M60 24L92 37M5 47L94 44M40 47Q40 71 24 72M59 46L59 62Q60 69 75 67M16 56L16 94M16 56L84 54L84 93M17 78L82 76M16 91L84 89',
  油:'M10 8L23 19M5 34L18 44M9 87L28 58M36 29L35 92M36 29L89 25L88 91M37 57L88 54M36 88L89 86M63 6L62 86',
  陈:'M9 13L8 94M9 13L34 11L22 37Q45 63 19 65M40 29L93 25M66 7L42 57L91 50M68 38L66 89L56 85M48 66L32 85M80 63L94 82',
  醋:'M5 13L43 12M8 32L8 93M8 32L40 31L40 92M20 13L20 39L12 54M29 13L29 45Q29 53 38 52M9 67L39 66M9 89L40 87M49 24L92 20M60 7L59 42M81 6L80 41M46 44L95 40M53 56L52 94M53 56L87 54L87 93M54 73L86 71M53 91L86 89',
  香:'M79 7Q52 15 17 15M7 32L93 29M50 13L49 52M44 33Q28 52 6 58M57 31Q70 45 94 53M24 58L23 94M24 58L77 55L77 93M23 74L77 72M24 91L76 89',
  黄:'M10 19L90 17M36 6L35 32M66 6L65 31M6 34L95 30M20 45L20 77M20 45L80 42L80 75L20 77M21 60L78 57M50 34L49 75M36 81L9 94M64 80L89 92',
  豆:'M11 16L90 13M22 34L22 60M22 34L78 31L77 57L22 60M26 67L37 84M76 65L63 85M7 90L94 86',
  米:'M19 16L33 35M82 14L68 34M8 47L91 44M50 6L49 94M44 48Q31 72 6 84M56 47Q71 69 93 82',
  芝:'M8 23L92 19M31 6L32 35M68 6L66 34M45 36L54 47M16 55L78 50Q52 77 28 79M7 92L22 76Q41 92 94 87',
  麻:'M46 6L55 14M17 21L93 17M17 21Q20 68 5 92M22 45L52 43M38 30L38 94M37 47L18 80M39 51L52 65M58 43L92 41M74 27L73 94M73 43L51 83M75 45L95 78',
  配:'M4 13L49 11M8 30L8 92M8 30L45 29L45 91M20 14L20 43L12 54M32 13L32 46Q33 52 42 51M9 66L43 64M9 88L44 86M55 14L87 12L86 48L58 50L57 82Q56 93 87 88L93 75',
  料:'M8 16L16 31M42 14L35 31M4 45L47 43M26 7L25 94M24 46L5 77M27 52L42 67M55 18L66 27M52 42L63 51M46 69L96 58M81 6L80 93',
  毫:'M45 5L52 11M10 15L89 13M26 24L27 38M27 24L75 22L74 36L27 38M10 46L9 56M11 46L91 44L88 53M69 52L27 58M24 68L76 62M13 81L86 71M45 57L44 85Q44 93 81 88L89 81',
  升:'M44 9L11 20M6 46L94 43M32 17Q35 73 10 92M72 7L71 94',
  表:'M14 18L87 15M20 32L80 29M8 47L93 43M50 6L50 44M48 47Q33 67 6 75M31 63L30 92L55 80M55 47Q66 75 93 88M83 54L66 69',
  度:'M45 6L56 14M18 22L92 18M18 22Q18 75 6 93M22 38L91 35M40 27L41 53L73 51L73 25M30 64L80 61Q64 85 23 94M37 65Q53 82 92 92',
  0:'M49 8C12 7 11 94 49 92C86 90 87 8 49 8Z',
  2:'M19 29C22 1 77 0 75 28Q74 45 20 88L80 86',
  4:'M66 91V10L13 63H84',
  5:'M77 11L28 12L23 44C90 11 94 106 33 89L16 80',
  6:'M72 11C13-1-3 105 55 90C91 81 82 26 25 54',
  8:'M47 8C20 8 9 35 47 49C95 64 85 91 48 92C14 92 3 62 47 49C90 31 77 8 47 8Z'
}

const cells={
  fortune:[2,2,154,154], note:[164,2,152,154], badge:[324,2,154,68],
  plate:[324,77,154,79], cable:[2,163,218,77], check:[228,163,103,77], meter:[339,163,139,77],
}
for(let i=0;i<3;i++){
  cells['main'+i]=[2+160*i,248,154,87]
  cells['back'+i]=[2+160*i,342,154,59]
  cells['neck'+i]=[2+160*i,408,154,38]
}

function artwork(){
  const r=rng(8948)
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="448" viewBox="0 0 480 448">'
  let open=false
  const rect=(x,y,w,h,c)=>{svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
  const path=(d,c)=>{svg+='<path fill="'+c+'" d="'+d+'"/>'}
  function card(k,color){
    const [x,y,w,h]=cells[k]
    if(open)svg+='</g>'
    open=true
    svg+='<g transform="translate('+x+' '+y+')">'
    rect(-2,-2,w+4,h+4,color)
    for(let j=0;j<29;j++)rect(r(0,w-4)|0,r(0,h-2)|0,j%4?1:4,1,'#6a473428')
  }
  function hand(str,x,y,w,h,color,weight=.94,lean=false){
    const advance=w/str.length
    for(let i=0;i<str.length;i++){
      const ch=str[i],glyph=brush[ch]||pen[ch]
      if(!glyph)throw new Error('Missing home glyph '+ch)
      const a=lean?r(-4.8,2):0,tx=x+i*advance,ty=y+(lean?r(-1.8,1.8):0)
      svg+='<g transform="translate('+tx.toFixed(2)+' '+ty.toFixed(1)+') rotate('+a.toFixed(1)+') scale('+(advance*.01).toFixed(4)+' '+(h*.01).toFixed(4)+')">'
      if(brush[ch])path(glyph,color)
      else{
        const sw=(weight*(ch==='酱'||ch==='醋'?5.15:6.7)).toFixed(2)
        svg+='<path d="'+glyph+'" fill="none" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+sw+'"/>'
      }
      svg+='</g>'
    }
  }
  card('fortune','#a62c19')
  path('M1 4L148 2L151 150L3 152ZM6 8L8 148L148 145L144 7Z','#d6a551')
  // Gold-bronze brush transfer rubbed thin at its left edge.
  path('M18 16Q34 18 39 30Q40 39 30 36L17 17M10 48L43 38L50 45Q32 75 7 91L22 70L34 51Q15 57 10 48M27 70L38 63L37 123Q35 140 26 130L24 98M36 67Q59 76 50 86L36 78M55 25Q90 14 132 15Q139 17 137 23Q92 23 62 31M64 37L76 39L76 58L113 54L116 40L74 45L72 38L120 31L131 37L121 64L111 61L68 66L64 36M56 78L67 80L68 131L57 138M59 76Q85 75 126 67L138 73L132 137L121 140L121 79L65 85M65 100L124 93L123 102L63 108M65 125L124 119L124 128L63 133M90 79L101 76L98 125L89 126Z','#ebbc66')
  for(let i=0;i<55;i++)rect(r(4,144)|0,r(13,143)|0,r(1,6)|0,1,'#a83e20a6')
  card('note','#dbd4ac')
  for(let j=0;j<6;j++)rect(6,17+j*24,140,1,'#93a7a1')
  rect(16,0,1,154,'#bd8a77')
  hand('出门',25,16,96,48,'#30435a',1.42,true)
  hand('关水电',15,73,131,48,'#263952',1.32,true)
  path('M28 131Q65 122 134 125L83 127L31 135','#823831')
  card('badge','#383d3b')
  hand('山城',19,6,117,58,'#e6d8ad',1.18,true)
  card('plate','#c4c1ae')
  hand('彩色电视机',6,3,139,24,'#242628')
  rect(5,29,144,1,'#35302c')
  hand('重庆',9,34,43,18,'#2e3534')
  hand('220',88,34,48,15,'#403831')
  for(let i=0;i<38;i++)rect(10+i*3,55,i%3?1:2,17,'#333535')
  card('cable','#d8c693')
  hand('重庆有线',9,5,196,41,'#254457',1.03)
  rect(5,47,207,2,'#8d4a32')
  hand('电视',13,52,41,20,'#893224')
  hand('检修',75,54,43,18,'#8a452a')
  hand('06',142,50,40,24,'#32405b',1.18,true)
  card('check','#e6dcb7')
  path('M3 3H99V74H3ZM6 6V71H96V6Z','#9c4134')
  hand('检修',15,8,78,29,'#9c4134')
  hand('合格',17,39,72,30,'#a33327',1.16,true)
  card('meter','#aa9e76')
  rect(4,4,131,36,'#2c2b26')
  rect(110,5,24,34,'#782519')
  hand('08542',8,8,121,30,'#ddd7b6',1.26)
  hand('电表',17,45,57,28,'#292927')
  hand('度',96,46,29,26,'#493827')
  const names=['酱油','陈醋','香油'],raw=['黄豆','米','芝麻']
  const paper=['#d5a349','#dec589','#e0cca5'],dye=['#872c1b','#403227','#873621']
  for(let i=0;i<3;i++){
    const color=dye[i]
    card('main'+i,paper[i])
    rect(0,2,154,6,color)
    rect(0,76,154,7,color)
    path('M3 68L43 40L74 65L113 39L152 69Z','#8d583e3a')
    hand(names[i],8,11,113,60,color,1.13,true)
    hand('山',128,15,21,20,color)
    hand('城',128,40,21,20,color)
    card('back'+i,'#ccbb90')
    hand('配料',6,3,54,23,color)
    hand(raw[i],82,3,raw[i].length*25,23,'#41372d')
    rect(6,28,140,1,color)
    hand(['500','500','250'][i]+'毫升',7,32,134,23,'#39322c')
    card('neck'+i,color)
    hand('重庆'+names[i],12,2,129,32,paper[i],1.02)
  }
  return svg+'</g></svg>'
}
addCard(key,W,H,artwork())

function crop(f,name,start=0,end=1){
  let index=f.w.labels.indexOf(tile)
  if(index<0)index=f.w.labels.push(tile)-1
  const [x,y,w,h]=cells[name]
  return [index+(x+.5+start*(w-1))/W,1-(y+h-.5)/H,(end-start)*(w-1)/W,(h-1)/H]
}
function slip(f,x,y,z,w,h,name,slope=0,shade=.92){
  const p=(a,b)=>[x+w*a-h*b*slope,y+h*b+w*a*slope,z]
  f.face(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),M.sticker,0xffffff,shade,crop(f,name))
}

// Tinted pressed bottles. The outer edges of each paper wrap meet exactly
// on the lathe facets, so the labels stay in contact even at close range.
export function condiment(f,index,x,z,r,h,tint){
  const p=f.child(x,0,z,[.17,-.067,-.21][index]),n=16
  turned(p,0,0,0,[[0,r*.89,.56],[h*.055,r],[h*.59,r*.979],[h*.68,r*.91],[h*.764,r*.52],[h*.96,r*.452]],tint,M.glass,n)
  cylinder(p,0,h*.95,0,r*.521,h*.05,[0x952f23,0x403328,0xb29156][index],M.plain,12)
  const wrap=(angle,name,lo,hi,bottom,top,arcs)=>{
    const q=p.child(0,0,0,angle)
    for(let i=0;i<arcs;i++){
      const v=(j,y,k)=>[r*k*sin((j-arcs/2)*TAU/n),h*y,-r*k*cos((j-arcs/2)*TAU/n)]
      q.face(v(i,lo,bottom),v(i+1,lo,bottom),v(i+1,hi,top),v(i,hi,top),M.sticker,0xffffff,.97,crop(q,name,i/arcs,(i+1)/arcs))
    }
  }
  wrap(0,'main'+index,.185,.532,1.008,.994,6)
  wrap(PI,'back'+index,.222,.496,1.006,.996,6)
  wrap(0,'neck'+index,.807,.916,.518,.481,8)
}

export function meterPlate(f){
  slip(f,0,.048,-.0567,.131,.073,'meter',-.008)
  for(const i of [-1,1]){
    f.bar([i*.087,.13,-.05],[i*.087,.13,-.056],.006,M.metal,0x775331,6,.005,1)
    f.panel(i*.087,.13,-.057,.007,.0015,M.plain,ink)
  }
  slip(f,-.059,-.084,-.051,.053,.04,'check',.078)
  f.wire([.057,-.103,-.049],[.075,-.086,-.05],.045,.0017,0x826341,6)
  f.bar([.068,-.126,-.057],[.068,-.126,-.072],.009,M.metal,0x858578,8,.009,true)
}

export function televisionMarks(tv,width){
  const w=width,d=-.283*w
  // The printed escutcheon sits below the CRT, clear of the video and the
  // dark strip of the animated housing. Both rating plates follow the case.
  slip(tv,0,.081*w,d-.0039,.062,.0122,'badge')
  const r=rng(721)
  for(const s of [-1,1]){
    const side=tv.child(s*.5*w,.41*w,-.185*w,-s*PI/2)
    slip(side,0,-.043,-.0013,.107,.055,s<0?'plate':'check',s*.023)
    for(let j=0;j<9;j++){
      side.panel(-.006,.075+j*.011,-.00065,.093,.005,M.plain,0x272822)
      side.panel(-.006,.072+j*.011,-.0008,.093,.0018,M.plain,0x767469)
    }
    for(const h of [-.235,.209])for(const x of [-.055,.055]){
      side.bar([x,h,0],[x,h,-.0013],.005,M.plain,0x34322c,8,.005,1)
      side.panel(x,h,-.0016,.006,.0013,M.plain,ink)
    }
    for(let j=0;j<15;j++)side.panel(r(-.056,.056),r(-.235,.212),-.0007,r(.001,.008),.0007,M.plain,0x817b70)
  }
  const back=tv.child(0,.38*w,.308*w,PI)
  slip(back,.043,.015,-.001,.146,.074,'plate',-.014)
  back.box(-.162,-.06,-.008,.11,.072,.018,M.plain,0x282927)
  for(let i=0;i<3;i++){
    const x=-.19+i*.027
    back.bar([x,-.06,-.016],[x,-.06,-.032],.009,M.metal,0xa59b85,8,.009,1)
    back.bar([x,-.06,-.032],[x,-.06,-.033],.006,M.plain,[0xe2b44c,0xd8d2b7,0x983c31][i],8,.006,1)
    back.bar([x,-.06,-.033],[x,-.06,-.034],.003,M.plain,ink,6,.003,1)
  }
  // A small shielded cable splitter on the left shoulder. Feet touch the
  // moulded cover, leaving all cooling slots and the repair receipt clear.
  const q=tv.child(-.25,.7145*w+.0014,-.181*w,-.071)
  for(const s of [-1,1])q.box(s*.057,.003,0,.016,.006,.069,M.plain,0x353530)
  q.box(0,.022,0,.157,.033,.092,M.metal,0x999386)
  q.box(0,.0385,0,.159,.003,.094,M.plain,0xaa9d85)
  q.floor(-.004,.0403,.001,.129,.046,M.sticker,0xffffff,.96,crop(q,'cable'))
  q.panel(0,.022,-.0464,.148,.023,M.plain,0x655e51)
  for(let i=0;i<3;i++){
    const x=(i-1)*.047
    q.bar([x,.022,.043],[x,.022,.059],.009,M.metal,0xb2aa98,6,.008,1)
    q.bar([x,.022,.059],[x,.022,.06],.004,M.plain,0x392f21,7,.004,1)
    for(let j=0;j<5;j++)q.panel(x+(j-2)*.006,.021,-.047,.003,.012,M.plain,0x272723)
  }
  q.wire([-.047,.022,.06],[-.061,.015,.108],-.006,.004,0x5d5650,4)
  q.wire([-.061,.015,.108],[-.071,-.335,.438],.055,.004,0x6a6256,9)
  // The second lead terminates on the back wall, 12 mm of wainscot in
  // front of the plaster. Project the socket position into the tilted box.
  const toBox=(x,y,z)=>{
    const at=tv.at(x,y,z),dx=at[0]-q.x,dz=at[2]-q.z
    return [dx*q.c-dz*q.s,at[1]-q.y,dx*q.s+dz*q.c]
  }
  const outlet=tv.child(-.147,.113,.383)
  outlet.box(0,0,0,.063,.064,.017,M.plain,0xc3b89b)
  outlet.bar([0,0,-.008],[0,0,-.039],.009,M.metal,0x9c8a64,7,.007,1)
  q.wire([-.071,-.335,.438],toBox(-.147,.113,.344),.052,.004,0x6a6256,9)
  q.wire([.047,.022,.06],[.021,.018,.149],-.017,.004,ink,6)
  q.wire([.021,.018,.149],[.221,-.004,.404],-.023,.004,ink,8)
  q.wire([.221,-.004,.404],toBox(-.044,.253,.272),.028,.004,ink,8)
  back.bar([.044,-.045,-.003],[.044,-.045,-.033],.011,M.metal,0xb0a993,7,.009,1)
}

// A key ring on a bent brass hook. The two worn keys have different cuts.
function keys(p){
  p.box(0,0,-.004,.032,.052,.009,M.metal,0x7a5937)
  pipe(p,[[0,0,-.008],[0,-.013,-.038],[0,-.008,-.049],[0,.004,-.05]],.004,0x887352,M.metal,6)
  const at=i=>[.022*cos(TAU*i/14),-.029+.022*sin(TAU*i/14),-.036]
  for(let i=0;i<14;i++)p.bar(at(i),at(i+1),.0019,M.metal,0xbba875,4)
  for(const s of [-1,1]){
    const q=p.child(.007*s,-.056,-.036+s*.002,s*.35),col=s>0?0xb7a383:0x948462
    q.bar([0,0,.002],[0,0,-.002],.011,M.metal,col,10,.011,true)
    q.panel(0,.005,-.0023,.006,.004,M.plain,ink)
    q.box(.004*s,-.024,0,.007,.034,.003,M.metal,col)
    for(let j=0;j<3;j++)q.box(.009*s,-.024-j*.006,0,.007-.001*j,.003,.003,M.metal,col)
  }
  p.wire([.004,-.041,-.036],[.029,-.072,-.03],.011,.002,0xae3620,5)
  p.box(.032,-.085,-.03,.018,.034,.008,M.plain,0x8c2a1a)
}

function shoppingBag(q){
  // Loop handles bear on a peg on the inside of the open door.
  q.bar([0,0,0],[0,0,-.061],.006,M.metal,0x826542,6,.012,1)
  for(const t of [-1,1]){
    const p=(i,k)=>[t*.113*i/6+k*.009,-.263*i/6,-.038+.006*cos(i*1.67)]
    for(let i=0;i<6;i++)q.face(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),M.cloth,0x557066)
  }
  const pt=(i,t)=>[(i/14-.5)*(.336-.031*t),-.236-.34*t+.016*sin(i*1.53)*t-.03*sin(i*PI/14)*(1-t),
    -.046-.014*sin(i*1.74+t)-.031*sin(t*PI)*sin(i*PI/14)]
  for(let i=0;i<14;i++){
    for(const [a,b] of [[0,.09],[.09,.45],[.45,.91],[.91,1]]){
      q.face(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),M.cloth,a===0?0x384e47:i%4===1?0x819183:0x617c70,
        .89+.12*cos(i*1.74+b))
    }
    const rear=j=>[pt(j,1)[0],pt(j,1)[1],-.007]
    q.face(pt(i,1),pt(i+1,1),rear(i+1),rear(i),M.cloth,0x384e47)
  }
}

export function doorMarks(leaf,side){
  const r=rng(809+side)
  const front=leaf.child(0,0,-.028)
  if(side>0){
    slip(front,.002,1.492,-.0018,.335,.336,'fortune',-.033)
    for(const t of [-1,1])front.panel(.146*t,1.651-.004*t,-.0024,.056,.019,M.cloth,0xc19f67,.858)
    shoppingBag(leaf.child(-.038,1.733,.028,PI))
  }else{
    // A note pinned to the bare leaf and torn traces of older paper.
    slip(front,-.032,1.594,-.0019,.164,.168,'note',.053)
    front.bar([-.033,1.669,0],[-.033,1.669,-.006],.006,M.plain,0x9c3b25,7,.005,1)
    keys(front.child(.118,1.482,0))
    for(const s of [-1,1])for(let j=0;j<7;j++){
      const x=.152*s+r(-.014,.014),y=r(1.36,1.642),u=r(.004,.021)
      front.face([x-u,y,-.001],[x,y-.005,-.001],[x+u,y+.011,-.001],[x-.003,y+.005,-.001],M.cloth,j%3?0x9a7356:0xc5a479)
    }
  }
  // Nail holes, handle scuffs and worn kick marks, within the original leaf.
  for(const s of [0,PI]){
    const p=leaf.child(0,0,0,s)
    for(let j=0;j<37;j++){
      const handle=(s?1:-1)*side*.253
      const x=j<18?handle+r(-.019,.021):r(-.204,.198)
      const y=j<18?r(.966,1.041):r(.187,.365),z=j<18?-.076:-.029
      const l=r(.003,j<18?.011:.037)
      p.face([x-l,y,z],[x,y-.003,z],[x+l*.3,y+.002,z],[x-.001,y+.003,z],j<18?M.metal:M.wood,j%3?0xa57b57:0x583a26,.88)
    }
  }
}
