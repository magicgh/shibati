import { M, PI, TAU, cos, sin, max, floor, rng, ink, tint } from './math.js'
import { anchor, cylinder, drape, fluorescent, shelves, thermos, basin, mug, ceilingFan, cupboard } from './interiorProps.js'
import { wornEdge, cupRing } from './interiorWear.js'
import { receipt } from './brands/receipts.js'
import { panel, registerArt } from './provisionArt.js'
import { price, carton, parcel, jar, tin, candyJar, softDrink, shippingBox } from './provisionStock.js'
import { stations, shelvesAt } from './provisionService.js'
import { fittings, scale } from './provisionFittings.js'
import { localGroceries, item, reserveShelf, milkDivider } from './provisionLayout.js'
import hotpotBase from './brands/hotpotBase.js'
import teaTuo, { size as teaSize } from './brands/tea.js'
import { wallCalendar } from './provisionCalendar.js'
import { scaleFace } from './routines/suppliesWeigh.js'
import { grid } from './fruitSurface.js'
import { colorMix } from './humanMesh.js'

// Bulk crocks are stoneware under an opaque iron glaze, like those at the
// pickle stall. The glaze breaks to amber where it runs thin over the
// shoulder and stops in a ragged line above the bare red clay foot. The
// shoulder stays just behind the paper slip on the front.
const crockProfile=[[0,.084,.6],[.011,.092,.68],[.024,.099,.8],[.052,.112,.9],[.098,.126,1],
  [.141,.134,1.07],[.174,.136,1.1],[.205,.129,1.02],[.226,.117,.93],[.237,.106,.86],[.251,.076,.8]]
function crock(f,x,y,z,id,angle){
  const q=f.child(x,y,z,angle),n=q.w.compact?12:24
  const r=rng(4231+floor(997*x+613*angle)&0xffff),phase=r(0,TAU)
  const col=tint(0x3a2215,r(.85,1.12)),amber=tint(col,1.9)
  grid(q,n,crockProfile.length-1,M.stoneware,col,(u,v,i,j)=>{
    const [h,k,b]=crockProfile[j],a=u*TAU
    const glaze=.86+.1*cos(3*a+phase)+.08*cos(5*a+40*h)+.12*max(0,cos(7*a+phase))**8
    const thin=j===6?.32:j===5||j===7?.14:0
    const clay=j<2||j===2&&sin(9*a+phase)>.3
    const c=clay?j?0x6e4430:0x7d523a:tint(colorMix(col,amber,thin),r(.93,1.07))
    return [k*cos(a),h,k*sin(a),b*glaze,c,null,u,h/.251]
  },true)
  cylinder(q,0,.241,0,.108,.033,0xa04226,M.cloth,13,.093)
  cylinder(q,0,.256,0,.102,.008,0xbc995a,M.cloth,13,.101,false)
  cylinder(q,0,.271,0,.094,.013,0xa9321e,M.cloth,13,.084)
  panel(q,id,0,.154,-.138,.121,.09)
  for(let j=0;j<9;j++){
    const p=q.child(0,0,0,j*.698+.086)
    p.face([-.023,.214,-.128],[.018,.23,-.12],[.012,.254,-.1],[-.015,.254,-.1],M.cloth,0x9b311d)
  }
}

function rackWear(q,width,front,levels){
  q.w.detail(3,()=>{
    for(const y of levels){
      wornEdge(q,0,y,front-.00033,width,0x83572f)
      for(const t of [-1,1]){
        const x=t*(width*.5-.02)
        q.bar([x,y-.02,front-.018],[x,y-.02,front-.023],.005,M.metal,0x8f795d,6,.006,1)
      }
    }
  })
}

function dryGoods(q,x,y,ids,count,h=.238,z=-.103){
  const gap=.716/count
  for(let j=0;j<count;j++){
    const u=x+(j+.5-count*.5)*gap
    const wobble=sin(j*4.7+x*12+y*51)
    const d=z+.025*wobble
    const id=ids[Math.floor(j*ids.length/count)]
    parcel(q,u,y,d,gap*.87,h+.017*wobble,.09,id,.11*wobble)
    if(j%3!==2)parcel(q,u+.014,y,d+.143,gap*.88,h+.015,.09,id,-.058*wobble,j%4===1)
  }
}

