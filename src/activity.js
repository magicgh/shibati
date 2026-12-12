import { World } from './world.js'
import { M, TAU, min, max, cos, sin, abs, tint, ink, stride, floor, PI, smooth } from './math.js'
import { assortment, fruitStand, groceries, meal, vegetables, snackCart, flatbread } from './produce.js'
import { sunshade } from './market.js'

export const hours={
  fruit:[6,19.5], greens:[5.5,17.5], bread:[5.5,18.5], snacks:[7,21.5], phone:[9,19.5],
  noodles:[5.5,20.5], tea:[6,22], supplies:[7,21], repair:[9,18.5], home:[6,23.5]
}
export function isOpen(kind,hour){
  const [begin,end]=hours[kind]
  return hour>=begin&&hour<end
}

function phoneStall(f,c){
  const box=0x393532
  const g=f.child(.201,.006,.082,.15)
  g.box(0,.014,0,.364,.025,.271,M.plain,box)
  g.box(0,.031,.027,.323,.012,.131,M.mesh,0x5c5550)
  g.box(0,.031,-.083,.086,.007,.047,M.metal,0x746f68)
  g.box(0,.144,.121,.364,.233,.026,M.plain,ink)
  g.panel(0,.149,.106,.333,.201,M.night,0x405d6c)
  g.panel(0,.126,.105,.331,.087,M.night,0x748e8b)
  g.panel(0,.051,.104,.33,.012,M.night,0x253f6d)
  g.panel(-.123,.052,.103,.081,.012,M.night,0x416928)
  g.wire([.157,.019,.1],[.271,.031,.044],-.059,.002,ink,8)
  g.box(.283,.024,.032,.044,.037,.078,M.metal,ink)
  const n=c.period==='morning'?3:5
  for(let i=0;i<n;i++){
    const a=f.child(-.263+.119*(i%3-1),.003,floor(i/3)*.174-.083,.13*sin(i*2.3))
    a.box(0,.012,0,.084,.022,.151,M.plain,0xe1caa0)
    a.box(0,.031,0,.058,.014,.116,M.metal,i%2?0xc3c3ae:0x585655)
    a.floor(0,.039,0,.053,.095,M.glass,0x292e31)
  }
}

// A folded canvas is tied over the counter overnight. It never closes a route.
function folded(f,a) {
  const w=a.width*.46,d=a.depth*.46
  const color=a.canopy||0x657b70
  const top=(i,j)=>[(i/12-.5)*2*w,.087+.025*cos(i*2.3)+.016*sin(i*.47),j*d]
  for(let i=0;i<12;i++){
    const col=tint(color,.87+.13*cos(i))
    f.face(top(i,-1),top(i+1,-1),top(i+1,1),top(i,1),M.cloth,col)
    for(let j of [-1,1]){
      const a=top(i,j),b=top(i+1,j)
      f.face([a[0],.001,a[2]],[b[0],.001,b[2]],b,a,M.cloth,col)
    }
  }
  for(let j of [0,12]){
    const a=top(j,-1),b=top(j,1)
    f.face([a[0],0,a[2]],[b[0],0,b[2]],b,a,M.cloth,color)
  }
}

function stall(f,a,choice,c,steam) {
  const open=isOpen(a.trade,c.hour)
  sunshade(f,a,open)
  if(!open){
    if(a.trade==='bread') {
      f.bar([.376,.352,.044],[.376,.361,.044],.23,M.metal,0x817762,20,.23,true)
      f.box(.376,.383,.044,.137,.039,.04,M.wood,0x574135)
      folded(f.child(-.286,.004,0),{...a,width:.607})
    }else if(a.trade==='fruit'){
      folded(f.child(a.width*.152,.002,0),{...a,width:a.width*.63})
    }else folded(f,a)
    return
  }
  if(a.trade==='greens')vegetables(f,a,choice)
  if(a.trade==='fruit')fruitStand(f,a,choice)
  if(a.trade==='phone')phoneStall(f,c)
  if(a.trade==='bread'){
    flatbread(f.child(-.279,0,0,-.034),choice)
    steam.push({pos:f.at(.376,.357,.044),radius:.087,weight:.38})
    f.bar([.376,.351,.044],[.376,.352,.044],.13,M.night,0x9d411b,15,.11,1)
  }
  if(a.trade==='snacks'){
    snackCart(f,choice)
    if(choice.snack!=='jelly')steam.push({pos:f.at(0,.33,.043),radius:.162,weight:.57})
  }
}

export function lightGroups(groups,lamps,daylight=.52){
  for(const g of groups){
    const local=lamps.filter(l=>abs(l.p[0]-g.x)<l.r+8&&abs(l.p[2]-g.z)<l.r+8)
    const v=g.buffer
    for(let i=0;i<v.length;i+=stride){
      v[i+13]=daylight
      for(const l of local){
        const dx=l.p[0]-v[i],dy=l.p[1]-v[i+1],dz=l.p[2]-v[i+2]
        const d=dx*dx+dy*dy+dz*dz
        if(d>=l.r*l.r)continue
        const power=.78*l.strength*(1-d/(l.r*l.r))**2/(.58+d)
        v[i+14]+=power*l.warm
        v[i+15]+=power*(1-l.warm)
      }
    }
  }
}

