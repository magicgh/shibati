import { coldNoodles } from './coldNoodles.js'
import { repairKit, repairWares, servingKit, bagBundle } from './marketOdds.js'
import { coolCart } from './coolCart.js'
import { PI } from './math.js'
import { frame, tieBack } from './marketFrame.js'
import { umbrellaPost, tools } from './marketKit.js'
import { parasol } from './marketCanopy.js'

const vendors=[
  // Landing, center, facing, trade, stall width, paint, canopy.
  [0, 2.95, 2.15, PI/2, 'fruit',1.58,0x47635c,0x913a27],
  [1, 2.055, 10.06, PI/2, 'bread',1.48,0x815638,0],
  [2, 4.73, 16.71, PI, 'phone',1.21,0x385454,0x3b656b],
  [5,-5.55, 48.65, 0, 'greens',1.75,0x714835,0x976039],
  [9, 4.88, 83.37, PI/2,'fruit',1.92,0x6a513d,0x47665f],
  [12,7.58,107.27, PI,'snacks',1.37,0x945035,0x9e362b],
  [16,-4.42,145.76,0,'greens',1.76,0x766247,0],
  [18,2.65,165.48,PI/2,'snacks',1.6,0x6a3426,0xaf7248],
]

// Woodwork and iron fittings remain after the last customers have gone.
export function market(w) {
  w.stalls=[]
  const a=w.landings[0]
  const cart=w.root.child(a.x1+1.328,a.y+.002,a.z2-1.309,-PI/2-.072)
  w.seeded(25311,()=>coolCart(cart))
  cart.barrier(0,.71,.82,.69)
  cart.lamp(0,1.72,-.11,.89,.28,1.85)
  w.coolCart={pos:cart.at(0,0,0),angle:cart.a,groundY:a.y}
  w.mapPins??=[]
  w.mapPins.push({x:cart.x,z:cart.z,name:'cool',kind:1,side:1})
  const junction=w.landings[8]
  const noodle=w.root.child(junction.x2+2.21,junction.y+.001,junction.z2-.958,.119)
  w.seeded(43271,()=>coldNoodles(noodle))
  w.coldNoodles={pos:noodle.at(0,0,0),angle:noodle.a}
  w.mapPins.push({x:noodle.x,z:noodle.z,name:'coldNoodles',kind:1,side:-1})
  w.seeded(10452,()=>{
    for(const [landing,x,z,angle,trade,width,paint,canopy] of vendors) {
      const f=w.root.child(x,w.landings[landing].y+.008,z,angle)
      const height=trade==='greens'?.405:trade==='phone'?.68:.785
      const depth=trade==='bread'?.696:.76
      f.barrier(0,0,width+.04,depth+.036)
      const top=f.at(0,height,0)
      const stand={kind:'stall',trade,landing,pos:top,angle,width,depth,height,paint,canopy}
      w.timeProps.push(stand)
      w.stalls.push(stand)
      if(trade==='phone')tieBack(f,stand)
      frame(f,stand)
      if(canopy)umbrellaPost(f,stand)
      tools(f,stand)
      if(trade==='phone')repairWares(f,stand)
      if(trade==='greens'||trade==='fruit')w.detail(2,()=>bagBundle(f,stand))
      if(trade!=='phone')f.lamp(0,1.43,0,.9,.33,1.72)
    }
  })
}

// The umbrella has individually faded gores, scalloped edges and metal stretchers.
// This layer is rebuilt only when the shop schedule or weather changes.
export function sunshade(f,stand,open) {
  parasol(f,stand,open)
  if(open&&stand.trade==='phone')repairKit(f)
  if(open&&stand.trade==='snacks')servingKit(f,stand)
}
