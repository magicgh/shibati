// 150 g 酸牛奶, documented in the October 2008 Chongqing dairy sampling.
// A later blue-and-white retail cup supplies the shape and ink reference.
import { M, TAU, sin, cos, stride, unit, rng, blend } from '../math.js'
import { ink } from './print.js'
import { label, lid } from './cowInk.js'

export const size={w:.076,h:.082,d:.076}

// Millimetre-scale foot bead, tapered printed skirt, rolled lip, foil seam.
// The working cavity holds about 150 ml below the last 4 mm of headspace.
const full=[
  [0,.516], [.008,.531], [.022,.534], [.031,.549], [.043,.552],
  [.944,.824,label], [.966,.827], [.979,.924], [.982,.992], [.993,1]
]
const simple=[
  [0,.526], [.04,.55], [.951,.824,label], [.98,.987], [.993,1]
]

// Transfer the circular seal artwork using planar UVs at every vertex.
// This avoids squeezing the print to a point at the central foil dimple.
function sealFace(f,region,pts,lights,R){
  const [mat,col,[u,v,du,dv]]=region
  const p=pts.map(t=>f.at(...t)), [a,,c]=p
  const cell=f.w.cell((a[0]+c[0])*.5,(a[2]+c[2])*.5)
  const start=cell.n
  f.w.emit(...p,mat,col,lights,[u,v,du,dv])
  for(let j=0;j<4;j++){
    const i=start+j*stride
    cell.buffer[i+6]=u+du*(.5+.493*pts[j][0]/R)
    cell.buffer[i+7]=v+dv*(.5+.493*pts[j][2]/R)
  }
}

// The tab shares its first row exactly with the flange. A little arrow and
// the opening cue occupy the unused top-left corner of the circular sheet.
function pullTab(f,point,n,seed,lite){
  const half=TAU/n,axis=-TAU/8
  const sag=.062+.025*sin(seed*2.07)
  const base=[-1,0,1].map(i=>point(axis+i*half,1,.993))
  const tip=[-1,0,1].map(i=>point(axis+i*.053,i?1.224:1.266,.993-sag+.006*i))
  const bend=[-1,0,1].map(i=>point(axis+i*.109,1.132,.989-.31*sag+.006*i))
  for(let j=0;j<2;j++){
    const edge=(a,b,v,h,shade)=>{
      const paper=ink(f,lid,(1.5+11*j)/212,1-(24.5-v)/212,11/212,h/212)
      f.face(a[j],a[j+1],b[j+1],b[j],paper[0],paper[1],shade,paper[2])
    }
    if(lite)edge(tip,base,0,23,1)
    else {
      edge(tip,bend,0,11.5,[.78,.88,1.08,1.04])
      edge(bend,base,11.5,11.5,[1.08,1.04,.97,.92])
    }
  }
}

// Condensation conforms to each straight panel of the mould. Interpolating
// in the panel, rather than placing beads on an ideal cone, keeps each rim
// in contact with the sleeve even at the widest part of the taper.
function condensation(f,point,n,seed){
  const random=rng(seed^0xd3d4)
  for(const [j,y] of [[-4,.61],[-4,.66],[3,.83],[4,.31],[2,.16]]){
    const theta=j*TAU/n,step=TAU/n,mid=theta+.5*step
    const x=random(.28,.72),t=y+random(-.019,.018)
    const radius=random(.083,.166),stretch=random(1,1.59)
    const wet=(u,v,depth)=>{
      const r=.552+.272*v,h=.043+.901*v
      const p=blend(point(theta,r,h),point(theta+step,r,h),u)
      const lift=point(mid,depth,0)
      return f.at(p[0]+lift[0],p[1],p[2]+lift[2])
    }
    const top=wet(x,t,radius*.083)
    const normal=f.dir(unit([sin(mid),-.119,-cos(mid)]))
    let prev,prevShade
    for(let i=0;i<=7;i++){
      const a=i*TAU/7,u=cos(a),v=sin(a)
      const ring=wet(x+radius*u*(1-.125*v),t+.065*radius*v*stretch,0)
      const shade=.815+.19*v+.5*Math.max(0,v*.92+u*.39)**5
      const next=f.dir(unit([sin(mid)+.79*cos(mid)*u,.8*v-.119,-cos(mid)+.79*sin(mid)*u]))
      if(prev){
        const glint=i===2
        f.w.emit(top,prev[0],ring,ring,M.glass,glint?0xfffefa:0xc6d3d6,
          glint?[1.34,prevShade,shade,shade]:[.96,prevShade,shade,shade],
          [0,0,.004,.004],[normal,prev[1],next,next])
      }
      prev=[ring,next];prevShade=shade
    }
  }
}

export default function cow(f,{w=size.w,h=size.h,seed=1,lite=false}={}){
  const R=w*.5,n=lite?16:32
  const positions=lite?simple:full
  const point=(t,r,y)=>[R*r*sin(t),h*y,-R*r*cos(t)]
  const foil=ink(f,lid)
  const center=[0,h*.985,0],foot=[0,0,0]
  const slopes=positions.map(([y,r],i)=>{
    if(!i)return
    const [bottom,prev]=positions[i-1]
    const slope=R*(r-prev)/((y-bottom)*h)
    const scale=1/Math.hypot(1,slope)
    return [scale,-slope*scale]
  })
  const normal=(t,[scale,ny])=>f.dir([sin(t)*scale,ny,-cos(t)*scale])
  const gloss=t=>.894+.079*cos(t)+.16*Math.max(0,cos(t*2+seed*.033+1.42))**20
  const wave=t=>.992+.0064*sin(seed*4.61+t*9)
  const crimp=t=>.963+.122*cos(t*8+seed)+.048*sin(t*11-seed)
  for(let j=0;j<n;j++){
    const angle=(j/n-.5)*TAU,b=((j+1)/n-.5)*TAU
    let p=point(angle,positions[0][1],0),q=point(b,positions[0][1],0)
    f.face(foot,q,p,p,M.plain,0x9c9790,.71)
    for(let k=1;k<positions.length;k++){
      const [height,radius,key]=positions[k]
      const a1=point(angle,radius,height),b1=point(b,radius,height)
      const A=normal(angle,slopes[k]),B=normal(b,slopes[k])
      const quad=[p,q,b1,a1].map(v=>f.at(...v))
      if(key){
        const [mat,col,uv]=ink(f,key,j/n,0,1/n,1)
        const l=gloss(angle),r=gloss(b)
        f.w.emit(...quad,mat,col,[l*.933,r*.933,r*.986,l*.986],uv,[A,B,B,A])
      }else{
        const rim=k===positions.length-1
        const shade=height<.023?.64:height<.044?.9:height<.97?.845:height<.984?.93:1
        const albedo=rim?0xbec4c8:height<.023?0xd3d1cb:0xf5f5ef
        f.w.emit(...quad,rim?M.metal:M.plain,albedo,shade,undefined,[A,B,B,A])
      }
      p=a1;q=b1
    }
    if(lite)sealFace(f,foil,[center,p,q,q],1,R)
    else{
      const a1=point(angle,.887,wave(angle)),b1=point(b,.887,wave(b))
      const l=crimp(angle),r=crimp(b)
      sealFace(f,foil,[center,a1,b1,b1],[.96,l,r,r],R)
      sealFace(f,foil,[a1,p,q,b1],[l,1.04,1.04,r],R)
    }
  }
  pullTab(f,point,n,seed,lite)
  if(!lite)condensation(f,point,n,seed)
}
