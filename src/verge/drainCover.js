import { M, cos, sin, TAU, stride, tint } from '../math.js'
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
  const tone=r(.83,1.09),iron=r()<.5?0x554737:0x50504a
  const ring=[]
  for(let i=0;i<n;i++){
    const t=TAU*(i/n-.125),x=cos(t),z=sin(t),m=Math.max(Math.abs(x),Math.abs(z))
    const p=(rad,h)=>[rad*x,h,rad*z]
    const d=round?1:1/m
    const edge=r(.322,.338)*d,ground=level(edge*x,edge*z)
    const crumb=edge+r(.002,.005)*d
    const anchor=level(crumb*x,crumb*z)
    ring.push([p(edge,ground+.00063),p(.312*d,y-.003),p(.308*d,y+.001),
      p(.294*d,y+.001),p(.291*d,y-.005),p(.287*d,y-.005),p(.283*d,y),p(.195/m,y),p(crumb,anchor-.002)])
  }
  const bands=[[M.concrete,0x716759,.89],[M.metal,iron,.73],[M.metal,iron,1.27],
    [M.metal,0x342a21,.57],[M.plain,0x261d18,.62],[M.metal,iron,.92]]
  const art=ink(q,round?roundPlate:squarePlate)
  const phi=r(0,TAU),s=sin(phi),c=cos(phi)
  const draw=pts=>planarInk(q,pts,art,.283,pts.map(([x,,z])=>tone*(.992+.18*(x*s+z*c))))
  for(let i=0;i<n;i++){
    const l=ring[i],b=ring[(i+1)%n]
    for(let j=0;j<bands.length;j++){
      const [m,c,h]=bands[j]
      q.face(l[j],b[j],b[j+1],l[j+1],m,tint(c,r(.87,1.14)),h)
    }
    // The mortar bed is tucked 2 mm into the weathered stone along a
    // second, irregular edge. Higher iron stays rigid above that joint.
    const old=r()<site.moisture*.61
    q.face(l[8],b[8],b[0],l[0],M.concrete,old?0x585737:0x493f31,[.51,.72,.89,.84])
    if(round)draw([l[6],b[6],b[7],l[7]])
  }
  casting(q,r,round,y,draw)
  if(round){
    // Worn locking tongue in the lower part of the cast ring.
    const h=y+.001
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
