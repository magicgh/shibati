import { M, PI, sin, cos, min, max, rng, floor, tint } from './math.js'
import { registerArt } from './provisionArt.js'
import { parcel, softDrink, carton, price, wrappedCandy, shippingBox } from './provisionStock.js'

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
    for(let j=-2;j<=2;j++)front.box(.123*j,.062,-.008,.011,.066,.009,M.plain,tint(col,.78))
    const side=q.child(s*.265,0,0,-s*PI/2)
    side.box(0,.048,0,.372,.066,.013,M.plain,col)
    side.box(0,.106,0,.388,.016,.018,M.plain,col)
    for(const k of [-1,1])side.box(k*.122,.091,0,.122,.033,.013,M.plain,col)
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=.101*(i-2)+rand(-.004,.004),z=.117*(j-1)+rand(-.004,.004)
    const id=i<2?'beer':i===2?'clear':'orange'
    const rot=rand(-.278,.278)
    if(i!==0&&i!==4&&rand()<.046*(c.hour-10))continue
    softDrink(q,x,.024,z,id,rot,id==='beer'?.291:.263,.039)
  }
  price(q,.117,.071,-.206,2,.088)
  price(q,-.135,.071,-.206,6,.085)
}

function drinks(q,c,open){
  const rand=rng(52101+c.index*377)
  // Cool-drink turnover follows the afternoon heat. School milk and water
  // move earlier. Restocking is in cases, so gaps stay put as hours pass.
  const summer=c.season===2||c.temp>23
  const elapsed=c.hour<6||c.hour>=21?1:max(0,(c.hour-7)/14)
  const hot=summer?1:.51
  const goods=['beer',summer?'clear':'water','orange',summer?'water':'milk']
  for(const [j,y] of shelvesAt.entries()){
    const id=goods[j]
    const height=[.291,.265,.271,.234][j]
    const rate=[.57*elapsed**2,.62*hot*elapsed,.67*hot*elapsed,.46*min(1,elapsed*2.9)][j]
    for(let k=0;k<7;k++){
      const x=(k-3)*.079+rand(-.001,.001),r=.0356
      const empty=rand(),dz=rand(-.013,.013),ang=rand(-.34,.33)
      const product=j===3&&k<2?'milk':id
      if(k>0&&k<6&&empty<rate*.77)continue
      const z=empty<rate?-.057:-.164
      softDrink(q,x,y,z+dz,product,ang,height,r,open?1:.72)
      if(k%2&&z<-.1){
        // Goods in the second row are only seen between bottle shoulders.
        const color=[0x224637,0x559385,0xd17e22,0x6a9991][j]
        q.bar([x-.034,y,-.032],[x-.034,y+height*.63,-.032],r,M.glass,color,7)
        q.bar([x-.034,y+height*.63,-.032],[x-.034,y+height*.9,-.032],r,M.glass,color,7,r*.44,1)
      }
    }
    price(q,j%2?.09:-.138,y-.011,-.256,[6,3,2,4][j],.092)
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

function strings(q,c){
  const menu=[
    ['fava','seeds','cracker','plum','dougan','gift'],
    ['plum','pickles','seeds','fava','cracker','dougan'],
    ['chips','dougan','fava','plum','pickles','seeds'],
    ['pickles','fava','dougan','seeds','plum','chips']
  ][c.season]
  const rand=rng(723811+c.index*632)
  const sales=c.hour<6||c.hour>=21?1:max(0,(c.hour-7)/14)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.187,id=menu[i],z=.018*cos(i*3.1)
    const n=3+(i%3===1?1:0)-floor(rand(.47,2.06)*sales)
    const h=rand(.164,.187),w=rand(.14,.159)
    const run=q.child(x,-.017,z,rand(-.22,.23))
    run.bar([0,.024,.001],[0,-n*h-.007,.018],.0025,M.cloth,0xb0895b,3)
    run.box(0,-.012,-.003,.038,.024,.023,M.wood,0xab8150)
    for(let k=0;k<n;k++){
      const z=-.008-.006*cos(k*1.94)
      const x=rand(-.004,.004)
      parcel(run,x,-h*(k+1),z,w,h-.003,.052,id,rand(-.133,.12))
      run.panel(x,-k*h-.004,z-.005,.012,.014,M.metal,0x92825b)
    }
    if(!(i%2))price(run,0,.034,-.024,i===2?2:1,.099)
  }
}

function winterGifts(q,c){
  // Red paper boxes are tied up at the counter for the holiday trade.
  const midAutumn=c.month===8
  const goods=midAutumn?'moon':c.month===11?'cake':'gift'
  for(let j=0;j<3;j++){
    const x=(j-1)*.265
    const n=j===1?2:c.hour<12?2:1
    for(let i=0;i<n;i++){
      const p=q.child(x,.856+i*.196,.074,.082*cos(c.index*7+j*31+i*1.66))
      carton(p,0,0,0,.227,.196,.237,goods)
      p.panel(-.067,.098,-.12,.006,.196,M.cloth,0xc89b46)
      p.floor(-.067,.197,0,.006,.238,M.cloth,0xe5c58a)
      p.floor(0,.197,.017,.227,.008,M.cloth,0xe3c587)
      p.bar([-.063,.199,.017],[-.023,.214,.012],.005,M.cloth,0xd9ba77,4,.01)
      p.bar([-.064,.199,.017],[-.091,.217,.013],.005,M.cloth,0xd9ba77,4,.009)
    }
  }
  price(q,-.34,.782,-.367,midAutumn?16:12,.13)
}

function sundries(q,c){
  const summer=c.season===2||c.temp>24
  const goods=summer?'coil':'biscuits'
  const x=.272
  q.box(x,.896,.051,.457,.08,.342,M.wood,0x87613e)
  for(let i=0;i<3;i++){
    const z=.015+.008*sin(c.index+i*2)
    if(c.hour>16&&i===1)continue
    if(summer){
      carton(q,x+(i-1)*.125,.936,z,.116,.142,.093,goods,.061*cos(i*7.2))
      softDrink(q,x+(i-1)*.125,.936,.172,'cooling',.062*sin(i),.19,.032)
    }else parcel(q,x+(i-1)*.127,.936,z,.115,.166,.071,goods,.075*sin(i*95))
  }
  price(q,x-.113,.902,-.123,summer?7:4,.091)
  if(c.wetDay){
    // A stack of inexpensive folded ponchos comes out on rainy days.
    for(let i=0;i<(c.hour>14?2:4);i++){
      const p=q.child(-.211,.856+.039*i,.019,.086*sin(i*2.17))
      const color=i%2?0x688581:0xe2c173
      p.box(0,.019,0,.342,.038,.242,M.plain,color)
      p.panel(0,.019,-.122,.313,.007,M.cloth,tint(color,.69))
      p.floor(0,.039,0,.073,.244,M.cloth,0xbdad78)
      p.floor(-.078,.039,.022,.068,.113,M.cloth,0xd4c89c)
    }
  }
}

function night(f,c){
  // The scale stays out, the day's loose display gets cleared. The following
  // morning's delivery arrives in cartons during the hour before opening.
  if(c.hour>=6&&c.hour<7){
    shippingBox(f,.043,.857,.015,.665,.336,.461,c.season===2?0:1)
  }else{
    for(let j=0;j<6;j++){
      const x=j*.164-.41,y=.86+.005*sin(j*2.749)
      f.floor(x,y,0,.165,.646,M.cloth,j%2?0x71867e:0x698177)
      f.panel(x,.784,-.372,.164,.161+.009*sin(j),M.cloth,0x586b63)
      f.face([x-.082,.862,-.323],[x+.082,.862,-.323],[x+.082,.836,-.373],[x-.082,.836,-.373],M.cloth,0x637971)
    }
  }
}

function change(q,c){
  const rand=rng(772+c.index)
  const n=1+floor(c.hour-7)%6
  const p=q.child(-.314,.014,.178,-.17)
  p.box(0,0,0,.211,.027,.165,M.plain,0x8d4e36)
  p.floor(0,.014,0,.191,.144,M.cloth,0x593f30)
  for(let i=0;i<n;i++){
    const x=(i%3-1)*.054+rand(-.005,.005),z=.043*floor(i/3)-.046
    p.bar([x,.014,z],[x,.017,z],.013,M.plain,rand()>.7?0xa78e4e:0xc7bfac,10,.013,1)
  }
  if(c.period!=='morning')wrappedCandy(p,-.039,.028,.041,.014,0xc44a21,.228)
}

export function provisionService(f,a,c,open,signs){
  registerArt(f,signs||{labels:[]})
  const s=stations(f,a.half)
  f.w.detail(1,()=>strings(s.rail,c))
  f.w.detail(2,()=>{
    drinks(s.cooler,c,open)
    if(open){
      if(c.season===0||c.month===8)winterGifts(s.freezer,c)
      else sundries(s.freezer,c)
      change(s.counter,c)
    }else night(s.freezer,c)
  })
}