// Keep the day’s arrangement stable from frame to frame. Food is sold down in
// half-hour increments and the display changes at each trading period.
export function inventory(state){
  const {world,sky}=state,c=sky.climate
  const choice=assortment(c)
  const key=[c.index,floor(c.hour*2),choice.snack,choice.meal,c.temp>19].join('-')
  if(state.stock?.key===key)return state.stock
  const shelf=new World(9581+c.index),inside=new World(744+c.index)
  const steam=[],items=[]
  const fans=[],screens=[]
  for(const a of world.timeProps){
    if(a.kind==='fan')fans.push(a)
    else if(a.kind==='tv')screens.push(a)
    else if(a.kind==='steam'){
      if(isOpen(a.interior,c.hour)&&(a.radius!==.105||c.hour<11)){
        steam.push({...a,weight:c.period==='morning'||c.period==='lunch'?1:.65})
      }
    }else if(a.kind==='stall'){
      shelf.seeded(4286+c.index*721+a.landing,()=>stall(shelf.root.child(...a.pos,a.angle),a,choice,c,steam))
      if(isOpen(a.trade,c.hour))items.push(a.trade)
    }else if(a.kind==='meal'&&isOpen(a.interior,c.hour)){
      meal(inside.root.child(...a.pos,a.angle),choice)
      if(choice.meal==='noodles')steam.push({...a,radius:.066,weight:.4})
    }else if(a.kind==='goods'&&isOpen(a.interior,c.hour)){
      groceries(inside.root.child(...a.pos,a.angle),a,choice,c)
    }
  }
  shelf.finish();inside.finish()
  lightGroups(shelf.groups,world.lamps,.61)
  lightGroups(inside.groups,world.lamps,.11)
  return state.stock={key,choice,items,steam,screens,fans,groups:[...shelf.groups,...inside.groups]}
}

function fan(f,radius) {
  for(let i=0;i<3;i++){
    const arm=f.child(0,0,0,TAU*i/3)
    arm.bar([.07,0,0],[.17,-.011,0],.013,M.metal,0x786c55,5)
    arm.face([.136,-.022,-.059],[radius-.024,-.027,-.093],[radius,.014,.082],[.143,.006,.05],M.metal,0xb6b69a)
    arm.bar([.154,-.013,-.057],[radius-.026,-.022,-.094],.004,M.metal,0x887b66,3)
  }
}
function television(f,w,h,t) {
  const shimmer=1+.037*sin(t*24.2)+.045*cos(t*11.7)
  f.panel(0,0,-.002,w,h,M.night,tint(0x719fa8,shimmer))
  // Soft silhouettes of a passing landscape inside the old curved CRT.
  const span=w/28
  for(let i=0;i<28;i++){
    let x=(i+.5)*span-w*.5
    const phase=t*.29+i*.23
    let height=h*(.38+.09*sin(phase)+.073*sin(phase*1.71))
    f.panel(x,-h*.5+height*.5,-.003,span+.0005,height,M.night,tint(0x405866,shimmer))
    height=h*(.29+.04*sin(phase*2.7+t*.61))
    f.panel(x,-h*.5+height*.5,-.004,span+.0005,height,M.night,tint(0x2d4d45,shimmer))
  }
  f.panel(0,-.197*h,-.005,w,.162*h,M.night,0x607277)
  f.panel(-w*.37,h*.389,-.005,w*.106,h*.046,M.night,0xc8cbbe)
  f.panel(0,-h*.414,-.006,w*.626,h*.046,M.night,0x94a29b)
  f.panel(0,h*((t*.284)% .96-.48),-.008,w,.004,M.night,0x93b1b9)
}

export function household(state,t,eye) {
  const {world,stock,sky}=state,c=sky.climate
  const near=a=>(eye.x-a.pos[0])**2+(eye.z-a.pos[2])**2<14**2
  const moving=new World(4)
  for(const a of stock.fans)if(near(a)){
    const speed=isOpen(a.interior,c.hour)?smooth(18,31,c.temp)*6.43:0
    fan(moving.root.child(...a.pos,a.angle+t*speed),a.radius)
  }
  if((c.hour>6.5&&c.hour<8.5)||(c.hour>11.8&&c.hour<13.5)||(c.hour>=17.5&&c.hour<23)){
    for(const a of stock.screens)if(near(a)){
      television(moving.root.child(...a.pos,a.angle),a.width,a.height,t)
    }
  }
  moving.finish()
  lightGroups(moving.groups,world.lamps,.12)
  world.groups.push(...moving.groups)
}
