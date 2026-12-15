import { blessing } from './fortune.js'
import { M, tint, abs, PI, cos, sin, rng, min, max } from "./math.js"
import { wearCard } from "./wallMasks.js"
import { pot, creeper } from "./plants.js"
import { railing, air as condenser } from "./props.js"
import { panes } from "./windowPanes.js"
import { guardDetails, guardFinish, fittings } from "./windowFittings.js"
import { compressorDetails } from "./windowAir.js"
import { facade as decay } from "./east/facade.js"

// Every window, door, balcony and unit set into a front is noted on its
// frame, so the weathering laid over the wall later keeps clear of them.
const hole=(f,l,r,b,t)=>(f.holes??=[]).push([l,r,b,t])

const walls=[
  [M.peel,0xb0a78e],[M.brick,0x9a6951],[M.render,0xaaa389],[M.plank,0x6b503c],
  [M.tile,0xa3a798],[M.peel,0xa19679],[M.concrete,0x999388],[M.brick,0x837c6c],
  [M.render,0x8f9e91],[M.peel,0xc4bba5],[M.brick,0x995c43],[M.plank,0x89684c]
]
const trades=[
  ['小面',0xa5301c,0xffddb0],['五金日杂',0x255974,0xdcd5a8],['大众理发',0xe6dcc0,0x8e2316],
  ['梯坎茶馆',0x4f291b,0xe9c287],['公用电话',0x236454,0xe5d793],['老张裁缝',0x4f747e,0xefddb2],
  ['油盐酱醋',0x445646,0xf2dcb4],['副食店',0x982e20,0xf3daa5],['修理电器',0x25344d,0xefdfbc],
  ['豆花饭',0x912616,0xf8e4a9],['百货',0x39535a,0xe4d4b3],['陈记烧饼',0xb53e28,0xffce64],
  ['开锁配匙',0xc9b951,0x8e211b],['中草药',0x323222,0xce9b56],['照相馆',0x692424,0xe3ceaa],
  ['钟表修理',0xb5aa91,0x3f2519],['面庄',0x8b2c20,0xffffcf],['干洗店',0x286277,0xe9d9b6]
]
function windowBay(f,x,y,z,width,h,type='wood',guard=false){
  const w=f.w,r=w.random
  hole(f,x-width/2-.07,x+width/2+.07,y-h/2-.16,y+h/2+.08)
  if(y>3.4&&width>1.24){
    const anchors=w.laundryAnchors??=[]
    anchors.push({f,x,y:y+.24,z:z-(guard?1.03:.89),width:width+.21,guard})
  }
  const old=type==='wood'
  const c=old?w.pick([0x443830,0x35291e,0x6b4732,0x394c44]):w.pick([0xb4b1a6,0x676d64,0x686f70,0x786f5f])
  const trim=old?M.wood:M.metal,n=old?4:3,s=width/n
  const lit=r()<.085
  f.box(x,y,z-.035,width+.158,h+.15,.109,trim,tint(c,.71),.86,1)
  const tone=lit?w.pick([0xf2c58a,0xd39d61,0xb69e6f]):w.pick([0x425055,0x454c48,0x4b5151,0x3e4e56,0x283737,0x3f3b31])
  const boards = Array.from({length:n},()=>r()<.3?
    lit?0xd6bc8a:w.pick([0x596668,0x272a26,0x635a49,0x2c3436,0x2e3433]):null)
  const bay=f.child(x,y,z)
  // Decay that is the household's, not the glazier's: a room bricked up
  // behind its old frame, a light papered or boarded, a pane left broken,
  // rust run from the sill and a welded cage on an upper floor. A stream
  // of the window's own keeps the shared draws where they were.
  const [wx,wy,wz]=f.at(x,y,z)
  const q=rng(Math.imul(Math.floor(wx*577)+11,0x45d9f3b)^Math.imul(Math.floor(wz*613)+5,0x119de1f3)^Math.floor(wy*97))
  const bricked=!lit&&q()<(y>3.4?.08:.04)
  if(bricked){
    const block=q()<.45
    bay.panel(0,0,-.1,width+.01,h+.01,block?M.block:M.brick,block?tint(0x8d8a80,q(.85,1.05)):tint(0x7d5341,q(.85,1.1)),.88)
    w.detail(1,()=>wearCard(bay,q(-.15,.15)*width,q(-.15,.1)*h,-.103,width*q(.5,.9),h*q(.4,.8),M.wallLime,0x8f8b80,.85))
  }else panes(bay,width,h,old,guard,lit,tone,boards,c,y)
  for(let i=0;i<=n;i++)
    f.box(x-width/2+s*i,y,z-.119,old?.052:.035,h+.08,.055,trim,c,.87,7)
  for(let k of [-.5,old?.036:.23,.5])f.box(x,y+k*h,z-.126,width+.092,.048,.062,trim,c,.95,1)
  if(old)f.panel(x,y+h*.273,z-.141,width,.026,trim,c)
  const sill=y-h*.5-.092
  if(sill<1.8&&!guard)f.barrier(x,z-.084,width+.33,.32)
  f.box(x,sill,z-.084,width+.33,.094,.31,M.concrete,0x827e6d)
  fittings(bay,width,h,c,old,guard,y)
  if(!bricked&&!lit){
    const roll=q(),k=Math.floor(q(0,n)),px=-width/2+s*(k+.5)
    if(roll<.24){
      const paper=q()<.5
      bay.panel(px+q(-.02,.02),q(-.12,.05)*h,-.107,s*q(.62,.92),h*q(.32,.62),M.cloth,
        paper?tint(0xcfc6ae,q(.85,1)):tint(0xa58a5f,q(.85,1.05)),.85)
    }else if(roll<.33){
      bay.panel(px,-h*.22,-.105,s*.9,h*.46,M.plain,0x0c0d0c,.7)
      bay.face([px-s*.45,-h*.44,-.107],[px-s*.3,-h*.3,-.107],[px-s*.05,0,-.107],[px-s*.45,0,-.107],M.glass,0x56625e,.8)
    }
  }
  // Rust from the sill brackets, soot over the head of an upper window.
  const run=min(1.3,y-h/2-.3)
  if(run>.36&&q()<.4){
    const len=q(.35,run)
    wearCard(f,x+q(-.35,.35)*width,y-h/2-.15-len/2,z-.004,q(.12,.3),len,M.wallLeak,q()<.5?0x5b4636:0x3a3631,.9)
  }
  if(y>2.6&&q()<.3)wearCard(f,x+q(-.2,.2)*width,y+h/2+.32,z-.0042,width*q(.6,1.05),q(.3,.6),M.wallLeak,0x2f2d2a,.9)
  if(!guard&&!w.compact&&y>3&&q()<.16)cage(bay,width,h,q)
  if(guard){
    const h1=h*1.13,d=.24,steel=guardFinish(bay)
    if(y-h1/2<1.8)f.barrier(x,z-d,width+.23,d*2+.03)
    for(let v of [-1,1])f.box(x,y+v*h1/2,z-d,width+.22,.03,d*2,M.metal,tint(steel,.86))
    f.box(x,y-.02,z-d*2,width+.23,.029,.029,M.metal,steel)
    guardDetails(bay,width,h,steel,y<2.45)
  }
}
function gate(f,x,y,width,h,roller=false){
  const w=f.w,r=w.random
  hole(f,x-width/2-.16,x+width/2+.16,y-.1,y+h+.42)
  // Planting keeps the approach to every doorway clear.
  ;(w.doorways??=[]).push({p:f.at(x,y,0),out:f.dir([0,0,-1]),width,roller})
  const c=w.pick(roller?[0x587774,0x667673,0x786d5e,0x557485,0x898576,0x75443c,0x34585e]:[0x624632,0x66432e,0x30594f,0x532d24,0x735241])
  f.box(x,y+h/2,-.072,width+.18,h+.19,.16,M.wood,0x413327,.9,1)
  if(roller){
    f.panel(x,y+h/2,-.166,width,h,M.shutter,c,[.57,.61,.9,.94])
    f.box(x,y+h,-.21,width+.21,.17,.265,M.metal,tint(c,.88))
    f.box(x,y+.075,-.18,width,.09,.052,M.metal,0x524839)
    f.box(x,y+.124,-.22,.134,.085,.075,M.metal,0x43392b)
    for(let side of [-1,1])f.box(x+side*(width*.5+.026),y+h/2,-.18,.072,h,.09,M.metal,0x6f695d,1,1)
  }else{
    f.panel(x,y+h/2,-.164,width,h,M.plank,c,[.7,.66,.91,.87])
    for(let side of [-1,1]){
      for(let o of [-.45,-.09,.39])
        f.box(x+side*width*.25,y+h*(.5+o),-.18,width*.47,.075,.067,M.wood,tint(c,.81),1,1)
      f.box(x+side*.027,y+h/2,-.181,.051,h,.079,M.wood,tint(c,.74))
      f.box(x+side*.11,y+.97,-.204,.064,.151,.046,M.metal,0x886a4c)
      f.bar([x+side*.107,y+.98,-.245],[x+side*.107,y+.89,-.252],.017,M.metal,0x655740,5)
      if(width>1.05&&r()<.096&&side===-1)blessing(f,x+side*width*.25,y+1.48,-.165,.337,Math.sin(f.z*49)<0?1:2)
    }
    f.box(x,y+.844,-.225,.225,.036,.049,M.metal,0x433934)
    f.box(x+.032,y+.802,-.267,.063,.083,.034,M.metal,0xb29467)
  }
  // A closed gate's stone sill can be at head height alongside a flight.
  f.barrier(x,-.146,width+.34,.48)
  f.box(x,y,-.146,width+.34,.13,.48,M.stone,0x7b7970)
}
function roof(f,width,depth,y,flat=false){
  const w=f.w,r=w.random,wd=width+.27
  if(flat){
    f.box(0,y,depth/2-.12,wd,.225,depth+.55,M.concrete,0x918876)
    f.box(0,y+.26,-.28,wd,.36,.12,M.peel,0x948573)
    for(let t of [-1,1])f.box(t*width/2,y+.3,depth/2,.109,.4,depth,M.render,0x9f9681)
    return
  }
  const peak=y+depth*r(.215,.342),mid=depth*.5
  const edge=-r(.53,.91),c=w.pick([0x63625b,0x514f48,0x4a4c46,0x525555,0x5d594b])
  for(let z of [edge,depth+.32]){
    const a=[-wd*.5,y,z],b=[wd*.5,y,z],p=[wd*.5,peak,mid],q=[-wd*.5,peak,mid]
    f.face(a,b,p,q,M.roof,c,1,[0,0,wd/1.36,abs(mid-z)/1.45])
    f.box(0,y-.107,z,wd,.185,.117,M.wood,0x45372b)
    for(let t of [-1,1]){
      let k=t*(width/2-.025)
      f.face([k,y-.03,z],[k,y-.03,mid],[k,peak,mid],[k,peak,mid],M.plank,0x45382b)
      f.bar([k,y,z],[k,peak,mid],.06,M.roof,c,5)
    }
    if(z>0)continue
    w.detail(1,()=>{
      let n=Math.ceil(wd/.155)
      for(let j=0;j<n;j++){
        let x=(j+.5)*wd/n-wd/2
        f.bar([x,y-.01,z-r(.028,.105)],[x,peak+.003,mid],.043,M.roof,c,4,.041)
        if(j%3===0)f.box(x,y-.202,z+.33,.065,.087,.77,M.wood,0x514233,1,3)
      }
    })
  }
  f.bar([-wd/2-.09,peak+.04,mid],[wd/2+.09,peak+.04,mid],.116,M.roof,0x555048,7)
}
function balcony(f,x,y,width){
  const w=f.w,r=w.random
  hole(f,x-width/2-.05,x+width/2+.05,y-.3,y+1.2)
  f.box(x,y,-.447,width,.151,.985,M.concrete,0x8a8174)
  let col=w.pick([0x49504e,0x695240,0x52635f,0x3c4741])
  railing(f,x,y+.09,-.893,width,.91,col)
  for(let t of [-1,1])railing(f.child(x+t*width/2,y+.09,-.45,PI/2),0,0,0,.86,.91,col)
  w.detail(1,()=>{
    if(r()<.56)pot(f,x-width*.5+.27,y+.0755,-.61,.161)
    if(r()<.45)creeper(f,x+.16,y+.74,-.985,1.18)
  })
  const anchors=w.laundryAnchors??=[]
  const anchor={f,x,y:y+1.91,z:-1.287,width:width*.84,balcony:true}
  anchors.push(anchor)
  // Keep the original random sequence so the rest of the street stays put.
  if(r()<.63){
    anchor.x+=r(-.25,.22)
    anchor.bundle=Array.from({length:3},()=>({
      color:w.pick([0xc9c2a1,0xcdbaac,0x7a7976,0x466980,0x7a3432]),
      length:r(.54,1.14),share:r(.43,.59)
    }))
  }
}

