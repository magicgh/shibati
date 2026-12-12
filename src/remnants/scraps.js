import {patch as news} from '../verge/salvageInk.js'
import {heelFace} from './contact.js'
import {M, PI, TAU, sin, cos, tint, floor, blend} from '../math.js'

export const pick=(r,a)=>a[floor(r(0,a.length))]
export const polar=(a,y,r)=>[r*cos(a),y,r*sin(a)]
export const billets=[0xa49a7f,0xa7997f,0x8a7c66,0x575049,0x897558,0x896d42]
const greens=[0x929a60,0x909449,0x77863e,0x87984d,0xaaa35b]
const papers=[0xb7a88e,0xc6c3ad,0x783e30,0xb09563,0x4e6e62,0x6c7676,0xc49377]

export function loop(f,base,tip,m,col,shade=1){
  for(let i=0;i<base.length;i++){
    const j=(i+1)%base.length
    f.face(base[i],base[j],tip[j],tip[i],m,col,shade)
  }
}

// Thin tied shopping bags. The bottom spreads against the stone. The
// pleats narrow, cross in the knot and open into two crushed handles.
export function carrier(f,r,ground,x,z,R,h,col){
  const n=R>.081?22:R<.056?14:16,phase=r(0,TAU),shift=r(-.09,.09),drift=r(-.107,.107),base=ground(x,z)
  const wrinkles=Array.from({length:n},(_,i)=>i%2?r(.75,.922):r(.912,1.01))
  const heights=[[0,.706,.54],[.116,.946,.78],[.31,1,.93],[.48,.967,.94],[.61,.907,1],
    [.756,.728,1.03],[.912,.112,.83],[.946,.164,.96],[1,.118,1.11]]
  let last
  for(const [j,[t,scale,ao]] of heights.entries()){
    const row=wrinkles.map((q,i)=>{
      const a=phase+i*TAU/n+t*.24+Math.max(0,t-.76)*1.97+.053*sin(i*2+j)
      const crease=.044*sin(j*1.43+1.64*i+phase)+.035*cos(i*.78)
      const d=scale*(q+crease),buckle=t<.91?.149*sin(3*a+.42*j)+.097*cos(7*a+j):0
      const u=x+R*(d*cos(a)+t*shift),v=z+R*(d*sin(a)*.937+t*drift)
      const y=t?base+h*t*(1+(1-t)*buckle):ground(u,v)-.00036
      const light=ao*(.95+.088*cos(a+j*.73)+(q-.83)*.48)
      return {p:[u,y,v],light}
    })
    if(last)for(let i=0;i<n;i++){
      const k=(i+1)%n,A=last[i],B=last[k],C=row[k],D=row[i]
      const film=tint(col,.967+.084*sin(i*2.47+phase+j*.83))
      const shade=[A.light,B.light,C.light,D.light]
      if(j===1)heelFace(f,A.p,B.p,C.p,D.p,ground,M.plain,film,shade,.00036)
      else f.face(A.p,B.p,C.p,D.p,M.plain,film,shade)
      if(i%2===0&&j>=3&&j<=6)f.w.detail(3,()=>{
        // Follow the same diagonal as the underlying fold. A narrow
        // highlight tapers to nothing where the plastic goes slack.
        const at=(u,v)=>{
          const p=A.p.map((x,k)=>v>u?x+u*(C.p[k]-D.p[k])+v*(D.p[k]-x):
            x+u*(B.p[k]-x)+v*(C.p[k]-B.p[k]))
          p[0]+=(p[0]-x-R*t*shift)*.0057
          p[2]+=(p[2]-z-R*t*drift)*.0057
          p[1]+=(t-.41)*.00044
          return p
        }
        const u=.048+.032*cos(phase+i*.92+j),shade=.86+.24*sin(i+j*.61)
        f.face(at(.018,0),at(u,0),at(u*1.29,1),at(.014,1),M.plain,
          tint(col,1.44),[shade*.71,shade,shade*1.18,shade*.83])
      })
    }
    last=row
  }
  const p=[x+shift*R,base+h,z+drift*R]
  for(let i=0;i<n;i++)f.face(last[i].p,last[(i+1)%n].p,p,p,M.plain,col,.78)
  for(const sign of [-1,1]){
    const length=r(.136,.239),rise=r(.026,.078),lean=r(-.146,.183)
    const swing=.29*sin(phase+sign),hang=.33*cos(phase*2+sign*.73)
    let prev
    for(let j=0;j<=8;j++){
      const a=j*TAU/8,dx=sign*R*length*(1-cos(a))
      const y=p[1]+h*(rise*sin(a)-.016)+dx*sign*(.093+hang)
      const z1=p[2]+R*(lean*(1-cos(a))+.041*sin(a*2)+swing*rise*sin(a))
      const w=R*(.053+.032*cos(a*3+phase)),roll=.92*sin(a+phase)
      const row=[-1,0,1].map(k=>[p[0]+dx+k*w*roll,y+k*w*sin(a)+Math.abs(k)*w*.31,z1+k*w])
      if(prev)for(let i=0;i<2;i++)f.face(prev[i],prev[i+1],row[i+1],row[i],
        M.plain,col,i?[.87,.97,1.14,.89]:[1.08,1.1,1.24,.93])
      prev=row
    }
  }
}

