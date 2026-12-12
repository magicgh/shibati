import {M, rng, sin, cos, tint, abs, min, floor, unit, sub, cross, smooth, mix} from './math.js'
import { southBankLights } from './skyline/waterfront.js'

// Origin on the Yuzhong waterline. x runs along the river, z points to Nan'an.
// The long UV axis follows the current, the short one crosses it.
const WATER = M.river
const tar=0x292e2d, iron=0x535b58, red=0xa04432, linen=0xddd6be

function current(f,r){
  // Wide silty streaks across the channel. Adjacent patches share points, UVs
  // and shading even at the slight intersecting swell near the moorings.
  const nz=[0,7,15,24,35,47,61,80,109,155,214,290,366,433,505,558,600]
  let last
  for(const z of nz){
    const row=[]
    for(let i=0;i<=20;i++){
      const x=-440+i*44, d=min(1,z/20,(600-z)/20)
      const h=d*(.041*sin(x*.065+z*.19)+.035*cos(z*.26-x*.04)+r(-.046,.046))
      const light=.83+.11*sin(x*.01+z*.093)+r(-.112,.063)-.21*(1-d)
      const dz=d*1.93*(1.18*sin(x*.129+z*.018)+.84*cos(x*.046+z*.073))
      const dx=i&&i<20?8.1*sin(x*.066+z*.052)+1.55*cos(z*.145):0
      row.push({p:[x+dx,h,z+dz],s:light,z})
      if(i&&last){
        const a=last[i-1],b=last[i],c=row[i],e=row[i-1]
        // Across the current, sample the fine streaks of the water surface.
        // A long, skewed wavelength suppresses repeated vertical columns.
        const u=.68*a.z,v=x*.019
        f.face(b.p,c.p,e.p,a.p,WATER,0x6e7255,[b.s,c.s,e.s,a.s],[u,v,.68*(z-a.z),-44*.019])
      }
    }
    last=row
  }
  for(let i=0;i<124;i++){
    const x=r(-400,400),z=11+r()**2*547,l=r(3,19),w=r(.14,.84)
    const drift=r(-.12,.12)*l
    f.face([x,.16,z],[x+l,.18,z+drift],[x+.82*l,.177,z+drift+w*.78],[x-.03*l,.136,z+w],
      WATER,i%4?0x999978:0xbabcab,.93,[x/17,z/2.3,l/17,w/2.3])
  }
}

// A broken flood line. Each strip shares the edge above it.
function shore(f,r,near){
  let prev
  const N=near?60:40
  for(let i=0;i<=N;i++){
    const x=880*i/N-440
    const e=near?3.8+1.8*sin(x*.033)+r(-.74,1.36):592+6.1*sin(x*.021)+r(-2.6,1.5)
    const row=near?
      [[x,-1,e+4],[x,.79,e+1.8],[x,1.28,e],[x,2.48,1.17],[x,5.16,.46],[x,5.2,0]]:
      [[x,-1,e-6],[x,1,e],[x,4.3,e+6],[x,12,615],[x,13,629],[x,23+r(0,2),645]]
    if(i){
      const colors=near?[0x423e36,0x615345,0x81705e,0x928575,0x978b76]:[0x73624e,0x947a5a,0x927d62,0xa2a29b,0x677054]
      for(let j=0;j<5;j++){
        const a=prev[j],b=row[j],c=row[j+1],d=prev[j+1]
        const mat=near?(j===3?M.block:M.stone):M.detail
        f.face(a,b,c,d,mat,colors[j],r(.88,1.05),near?undefined:[x*.018,j*.33,22*.018,.33])
      }
      if(near){
        // Raised joints and irregular rainwater tracks on stone revetments.
        const h=r(.88,2.1),a=1.17-(h/2.68)*.71
        f.face([x-.45,2.48,1.2],[x,2.48,1.2],[x,2.48+h,a+.03],[x-.17,2.48+h,a+.03],M.stone,0x645846,.9)
      }
    }
    prev=row
  }
  if(!near)return
  for(let i=0;i<33;i++){
    const x=r(-429,429)
    if(abs(x+13)<12)continue
    const z=4.5+1.8*sin(x*.033)+r(-.7,1.65),y=r(.15,.96),w=r(.45,2.6)
    const col=tint(0x6e6150,r(.69,1.18))
    const a=[x-w,y,z],b=[x+.72*w,y+.25,z-.34],c=[x+w*.21,y+.18,z+1.07]
    f.face(a,b,c,c,M.stone,col)
    f.face(c,b,[x+w,-.35,z+1],[x+.43*w,-.35,z+1.88],M.stone,col,.77)
    f.face(a,c,[x+.43*w,-.35,z+1.88],[x-1.21*w,-.35,z+.31],M.stone,col,.92)
  }
}

