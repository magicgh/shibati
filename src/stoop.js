import { M, rng, clamp, floor, tint, min, max, cos, PI, sin, abs } from './math.js'
import { row } from './east/clutter.js'

// Front doors along a flight sit higher than the low end of the steps.
// The front wall is set back from the street to leave a real stone landing.
export function doorstep(g,run,side,height,depth) {
  const length=run.z2-run.z1
  const seed=floor((g.x+458)*124793)^floor((g.z+13)*88562)
  const r=rng(seed)
  const s=-side
  const raised=g.child(0,height,0)
  const color=r()<.44?0x7a7768:0x877f6e
  const count=Math.ceil(length/r(.59,1.02))
  const stone=length/count
  for(let i=0;i<count;i++){
    const x=-length*.5+(i+.5)*stone
    const forward=r(-.021,.013)
    raised.box(x,-.107,depth*.5+forward,stone-.003,.214,depth+.048,M.concrete,
      tint(color,r(.8,1.13)),[.48,.55,.87,.97],4)
    raised.floor(x,.009,depth*.5,stone-.006,depth+.012,M.stone,tint(0x928e7a,r(.84,1.18)),.92)
    raised.box(x,-.018,forward-.018,stone-.006,.044,.061,M.stone,tint(color,1.21),.9,5)
  }
  // The first end descends to the landing above. A shallow low wall on
  // the exposed side is capped with irregular hand-cut stones.
  const open=min(1.29,length*.36)
  const rail=length-open
  const middle=s*open*.5
  const bottom=s*length*.5
  const m=r()<.6
  const edge=g.child(middle,height+.008,.082)
  const h=m?.192:.473
  edge.box(0,h*.5,0,rail-.018,h,.183,m?M.block:M.brick,m?0x6f6757:0x765846,.92,4)
  edge.box(0,h+.034,-.006,rail,.073,.225,M.concrete,0x9d917d,.9,4)
  const col=r()<.55?0x594a3d:0x495451
  if(m){
    const bars=Math.ceil(rail/.86)
    for(let j=0;j<=bars;j++){
      const x=(j/bars-.5)*(rail-.077)
      edge.bar([x,h,0],[x,.947,0],.024,M.metal,col,7)
      edge.bar([x,h+.06,0],[x,h+.131,0],.045,M.metal,0x6d5a43,7,.036,1)
    }
    for(const y of [.598,.955])edge.bar([-rail*.5,y,0],[rail*.5,y,0],.018+(y>.8?.01:0),M.metal,col,8)
    const n=Math.ceil(rail/.179)
    g.w.detail(1,()=>{
      for(let i=1;i<n;i++){
        const x=(i/n-.5)*rail
        const off=r(-.012,.012)
        edge.bar([x,h+.06,0],[x+off,.94,0],.0075,M.metal,col,4)
      }
    })
  }
  // A sloping return ties the outer end into the masonry, with rain scuppers.
  const last=g.child(bottom-s*.083,height+.008,depth*.52,PI*.5)
  last.box(0,.159,0,depth,.322,.149,M.block,0x736c58,.95,4)
  last.box(0,.343,0,depth+.062,.058,.193,M.concrete,0x8c806a,.86,1)
  const joins=clamp(Math.ceil((height+.009)/.195),1,3)
  // Steps return toward the upper landing. The nose and sandstone riser
  // run along the short side of the strip, across a resident's approach.
  for(let i=0;i<joins;i++){
    const rise=(height+.009)*(i+1)/joins
    const run=.271*(joins-i-1)
    const x=s*(-length*.5+.11-run)
    const h=i===joins-1?.166:rise+.046
    g.box(x,rise-h*.5,depth*.5,.273,h,depth-.029,M.block,0x655e52,.74)
    g.box(x-s*.018,rise-.029,depth*.5,.296,.061,depth-.007,M.stone,tint(0x8a836f,r(.93,1.1)),.94)
    if(run>0)g.barrier(x,depth*.5,.29,depth)
  }
  for(let i=0;i<2;i++){
    const x=middle+rail*(i?.36:-.36)
    const y=height-.21-.06*i
    g.bar([x,y,.061],[x,y-.016,-.104],.043,M.metal,0x725740,8,.047)
    g.bar([x,y-.016,-.106],[x,y-.016,-.109],.035,M.plain,0x211e19,8,.035,1)
  }
}