function air(f,x,y,z=0) {
  hole(f,x-.55,x+.55,y-.8,y+.4)
  condenser(f,x,y,z)
  compressorDetails(f,x,y,z)
  // The tray drips: a dark tongue down the wall under every unit.
  const [wx,,wz]=f.at(x,y,z),q=rng(Math.imul(Math.floor(wx*431)+3,0x2c1b3c6d)^Math.floor(wz*829))
  const len=min(y-.4,q(.8,1.8))
  if(len>.3)wearCard(f,x+q(-.2,.2),y-.3-len/2,z-.003,q(.22,.4),len,M.wallLeak,tint(0x34312c,q(.9,1.1)),.9)
}
// A welded cage stands proud of an upper window, for pots and a rack.
function cage(g,w,h,q){
  const c=tint(q()<.6?0x6b3f2c:0x4f4a42,q(.8,1.15)),d=q(.2,.32),y0=-h/2-.08,y1=h/2+.08
  const W=w+.16
  for(const y of [y0,y1])g.box(0,y,-d/2-.12,W,.025,d,M.metal,c)
  const n=Math.max(5,Math.ceil(W/.12))
  for(let j=0;j<=n;j++){
    const x=-W/2+W*j/n
    g.bar([x,y0,-d-.12],[x,y1,-d-.12],.007,M.metal,j%3?c:tint(c,.8),4)
  }
  for(const s of [-1,1])for(const y of [y0,y1])g.bar([s*W/2,y,-.12],[s*W/2,y,-d-.12],.008,M.metal,c,4)
  g.bar([-W/2,0,-d-.12],[W/2,0,-d-.12],.007,M.metal,c,4)
}

// The lane's wear on a house front, laid around what the house set into
// it: a black wet base, render lost to the brick, eaves streaks, chipped
// corners, a stove flue, a meter board and units that drip. A shop or an
// open room keeps its ground floor as built.
function weather(f,width,levels,kind,opt={}){
  const [mat,colour]=walls[kind],frame=kind===3||kind===11
  const level=frame?2.68:2.8,ground=(opt.shop??-1)>=0||!!opt.open
  const openings=f.holes??[]
  if(ground)openings.push([-width/2-1,width/2+1,-1,3.6])
  const seed=Math.imul(Math.floor(f.x*997)+5,0x2c1b3c6d)^Math.imul(Math.floor(f.z*991)+3,0x297a2d39)
  f.w.detail(1,()=>decay(f,{width,height:3.1+level*(levels-1),storeys:levels,level,mat,colour,
    timber:mat===M.plank,openings,H:()=>0,seed,skirt:!ground,scale:.62,tries:30,hung:false}))
}

export { walls, trades, windowBay, gate, roof, balcony, air, weather }
