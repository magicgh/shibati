// All stock is measured from the centre of its footprint. The same branded
// meshes serve the back pantry, refrigerated display and street shelves.
import { M, PI, min, max, rng, sin, cos, smooth } from './math.js'
import { climate } from './climate.js'
import fava, {size as beanBag} from './brands/fava.js'
import weiyi, {size as soyMilk} from './brands/weiyi.js'
import tianyou, {size as milkCarton} from './brands/tianyou.js'
import cow, {size as freshMilk} from './brands/cow.js'
import bread, {size as loaf} from './brands/huashengyuan.js'
import soy, {size as sauce} from './brands/huanghuayuan.js'
import soda, {size as cola} from './brands/soda.js'
import pastry, {size as cake, riceSize, cartonSize} from './brands/pastry.js'
import pickles, {size as mustard, saltSize} from './brands/pickles.js'
import hotpotBase, {baseSizes} from './brands/hotpotBase.js'
import tianfu from './brands/sodaTianfu.js'
import {price} from './brands/prices.js'

const goods={
  fava:[fava,beanBag],weiyi:[weiyi,soyMilk],tianyou:[tianyou,milkCarton],
  cow:[cow,freshMilk],huashengyuan:[bread,loaf],huanghuayuan:[soy,sauce],
  soda:[soda,cola],pastry:[pastry,cake],pickles:[pickles,mustard],
  single:[pastry,cartonSize,'single'],rice:[pastry,riceSize,'rice'],
  salt:[pickles,saltSize,'salt'],
  hong99:[hotpotBase,baseSizes.hong99,'hong99'],
  qiaotou:[hotpotBase,baseSizes.qiaotou,'qiaotou'],
  qiuxia:[hotpotBase,baseSizes.qiuxia,'qiuxia'],
  // The paper-label 天府可乐 bottle keeps its own mould at every shelf size.
  tianfu:[(f,{seed,lite})=>tianfu(f,{seed,lite,long:true}),{w:.069,h:.247,d:.069}]
}

// The stall widths are inherited from the original street. Preserve aspect
// ratio when fitting a narrow slot rather than stretching the artwork.
export function item(f,id,x,y,z,angle=0,lite=false,options={}){
  const [build,shape,variant]=goods[id]
  const {maxWidth=1,maxHeight=1,maxDepth=1,seed,empty}=options
  const fit=min(1,maxWidth/shape.w,maxHeight/shape.h,maxDepth/shape.d)
  const key=seed??(Math.round(x*17631)^Math.round(y*7331)^Math.round(z*27527))
  const q=f.child(x,y,z,angle)
  if(empty){
    // Short return bottles use a different mould from the drinks on sale.
    build(q,{empty:true,seed:key,lite})
    return
  }
  build(q,{w:shape.w*fit,h:shape.h*fit,d:shape.d*fit,seed:key,lite,variant})
}

