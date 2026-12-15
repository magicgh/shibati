import { floor, min, rng, tint } from './math.js'
import { hairPlan } from './portraitLocks.js'

// A shift consumes one existing pedestrian slot. The cart keeper is created
// by coolVendor only while its cart is trading and never joins this pool.
const trades=[
  {role:'porter',hours:[[6,19]],slot:1},
  {role:'produce',hours:[[5.5,18.5]],slot:2,dry:true},
  {role:'repair',hours:[[7.5,18.5]]},
  {role:'clerk',hours:[[6.5,14.5],[16.5,21]]},
  {role:'post',hours:[[7,11.5]]},
  {role:'tailor',hours:[[12,17.5]]}
]
const seller='coolVendor'
const pick=(r,a)=>a[floor(r(0,a.length))]
const trading=(trade,hour,rain)=>!(trade.dry&&rain>=.18)&&trade.hours.some(([a,b])=>hour>=a&&hour<b)
function shiftMask(hour,rain){
  let jobs=0
  for(let i=0;i<trades.length;i++)if(trading(trades[i],hour,rain))jobs|=1<<i
  return jobs
}
function streetTrades(count,main,{hour,rain},seed){
  const roles=Array(count).fill('')
  const shift=[]
  for(const trade of trades){
    if(!trading(trade,hour,rain))continue
    const {role,slot}=trade
    if(slot!==undefined){
      if(slot<main)roles[slot]=role
    }else shift.push(role)
  }
  // Keep a local resident near the top. Only carriers need fixed clearance
  // on the wide central path, so the remaining trades can swap locations.
  const r=rng(seed^0x95d73d7b)
  for(let i=1;shift.length&&i<main;i++){
    if(!roles[i])roles[i]=shift.splice(floor(r(0,shift.length)),1)[0]
  }
  return roles
}


// The pattern code is packed into a separate region of cloth UV space.
// Reuse the same region on all levels, sleeves, folded collars and pockets.
const print={
  plain:0,linen:1,gingham:2,flower:3,stripes:4,argyle:5,twill:6,
  knit:7,rib:8,pindot:9,plaid:10,track:11,denim:12,oil:13,
  camo:14,hound:15,cord:16,logo:17,leather:18
}
// Faded cotton and drill, wholesale-market synthetics, army surplus,
// post-office green and the blue and white of the district schools.
const shirtColors={
  white:[0xeee4cf,0xe3dfcc,0xe7e6dc,0xd3d8ce,0xddd9c3],
  pale:[0x94adc3,0xd1bb9b,0xc9aa80,0xcbbfb1,0x9baf99,0xb2c1ba,0x968782],
  warm:[0xa95850,0x635c75,0x485f7c,0x4d796d,0x85576d,0xac7645,0x748983,0x934b38],
  indigo:[0x405774,0x374662,0x41526a,0x34434a,0x354e65],
  work:[0x686e55,0x6d6654,0x454944,0x4d5a55,0x687373,0x725a48],
  wool:[0x4a4954,0x465042,0x733532,0x6a4b40,0x635363,0x38495f,0x303b38,0x9b6949,0x825749],
  dark:[0x353943,0x292e33,0x463c3a,0x26262d,0x3f4547,0x4c4c3d,0x514244],
  bright:[0xb3342d,0xc0582f,0xcf9f36,0x3d74b0,0x2c8a80,0x873a71,0xc96f86,0x58924a,0x2f4f9a,0xd8d2c4],
  pastel:[0xd5a1b0,0xc1aed2,0xa2c3d6,0xdcc890,0xd2b19a,0xafcaa9,0xe2c7c1],
  army:[0x5b5e3b,0x545f3e,0x63624a,0x4b5236],
  khaki:[0x857a58,0x7a7155,0x8b7e60,0x6c6850],
  grey:[0x5e6167,0x6a6a68,0x53575d,0x746f66,0x4a4f58],
  navy:[0x2f3a4f,0x2a3347,0x353d4f],
  postal:[0x2e5a3b,0x2b5437,0x34603f],
  school:[0x2c4e8b,0x2a5a9d,0x8c2a2e,0x2d6a4b],
  camo:[0x6f6d4b,0x76704f,0x67694a],
  leather:[0x2a2522,0x3a2a22,0x242020,0x4a3426]
}
const trouserColors=[0x493e39,0x514f4a,0x37373b,0x353b48,0x3b464c,0x30343b,0x363128,0x424639,0x292932]
const lightTrousers=[0x7b7160,0x8a8273,0x6a6c6c,0x9c917a,0x77735f,0x5f5a52,0x847966]
const denimColors=[0x3d556b,0x4e677f,0x384f63,0x475869,0x596978]
const trackColors=[0x24304c,0x2a2a30,0x7d2a2b,0x2e4a7a,0x3e4a3f]
const coverColors=[0x2f3d55,0x2b2b2f,0xd6d0c0,0x4d5a7a,0x7a3a45]
const bags=[0x902e20,0x795234,0x576b48,0x927044,0x684842,0x3a506b,0xa94435,
  0x41434b,0xb98e59,0x3f655d,0xa4573f,0x72293e,0xd1bea1,0x705a72,0x395548,0x354252,0x945964]

