import { M, rng, sin, tint } from '../math.js'
import { baseLayer, age } from '../inkWeather.js'
import { jot } from '../handwriting.js'
import { wearCard } from '../wallMasks.js'
import { slip } from './doorways.js'
import { registerArt } from '../provisionArt.js'
import { carton, parcel, jar, softDrink } from '../provisionStock.js'
import { item } from '../provisionLayout.js'
import { polygon } from '../terrain.js'
import { circuits } from '../circuits.js'
import { kioskBlade } from './boards.js'

const cement=0x988c74,red=0x7c362b,green=0x3a584c,wood=0x705033

function sign(f){
  const w=1.487,h=.445
  const label='小卖部',bg=0xdbbc84,fg=0x982a1b
  const id=f.w.labels.push({kind:'vector',label,bg,fg,w,h,key:'east/kiosk',widthPx:606,heightPx:182,
    paint(ctx,widthPx,heightPx){
      const r=rng(9817)
      const card={widthPx,heightPx,kind:'shop',surface:'wood',label,bg,fg}
      baseLayer(ctx,card,r)
      jot(ctx,label,widthPx*.099,heightPx*.155,.8*widthPx,.66*heightPx,'#921e16','paint',1957,.032,'brush')
      age(ctx,card,r)
    }})-1
  f.box(0,0,0,w+.047,h+.049,.049,M.wood,0x653524)
  f.panel(0,0,-.026,w,h,M.sign,0xffffff,1,[id+.001,.001,.998,.998])
  for(const s of [-1,1]){
    f.box(s*(w/2+.006),0,-.017,.031,h+.042,.047,M.wood,0x7c4330,.83,1)
    f.box(0,s*(h*.5+.009),-.018,w+.02,.021,.041,M.wood,0x92502b,.76,1)
    f.box(s*w*.391,.204,.053,.031,.185,.085,M.metal,0x715538,.85)
  }
}

function cover(f,w){
  const depth=.962
  const bend=(x,z)=>[x,.035+.216*z+.008*sin(4*x+3*z)+.02*x,z]
  for(const s of [-1,1]){
    const u=w*.414*s
    f.bar([u,-.462,0],bend(u,-.86),.021,M.metal,0x695344,5)
    f.bar(bend(u,.004),bend(u,-.987),.022,M.metal,0x704430,5)
    f.box(u,-.442,-.013,.101,.169,.073,M.metal,0x634938,.78,1)
  }
  f.bar(bend(-w/2,-depth),bend(w/2,-depth),.021,M.metal,0x574738,6)
  const r=rng(17033)
  const n=19
  const P=(x,t,lo=0)=>{
    const a=bend(x,t)
    a[1]+=.023+lo+.013*sin(x*.5)*sin((t+.06)*3.24)
    return a
  }
  let last
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    const edge=-depth-r(.019,.084)
    const q=[P(x,.102),P(x,-.477),P(x,edge),P(x+r(-.008,.011),edge+.012,r(-.124,-.097))]
    if(last){
      const c=i%5===0?0x958f70:0x40625c
      for(let k=0;k<3;k++)f.face(last[k],q[k],q[k+1],last[k+1],
        M.cloth,tint(c,r(.91,1.09)),[.87,.73,.94,.99])
      const a=q[3],b=last[3]
      f.face([a[0],a[1]+.008,a[2]-.005],[b[0],b[1]+.008,b[2]-.005],b,a,
        M.cloth,0x80693c,.86)
    }
    last=q
  }
  ;(f.w.shelters??=[]).push({...polygon(f.footprint(0,-depth*.5,w,depth)),y:f.y,
    edge:[f.at(...P(-.5*w,-depth)),f.at(...P(.5*w,-depth))]})
}

