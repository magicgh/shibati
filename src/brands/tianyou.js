import { M } from '../math.js'
import { card, skin } from './print.js'
import { faceArt, sideAndFilm, lidArt, sleeve } from './tianyouArt.js'
export { tianyouSeal } from './tianyouArt.js'

// The film-wrapped drinking straw occupies the last few millimetres of depth.
// Front and back are printed alike. Only one plate is loaded into the atlas.
export const size={w:.065,h:.109,d:.044}
const blue=card('tianyou/front','天友纯牛奶',256,420,faceArt)
const copy=card('tianyou/sides','纯牛奶配料与营养成分',sleeve.plateWidth,264,sideAndFilm)
const top=card('tianyou/top','生产喷码',144,86,lidArt)
const cream=0xf2f1e8,sideRatio=sleeve.panelWidth/sleeve.plateWidth
const tiers=[0,.017,.067,.32,.56,.752,.958,.982,1],columns=[0,.113,.478,.834,1]
const folded=[0,.017,.067,.24,.385,.475,.525,.609,.775,.958,1],pleated=[0,.106,.31,.49,.65,.879,1]
const simple=[0,.046,.964,1],pair=[0,.5,1]

function carton(f,p,lite,empty,seed){
  const ys=lite?simple:empty?folded:tiers
  const us=lite?pair:empty?pleated:columns
  const phase=Math.sin(seed*41.787),bend=.008+.0035*phase
  // The seals keep both ends rigid. Once emptied, the centre panels fold
  // inward, while the nearer vertical edge buckles in two directions.
  const shell=(face,u,v)=>{
    const edge=Math.min(v,1-v)
    const k=edge<.04?.014*(1-edge/.04):0
    const side=face%2,sign=face<2?1:-1
    const rib=4*u*(1-u),stress=4*v*(1-v)
    let dent=-bend*stress,jog=0,slide=0
    if(empty){
      const torque=Math.max(0,1-Math.abs(v-.454)/.334)
      const tension=.214*torque*(.901+.082*Math.sin(6*u+phase*1.7+face))
      const pinch=Math.max(0,1-Math.abs(v-.495)/.064)
      const crease=Math.max(0,1-Math.abs(v-.61)/.082)
      dent=tension+(side?.076:-.072)*pinch-.053*crease
      jog=.068*sign*rib*torque*(2*u-1)
      slide=.012*torque*Math.cos(18*v+phase)
    }
    const x=side?sign*(.478-k-dent*rib*.705):sign*(2*u-1)*(.457-k)
    const z=side?sign*(2*u-1)*(.394-k):-sign*(.42-k-dent*rib)
    return p(x+slide,(v+jog)*.984,z-.061)
  }
  const light=t=>t===0?.748:t<.021?.94:t===1?.83:t>.97?1.037:!empty?.989:t===.475?.79:t===.525?.953:t===.609?.82:.966
  for(let face=0;face<4;face++){
    const side=face%2
    const du=side?.482*sideRatio:1,start=side?(face===1?.009:.509)*sideRatio:0
    let low=us.map(u=>shell(face,u,0))
    for(let j=1;j<ys.length;j++){
      const v=ys[j-1],b=ys[j],l=light(v),t=light(b)
      const high=us.map(u=>shell(face,u,b))
      for(let i=1;i<us.length;i++){
        const u=us[i-1],a=us[i]
        const corners=[low[i-1],low[i],high[i],high[i-1]]
        const variation=1+.017*Math.cos(6*u+face+seed)
        skin(f,side?copy:blue,corners,[l*variation,l,t,t*variation],start+u*du,v,(a-u)*du,b-v)
      }
      skin(f,blue,[low.at(-1),shell((face+1)%4,0,v),shell((face+1)%4,0,b),high.at(-1)],.932,
        side?0:.98,v,.02,b-v)
      low=high
    }
  }
  for(const v of [0,1]){
    const corners=[0,1,2,3].flatMap(i=>[shell(i,0,v),shell(i,1,v)])
    const [L,R,,,B,A]=corners
    if(!v)f.face(A,B,R,L,M.plain,cream,.7)
    else if(empty&&!lite)pierced(f,p,seed)
    else skin(f,top,[L,R,B,A],.982)
    for(const i of [1,5]){
      let side=[corners[i],corners[i+1],corners[i+2],corners[(i+3)%8]]
      if(!v)side=side.reverse()
      f.face(...side,M.plain,cream,v?.966:.72)
    }
  }
}

