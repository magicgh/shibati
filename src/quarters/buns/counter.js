import { M, PI, sin, cos, tint, rng } from '../../math.js'
import { paint } from './cards.js'

export const hearth=[-.596,.795,-.378],board=[.2,.825,-.341],glass=[.964,.823,-.328]
const iron=0x595447,soot=0x2d2b24,ash=0x8c8169,steel=0xa8a99e,light=0xc7c9b8,rust=0x81462a,wood=0x785033

function drum(f,r){
  const h=f.child(-1.166,0,-.481)
  h.barrier(0,0,.339,.339)
  const green=0x3c5d55
  h.w.detail(1,()=>{
    h.bar([0,0,0],[0,.069,0],.14,M.metal,0x4c4333,14,.145)
    h.bar([0,.069,0],[0,.114,0],.145,M.metal,green,14,.166)
    h.bar([0,.114,0],[0,.467,0],.166,M.metal,green,14,.166)
    h.bar([0,.467,0],[0,.51,0],.166,M.metal,green,14,.148)
    h.bar([0,.51,0],[0,.558,0],.148,M.metal,green,14,.079,1)
    h.bar([0,.538,0],[0,.611,0],.024,M.metal,0x997143,6,.021,1)
    h.bar([0,.609,0],[0,.626,0],.043,M.metal,0x764936,7,.047,true)
    for(const i of [-1,1]){
      h.bar([i*.092,.534,0],[i*.092,.68,0],.013,M.metal,green,5)
    }
    const p=a=>[.103*sin(a),.668,.103*cos(a)]
    for(let j=0;j<12;j++)h.bar(p(j*PI/6),p((j+1)*PI/6),.017,M.metal,green,5)
    h.wire([.008,.588,.009],[.258,.378,.148],-.079,.013,soot,5)
  })
  h.w.detail(3,()=>{
    for(let i=0;i<37;i++){
      const a=r(.67,5.39),b=a+r(.014,.104),y=r(.122,.46),w=r(.002,.012)
      const p=(a,h)=>{
        const radius=.166*cos(PI/14)/cos(a%(PI/7)-PI/14)+.0013
        return [radius*sin(a),h,radius*cos(a)]
      }
      h.face(p(a,y),p(b,y-.002),p(b+.026,y+w),p(a-.013,y+w*.61),M.peel,tint(i%3?0x705034:ash,r(.53,1.27)))
    }
  })
}

function cooker(f,r){
  const [x,h,z]=hearth
  const g=f.child(x,0,z)
  g.barrier(0,-.014,.746,.735)
  g.box(0,.461,0,.714,.581,.661,M.metal,0x737264,[.52,.61,.96,.89])
  g.box(0,.7725,0,.742,.045,.691,M.metal,steel,.96,2)
  g.floor(0,h,0,.742,.691,M.metal,steel,.96,[.665,.504,.168,.17])
  for(const s of [-1,1])for(const t of [-1,1]){
    g.box(.322*s,.088,.289*t,.037,.179,.039,M.metal,iron,.77,2)
  }
  g.bar([0,h,0],[0,h+.028,0],.319,M.metal,iron,20,.313,1)
  g.bar([0,h+.028,0],[0,h+.049,0],.314,M.metal,0x858576,20,.307,1)
  g.panel(0,.471,-.333,.666,.529,M.metal,0x9f9d8a,[.74,.66,.97,.89])
  paint(g,'burn','小心烫手',-.086,.523,-.335,.318,.253)
  g.w.detail(1,()=>{
    g.bar([.224,.316,-.353],[.224,1.208,-.353],.026,M.metal,0x746b55,9,.027,1)
    g.bar([.224,1.207,-.353],[.224,1.209,-.353],.022,M.plain,soot,9,.022,1)
    for(const y of [.416,.736])g.box(.224,y,-.352,.106,.023,.059,M.metal,iron)
    for(const s of [-1,1]){
      g.box(s*.345,.471,-.333,.012,.575,.011,M.metal,steel,.9,1)
      const side=g.child(s*.359,0,0,-s*PI/2)
      for(let i=-1;i<2;i++)for(let j=0;j<4;j++){
        side.panel(i*.202,.678-.033*j,0,.142,.019,M.plain,soot)
        side.box(i*.202,.689-.033*j,-.002,.151,.01,.009,M.metal,ash,.81,5)
      }
    }
    for(const y of [.206,.738])g.panel(0,y,-.337,.649,.01,M.metal,iron)
  })
  g.w.detail(3,()=>{
    for(let i=0;i<35;i++){
      const x=r(-.321,.313),y=r(.208,.26)
      const a=r(.004,.024),b=r(.006,.046)
      g.face([x,y,-.336],[x+a,y,-.336],[x+a*.89,y+b*.56,-.336],[x+a*.13,y+b,-.336],
        M.peel,tint(i%4?rust:iron,r(.57,.96)),[.8,.83,1,.94])
    }
    for(const x of [-.328,.329])for(const y of [.237,.702]){
      g.bar([x,y,-.331],[x,y,-.34],.008,M.metal,iron,6,.007,1)
    }
    for(const s of [-1,1]){
      for(let i=0;i<17;i++){
        const u=s*r(.261,.359),p=r(-.327,.32)
        g.floor(u,.796,p,r(.002,.015),r(.008,.026),M.metal,tint(iron,r(.71,1.25)))
      }
    }
  })
}

