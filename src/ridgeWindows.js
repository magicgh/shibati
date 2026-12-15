import { M, tint, floor, min, sin, PI } from './math.js'
import { rooms } from './skyline/illumination.js'

// The room behind a lit sash. Its own hash leaves the shared stream intact.
const room=(x,z,k)=>rooms[floor(rooms.length*Math.abs(Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453%1))]

// Houses behind an alley are often seen end-on, through a gap one or two
// doors wide. Protecting these views makes as much difference as the skyline.
// Only the rows facing the walk need all their crossbars and projecting cages.
export function ridgeBay(g,x,w,h,steps,r,style,level){
  const {trim,colour,plaster,slab}=style
  const strip=r()<.19,w1=strip?w*.83:w*r(.462,.64)
  const f=g.child(x,0,-.021)
  const pitch=h/steps
  const bars=r()<.33
  const old=r()<.7
  const sill=r(.06,.11),posts=Math.max(2,Math.round(w1/.754))
  if(level<1){
    f.panel(0,h*.5,0,w-.094,h-.166,M.skyline,tint(colour,r(.92,1.04)),[.64,.69,.9,.97],
      [.2*floor(r(0,5)),0,.2,.2*steps])
    return
  }
  const panel=r()<.2?'slat':r()<.5?'closet':'open'
  const casing=r()<.33?0x866540:trim
  const stain=tint(colour,.715)
  const sx=r(-.14,.14),side=r()<.5?-1:1
  const recess=level===2?.074:.044
  for(let k=0;k<steps;k++){
    const y0=pitch*k
    const top=y0+pitch*.852
    const span=min(1.773,pitch-1.13)
    const bottom=top-span,mid=top-span*.5
    const warm=r()<.238
    const glass=warm?tint(room(f.x,f.z,k),.86):old?tint(0x637374,r(.58,1.06)):tint(0x7b9193,r(.63,1.08))
    const q=f.child(sx,bottom,-recess)
    if(level===2&&r()<.74){
      const v=r(.21,.88),length=r(.21,.94)
      q.face([-v*.31,-length,recess-.002],[v*.43,-length+.06,recess-.002],
        [w1*.4,.17,recess-.002],[-w1*.3,.11,recess-.002],plaster,stain,[1,1.1,.73,.67])
    }
    q.panel(0,span*.5,.002,w1+.09,span+.12,M.plain,0x211e1b,[.57,.79,.9,.62])
    q.panel(0,span*.494,-.005,w1,span,warm?M.night:M.glass,glass,[.87,.93,.68,.49])
    if(level===1){
      q.panel(0,span*.5,-.04,.076,span,M.wood,casing)
      q.panel(0,span*.77,-.051,w1,.071,M.wood,casing)
      q.panel(0,-.021,-.026,w1+.193,.096,M.concrete,tint(colour,1.19))
      continue
    }
    const lip=slab?.264:.174
    q.box(0,-.038,-.043,w1+.197,.092,lip,M.concrete,tint(colour,1.09),.88,5)
    for(let i=0;i<=posts;i++){
      const z=i===posts||!i?-.016:-.035
      q.panel((i/posts-.5)*w1,span*.5,z,.06,span+.09,M.wood,casing)
    }
    for(const j of [0,.738,1]){
      q.panel(0,span*j,-.049,w1+.054,.059,M.wood,casing)
    }
    if(!old&&r()<.57){
      const dz=r(-.3,-.1)
      const l=w1/posts
      const a=q.child(-.5*w1+.016,0,-.048,-.68)
      a.box(l/2,.37*span,0,l,.738*span,.054,M.glass,glass,.84,5)
      a.panel(l,.37*span,dz*.33,.049,.738*span,M.wood,casing)
    }
    if(bars||r()<.12){
      const z=-r(.127,.304)
      for(let i=0;i<7;i++)q.panel(w1*(i/6-.5),.365,z,.032,.746,M.metal,0x524839)
      for(const y of [.02,.733])q.box(0,y,z,w1+.11,.051,.056,M.metal,0x504f40)
      for(const x of [-.5*w1,.5*w1])q.bar([x,.733,z],[x,.733,.068],.029,M.metal,0x5f5a47,4)
    }
    if(r()<.178){
      const e=q.child(w1*.34,-.296,-.172)
      e.box(0,0,0,.784,.51,.34,M.metal,0xb6ac96,.91,4)
      e.panel(-.07,0,-.179,.49,.42,M.grate,0x4d4e45)
      e.bar([-.32,-.289,-.25],[-.32,-.04,.21],.028,M.metal,0x644e38,4)
      e.bar([.32,-.289,-.25],[.32,-.04,.21],.028,M.metal,0x644e38,4)
    }else if(panel==='slat'||r()<.183){
      const awning=r()<.6?0x556d65:0x817361
      q.face([-w1*.642,span-.075,-.44],[w1*.642,span-.075,-.44],
        [w1*.623,span+.21,.115],[-w1*.623,span+.21,.115],M.metal,awning,.76)
      q.panel(0,span-.134,-.445,w1*1.283,.122,M.metal,tint(awning,.82))
    }else if(k&&r()<.227){
      const line=q.child(0,span-.19,-.464)
      line.bar([-w*.48,0,0],[w*.48,.036,0],.017,M.metal,0x55473f,3)
      for(const s of [-1,1])line.bar([s*w*.46,0,0],[s*w*.46,0,.59],.024,M.metal,0x5b503f,4)
      for(let n=0;n<3;n++){
        const t=-.673+n*.516
        const c=[0x736963,0x687d85,0xc0b1a4,0x887467,0x47474a][floor(r(0,5))]
        const len=r(.43,.91)
        line.face([t,-len,.013],[t+.46,-len-.067,.026],[t+.46,.021,0],[t,.02,0],M.laundry,c,
          [.92,.77,.84,1.09],[0,0,1,1])
      }
    }
  }
  if(level===2&&side===1){
    f.bar([w*.456,0,-.12],[w*.456,h,-.12],.063,M.metal,r()<.74?0x797866:0x8c8274,6)
  }
}
