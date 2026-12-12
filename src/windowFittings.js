import { M, tint, min, max, sin, cos, floor } from './math.js'
import { strip, windowRandom } from './windowPanes.js'

const iron = [0x75644e,0x675e49,0x5c706a,0x404541,0x837d6a]
const zinc = [0x5d766f,0x7b7568,0x827a60,0x565655,0x746254,0x7d8a80]
const choose = (r,colors) => colors[floor(r(0,colors.length))]

// Short, individually fitted bent sheet hoods like those above the old brick
// walkups. Keep the lip above head height even on the smallest ground-floor bay.
function rainHood(f, r, width, h, guard, street) {
  const radius = width*.5 + (guard?.109:.059)
  const y = h*.5 + (street?.406:.235)
  const depth = guard?r(.572,.642):r(.41,.514)
  const drop = street?r(.127,.194):r(.152,.204)
  const color = choose(r,zinc), rust = choose(r,iron)
  const count = 2*Math.ceil(radius/.056)
  const pitch = radius*2/count
  let previous
  for(let i=0;i<=count;i++){
    const x = i*pitch-radius
    const ripple = .0165*(i%2) + .004*sin(3.44*x) - .006
    const front = [x,y+ripple-drop+r(-.003,.003),-depth+r(-.005,.006)]
    const rear = [x,y+ripple,-.007]
    if(i>0){
      f.face(previous.front,front,rear,previous.rear,M.metal,tint(color,r(.9,1.09)),
        [.98,1,.69,.75],[x*.86,.2,pitch*.86,depth*.93])
    }
    previous={front,rear}
  }
  const frontY=y-drop
  const barDepth = depth-.061
  const barY = frontY+.061*drop/depth-.026
  f.box(0,barY,-barDepth,width+.071,.031,.042,M.metal,rust,1,1)
  f.box(0,y+.011,-.027,2*radius+.018,.065,.038,M.metal,tint(color,.85),.93,1)
  for(const side of [-1,1]){
    const x = side*(width*.5-.042)
    const point = [x,barY-.009,-barDepth]
    const base = [x,y+.143,-.039]
    f.bar(point,base,.006,M.metal,0x6b5137,3)
    f.bar(point,[x,y-.018,-.012],.016,M.metal,rust,4)
    f.panel(x,y+.08,-.024,.036,.22,M.metal,0x695542)
  }
  f.w.detail(2,()=>{
    // Uneven scraps of brown oxide along the exposed edge of the apron.
    const x=r(-radius*.78,radius*.53)
    f.panel(x,barY,-barDepth-.022,r(.071,.28),.016,M.metal,0x7e442c)
    f.panel(x+.031,barY-.009,-barDepth-.023,.028,.011,M.metal,0x9d6c41)
  })
}

function wornSill(f, r, width, h, c, wood) {
  const bottom = -.5*h
  const sill = bottom-.092
  const n = floor(r(3,6))
  f.panel(0,sill+.036,-.2402,width+.31,.012,M.concrete,0xa99b79)
  f.panel(0,sill-.033,-.2402,width+.318,.011,M.concrete,0x5f5c4e)
  for(let j=0;j<n;j++){
    const x = r(-.46,.46)*width
    const w = r(.009,.061),t=r(.011,.057)
    const color = choose(r,[0x625e43,0x545544,0x775238,0x5e5442])
    const y = sill+.043
    f.face([x-w,y,-.241],[x+.8*w,y-.003,-.241],[x+.26*w,y-t,-.241],
      [x-.44*w,y-t*.67,-.2415],M.concrete,color,.87)
    if(j%2===1)f.panel(x,sill-.009,-.242,.012,.059,M.concrete,tint(color,1.11),.82)
  }
  for(const side of [-1,1]){
    const x=side*(width*.5+.024)
    const v=r(.07,.47)*h
    const col = wood?choose(r,[0x996e47,0x6d4c31,0x977454]):0x95532c
    f.panel(x,v-h*.48,-.091,.013,.061,M.wood,tint(col,1.21),.89)
    // A missing strip of paint exposes the brown wood or rust below.
    const y=r(-.36,.24)*h
    f.face([x-.011,y,-.1477],[x-.001,y-.024,-.1477],[x+.011,y+.076,-.1477],
      [x-.003,y+.163,-.1477],wood?M.wood:M.metal,col)
    f.panel(side*(width*.5-.017),bottom+.088,-.149,.023,.126,M.metal,tint(c,1.15),.94)
  }
}

function hinges(f,r,width,h,wood,c) {
  const x = (r()>.51?-1:1)*(wood?width*.25:width/6)
  const cross = h*(wood?.036:.23)
  const t = cross-.153
  const brass = choose(r,[0x5c4933,0x8b7352,0x797163])
  f.panel(x,t,-.148,.032,.078,M.metal,brass)
  f.bar([x-.004,t-.016,-.165],[x-.004,t+.026,-.16],.008,M.metal,tint(brass,1.5),4)
  f.box(x+.033,t-.002,-.173,.068,.012,.014,M.metal,tint(brass,1.24),1,7)
  if(wood){
    const outer=x<0?-width*.5:width*.5
    for(const y of [cross-.097,-h*.5+.113]){
      f.panel(outer,y,-.1482,.045,.059,M.metal,tint(c,1.37))
      f.bar([outer-.008,y-.036,-.157],[outer-.008,y+.036,-.157],.008,M.metal,brass,4)
      f.panel(outer+.011,y+.008,-.1491,.005,.005,M.plain,0xbca57f)
    }
  }
}

