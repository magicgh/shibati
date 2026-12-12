import { M, min, max, mix, clamp, tint, sin, cos, PI, TAU } from './math.js'

// Cut faults and pockets through the original surface. All terraces share the
// same material coordinates across a break, including the lip and its return.
// The intact exterior stays on the old joints, so no daylight shows through.
const rim=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]

export function carve(f,points,col,shades,tex,r,fault,vertical=false,repair=false) {
  const [a,b,c,d]=points, [u,v,w,h]=tex
  const length=b[0]-a[0],depth=vertical?c[1]-b[1]:c[2]-b[2]
  const interp=(A,B,C,D,s,t)=>mix(mix(A,B,s),mix(D,C,s),t)
  const extent=vertical?2:1
  function pt(s,t,cut=0,light=1){
    const p=[0,0,0]
    for(let j=0;j<3;j++)p[j]=interp(a[j],b[j],c[j],d[j],s,t)
    p[extent]-=cut
    return [p,interp(...shades,s,t)*light,u+w*s,v+h*t]
  }
  function quad(p,q,t,k,tone=1,material=M.stone){
    f.face(p[0],q[0],t[0],k[0],material,tint(col,tone),[p[1],q[1],t[1],k[1]],
      [p[2],p[3],q[2],q[3],t[2],t[3],k[2],k[3]])
  }
  if(fault){
    // Staggered shear through a flagstone. Use changing widths down the
    // crack, with a lifted flake on the loaded side and silt at the bottom.
    let last
    const x0=r(.21,.79),slant=r(-.31,.29),n=vertical?3:5
    const open=r(.004,.023),cut=min(vertical?.047:.039,open*r(1.6,4.8))
    for(let i=0;i<=n;i++){
      const y=i/n
      const x=clamp(x0+slant*(y-.5)+r(-.11,.11)+(i%2?-.042:.022),.123,.877)
      const s=min(.077,open*r(.48,1.32)/length)
      const row=[
        pt(0,y),pt(x-s,y,-.0014,r(.91,1.12)),pt(x-s*.14,y,cut*r(.42,1),.38),
        pt(x+s*.66,y,r(.001,.009),.78),pt(1,y)]
      if(last)for(let j=0;j<4;j++)quad(last[j],last[j+1],row[j+1],row[j],j===2?.696:j===1?.811:1)
      last=row
    }
    return
  }
  const sx=r(.3,.7),sy=r(.28,.74),wide=r()<.44
  const rx=min(.8*min(sx,1-sx),r(.034,wide?.181:.092)/length)
  const ry=min(.82*min(sy,1-sy),r(.021,wide?.129:.083)/depth)
  const angle=r(-.33,.33),hard=r(.65,1.19)
  const loss=repair?.004:min(vertical?.082:.046,max(.012,min(rx*length,ry*depth)*hard))
  const outside=[],crust=[],inner=[]
  for(let i=0;i<8;i++){
    const [x,y]=rim[i]
    outside.push(pt(x,y))
    const k=TAU*(i/8-.375)+r(-.183,.183)+angle
    const extent=r(.68,1.27)
    const dx=cos(k)*rx*extent,dy=sin(k)*ry*extent
    const broken=r(.46,.85)
    crust.push(pt(clamp(sx+dx,.012,.988),clamp(sy+dy,.012,.988),r(-.0024,.0026),r(.85,1.05)))
    inner.push(pt(sx+dx*broken,sy+dy*broken,loss*r(.62,.92),repair?.99:r(.446,.67)))
  }
  const bed=pt(sx,sy,loss,repair?1.11:.476)
  const tinting=repair?r(.91,1.23):r(.78,1.03)
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    quad(outside[i],outside[j],crust[j],crust[i])
    quad(crust[i],crust[j],inner[j],inner[i],tinting*r(.86,1.11),repair?M.concrete:M.stone)
    if(i%2===0)quad(bed,inner[i],inner[j],inner[(i+2)%8],tinting,repair?M.concrete:M.stone)
  }
}

// Large shell-shaped spalls remove part of the nose itself. Closely spaced
// cut planes at either end keep a genuinely jagged silhouette from below.
export function scars(l,r,d,rand,step){
  const span=r-l,cuts=[]
  const breaks=step?1+Math.floor(rand()**1.9*2.91):Math.floor(rand(0,1.667))
  for(let i=0;i<breaks;i++){
    const x=i?rand(l,r):rand()<(step?.45:.68)?(rand()<.5?l:r):rand(l,r)
    const major=step&&rand()<.49
    const w=min(span*.44,major?rand(.082,.38):rand(.034,.142))
    const retreat=min(d*.53,major?rand(.061,.194):rand(.019,.087))
    const L=rand(.55,.99)*w,R=rand(.51,1.27)*w
    const from=x-L,to=x+R
    const points=[
      [from,0],[x-L*rand(.52,.84),rand(.17,.88)],[x-L*rand(.07,.37),rand(.61,1)],
      [x,rand(.68,1.14)],[x+R*rand(.21,.75),rand(.53,.96)],[to,0]]
    cuts.push({points,retreat,major,from,to})
  }
  const stations=[]
  for(const cut of cuts)for(const [x] of cut.points)if(x>l+.008&&x<r-.008)stations.push(x)
  function depth(x){
    let loss=0
    for(const cut of cuts){
      if(x<cut.from||x>cut.to)continue
      const path=cut.points
      for(let i=1;i<path.length;i++){
        if(x>path[i][0])continue
        const [l,a]=path[i-1],[r,b]=path[i]
        loss=max(loss,cut.retreat*mix(a,b,(x-l)/(r-l)))
        break
      }
    }
    return loss
  }
  return {depth,stations}
}
