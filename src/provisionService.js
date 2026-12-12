import { M, PI, sin, cos, min, max, rng, floor, tint } from './math.js'
import { chilled, hangingPack, item, deliveredBread, pastryBundle, summerDelivery } from './provisionLayout.js'
import { sodaCrate } from './brands/soda.js'
import { registerArt } from './provisionArt.js'
import { parcel, softDrink, carton, price, wrappedCandy, shippingBox } from './provisionStock.js'
import { shift, workday } from './routines/supplies.js'

// All moving stock shares the same local frame and spacing as its furniture.
// The aisle stays clear when stock changes or the shop closes.
export const shelvesAt=[.308,.651,.994,1.337]
export function stations(f,a){
  return {
    cooler:f.child(a-.772,0,.683),
    freezer:f.child(a-.421,0,1.639,PI/2),
    rail:f.child(-a+.852,2.313,.479),
    counter:f.child(-a+.846,.971,.79),
  }
}

// A shallow, ribbed plastic crate on the sales counter. Each bottle keeps its
// position as the day advances. Only the number left for sale changes.
export function counterDrinks(f,c){
  const q=f.child(.018,0,.001,-.078),col=c.index%3?0x246151:0x964321
  const rand=rng(53291+c.index*431)
  q.box(0,.012,0,.539,.024,.387,M.plain,tint(col,.72))
  for(const s of [-1,1]){
    const front=q.child(0,0,s*.191,s===1?PI:0)
    front.box(0,.06,0,.54,.089,.013,M.plain,col)
    front.box(0,.105,0,.548,.019,.023,M.plain,tint(col,1.17))
    front.box(0,.027,0,.547,.014,.021,M.plain,tint(col,1.09))
    if(s>0)for(let j=-2;j<=2;j++)front.box(.123*j,.062,-.008,.011,.066,.009,M.plain,tint(col,.78))
    const side=q.child(s*.265,0,0,-s*PI/2)
    side.box(0,.048,0,.372,.066,.013,M.plain,col)
    side.box(0,.106,0,.388,.016,.018,M.plain,col)
    for(const k of [-1,1])side.box(k*.122,.091,0,.122,.033,.013,M.plain,col)
  }
  // A white-letter return bottle has been left in the first space. Only
  // full bottles sell down. The rear row is inexpensive at street distance.
  q.w.detail(2,()=>{
    sodaCrate(q,col)
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=.099*(i-2)+rand(-.005,.005),z=.113*(j-1)+rand(-.009,.009)
      const yaw=rand(-.29,.39)+(j===2&&i===2?2.7:0)
      const empty=(i===0&&j===0)||(i===3&&j===2)
      const sold=rand()<.073*max(0,c.hour-11)
      if(!empty&&i!==2&&sold)continue
      if(i===1&&j>0)softDrink(q,x,.024,z,'orange',yaw,.248,.036,.88)
      else item(q,'soda',x,.024,z,yaw,j>0||i===4,{empty,maxWidth:.08,seed:i*5+j})
    }
    price(q,.158,.065,-.1983,'soda',.096)
  })
}

function drinks(q,c,open){
  const rand=rng(52101+c.index*377)
  chilled(q,shelvesAt,c)
  const summer=summerDelivery(c)
  const elapsed=c.hour<6||c.hour>=21?1:max(0,(c.hour-7)/14)
  // Plain water and citrus soda share the bottom shelf, below eye level.
  const rate=elapsed*(summer?.63:.34)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.083+rand(-.002,.002),y=shelvesAt[0]+.0007
    const left=rand(),z=-.161+rand(-.012,.012),yaw=rand(-.24,.29)
    if(i!==0&&i!==5&&left<rate)continue
    const drink=i<3?'orange':summer?'clear':'water'
    softDrink(q,x,y,z,drink,yaw,.255,.035,open?.9:.72)
    if(i%2&&left>rate+.09)softDrink(q,x-.009,y,-.024,drink,yaw-.67,.255,.035,.74)
  }
  if(open){
    q.box(.259,.993,-.216,.011,1.331,.014,M.light,0xbcf5ff,.5)
    q.panel(-.253,.974,-.216,.009,1.316,M.light,0xcdfff2,.43)
    // Short traces of condensation on the lower glass, clear when shut.
    if(c.warm){
      for(let i=0;i<34;i++){
        const x=rand(-.249,.24),h=rand(.007,.048),y=rand(.324,.755)
        q.face([x,y,-.283],[x+.0016,y,-.283],[x+.003,y+h,-.283],[x+.002,y+h,-.283],
          M.glass,0xb1c5b6,rand(.52,.91))
      }
    }
  }
}

