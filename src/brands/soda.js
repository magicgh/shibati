import {M, sin, cos, TAU, rng, tint, stride} from '../math.js'
import {ink, skin} from './print.js'
import {green, old, cap, deposit} from './sodaPrint.js'

export const size={w:.052,h:.204,d:.052}
export const emptySize={w:.062,h:.189,d:.062}

// Normalized height, glass radius and contact darkening. The returned
// bottle has a short neck, a moulded shoulder ledge and a narrow waist.
const lime=[
  [0,.811,.42],[.012,.93,.5],[.038,.986,.71],[.069,.991,.8],
  [.446,1,1],[.511,.99,1],[.535,.968,1],
  [.583,.925,1],[.752,.701,1.12],[.838,.58,.94],
  [.862,.55,1.2],[.877,.545,.72],[.915,.488,.92],
  [.922,.54,1.14],[.936,.542,.74],[.952,.497,.88],[.971,.48,.72]
]
const returnable=[
  [0,.804,.36],[.014,.87,.55],[.036,.9,.82],[.102,.863,.95],
  [.193,.893,.7],[.246,.95,1.09],[.257,.987,.88],[.284,.98,.81],
  [.456,.983,1],[.473,.994,.78],[.503,1,1.18],[.554,.964,.9],
  [.688,.713,1.04],[.83,.461,1],[.887,.412,.86],
  [.896,.453,1.33],[.926,.448,.72],[.948,.399,.91],[.965,.466,.81],
  [.99,.47,1.21],[1,.421,1.12]
]
const simpleLime=[0,2,3,4,7,8,12,14,16].map(i=>lime[i])
const simpleReturn=[0,2,4,7,8,10,13,15,17,20].map(i=>returnable[i])

function shell(f,r,h,n,shape,empty,seed){
  const random=rng(31762^Math.imul(seed,0x9e3779b1))
  const pigment=empty?0x89a995:0x17744b
  const phase=random(-.44,.44),lum=random(.926,1.037)
  let prev
  for(let k=0;k<shape.length;k++){
    const [y,s,ao]=shape[k]
    const a=shape[k===0?0:k-1],b=shape[k===shape.length-1?k:k+1]
    const pitch=r*(a[1]-b[1])/(h*(b[0]-a[0])||1)
    const norm=1/Math.hypot(1,pitch)
    const ring=[]
    for(let i=0;i<=n;i++){
      const angle=TAU*(i/n-.25),x=sin(angle),z=-cos(angle)
      const spec=cos(angle*3+phase-.69)**14
      const bright=.86+.13*cos(angle*2+.15)**2+.49*spec+.11*sin(7*angle-.19)**4
      const pos=f.at(x*s*r,y*h,z*s*r)
      const normal=f.dir([x*norm,pitch*norm,z*norm])
      ring.push({pos,normal,value:ao*bright*lum})
      if(!prev||!i)continue
      const p=[prev[i-1],prev[i],ring[i],ring[i-1]]
      const printed=k!==1
      const [mat,color,uv]=printed
        ?ink(f,empty?old:green,((i-1)*2/n)%1,a[0],2/n,y-a[0])
        :[M.glass,pigment,[(i-1)/n,a[0],1/n,y-a[0]]]
      f.w.emit(p[0].pos,p[1].pos,p[2].pos,p[3].pos,
        mat,color,p.map(e=>e.value),uv,p.map(e=>e.normal))
    }
    prev=ring
  }
}

// Each pair of folded teeth receives one quad of the enamelled disk.
// Compute its four individual UVs on the exact vertices of the upper rim.
// This avoids both a square decal hovering over the cap and a second lid.
function printTop(f,n,point,r,angle){
  const [m,c,[u,v,du,dv]]=ink(f,cap)
  const co=cos(angle),si=sin(angle)
  for(let i=0;i<n;i+=2){
    const edge=point(i)
    const local=[[0,edge[1],0],edge,point(i+1),point(i+2)]
    const p=local.map(t=>f.at(...t))
    const g=f.w.cell((p[0][0]+p[2][0])*.5,(p[0][2]+p[2][2])*.5),start=g.n
    f.w.emit(...p,m,c,[1.09,.92,.98,.92],[u,v,du,dv])
    for(let j=0;j<4;j++){
      const k=start+stride*j,[x,,z]=local[j]
      g.buffer[k+6]=u+du*(.5+.496*(x*co-z*si)/r)
      g.buffer[k+7]=v+dv*(.5+.496*(x*si+z*co)/r)
    }
  }
}

