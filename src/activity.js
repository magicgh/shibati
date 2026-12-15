import { eastRoutine } from './east/routine.js'
import { dryingLaundry } from './laundry.js'
import {service as parlorService,blades as parlorBlades} from './parlor/index.js'
import { counter } from './footOfHill.js'
import { doufunaoStock } from './doufunao.js'
import { domestic, entrances, seasonalGroups, fanAngle, markHeat, tendHeat } from './routines/daily.js'
import { calendar, weather } from './climate.js'
import { coldNoodleStock, coldNoodleFan } from './coldNoodles.js'
import { coolVendor } from './coolVendor.js'
import { coolService, coolTrading } from './coolCart.js'
import { ticking, handAngles } from './timepieces.js'
import { calendarPage } from "./provisionCalendar.js"
import { provisionService } from "./provisionService.js"
import { refreshNoodleShop, boilingWater } from "./noodleService.js"
import { hotpotService } from "./hotpotService.js"
import { television } from './crt.js'
import { fallenLeaves, driftingLeaves } from "./phenology.js"
import { World } from './world.js'
import { M, TAU, clamp, min, max, cos, sin, abs, tint, ink, stride, floor, PI, smooth } from './math.js'
import { assortment, fruitStand, groceries, meal, vegetables, snackCart, flatbread } from './produce.js'
import { sunshade } from './market.js'

import {isOpen,serving,latched,stallKind} from './circuits.js'
import {closures,setOut} from './routines/closures.js'
import {nightFront} from './routines/shopNight.js'
import {breakfastStall} from './routines/breakfast.js'
export {hours,isOpen} from './circuits.js'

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
  const open=isOpen(stallKind(a),c.hour)
  sunshade(f,a,open,c)
  if(a.landing===9)return fruitStand(f,a,choice,c,open)
  if(a.landing===16)return vegetables(f,a,choice,c,open)
  if(a.trade==='snacks'){
    snackCart(f,a,choice,c,steam,open)
    if(!open){
      if(a.landing===18)folded(f.child(-.386,.003,-.04),{...a,width:.697,depth:.53})
      else folded(f.child(.216,.002,0),{...a,width:.941})
    }
    return
  }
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
  if(a.trade==='greens')vegetables(f,a,choice,c)
  if(a.trade==='fruit')fruitStand(f,a,choice,c)
  if(a.trade==='phone')phoneStall(f,c)
  if(a.trade==='bread'){
    flatbread(f.child(-.279,0,0,-.034),choice)
    steam.push({pos:f.at(.376,.357,.044),radius:.087,weight:.38})
  }
}

export function lightGroups(groups,lamps,daylight=.52){
  for(const g of groups){
    const local=lamps.filter(l=>abs(l.p[0]-g.x)<l.r+8&&abs(l.p[2]-g.z)<l.r+8)
    // Faces drawn under World.window keep that switch, whichever lamp is nearest.
    const pinned=g.windows&&new Map(g.windows.flatMap((v,k)=>k%2?[]:[[v,g.windows[k+1]]]))
    const v=g.buffer
    for(let i=0;i<v.length;i+=stride){
      let best=0,channel=0
      v[i+13]=daylight
      for(const l of local){
        const dx=l.p[0]-v[i],dy=l.p[1]-v[i+1],dz=l.p[2]-v[i+2]
        const d=dx*dx+dy*dy+dz*dz
        if(d>=l.r*l.r)continue
        const cosine=clamp((dx*v[i+3]+dy*v[i+4]+dz*v[i+5])/Math.sqrt(d+.0001),0,1)
        const power=(.139+.694*cosine)*(l.rated??l.strength)*(1-d/(l.r*l.r))**2/(.58+d)
        if(power>best){best=power;channel=l.channel??0}
        v[i+14]+=power*l.warm
        v[i+15]+=power*(1-l.warm)
      }
      v[i+8]+=(pinned?.get((i/stride)&~3)??channel)/1024
    }
  }
}

