import { M, PI, TAU, cos, sin, rng, tint, clamp } from '../math.js'
import { turned } from '../interiorProps.js'
import { stool } from '../props.js'
import { bowlStack, spoon } from '../noodlePottery.js'
import { addCard, cardUV } from '../inkAtlas.js'
import { jot } from '../handwriting.js'
import { surface, grains, sanzi, youtiao, riceBall, youchaBowl, porridgeBowl } from './breakfastFood.js'

// A breakfast seller works the blank pier at the south corner of the alley
// mouth on the third landing, a few steps below the doufunao cart. Commuters
// coming down from the upper town stop for 油茶, 稀饭 or a rice roll.
// Only the bulb on its hook stays up; table, stove, pots and stools are
// carried in before six and gone by ten.
const price='cq5/breakfast/price'
addCard(price,240,300,(ctx,w,h)=>{
  const r=rng(60211)
  ctx.fillStyle='#c9a46b';ctx.fillRect(0,0,w,h)
  for(let i=0;i<900;i++){
    ctx.fillStyle=i%2?'#8a5d2c22':'#f3dba51c'
    ctx.fillRect(r(0,w),r(0,h),r(1,9),r(.4,1.6))
  }
  const write=(s,x,y,a,b,c,seed)=>jot(ctx,s,x,y,a,b,c,'paint',seed,.022,'paint')
  write('油茶',18,16,120,62,'#2a1d16',4411)
  write('2元',150,24,72,50,'#9a2416',4412)
  write('稀饭',18,104,120,62,'#2a1d16',4413)
  write('1元',150,112,72,50,'#9a2416',4414)
  write('糯米团',12,192,140,58,'#2a1d16',4415)
  write('2元',158,198,66,48,'#9a2416',4416)
})

export function breakfastSite(w){
  const L=w.landings?.[3]
  if(!L)return
  const f=w.root.child(L.x1,L.y+.002,L.z1+6.62,-PI/2)
  const at=(x,z)=>f.at(x,0,z)
  const [x1,,z1]=at(-.9,.05),[x2,,z2]=at(.95,-1.3)
  const box={x1:Math.min(x1,x2),x2:Math.max(x1,x2),z1:Math.min(z1,z2),z2:Math.max(z1,z2),on:false}
  w.breakfast={pos:f.at(0,0,0),angle:f.a,box}
  ;(w.timedSolids??=[]).push(box)
  // A bare bulb hangs from a nail in the pier on a twisted flex.
  const hook=f.child(.05,2.32,.02)
  hook.bar([0,0,0],[0,0,-.06],.006,M.metal,0x4c4136,5)
  f.wire([.05,2.32,-.06],[.02,2.06,-.42],.08,.006,0x2a2420,6)
  f.bar([.02,2.06,-.42],[.02,1.99,-.42],.016,M.plain,0x2d2a26,8)
  f.bar([.02,1.99,-.42],[.02,1.92,-.42],.03,M.light,0xffe2a8,10,.012,true)
  f.lamp(.02,1.9,-.42,.86,.42,2.6)
  w.lamps.at(-1).circuit='breakfast'
}

function stove(f,lit,r){
  turned(f,0,0,0,[[0,.152,.6],[.33,.152,.9],[.345,.146,.8],[.36,.156,.7],[.375,.15,.5]],0x5d574d,M.metal,14)
  turned(f,0,.36,0,[[0,.156,.5],[.012,.12,.4]],0x2c2824,M.metal,14)
  f.panel(0,.075,-.153,.085,.07,lit?M.light:M.metal,lit?0xff8436:0x2a2522,lit?.55:.8)
  f.box(0,.075,-.158,.1,.085,.008,M.metal,0x3b342d,.9,1)
  // Spent briquettes and ash beside the stove.
  f.child(.24,0,-.04,r(0,PI)).bar([0,0,0],[0,.08,0],.05,M.stone,0x8d8984,10,.05,true)
  f.child(.2,0,-.16).floor(0,.004,0,.2,.12,M.plain,0x6e6a63,.8)
}

function pot(f,R,h,col=0xb6b7ae){
  turned(f,0,0,0,[[0,R*.86,.6],[.012,R*.95,.75],[h,R,1.05],[h+.008,R*1.04,1.1],[h,R*.97,.8],[.03,R*.92,.55]],col,M.metal,22)
  for(const s of [-1,1])f.bar([s*R*.99,h*.8,0],[s*(R+.035),h*.8,0],.008,M.metal,0x8f8f86,5)
}