// The packet strip hangs from the steel bar above the cash counter. A cotton
// leader runs behind the bags and each folded tin clip holds only the weld.
// The returned hook, stem and tiny folded ears still read at an oblique angle.
function clip(run,x,y,z,twist,dull){
  const color=dull?0x837156:0x959895
  const jaw=run.child(x,y,z,twist)
  run.bar([0,y+.0018,.045],[x,y+.0018,z],.0014,M.metal,color,4)
  jaw.box(0,.00115,0,.016,.0028,.0038,M.metal,color,.9,4)
  for(const t of [-1,1]){
    jaw.box(0,-.0029,t*.00141,.016,.006,.0023,M.metal,color,t===1?.77:.94,6)
  }
  jaw.panel(-.001,-.00068,-.00268,.011,.0014,M.metal,0xb6b5a6)
}

function strings(q,c,day){
  const menu=[
    ['fava','seeds','cracker','plum','dougan','chips'],
    ['plum','pickles','seeds','fava','cracker','dougan'],
    ['chips','dougan','fava','plum','pickles','seeds'],
    ['pickles','fava','dougan','seeds','plum','chips']
  ][c.season]
  const sales=c.hour<6||c.hour>=21?1:max(0,(c.hour-7)/14)
  for(let i=0;i<6;i++){
    const rand=rng(723811+c.index*632+i*2479)
    const x=(i-2.5)*.187,id=menu[i],z=.008*cos(i*3.1)
    // At closing the long strips are taken off first. The small wire
    // clips, string loops and their faded hand-written prices stay up.
    const stowed=day.open?day.h>=20.5&&(i===0||i===4):
      (!day.prep||day.h<6.5||i===2||i===5)
    if(stowed){
      q.w.detail(2,()=>{
        const a=q.child(x,-.022,z,rand(-.16,.16))
        const end=[rand(-.016,.015),rand(-.098,-.038),.035]
        a.bar([0,.027,0],[0,.018,.045],.002,M.metal,0x917455,4)
        a.bar([0,.018,.045],end,.0018,M.cloth,0xb0895b,4)
        a.bar(end,[.007,.017,.045],.0014,M.cloth,0x987552,4)
        if(id==='fava'||id==='pickles'||!(i%2))
          price(q,x,.001,-.01161,id==='fava'||id==='pickles'?id:i===2?2:1,.104)
      })
      continue
    }
    const n=3+(i%3===1?1:0)-floor(rand(.47,2.06)*sales)
    const step=rand(.173,.195),w=rand(.14,.156),h=step-.01
    const run=q.child(x,-.022,z,rand(-.16,.16))
    run.bar([0,.027,0],[0,.018,.045],.002,M.metal,0x917455,4)
    run.bar([0,.018,.045],[0,-(n-1)*step-.016,.045],.0018,M.cloth,0xb0895b,4)
    for(let k=0;k<n;k++){
      const dz=-.006-.004*cos(k*1.94)
      const dx=rand(-.004,.004)
      const yaw=rand(-.108,.105)
      const y=-step*(k+1)
      const local=id==='fava'||id==='pickles'
      if(local){
        run.w.detail(2,()=>hangingPack(run,id,dx,y,dz,w,h,yaw,c.index*13+i*5+k,k!==n-1))
      }else parcel(run,dx,y,dz,w,h,.052,id,yaw)
      const lean=local?0:sin(9*dx+63*y+17*dz)
      const endX=dx+lean*(w*.041*cos(yaw)+.00572*sin(yaw))
      const endZ=dz+lean*(.00572*cos(yaw)-w*.041*sin(yaw))
      run.w.detail(2,()=>clip(run,endX,y+h,endZ,yaw,(k+i)%3===0))
    }
    if(id==='fava'||id==='pickles'||!(i%2)){
      price(q,x,.001,-.01161,id==='fava'||id==='pickles'?id:i===2?2:1,.104)
    }
  }
}

function winterGifts(q,c){
  // Red paper boxes are tied up at the counter for the holiday trade.
  if(c.month!==8){
    // The vendor keeps the lid seam and both sliding door handles clear.
    pastryBundle(q.child(-.34,.857,-.128,.081),21)
    pastryBundle(q.child(-.129,.857,-.097,-.043),52)
    item(q,'rice',.139,.857,-.117,.115,false)
    if(c.hour<16)item(q,'rice',.35,.857,-.076,-.163,true)
    if(c.hour<12){
      pastryBundle(q.child(-.212,.857,.068,.041),24)
      item(q,'rice',.234,.857,.082,-.075,true)
    }
    price(q,-.325,.804,-.3623,'pastry',.121)
    price(q,.227,.804,-.3623,'rice',.118)
    return
  }
  const goods='moon'
  for(let j=0;j<3;j++){
    const x=(j-1)*.265
    const n=j===1?2:c.hour<12?2:1
    for(let i=0;i<n;i++){
      const p=q.child(x,.858+i*.197,.074,.082*cos(c.index*7+j*31+i*1.66))
      carton(p,0,0,0,.227,.196,.237,goods)
      p.panel(-.067,.098,-.12,.006,.196,M.cloth,0xc89b46)
      if(i!==n-1)continue
      p.floor(-.067,.197,0,.006,.238,M.cloth,0xe5c58a)
      p.floor(0,.197,.017,.227,.008,M.cloth,0xe3c587)
      p.bar([-.063,.199,.017],[-.023,.214,.012],.005,M.cloth,0xd9ba77,4,.01)
      p.bar([-.064,.199,.017],[-.091,.217,.013],.005,M.cloth,0xd9ba77,4,.009)
    }
  }
  price(q,-.34,.804,-.3623,16,.13)
}

