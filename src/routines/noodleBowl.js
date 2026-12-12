import { grid } from '../humanMesh.js'
import { M, PI, TAU, sin, cos, max, min, clamp, rng, tint, unit, sub, cross } from '../math.js'

// The sauce sits lower on a bowl of ganliu, but a bed of mixed noodles
// still carries the topping. A few irregular loops return below the surface.
export function noodles(f,seed,dry){
  const rand=rng(seed*31007+771)
  const palette=dry?[0xd98a32,0xc2681c,0xf2ac56,0xd38528,0xe79c3f]:
    [0xf2d790,0xebb457,0xf1c779,0xffdf9c,0xecbd72]
  const soup=dry?.054:.071
  const cap=(x,z)=>.087-.019*clamp((x*x+z*z)/.0072)
  if(dry){
    const at=(j,u)=>{
      const t=j*TAU/24
      const r=.084*u*(1+.028*sin(5*t)+.027*cos(7*t))
      const x=r*cos(t),z=r*sin(t)
      return [x,cap(x,z)-.007,z]
    }
    for(let j=0;j<24;j++)for(let k=0;k<3;k++){
      const a=k/3,b=(k+1)/3
      const color=j%3===1?0xad5616:0xc57121
      f.face(at(j,b),at(j+1,b),at(j+1,a),at(j,a),M.plain,color,[.6,.71,.79,.73])
    }
  }
  for(let j=0;j<(dry?13:14);j++){
    const t0=rand(-PI,PI),turn=rand(4.65,6.57)
    const dx=rand(-.006,.006),dz=rand(-.005,.005)
    const p=f.child(0,0,0,j*2.56+rand(-.53,.42))
    const reach=j<4?rand(.071,.079):rand(.053,.083)
    const spread=j<4?rand(.042,.064):j<9?rand(.026,.054):rand(.012,.035)
    const phase=rand(0,TAU)
    for(let k=0;k<3;k++){
      const offset=(k-1)*.00345
      const points=[]
      const width=rand(.00121,.00161)
      const n=(f.w.compact?30:46)+(j%4)*3
      for(let i=0;i<=n;i++){
        const u=i/n,t=t0+u*turn+.024*k
        const u0=dx+(reach+offset)*cos(t)+.0043*sin(t*3+phase)+.0014*cos(t*5+.67*k)
        const v0=dz+(spread+offset)*sin(t)+.0076*sin(3*t+phase)+.0021*cos(t*4+.61*k)
        const rim=min(1,(dry?.083:.094)/max(.001,Math.hypot(u0,v0)))
        const x=u0*rim,z=v0*rim
        const height=max(soup-.001,cap(x,z))+.0047*sin(t*3.21+j)+.0022*cos(t*5.1+.73*k)+.00053*j
        const floor=soup-.005
        points.push([x,floor+(height-floor)*sin(PI*u)**.16,z])
      }
      let old
      const color=palette[(3*j+k)%5]
      for(let i=0;i<=n;i++){
        const [x,y,z]=points[i]
        const along=sub(points[min(n,i+1)],points[max(0,i-1)])
        const [a,,b]=unit(cross([0,1,0],along))
        const row=[-1,0,1].map(s=>({
          p:p.at(x+s*a*width,y+(1-s*s)*width*.9,z+s*b*width),
          n:p.dir(unit([a*s,.49,b*s]))
        }))
        if(i)for(let e=0;e<2;e++){
          const quad=[old[e],row[e],row[e+1],old[e+1]]
          const value=e?[1.09,1.12,.789,.761]:[.63,.662,1.12,1.09]
          p.w.emit(...quad.map(u=>u.p),M.plain,color,value,undefined,quad.map(u=>u.n))
        }
        old=row
      }
    }
  }
}

