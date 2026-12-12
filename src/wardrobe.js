import { floor, min, rng } from './math.js'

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
  knit:7,rib:8,pindot:9,plaid:10,track:11,denim:12,oil:13
}
const shirtColors={
  white:[0xeee4cf,0xe3dfcc,0xe7e6dc,0xd3d8ce,0xddd9c3],
  pale:[0x94adc3,0xd1bb9b,0xc9aa80,0xcbbfb1,0x9baf99,0xb2c1ba,0x968782],
  warm:[0xa95850,0x635c75,0x485f7c,0x4d796d,0x85576d,0xac7645,0x748983,0x934b38],
  indigo:[0x405774,0x374662,0x41526a,0x34434a,0x354e65],
  work:[0x686e55,0x6d6654,0x454944,0x4d5a55,0x687373,0x725a48],
  wool:[0x4a4954,0x465042,0x733532,0x6a4b40,0x635363,0x38495f,0x303b38,0x9b6949,0x825749],
  dark:[0x353943,0x292e33,0x463c3a,0x26262d,0x3f4547,0x4c4c3d,0x514244]
}
const trouserColors=[0x493e39,0x514f4a,0x37373b,0x353b48,0x3b464c,0x30343b,0x363128,0x424639,0x292932]
const denimColors=[0x3d556b,0x4e677f,0x384f63,0x475869,0x596978]
const bags=[0x902e20,0x795234,0x576b48,0x927044,0x684842,0x3a506b,0xa94435,
  0x41434b,0xb98e59,0x3f655d,0xa4573f,0x72293e,0xd1bea1,0x705a72,0x395548,0x354252,0x945964]
const summer=['open','stripe','polo','plaid','tee','linen','henley','check','jersey','cotton']
const cool=['cardigan','vest','pullover','check','plaid','open','rib','mandarin','linen','polo']
const cold=['padded','field','sweater','pea','cardigan','sport','vest','quilt','cotton','rib']
const female=['blouse','sprigs','pindot','tunic']
const male=['traditional','pencil','open','twill']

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
  const {jacket,warm,feminine,age}=p
  const season=jacket?cold:warm?summer:cool
  const personal=feminine?female:male
  const severe=p.coat
  const preferences=age>.75?(warm?(feminine?['sprigs','tunic','pindot']:['open','traditional','linen']):
    ['vest','cardigan','rib','mandarin','quilt']):[]
  const options=[...preferences,...(severe?['quilt','padded','pea','field','sweater']:[]),
    ...season,...personal]
  if(warm&&!feminine&&age>.61)options.push('singlet')
  const pool=options.filter(k=>!seen.has(k))
  if(preferences.length){
    const favourite=preferences.filter(k=>!seen.has(k))
    if(favourite.length)return pick(r,favourite)
  }
  return pick(r,pool.length?pool:options)
}

function topSpec(p,r){
  const {look,jacket,warm,feminine}=p
  const deep=jacket?'wool':'warm'
  switch(look){
    case 'singlet':return ['white','rib']
    case 'porter':return [jacket?'work':'pale','plaid']
    case 'hawker':return [jacket?'wool':'warm',feminine?'flower':'gingham']
    case 'repair':return [r()<.77?'indigo':'work','oil']
    case 'clerk':return [jacket?'indigo':'white','linen']
    case 'post':return ['work','twill']
    case 'tailor':return [deep,feminine?'pindot':'plaid']
    case 'open':return [jacket?'dark':'white','linen']
    case 'pencil':return [jacket?'indigo':'pale','linen']
    case 'stripe':return ['indigo','stripes']
    case 'polo':return [deep,'rib']
    case 'jersey':case 'sport':return [jacket?'indigo':'warm','track']
    case 'blouse':case 'pindot':return [deep,'pindot']
    case 'sprigs':case 'tunic':return [deep,'flower']
    case 'plaid':return [deep,'plaid']
    case 'check':return ['pale','gingham']
    case 'traditional':case 'mandarin':return [jacket?'dark':r()<.5?'indigo':'pale','linen']
    case 'vest':return ['wool',r()<.74?'argyle':'knit']
    case 'rib':case 'cardigan':return ['wool','knit']
    case 'pullover':case 'sweater':return [deep,'argyle']
    case 'pea':return ['dark','twill']
    case 'padded':case 'quilt':return [deep,'plain']
    case 'field':case 'twill':return [jacket?'work':'indigo','twill']
    default:return [jacket?'wool':warm?'pale':'warm','linen']
  }
}

