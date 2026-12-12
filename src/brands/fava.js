import { M, clamp, sin, cos, TAU, rng, tint, mix } from '../math.js'
import { card, ink } from './print.js'
import { front, rear } from './favaInk.js'

// Chongqing Jinyun, 185 g. In both contemporary references the beans on the
// front are printed on opaque metallised film. Only a torn pouch exposes food.
export const size={w:.136,h:.196,d:.052}
const label=card('fava/front','蝶花牌怪味胡豆',336,504,front,0xc41114)
const back=card('fava/back','蝶花牌怪味胡豆配料',236,354,rear,0xd70911)

// From bottom edge to folded gusset, contents, neck, heat weld and punched tab.
// The two sides are pinched along the same edge, not two overlapping panels.
const sealed=[
  [0,.992,.021],[.046,.978,.115],[.116,.899,.706],
  [.194,.884,.95],[.345,.884,1],[.489,.879,.963],[.587,.896,.934],
  [.703,.915,.805],[.801,.939,.485],[.835,.969,.182],
  [.856,.986,.039],[.922,.999,.022],[.937,1,.022],[.952,1,.022],
  [.982,.999,.021],[1,1,.019]
]
const torn=[...sealed.slice(0,8),[.798,.934,.635],[.837,.954,.469],
  [.914,.947,.449],[.955,.956,.447],[1,.965,.473]]
const us=[0,.057,.117,.197,.321,.432,.478,.5,.522,.591,.686,.811,.915,.961,1]
const coarse=[0,.129,.478,.522,.87,1]

// Seat each bean on the actual folded inner skin. Interpolate the two
// triangles of a face, in the same winding as render/geometry.js.
function surface(grid,x,y,side){
  for(let j=grid.length-1;j>0;j--){
    const row=grid[j],prev=grid[j-1]
    for(let i=1;i<row.length;i++){
      const a=prev[i-1],b=prev[i],c=row[i],d=row[i-1]
      for(const [p,q,r] of (side>0?[[b,a,d],[b,d,c]]:[[a,b,c],[a,c,d]])){
        const dx=q[0]-p[0],dy=q[1]-p[1],ex=r[0]-p[0],ey=r[1]-p[1]
        const det=dx*ey-ex*dy
        if(Math.abs(det)<1e-11)continue
        const xx=x-p[0],yy=y-p[1]
        const u=(xx*ey-yy*ex)/det,v=(yy*dx-xx*dy)/det
        if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)return p[2]+u*(q[2]-p[2])+v*(r[2]-p[2])
      }
    }
  }
  return side*.006
}
function beans(f,at,w,h,d,r,liners){
  // Broken grains, a dark cleft and irregular lobes of burnt sugar. The
  // smaller one has rolled away from the torn edge, partially out of sight.
  const pieces=[
    [-.222,.913,.081,.04,.714,0xc96b27],
    [-.052,.893,.063,.031,-.949,0x9f501d],
    [.155,.932,.063,.027,-1.075,0xd47827]
  ]
  const n=8
  for(const [index,[u,v,rx,ry,angle,col]] of pieces.entries()){
    const roll=angle+r(-.14,.14),cs=cos(roll),sn=sin(roll)
    const x=w*(u+r(-.006,.006)),y=h*(v+r(-.005,.005)),tip=r(-.28,.28)
    let near=-Infinity,far=Infinity
    const points=[]
    for(const [l,m] of [[-1,0],[-.691,.71],[-.204,1],[.33,.923],[.81,.57],[1,0]]){
      const row=[]
      for(let i=0;i<(m?n:1);i++){
        const a=i*TAU/n+tip+.064*l,split=i===6?.69:1
        const scale=m*r(.87,1.076)*split
        const xx=rx*cos(a)*scale,yy=ry*(l+m*r(-.079,.079))
        const px=x+w*(xx*cs-yy*sn*1.441),py=y+h*(yy*cs+xx*sn/1.441)
        const front=surface(liners[0],px,py,-1),back=surface(liners[1],px,py,1)
        const depth=.13*d*sin(a)*scale
        near=Math.max(near,front-depth)
        far=Math.min(far,back-depth)
        row.push({px,py,depth,front,back})
      }
      points.push(row)
    }
    const shape=points.map(row=>row.map(({px,py,depth,front,back})=>{
      const z=clamp(depth+Math.max(far,near),front+.001*d,back)
      return at(px,py,z)
    }))
    for(let j=1;j<shape.length;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,prev=shape[j-1],row=shape[j]
      const a=prev[i]||prev[0],b=prev[k]||prev[0],c=row[k]||row[0],e=row[i]||row[0]
      const seam=(i===6||i===5)&&j>1&&j<5
      const color=tint(col,r(.84,1.32)*(seam?.59:j===1?.73:1))
      // Always put the isolated tip opposite a non-zero triangle edge.
      if(prev.length===1)f.face(e,c,a,a,M.bark,color,.82)
      else f.face(a,b,c,e,M.bark,color,[.84,.95,1.07,.97])
      if((j===3||j===4)&&i>=4){
        // A small embedded crystal, near one of the triangular facets.
        const grain=(u,v)=>a.map((p,m)=>p+(b[m]-p)*u+(c[m]-p)*v+(m===1?.000065:0))
        const u=r(.09,.39),v=r(.11,.22),width=i%3===0?.295:.194
        const sugar=seam?0x8a3310:(i+index+j)%3?0xe5a947:0xf0cf84
        f.face(grain(u,v),grain(u+width,v),grain(u+.124,v+.21),grain(u+.124,v+.21),M.cloth,sugar)
      }
    }
  }
}

