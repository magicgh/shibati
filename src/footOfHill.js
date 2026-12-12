import { M, PI, rng, mix, sin, cos, tint, min, max } from './math.js'
import { register, building } from './lots.js'
import { streetEnamel } from './streetEnamel.js'
import { railing } from './props.js'
import { vine } from './plants.js'
import brick from './blocks/brick.js'
import terrace from './blocks/terrace.js'
import timber from './blocks/timber.js'
import * as houci from './quarters/houci.js'
import * as greengrocer from './quarters/greengrocer.js'
import * as skewers from './quarters/skewers.js'
import * as buns from './quarters/buns.js'
import * as wash from './quarters/wash.js'
import * as cinema from './quarters/cinema.js'
import * as charred from './quarters/charred.js'
import tricycle from './quarters/tricycle.js'

const shops={houci,greengrocer,skewers,buns,wash,cinema,charred}
export function quarter(f,key,seed){
  const mod=shops[key]
  const [w,d]=mod.size
  register(f,w,d,key==='buns'?1:2,-1,key)
  f.barrier(0,d*.5,w,d)
  f.w.seeded(seed,()=>mod.default(f,w,d,seed))
  if(mod.service)f.w.timeProps.push({kind:'quarter',pos:f.at(0,0,0),angle:f.a,width:w,depth:d,key,seed})
}
export function counter(a,shelf,climate,signs,steam){
  const g=shelf.root.child(...a.pos,a.angle)
  shops[a.key].service(g,a.width,a.depth,a.seed,climate,signs,steam)
}

// These two trees root in the retaining walls at the mouth of the stairs.
// The shallow stone curb surrounds real earth. Its long return supports the
// back of the turn even when the landing is seen from the cross street.
export function footing(f,sign){
  const width=2.64,d=3.63,z=d/2,x=sign*(width/2-.01)
  f.box(x,-2.52,z,width,5.3,d,M.block,0x756c57,[.56,.49,.85,.95])
  f.floor(x,.134,z,width-.22,d-.31,M.render,0x584a34,.76)
  for(const s of [-1,1]){
    const q=f.child(x+s*(width-.22)*.5,0,z,s*PI*.5)
    q.box(0,.219,0,d,.246,.22,M.block,0x6c6f61,.84)
    for(let j=0;j<4;j++)q.box((j-1.5)*d/4,.374+.004*sin(j),0,d/4-.008,.097,.286,M.stone,0x867e68,.9)
    f.box(x,.25,z+s*(d-.238)*.5,width-.36,.263,.246,M.block,0x777463,.87)
    f.box(x,.391,z+s*(d-.238)*.5,width-.397,.094,.282,M.stone,0x968e79)
  }
  const r=rng(9284+sign)
  f.w.detail(1,()=>{
    for(let i=0;i<74;i++){
      const u=r(-.99,.99),v=r(-1.44,1.43)
      if(u*u+v*v<.48)continue
      const g=f.child(x+u,.142,z+v,r(0,PI))
      g.floor(0,0,0,r(.025,.082),r(.062,.161),M.leaf,i%4?0x775c27:0xb18235,.86,[0,0,1,1])
    }
  })
  return f.child(x,.139,z)
}

// A service passage falls away behind the two projecting eaves, rather
// than presenting a blank end wall to the stairs. A low parapet and its
// rail mark the drop in front of the tiled roofs further down the slope.
function drainage(f,l,r){
  const w=r-l,g=f.child((l+r)/2,0,0),c=0x766f60
  g.box(0,-3.03,.111,w,6.67,.282,M.block,c)
  g.box(0,.334,.108,w+.009,.089,.33,M.concrete,0x928571)
  railing(g,0,.371,.088,w-.023,.814)
  for(const s of [-1,1]){
    const x=s*(w/2-.075)
    g.face([x,-6.86,0],[x,-6.86,9],[x,-2.28,9],[x,.01,0],M.block,c,.74)
    g.bar([x,.09,.33],[x,-2.31,9],.054,M.concrete,0x6d705a,6)
  }
  for(let j=0;j<17;j++){
    const y=-.65-.159*j,z=.46+j*.48
    g.box(0,y-.08,z,w,.16,.49,M.stone,0x746d61,.78,4)
  }
  for(const x of [-.06,.16])vine(g,x,.356,.09,.57,8)
}