function crown(f,r,h,lite,seed){
  const n=lite?12:42,rand=rng(Math.imul(seed,0x85ebca6b)^2746)
  const a=rand(-.19,.19)
  const at=(i,rise,rad)=>[rad*r*sin(TAU*i/n+a),rise*h,-rad*r*cos(TAU*i/n+a)]
  const radius=lite?.506:.464
  const lip=i=>at(i,.966+(i%2)*.0032,.568-(i%2)*.042)
  const claw=i=>at(i,.963,.464)
  const ridge=i=>at(i,lite?1:.991,.506)
  const cover=i=>at(i,1,radius)
  const brass=rand(.88,1.068)
  for(let i=0;i<n;i++){
    const w=.75+.28*sin(i*TAU/n-.34)**2+.22*rand()
    f.face(lip(i),lip(i+1),ridge(i+1),ridge(i),M.metal,
      tint(i%2?0x9c7b43:0xe0c89a,brass),[w*.74,w,w*1.21,w*1.1])
    // The folded lower edge grips the bead even when the neck is seen
    // from below on the upper shelves.
    f.face(claw(i),claw(i+1),lip(i+1),lip(i),M.metal,0x877046,[w*.41,w*.5,w*.83,w*.82])
    if(!lite)f.face(ridge(i),ridge(i+1),cover(i+1),cover(i),M.metal,0xc9bb92,[w,w,1.2,1.2])
  }
  printTop(f,n,cover,r*radius,a*9)
}

function mouth(f,r,h,n,lite){
  const ring=(i,y,s)=>[sin(TAU*i/n)*s*r,h*y,-cos(TAU*i/n)*s*r]
  const top=i=>ring(i,1,.421),inset=i=>ring(i,.994,.315)
  const depth=lite?.994:.904,rad=lite?.315:.301
  const bottom=i=>ring(i,depth,rad)
  for(let i=0;i<n;i++){
    const glare=.59+.85*cos(i*TAU/n-.74)**8
    f.face(top(i),top(i+1),inset(i+1),inset(i),M.glass,0xcfdfcf,[glare,.94,.65,glare])
    if(!lite)f.face(inset(i),inset(i+1),bottom(i+1),bottom(i),M.glass,0x394a3c,[glare,1,.42,.34])
    if(!(i%2))f.face([0,h*depth,0],bottom(i),bottom(i+1),bottom(i+2),M.plain,0x18281f,.78)
  }
}

export default function soda(f,options={}){
  const {seed=1,lite=false,empty=false}=options
  const dims=empty?emptySize:size
  const r=(options.w??dims.w)/2,h=options.h??dims.h,n=lite?8:16
  const profile=empty?(lite?simpleReturn:returnable):(lite?simpleLime:lime)
  shell(f,r,h,n,profile,empty,seed)
  if(empty)mouth(f,r,h,n,lite)
  else crown(f,r,h,lite,seed)
}