function sauce(q,x,y,ids){
  for(let i=0;i<7;i++){
    const u=x+(i-3)*.099+.0038*cos(i*4.95+x),z=-.14+.026*sin(i*1.873+y+2.42*x)
    const id=ids[Math.floor(i*ids.length/7)]
    const h={spirit:.309,lightSpirit:.267,riceWine:.251,vinegar:.263,sesameOil:.242,chiliOil:.218}[id]||.287
    softDrink(q,u,y,z,id,.314*cos(i*1.275+x),h,.043)
    if(i%2)softDrink(q,u-.044,y,z+.144,id,i===1&&id==='soy'?2.5:.247*sin(i+x),h,.043,.737)
  }
}

function pantry(f,d){
  const q=f.child(0,0,d-.289),w=3.322
  const levels=[.113,.561,.973,1.373,1.774,2.169]
  shelves(q,0,0,w,.515,levels,0x865e3d)
  for(let j=-1;j<=1;j++)q.box(j*.808,1.089,-.037,.036,2.165,.442,M.wood,0x573923)
  rackWear(q,w,-.2575,levels)
  for(let i=0;i<4;i++){
    const x=.808*(i-1.5)
    shippingBox(q,x,.113,0,.66,.346,.401,i%3,.039*sin(i*6.7))
    if(i===1){
      crock(q,x-.18,2.169,.017,'crockBean',.133)
      crock(q,x+.173,2.169,-.048,'crockWine',-.173)
    }else shippingBox(q,x,2.169,.024,.53+.082*cos(i),.278+.039*sin(i),.366,i%3,-.071*sin(i*1.73))
    if(i===1||i===3)for(const t of [-1,1])crock(q,x+.163*t,.562,.006,
      i===1?t<0?'crockSoy':'crockBean':t<0?'crockWine':'crockSoy',.12*t)
    else dryGoods(q,x,.561,i?['sugar']:['salt','sugar'],4,.252)
  }
  q.w.detail(2,()=>{
    const a=-1.212,b=-.404,c=.404,e=1.212
    sauce(q,a,.973,['soy','vinegar'])
    sauce(q,b,.973,['spirit','riceWine','lightSpirit','beer'])
    sauce(q,c,.973,['sesameOil','chiliOil'])
    for(let i=0;i<5;i++){
      const x=e+(i-2)*.14,z=-.114+.017*cos(i)
      // 郫县豆瓣 comes as the clear 1 kg tub and the soft 500 g pouch.
      if(i===4)parcel(q,x,.973,z+.012,.132,.188,.052,'doubanBag',-.09)
      else jar(q,x,.973,z,i<3?'chilli':'broad',.117*sin(i*17),.063,.164)
      if(i<3)jar(q,x,1.138,z,'chilli',.208*cos(i*91),.063,.164)
    }
    for(const [x,y,k,width] of [[a-.091,.953,'huanghuayuan',.145],[a+.217,.953,'vinegar',.117],
      [b-.081,.948,9,.117],[c+.173,.955,6,.09],[e-.123,.955,7,.09]])price(q,x,y,-.2583,k,width)
    price(q,-1.043,.541,-.2583,'whiteSugar',.126)
    localGroceries(q)
    dryGoods(q,a,1.774,['cracker','plum','seeds'],4,.233)
    // One packet has been put back with the cooking directions facing out.
    for(const [id,x,z,yaw] of [
      ['qiuxia',.139,-.167,.084],['qiaotou',.305,-.186,-.046],
      ['hong99',.481,-.195,-.057],['hong99',.664,-.159,PI+.123],
      ['qiuxia',.121,-.018,-.143],['hong99',.574,-.026,.179]
    ])item(q,id,x,1.774,z,yaw,z>-.1)
    reserveShelf(q.child(b,1.774,0))
    // The old label says 100 g. It belongs on a small retail carton.
    carton(q,b+.168,1.774,-.157,.118,.151,.067,'tea',.056)
    carton(q,b+.298,1.774,-.089,.118,.151,.067,'tea',1.36)
    for(let i=0;i<3;i++){
      const x=(i-1)*.228
      tin(q,e+x,1.774,-.018,i?'powder':'tea',.098,.235+.031*sin(43*i),.22*sin(i))
    }
    price(q,.142,1.754,-.2583,5,.081)
    price(q,.511,1.754,-.2583,10)
    price(q,1.302,1.754,-.2583,14)
    receipt(q,-.801,1.659,-.274,.123,.178)
  })
}