// The used milk carton has an actual opening in its top face. Bend
// alternating bits of foil into and out of the hole and recess the lining.
const cx=-.304,cz=-.282
function pierced(f,p,seed){
  const y=.984,left=-.443,right=.443,front=-.467,back=.345
  function lid(x0,x1,z0,z1){
    skin(f,top,[p(x0,y,z0),p(x1,y,z0),p(x1,y,z1),p(x0,y,z1)],.986,
      (x0-left)/(right-left),(z0-front)/(back-front),(x1-x0)/(right-left),(z1-z0)/(back-front))
  }
  const dx=.08,dz=.116
  lid(left,cx-dx,front,back)
  lid(cx+dx,right,front,back)
  lid(cx-dx,cx+dx,front,cz-dz)
  lid(cx-dx,cx+dx,cz+dz,back)
  const space=p(cx,.931,cz)
  const n=16,rings=[]
  for(let i=0;i<n;i++){
    const t=i*2*Math.PI/n,a=Math.cos(t),b=Math.sin(t)
    const reach=1/Math.max(Math.abs(a),Math.abs(b))
    const fray=.392+.16*Math.sin(seed+7.21*i)+.081*Math.sin(seed*.2+5.73*i)
    const point=(scale,height)=>p(cx+dx*a*scale,height,cz+dz*b*scale)
    const torn=i%3===1?1:i%3===0?-.8:-.52
    rings.push([point(reach,y),point(.854,y+.0004),point(fray,y+torn*.014),point(fray+.043,.931)])
  }
  for(let i=0;i<n;i++){
    const a=rings[i],b=rings[(i+1)%n]
    const a0=i*Math.PI*2/n,b0=(i+1)*Math.PI*2/n
    const u=(cx-left+dx*Math.cos(a0))/(right-left),v=(cz-front+dz*Math.sin(a0))/(back-front)
    const u1=(cx-left+dx*Math.cos(b0))/(right-left)
    const v1=(cz-front+dz*Math.sin(b0))/(back-front)
    skin(f,top,[a[0],b[0],b[1],a[1]],.979,u,v,u1-u,v1-v)
    f.face(a[1],b[1],b[2],a[2],M.metal,i%3===2?0xb0afa6:0xe2ded4,[.95,1.17,.91,.75])
    f.face(a[2],b[2],b[3],a[3],M.plain,0x644e40,[.912,.846,.49,.31])
    f.face(space,a[3],b[3],b[3],M.plain,0x251f1c,.49)
  }
}

function seal(f,p,lite,empty){
  for(const sign of [-1,1]){
    const q=(x,y,z)=>p(x*sign,y,z*sign-.061)
    const left=q(.464,.984,-.38),right=q(.464,.984,.38)
    const tip=q(.484,.802,-.002),rim=q(.494,.984,-.012)
    const l=q(.488,.94,-.288),r=q(.488,.94,.287)
    if(lite){
      f.face(left,rim,r,l,M.plain,cream,.98)
      f.face(rim,right,r,r,M.plain,cream,.87)
      f.face(l,r,tip,tip,M.plain,cream,[.94,.9,.79,.79])
    }else{
      // Folded ears with a pressed lap joint, dark contact edges and a
      // convex ridge running down the triangular flap.
      const post=q(.465,.984,-.012)
      const h=q(.498,.934,-.007),g=q(.491,.838,.014)
      f.face(left,rim,h,l,M.plain,0xfbfbef,.97)
      f.face(rim,right,r,h,M.plain,0xf3eddf,.82)
      f.face(post,rim,right,right,M.plain,0xdcd5c7,.941)
      f.face(post,left,rim,rim,M.plain,0xe9e6df,.97)
      f.face(h,r,g,g,M.plain,0xd4d0c9,1.01)
      f.face(l,h,g,g,M.plain,0xfcf8ed,.94)
      f.face(l,g,tip,tip,M.plain,0xe8e2d7,.93)
      f.face(g,r,tip,tip,M.plain,0xbfbcb2,.934)
      f.face(q(.477,.796,-.005),tip,l,q(.477,.937,-.294),M.plain,0xa5a29a,.64)
      f.face(r,tip,q(.477,.796,.003),q(.477,.937,.302),M.plain,0xaaa28e,.73)
    }
  }
  const lip=(x,z,y)=>p(x,y,z)
  f.face(lip(-.464,-.096,.984),lip(.464,-.096,.984),lip(.466,-.053,1),lip(-.466,-.053,1),M.plain,0xe3ddce,.97)
  f.face(lip(-.466,-.053,1),lip(.466,-.053,1),lip(.464,.012,.984),lip(-.464,.012,.984),M.plain,cream,1.04)
  if(!lite){
    for(const s of [-1,1]){
      const a=s*.464
      f.face(lip(a,-.096,.984),lip(s*.466,-.053,1),lip(a,.012,.984),lip(a,.012,.984),M.plain,0xcec8ba,.76)
    }
  }
  if(empty&&!lite)return
  const ring=(r,h,j)=>p(cx+Math.cos(j)*r,h,cz+Math.sin(j)*r*1.42)
  const n=lite?6:12
  const center=p(cx,empty?.986:.9847,cz)
  for(let i=0;i<n;i++){
    const l=i*Math.PI*2/n,r=(i+1)*Math.PI*2/n
    const a=ring(.055,.986,l),b=ring(.055,.986,r)
    f.face(center,a,b,b,M.plain,empty?0x403e39:0xaea696,empty?.63:1+.26*Math.sin(l))
    if(!lite)f.face(a,ring(.071,.984,l),ring(.071,.984,r),b,M.plain,0xd9d3c1,.92)
  }
}

