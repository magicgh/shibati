import {M, PI, TAU, sin, cos, tint, floor, blend} from '../math.js'

export const pick=(r,a)=>a[floor(r(0,a.length))]
export const polar=(a,y,r)=>[r*cos(a),y,r*sin(a)]
export const billets=[0xa49a7f,0xa7997f,0x8a7c66,0x575049,0x897558,0x896d42]
const greens=[0x9cab59,0xa6a853,0x7d9149,0x95a750,0xbdb75b]
const papers=[0xb7a88e,0xc6c3ad,0x803326,0xb99845,0x466a65,0x6a8090,0xc49377]

export function loop(f,base,tip,m,col,shade=1){
  for(let i=0;i<base.length;i++){
    const j=(i+1)%base.length
    f.face(base[i],base[j],tip[j],tip[i],m,col,shade)
  }
}

// Creased carrier bag. The top folds converge into the same twisted neck
// as the handles. Keep the underside open where it is embedded in refuse.
export function carrier(f,r,ground,x,z,R,h,col){
  const n=14,phase=r(0,TAU),wrinkles=Array.from({length:n},(_,i)=>i%2?r(.71,.9):r(.93,1.04))
  const shift=r(-.13,.13),drift=r(-.18,.18),base=ground(x,z)
  let last
  for(const [height,scale,ao] of [[0,.71,.42],[.27,.99,.68],[.66,.93,.91],[.85,.61,.84],[.92,.112,.72],[1,.13,1]]){
    const ring=wrinkles.map((q,i)=>{
      const a=phase+i*TAU/n+height*.3
      const u=x+R*(q*scale*cos(a)+height*shift),v=z+R*(q*scale*sin(a)*.92+height*drift)
      return [u,height?base+h*height*(1+(1-height)*.22*sin(a*3)):ground(u,v)-.001,v]
    })
    if(last)loop(f,last,ring,M.cloth,col,[ao*.84,ao*.8,ao,ao*.97])
    last=ring
  }
  const p=[x+shift*R,base+h,z+drift*R]
  for(let i=0;i<n;i++)f.face(last[i],last[(i+1)%n],p,p,M.cloth,col)
  for(const sign of [-1,1]){
    let l=[p[0],p[1]-.02*h,p[2]-.066*R],u=[l[0],l[1],p[2]+.066*R]
    for(let j=1;j<=7;j++){
      const a=j*TAU/7,dx=sign*R*(.19-.19*cos(a)),dy=.088*h*sin(a)+.29*dx*sign
      const a1=[p[0]+dx,p[1]+dy,p[2]+.058*R*(sin(a)-1)],a2=[a1[0],a1[1],a1[2]+.116*R]
      f.face(l,u,a2,a1,M.cloth,col,.92)
      l=a1;u=a2
    }
  }
}

// Thin curled cabbage ribs, pith on orange rind, two-tone waxed wrappers.
// Rows are supported independently so the two ends can drape across a joint.
export function scrap(f,r,ground,x,z,L,a,kind){
  const leaf=kind==='leaf',peel=kind==='peel',paper=kind==='paper'
  const n=leaf?7:peel?8:paper?4:3
  const col=pick(r,leaf?greens:peel?[0xb66526,0xc58932,0xd58a33]:paper?papers:billets)
  const bend=r(-.22,.22)*L,w=L*(leaf?r(.18,.31):peel?r(.084,.156):paper?r(.13,.33):.032)
  const m=leaf||peel?M.plain:paper?M.cloth:M.wood
  const twist=r(-1,1),type=floor(r(0,5)),stripe=floor(r(1,5))
  let last
  for(let j=0;j<=n;j++){
    const t=j/n,u=t-.5,s=sin(t*PI)
    const row=[]
    for(let k=-1;k<=1;k++){
      const width=k*w*(leaf?.12+.97*s:peel?.61+.39*s:1)*r(.69,1.14)
      const off=L*u+(k?L*r(-.054,.054):0)
      const v=bend*s+width
      const px=x+off*cos(a)-v*sin(a),pz=z+off*sin(a)+v*cos(a)
      const arch=leaf?(k?.172*s*r(.33,1.43):.024*s):
        peel?.105*(1-cos(t*PI*2.4))+.051*(1+k*twist):
        paper?.043*(1+sin((6+twist)*t+k))+r(0,.017):.014*s
      row.push([px,ground(px,pz)+.0016+L*arch,pz])
    }
    if(last){
      for(let k=0;k<2;k++){
        const section=paper&&j===stripe&&(type===1||type===3)?(type===1?0xcab999:0x665841):
          peel&&k===1&&type===2?0xd7b272:tint(col,r(.81,1.17))
        f.face(last[k],row[k],row[k+1],last[k+1],m,section,k?[1,.96,.74,.77]:[.76,.72,1,.96])
      }
      if(leaf){
        f.bar(last[1],row[1],L*(.021-.015*t),M.plain,0xdad09a,3)
        if(j>1&&j<6)for(const k of [0,2]){
          f.face(last[1],blend(last[1],row[1],.23),row[k],row[k],m,tint(col,1.34))
        }
      }
      if(paper&&type===4&&j<=3){
        for(let k=0;k<2;k++)for(let n=0;n<2;n++){
          const v=.14+.46*n
          const uv=(u,v)=>{
            const p=blend(blend(last[k],last[k+1],u),blend(row[k],row[k+1],u),v)
            p[1]+=.00064
            return p
          }
          f.face(uv(.13,v),uv(.12,v+.124),uv(.88,v+.122),uv(.89,v),M.cloth,0x605646)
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
    b.push([x+dx,ground(x+dx,z+dz)-.0005,z+dz])
    t.push([x+dx*.64,ground(x,z)+h*r(.62,1.15),z+dz*.59])
  }
  loop(f,b,t,m,col,[.38,.38,.91,.91])
  const tip=[x+R*.1,ground(x,z)+h*1.14,z-R*.14]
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