function foldedTowel(f,x,y,z,w,d,c,t){
  const q=f.child(x,y,z,t)
  q.box(0,.032,0,w,.062,d-.049,M.cloth,c,1,5)
  q.bar([-w/2,.032,-d/2+.027],[w/2,.032,-d/2+.027],.032,M.cloth,c,7,.032,true)
  for(const k of [-1,1]){
    q.panel(k*w*.38,.032,-d/2-.006,.016,.058,M.cloth,0xd2bd97)
    q.floor(k*w*.38,.064,0,.016,d-.051,M.cloth,0xd2bd97)
    q.floor(k*w*.312,.064,0,.005,d-.051,M.cloth,tint(c,.566))
  }
}

function household(f,a){
  const q=f.child(-a+.262,0,2.219,-PI/2)
  const w=1.952,levels=[.132,.605,.991,1.348,1.743,2.205]
  shelves(q,0,0,w,.443,levels,0x72503b)
  rackWear(q,w,-.2215,levels)
  q.box(.117,1.086,-.067,.027,2.151,.306,M.wood,0x553927)
  for(let j=0;j<3;j++)shippingBox(q,(j-1)*.594,.132,.001,.544,.342+.057*sin(j*1.9),.358,2,.061*sin(j*4))
  const colors=[0x8f342e,0x366760,0xc4944c,0xb2ab87,0x724531]
  for(let i=0;i<2;i++){
    const x=-.657+.498*i
    const n=i?4:3
    for(let j=0;j<n;j++)foldedTowel(q,x,.605+j*.065,.018,.424,.339,colors[(i*3+j)%5],.083*sin(i*21+j))
    const x2=.343+.365*i
    basin(q,x2,.605,0,.174,i?0x985d3b:0x336764)
    basin(q,x2,.672,0,.173,i?0xd6cdad:0xb35344)
    basin(q,x2,.741,0,.177,i?0x3e6e6a:0xbaa274)
  }
  q.w.detail(2,()=>{
    for(let j=0;j<5;j++){
      const x=-.814+.201*j
      parcel(q,x,.991,-.094,.183,.231+.017*sin(j*3.73),.123,'suds',.14*sin(j*11))
      parcel(q,x,.991,.075,.167,.237,.125,'suds',.118*cos(j*7))
    }
    for(let i=0;i<4;i++)for(let j=0;j<(i===2?2:3);j++){
      carton(q,.253+.183*i,.991+j*.073,-.068,.167,.073,.19,'soap',.054*sin(i+j*3.8))
    }
    for(let i=0;i<3;i++)for(let j=0;j<(i===1?3:4);j++){
      carton(q,-.756+i*.297,1.348+.059*j,-.096,.27,.059,.128,i===1||i===2&&j===3?'herb':'tooth',.066*sin(i+3.4*j))
    }
    for(let i=0;i<7;i++)softDrink(q,.218+.104*i,1.348,-.104+.013*sin(i*43),i<3?'cooling':'shampoo',.176*cos(i),i<3?.223:.282,.046)
    for(const [x,y,k] of [[-.307,.587,9],[.49,.581,10],[-.413,.972,6],[.423,.968,3],[-.544,1.327,5],[.339,1.326,10],[.652,1.326,13]])price(q,x,y,-.2223,k)
    for(let i=0;i<4;i++){
      const x=-.774+i*.234
      thermos(q,x,1.743,.027,colors[(i+1)%5])
    }
    for(let i=0;i<3;i++){
      const x=.286+.229*i
      basin(q,x,1.743,0,.102,i%2?0x376964:0xd4c8ab)
      mug(q,x,1.799,-.021,i%2?0x65999b:0xe2dbbd)
    }
    receipt(q,.109,1.894,-.244,.158,.237)
    for(let i=0;i<3;i++)shippingBox(q,(i-1)*.595,2.205,.015,.534,.324-.09*i,.338,2,.042*sin(i))
  })
  const rail=q.child(-.69,2.328,-.344)
  rail.bar([-.271,0,0],[.251,0,0],.011,M.metal,ink,5)
  for(const t of [-1,1])rail.bar([.221*t,.624,0],[.221*t,0,0],.004,M.metal,ink,4)
  drape(rail,-.132,.003,0,.214,.621,0x397776)
  drape(rail,.109,.003,0,.199,.514,0xcca679)
}