// Tops by weather band and by generation. Elders keep to the Mao suit,
// frog-fastened jackets and cardigans. The young follow the market stalls.
const tops={
  hot:{
    elderM:['singlet','open','traditional','linen','henley'],elderF:['sprigs','tunic','pindot','blouse'],
    youngM:['tee','tee','polo','jersey','overshirt','stripe','check'],youngF:['tee','blouse','pindot','sprigs','polo','stripe'],
    adultM:['open','polo','check','stripe','tee','pencil','plaid','overshirt','henley','singlet'],
    adultF:['blouse','sprigs','pindot','tee','polo','tunic','check']
  },
  mild:{
    elderM:['mao','cardigan','vest','pencil','rib'],elderF:['cardigan','blouse','tunic','vest','rib'],
    youngM:['track','tee','plaid','check','rib','overshirt'],youngF:['track','tee','rib','blouse','stripe','plaid'],
    adultM:['pencil','plaid','check','polo','rib','track','cardigan','open'],
    adultF:['cardigan','blouse','rib','plaid','pindot','track','stripe']
  },
  cool:{
    elderM:['mao','cardigan','vest','suit','mandarin'],elderF:['cardigan','mandarin','quilt','vest','sweater'],
    youngM:['track','leather','field','sweater','camo','down'],youngF:['track','down','turtle','sweater','hound','field'],
    adultM:['suit','leather','field','pea','sweater','mao','track','vest'],
    adultF:['cardigan','turtle','hound','sweater','field','quilt','track']
  },
  cold:{
    elderM:['mao','padded','quilt','suit'],elderF:['padded','quilt','mandarin','cardigan'],
    youngM:['down','leather','track','sport','pea'],youngF:['down','down','turtle','track','pea'],
    adultM:['padded','suit','leather','down','pea','field','sweater'],
    adultF:['down','padded','turtle','pea','hound','quilt']
  }
}
// Construction used by the garment builder for each look.
const construction={hound:'field',army:'mao',cotton:'linen',sport:'track'}

function nearest(rgb,used){
  let distance=Infinity
  for(const c of used){
    const d=((c>>16)-(rgb>>16))**2+(((c>>8)&255)-((rgb>>8)&255))**2+((c&255)-(rgb&255))**2
    distance=min(distance,d)
  }
  return distance
}
function colour(r,choices,used){
  // Distinct new cloth per person, with the strongest contrast between
  // consecutive walkers. Keep colours within the same family of old dyes.
  let best,score=-1
  for(let i=0;i<choices.length;i++){
    const c=choices[i],value=min(1400,nearest(c,used))*(.71+r()*.29)
    if(value>score){score=value;best=c}
  }
  used.push(best)
  return best
}
function residentTop(p,r,seen){
  const {jacket,warm,feminine,age,coat}=p
  const band=warm?'hot':!jacket?'mild':coat?'cold':'cool'
  const generation=age>.75?'elder':age<.3?'young':'adult'
  const options=tops[band][generation+(feminine?'F':'M')]
  // Elders mostly keep to their own favourites, even on a crowded day.
  const pool=options.filter(k=>!seen.has(k))
  return pick(r,pool.length?pool:options)
}