// The raised doorstep is the household's yard: fuel, water, seats and
// pots stand against the house wall beyond its doors, never between the
// access steps and a door, and never in front of a shop. The doors are the
// ones the house registered while it was built; under its windows only
// low things stand. Everything keeps in front of the plinth.
const under=holes=>(a,b)=>holes.some(([l,r,bt])=>bt>.25&&bt<2.2&&a<r&&b>l)
export function stoopLife(g,run,side,height,depth,doors,holes=[]){
  if(!doors.length||doors.some(d=>d.roller))return
  const L=(run.z2-run.z1)/2,s=-side,cs=cos(g.a),sn=sin(g.a)
  const spans=doors.map(d=>{
    const dx=d.p[0]-g.x,dz=d.p[2]-g.z
    return [dx*cs-dz*sn,d.width/2]
  }).filter(([x])=>abs(x)<L+.5)
  if(!spans.length)return
  const from=s>0?max(...spans.map(([x,h])=>x+h))+.3:-L+.14
  const to=s>0?L-.14:min(...spans.map(([x,h])=>x-h))-.3
  const room=depth-.54,back=depth-.075
  if(to-from<.45||room<.28)return
  const seed=floor((g.x+311)*7907)^floor((g.z+97)*104729)
  const wall=g.child(0,height+.009,back)
  g.w.seeded(seed,()=>{
    for(const [a,b,d] of row(wall,from,to,seed,room,under(holes)))g.barrier((a+b)/2,back-d/2,b-a,d)
  })
}

// A house on a landing keeps the same things along its front, to either
// side of the door and under the window, but never at a shop or an open
// room, never within reach of the door swing.
export function frontLife(g,width,opt={}){
  if((opt.shop??-1)>=0||opt.open)return
  const holes=g.holes??[],doors=holes.filter(h=>h[2]<.05)
  if(!doors.length)return
  const seed=floor((g.x+517)*7919)^floor((g.z+211)*104723)
  const cuts=doors.map(([l,r])=>[l-.22,r+.22]).sort((p,q)=>p[0]-q[0])
  const wall=g.child(0,.001,-.075)
  let x=-width/2+.15
  g.w.seeded(seed,()=>{
    // The right-hand metre is left for the stool and tub set out there.
    for(const [l,r] of [...cuts,[width/2-1.02,width]]){
      if(l-x>.5)for(const [a,b,d] of row(wall,x,l,seed+floor(x*97),.4,under(holes)))g.barrier((a+b)/2,-.075-d/2,b-a,d)
      x=max(x,r)
    }
  })
}

export function doorstepPot(f,x,radius) {
  const [wx,wy,wz]=f.at(x,0,-.416)
  const floor=f.w.patches.find(b=>wx>b.x1&&wx<b.x2&&wz>b.z1&&wz<b.z2)
  if(floor&&!floor.steps&&Math.abs(floor.y-wy)<.02){
    // The saucer bears on several centimetres of flagstone rather than a seam.
    f.bar([x,-.038,-.416],[x,.004,-.416],radius*.797,M.stone,0x4c4436,12,radius*.797,true)
    return .004
  }
  // A cap house beside a narrow connector may overhang the lane. Give each
  // pot a projecting foundation when it would otherwise stand beyond the edge.
  const h=radius*.037
  f.box(x,h-.083,-.324,2*radius+.14,.166,.762,M.concrete,0x847a68,.87,4)
  f.box(x,h-.089,-.682,2*radius+.16,.118,.063,M.block,0x62584a,.94,1)
  f.box(x,h-1.709,-.29,2*radius+.082,3.105,.669,M.block,0x756f60,.79,6)
  f.barrier(x,-.318,2*radius+.128,.722)
  return h
}