function frames(f){
  f.box(0,.875,.074,2.368,.109,.475,M.stone,0xb09d84,.89)
  f.box(0,.845,-.137,2.359,.026,.081,M.concrete,0x7d7058,.88,1)
  f.box(0,.951,.17,2.31,.043,.31,M.wood,0x664a37,.95)
  f.box(0,2.124,.157,2.34,.079,.368,M.wood,green,.91)
  for(const s of [-1,1]){
    f.box(s*1.172,1.493,.052,.087,1.374,.218,M.wood,green,.89)
    f.box(s*1.117,1.5,-.038,.021,1.196,.042,M.metal,0x776951)
    for(const y of [1.183,1.796]){
      f.box(s*.701,y,.188,.839,.034,.262,M.wood,wood)
      f.box(s*.701,y+.003,.048,.853,.052,.029,M.wood,0x81472f,.9,1)
    }
    f.box(s*.297,1.517,.182,.041,1.161,.258,M.wood,green,.85)
    f.box(s*.283,1.533,.025,.074,1.133,.083,M.wood,0x544131,.92)
  }
  for(const y of [1.487,1.797])f.box(.698,y,.186,.811,.026,.247,M.wood,wood,.86)
  f.box(-.708,1.51,.168,.82,.031,.259,M.wood,wood,.74)
  // The light hangs from the lintel, behind the sliding shutter guides.
  const save=f.w.window
  f.w.window=circuits.supplies
  f.box(0,2.043,.083,.842,.082,.074,M.metal,0xa19f99)
  f.box(0,2.01,.062,.774,.029,.047,M.night,0xfee6ae,1.17)
  f.w.window=save
}
function dryGoods(f){
  const r=rng(69874)
  // A Chongqing corner shop: 华生园 bread, 怪味胡豆, local hotpot base,
  // 涪陵榨菜, 郫县豆瓣, 黄花园 soy, 保宁醋 and 老干妈, not anonymous boxes.
  const put=(id,x,y,z,w,h,d,yaw)=>item(f,id,x,y,z,yaw,true,{maxWidth:w,maxHeight:h,maxDepth:d,seed:Math.round(x*1931+y*77)})
  for(const [id,x] of [['huashengyuan',.43],['huashengyuan',.585],['fava',.738],['fava',.872],['rice',1.012]])
    put(id,x,1.812,r(.118,.14),.16,.178,.09,r(-.1,.1))
  for(const [id,x] of [['qiaotou',.355],['hong99',.505],['qiuxia',.645]])put(id,x,1.501,r(.13,.15),.15,.215,.06,r(-.09,.09))
  parcel(f,.785,1.501,.14,.13,.186,.052,'doubanBag',r(-.08,.08))
  for(const x of [.925,1.045])put('pickles',x,1.501,r(.12,.15),.115,.155,.04,r(-.1,.1))
  for(const [i,x] of [.33,.415].entries())softDrink(f,x,1.2,.16,'soy',r(-.3,.3)+i*2.9,.25,.036,.96)
  for(const x of [.505,.585])softDrink(f,x,1.2,.155,'vinegar',r(-.25,.25),.24,.037,.96)
  for(const x of [.68,.77])jar(f,x,1.2,.15,'chilli',r(-.3,.3),.04,.11)
  for(const x of [.89,1.012])jar(f,x,1.2,.165,'broad',r(-.4,.4),.054,.115)
  const ids=['tooth','tooth','tooth','herb']
  for(const [i,id] of ids.entries())carton(f,-.897,1.813+i*.046,.127,.203,.045,.052,id,-.019*i)
  for(let i=0;i<3;i++)carton(f,-.589+i*.13,1.813,.149,.124,.14,.057,i<2?'coil':'tea',-.011)
  const lower=['sugar','salt','salt','seeds','seeds','sugar']
  for(let i=0;i<6;i++){
    const x=-.395-.117*i
    parcel(f,x,1.524,.117,.111,r(.171,.204),.06,lower[i],r(-.093,.07))
  }
  for(let i=0;i<3;i++){
    const z=-.017-i*.019
    const g=f.child(-.197,.937+i*.014,z,.05-i*.017)
    g.box(0,0,.096,.151,.014,.205,M.cloth,i%2?0x908058:0xc3a477)
    g.panel(0,.002,-.009,.149,.005,M.cloth,0x735b3f,.69)
  }
}

// This is an external serving hatch on the corner. Nothing behind the
// counter expands the number of enterable rooms.
export function littleStore(f,w){
  registerArt(f)
  const depth=.464
  const jamb=(w-2.253)*.5
  f.box(0,-3.961,.292,w,8.226,.589,M.block,0x504938,.83,4)
  f.box(0,.491,.221,w,.682,depth,M.brick,red,[.59,.74,.84,.78])
  f.box(0,2.867,.221,w,1.58,depth,M.peel,cement,.93)
  f.box(0,3.623,.217,w+.102,.142,depth+.093,M.stone,0x736a55)
  f.box(0,1.477,.379,2.315,1.334,.146,M.plank,0x32291e,.62)
  for(const s of [-1,1]){
    const x=(w-jamb)*.5*s
    f.box(x,1.469,.221,jamb,1.31,depth,M.peel,cement,.95)
    wearCard(f,x,1.471,-.017,jamb,1.26,M.wallLeak,0x695b41,.82)
    f.box(s*(w*.5-.061),1.224,-.038,.099,2.26,.103,M.wood,wood)
  }
  wearCard(f,.361,3.428,-.015,1.782,.231,M.wallLime,0x6c673f,.78)
  f.box(0,2.286,.025,w-.101,.177,.251,M.wood,green)
  f.box(0,2.154,-.027,w-.243,.133,.199,M.metal,0x6d7261)
  frames(f)
  cover(f.child(0,2.424,0),w+.109)
  sign(f.child(.074,2.982,-.054))
  kioskBlade(f,w)
  f.w.detail(1,()=>{
    dryGoods(f)
    slip(f.child(-1.25,1.464,-.019),7,.132)
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.152
      const a=.063+(i%5)*.006
      f.box(x,.482,-.022,.148,.553,.053,M.tile,tint(0x9b7754,i%3?.975:.867),.8,1)
      if(i%3===1)wearCard(f,x,.229+.5*a,-.053,.146,a,M.wallLime,0x645244)
    }
  })
  f.w.east.kiosk={pos:f.at(0,0,0),angle:f.a}
}
