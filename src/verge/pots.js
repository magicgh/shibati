import { M, TAU, PI, cos, sin, tint, rng, blend, clamp } from '../math.js'
import { foliage } from './potsFoliage.js'
import { onShelves } from './potsBalcony.js'

export {potSites} from './potsBalcony.js'

const clay=[0x955439,0xa45e40,0x84533b,0x9b6c4b,0x6c5543,0x7a4632]
const enamel=[0x9eaa98,0x6d9383,0xa8a992,0xa4a6a1]
const pick=(r,p)=>p[Math.floor(r(0,p.length))]
const level=()=>0

// Rings are shared so a chip in the lip lowers the inner and outer walls
// by the same amount. The soil closes the vessel below the lip.
function planter(p,seed,radius,h,foot,wet,metal,shallow,stoneware){
  const r=rng(seed^0x21dbaf31)
  const n=radius<.05?11:15
  const base=pick(r,metal?enamel:stoneware?[0xbab592,0xbcb5a5,0x949989]:clay)
  const mat=metal?M.metal:stoneware?M.render:M.concrete
  const glaze=metal?pick(r,[0x42534c,0x3c4a55,0x283945]):stoneware?0x3e6470:tint(base,1.107)
  const dirt=tint(pick(r,[0x392c25,0x4a3828,0x48352a]),1.18-.44*wet)
  const chip=Math.floor(r(.52*n,.94*n)),angle=r(-.12,.12)
  const start=metal?.827:shallow?.681:.655
  const path=metal?
    [[start,0,.52],[start+.018,.066,.76],[.911,.819,.93],[.96,.849,.77],
      [.966,.952,.92],[.994,1,1.18],[.931,.971,.98],[.846,.83,.62]]:
    shallow?
      [[start,0,.54],[.709,.151,.69],[.949,.674,1.02],[.964,.751,.83],
        [1,.928,1.08],[.972,1,1.14],[.911,.957,.94],[.83,.85,.64]]:
      [[start,0,.52],[start+.018,.092,.73],[.89,.771,.98],[.985,.787,.75],
        [1,.973,1.12],[.966,1,1.08],[.842,.976,.93],[.829,.847,.61]]
  const meridians=Array.from({length:n},(_,i)=>{
    const a=angle+TAU*i/n,x=cos(a),z=sin(a)
    const warp=r(.989,1.01)
    const chop=r(-.009,.009)-(i===chip?(metal?.017:.049):0)
    const edge=path.map(([u,t])=>[x*radius*u*warp,h*(t+(t>.9?chop:0)),z*radius*u*warp])
    const [a0,,b0]=edge[0]
    const contact=[a0,foot(a0,b0),b0]
    const reach=1.092
    const soil=[x*radius*.525,h*.881+r(-.017,.016)*radius,z*radius*.525]
    return {x,z,edge,soil,contact,shadow:[a0*reach,foot(a0*reach,b0*reach)+.00056,b0*reach],tone:r(.94,1.06)}
  })
  const apex=[0,h*.912,0]
  for(let i=0;i<n;i++){
    const a=meridians[i],b=meridians[(i+1)%n]
    const sa=[a.x,0,a.z],sb=[b.x,0,b.z]
    for(let j=1;j<path.length;j++){
      const lo=path[j-1][2],hi=path[j][2]
      const col=j===4||j===5?i===chip?0x624839:glaze:base
      const vs=[a.edge[j-1],b.edge[j-1],b.edge[j],a.edge[j]]
      const shade=[lo*a.tone,lo*b.tone,hi*b.tone,hi*a.tone]
      if(j===1||j===2||j===4||j===7)
        p.w.emit(...vs.map(t=>p.at(...t)),mat,col,shade,
          [i*.047,j*.046,.047,j===2?.109:.028],[sa,sb,sb,sa].map(t=>p.dir(t)))
      else p.face(...vs,mat,col,shade)
    }
    p.face(a.edge[7],b.edge[7],b.soil,a.soil,M.bark,dirt,[.53,.55,b.tone,a.tone])
    p.face(a.soil,b.soil,apex,apex,M.bark,dirt,[a.tone,b.tone,.72,.72])
    if(i>=n*.48)p.w.detail(3,()=>{
      const age=rng(seed^Math.imul(i+1,0x437b63))
      if(age()<(metal?.84:stoneware?.49:.73))runoff(p,age,a,b,base,metal,stoneware)
    })
    if(stoneware&&i!==chip){
      const at=(q,t)=>{
        const [x,y,z]=blend(q.edge[1],q.edge[2],t)
        return [x*1.0029,y,z*1.0029]
      }
      p.face(at(a,.661),at(b,.661),at(b,.718),at(a,.718),M.ficus,glaze,[.74,.82,1.03,.99])
    }
    // Individual low points accommodate recessed joints between stones.
    p.face(a.contact,b.contact,b.edge[0],a.edge[0],M.render,0x3d3021,.61)
    p.face(a.contact,b.contact,b.shadow,a.shadow,M.plain,0x423427,[.28,.32,.75,.77])
  }
  p.w.detail(3,()=>{
    if(metal)handle(p,radius,h,base)
    for(let i=0;i<7;i++){
      const a=TAU*i/7+r(-.15,.15),d=radius*r(.315,.742)
      const x=d*cos(a),z=d*sin(a),s=radius*r(.031,.067)
      const y=h*(.906-.067*d/(radius*.83))
      const col=pick(r,[0x62503b,0x4a3d26,0x867658,0x323022,0x465130])
      const tip=[x+s*.15,y+s*.85,z]
      const A=[x-s,y-s*.6,z],B=[x+s*.86,y-s*.47,z-s*.83],C=[x+s*.72,y-s*.42,z+s]
      p.face(A,B,tip,tip,M.stone,col,.72)
      p.face(B,C,tip,tip,M.stone,col,.91)
      p.face(C,A,tip,tip,M.stone,col,1.04)
    }
  })
}

