import { M, max, rng, tint } from '../math.js'
import { isOpen, tradeCircuit } from '../circuits.js'

const scramble=n=>{
  n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b)
  return (n^n>>>16)>>>0
}
const mixc=(a,b,t)=>[16,8,0].reduce((c,k)=>c|Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k,0)

// The glazed shopfronts after hours. frontage.js registers the door and the
// display cases: [centre, width, number of lights] in the storefront frame.
export function shopfront(f,shop,cx,dw,bays){
  const seed=scramble(Math.imul(Math.round(f.x*97),73856093)^Math.imul(Math.round(f.z*89),19349663)^
    Math.imul(Math.round(f.a*100)+7,83492791))
  ;(f.w.timeProps??=[]).push({kind:'shopfront',trade:tradeCircuit[shop],shop,pos:f.at(0,0,0),angle:f.a,door:[cx,dw],bays,seed})
}

// Night lights hang on the street's night supply, not on the trade's tube.
const night=(w,draw)=>{
  const old=w.window
  w.window=2
  try{draw()}finally{w.window=old}
}

// The stock stays in the case overnight. Most shops draw a cotton curtain
// or let down a light roller shutter behind it. A grocer leaves the drinks
// fridge running, and some keep the red bulb of a small shrine burning.
function manner(a,q){
  const shrine=q(),cover=q()
  if(a.shop===6||a.shop===7)return 'fridge'
  if([1,2,12,13,15].includes(a.shop)&&shrine<.6)return 'altar'
  return cover<.55?'curtain':'shutter'
}

const cottons=[0xcdbf9c,0x93a7b3,0xa0604e,0x98a88a,0xc8b48e]
const steel=[0x9a9c94,0x8c958f,0x7f8f96,0xa39a88]

export function nightFront(layer,a,c){
  const f=layer.root.child(...a.pos,a.angle),q=rng(a.seed),r=rng(a.seed^0x2c1b3c6d)
  const kind=manner(a,q),[cx]=a.door
  const cloth=cottons[Math.floor(q(0,cottons.length))],metal=steel[Math.floor(q(0,steel.length))]
  // The fridge and the shrine are there all day and only show after dark:
  // the fridge in the case nearest the door, the shrine on its sill.
  const near=a.bays.reduce((b,k)=>Math.abs(k[0]-cx)<Math.abs(b[0]-cx)?k:b)
  const side=Math.sign(cx-near[0])||1,end=near[0]+side*(near[1]-.038)/2
  if(kind==='fridge')fridge(f.child(end-side*.25,0,0),r)
  if(kind==='altar')altar(f.child(end-side*.1,.84,-.222))
  if(isOpen(a.trade,c.hour)||kind!=='curtain'&&kind!=='shutter')return
  // The family behind the shop sits up until a bedtime of its own, and the
  // lamp in the back room shows through the curtain until then.
  const late=c.hour<5,t=late?c.hour+24:c.hour
  const glow=t<q(21.4,25)&&(late||t>=q(5.4,6.8))
  for(const [x,W] of a.bays){
    const g=f.child(x,0,0),half=(W-.038)/2
    if(kind==='shutter')shutter(g,-half,half,.845,1.972,-.05,metal)
    else curtain(g,-half,half,.845,1.972,-.05,cloth,glow,r)
  }
}

// Gathered cotton on a wire under the lintel. Alternate folds lean in and out.
function curtain(f,left,right,bottom,top,z,col,glow,r){
  const n=max(3,Math.round((right-left)/.085))
  const hems=Array.from({length:n+1},()=>bottom+r(0,.016))
  const point=(i,y)=>[left+(right-left)*i/n,y,z-(i%2?.011:0)]
  const base=glow?tint(mixc(col,0xd9a766,.6),.52):col
  const draw=()=>{
    for(let i=0;i<n;i++){
      const lit=i%2?.93:.77,c=tint(base,(glow?lit+.1:1)*r(.92,1.05))
      f.face(point(i,hems[i]),point(i+1,hems[i+1]),point(i+1,top),point(i,top),glow?M.night:M.cloth,c,
        [lit,lit,lit*1.05,lit*1.05])
    }
  }
  if(glow)night(f.w,draw)
  else draw()
}

// A light interior roller shutter, run down in its side channels.
function shutter(f,left,right,bottom,top,z,col){
  const w=right-left,x=(left+right)/2,h=top-bottom
  f.panel(x,bottom+h/2,z,w,h,M.shutter,col,[.6,.64,.9,.94])
  f.box(x,bottom+.02,z-.011,w,.04,.022,M.metal,tint(col,.72),.9,1)
  f.box(x,bottom+.048,z-.026,.09,.024,.012,M.metal,0x3d3a35,.9,1)
  for(const s of [-1,1])f.box(x+s*(w/2-.011),bottom+h/2,z-.006,.022,h,.014,M.metal,tint(col,.8),.9,7)
}

// An upright drinks cooler at the back of the case: a lit glass door with
// three wire shelves of bottles in silhouette.
function fridge(f,r){
  const w=.4,y0=.86,y1=1.8,z=-.05
  f.box(0,(y0+y1)/2,z+.001,w+.06,y1-y0+.05,.004,M.plain,0xd6d4c8,.86,1)
  night(f.w,()=>{
    f.panel(0,(y0+y1)/2,z-.002,w,y1-y0-.1,M.night,0x6a8c94)
    f.panel(0,y1-.025,z-.002,w,.05,M.night,0xb23a2a)
  })
  const drinks=[0x4a2116,0xb0702c,0x3d6a3a,0x6e2a2a,0xc9b37a]
  for(let j=0;j<3;j++){
    const y=y0+.07+j*.26
    f.panel(0,y,z-.003,w-.01,.008,M.metal,0x56605f)
    for(let i=0;i<6;i++){
      const h=r(.12,.17),x=-w/2+.04+i*(w-.08)/5
      f.panel(x,y+.004+h/2,z-.004,.042,h,M.plain,tint(drinks[(i+j*2)%5],r(.6,.8)),.7)
    }
  }
}

// A shrine to the god of wealth on the sill by the door, red lacquer under a
// little roof, with a pair of electric candles that glow all night.
function altar(f){
  f.w.intact(()=>{
    f.box(0,.008,0,.116,.016,.068,M.wood,0x5a1a10,.9,1)
    f.box(0,.083,.027,.102,.136,.008,M.wood,0x7a2014,.9,1)
    for(const s of [-1,1])f.box(s*.047,.083,-.003,.008,.136,.052,M.wood,0x7a2014,.9,1)
    f.box(0,.158,-.003,.136,.015,.076,M.wood,0x4a160e,.9)
    f.panel(0,.092,.0215,.04,.08,M.plain,0xc39a42,.9)
    night(f.w,()=>{
      f.panel(0,.083,.0225,.086,.133,M.night,0x8a2616)
      for(const s of [-1,1]){
        f.box(s*.029,.037,-.015,.01,.034,.01,M.night,0xa82a18,1,1)
        f.box(s*.029,.061,-.015,.008,.014,.008,M.night,0xff8448,1,1)
      }
    })
  })
}