function sundries(q,c){
  const summer=c.season===2||c.temp>24
  const goods=summer?'coil':'biscuits'
  const x=.244
  q.box(x,.898,.051,.426,.08,.342,M.wood,0x87613e)
  for(let i=0;i<3;i++){
    const z=.015+.008*sin(c.index+i*2)
    if(c.hour>16&&i===1)continue
    if(summer){
      carton(q,x+(i-1)*.125,.938,z,.116,.142,.093,goods,.061*cos(i*7.2))
      softDrink(q,x+(i-1)*.125,.938,.172,'cooling',.062*sin(i),.19,.032)
    }else parcel(q,x+(i-1)*.127,.938,z,.115,.166,.071,goods,.075*sin(i*95))
  }
  price(q,x-.113,.902,-.1208,summer?7:4,.091)
  if(c.wetDay){
    // A stack of inexpensive folded ponchos comes out on rainy days.
    for(let i=0;i<(c.hour>14?2:4);i++){
      const p=q.child(-.211,.858+.039*i,.019,.086*sin(i*2.17))
      const color=i%2?0x688581:0xe2c173
      p.box(0,.019,0,.342,.038,.242,M.plain,color)
      p.panel(0,.019,-.122,.313,.007,M.cloth,tint(color,.69))
      p.floor(0,.039,0,.073,.244,M.cloth,0xbdad78)
      p.floor(-.078,.039,.022,.068,.113,M.cloth,0xd4c89c)
    }
  }
}

function change(q,c,day){
  const rand=rng(772+c.index*791)
  const n=day.audit?(day.h===21?7:2):day.prep?3:2+floor(rand(0,5)+day.h*2)%6
  const p=q.child(-.285,0,.204,-.14+rand(-.034,.06))
  // A shallow, worn Bakelite change tray. The felt goes below the lip.
  p.box(0,.004,0,.211,.008,.165,M.plain,0x783d29,1,4)
  p.floor(0,.00835,0,.195,.149,M.cloth,0x573827)
  for(const side of [-1,1]){
    p.box(.1015*side,.015,0,.008,.014,.165,M.plain,0x8d4e36,1,4)
    p.box(0,.015,.0785*side,.195,.014,.008,M.plain,0x8d4e36,1,4)
    p.floor(.0984*side,.02238,0,.0017,.161,M.plain,0xb47c51)
  }
  const spots=[[-.066,-.044],[.059,.042],[.021,-.046],[-.021,-.02],[.073,-.011],[-.052,-.004],[.022,.009]]
  for(let i=0;i<n;i++){
    const x=spots[i][0]+rand(-.004,.004),z=spots[i][1]+rand(-.005,.005)
    const silver=rand()>.46,r=silver?.0125:.0103
    p.bar([x,.00835,z],[x,.01038,z],r,M.metal,silver?0xc8bdaa:0xb48b49,10,r,1)
    p.floor(x,.01057,z,.0025,r*.86,M.metal,silver?0x8a8176:0x806232)
    p.floor(x-.002,.01058,z+r*.275,.004,.0015,M.metal,0x76684d)
  }
  if(day.open&&day.h>=10)wrappedCandy(p,-.042,.01848,.041,.014,0xc44a21,.228)
}

export function provisionService(f,a,c,open,signs){
  registerArt(f,signs||{labels:[]})
  const s=stations(f,a.half),day=shift(c,open)
  f.w.detail(1,()=>strings(s.rail,c,day))
  f.w.detail(2,()=>{
    drinks(s.cooler,c,open)
    deliveredBread(f.child(0,0,(a.depth??3.8)-.289),c)
    if(open){
      // The baker and the dairy cross-sold breakfast in Chongqing. The pair
      // stands on the 104 mm strip in front of the morning fruit crate.
      if(c.hour<10.5){
        item(s.counter,'tianyou',-.06,0,-.304,-.183,false,{seed:37+c.index})
        item(s.counter,'huashengyuan',.075,0,-.316,.029,false,{seed:291+c.index})
      }
      if(c.season===0||c.month===8)winterGifts(s.freezer,c)
      else sundries(s.freezer,c)
    }else if(day.prep)shippingBox(s.freezer,.043,.857,.015,.665,.336,.461,c.season===2?0:1)
    if(!day.asleep)change(s.counter,c,day)
    workday(f,s,a,c,day)
  })
}