function topSpec(p,r){
  const {look,jacket,warm,feminine,age}=p
  const deep=jacket?'wool':'warm'
  switch(p.top??look){
    case 'singlet':return [r()<.8?'white':'pale','rib']
    case 'porter':return [jacket?'work':'pale','plaid']
    case 'hawker':return [jacket?'wool':'warm',feminine?'flower':'gingham']
    case 'repair':return [r()<.77?'indigo':'work','oil']
    case 'clerk':case 'smock':return [jacket?'indigo':'white','linen']
    case 'post':return ['postal','twill']
    case 'tailor':return [deep,feminine?'pindot':'plaid']
    case 'open':return [jacket?'dark':'white','linen']
    case 'pencil':return [jacket?'indigo':'pale','linen']
    case 'stripe':return ['indigo','stripes']
    case 'polo':return [age<.3?'bright':deep,'rib']
    case 'jersey':return [jacket?'indigo':'warm','track']
    case 'tee':return [age<.35&&r()<.6?'bright':r()<.55?'white':'pale',r()<.6?'logo':'plain']
    case 'overshirt':return [r()<.5?'pale':'indigo',r()<.4?'plaid':r()<.5?'gingham':'linen']
    case 'track':return [age<.4&&r()<.7?'bright':'navy','plain']
    case 'school':return ['school','plain']
    case 'down':return [age<.5||feminine?'bright':'dark','plain']
    case 'leather':return ['leather','leather']
    case 'suit':return [pick(r,['grey','navy','dark','khaki']),r()<.28?'hound':r()<.3?'cord':'twill']
    case 'mao':return [p.look==='army'?'army':pick(r,['grey','navy','khaki','grey']),'twill']
    case 'camo':return ['camo','camo']
    case 'turtle':return [feminine&&r()<.5?'pastel':'wool','rib']
    case 'blouse':case 'pindot':return [feminine&&age<.6&&r()<.45?'pastel':deep,'pindot']
    case 'sprigs':case 'tunic':return [deep,'flower']
    case 'plaid':return [deep,'plaid']
    case 'check':return ['pale','gingham']
    case 'traditional':case 'mandarin':return [jacket?'dark':r()<.5?'indigo':'pale','linen']
    case 'vest':return ['wool',r()<.74?'argyle':'knit']
    case 'rib':case 'cardigan':return [feminine&&!jacket&&r()<.4?'pastel':'wool','knit']
    case 'pullover':case 'sweater':return [deep,'argyle']
    case 'pea':return ['dark','twill']
    case 'padded':case 'quilt':return [feminine&&r()<.55?'bright':deep,'plain']
    case 'field':return [jacket?'work':'indigo',p.look==='hound'?'hound':'twill']
    case 'twill':return [jacket?'work':'indigo','twill']
    default:return [jacket?'wool':warm?'pale':'warm','linen']
  }
}

// Weekday school runs of the Houci Street pupils (1 January 2011 was a
// Saturday). No pupils during the summer and the Spring Festival holidays.
function schoolRun({index,hour}){
  if(index===undefined||(index+5)%7>4||index>=187&&index<243||index>=20&&index<45)return false
  return hour>=6.6&&hour<8.3||hour>=11.7&&hour<12.5||hour>=16.4&&hour<18.4
}

// Most heads stay bare. Porters and vendors shade themselves with straw in
// the summer sun, old men keep the green army cap or a cloth cap, and
// knitted hats come out in the cold. A hat only goes over hair it can sit
// on: loose, tied or pinned-up hair stays uncovered.
function hatFor(p,top,{hour=12,cloud=.5},r,wet){
  const {role,age,feminine,coat,jacket,warm}=p
  if(role==='clerk'||role==='tailor'||top==='school')return ''
  if(feminine&&!hairPlan(p).waved)return ''
  const sun=warm&&!wet&&cloud<.92&&hour>=8.5&&hour<18.5
  const umbrella=p.gear===3
  const chance=k=>r()<k
  if(role==='post')return chance(.8)?'post':''
  if(role==='porter'||role==='produce'){
    const porter=role==='porter'
    if(sun)return chance(porter?.6:.5)?'straw':''
    if(wet)return chance(.55)?chance(.4)?'straw':'cap':''
    if(coat)return chance(.36)?'knit':porter&&age>.5&&chance(.22)?'army':''
    return chance(porter?.28:.14)?age>.55&&chance(.4)?'army':'cap':''
  }
  if(role==='repair')return wet||chance(.32)?coat?'knit':'cap':''
  if(age>.742){
    if(feminine)return coat&&chance(.42)?'knit':''
    if(coat)return chance(.3)?'knit':chance(.36)?'army':chance(.25)?'flat':''
    if(jacket)return chance(.18)?'army':chance(.15)?'flat':''
    if(sun&&!umbrella)return chance(.16)?'straw':chance(.08)?'army':''
    return chance(.12)?'army':chance(.05)?'flat':''
  }
  if(coat)return chance(feminine?.25:.13)?'knit':''
  if(!feminine&&warm&&!umbrella&&age<.55)return chance(.12)?'cap':''
  return !feminine&&chance(.04)?'cap':''
}