// Stable for one visit and clock interval. Changing the shirt never consumes
// a path random number, so edits to a pattern cannot reorder street traffic.
function outfit(people,conditions,seed){
  const {temp,rain,period}=conditions
  const r=rng(seed^0x27ad4747),colours=[],usedBags=[],seen=new Set(),parcels=[]
  for(const p of people){
    const {role,warm,jacket,feminine,age,coat}=p
    const wet=rain>.045,hot=warm&&temp>27&&!wet,elder=age>.742
    let look=role==='porter'?(warm&&!wet?'singlet':'porter'):role==='produce'?'hawker':role
    if(!look)look=residentTop(p,r,seen)
    seen.add(look)
    p.look=look
    p.wet=wet&&p.gear!==3
    if(p.gear===3)p.canopy=p.variant>.51?print.plain:
      feminine?(p.variant<.236?print.flower:print.pindot):print.gingham
    const [family,dye]=topSpec(p,r)
    p.shirt=colour(r,shirtColors[family],colours)
    p.pattern=print[dye]
    p.under=pick(r,look==='vest'||look==='cardigan'?shirtColors.white:[0xc6c4b8,0xe0d8bd,0xc7c9bf,0xc2cacd])
    p.trim=pick(r,[0x633434,0x29534e,0x9d7537,0x714845,0x293947,0x433d39,0xd5bc90])
    p.bag=colour(r,bags,usedBags)
    p.motif=look==='sport'||look==='jersey'?2:look==='check'||look==='plaid'?1:dye==='flower'?3:0
    p.stance=r(-1,1)
    p.loose=r(-.65,.86)+(elder?.34:0)
    p.belly=(.011+.16*(p.build-1)+.019*age)*r(.63,1.26)
    p.sleeve=jacket?0:look==='singlet'?4:warm?1:role==='clerk'||role==='repair'?2:r()<.39?2:0
    if(warm&&['open','check','pencil','hawker','repair'].includes(look)&&r()<.53)p.sleeve=2
    if(warm&&feminine&&['blouse','pindot','sprigs','tunic'].includes(look))p.sleeve=3
    p.cut=elder?pick(r,['pleated','wide','straight']):pick(r,['denim','straight','narrow','wide','pleated'])
    if(look==='open'||look==='pencil')p.cut='pleated'
    if(hot&&r()<(elder?.31:.58))p.cut=pick(r,feminine?['crop','crop','rolled']:['shorts','rolled','bermuda'])
    if(look==='tunic'||look==='mandarin')p.cut=warm?'crop':'wide'
    if(role==='porter')p.cut=hot?pick(r,['shorts','rolled','bermuda']):wet&&!coat?'rolled':'work'
    if(role==='repair')p.cut='work'
    if(role==='produce')p.cut=warm?'rolled':'wide'
    if(role==='clerk')p.cut=warm?'crop':'straight'
    if(role==='post')p.cut='straight'
    p.pants=pick(r,p.cut==='denim'||p.cut==='rolled'?denimColors:trouserColors)
    p.footwear=elder?pick(r,['cloth','cloth','loafer']):pick(r,['trainer','loafer','cloth','canvas'])
    if(hot&&r()<.53)p.footwear='sandal'
    if(role==='porter')p.footwear='canvas'
    if(role==='repair')p.footwear=wet?'rubber':'canvas'
    if(role==='produce')p.footwear=hot?'sandal':'cloth'
    if(role==='clerk')p.footwear='rubber'
    if(role==='post')p.footwear='loafer'
    if(p.cut==='pleated'&&p.footwear==='trainer')p.footwear='loafer'
    if(role==='post'){
      p.bag=pick(r,[0x3c523b,0x3d4937,0x4b5540])
      p.cap=true
    }
    if(role==='repair')p.cap=wet||r()<.35
    if(role==='produce')p.cap=wet||r()<.29
    if(role==='clerk'||role==='tailor')p.cap=false
    if(!role&&p.cap&&r()<(hot?.39:.58))p.cap=false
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

// Keep vertical coordinates in a four-unit band. The left and right seam
// always use u=0 and u=1, even around a narrowed or rolled-up sleeve.
export function textile(pattern,y,sleeve=false){
  return (sleeve?-190:-126)+4*pattern+1.6*y
}