// A scrap of orange rind has a torn, pithy edge. Both faces meet the
// inner edge of that lip. A pressed section carries the weight on the stone.
function rind(f,r,ground,x,z,L,a){
  const col=pick(r,[0xa7632c,0xc48332,0xba7235,0xc98b42,0x987338])
  const flip=r()<.26,twist=r(-.8,.9),lean=r(-.29,.28)
  const w=Math.min(.019,L*r(.138,.276)),h=r(.0013,.0027)
  const press=1+floor(r(0,5)),curl=L*r(.053,.164)
  const skin=flip?0xc2a068:col,edge=flip?col:0xc1a06d
  const n=6
  let last
  for(let j=0;j<=n;j++){
    const t=j/n,s=sin(t*PI),arch=sin(Math.abs(j-press)*PI/7)
    const row=[]
    for(let k=-1;k<=1;k++){
      const side=w*k*(.32+.68*s)*r(.71,1.14)
      const u=L*(t-.5+(k?r(-.052,.053):0))
      const v=lean*L*s+side
      const X=x+u*cos(a)-v*sin(a),Z=z+u*sin(a)+v*cos(a)
      const lift=arch*arch*curl+Math.abs(side)*(.18+.21*k*twist)*arch
      row.push([X,ground(X,Z)+.00031+lift,Z])
    }
    const points=row.map(([X,Y,Z],i)=>[X,Y+h*(i===1?1.17:r(.72,1.05)),Z])
    if(last){
      for(let k=0;k<2;k++){
        const tone=tint(skin,r(.88,1.07))
        f.face(last.points[k],points[k],points[k+1],last.points[k+1],M.bark,tone,
          k?[1.1,1.01,.86,.85]:[.74,.76,.94,1])
      }
      for(const k of [0,2])
        f.face(last.row[k],row[k],points[k],last.points[k],M.cloth,edge,[.6,.66,.98,.92])
    }
    if(!j||j===n)f.face(row[0],row[2],points[2],points[0],M.cloth,edge,.88)
    last={row,points}
  }
}