// Chips form under the rim of enamel pails. Runoff leaves a broken rusty
// track below the chip, or a much paler mineral deposit on fired clay.
function runoff(p,r,a,b,base,metal,stoneware){
  const point=(t,s,layer=.0047)=>{
    const A=blend(a.edge[1],a.edge[2],t),B=blend(b.edge[1],b.edge[2],t)
    const [x,y,z]=blend(A,B,s)
    return [x*(1+layer),y,z*(1+layer)]
  }
  const stain=metal?pick(r,[0x965e42,0x885b42,0xa97b54]):tint(base,r(.81,.95))
  const ring=metal?0x57473a:stoneware?0xb4a583:0xc2a881
  const s=r(.21,.77),width=r(.04,.139)
  const y=metal?r(.62,.97):r(.27,.77)
  const bottom=y*r(.043,.75),k=r(.17,.48)
  let previous
  for(let j=0;j<=7;j++){
    const t=j/7
    const w=width*(t<.68?k+.29*(1-t)**7:.95)*r(.48,1.18)
    const m=s+r(-.018,.018)
    const h=bottom+(y-bottom)*t
    const row=[point(h,m-w),point(h+r(-.004,.01),m+w)]
    if(previous&&(j>=6||r()<.89)){
      const col=metal&&j===7?ring:stain
      p.face(...previous,row[1],row[0],M.plain,col,[.83,.98,.94,1.02])
    }
    previous=row
  }
  // Islands of exposed clay or iron around the main chip. Keep the
  // pigment continuous with the vessel even on its tapered lower wall.
  for(let j=0;j<4;j++){
    const z=s+r(-.13,.137),t=y+r(-.063,.012),w=r(.013,.043),h=r(.006,.019)
    p.face(point(t,z-w,.006),point(t-h,z,.006),point(t,z+w,.006),point(t+h,z,.006),
      M.plain,r()>.4?ring:stain,[.75,.96,1.06,.91])
  }
}

// A retired enamel pail gets one bent wire handle. The ends disappear
// under the two lugs while gravity brings its worn centre close to the foot.
function handle(p,R,h,base){
  const wire=0x665448
  for(const sign of [-1,1]){
    const a=[R*.9*sign,h*.838,0],b=[R*1.049*sign,h*.838,0]
    p.bar(a,b,R*.054,M.metal,tint(base,.72),5,R*.053,1)
  }
  let previous
  for(let i=0;i<=14;i++){
    const t=i*PI/14
    const q=[R*1.022*cos(t),h*(.838-.609*sin(t)),-R*1.016*sin(t)]
    if(previous){
      p.bar(previous,q,R*.015,M.metal,wire,4)
      if(i===7||i===8)p.bar(previous,q,R*.033,M.wood,0x796348,6,R*.033,true)
    }
    previous=q
  }
}

// Broken paving bricks and two different repairs to a wooden stool let
// pots on low balcony slabs reach daylight above the lower guard rail.
function rack(g,species,height){
  if(species===3){
    for(let j=0;j<3;j++){
      const rise=(height-.026)/3
      const course=g.child(0,rise*(j+.5),0,j===1?.022:-.012)
      for(const side of [-1,1]){
        const x=((j+side)%2)*.008,color=[0x75533e,0x765143,0x874f36][j]
        course.box(x,0,.057*side,.244,rise,.11,M.brick,side>0?color:tint(color,.87))
      }
    }
    g.box(0,height-.013,0,.303,.026,.248,M.concrete,0x928975)
    return
  }
  const steel=species===1,m=steel?M.metal:M.wood
  const colour=steel?0x4d655f:0x71543b
  const h=height-.034
  g.box(0,h+.017,0,.319,.034,.248,M.wood,steel?0x84694a:0x6d523b)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const a=[s*.129,0,k*.111],b=[s*.091,h,k*.076]
      // Use a square section with flat feet. A diagonal cylinder would
      // either pierce the slab with one corner or hover by the other.
      const radius=steel?.011:.019
      const corner=(P,i,j)=>[P[0]+radius*i,P[1],P[2]+radius*j]
      for(const u of [-1,1]){
        g.face(corner(a,u,-1),corner(a,u,1),corner(b,u,1),corner(b,u,-1),m,colour,.91)
        g.face(corner(a,-1,u),corner(a,1,u),corner(b,1,u),corner(b,-1,u),m,colour)
      }
      g.floor(a[0],.00052,a[2],radius*2.3,radius*2.3,M.plain,0x443525,.63)
    }
    g.box(s*.117,h*.312,0,.016,.023,.204,m,colour,1,9)
    g.box(0,h*.923,s*.079,.195,.035,.019,m,tint(colour,.78),1,9)
  }
  if(steel){
    g.bar([-.124,.083,-.104],[.108,h*.8,-.089],.005,m,colour,4)
    g.bar([.124,.083,.104],[-.108,h*.8,.089],.005,m,colour,4)
  }
}