// The wrapped straw follows one continuous bent tube, with shared rings to
// avoid disconnected segments on the inside of the bend.
function straw(f,p,lite,seed){
  const n=lite?4:13,m=lite?4:6,shift=.002*Math.sin(seed+.76)
  const q=(u,v,z)=>{
    const [x,y]=sleeve.point(u,v)
    return p(x+shift,y,z)
  }
  const turns=[[.938,-.04,0]]
  for(let i=0;i<=n;i++){
    const k=Math.PI*i/n
    turns.push([-.018-.024*Math.sin(k),-.04*Math.cos(k),k])
  }
  turns.push([.317,.04,Math.PI])
  let prev
  const ends=[]
  for(const [j,[u,v,k]] of turns.entries()){
    const z=lite?.415:.412+Math.max(0,-u)*.12
    const rib=j>0&&j<=n?j%2?.898:1.059:1
    const center=q(u,v,z),ring=[]
    for(let i=0;i<m;i++){
      const a=i*2*Math.PI/m
      const du=-.0164*Math.sin(k)*Math.cos(a)*rib
      const dv=-.0265*Math.cos(k)*Math.cos(a)*rib
      const dz=.04*Math.sin(a)*rib
      const point=q(u+du,v+dv,z+dz)
      const [x0,y0,z0]=point
      const x=x0-center[0],y=y0-center[1],z1=z0-center[2]
      const len=Math.hypot(x,y,z1)
      const norm=f.dir([x/len,y/len,z1/len])
      const local=j===0?q(u+du+Math.sin(a)*.011,v+dv,z+dz):point
      ring.push({v:f.at(...local),n:norm,local})
    }
    if(prev)for(let i=0;i<m;i++){
      const next=(i+1)%m
      const a=prev[i],b=ring[i],c=ring[next],d=prev[next]
      f.w.emit(a.v,b.v,c.v,d.v,M.plain,0xfbf9f1,rib,undefined,[a.n,b.n,c.n,d.n])
    }
    if(j===0||j===turns.length-1)ends.push([ring,center])
    prev=ring
  }
  for(const [ring,center] of ends){
    if(lite){
      f.face(...ring.map(t=>t.local),M.plain,0xb7b5a5,.81)
      continue
    }
    const inner=ring.map(a=>a.local.map((t,i)=>center[i]*.233+t*.767))
    for(let i=0;i<m;i++){
      const k=(i+1)%m
      f.face(ring[i].local,ring[k].local,inner[k],inner[i],M.plain,cream,.91)
      f.face(center,inner[i],inner[k],inner[k],M.plain,0x786e62,.65)
    }
  }
  // Thin adhesive spots attach the crimped sleeve to the laminate.
  for(const u of [.161,.735]){
    const v=u>.2?-.04:0
    f.face(q(u-.037,v-.018,.357),q(u+.037,v-.018,.357),q(u+.037,v+.019,.375),q(u-.037,v+.019,.375),M.plain,0xe6d7ac,.93)
  }
  // The film is pressed flat where it adheres to the box. The heat seals
  // lift away slightly at both ends, with a thin edge glint on the right.
  const {start,end,radius,width,plateWidth}=sleeve
  const du=width/plateWidth
  const slices=lite?[[start,.375],[end,.375]]:[[start,.381],[.023,.375],[.939,.375],[end,.389]]
  for(let i=1;i<slices.length;i++){
    const [u0,z0]=slices[i-1],[u1,z1]=slices[i]
    const strip=[q(u1,radius,z1),q(u1,-radius,z1),q(u0,-radius,z0),q(u0,radius,z0)]
    skin(f,copy,strip,.995,1-du,(end-u1)/(end-start),du,(u1-u0)/(end-start))
  }
  if(lite)return
  for(const [u0,u1,v] of [[-.055,.026,-.071],[.089,.25,.069],[.31,.337,.053],[.46,.583,-.069],[.737,.865,-.072],[.898,.948,-.063]]){
    const dir=Math.sign(v)
    f.face(q(u0,v,.375),q(u1,v,.375),q(u1-.009,v+dir*.004,.415),q(u0+.015,v+dir*.004,.426),M.plain,0xe2efed,.96)
  }
}

export default function tianyou(f,{w=size.w,h=size.h,d=size.d,seed=1,lite=false,empty=false}={}){
  const p=(x,y,z)=>[x*w,y*h,z*d]
  carton(f,p,lite,empty,seed)
  seal(f,p,lite,empty)
  if(!empty)straw(f,p,lite,seed)
}