function cabinet(f,r){
  const [x,h,z]=glass
  const g=f.child(x,h,z),a=.341,d=.262
  // No opaque glass over the food. A double edge, putty and a few
  // isolated narrow highlights describe the sliding panes.
  for(const s of [-1,1])for(const t of [-1,1]){
    g.box(s*a,.279,t*d,.023,.558,.025,M.plain,steel,1,4)
    g.panel(s*a-.006,.279,t*d-.014,.006,.553,M.metal,light)
  }
  g.box(0,.56,0,.726,.037,.577,M.metal,0x8e948c,.9,2)
  g.floor(0,.5785,0,.726,.577,M.metal,0xa8aea6,.98,[.66,.527,.171,.134])
  g.box(0,.015,0,.701,.03,.541,M.plain,steel,.93,4)
  g.box(0,.26,0,.692,.022,.523,M.plain,0x9ca598,.9)
  g.box(0,.28,-.266,.014,.53,.019,M.metal,steel)
  g.w.detail(2,()=>{
    for(const y of [.049,.284]){
      g.box(0,y-.0095,0,.585,.019,.437,M.plain,0xb9b39d,1,6)
      g.floor(0,y,0,.585,.437,M.metal,0xc6c4af,1,[.664,.53,.164,.128])
      for(const t of [-1,1]){
        g.box(0,y+.007,.215*t,.587,.016,.009,M.plain,steel)
        g.box(.289*t,y+.007,0,.009,.016,.426,M.plain,steel)
      }
    }
    g.panel(0,.536,-.28,.689,.009,M.metal,light)
    g.panel(0,.247,-.276,.676,.007,M.glass,0x758881)
    g.panel(-.011,.287,-.279,.004,.516,M.glass,0x8a9e99)
    for(const i of [-1,1]){
      for(const j of [0,1]){
        const x=i*.181+.019*j,y=.093+r(0,.11),z=-.264+j*.0009
        g.face([x,y,z],[x+.009,y+.017,z],[x+.088,.497,z],[x+.082,.486,z],M.glass,0x8c9c92,.71)
      }
      for(const y of [.094,.485])g.panel(i*.34,y,-.278,.009,.012,M.metal,iron)
      g.panel(i*.034,.407,-.273,.014,.09,M.glass,0x8f9b8a)
      g.box(i*.019,.407,-.271,.031,.014,.006,M.plain,0x929886)
    }
  })
}