// Cut from the flap of a used carton. Pressed folds, a ragged front cut and
// the soft contacts under the six welded edges are part of the supporting
// surface. It has its own thickness so the paper never fights the wood.
function packetLiner(q,y,spots){
  const n=36,k=14,dx=.746/n,dz=.349/k
  const a=-1.597,b=-.244,top=y+.0025
  const bases=spots.map(([x,z,angle])=>[x,z,cos(angle),sin(angle)])
  const r=rng(6291),edge=0x946747,paper=0xa48862
  function vertex(i,j){
    const x=a+i*dx
    const z=b+j*dz+(j?0:r(-.0015,.0015)+(i===12?.008:i===34?.005:0))
    let distance=.12
    for(const [cx,cz,c,s] of bases){
      const u=(x-cx)*c-(z-cz)*s,v=(x-cx)*s+(z-cz)*c
      distance=min(distance,Math.hypot(max(0,Math.abs(u)-beanBag.w*.403),v))
    }
    const fold=i===15?.81:i===16?1.04:1
    const light=(.29+.71*smooth(.002,.044,distance))*fold*r(.955,1.031)*(1-.27*(j/k)**2)
    return {p:[x,top,z],light}
  }
  let row=Array.from({length:n+1},(_,i)=>vertex(i,0))
  for(let i=0;i<n;i++){
    const [x,,z]=row[i].p,[u,,v]=row[i+1].p
    q.face([x,y,z],[u,y,v],row[i+1].p,row[i].p,M.cloth,edge,[.58,.61,.96,1])
  }
  for(let j=1;j<=k;j++){
    const next=Array.from({length:n+1},(_,i)=>vertex(i,j))
    for(let i=0;i<n;i++){
      const p=row[i],v=row[i+1],t=next[i+1],s=next[i]
      q.face(p.p,v.p,t.p,s.p,M.cloth,paper,[p.light,v.light,t.light,s.light],
        [i*dx/1.8,j*dz/1.8,dx/1.8,dz/1.8])
    }
    row=next
  }
  for(const side of [-1,1]){
    const x=side<0?a:a+n*dx
    const p=q.child(x,y,b+dz*k/2,side*PI/2)
    p.panel(0,.00125,0,dz*k,.0025,M.cloth,edge)
    // The end of one flap was left turned up against the divider.
    if(side>0)p.face([-.106,.0025,0],[.112,.0025,0],[.088,.023,.009],[-.104,.027,.009],
      M.cloth,paper,[.61,.64,.93,.94])
  }
  return top
}

// The original shelf bays are 808 mm on centre with a 36 mm divider.
// A seller has pulled some bags forward. Others still show their backs.
// The small gaps behind them are left deliberately for replenishment.
export function localGroceries(q){
  const h=1.373
  const pack=(key,x,z,angle,lite=false)=>item(q,key,x,h,z,angle,lite)
  const bags=[[-1.505,-.098,3.02,true],[-1.326,-.193,-.134],[-1.144,-.134,.214],
    [-.955,-.183,-.124],[-1.361,-.025,3.07,true],[-.965,-.054,-.21,true]]
  const liner=packetLiner(q,h,bags)
  for(const [x,z,angle,lite] of bags)item(q,'fava',x,liner,z,angle,lite)

  pack('huashengyuan',-.496,-.184,-.045)
  pack('huashengyuan',-.306,-.139,.154)
  pack('huashengyuan',-.569,-.04,-.195,true)
  pack('huashengyuan',-.186,.048,3.03,true)

  pack('pickles',.103,-.164,.092)
  pack('pickles',.243,-.18,-.143)
  pack('pickles',.405,-.16,.227,true)
  pack('pickles',.198,-.081,3.13,true)
  pack('pickles',.363,-.063,-.194,true)
  pack('salt',.554,-.161,-.08)
  pack('salt',.713,-.147,.14)
  pack('salt',.639,-.036,-.127,true)

  pack('pastry',.93,-.197,.075)
  pack('pastry',1.125,-.164,-.055)
  pack('pastry',1.037,-.056,.177,true)
  pack('rice',1.317,-.177,.024)
  pack('rice',1.514,-.159,-.093,true)
  pack('rice',1.473,-.048,3.211,true)
  for(const [x,id] of [[-1.112,'fava'],[-.454,'huashengyuan'],[.157,'pickles'],
    [.597,'salt'],[1.008,'pastry'],[1.374,'rice']]){
    price(q,x,h-.02,-.2583,id,id==='huashengyuan'?.152:.127)
  }
}

export function summerDelivery(c){
  // Decide the delivery size once per calendar day. Crossing a temperature
  // threshold at dusk should not refill a partially empty bottle column.
  return c.season===2||climate.mean[c.month]+1.76*sin(c.index*17.573)>23
}