function ladle(f,x,y,z,yaw,tilt=.9){
  const g=f.child(x,y,z,yaw)
  g.bar([0,0,0],[0,.03,0],.035,M.metal,0xa9aaa1,10,.04,true)
  g.bar([0,.028,.03],[0,.03+.3*sin(tilt),.03+.3*cos(tilt)],.006,M.metal,0x9a9b92,5)
}

function table(f,x,z,w,d,h,col){
  const g=f.child(x,0,z)
  g.box(0,h-.018,0,w,.036,d,M.wood,col,[.7,.74,.95,.9])
  g.box(0,h-.07,0,w-.08,.06,d-.08,M.wood,tint(col,.78),.8)
  for(const s of [-1,1])for(const t of [-1,1])g.box(s*(w*.5-.04),(h-.04)*.5,t*(d*.5-.04),.035,h-.04,.035,M.wood,tint(col,.85),.85)
}

function barrel(f,R,h,r){
  // Steamed glutinous rice keeps warm in a cedar bucket under a padded lid.
  turned(f,0,0,0,[[0,R*.92,.6],[h*.5,R,.85],[h,R*1.04,1]],0x8f6337,M.wood,18)
  turned(f,0,h,0,[[0,R*1.04,.9],[-.012,R*.97,.8]],0x7b532e,M.wood,18)
  for(const y of [.06,h-.05])turned(f,0,y,0,[[0,R*1.005+(y/h)*.035,.8],[.018,R*1.012+(y/h)*.035,.8]],0x3d3a33,M.metal,18)
  const y=h-.03
  surface(f,y,R*.97,0xeee7d8,.98)
  grains(f,y,R*.9,0xfbf8f0,70,r)
  // The quilted lid is folded back over half of the bucket.
  const q=f.child(0,h+.012,0,r(-.4,.4))
  q.box(-R*.45,0,0,R*1.15,.035,R*2.15,M.cloth,0x5b6f8a,[.8,.85,.95,.9])
  q.box(-R*.45,.024,0,R*1.12,.014,R*2.1,M.cloth,0xd9d2c0,.9)
  q.child(.05,.01,.02,.5).box(0,0,0,.05,.014,.24,M.wood,0xc7a77a,.95)
}

function basket(f,R,r,count){
  turned(f,0,0,0,[[0,R*.8,.6],[.05,R,.95],[.056,R*.97,.8],[.012,R*.78,.55]],0xb79a5c,M.wood,18)
  for(let i=0;i<count;i++)youtiao(f,r(-.04,.04),.02+i*.012,r(-R*.45,R*.45),r(-.35,.35)+(i%2)*.2,.21,r)
}