// Wilted green leaves follow two different curves around the noodles.
// Their pale stalks emerge first. The narrow ends sink back into the broth.
export function greens(f,seed,dry){
  const rand=rng(seed*9449+13191)
  const soup=dry?.054:.071
  for(let j=0;j<4;j++){
    const hue=[0x4d8024,0x2d681e,0x418028,0x207322][j]
    const a0=rand(2.77,3.59)+.14*j,turn=rand(.63,1.17)
    const length=rand(.066,.079),width=rand(.009,.014)
    const at=(s,u)=>{
      const a=a0+turn*u,k=sin(u*PI)
      const base=length*(.43+.54*u)+.014*k+.003*sin(u*9+j)
      const wide=width*(.054+k**.728)*(1+.24*sin(u*17+j)+.118*cos(u*22+2.19*j))
      const r=base+s*wide
      const z=r*sin(a),x=r*cos(a)
      const wave=.0045*sin(u*9+j*3.21)*s+.002*sin(19*u+j)*s*s
      const y=soup-.003+(.022+j*.0016+(dry?.011:0))*k**.61+wave
      return [x,y,z]
    }
    for(let k=0;k<8;k++){
      const a=k/8,b=(k+1)/8
      for(const side of [-1,1])f.face(at(0,a),at(side,a),at(side,b),at(0,b),M.plain,
        tint(hue,side===1?1.04:.83),[1.183,.807,.821,1.1])
      if(k===2||k===4)for(const side of [-1,1]){
        const out=at(side*.84,b),mid=at(0,a)
        const u=[mid[0]-.0007,mid[1]+.00037,mid[2]]
        const v=[mid[0]+.0007,mid[1]+.00037,mid[2]]
        f.face(u,v,out,out,M.plain,k===2?0x659b39:0x6e963d)
      }
      f.bar(at(0,a),at(0,b),.0024*(1-a)+.00019,M.plain,k<3?0xb1be56:0x7d9f39,3,.0024*(1-b)+.00019)
    }
  }
}

// Split yellow peas have a darker crease at the hilum and one bright,
// soft side. The lower ring is embedded in the sauce.
export function yellowPeas(f,seed,dry,egg){
  const rand=rng(seed*24617+1313)
  const count=egg?12:24
  for(let j=0;j<count;j++){
    const t=j*2.399+rand(-.19,.19)
    const radial=Math.sqrt((j+.4)/count)
    const x=(egg?-.052:.006)+radial*cos(t)*(egg?.023:.038)
    const z=(egg?.032:.029)+radial*sin(t)*(egg?.019:.023)
    const r=rand(.0044,.0063),rise=rand(.82,1.19)
    const h=egg?.078+.007*(1-radial):.085+.009*(1-radial)-(dry?.0013:0)
    const q=f.child(x,h,z,rand(0,TAU))
    const base=j%3?0xe0aa49:0xf6ce79
    // Soft, flattened split peas with a shallow seam on the exposed crown.
    grid(q,8,4,M.plain,base,(u,v)=>{
      const t=TAU*u,a=v*2.28-.71,k=cos(a)
      const crease=Math.exp(-24*(k*cos(t))**2)*v
      return [r*k*cos(t),r*rise*(sin(a)-.19*crease),r*k*sin(t)*1.13,
        .56+.62*v-.26*crease,tint(base,1+.09*cos(t))]
    },true)
  }
}

export function oilEdge(f,seed,dry){
  const r=rng(seed*7181+73)
  const level=dry?.054:.071,rad=dry?.092:.102
  for(let i=0;i<21;i++){
    const a=r(-PI,PI),l=r(.017,.146),h=level+r(.0002,.00078)
    const w=r(.00091,.0039),d=rad*r(.74,.969)
    const point=(t,u)=>[(d+u)*cos(t),h,(d+u)*sin(t)]
    f.face(point(a,-w),point(a,-w*.28),point(a+l,w*.43),point(a+l*.61,-w*.47),
      M.plain,i%4?0xdd701a:0xffb84c,[.732,.93,1.08,.685])
  }
}