// Stable for one visit and clock interval. Changing the shirt never consumes
// a path random number, so edits to a pattern cannot reorder street traffic.
function outfit(people,conditions,seed){
  const {temp,rain,period}=conditions
  const r=rng(seed^0x27ad4747),colours=[],usedBags=[],seen=new Set(),parcels=[],inners=[]
  const hats=rng(seed^0x6a7c3d1)
  const pupils=schoolRun(conditions)
  for(const p of people){
    const {role,warm,jacket,feminine,age,coat}=p
    const wet=rain>.045,hot=warm&&temp>27&&!wet,elder=age>.742
    let look=role==='porter'?(warm&&!wet?'singlet':'porter'):role==='produce'?'hawker':role
    if(!look)look=pupils&&age<.11&&!p.edited&&r()<.86?'school':residentTop(p,r,seen)
    seen.add(look)
    p.look=look
    let top=construction[look]??look
    // Trades keep a working uniform, chosen from what the job allows.
    if(role==='porter')top=look==='singlet'?(r()<.42?'overshirt':'singlet'):
      jacket?pick(r,['suit','suit','camo','mao','porter']):r()<.4?'overshirt':'porter'
    if(role==='produce')top=feminine?(jacket?pick(r,['quilt','mandarin','hawker']):pick(r,['hawker','sprigs','pindot'])):
      jacket?pick(r,['mao','hawker','camo']):pick(r,['hawker','check','hawker'])
    if(role==='clerk')top='smock'
    if(role==='tailor')top=jacket?'cardigan':warm?'tailor':'vest'
    p.top=top
    p.wet=wet&&p.gear!==3
    if(p.gear===3)p.canopy=p.variant>.51?print.plain:
      feminine?(p.variant<.236?print.flower:print.pindot):print.gingham
    const [family,dye]=topSpec(p,r)
    p.shirt=colour(r,shirtColors[family],colours)
    p.pattern=print[dye]
    p.under=pick(r,top==='vest'||top==='cardigan'?shirtColors.white:[0xc6c4b8,0xe0d8bd,0xc7c9bf,0xc2cacd])
    p.trim=pick(r,[0x633434,0x29534e,0x9d7537,0x714845,0x293947,0x433d39,0xd5bc90])
    p.bag=colour(r,bags,usedBags)
    p.motif=look==='sport'||look==='jersey'?2:look==='check'||look==='plaid'?1:dye==='flower'?3:0
    p.stance=r(-1,1)
    p.loose=r(-.65,.86)+(elder?.34:0)+(top==='suit'&&role==='porter'?.4:0)
    p.belly=(.011+.16*(p.build-1)+.019*age)*r(.63,1.26)
    p.sleeve=jacket?0:top==='singlet'?4:warm?1:role==='clerk'||role==='repair'?2:r()<.39?2:0
    if(warm&&['open','check','pencil','hawker','repair','overshirt'].includes(top)&&r()<.53)p.sleeve=2
    if(warm&&feminine&&['blouse','pindot','sprigs','tunic'].includes(top))p.sleeve=3
    if(!jacket&&['track','school','cardigan','rib','turtle'].includes(top))p.sleeve=warm&&top==='school'?1:0
    // A second garment shows at the opening: a sweater or shirt under the
    // old suit, a singlet or tee under an unbuttoned shirt or track top.
    p.open=top==='overshirt'||(top==='track'||top==='school')&&!coat&&!warm&&r()<.42
    if(p.open||top==='suit'){
      const knit=top==='suit'&&(coat||r()<.5)
      const singlet=top==='overshirt'&&r()<.6
      p.inner=colour(r,knit?shirtColors.wool:singlet?shirtColors.white:
        top==='suit'?[...shirtColors.white,...shirtColors.pale]:[...shirtColors.white,...shirtColors.bright],inners)
      p.innerPattern=knit?print.knit:singlet?print.rib:top==='suit'?print.linen:r()<.5?print.logo:print.plain
      p.innerTop=knit?'sweater':singlet?'singlet':top==='suit'?'shirt':'tee'
      if(top==='suit')p.under=p.inner
    }
    if(top==='track'||top==='school'||top==='jersey')p.stripe=pick(r,[0xe3ded2,0xe8e2d2,top==='school'?0xe6e4dc:0xc7a43e])
    p.cut=elder?pick(r,['pleated','wide','straight']):pick(r,['denim','straight','narrow','wide','pleated'])
    if(top==='open'||top==='pencil'||top==='suit'||top==='mao')p.cut='pleated'
    if(hot&&r()<(elder?.31:.58))p.cut=pick(r,feminine?['crop','crop','rolled']:['shorts','rolled','bermuda'])
    if(top==='tunic'||top==='mandarin')p.cut=warm?'crop':'wide'
    if(role==='porter')p.cut=hot?pick(r,['shorts','rolled','bermuda']):wet&&!coat?'rolled':'work'
    if(role==='repair')p.cut='work'
    if(role==='produce')p.cut=warm?'rolled':'wide'
    if(role==='clerk')p.cut=warm?'crop':'straight'
    if(role==='post')p.cut='straight'
    if(top==='school'||top==='track'&&r()<.55)p.cut=hot&&top==='track'?'bermuda':'straight'
    p.pants=pick(r,p.cut==='denim'||p.cut==='rolled'?denimColors:
      warm&&r()<.55||top==='mao'&&r()<.4?lightTrousers:trouserColors)
    p.legPrint=p.cut==='work'?print.oil:p.cut==='denim'||p.cut==='rolled'?print.denim:
      elder&&r()<.3?print.cord:print.twill
    if(top==='camo'&&r()<.62){p.pants=p.shirt;p.legPrint=print.camo}
    if(top==='mao'&&r()<.5)p.pants=p.shirt
    if(top==='suit'&&role!=='porter'&&r()<.5)p.pants=p.shirt
    if(role==='post'){p.pants=tint(p.shirt,.82);p.legPrint=print.twill}
    if(top==='school'||top==='track'&&(p.cut==='straight'||p.cut==='bermuda')){
      p.pants=top==='school'?p.shirt:pick(r,trackColors)
      p.legPrint=print.plain
      p.legStripe=p.stripe
    }
    p.footwear=elder?pick(r,['cloth','cloth','loafer']):pick(r,['trainer','loafer','cloth','canvas'])
    if(hot&&r()<.53)p.footwear='sandal'
    if(top==='suit'||top==='mao'||top==='leather')p.footwear=elder&&r()<.5?'cloth':'loafer'
    if(top==='school'||top==='track'||age<.2&&!hot)p.footwear='trainer'
    if(role==='porter')p.footwear='canvas'
    if(role==='repair')p.footwear=wet?'rubber':'canvas'
    if(role==='produce')p.footwear=wet?'rubber':hot?'sandal':'cloth'
    if(role==='clerk')p.footwear='rubber'
    if(role==='post')p.footwear='loafer'
    if(p.cut==='pleated'&&p.footwear==='trainer')p.footwear='loafer'
    p.shoe=p.footwear==='trainer'&&(age<.3||top==='school')?pick(r,[0xd6d2c6,0xcfcbc0,0xd9d4c5,0x3a4256]):0
    // Oversleeves keep cuffs out of the brine, the till and the machine oil.
    p.covers=0
    if(p.sleeve===0&&(role==='clerk'||role==='produce'||role==='tailor'||role==='repair'&&r()<.55||
      !role&&feminine&&age>.45&&r()<.16)){
      p.covers=role==='produce'||!role?pick(r,[0x6f3546,0x3f5b78,0x6b6d3f,0x7f4a33]):pick(r,coverColors)
      p.coverPattern=role==='produce'||!role?pick(r,[print.flower,print.pindot,print.gingham]):print.plain
    }
    if(role==='tailor')p.glasses=true
    if(role==='post')p.bag=pick(r,[0x3c523b,0x3d4937,0x4b5540])
    p.hat=hatFor(p,top,conditions,hats,wet)
    p.cap=!!p.hat
    if(top==='school'&&!p.edited&&p.gear!==3)p.gear=2
    if(p.gear===1&&!role){
      const choices=period==='morning'?['basket','basket','canvas','bag']:['canvas','bag','basket']
      const rest=choices.filter(k=>!parcels.includes(k))
      p.parcel=pick(r,rest.length?rest:choices)
      parcels.push(p.parcel)
    }
  }
  return people
}

export { trades, seller, streetTrades, shiftMask, outfit, print }

// Three units per print, keeping garment heights inside each band. The
// left and right seam always use u=0 and u=1, even around a rolled sleeve.
export function textile(pattern,y,sleeve=false){
  return (sleeve?-190.5:-126.5)+3*pattern+1.6*y
}