function nanshan(f,r){
  // Three independently undulating ridges. Their bases interpenetrate
  // behind the waterfront, avoiding a cut-out silhouette at a high viewpoint.
  const ends=[]
  for(let j=0;j<3;j++){
    const base=[638,713,834][j],h=[56,96,146][j],col=[0x44533b,0x4e6861,0x718783][j]
    const n=[96,80,110][j]
    const rows=[]
    for(let i=0;i<=n;i++){
      const x=880*i/n-440, a=x+j*92
      const level=.93+.108*sin(.011*a)+.049*cos(.031*a)+.014*sin(.073*a)+r(-.009,.009)
      const crest=h*mix(level,.883+.017*x/440,smooth(378,440,abs(x)))
      const z=base+6.2*sin(.026*a)+r(-2.1,2.1)
      const spur=.53+.09*sin(.025*a)+.033*cos(.14*a)
      const row=[[x,0,base],[x,crest*spur,z+53],[x,crest,z+112]]
      const shade=[.68,.81+.081*sin(a*.065)+r(-.052,.046),.95+r(-.056,.04)]
      rows.push({row,shade})
    }
    ends.push([rows[0].row[2],rows[n].row[2]])
    // A continuous normal field avoids long triangles lighting up like cliffs.
    rows.forEach(({row},i)=>{
      rows[i].normals=row.map((_,k)=>{
        const right=rows[min(n,i+1)].row[k],left=rows[Math.max(0,i-1)].row[k]
        return f.dir(unit(cross(sub(row[min(2,k+1)],row[Math.max(0,k-1)]),sub(right,left))))
      })
    })
    for(let i=1;i<=n;i++){
      const a=rows[i-1],b=rows[i]
      for(let k=0;k<2;k++){
        const p=[a.row[k],b.row[k],b.row[k+1],a.row[k+1]]
        const s=[a.shade[k],b.shade[k],b.shade[k+1],a.shade[k+1]]
        const normals=[a.normals[k],b.normals[k],b.normals[k+1],a.normals[k+1]]
        f.w.emit(...p.map(q=>f.at(...q)),M.detail,col,s,[p[0][0]/57,k*.76,880/n/57,.76],normals)
      }
    }
  }
  // Extend both vanishing lines with two narrow, overlapping silhouettes.
  // From Yuzhong the upstream/downstream reaches recede behind these spurs.
  for(const side of [-1,1]){
    for(let j=0;j<2;j++){
      const [,cap,depth]=ends[2-j][side===1?1:0]
      let prev
      for(let k=0;k<=56;k++){
        const z=k*depth/56, t=smooth(.66,1,k/56)
        const height=z*mix((j?.091:.143)*(1+.093*sin(z*.018+side+j)+.019*sin(z*.065+j)+r(-.008,.008)),cap/depth,t)
        const x=side*(440-j*(1-t)*(3.6+3.1*sin(z*.031+side)))
        const a=[x,-.38,z],b=[x,height,z]
        if(prev)f.face(prev.a,a,b,prev.b,M.detail,j?0x6b7564:0x81908b,
          [.8,.8,.95,.95],[z/66,.09,.272,1.3])
        prev={a,b}
      }
    }
  }
  // Riverside road cuts across the slope. Short slabs climb up behind it.
  f.box(0,13.2,623,880,1.1,13,M.concrete,0xa6a293,.89,4)
  f.panel(0,13.82,616.43,880,.4,M.plain,0xbcb8a7)
  f.panel(0,12.72,616.42,880,.61,M.plain,0x5e5f59)
  for(let i=0;i<44;i++){
    const x=i*20-430
    f.panel(x,12.44,616.31,1.4,1.95,M.concrete,0xaca596)
    if(i%2===0)f.panel(x,14.11,616.4,1.6,.43,M.light,0xffc577,.78)
  }
  const plots=[]
  for(let j=0;j<2;j++){
    for(let i=0;i<25;i++){
      const x=i*34-409+r(-4,4),z=j*53+650+r(1,11)
      const h=r(13,27)+8*j,y=12+12*j,w=r(12,31)
      if(sin(x*.037+j)>.74)continue
      const p=f.child(x,y,z,r(-.35,.35))
      plots.push({p,x,w,h,row:j})
      const color=tint([0xa49789,0xc4b8a8,0xcbb5a2,0xa6a5a0,0xb1ac98][i%5],r(.85,1.04))
      p.box(0,(h-y)/2,0,w,h+y,12,M.skyline,color,1,4)
      p.box(0,h+.47,0,w+.56,1,12.5,M.concrete,0x79766c,.97,5)
      if(i%3===0)p.box(w*.15,h+1.97,0,6,2.4,5,M.skyline,0xb9b5a7,1,5)
    }
  }
  southBankLights(f,plots)
  for(let i=0;i<62;i++){
    const x=-424+i*13.85+r(-1.8,1.8),z=r(625,629),w=r(5,10),h=r(19,25)
    const col=tint(0x405340,r(.86,1.25))
    f.face([x-w,13,z+4],[x+w,13,z+5],[x+w*.69,h-3,z],[x-.29*w,h+r(-4,-2),z],M.detail,col,[.71,.76,1,.91])
    f.panel(x,h-4.6,z-.34,w*2.54,12.5,M.ivy,0x66814e,.91,[0,0,1,1])
  }
}