export function breakfastStall(inside,world,c,steam,signs){
  const site=world.breakfast
  if(!site)return
  const h=Math.floor(c.hour*2)*.5
  const open=h>=6&&h<9.5,setting=h>=5.5&&h<6,packing=h>=9.5&&h<10
  site.box.on=open||setting||packing
  if(!site.box.on)return
  const f=inside.root.child(...site.pos,site.angle)
  const r=rng(9311+c.index*53+h*2)
  const left=1-clamp((h-6)/3.5)
  inside.seeded(4721,()=>{
    table(f,0,-.33,.92,.5,.74,0x7a5a3a)
    table(f,0,-1.05,.62,.42,.45,0x8c3f2c)
    const fire=f.child(-.68,0,-.3)
    stove(fire,!packing,r)
    const oil=fire.child(0,.385,0)
    pot(oil,.165,.19)
    const porridgeStand=f.child(.7,0,-.3)
    turned(porridgeStand,0,0,0,[[0,.2,.6],[.27,.21,.9],[.28,.2,.8]],0x55657c,M.cloth,16)
    const rice=porridgeStand.child(0,.28,0)
    pot(rice,.185,.3,0xadaea4)
    const top=f.child(0,.74,0)
    barrel(top.child(-.25,0,-.22),.16,.28,r)
    if(packing){
      // Lids on, stools up on the table and the bowls rinsed in a basin.
      turned(oil,0,.19,0,[[0,.172,.9],[.03,.1,1],[.045,.02,1]],0xc1c2b8,M.metal,18)
      turned(rice,0,.3,0,[[0,.192,.9],[.035,.1,1],[.05,.02,1]],0xc1c2b8,M.metal,18)
      for(const s of [-1,1])stool(f.child(s*.16,.45,-1.05,PI),0,0,0,.27,true)
      const basin=top.child(.25,0,-.32)
      turned(basin,0,0,0,[[0,.12,.6],[.09,.17,.95],[.095,.175,1],[.09,.165,.8],[.01,.11,.6]],0xc7c9c0,M.metal,18)
      basin.bar([0,0,0],[0,.01,0],.12,M.metal,0xb4b6ad,18,.11,1)
      bowlStack(basin,0,.01,0,6,.1,'blue',.4)
      return
    }
    for(const s of [-1,1])stool(f,s*.47,.004,-1.05,.27,s<0)
    // The gruel stays thick; the vendor stirs a skin back in each time.
    const y=.16-.05*(1-left)
    surface(oil,y,.15,0xb09062,.88)
    ladle(oil,.03,y+.01,.02,.8)
    steam.push({pos:oil.at(0,y+.02,0),radius:.12,weight:setting?.4:.62,heat:'stove'})
    const ry=.27-.12*(1-left)
    surface(rice,ry,.172,0xe6decb,.98)
    grains(rice,ry,.16,0xf3eddd,110,r)
    ladle(rice,-.04,ry+.01,-.03,-.6)
    steam.push({pos:rice.at(0,ry+.02,0),radius:.12,weight:.5,heat:'stove'})
    steam.push({pos:top.at(-.25,.3,-.22),radius:.09,weight:.3,heat:'pot'})
    if(setting)return
    // Toppings for the 油茶 and the fillings rolled into each 糯米团.
    basket(top.child(.24,0,-.2),.15,r,Math.round(3+6*left))
    const board=top.child(.02,0,-.46,.1)
    board.box(0,.008,0,.26,.016,.18,M.wood,0xb08a5c,.95)
    board.box(0,.018,0,.22,.004,.15,M.cloth,0xf0ebdf,.95)
    const patty=board.child(-.02,.02,0)
    surface(patty,.012,.05,0xf1ebde,.98)
    youtiao(patty,0,.004,0,.3,.1,r)
    const tray=top.child(.3,0,-.43)
    tray.box(0,.006,0,.2,.012,.14,M.plain,0xa93226,.92)
    for(let i=0;i<Math.round(1+3*left);i++)riceBall(tray,-.05+(i%2)*.1,.012,-.03+.06*Math.floor(i/2),.1+r(-.2,.2),r,i===0)
    const dishes=top.child(-.33,0,-.42)
    for(const [x,z,col] of [[0,0,0xa0954a],[.1,.03,0xf6f3ea],[.05,-.07,0x2b2622]]){
      dishes.bar([x,.03,z],[x,.001,z],.044,M.plain,0xe9e4d6,12,.036,1)
      surface(dishes.child(x,0,z),.026,.036,col,.95,10)
    }
    sanzi(top,.06,.01,-.26,.06,.03,30,r)
    bowlStack(top,-.12,0,-.3,Math.round(3+5*left),.1,'blue',1.1)
    spoon(top,.12,.01,-.26,.6,.15)
    // Customers at the low table, changing with each half hour.
    const seat=f.child(0,.45,-1.05)
    const turn=(c.index*7+h*2)%5
    if(turn!==4)youchaBowl(seat,-.15,.04,r,turn===2?.5:turn===3?1:0)
    if(turn!==1&&turn!==4)porridgeBowl(seat,.12,-.03,r,turn===2?.95:0)
    if(turn===1)riceBall(seat,.16,.004,.08,.7,r,true)
    if(turn<2)steam.push({pos:seat.at(-.15,.07,.04),radius:.05,weight:.2,heat:'bowl',offset:3})
    const uv=cardUV(signs,price)
    const card=f.child(.3,1.06,-.014,.03)
    card.box(0,0,.006,.22,.28,.006,M.wood,0x9a7a52)
    if(uv)card.panel(0,0,0,.21,.27,M.sign,0xffffff,1,uv)
  })
}
