import { M, PI, cos, sin, rng, tint, max } from '../math.js'
import { aluminium, pipe, thermos, mug } from '../interiorProps.js'
import { basket, basin } from '../verge/salvageYard.js'
import { folded, crate } from '../verge/salvagePaper.js'
import { stove, coalPile } from '../verge/salvageCoal.js'
import pots from '../verge/pots.js'

// Movable belongings in the simulation. Only use the existing flat
// doorstep behind the kerb, never the street, door leaf or a stair edge.
const ground=()=>0
const doorstep={ground,support:ground,project:(x,z,y=0)=>[x,y,z],low:true}
const groups=[basket,stove,basin,folded,coalPile,crate]
const hues=[0x466760,0xb14230,0x6b8891,0x87472a]

function bench(f,r){
  const c=tint(0x785637,r(.7,1.15)),h=r(.247,.371)
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const u=.173*s,v=.087*j
      f.bar([u*1.18,0,v*1.23],[u,h,v],.024,M.wood,c,4,.022,true)
    }
    f.box(.189*s,h*.31,0,.026,.032,.188,M.wood,tint(c,.8))
    f.box(0,h-.03,s*.072,.412,.057,.024,M.wood,tint(c,.87))
    f.box(0,h+.016,s*.064,.478,.032,.124,M.wood,tint(c,r(.91,1.19)))
    for(const dx of [-.17,.17])f.bar([dx,h+.031,s*.071],[dx,h+.034,s*.071],.004,M.metal,0x584236,5,.003,true)
  }
  return h+.032
}

export function atHome(f,u,setback,span,H,seed){
  const r=rng(Math.imul(seed,0x418cd37))
  if(span<.87||setback<.661||r()>.81)return
  const x=u+r(-.38,.38)*(span-.79)
  const base=H(x)
  if(Math.max(Math.abs(H(x-.364)-base),Math.abs(H(x+.364)-base))>.001)return
  const g=f.child(x,base,-setback*.56,r(-.124,.124))
  const items=f.w.east.homeGoods??=[]
  // Avoid duplicate doorways and repeated piles in sight of each other.
  // Neighbours keep their things by their own doors, so piles stand a
  // couple of metres apart and the same kind recurs a few houses along.
  const near=items.filter(a=>Math.hypot(a.pos[0]-g.x,a.pos[2]-g.z)<5.6)
  if(near.some(a=>Math.hypot(a.pos[0]-g.x,a.pos[2]-g.z)<1.6))return
  const types=[0,1,2,3,4,5,6,7,8].filter(k=>!near.some(o=>o.kind===k))
  if(!types.length)return
  const kind=types[Math.floor(r(0,types.length))]
  const ordinal=items.filter(a=>a.kind===kind).length
  const item={kind,pos:g.at(0,0,0),angle:g.a,seed,ordinal}
  items.push(item)
  g.w.detail(2,()=>{
    if(kind<groups.length)groups[kind](g,{...doorstep,household:ordinal},r,seed&3)
    if(kind===6)item.height=bench(g,r)
    if(kind===7){
      // A low slatted support keeps small pots clear of the damp stone.
      for(const x of [-.198,.202])g.box(x,.048,0,.081,.096,.282,M.brick,0x744c36,.91,4)
      g.box(0,.112,0,.53,.032,.3,M.plank,0x746346,.94)
      item.height=.128
    }
  })
  return [x-.42,x+.42]
}

function kettle(f,c,steam,variant,heat){
  const soot=0x37322b
  const tone=[0xbab6a4,0xa39d8a,0xaaa99e,0x8b887e][variant%4]
  aluminium(f,[[0,.106,.32],[.006,.116,.36],[.021,.122,.51],[.098,.125,.84],
    [.137,.116,.93],[.151,.095,1.13],[.155,.087,.71],[.171,.084,.89],
    [.176,.089,1.07],[.181,.068,.94],[.189,.048,.89],[.192,.013,.68]],tone,18)
  f.bar([0,.188,0],[0,.214,0],.012,M.plain,soot,9,.023,true)
  const g=f.child(0,0,0,.38)
  const spout=[[.095,.049,0],[.146,.066,0],[.179,.117,0],[.193,.166,0],[.22,.198,0]]
  for(let i=1;i<spout.length;i++){
    const w=.039-.006*i
    g.bar(spout[i-1],spout[i],w,M.metal,tone,9,w-.005)
  }
  g.bar([.218,.195,0],[.219,.198,0],.012,M.plain,soot,9,.01,true)
  const handle=[]
  for(let j=0;j<=12;j++){
    const a=PI*j/12
    handle.push([-.028*sin(a),.139+.194*sin(a),.11*cos(a)])
  }
  pipe(g,handle,.0061,0x79634d,M.metal,5)
  pipe(g,handle.slice(4,9),.013,variant%2?0x343333:0x583320,variant%2?M.plain:M.wood,7)
  if(heat>.04)steam.push({pos:g.at(.223,.201,0),heat:'kettle',weight:(c.temp>20?.54:.77)*heat,radius:.039})
}

// Offsets are stable throughout a date, including when the clock is scrubbed
// backwards. Each household heats water in short spells around its own meals.
function kitchenTime(c,r){
  const periods=[[6+r(.1,1.48),8.6+r(.1,1)],[10.5+r(.01,.99),13.55],[16.5+r(.4,1.76),19.5+r(-.36,.51)]]
  for(const [start,end] of periods){
    const minutes=(c.hour-start)*60
    const cycle=r(53,76),duration=r(23,45),delay=r(2,11)
    if(c.hour<start||c.hour>=end)continue
    const t=(minutes-delay)%cycle
    return {home:true,onStove:t>=0&&t<duration,heat:Math.max(0,Math.min(1,(t-4)/8,(duration-t)/7))}
  }
  return {home:false}
}

export function housework(net,shelf,c,steam){
  for(const a of net.homeGoods??[]){
    const {kind,pos,angle,seed,height,ordinal}=a
    if(kind!==1&&kind<6)continue
    const f=shelf.root.child(...pos,angle)
    const r=rng(seed^Math.imul(c.index,31415))
    const {home,onStove,heat}=kitchenTime(c,r)
    const wet=c.rain>.13
    f.w.detail(2,()=>{
      if(kind===1&&onStove&&!wet){
        // The three pot rests on the portable stove end at 318 mm.
        const turn=(ordinal%2?2.33:-.38)+r(-.59,.58)
        kettle(f.child(-.106,.318,.004,turn),c,steam,ordinal,heat)
      }else if(kind===6&&!wet&&c.hour>=7&&c.hour<20){
        const top=f.child(0,height,0,ordinal%2?PI:0)
        if(home||c.temp<19)thermos(top,-.132,0,.013,hues[ordinal%4])
        if(home||c.temp>=19)mug(top.child(.089,0,-.021,r(-.97,.66)),0,0,0,0xe4dfc8,hues[(ordinal+2)%4])
      }else if(kind===7||kind===8){
        const pair=kind===7
        const settings={ground,kind:'pots',height:.531,width:pair?.242:.446,
          depth:pair?.264:.317,moisture:max(.22,c.wetness??.34)}
        for(const dx of pair?[-.131,.134]:[0]){
          pots(f.child(dx,height??0,0),seed+(dx<0?191:0),c,{...settings,ordinal:ordinal*2+(dx<0?1:0)})
        }
      }
    })
  }
}