function landing(f){
  // Buttressed landing stairs and an approach platform above high water.
  const p=f.child(-13,0,0)
  p.box(0,2.44,2.3,12,5.52,4.6,M.block,0x958771,1,4)
  for(let k=0;k<25;k++){
    const z=4.6+k*.44,y=5.2-.22*k
    p.floor(0,y,z+.22,10,.44,M.stone,0xa1927a,k%4?.95:1)
    p.panel(0,y-.11,z+.44,10,.22,M.stone,0x796c5a,.91)
  }
  for(const s of [-1,1]){
    const x=s*5.5
    p.face([x-.5,5.48,4.6],[x+.5,5.48,4.6],[x+.5,.21,15.6],[x-.5,.21,15.6],M.block,0x8f806c)
    for(const dx of [-.5,.5]){
      p.face([x+dx,-.4,4.6],[x+dx,-.4,15.6],[x+dx,.21,15.6],[x+dx,5.48,4.6],M.block,0x857967)
    }
    p.box(x,5.63,2.28,.8,.9,4.56,M.block,0x937e63,1,4)
    p.bar([x,5.97,3.1],[x,6.39,3.1],.21,M.metal,tar,6,.27,2)
  }
  // Sloping steel gangway with upper chord, kick strip and alternating webs.
  const b=p.child(0,0,5),length=32
  const deck=z=>5.205-3.5*z/length
  const at=(x,z,h=0)=>[x,deck(z)+h,z]
  b.face(at(-1.39,0),at(1.39,0),at(1.39,length),at(-1.39,length),M.plank,0x887766)
  for(const s of [-1,1]){
    const x=s*1.39
    for(const [h,t] of [[0,-.3],[1.25,1.1],[.77,.71]]){
      b.face(at(x,0,h),at(x,length,h),at(x,length,t),at(x,0,t),M.metal,0x776047)
    }
    b.bar(at(x,length),at(x,length,1.25),.06,M.metal,iron,3)
    for(let k=0;k<14;k++){
      const a=k*length/14,c=(k+1)*length/14
      b.bar(at(x,a),at(x,a,1.25),.06,M.metal,iron,3)
      b.face(at(x,a,k%2?0:1.25),at(x,a+.15,k%2?0:1.25),at(x,c,k%2?1.25:0),at(x,c-.15,k%2?1.25:0),M.metal,iron)
    }
  }
}