// Fifteen bays match the shopkeeper's existing shallow counter crate.
// A 3 mm moulded divider dips below the broad part of each glass bottle,
// with chamfered gussets at the crossings and uninterrupted raised lips.
function dividers(f,col){
  const xs=[-.2586,-.1485,-.0495,.0495,.1485,.2586]
  const zs=[-.1845,-.0565,.0565,.1845]
  const side=tint(col,.88),edge=tint(col,1.32)
  function web(a,b,delta,swap) {
    const p=(u,v,s)=>swap?[delta+s*.00145,v,u]:[u,v,delta+s*.00145]
    const center=(a+b)*.5
    for(const [l,h0,r,h1] of [[a,.091,center,.061],[center,.061,b,.091]]){
      const left=p(l,h0,-1),right=p(r,h1,-1),topL=p(l,h0,1),topR=p(r,h1,1)
      for(const s of [-1,1]){
        const L=p(l,.024,s),R=p(r,.024,s),H=p(r,h1,s),T=p(l,h0,s)
        f.face(...(s===(swap?1:-1)?[L,R,H,T]:[R,L,T,H]),M.plain,side,[.55,.55,.92,.93])
      }
      f.face(...(swap?[right,left,topL,topR]:[left,right,topR,topL]),M.plain,edge,[1,1.1,.95,.97])
    }
  }
  for(const x of xs.slice(1,-1))
    for(let i=1;i<zs.length;i++)web(zs[i-1],zs[i],x,true)
  for(const z of zs.slice(1,-1))
    for(let i=1;i<xs.length;i++)web(xs[i-1],xs[i],z,false)
  for(const x of xs.slice(1,-1))for(const z of zs.slice(1,-1)){
    const a=.0046
    f.face([x-a,.0913,z],[x,.0913,z-a],[x+a,.0913,z],[x,.0913,z+a],M.plain,edge,.94)
    for(const s of [-1,1])for(const t of [-1,1]){
      const b=.017
      const L=[x+s*b,.024,z],R=[x,.024,z+t*b],T=[x+s*a,.0913,z],H=[x,.0913,z+t*a]
      f.face(...(s===t?[L,R,H,T]:[R,L,T,H]),M.plain,side,[.63,.62,.84,1])
    }
  }
}

function slip(f){
  const p=f.child(-.151,.065,-.19785)
  // This uncoated scrap has begun to curl up on the wet lower edge. The
  // tape still wraps onto the box wall at the top of the slip.
  const corner=(u,v)=>[(u-.5)*.131,(v-.5)*.046+.0037*(u-.5)
    +(v===0?.0018*cos(u*16):0),
    -(v===0?.00168+.00268*u**8:0)-(u===1?.00042:0)]
  const cols=[0,.32,.76,.925,1],rows=[0,.138,.685,1]
  for(let j=1;j<rows.length;j++)for(let i=1;i<cols.length;i++){
    const l=cols[i-1],r=cols[i],b=rows[j-1],t=rows[j]
    skin(p,deposit,[corner(l,b),corner(r,b),corner(r,t),corner(l,t)],
      j===1?[1.16,1.09,.98,.97]:i===4?.92:1,l,b,r-l,t-b)
  }
  for(const [x,width,slope] of [[-.044,.029,.0018],[.041,.024,-.0016]]){
    const end=(s,row)=>[x+s*.5*width,[.0125,.0203,.025,.0281][row]+s*slope,[-.00027,-.00021,-.00016,.00036][row]]
    for(let j=0;j<3;j++){
      const m=end(-1,j),n=end(1,j)
      p.face(m,n,end(1,j+1),end(-1,j+1),M.cloth,j===2?0x8d8058:0xc1ab78,j===1?1.05:.89)
    }
    p.panel(x+.002,.018,-.00038,.003,.0054,M.plain,0xd7c595)
  }
}
export function sodaCrate(f,col=0x246151){
  f.w.detail(2,()=>{
    dividers(f,col)
    slip(f)
    const light=tint(col,1.37),mid=tint(col,.95)
    for(const x of [-.254,-.236,-.064,.064,.232,.25]){
      const a=.003
      const L=[x-a,.034,-.1988],R=[x+a,.034,-.1988]
      const T=[x-a,.0955,-.201],H=[x+a,.0955,-.201]
      f.face(L,R,H,T,M.plain,light,.89)
      f.face(L,T,[x-a,.0955,-.1975],[x-a,.034,-.1975],M.plain,mid,.86)
      f.face(R,[x+a,.034,-.1975],[x+a,.0955,-.1975],H,M.plain,mid,.8)
    }
    // Faded three-bar injection detail is recessed between the centre ribs.
    for(let i=-1;i<=1;i++)f.box(.001,.064+i*.015,-.1983,.105,.005,.0024,M.plain,mid,.85,1)
    const wear=rng(57138)
    for(let i=0;i<36;i++){
      const x=wear(-.262,.245),w=wear(.001,.016)
      const y=i%3===1?wear(.023,.030):wear(.098,.110),z=i%3===1?-.20172:-.20271
      const end=wear(-.002,.002),height=wear(.00045,.0012)
      f.face([x,y,z],[x+w,y+end,z],[x+w,y+end+height,z],[x,y+1.4*height,z],M.plain,
        i%5?light:0xad9f7f,wear(.76,1.17))
    }
  })
}
