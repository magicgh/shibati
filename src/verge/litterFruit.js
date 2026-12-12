import {crease} from './litterShade.js'
import { M, tint, cos, sin } from '../math.js'

// The pith is continuous with the outer rind along the ragged torn edge.
// An open C profile ends in two peeled lobes and a smaller detached flake.
export function rind(f,r,p,season){
  const peel=season===2?0xb79832:season===1?0xaf6a25:r()<.72?0xce5811:0xdc7418
  const inner=season===1?0xc29c63:0xd7b478
  const flip=season===0?r()<.82:season===3?r()<.64:r()<.46
  const length=r(.71,1.24)
  const angle=r(1.04,1.58),turn=r()<.5?-1:1
  const end=r(4,14)
  const width=r(.79,1.12)
  crease(f,p,0,9*turn,33*length,16*width)
  const base=[
    [-1,8,9],[-.83,15,4],[-.58,19,1.5],[-.21,21,1],[.1,18,1.6],
    [.35,16,5.8],[.63,13,12],[.84,9,14],[1,4,11]
  ]
  let last
  for(const [j,[t,w,h]] of base.entries()){
    const a=t*angle
    const row=[]
    for(let i=0;i<3;i++){
      const u=i-1
      const d=w*width*u+r(-1.8,1.92)
      const x=sin(a)*(35*length+d*.77)
      const z=turn*(cos(a)*(24+d)-11)
      const yy=h-.26+.037*end+(i===1?0:r(.4,4.3))+(j<2?r(.3,2.3):0)
      row.push([p(x,z,yy),p(x,z,yy+r(1.6,3.4))])
    }
    if(last){
      for(let i=0;i<2;i++)for(let k=0;k<=1;k++){
        f.face(last[i][k],row[i][k],row[i+1][k],last[i+1][k],
          k?M.bark:M.cloth,tint((k===1)===flip?peel:inner,r(.83,1.09)),[.84,.96,1.04,.93])
      }
      for(let i of [0,2]){
        f.face(last[i][0],row[i][0],row[i][1],last[i][1],M.bark,tint(i===2&&flip?inner:peel,r(.85,1.12)))
      }
    }
    if(!j||j===base.length-1)for(let k=0;k<2;k++){
      f.face(row[k][0],row[k][1],row[k+1][1],row[k+1][0],M.cloth,peel)
    }
    last=row
  }
  const x=r(-38,6),z=-turn*r(29,39)
  const a=p(x,z,1.1),b=p(x+12,z+4,5),e=p(x+31,z+7,1.3)
  const u=p(x+7,z-10,2.4),v=p(x+17,z-8,8)
  f.face(u,v,b,a,M.bark,tint(peel,1.19))
  f.face(v,e,b,b,M.bark,peel,.85)
  f.face(a,b,e,e,M.bark,tint(inner,.74))
}

// Split and chewed sugarcane, dark rind under pale, frayed fibres.
export function cane(f,r,p,season){
  const stain=season===2?0xb6955e:0xcfb77c
  const tones=[stain,0xe0c797,0xb2915f,0xc8aa75]
  const rind=r()<.69?0x5c4337:0x74703b
  const long=r(35,57),skew=r(-.28,.17)
  crease(f,p,-2,-11,long*.61,6.4)
  let prev
  for(const [i,x] of [-1,-.82,-.47,.21,.88,1].entries()){
    const bend=9*x*x+skew*long*x
    const y=(i===0?7.1:i===5?2.8:.74)
    const row=[p(x*long,-20+bend,y+2),p(x*long,-12+bend,y+5.6),p(x*long,-6+bend,y)]
    if(prev)for(let k=0;k<2;k++){
      f.face(prev[k],row[k],row[k+1],prev[k+1],M.wood,k?rind:tint(stain,.87),r(.76,1.13))
    }
    prev=row
  }
  for(let i=0;i<13;i++){
    const half=r(8,28),offset=r(-29,22),height=r(1.6,8)
    const center=i>10?r(21,38):r(2,16)
    const thick=r(.42,1.94)
    const base=tones[Math.floor(r(0,tones.length))]
    const lift=r(-.25,.22)
    let last
    for(const a of [-1,-.25,.58,1]){
      const x=offset+a*half,z=center+a*half*lift+r(-2.2,2.7)
      const w=thick*(a<-.8?.29:a>.7?.17:1)
      const y=.66+height*(1-a*a)
      const edge=[p(x,z-w,y),p(x,z+.54*w,y+thick*.67)]
      if(last)f.face(last[0],edge[0],edge[1],last[1],M.wood,tint(base,r(.81,1.12)))
      last=edge
    }
  }
}

// Summer market rind. The curved bite line is different on each end. Only
// remnants of flesh cling to the white layer beneath the striated skin.
export function melon(f,r,p){
  const a=r(36,53),w=r(11,17),phase=r(-2.7,2.9),turn=r()<.5?1:-1
  const green=[0x45603b,0x3a5731,0x566b39,0x4c6037,0x687541]
  const y0=r(5,11)
  let prev
  crease(f,p,0,0,a,1.17*w)
  for(let j=0;j<=8;j++){
    const t=j/4-1,x=a*t
    const s=1-.34*t*t+sin(phase+t*5.5)*.08
    const w1=w*s,z=turn*t*t*9
    const y=.63+t*t*y0
    const bite=(sin(t*10+phase)*.5+.5)*4+r(.11,2.9)
    const back=bite*r(.15,1.35)+r(.1,1.9),lean=2.7*cos(t*6.4+phase)
    const cut=1.71*sin(t*13.3-phase)
    const row=[
      p(x,z-w1,y+1.8),p(x,z+w1,y),p(x,z+w1*.98,y+4.5),
      p(x+cut,z+w1*.88,y+7.1),p(x+cut*.7,z+w1*.74,y+7.5+bite),
      p(x-lean,z+lean,y+7.86+back),p(x-lean*.8,z-w1*.71,y+8.7+bite*.83),
      p(x+lean,z-w1*.88,y+7.61),p(x,z-w1*1.03,y+5)
    ]
    if(prev){
      const skin=green[Math.floor(r(0,5))]
      const flesh=bite<3?0xd2a77d:0xb96f5a
      const last=back<2.2?0xddbd95:0xd8896c
      const tones=[skin,skin,0x9aa85b,0xe6c98a,flesh,last,0xd0a079,0xb1be70,skin]
      for(let k=0;k<9;k++){
        const l=(k+1)%9
        f.face(prev[k],row[k],row[l],prev[l],M.bark,tint(tones[k],r(.9,1.06)),[.81,1,1,.93])
      }
    }
    if(j===0||j===8){
      f.face(row[0],row[1],row[2],row[8],M.cloth,0x718244,.78)
      f.face(row[8],row[2],row[3],row[7],M.bark,0xdac582)
      f.face(row[7],row[3],row[4],row[5],M.bark,0xc98f6a)
      f.face(row[7],row[5],row[6],row[6],M.bark,0xcc936b)
    }
    prev=row
  }
  for(let j=0;j<3;j++){
    const x=r(-39,42),z=r(-37,-19),lean=r(-3,3)
    const tip=p(x+lean,z+5,1),k=p(x,z,2.06)
    f.face(p(x-2,z-3,.85),p(x+1,z-4,.74),k,tip,M.cloth,0x41342a)
    f.face(k,p(x+2,z-2,.68),tip,tip,M.cloth,0x271e17)
  }
}