// Welded chine and raised bow, bottom below the water. The x axis of each
// local boat runs stern to bow.
function hull(p,length,width,h,color){
  const L=length/2,w=width/2
  const stations=[[-L,.76,0],[-L*.87,1,0],[L*.68,1,0],[L*.9,.68,.28],[L,.12,.73]]
  ripple(p,stations,w*.87)
  let prev
  for(const [x,k,rise] of stations){
    const W=w*k,t=h+rise
    const row=[[x+.03,-.45,-W*.81],[x,.4,-W*.93],[x,t-.17,-W],[x,t,-W],
      [x,t,W],[x,t-.17,W],[x,.4,W*.93],[x+.03,-.45,W*.81]]
    if(prev)for(let i=0;i<7;i++){
      const col=[red,color,linen,0x7c7262,linen,color,red][i]
      p.face(prev[i],row[i],row[i+1],prev[i+1],M.metal,col,i===3?1:.86)
    }
    if(x===-L||x===L)p.face(row[0],row[7],row[4],row[3],M.metal,color,.84)
    prev=row
  }
}

// Split the reflected boot stripe at the edges of the wake. A low ripple
// crosses the main surface at the troughs rather than hovering over the crest.
function ripple(p,stations,half){
  const r=rng(1558+floor(half*100))
  for(const side of [-1,1]){
    for(let i=1;i<stations.length;i++){
      const [x,k]=stations[i-1],[X,K]=stations[i]
      const z=k*half*side,Z=K*half*side
      p.face([x,.119,z-.25*side],[X,.119,Z-.25*side],[X,.096,Z+.45*side],[x,.096,z+.34*side],
        M.plain,0x35403e,[.68,.68,1.1,1.16])
      const n=Math.ceil((X-x)/4.6)
      for(let j=0;j<n;j++){
        const a=(j+r(0,.29))/n,b=(j+r(.68,1.04))/n
        const u=x+(X-x)*a,v=x+(X-x)*b,d=r(.42,1.66)*side
        const A=z+(Z-z)*a+d,B=z+(Z-z)*b+d*.93
        p.face([u,.075,A],[v,.062,B],[v-.47,.054,B+.19*side],[u+.24,.075,A+.28*side],
          M.plain,0x677370,[.75,.93,1.18,1.12])
      }
    }
  }
}

// The float has a pair of working gates, stanchions and split-colour life rings.
function gate(p,x,y,z,w){
  p.panel(x,y+1.08,z,w,2.16,M.metal,0x475451)
  p.panel(x,y+1.07,z-.04,w-.21,2.08,M.plain,0x242b28)
  p.panel(x-w*.18,y+1.04,z-.07,w*.54,2.05,M.metal,0x879489,.91)
  p.panel(x-w*.18,y+1.54,z-.08,w*.38,.76,M.plain,0x363b35)
  p.panel(x+w*.013,y+1.02,z-.09,.18,.052,M.plain,linen)
}
function ring(p,x,y,z){
  const point=(a,r)=>[x+r*cos(a),y+r*sin(a),z]
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6
    p.face(point(a,.43),point(b,.43),point(b,.25),point(a,.25),M.plain,i%3?0xcf452b:0xd0c4ae,.97)
  }
}
function rail(p,x1,x2,y,z,n){
  for(const h of [.53,1.04])p.panel((x1+x2)*.5,y+h,z,x2-x1,.063,M.metal,linen)
  for(let i=0;i<=n;i++)p.panel(x1+i*(x2-x1)/n,y+.535,z,.059,1.07,M.metal,linen)
}