// A morning milk run leaves more cartons at the back. The retaining wires
// begin at z=-.219, and the back lining is at z=.19. Never reroll stock
// positions during sales. A front sample keeps each label visible all day.
export function chilled(q,shelves,c){
  const elapsed=max(0,min(1,(c.hour-7)/14))
  const day=c.hour>=6&&c.hour<21
  const heat=summerDelivery(c)
  const sold={
    tianyou:day?min(1,elapsed*2.46):1,
    cow:day?min(1,elapsed*1.87):1,
    weiyi:day?min(1,elapsed*1.17):1,
    soda:day?elapsed*(heat?1:.67):1,
    tianfu:day?elapsed*(heat?.9:.6):1
  }
  const rows=[
    [3,[-.215,-.131,-.046,.04,.126,.211],['tianyou','tianyou','tianyou','cow','cow','cow']],
    [2,[-.209,-.137,-.063,.018,.101,.185],['weiyi','weiyi','weiyi','weiyi','tianyou','tianyou']],
    [1,[-.206,-.125,-.042,.04,.119,.207],['tianfu','soda','tianfu','soda','soda','tianfu']]
  ]
  for(const [row,xs,ids] of rows){
    const y=shelves[row]+.0007
    for(let i=0;i<xs.length;i++){
      const id=ids[i],r=rng(c.index*7303+row*331+i*17+3486)
      const z=-.159+r(-.011,.02)
      const sample=row===3?i===1||i===4:row===2?i===2||i===0:i===1||i===4
      const labelBack=row===3&&i===2
      const keep=sample||labelBack||row===3&&i===5||row===2&&i===5
      const width=id==='cow'?.076:id==='weiyi'?.061:id==='soda'||id==='tianfu'?.07:.068
      const turn=id==='tianyou'?.124:.29
      // Older bottles get taken from the front and the last one in the
      // column is occasionally turned to show ingredients or the cap seal.
      const remaining=sold[id]
      const stock=1+(r()>.33?1:0)+(row===3?1:0)
      const floorCount=keep?(sample&&row===3&&stock>1&&remaining<.94?2:1):0
      const count=max(floorCount,stock-Math.floor(remaining*(stock+.05)+r(.04,.66)))
      for(let k=0;k<count;k++){
        const spin=row===1?[.53,0,-.88,.14,0,.82][i]:0
        const yaw=k===0&&labelBack?PI+.06:r(-turn,turn)*(k?1.42:1)+spin
        const x=xs[i]+r(-.0016,.0016)+(k===1?.004:k===2?-.004:0)
        const depth=z+k*.111+(!sample&&i%2===1?.019:0)+(labelBack?.007:0)+(row===2&&i===5?.027:0)+(row===1&&!sample?.014:0)
        item(q,id,x,y,depth,yaw,k>0||!(sample||labelBack),{maxWidth:width,maxDepth:.076,maxHeight:.304,seed:row*170+i*11+k})
      }
    }
  }
  price(q,-.137,shelves[3]-.018,-.2403,'tianyou',.109)
  price(q,.132,shelves[3]-.018,-.2403,'cow',.119)
  price(q,-.094,shelves[2]-.018,-.2403,'weiyi',.113)
  price(q,.043,shelves[1]-.018,-.2403,'soda',.11)
}

// The bakery's first drop arrives before opening. Retain two front packs
// in static stock. Sell these edge bags through the morning and afternoon.
export function deliveredBread(q,c){
  const r=rng(771+c.index*941)
  if(c.hour>=6.5&&c.hour<r(10,12.5))
    item(q,'huashengyuan',-.685,1.373,-.124,.16,true,{seed:311+c.index})
  if(c.hour>=6.5&&c.hour<r(13,17))
    item(q,'huashengyuan',-.119,1.373,-.143,-.21,true,{seed:592+c.index})
}

export function hangingPack(run,id,x,y,z,w,h,angle,seed,lite){
  const [build,shape]=goods[id]
  const width=min(w,shape.w*h/shape.h)
  build(run.child(x,y,z,angle),{w:width,h,d:shape.d*width/shape.w,seed,variant:'hang',lite})
}