function teaRack(f,a){
  const q=f.child(a-.258,0,2.756,PI/2)
  const levels=[.123,.586,1.04,1.422,1.814,2.148],width=.901
  shelves(q,0,0,width,.431,levels,0x795438)
  rackWear(q,width,-.2155,levels)
  shippingBox(q,.014,.123,0,.653,.321,.353,1,-.042)
  shippingBox(q,-.043,2.148,.014,.609,.309,.329,0,.05)
  q.w.detail(2,()=>{
    const red=0xa7371e
    for(const t of [-1,1]){
      thermos(q,t*.183-.053,.586,.043,t<0?red:0x276561)
      mug(q,t*.182+.074,.586,-.123)
      for(let i=0;i<(t===1?3:2);i++)foldedTowel(q,.177*t,1.04+.065*i,-.006,.301,.286,t<0?0x976339:0x3c736e,.083*sin(i))
    }
    for(let i=-2;i<=2;i++){
      const x=i*.151
      if(i===0){
        // A few old boxed tuocha tucked in between the taller tins.
        teaTuo(q.child(.001,1.422,-.129,.071),{seed:231,lite:true})
        teaTuo(q.child(.001,1.422+teaSize.h,-.129,-.094),{seed:388})
        teaTuo(q.child(-.01,1.422,.022,.16),{seed:155,lite:true})
      }else tin(q,x,1.422,-.099+.012*sin(i),i<0?'jasmine':'powder',.066,i<0?.213:.259,.167*cos(i*7.41))
      if(i<0)carton(q,x,1.814,-.066,.137,.206,.177,'gift',.057*sin(i))
      else if(i!==1)carton(q,x,1.814,i?-.101:-.123,.119,.157,.072,'jasmine',i?-.137:.11)
    }
    price(q,-.174,1.401,-.2163,11)
    price(q,.201,1.392,-.2163,13)
    price(q,-.071,1.785,-.2163,9)
  })
}

function scalesBench(f,d){
  const x=.579,z=d-.837,w=1.632
  const q=f.child(x,.931,z)
  cupboard(f,x,z,w,.574,.931,0x71482e,M.wood,3,[
    [-.524,0,.113],[-.24,0,.113],[.164,0,.144,.109],[.562,0,.097,.101]
  ])
  q.w.detail(2,()=>{
    candyJar(q,-.586,0,-.073,1)
    candyJar(q,-.312,0,.043)
    hotpotBase(q.child(-.307,0,-.18,-.083),{variant:'qiaotou',seed:947,flat:true})
    scale(q,.078,0,-.027)
    scaleFace(q.child(.078,0,-.027,-.109))
    const stack=q.child(.565,0,.028,.067)
    for(let j=0;j<4;j++){
      const t=stack.child(0,.014*j,0,.055*sin(43*j))
      t.box(0,.007,0,.294,.014,.277,M.cloth,0xb68e58)
      t.floor(0,.0143,.031,.294,.018,M.plain,0x855632)
    }
    cupRing(q,.397,.001,-.175,.048)
    mug(q,.561,0,-.186)
    price(q,-.559,-.028,-.2878,9)
  })
}

export function supplies(f,a,d){
  registerArt(f)
  anchor(f,'supplies','provisionService',0,0,0,{half:a,depth:d})
  fittings(f,a)
  f.w.detail(2,()=>milkDivider(stations(f,a).cooler,shelvesAt[2]))
  // An old bottle waiting to be returned, in the narrow gap between
  // the owner's phone and the area occupied by the changing produce tray.
  f.w.detail(2,()=>item(f,'soda',-a+.681,.971,.511,-.207,false,{empty:true,maxWidth:.068,seed:195}))
  wallCalendar(f.child(-a+.013,0,.841,-PI/2),'supplies',0,1.718,0,.501)
  pantry(f,d)
  household(f,a)
  teaRack(f,a)
  scalesBench(f,d)
  ceilingFan(f,'supplies',.04,1.852,.543)
  fluorescent(f,.221,2.585,2.801,1.326,.29,3.87)
  fluorescent(f,-.71,2.579,.941,1.24,.516,2.327)
}