function cabin(p,x,y,w,h,d,col){
  p.box(x,y+h*.5,0,w,h,d,M.metal,col,1,4)
  p.box(x,y+h+.11,0,w+.6,.22,d+.62,M.metal,0x58615e,1,4)
  for(const s of [-1,1]){
    p.panel(x,y+h*.73,s*(d*.5+.02),w-.51,h*.34,M.plain,0x243133)
    p.panel(x,y+.29,s*(d*.5+.03),w,.23,M.metal,0x415959)
    const n=Math.ceil(w/1.39)
    for(let i=1;i<n;i++){
      const a=x-w/2+w*i/n
      p.panel(a,y+h*.73,s*(d*.5+.06),.13,h*.35,M.plain,col)
      if(i%5===0)p.panel(a-.63,y+h*.73,s*(d*.5+.055),.92,h*.29,M.night,0xd6b57c,.71)
    }
    const a=x+s*(w*.5+.02)
    p.face([a,y+h*.56,-d*.39],[a,y+h*.56,d*.39],[a,y+h*.9,d*.39],[a,y+h*.9,-d*.39],M.plain,0x253535)
  }
}

function pontoon(f){
  const p=f.child(-11,0,42)
  ripple(p,[[-25,1],[25,1]],6)
  p.box(0,.59,0,50,2.23,12,M.metal,0x373735,.95,4)
  p.panel(0,.33,-6.02,50,.37,M.metal,red)
  p.panel(0,1.48,-6.02,50,.19,M.metal,linen)
  cabin(p,5,1.71,26,3.26,7.35,0xb9b8aa)
  cabin(p,8,5.18,13.56,2.72,6.43,0xd3cbb3)
  gate(p,-2,1.71,-3.78,1.98)
  gate(p,15.7,1.71,-3.78,1.6)
  ring(p,.1,2.77,-3.85)
  ring(p,13.8,2.77,-3.85)
  rail(p,-24,-4,1.7,-5.74,7)
  rail(p,.1,24,1.7,-5.74,8)
  rail(p,.2,15.9,5.19,-3.79,6)
  p.floor(5,1.727,-3.88,26.4,.51,M.metal,0x3d463f,.74)
  p.floor(-14,1.723,0,13.5,8,M.metal,0x464845,.73)
  for(const s of [-1,1]){
    const x=s*21
    p.box(x,1.98,0,.42,.59,11.6,M.metal,tar)
    p.wire([x,2.3,-5],[s*32,5.59,-41.6],1.86,.067,tar,7)
    p.bar([s*32,4.68,-41.6],[s*32,5.63,-41.6],.25,M.metal,tar,6,.34,2)
    for(const d of [2,6]){
      p.bar([s*d-14,1.69,-4],[s*d-14,4.6,-4],.077,M.metal,iron,4)
      p.bar([s*d-14,1.69,4],[s*d-14,4.6,4],.077,M.metal,iron,4)
    }
  }
  p.box(-14,4.74,0,14,.27,8.9,M.metal,0x8a5040)
  for(let i=0;i<9;i++){
    const x=5*i-20
    p.bar([x,.88,-5.86],[x,.88,-6.37],.49,M.plain,tar,6,.49,2)
    p.panel(x,.88,-6.4,.46,.43,M.plain,0x515149)
  }
  p.panel(-2,4.29,-3.91,1.78,.12,M.night,0xffdb8a)
  p.bar([9,8.04,0],[9,12.53,0],.093,M.metal,linen,4)
  p.box(9,11.7,0,3,.14,.15,M.metal,linen)
  p.box(9,12.53,0,.28,.31,.29,M.night,0xf18b60)
}