// Follow the actual flag under every vertex. Keep one folded edge in
// contact, even when a piece straddles two stones of different heights.
export function scrap(f,r,ground,x,z,L,a,kind){
  if(kind==='peel')return rind(f,r,ground,x,z,L,a)
  const leaf=kind==='leaf',paper=kind==='paper'
  const n=leaf?7:paper?4:3
  const col=pick(r,leaf?greens:paper?papers:billets)
  const bend=r(-.16,.16)*L*(leaf?1:paper?.54:.19)
  const w=leaf?L*r(.146,.276):paper?L*r(.13,.32):Math.min(.0028,L*.05)
  const m=leaf?M.plain:paper?M.cloth:M.wood
  const press=floor(r(0,n)),type=floor(r(0,5)),stripe=floor(r(1,5))
  const twist=r(-.66,.71),curl=r(.54,1.13)
  let last
  for(let j=0;j<=n;j++){
    const t=j/n,u=t-.5,s=sin(t*PI),lift=Math.abs(j-press)/n
    const row=[]
    for(let k=-1;k<=1;k++){
      const width=k*w*(leaf?.073+.981*s:1)*r(.71,1.11)
      const off=L*u+(k?L*r(-.053,.052):0)
      const v=bend*s+width
      const px=x+off*cos(a)-v*sin(a),pz=z+off*sin(a)+v*cos(a)
      const arch=leaf?(k?.117*s*r(.26,1.24):.014*s):
        paper?lift*(.058+.029*sin(6*t+k)+.022*k*twist):.008*s
      const base=leaf&&k===0?.00031+.013*L*(1-.72*t):.00037
      row.push([px,ground(px,pz)+base+L*arch*curl,pz])
    }
    if(last){
      for(let k=0;k<2;k++){
        const section=paper&&j===stripe&&(type===1||type===3)?(type===1?0xbfb291:0x645742):tint(col,r(.83,1.14))
        const shade=k?[1,.96,.74,.77]:[.76,.72,1,.96]
        if(paper&&type===4){
          // A different scrap of the existing paper atlas on each torn tip.
          // The visible strip is a few characters wide, with no raised ink.
          const u=.31+.289*sin(x*103+a),v=.31+.28*cos(z*71+twist)
          const du=Math.min(.094,L*1.24),dv=Math.min(.137,w*5.39)
          const [mat,ink,uv]=news(f,7,u+(j-1)*du,v+k*dv,du,dv)
          f.face(last[k],row[k],row[k+1],last[k+1],mat,ink,shade,uv)
        }else f.face(last[k],row[k],row[k+1],last[k+1],m,section,shade)
      }
      if(leaf){
        f.bar(last[1],row[1],L*(.015-.011*t),M.plain,0xc4b884,3)
        if(j>1&&j<6)for(const k of [0,2]){
          const tip=blend(last[k],row[k],.91)
          tip[1]+=.00013
          f.face(last[1],blend(last[1],row[1],.19),tip,tip,m,tint(col,1.24))
        }
      }

    }
    last=row
  }
}

export function rubble(f,r,ground,x,z,R,h,col,m=M.concrete){
  const n=5,phase=r(0,TAU),b=[],t=[]
  for(let k=0;k<n;k++){
    const a=phase+TAU*k/n
    const dx=R*r(.57,1)*cos(a),dz=R*r(.53,1)*sin(a)
    b.push([x+dx,ground(x+dx,z+dz)-.00026,z+dz])
    t.push([x+dx*.64,ground(x+dx*.64,z+dz*.59)+h*r(.62,1.15),z+dz*.59])
  }
  loop(f,b,t,m,col,[.38,.38,.91,.91])
  const tip=[x+R*.1,ground(x+R*.1,z-R*.14)+h*1.14,z-R*.14]
  for(let k=0;k<n;k++)f.face(t[k],t[(k+1)%n],tip,tip,m,col,r(.76,1.09))
}

// A lumpy heap continuous with the *inside* wall of a container. Return
// the exact height of its faceted surface for each item piled on top.
export function fill(f,r,rim,col){
  const n=rim.length,p=[0,rim[0][1]+r(.02,.044),0]
  const ring=rim.map(q=>[q[0],q[1]+r(-.015,.015),q[2]])
  for(let i=0;i<n;i++)f.face(ring[i],ring[(i+1)%n],p,p,M.concrete,col,[.48,.49,.92,.92])
  return (x,z)=>{
    for(let i=0;i<n;i++){
      const a=ring[i],b=ring[(i+1)%n]
      const det=a[0]*b[2]-a[2]*b[0]
      const u=(x*b[2]-z*b[0])/det,v=(a[0]*z-a[2]*x)/det
      if(u>=-1e-6&&v>=-1e-6)return p[1]+u*(a[1]-p[1])+v*(b[1]-p[1])
    }
    return p[1]
  }
}
