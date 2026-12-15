import { M, cos, sin, TAU, stride, tint, rng, scales } from '../math.js'
import { ink } from '../brands/print.js'
import { roundPlate, squarePlate } from './drainIron.js'

// Map exactly onto the clipped top of the casting. The keyholes are real
// sockets cut out of the mesh. No rectangular decal extends over the rim.
export function planarInk(f,points,art,rad,shade){
  const [m,c,uv]=art
  if(m!==M.sign)return f.face(...points,M.metal,c,shade)
  const p=points.map(v=>f.at(...v))
  const g=f.w.cell((p[0][0]+p[2][0])*.5,(p[0][2]+p[2][2])*.5),base=g.n
  f.w.emit(...p,m,c,shade,uv)
  for(let i=0;i<4;i++){
    const k=base+i*stride
    g.buffer[k+6]=uv[0]+uv[2]*(.5+.496*points[i][0]/rad)
    g.buffer[k+7]=uv[1]+uv[3]*(.5+.496*points[i][2]/rad)
  }
}

function casting(q,r,round,y,draw){
  const frame=round?.195:.283
  const width=.021,dx=round?.162:.148
  const split=a=>a.flatMap(v=>[v-width,v+width])
  const xx=[-frame,...split([-dx,dx]),frame]
  const zz=[-frame,...split(round?[.057]:[-.145,.145]),frame]
  for(let x=0;x<xx.length-1;x++)for(let z=0;z<zz.length-1;z++){
    const x0=xx[x],x1=xx[x+1],z0=zz[z],z1=zz[z+1]
    if(!(x%2&&z%2)){
      draw([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]])
      continue
    }
    const u=(x0+x1)/2,v=(z0+z1)/2
    const radius=round?.0095:.0126
    const socket=[]
    for(let j=0;j<8;j++){
      const t=j*TAU/8,dx=cos(t),dz=sin(t)
      const p=(d,h)=>[u+d*dx,h,v+d*dz]
      socket.push([p(width/Math.max(Math.abs(dx),Math.abs(dz)),y),
        p(radius,y),p(radius*.78,y-.005)])
    }
    for(let j=0;j<8;j++){
      const a=socket[j],b=socket[(j+1)%8]
      draw([a[0],b[0],b[1],a[1]])
      q.face(a[1],b[1],b[2],a[2],M.metal,0x40352b,[.9,1,.5,.46])
      if(j%2===0)q.face([u,y-.005,v],a[2],b[2],socket[(j+2)%8][2],M.plain,0x201913,r(.52,.71))
    }
  }
}