// Small cartons tied at the counter with cotton cord. Their paper ends rest
// directly on the shelf. The two crossing loops pass outside the carton faces.
export function pastryBundle(q,seed=1){
  const r=rng(seed+6321),c=seed%2?0xb5814c:0xc5a678
  const w=cartonSize.w,d=cartonSize.d,h=cartonSize.h
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    pastry(q.child(i*(w+.0006),0,j*(d+.0006)),{
      variant:'single',lite:true,seed:seed+2*(i*3+j+5)
    })
  }
  const x=1.5*w+.0006,z=1.5*d+.0006
  const seam=r(-.022,.022),knot=r(-.016,.015),mid=r(.026,.05)
  for(const t of [-1,1]){
    const side=q.child(0,0,0,t===1?PI:0)
    side.panel(-seam*t,h/2,-z-.00035,.017,h,M.cloth,c)
    side.panel(-seam*t+.001,h/2,-z-.00046,.001,h,M.cloth,0x786349)
    q.panel(0,mid,t*(z+.00058),2*x+.0032,.004,M.cloth,c)
    q.bar([t*(x+.0016),mid,-z],[t*(x+.0016),mid,z],.0016,M.cloth,c,4)
  }
  q.floor(seam,h+.00033,0,.017,2*z,M.cloth,c)
  q.floor(0,h+.00045,knot,2*x,.004,M.cloth,0xd1be91)
  q.bar([seam,h+.002,-z],[seam,h+.002,z],.00117,M.cloth,0xe0cf9a,4)
  for(const t of [-1,1]){
    const start=[seam,h+.004,knot],bend=[seam+.017*t,h+.012,knot+.003*t]
    q.bar(start,bend,.00165,M.cloth,0xc7aa74,4)
    q.bar(bend,[seam+.034*t,h+.002,knot+.012*t],.00142,M.cloth,c,4,.0006)
  }
}

// Partly opened supply carton behind the tied packs. The pale edges are the
// torn corrugation and the remains of the old tape, visible below the rafters.
export function reserveShelf(q){
  const box=q.child(-.135,0,.089,-.021)
  const paper=0xa5784d,edge=0xb69162
  box.box(0,.107,0,.414,.214,.217,M.cloth,paper,.86)
  box.box(0,.218,0,.412,.008,.215,M.cloth,0x674627,.8)
  for(const t of [-1,1]){
    const top=box.child(t*.099,.219,0)
    top.face([-.099,0,-.108],[.099,.009*t,-.108],[.099,.012*t,.108],[-.099,.003,.108],M.cloth,edge)
    top.panel(t*.086,-.116,-.109,.003,.203,M.cloth,0x785737)
  }
  box.panel(-.024,.145,-.109,.045,.134,M.plain,0xb99760)
  box.panel(-.025,.138,-.1093,.003,.126,M.cloth,0x825730)
  for(let j=0;j<9;j++){
    const x=-.045+j*.0047,h=.004+.005*(1+sin(17*j))
    box.panel(x,.079-h*.5,-.109,.0049,h,M.cloth,0xba9255)
  }
  box.panel(.111,.116,-.109,.105,.066,M.cloth,0xe4d7b7)
  for(let i=0;i<15;i++){
    box.panel(.07+i*.005,.115,-.1094,i%4===0?.0037:.0016,.037,M.cloth,0x5a4939)
  }
  pastryBundle(q.child(-.262,0,-.14,.017),53)
  pastryBundle(q.child(-.051,0,-.166,-.118),22)
}

// A separate bent-wire guide keeps the returnable glass apart from the soft
// cartons. Empty space opens behind its front rail as milk is sold.
export function milkDivider(f,y){
  const low=y+.0007,top=y+.065
  const c=0xaba986
  for(const x of [.056,.235]){
    for(const z of [-.204,-.109,.037,.128])
      f.bar([x,low,z],[x,top,z],.00163,M.metal,c,5)
    f.bar([x,top,-.204],[x,top,.128],.0021,M.metal,0xc4c6af,6)
    f.bar([x,low+.015,-.204],[x,low+.015,.128],.00129,M.metal,0x8f937e,4)
    f.bar([x,low+.024,-.204],[x,low+.024,-.222],.0018,M.metal,0x78624b,5)
  }
  f.bar([.056,top,.128],[.235,top,.128],.0021,M.metal,0xb2b797,6)
  f.bar([.056,low+.036,-.204],[.235,low+.036,-.204],.00142,M.metal,c,5)
}