function serviceLines(f){
  const r=rng(53221)
  const ties=[[-23,5.5,-2.16],[-14.9,5.87,-2.22],[-6.69,6.78,-2.07],[7.01,5.96,-2.06],[17.82,5.53,-2.18],[23.7,6.26,-1.96]]
  for(let i=0;i<ties.length;i++){
    const [x,y,z]=ties[i]
    const p=f.child(x,0,z)
    p.barrier(0,0,.269,.269)
    p.bar([0,-.081,0],[0,y+.327,0],.132,M.concrete,0x918d7b,9,.072,1)
    p.bar([0,-.005,0],[0,.258,0],.183,M.block,0x726c61,8,.15,1)
    for(const u of [0,-1.02]){
      p.box(0,y+u,0,.088,.085,1.24,M.metal,0x61584b,.96,4)
      p.box(0,y+u-.056,0,.21,.146,.198,M.metal,0x5c5247,.85)
      for(const s of [-1,1])p.bar([0,y+u-.43,0],[0,y+u,s*.52],.019,M.metal,0x776654,4)
      for(const t of [-.49,0,.49]){
        p.bar([0,y+u,t],[0,y+u+.162,t],.031,M.metal,0x453e35,6)
        for(let j=0;j<2;j++)p.bar([0,y+u+.09+j*.055,t],[0,y+u+.114+j*.055,t],.056,M.glass,0x9d9e8f,7,.041,1)
        if(i>0){
          const [a,b,c]=ties[i-1]
          f.wire([a,b+u+.129,c+t],[x,y+u+.129,z+t],r(.24,.62),u?.011:.008,0x322c26,11)
        }
      }
    }
  }
}

// Houci runs across the foot of the stairs. The street level and scale are
// reconstructed from the corner views, not surveyed building boundaries.
export function lowerMarket(w){
  const base=w.landings.at(-1)
  const f=w.root.child(0,base.y,base.z2)
  const a=3.63,b=9.21,left=-24,right=24
  w.mapPins.push({x:-9.81,z:base.z2+(a+b)/2,name:'厚慈街',kind:1,side:-1})
  // The wall below the houses ties into the sloping ground at the river.
  f.box(0,-7.31,7.8,58,14.23,15.73,M.block,0x686252,.78)
  for(const sign of [-1,1]){
    const edge=sign===1?base.x2:base.x1
    const lo=edge+sign*2.62,hi=sign*24
    const g=f.child((lo+hi)*.5,0,a-.142,PI)
    const width=Math.abs(hi-lo)
    g.box(0,.204,.062,width,1.45,.152,M.block,0x78715f,.79,4)
    g.box(0,.958,.048,width+.012,.102,.207,M.concrete,0x8d826c)
    // Upper-floor windows face this street above a service wall.
    g.box(0,1.744,.14,width,1.593,.19,M.brick,0x88664f,.89,4)
    g.box(0,2.579,.087,width,.105,.31,M.concrete,0x737462)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*width/6
      g.box(x,1.527,-.017,.122,2.024,.15,M.brick,0x86654d)
      if((j+sign)%3)g.panel(x+.523,2.191,-.018,.577,.215,M.mesh,0x50483b)
    }
  }
  for(const side of [-1,1]){
    const g=f.child(side*24.028,0,(a+b)*.5,side*PI*.5)
    building(g,side===1?terrace:timber,b-a+.037,4.21,340252+side)
  }
  // Frontage dimensions are kept at their original model scale.
  const street=f.child(0,0,b+.034)
  const row=[
    ['charred',98,-24],['wash',30,-17.54],['cinema',11,-11.68],['buns',169,-6.86],
    ['houci',2009,-.41],['skewers',168,5.46],['greengrocer',179,10.13]
  ]
  let end=left
  for(const [key,seed,x] of row){
    if(x-end>1)drainage(street,end,x+.454)
    else if(x>end)street.box((x+end)/2,1.14,.41,x-end+.18,3.04,.692,M.brick,0x815f4a,.77)
    const width=shops[key].size[0]
    quarter(street.child(x+width/2,0,0),key,seed)
    if(key==='cinema'||key==='buns'){
      const edge=key==='cinema'?x-.068:x+width
      street.box(edge,.062,.089,key==='cinema'?.604:.292,.123,.18,M.stone,0x8d846e,.94)
    }
    if(key==='greengrocer'){
      // The uneven raised sill continues across the narrow gap between
      // the low basket and the hanging scale.
      street.box(x+2.882,.058,.079,.923,.116,.159,M.stone,0x797360,.84)
      street.box(x+2.882,.112,.089,.911,.027,.172,M.stone,0x958c78,.89)
    }
    end=x+width
  }
  building(street.child((end+right)/2,0,0),brick,right-end,5.58,7314)
  serviceLines(f.child(0,0,(a+b)/2))
  streetEnamel(f.child(-4.011,.005,a+.48,.127),'厚慈街')
  tricycle(f.child(11.26,.004,a+.83,-1.49),27)
}