function freight(p,r,length,load){
  const L=length*.5
  hull(p,length,9.4,2.06,load?0x2e4948:0x464442)
  cabin(p,-.6*L,2.06,.47*L,3.3,7.3,linen)
  cabin(p,-.54*L,5.57,.27*L,2.56,6.2,0xbac4bd)
  for(const s of [-1,1]){
    rail(p,-.86*L,-.34*L,2.09,s*4.42,6)
    rail(p,-.75*L,-.4*L,5.58,s*3.77,4)
    for(let i=0;i<=12;i++)p.panel((-.323+i*.0847)*L,2.7,3.872*s,.14,1.37,M.metal,0x453429)
  }
  p.floor(-.6*L,2.074,-3.97,L*.48,.7,M.plain,0x383a33,.74)
  p.bar([-.77*L,5.57,1],[-.77*L,8.91,1],.41,M.metal,tar,6,.4,2)
  p.bar([-.77*L,7.68,1],[-.77*L,8.14,1],.424,M.metal,red,6)
  p.bar([-.49*L,8.12,0],[-.49*L,12.8,0],.105,M.metal,linen,4)
  p.box(-.49*L,11.5,0,2.79,.17,.16,M.metal,linen)
  p.wire([-.49*L,12.72,0],[.82*L,3.8,0],1.27,.037,iron,6)
  p.bar([.82*L,2.18,0],[.82*L,4.12,0],.09,M.metal,iron,4)
  p.box(.82*L,4.14,0,.24,.19,.22,M.light,0xffc987,.8)
  for(const s of [-1,1])p.box(.186*L,2.73,3.72*s,1.03*L,1.48,.24,M.metal,0x804634)
  for(let i=0;i<6;i++){
    const x=L*(-.24+i*.17)
    if(load){
      const y=r(3.58,4.61)
      for(const s of [-1,1]){
        p.face([x-.087*L,3.35,s*3.69],[x+.087*L,3.35,s*3.69],[x+.087*L,y,0],[x-.087*L,y,0],M.cloth,tint(0x465550,r(.76,1.1)))
      }
    }else p.box(x,2.25,0,L*.165,.37,7.39,M.metal,0x4d4539,1,4)
  }
  for(const s of [-1,1]){
    p.face([.96*L,.17,1.2*s],[-.87*L,.15,s*5.61],[-1.31*L,.2,7.42*s],[.81*L,.21,3.51*s],WATER,0xc1c3af)
    p.face([-L,.15,s*4],[-L*2.48,.17,s*8],[-L*2.63,.18,s*10],[-L,.18,s*5],WATER,0xb0b69f)
  }
}

function buoy(p){
  p.bar([0,-.31,0],[0,.63,0],1.16,M.metal,0xa32b1c,8,1.09,2)
  p.bar([0,.63,0],[0,1.47,0],.68,M.metal,0xbc3721,6,.36)
  p.bar([0,1.46,0],[0,1.81,0],.37,M.plain,linen,6,.32)
  p.bar([0,1.81,0],[0,3.03,0],.34,M.metal,0xaf321e,6,.17)
  p.box(0,3.07,0,.36,.39,.36,M.night,0xff4522)
  p.floor(0,.19,.13,2.82,2.12,WATER,0x565443)
}

export default function river(f,seed){
  // Negatively numbered LOD bypasses street culling. Reuse the world's
  // buffer machinery at coarser spacing so 880 m of bank does not create
  // hundreds of tiny meshes. No change to the parent's cell function or LOD.
  const world=f.w,p=f.child(0,0,0),batch=Object.create(world)
  batch.lod=-1
  batch.faces=0
  batch.cell=(x,z)=>world.cell.call(batch,150*floor(x/150)+75,180*floor(z/180)+90)
  p.w=batch
  const r=rng((seed|0)^0xbad671)
  current(p,r)
  shore(p,r,true)
  shore(p,r,false)
  nanshan(p,r)
  landing(p)
  pontoon(p)
  freight(p.child(173,0,97,.043),r,58,false)
  freight(p.child(-72,0,225,Math.PI-.07),r,72,true)
  for(const [x,z] of [[-231,129],[-78,142],[47,156],[292,179]])buoy(p.child(x,0,z))
  world.faces+=batch.faces
}