// Keep the day’s arrangement stable from frame to frame. Food is sold down in
// half-hour increments and the display changes at each trading period.
export function inventory(state){
  const {world,sky}=state,c=sky.climate
  const choice=assortment(c)
  // A visitor still inside at closing time keeps an exit until they leave.
  const exits={}
  for(const kind of latched)exits[kind]=state.walker?.closeShop?.(kind,!serving(kind,c.hour))??false
  const hotpotExit=exits.hotpot
  const cartOpen=isOpen('cool',c.hour)&&coolTrading(c)
  const noodleOpen=c.hour>=9.5&&c.hour<19.5&&c.temp>14&&c.rain<.63
  const key=[cartOpen,noodleOpen,c.temp>22,c.index,floor(c.hour*2),choice.snack,choice.meal,c.temp>19,
    latched.map(kind=>+exits[kind]).join('')].join('-')
  if(state.stock?.key===key)return state.stock
  const shelf=new World(9581+c.index,world.compact),inside=new World(744+c.index,world.compact)
  // Snap indoor arrangements to the same calendar half hour on a cold visit
  // and when advancing the clock. Continuous heat still uses the live clock.
  const slot=floor(c.hour*2)*30
  const service=c.hour===slot/60?c:weather(calendar(c.month,c.day,slot))
  const portions=service===c?choice:assortment(service)
  const steam=[],items=[]
  const fans=[],screens=[],clocks=[],shut=[]
  if(world.doufunao){
    const {pos,angle}=world.doufunao
    const hot=isOpen('doufunao',c.hour)
    doufunaoStock(shelf.root.child(...pos,angle),c,hot,state.signs,steam)
    if(hot)items.push('doufunao')
  }
  if(world.coldNoodles){
    const {pos,angle}=world.coldNoodles
    coldNoodleStock(shelf.root.child(...pos,angle),c,noodleOpen,state.signs)
    if(noodleOpen)items.push('coldNoodles')
  }
  if(world.coolCart){
    const {pos,angle}=world.coolCart
    coolService(shelf.root.child(...pos,angle),c,cartOpen)
    if(cartOpen)items.push('cool')
  }
  for(const a of world.timeProps){
    const begin=steam.length
    if(a.kind==='quarter')counter(a,shelf,service,state.signs,steam)
    else if(a.kind==='parlorService')parlorService(inside.root.child(...a.pos,a.angle),a.a,a.d,service,state.signs,steam)
    else if(a.kind==='clock')clocks.push(a)
    else if(a.kind==='closure')shut.push(a)
    else if(a.kind==='wares')setOut(shelf,a,c,state.signs)
    else if(a.kind==='shopfront')nightFront(shelf,a,c)
    else if(a.kind==='fan')fans.push(a)
    else if(a.kind==='tv')screens.push(a)
    else if(a.kind==='calendar')calendarPage(inside.root.child(...a.pos,a.angle),a,c,state.signs)
    else if(a.kind==='homeRoutine'||a.kind==='teaRoutine')domestic(inside,a,service,isOpen(a.interior,c.hour),steam,state.signs)
    else if(a.kind==='hotpotTable')hotpotService(inside.root.child(...a.pos,a.angle),a.table,service,isOpen('hotpot',c.hour),steam,state.signs)
    else if(a.kind==='provisionService')provisionService(inside.root.child(...a.pos,a.angle),a,service,isOpen('supplies',c.hour),state.signs)
    else if(a.kind==='noodleService')inside.intact(()=>refreshNoodleShop(inside.root.child(...a.pos,a.angle),a,service,isOpen('noodles',c.hour),steam,state.signs))
    // The noodle service now controls both stockpots and the served bowls.
    else if(a.kind==='steam'&&a.interior!=='noodles'){
      if(isOpen(a.interior,c.hour)&&(a.radius!==.105||c.hour<11)){
        steam.push({...a,weight:c.period==='morning'||c.period==='lunch'?1:.65})
      }
    }else if(a.kind==='stall'){
      shelf.seeded(4286+c.index*721+a.landing,()=>stall(shelf.root.child(...a.pos,a.angle),a,choice,c,steam))
      if(isOpen(stallKind(a),c.hour))items.push(a.trade)
    }else if(a.kind==='meal'&&isOpen(a.interior,c.hour)){
      meal(inside.root.child(...a.pos,a.angle),portions)
      if(portions.meal==='noodles')steam.push({...a,radius:.066,weight:.4,heat:'bowl'})
    }else if(a.kind==='goods'&&isOpen(a.interior,c.hour)){
      groceries(inside.root.child(...a.pos,a.angle),a,portions,service)
    }
    if(a.interior&&begin<steam.length)markHeat(steam,begin,a.interior)
  }
  entrances(inside,world,{...service,hotpotExit,exits},state.signs)
  closures(inside,shut,c)
  breakfastStall(shelf,world,c,steam,state.signs)
  const edges=seasonalGroups(state,lightGroups)
  fallenLeaves(world,shelf,c)
  dryingLaundry(world,shelf,service)
  if(world.east)eastRoutine(world.east,shelf,service,state.signs,steam)
  shelf.finish();inside.finish()
  lightGroups(shelf.groups,world.lamps,.61)
  lightGroups(inside.groups,world.lamps,.11)
  return state.stock={key,cartOpen,noodleOpen,choice,items,steam,screens,fans,clocks,groups:[...shelf.groups,...inside.groups],edges}
}

function fan(f,radius) {
  for(let i=0;i<3;i++){
    const arm=f.child(0,0,0,TAU*i/3)
    arm.bar([.07,0,0],[.17,-.011,0],.013,M.metal,0x786c55,5)
    arm.face([.136,-.022,-.059],[radius-.024,-.027,-.093],[radius,.014,.082],[.143,.006,.05],M.metal,0xb6b69a)
    arm.bar([.154,-.013,-.057],[radius-.026,-.022,-.094],.004,M.metal,0x887b66,3)
  }
}

export function household(state,t,eye) {
  const {world,stock,sky}=state,c=sky.climate
  const near=a=>(eye.x-a.pos[0])**2+(eye.z-a.pos[2])**2<14**2
  if(stock.cartOpen&&state.people?.length)coolVendor(state,world.coolCart,t,eye)
  tendHeat(stock.steam,c,state.clockSecond,t)
  const moving=new World(4)
  boilingWater(moving,stock,t,eye)
  if(world.coldNoodles&&near(world.coldNoodles)){
    const {pos,angle}=world.coldNoodles
    coldNoodleFan(moving.root.child(...pos,angle),stock.noodleOpen?t:0)
  }
  driftingLeaves(world,moving,c,t,eye)
  const angles=handAngles(c,state.clockSecond)
  for(const clock of stock.clocks)if(near(clock)){
    ticking(moving.root.child(...clock.pos,clock.angle),clock,angles)
  }
  for(const a of stock.fans)if(near(a)){
    const angle=fanAngle(a,t,c,isOpen(a.interior,c.hour))
    if(a.caged)parlorBlades(moving.root.child(...a.pos,a.angle),angle)
    else fan(moving.root.child(...a.pos,a.angle+angle),a.radius)
  }
  const tvOn=(c.hour>6.5&&c.hour<8.5)||(c.hour>11.8&&c.hour<13.5)||(c.hour>=17.5&&c.hour<23)
  for(const screen of stock.screens)if(near(screen)){
    television(moving,screen,t,state,tvOn,lightGroups)
  }
  moving.finish()
  lightGroups(moving.groups,world.lamps,.12)
  world.groups.push(...moving.groups)
}