// Rotate plant families through the independently seeded sites. With only
// a handful of usable doorsteps this avoids three identical onion clumps
// appearing side by side. Single placements can still choose by seed.
export function plantType(site,seed=site.seed){
  if(site.species!=null)return site.species
  if(Number.isInteger(site.ordinal))return [2,0,4,1,3][site.ordinal%5]
  return Math.abs(Math.imul(seed^0x62d673b,38117))%5
}

// A seed suggests a position in a doorway. Move along that same wall only
// when the base would span a joint or rest on a high corner of the paving.
// Retain the stable seat in every season, independent of plant growth.
function seat(site,ground,x,z,radius,foot,w,d){
  const test=(u,v)=>{
    let hi=ground(u,v),lo=hi
    let split=site.joint?.(u,v)?1:0
    for(let i=0;i<24;i++){
      const radius=foot*(i<16?1:.56)
      const t=i*TAU/(i<16?16:8)
      const a=u+radius*cos(t),b=v+radius*sin(t),h=ground(a,b)
      hi=Math.max(hi,h);lo=Math.min(lo,h)
      if(site.joint?.(a,b))split++
    }
    // A hairline joint can pass between two contact samples. Check the
    // two diameters against the paving seams as well as the foot ring.
    if(site.joint&&!split){
      const n=Math.ceil(foot/.0026)
      for(let i=-n;i<=n;i++){
        const step=foot*i/n
        if(site.joint(u+step,v)||site.joint(u,v+step)){
          split++
          break
        }
      }
    }
    const shift=Math.abs(u-x)+Math.abs(v-z)
    return {x:u,y:hi+.00076,z:v,loss:hi-lo+split*.013+shift*.009}
  }
  let best=test(x,z)
  if(best.loss<.0028||!site.joint)return best
  const dx=Math.max(0,w*.5-radius*1.38)
  const dz=Math.max(0,d*.5-radius*1.06)
  for(const k of [0,-.18,.18,-.36,.36,-.57,.57,-.82,.82,-1,1]){
    for(const m of [0,1,-1]){
      const next=test(clamp(x+dx*k,-dx,dx),m?dz*m:z)
      if(next.loss<best.loss)best=next
    }
  }
  return best
}

export default function pots(f,seed,c,site={}){
  const r=rng((seed^0x39d775ab)|0)
  const lift=site.lift||0
  const w=site.width||.62,d=site.depth||.304,H=(site.height||.61)-lift
  const ground=site.ground||(typeof site.y==='function'?site.y:level)
  const species=plantType(site,seed)
  const radius=Math.min(r(.093,.128),w*.369,d*.423,H*.248)
  const pail=r()
  const metal=species===4||pail<.11
  const stoneware=!metal&&((species===1&&site.kind==='pots')||(species===0&&lift>0))
  const shallow=(species===1||species===2)&&!metal
  const h=radius*(metal?r(1.19,1.47):shallow?r(.86,1.101):r(1.16,1.53))
  const u=(w/2-radius*1.4)*r(-.36,.36),v=(d/2-radius*1.03)*r(-.19,.11)
  const footRadius=radius*(metal?.842:shallow?.697:.668)
  const {x,y,z}=seat(site,ground,u,v,radius,footRadius,w,d)
  const p=f.child(x,y+lift,z),foot=(u,v)=>Math.min(-.00018,ground(x+u,z+v)-y)
  const wet=site.moisture??.5
  f.w.detail(2,()=>{
    if(lift)rack(f.child(x,0,z),species,lift)
    planter(p,seed,radius,h,foot,wet,metal,shallow,stoneware)
    foliage(p.child(0,h*.886,0),seed,c?.season??2,species,{
      radius,h,dx:w*.5-Math.abs(x),dz:d*.5-Math.abs(z),up:H-h,
      shade:site.shade??.47,wet})
  })
}

export function balconies(f,world,c,limit=5){
  return onShelves(f,world,c,limit,pots)
}