export default function cover(f,r,site){
  const round=(site.ordinal??Math.floor(r(0,4)))%2===0
  const n=round?28:20
  const a=round?r(-1.04,1.04):r(-.018,.018)
  const ca=cos(a),sa=sin(a)
  const q=f.child(0,0,0,a)
  const level=(x,z)=>site.ground(x*ca+z*sa,z*ca-x*sa)
  let high=0
  // Rigid iron must bridge the dished tread and not follow its chips.
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)
    if(!round||i*i+j*j<=81)high=Math.max(high,level(.034*i,.034*j))
  const y=high+.008
  const tone=r(.74,.99),iron=r()<.5?0x573623:0x463f36
  // Seeded by position so the street RNG is unchanged. Decades of wear
  // leave the lid a few millimetres below its seat ring, and the gap
  // fills with packed grit.
  const q2=rng(Math.floor(f.x*7919)^Math.floor(f.z*104729)^0x6d2b)
  const proud=q2(.003,.008),lid=y
  // About half of the old covers were never patched. They sit in the
  // stone with a soil-filled gap round the frame. Numbered covers take
  // turns, so a short run of them is not all of one kind.
  const chance=q2(),collar=site.ordinal==null?chance>=.45:(site.ordinal*5+2)%9<5
  const ring=[]
  for(let i=0;i<n;i++){
    const t=TAU*(i/n-.125),x=cos(t),z=sin(t),m=Math.max(Math.abs(x),Math.abs(z))
    const p=(rad,h)=>[rad*x,h,rad*z]
    const d=round?1:1/m
    const edge=r(.322,.338)*d,ground=level(edge*x,edge*z)
    const crumb=edge+r(.002,.005)*d
    const anchor=level(crumb*x,crumb*z)
    const grit=lid-q2(.0015,.004)
    ring.push([p(edge,ground+.00063),p(.312*d,y-.003+proud),p(.308*d,y+.001+proud),
      p(.294*d,y+.001+proud),p(.291*d,grit),p(.287*d,grit),p(.283*d,lid),p(.195/m,lid),p(crumb,anchor-.002)])
  }
  // Shoes polish the seat ring to grey iron. Its outer slope and the lid
  // edge stay rusty, and the joint holds soil rather than a dark void.
  const bands=[[M.concrete,0x5c5043,.86],[M.metal,0x4a3022,.7],[M.metal,0x625d55,1.04],
    [M.metal,0x3b3026,.6],[M.plain,0x56483a,.84],[M.metal,iron,.86]]
  // Packed soil fills the gap between the frame and the cut stone. Shared
  // normals keep the narrow strip from reading as a faceted plinth.
  const soil=(l,b,col)=>{
    const v=[l[0],b[0],b[1],l[1]]
    const out=p=>{const k=.6/Math.hypot(p[0],p[2]);return q.dir(unit3([p[0]*k,1,p[2]*k]))}
    q.w.emit(...v.map(p=>q.at(...p)),M.concrete,col,[.72,.72,.9,.9],undefined,v.map(out))
  }
  const art=ink(q,round?roundPlate:squarePlate)
  const phi=r(0,TAU),s=sin(phi),c=cos(phi)
  const draw=pts=>planarInk(q,pts,art,.283,pts.map(([x,,z])=>tone*(.992+.18*(x*s+z*c))))
  for(let i=0;i<n;i++){
    const l=ring[i],b=ring[(i+1)%n]
    // A repair collar covers the soil strip and the bed edge. The draws
    // are made either way so the plate pattern does not change.
    for(let j=0;j<bands.length;j++){
      const [m,c,h]=bands[j],col=tint(c,r(.87,1.14))
      if(j)q.face(l[j],b[j],b[j+1],l[j+1],m,col,h)
      else if(!collar)soil(l,b,col)
    }
    const old=r()<site.moisture*.61
    if(!collar)q.face(l[8],b[8],b[0],l[0],M.concrete,old?0x585737:0x493f31,[.51,.72,.89,.84])
    if(round)draw([l[6],b[6],b[7],l[7]])
    // Rust flakes erode from the inner seam, by the keyed rim. They
    // run parallel to the metal instead of forming an even orange ring.
    for(let k=0;k<4;k++){
      const u=Math.abs(sin((k+phi*81)*i+9.821*k+.59))
      if(u<.48)continue
      const t=.11+.78*((k+.13*cos(7*i))/4)
      const dot=(a,h)=>{
        const x=l[3][0]+(b[3][0]-l[3][0])*a,z=l[3][2]+(b[3][2]-l[3][2])*a
        return [x*h,y+.00125+.0006*u,z*h]
      }
      q.face(dot(t-.064,1.001),dot(t,.999),dot(t+.079,1.008),dot(t+.024,1+.025*u),
        M.metal,u<.58?0x4d3223:u<.78?0x8f451b:0x693817,[.74,.51,.71,.96])
    }
  }
  casting(q,r,round,lid,draw)
  if(collar)apron(q,q2,ring,round,n,level)
  if(round){
    // Worn locking tongue in the lower part of the cast ring.
    const h=lid+.001
    const a=[-.018,h,-.304],b=[.018,h,-.304],c=[.018,h,-.296],d=[-.018,h,-.296]
    const u=[-.014,h+.0016,-.302],v=[.014,h+.0016,-.302]
    const l=[.014,h+.0016,-.297],m=[-.014,h+.0016,-.297]
    q.face(a,b,v,u,M.metal,iron,.54)
    q.face(d,c,l,m,M.metal,iron,1.21)
    q.face(a,d,m,u,M.metal,iron,.86)
    q.face(b,c,l,v,M.metal,iron,1.12)
    q.face(u,v,l,m,M.metal,0x3f352a,.69)
  }
}