function table(f,r){
  const cx=.573
  f.barrier(cx,-.3235,1.542,.647)
  f.box(cx,.785,-.325,1.54,.076,.636,M.wood,0x936445,.88)
  f.box(cx,.68,-.607,1.505,.135,.044,M.wood,0x64432b,.87,5)
  f.box(cx,.229,-.349,1.491,.077,.449,M.wood,0x513627,.82,1)
  for(const x of [-.142,1.282])for(const z of [-.577,-.092])
    f.box(x,.379,z,.072,.758,.072,M.wood,0x4c3527,.86,2)
  f.box(.994,.462,-.335,.685,.569,.508,M.plank,0x515647,.84)
  f.panel(.992,.464,-.591,.632,.517,M.plank,0x5b5c48,.88)
  f.w.detail(1,()=>{
    f.panel(cx,.795,-.645,1.528,.036,M.metal,ash)
    f.panel(cx,.811,-.647,1.529,.006,M.metal,light)
    f.box(1.207,.511,-.604,.023,.096,.023,M.metal,iron)
    for(const x of [-.146,1.28])for(const y of [.639,.72])
      f.bar([x,y,-.628],[x,y,-.635],.009,M.metal,ash,6,.009,1)
    for(let j=0;j<4;j++)f.floor(.205,board[1],-.576+.134*j,.773,.132,M.wood,tint(wood,r(.84,1.15)))
  })
  f.w.detail(3,()=>{
    for(let i=0;i<71;i++){
      const x=r(-.15,.518),z=r(-.629,-.074),y=.826
      const dx=r(.004,.052),dz=r(-.013,.017)
      const col=i%5?0xb98e63:0x5d4031
      f.face([x,y,z],[x+dx,y,z+dz],[x+dx*.93,y,z+.002+dz],[x-.002,y,z+.003],M.wood,tint(col,r(.82,1.18)))
    }
    for(let i=0;i<29;i++)f.panel(r(-.13,1.263),r(.623,.728),-.631,r(.005,.063),r(.001,.003),M.wood,tint(wood,r(.75,1.55)))
  })
}

function flour(g,r,marked){
  // Folded kraft sacks. Each horizontal section shrinks towards the seam.
  const rings=[]
  const n=12
  for(const [j,[y,w,d]] of [[0,.127,.118],[.043,.149,.135],[.183,.138,.119],[.244,.141,.042],[.277,.152,.018]].entries()){
    let ring=[]
    for(let k=0;k<n;k++){
      const a=2*PI*(k+.5)/n
      const x=Math.sign(sin(a))*Math.abs(sin(a))**.53*w
      const z=-Math.sign(cos(a))*Math.abs(cos(a))**.49*d
      ring.push([x+r(-.003,.003),y+(j>0?r(-.007,.006):0),z+r(-.003,.003)])
    }
    rings.push(ring)
    if(!j)continue
    const prev=rings[j-1]
    for(let i=0;i<n;i++){
      const m=(i+1)%n
      g.face(prev[i],prev[m],ring[m],ring[i],M.cloth,tint(0xb9ae8c,r(.86,1.1)),j===1?[.53,.46,.88,.91]:.83)
    }
  }
  g.box(0,.28,0,.306,.021,.043,M.cloth,0xa3946f,.88)
  for(let i=0;i<13;i++)g.panel(-.129+i*.021,.282,-.023,.012,.002,M.cloth,0x785636)
  if(marked){
    g.box(0,.123,-.119,.138,.069,.025,M.cloth,0xb7a77c)
    paint(g,'flour','面粉',0,.123,-.133,.137,.068)
  }
  g.bar([-.084,.128,-.098],[-.064,.269,-.018],.0028,M.cloth,0x7b694f,3)
}

function stock(f,r){
  for(const x of [.086,.449]){
    flour(f.child(x,.2675,-.357,x<.4?-.124:.073),r,x>.4)
  }
  for(const s of [-1,1]){
    const x=s<0?-.142:1.282
    f.box(x,.224,-.33,.059,.07,.537,M.wood,0x604333,.74,1)
  }
  // The cutting table and the steamer have separate legs.
  f.bar([-.142,.136,-.09],[.519,.757,-.089],.031,M.wood,0x5c422b,4)
  f.bar([1.28,.157,-.09],[.741,.757,-.095],.031,M.wood,0x5c422b,4)
  // Rust follows the wet lower edge of the steel posts.
  for(const x of [-.142,1.282]){
    for(const z of [-.577,-.092]){
      f.box(x,.022,z,.076,.045,.076,M.metal,0x584432,.7,4)
    }
  }
  for(const s of [-1,1]){
    const x=hearth[0]+.322*s
    for(const z of [-.289,.289]){
      f.box(x,.016,hearth[2]+z,.044,.034,.046,M.metal,0x694731,.7,4)
    }
  }
}

export function counter(f,seed){
  const r=rng(seed^0x3b3a12d)
  cooker(f,r)
  drum(f,r)
  table(f,r)
  cabinet(f,r)
  f.w.detail(2,()=>stock(f,r))
}