// Four small folded triangles turn a rectangular opening into an octagon
// on the low-cost back-row pouches. The hole goes all the way through.
function lightPunch(f,a,b){
 const edge=[]
 for(const g of [a,b]){
   const ring=[g[4][2].p,g[4][3].p,g[5][3].p,g[5][2].p]
   const rim=[]
   const between=(p,q)=>p.map((v,j)=>mix(v,q[j],.293))
   for(let i=0;i<4;i++){
     const p=ring[i],e=between(p,ring[(i+3)%4]),t=between(p,ring[(i+1)%4])
     f.face(p,e,t,t,M.plain,0xc7110e)
     rim.push(e,t)
   }
   edge.push(rim)
 }
 for(let j=0;j<8;j++){
   const k=(j+1)%8
   f.face(edge[0][j],edge[0][k],edge[1][k],edge[1][j],M.glass,0xd29245,.76)
 }
}
// f is the centre of the footprint. flat lays the back on a tabletop and
// points the mouth towards local +z. Width and height still refer to print.
export default function fava(f,options={}){
  const {w=size.w,h=size.h,d=size.d,seed=1,lite=false,empty=false,flat=false,variant}=options
  const open=variant==='open'||empty
  const hang=variant==='hang'
  const r=rng((seed|0)^0x5ea8b9)
  const phase=r(0,TAU),crush=r(-.045,.041),lean=r(-.014,.014)
  const at=flat?(x,y,z)=>[x,d*.5-z,y-h*.5]:(x,y,z)=>[x,y,z]
  const shape=open?torn:sealed
  const rows=lite?(open?[0,2,4,7,9,10,12]:[0,2,4,7,11,13,15]).map(i=>shape[i]):shape
  const cols=lite?coarse:us
  const nx=cols.length-1,ny=rows.length-1
  const punch=!lite&&!open
  const sides=[]
  const shoulders=sin(phase*3.76)*.081
  const slouch=hang||open?0:r(.001,.033)
  const tilt=hang||open?0:r(-.017,.017)
  const topEdge=t=>slouch+Math.abs(tilt)-tilt*t
  const crimpZ=(v,t)=>{
    const base=(hang?0:shoulders*(v-.55))+.028*sin(phase*2+t*4)
    return v>.798?(hang?Math.min(1,(1-v)*14):1)*base:0
  }
  const filmFactor=open?.865:1
  for(const s of [-1,1]){
    const grid=[]
    sides.push(grid)
    for(let j=0;j<=ny;j++){
      const [v,span,bulge]=rows[j],top=j===ny
      const row=[]
      grid.push(row)
      for(let i=0;i<=nx;i++){
        const u=cols[i],t=2*u-1,a=Math.abs(t)
        // Shift the four corner vertices of the pierced square to an octagon.
        const corner=punch&&Math.abs(i-7)===1&&Math.abs(j-12)===1
        const tx=corner?t*.707:t,ty=corner?.937+.707*(v-.937):v
        const side=a>.74
        const crumple=mix(sin(phase+u*13.75+v*16)+.32*sin(u*24.55+phase-v*7.5),
          sin(phase+i*1.68+v*17)+.42*sin(i*4.29+2*phase-v*7.5),a*.62)
        const end=v<.13||v>.814
        const fold=bulge*(1-a*.38)*(.031*crumple+.061*sin(u*21.7+phase)*sin(v*7.8))
        const warp=sin(v*6.5+phase)*crush*(.33+.68*a)+.041*crumple*a
        const slip=(v-.24)*lean*bulge
        const x=.5*w*clamp(tx*(span+warp*bulge)+slip+.037*(tx-tx**3)*bulge,-1,1)
        let y=ty
        if(top){
          if(open)y-=i===7?0:r(.003,.028)
          else if(!hang)y-=.0044*(1+sin(i*1.61+phase))
        }else if(j===0){
          // Seated packets load the central part of the crimp onto the wood.
          if(!hang)y+=Math.max(0,a-.59)*(.016+.013*sin(phase+i))
        }else y+=bulge*(.006*crumple+.011*t*sin(phase+j))
        if(!open)y*=1-topEdge(t)
        let l=.02+(bulge-.02)*Math.sqrt(Math.max(.012,1-a**3.2))
        l*=1+fold*1.62+(side?.138*crumple*bulge:0)
        // A real pinch across the side seam at the break in the foil.
        if(t>.87)l*=1-.35*Math.exp(-((v-.38)**2)/.009)
        const z0=crimpZ(v,t)+.112*sin(u*21.43+phase)*bulge*a+.083*sin(14*v+phase)*bulge
        if(open&&v>.852)l*=1-clamp((v-.858)*6.4)*(.216+.34*t*t+.28*sin(phase+u*6.8))
        let z=clamp(z0+s*Math.max(.008,l),-1,1)
        if(j===(lite?2:4)&&i>nx*.26&&i<nx*.74)z=s
        if(hang&&top)z=s*.009
        if(open&&top)z*=1+.101*sin(phase*.8+9*t+2*s)
        const p=at(x,h*clamp(y),d*.5*z)
        const light=clamp((end?.973:1.016)-.21*a**6+crumple*(side?.081:.039)
          +.08*cos(v*21+phase)*a,.67,1.21)
        row.push({p,light})
        if(!i||!j||lite&&!open&&i===3&&j===5||punch&&(i===7||i===8)&&(j===12||j===13))continue
        const prev=grid[j-1]
        const face=s===-1?[prev[i-1],prev[i],row[i],row[i-1]]:[prev[i],prev[i-1],row[i-1],row[i]]
        const v0=rows[j-1][0]
        const [m,c,uv]=ink(f,s===-1?label:back,s===-1?cols[i-1]:1-u,v0*filmFactor,u-cols[i-1],(v-v0)*filmFactor)
        f.face(...face.map(k=>k.p),m,c,face.map(k=>k.light),uv)
      }
    }
  }
  const [a,b]=sides
  function edge(i,j,k,l,col){
    f.face(a[j][i].p,b[j][i].p,b[l][k].p,a[l][k].p,M.glass,col,.81)
  }
  for(let i=0;i<nx;i++){
    edge(i,0,i+1,0,0x941513)
    if(!open)edge(i,ny,i+1,ny,0xc21b0c)
  }
  for(let j=0;j<ny;j++){
    const dye=rows[j][0]>.84||rows[j][0]<.11?0xb32414:0xa2761a
    edge(0,j,0,j+1,dye)
    edge(nx,j,nx,j+1,dye)
  }
  if(punch){
    const cut=[[6,11],[7,11],[8,11],[8,12],[8,13],[7,13],[6,13],[6,12]]
    for(let i=0;i<8;i++)edge(...cut[i],...cut[(i+1)%8],0xd29156)
  }
  if(lite&&!open)lightPunch(f,a,b)
  if(open){
    const depth=lite?1:3,liners=[]
    for(const [k,grid] of sides.entries()){
      const sign=k===0?-1:1
      const lining=[]
      liners.push(lining)
      for(let j=ny-depth;j<=ny;j++){
        const row=[]
        for(let i=0;i<=nx;i++){
          const p=grid[j][i].p
          const q=flat?[p[0],p[2]+h*.5,d*.5-p[1]]:p.slice()
          q[2]-=sign*d*.007
          row.push(q)
        }
        lining.push(row)
      }
      for(let i=0;i<nx;i++){
        for(let j=0;j<depth;j++){
          const u=lining[j],v=lining[j+1],l=.34+.56*j/depth
          // A fold must be split along the same diagonal on both layers,
          // otherwise a warped quad from the print pokes through its lining.
          const x=i+k,y=i+1-k
          f.face(at(...u[x]),at(...u[y]),at(...v[y]),at(...v[x]),
            M.metal,0xdac8a6,[l,l,l+.17,l+.14])
        }
        const lip=lining[depth]
        f.face(grid[ny][i].p,grid[ny][i+1].p,at(...lip[i+1]),at(...lip[i]),M.glass,0xe8d3b6,1.08)
      }
    }
    for(let i=0;i<nx;i++){
      const j=ny-depth
      f.face(a[j][i].p,b[j][i].p,b[j][i+1].p,a[j][i+1].p,M.bark,
        empty?0x4a3c32:i%3===0?0x371509:0x452114,[.54,.37,.38,.624])
    }
    if(!empty&&!lite)beans(f,at,w,h,d,r,liners)
  }
}