// Little enamel and glass containers, seated behind bars and clear of the
// meter boxes which occupy the edges of the ground-floor window openings.
function pots(f,r,width,h1) {
  const y = -h1*.5+.016
  const side = r()<.5?-1:1
  const x = r(.061,.215)*width*side
  const base = f.child(x,y,-.351)
  const color = choose(r,[0xc3bca3,0x796233,0x576e65,0xb37744,0x8d4537])
  const D = r(.051,.074)
  const h = r(.087,.147)
  base.floor(0,.0008,0,D*2.23,D*2.02,M.plain,0x332f25,.78)
  base.bar([0,.001,0],[0,h,0],D*.79,M.metal,color,7,D)
  base.bar([0,h-.006,0],[0,h,0],D*1.04,M.metal,0x374653,7,D*1.03,1)
  if(r()>.5){
    const a=base.child(-side*.125,0,.007)
    const fill=choose(r,[0x95632e,0x426d5b,0x63543c])
    const hh=r(.131,.214)
    a.bar([0,0,0],[0,hh-.065,0],.036,M.glass,fill,6,.038)
    a.bar([0,hh-.065,0],[0,hh-.036,0],.038,M.glass,fill,6,.017)
    a.bar([0,hh-.036,0],[0,hh,0],.017,M.glass,fill,6,.016)
    a.bar([0,hh,0],[0,hh+.011,0],.019,M.metal,0x7c3a29,6,.019,1)
  }
}

function hook(f, x, y, z) {
  const pts = [[x,y,z],[x,y-.061,z+.002],[x+.018,y-.077,z+.001],
    [x+.036,y-.056,z],[x+.031,y-.042,z-.001]]
  for(let i=0;i<pts.length-1;i++)f.bar(pts[i],pts[i+1],.0035,M.metal,0x8c785b,3)
}

// Window cages were frequently made to measure by a local welder. A second
// rail, staggered rust spots and a few surviving hooks keep neighbouring
// flats from having the exact same grille.
export function guardDetails(f,width,h,c,street) {
  const r=windowRandom(f,763258)
  const d=width*.5+.1
  const count=Math.ceil((width+.18)/.12)
  const height=h*1.13
  const top=height*.5
  const xAt=i=>-d+2*d*i/count
  const rim=tint(c,1.27)
  f.w.detail(1,()=>{
    for(let i=0;i<=count;i++){
      const x=xAt(i),thick=i===0||i===count?.019:.013
      const col=tint(c,r(.79,1.14))
      f.box(x,0,-.47,thick,height,thick,M.metal,col,.99,7)
      if(i===0||i===count){
        f.box(x,0,-.245,.018,height,.018,M.metal,col,.91,7)
        f.box(x,-.02,-.249,.019,.021,.455,M.metal,col,.9,1)
      }
    }
    f.panel(0,-top+.011,-.481,width+.212,.014,M.metal,rim,.96)
    if(r()<.67)f.box(0,-top+.199,-.465,width+.216,.016,.017,M.metal,rim,.92,11)
  })
  f.w.detail(2,()=>{
    const welded=r()<.49
    const stride=welded?2:3
    for(let i=0;i<count;i+=stride){
      const x=xAt(i)
      const left=xAt(min(i+1,count))
      const y=r(.05,.101)
      if(welded){
        // Flattened diamonds between the bars, welded to the central rail.
        const xs=[x,-.02],xc=(left+x)*.5
        strip(f,xs,[xc,y],-.482,.01,M.metal,rim)
        strip(f,[xc,y],[left,-.02],-.482,.01,M.metal,rim)
        strip(f,xs,[xc,-.04-y],-.482,.01,M.metal,c)
        strip(f,[xc,-.04-y],[left,-.02],-.482,.01,M.metal,c)
      }
      if(i%3===0){
        f.panel(x,-.018,-.495,.018,.023,M.metal,0x8d5940)
        f.panel(x-.002,-.055,-.48,.011,r(.012,.056),M.metal,0x79432a)
      }
    }
    if(street||r()<.43){
      const x=xAt(floor(r(2,count-2)))
      hook(f,x,top-.003,-.477)
      if(r()<.65)hook(f,x+.094,top-.003,-.477)
    }
    if(street&&r()<.67||!street&&r()<.14)pots(f,r,width,height)
  })
}

export function fittings(f,width,h,finish,old,guard,level) {
  const r=windowRandom(f,98143)
  const street=level<2.45
  const gable=h===1.19
  const hardware=street||level<5&&!gable
  const hood=street?r()<.37:gable?r()<.084:false
  const k=old?4:3,spacing=width/k
  f.w.detail(1,()=>{
    if(hood)rainHood(f,r,width,h,guard,street)
    // The putty line picks up the sky along the bottom of an old sash.
    f.panel(0,-h*.5+.026,-.1579,width+.039,.006,
      old?M.wood:M.metal,tint(finish,1.61))
    if(gable||level>6)return
    for(let j=0;j<k;j++){
      const x=-width*.5+spacing*j
      const shade=tint(finish,r(1.15,1.56))
      f.panel(x+(old?.024:.015),0,-.1471,.006,h-.036,old?M.wood:M.metal,shade)
    }
  })
  if(!hardware)return
  f.w.detail(2,()=>{
    if(!guard&&r()<.73||street)hinges(f,r,width,h,old,finish)
    if(street)wornSill(f,r,width,h,finish,old)
  })
}

export function guardFinish(f) {
  return choose(windowRandom(f,17509),iron)
}