// Repair mortar trowelled round the frame and feathered over the slabs.
// Its width wanders between 5 and 15 cm and it is broken back to the stone
// in places. The edge is proud where the trowel stopped, flush elsewhere,
// and a little low in hollows that hold a broken line of dirt.
function apron(q,r,ring,round,n,level){
  const w=q.w,compact=w.compact&&!w.keepFaces
  const tone=[0x838989,0x7e8484,0x888d8c,0x7b8180][Math.floor(r(0,4))]
  const wave=()=>{
    const parts=[2,3,5,7,11,17].map(k=>[k,r(0,TAU),r(.7,1.2)/Math.sqrt(k)])
    return a=>parts.reduce((v,[k,p,s])=>v+s*sin(k*a+p),0)
  }
  const reach=wave(),relief=wave(),mottle=wave(),grain=wave()
  const breaks=Array.from({length:1+Math.floor(r(0,3))},()=>[r(0,TAU),r(.13,.32)])
  const broken=a=>breaks.reduce((v,[c,h])=>{
    const d=Math.atan2(sin(a-c),cos(a-c))/h
    return Math.max(v,d*d<1?(1-d*d)**2:0)
  },0)
  // Oil and standing water leave soft, darker blots on the cement.
  const stains=Array.from({length:1+Math.floor(r(0,3))},()=>[r(0,TAU),r(.07,.2),r(.25,.8),r(.16,.34)])
  const stain=(a,f)=>stains.reduce((v,[c,h,m,d])=>{
    const x=Math.atan2(sin(a-c),cos(a-c))/h,y=(f-m)/.32,b=x*x+y*y
    return v*(b<1?1-d*(1-b)**2:1)
  },1)
  const unit=t=>Math.max(0,Math.min(1,t))
  // Distance from the outside of the frame: the offset of a square has
  // round corners, so the mortar never forms a flap at a corner.
  const away=round?(x,z)=>Math.hypot(x,z)-.312:
    (x,z)=>Math.hypot(Math.max(Math.abs(x)-.312,0),Math.max(Math.abs(z)-.312,0))
  const split=compact?1:round?4:5,rows=[],across=[0,.3,.62,.9,1],L=across.length-1
  for(let k=0;k<n*split;k++){
    const i=Math.floor(k/split),t=k%split/split
    const A=ring[i][1],B=ring[(i+1)%n][1]
    const seat=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-.0006,A[2]+(B[2]-A[2])*t]
    const a=Math.atan2(seat[2],seat[0]),c=cos(a),s=sin(a),gone=broken(a)
    const width=(.05+.1*unit(.5+.5*reach(a)))*(1-.85*gone)*r(.9,1.08)
    let lo=Math.hypot(seat[0],seat[2]),hi=lo+width*1.5+.01
    for(let j=0;j<24;j++){
      const m=(lo+hi)/2
      if(away(m*c,m*s)<width)lo=m
      else hi=m
    }
    const x=lo*c,z=lo*s,ground=level(x,z),rho=relief(a)
    const step=.0008+.0042*unit((rho-.3)/.7)+.0015*gone
    const pts=across.map(f=>{
      if(!f)return seat
      const px=seat[0]+(x-seat[0])*f,pz=seat[2]+(z-seat[2])*f
      const top=ground+step
      return [px,f===1?top:Math.max(seat[1]+(top-seat[1])*f+.0016*sin(Math.PI*f),level(px,pz)+.0008),pz]
    })
    // Dirt settles along the edge where the trowelled mortar has worn
    // down to the slabs. A proud or flush edge stays clean.
    const dirt=unit((-rho-.15)/.6)*(.45+.55*unit(.5+.5*grain(2*a+1)))
    const light=across.map(f=>(.95+.06*mottle(a+f*1.3)+.04*grain(3*a+f*5))*stain(a,f)*
      (1-dirt*(f===1?.34:f>.8?.1:0)))
    rows.push({pts,light,c,s,gone,step,ground,x,z})
  }
  const up=q.dir([0,1,0])
  // One planar map over the whole patch. Per-quad mapping would turn the
  // narrow radial quads into a sunburst of texture seams.
  const scale=scales[M.concrete]
  const quad=(a,b,c,d,col,shade,normal=up)=>{
    const p=[a,b,c,d].map(v=>q.at(...v))
    const g=w.cell((p[0][0]+p[2][0])*.5,(p[0][2]+p[2][2])*.5),base=g.n
    if(w.emit(...p,M.concrete,col,shade,undefined,[normal,normal,normal,normal])===false)return
    for(let i=0;i<4;i++){
      g.buffer[base+i*stride+6]=p[i][0]/scale
      g.buffer[base+i*stride+7]=p[i][2]/scale
    }
  }
  const lift=(v,h)=>[v[0],v[1]+h,v[2]]
  const spot=(e,f,t,g)=>{
    let j=0
    while(j<L-1&&g>=across[j+1])j++
    const u=(g-across[j])/(across[j+1]-across[j])
    return mixed(mixed(e.pts[j],f.pts[j],t),mixed(e.pts[j+1],f.pts[j+1],t),u)
  }
  w.intact(()=>{
    for(let k=0;k<rows.length;k++){
      const e=rows[k],f=rows[(k+1)%rows.length],col=tint(tone,.98+.03*sin(k*1.7))
      if(compact){
        quad(e.pts[L],f.pts[L],f.pts[0],e.pts[0],col,[e.light[L],f.light[L],f.light[0],e.light[0]])
        continue
      }
      for(let j=0;j<L;j++)
        quad(e.pts[j+1],f.pts[j+1],f.pts[j],e.pts[j],col,[e.light[j+1],f.light[j+1],f.light[j],e.light[j]])
      // Only a proud edge shows a step face.
      if(Math.max(e.step,f.step)<.0015)continue
      const broke=Math.max(e.gone,f.gone)>.3
      quad([e.x+e.c*.0012,e.ground+.0003,e.z+e.s*.0012],[f.x+f.c*.0012,f.ground+.0003,f.z+f.s*.0012],
        f.pts[L],e.pts[L],tint(col,broke?.9:.98),broke?.8:.93,q.dir(unit3([e.c,1.3,e.s])))
    }
  })
  if(compact)return
  w.detail(1,()=>{
    // Hairline cracks start at the iron, where the frame moves under load.
    for(let j=0,count=3+Math.floor(r(0,3));j<count;j++){
      const k=Math.floor(r(0,rows.length)),e=rows[k],f=rows[(k+1)%rows.length]
      const tx=-e.s,tz=e.c,t0=r(0,1),drift=r(-.25,.25)
      let last
      for(let i=0;i<=6;i++){
        const g=i/6*.97
        const p=lift(spot(e,f,Math.max(0,Math.min(1,t0+drift*g+r(-.08,.08))),g),.0005)
        const h=(1-g)*.0009+.0005
        const edge=[[p[0]+tx*h,p[1],p[2]+tz*h],[p[0]-tx*h,p[1],p[2]-tz*h]]
        if(last)quad(last[0],last[1],edge[1],edge[0],0x4d4c47,.9)
        last=edge
      }
    }
  })
  w.detail(2,()=>{
    // Sand and aggregate exposed by wear, as small flecks on the surface.
    const flecks=[0xaeafaa,0x5b5e5b,0x8f897e,0x737673,0x434543,0x9c9d98]
    for(let i=0;i<260;i++){
      const k=Math.floor(r(0,rows.length)),e=rows[k],f=rows[(k+1)%rows.length]
      const p=lift(spot(e,f,r(0,1),r(0,.97)),.0004)
      const size=r(.0014,.0042),R=[e.c*size,0,e.s*size],T=[-e.s*size,0,e.c*size]
      const at=(v,k)=>[p[0]+v[0]*k,p[1],p[2]+v[2]*k]
      quad(at(R,1),at(T,1),at(R,-1),at(T,-1),flecks[i%6],r(.92,1.06))
    }
  })
}

const mixed=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const unit3=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)}
