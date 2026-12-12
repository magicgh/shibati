import {heelFace} from '../remnants/contact.js'
import {M, cos, sin, tint} from '../math.js'
import {patch} from './salvageInk.js'
import {foot,bottle,bottles} from './salvageShapes.js'
import soda from '../brands/soda.js'

export function upright(f,site,r,i,x,z){
  const q=foot(f,site,x,z,bottles[i][0]*.879,r(-.38,.37),10)
  bottle(q,i,r)
}

// A tight cord has pulled the corners of a bundle of folded newspapers
// upward. The individual edges are tucked between its untrimmed covers.
export function bundle(f,site,r,x,z,yaw,height,wide=false){
  const rx=wide?.138:.132,rz=wide?.098:.094
  const y=site.support(x,z,rx+.008,rz+.008)
  const q=f.child(x,y,z,yaw)
  const beneath=(u,v)=>site.ground(x+cos(yaw)*u+sin(yaw)*v,z-sin(yaw)*u+cos(yaw)*v)-y
  const corner=(u,v,j)=>{
    const p=sin(j*53+u*3+v*.64),m=sin(j*12+v*7)
    return [u*(rx+.0031*p)+.004*cos(j*6.7),j*height/6+(j===0?0:.004*p+.003*m),v*(rz+.004*m)]
  }
  const tones=wide?[0x704831,0x9d7b53,0xa47a41,0x9e724c,0x92714f,0x765936]:
    [0x89725c,0xb89c70,0xc3b799,0xa2997e,0xaa9a79,0xb9a682]
  const walls=[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]
  for(const [a,b] of walls){
    const at=([u,v],j)=>corner(u,v,j)
    const pad=v=>{
      const [l,,d]=at(v,0)
      return [l,Math.min(beneath(l,d),0)-.0004,d]
    }
    heelFace(q,pad(a),pad(b),at(b,0),at(a,0),beneath,M.cloth,0x5e5540,.74,.0004)
    for(let j=0;j<6;j++){
      const A=at(a,j),B=at(b,j),C=at(b,j+1),D=at(a,j+1)
      q.face(A,B,C,D,M.cloth,tones[j],[.58,.68,.98,.86])
      if(a[1]===-1&&b[1]===-1)q.w.detail(3,()=>{
        for(let i=0;i<3;i++){
          const frac=(i+1)*.231
          const rise=(aa,dd,k)=>[aa[0]+(dd[0]-aa[0])*frac,aa[1]+(dd[1]-aa[1])*frac+k,
            aa[2]+(dd[2]-aa[2])*frac-.00065]
          q.face(rise(A,D,0),rise(B,C,0),rise(B,C,.0011),rise(A,D,.00135),
            M.plain,wide?(i%2?0xb99756:0x5b3c23):(i%2?0xc5bba4:0x776752),r(.67,.93))
        }
      })
    }
  }
  // Tape, docket and string follow the same four-by-three creases as
  // the top sheet. Interpolate the two components of its displacement.
  const curve=(s,n,fn)=>{
    const a=(1+s)*.5*n,i=Math.max(0,Math.min(n-1,Math.floor(a)))
    return fn(2*i/n-1)*(1-a+i)+fn(2*(i+1)/n-1)*(a-i)
  }
  const pt=(u,v)=>[u*(rx+.007),height+.008+curve(u,4,t=>.0045*t*t-.0032*cos(t*3))
    +curve(v,3,t=>.0045*t*t+.0021*sin(t*6)),v*(rz+.008)]
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const at=(a,b)=>pt(a/2-1,b*2/3-1)
    const [m,c,uv]=wide?[M.cloth,0xaf8652]:patch(q,7,i/4,j/3,.25,1/3)
    q.face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),m,c,[.96,.98,1,.98],uv)
  }
  if(wide){
    // The top piece is a flattened carton with two taped flaps and a torn
    // shipping docket. Its exposed nose shows the corrugated centre.
    const crease=(a,b,y=.00074)=>{
      const p=pt(a,b)
      p[1]+=y
      return p
    }
    for(let j=0;j<3;j++){
      const a=j*2/3-1,b=a+2/3
      q.face(crease(-.14,a),crease(.12,a),crease(.122,b),crease(-.135,b),M.cloth,0x79532d,.87)
      q.face(crease(-.022,a,.0011),crease(.013,a,.0011),crease(.012,b,.0011),crease(-.012,b,.0011),M.plain,0x634328,.87)
    }
    const [m,c,uv]=patch(q,7,.54,0,.381,.417)
    q.face(crease(.24,-.47),crease(.694,-.621),crease(.758,-.061),crease(.312,.056),m,c,[.87,.92,.82,.83],uv)
    for(let j=0;j<29;j++){
      const a=j*.058-.91
      q.face(crease(a,-1.005,0),crease(a+.03,-1.005,-.004),crease(a+.053,-1.005,-.001),
        crease(a+.048,-1.005,.0005),M.cloth,j%2?0x715331:0x624021,.82)
    }
  }
  // Crumpled edges under the upper spread, including the exposed end.
  for(const [a,b] of walls){
    const n=a[0]===b[0]?3:4
    const pos=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n]
    const point=t=>corner(...pos(t),6)
    const line=t=>pt(...pos(t))
    for(let t=0;t<n;t++)q.face(point(t),point(t+1),line(t+1),line(t),M.cloth,wide?0x967449:0xbeb093,[.66,.61,.93,.9])
  }
  for(const k of [-1,1]){
    const a=k*.52+r(-.041,.055),color=wide?0x49635a:0x674d33
    const end=side=>{
      const d=side*(rz+.0055)
      return [a*rx,beneath(a*rx,d)+.0008,d]
    }
    const path=[end(-1),[a*rx,height-.005,-rz-.005]]
    for(let j=0;j<4;j++){
      const p=pt(a,j*2/3-1)
      p[1]+=.00165
      path.push(p)
    }
    path.push([a*rx,height-.004,rz+.005],end(1))
    for(let i=0;i<path.length-1;i++)q.bar(path[i],path[i+1],.002,M.cloth,color,3)
    const [u,v,w]=path[3]
    q.box(u,v+.001,w,.0075,.005,.011,M.cloth,color,.93,4)
    q.bar([u,v+.002,w],[u+.017,v+.005,w-.014],.0019,M.cloth,color,3)
  }
  return q
}

export function folded(f,site,r){
  const k=site.household??0
  bundle(f,site,r,-.141,.011,r(-.089,.116),[.076,.116,.054,.091][k%4],k%2===1)
  upright(f,site,r,k%6,.143,.073)
  if(k%3!==1)upright(f,site,r,(k+1)%6,.218,-.019)
  if(k%3!==2)upright(f,site,r,(k+2)%6,.066,-.053)
}

// Three low slats form an improvised return box. A Tianfu bottle carries
// kiln-fired white lettering. The squat oil flask has a handwritten scrap.
export function crate(f,site,r){
  const x=.052,z=.009,angle=r(-.112,.107),y=site.support(x,z,.179,.106)+.009
  const k=site.household??0
  const q=f.child(x,y,z,angle),timber=[0x796042,0x96785c,0x56645a,0x5e4d38][k%4]
  for(const s of [-1,1]){
    const foot=(u,v)=>{
      const X=x+u*cos(angle)+v*sin(angle),Z=z-u*sin(angle)+v*cos(angle)
      return [u,site.ground(X,Z)-y,v]
    }
    const l=.124*s-.018,h=l+.036,d=.092
    const floor=[foot(l,-d),foot(h,-d),foot(h,d),foot(l,d)]
    for(let i=0;i<4;i++){
      const p=floor[i],t=floor[(i+1)%4]
      q.face(p,t,[t[0],0,t[2]],[p[0],0,p[2]],M.wood,0x573e29,[.51,.45,.87,.91])
    }
  }
  for(let i=0;i<4;i++)q.box((i-1.5)*.086,.007,0,.085,.014,.19,M.wood,
    tint(timber,r(.72,1.21)),.79)
  for(const s of [-1,1]){
    q.box(s*.166,.059,0,.014,.116,.189,M.wood,tint(timber,r(.86,1.12)))
    for(let i=0;i<2;i++){
      if(i&&s<0){
        q.box(-.138,.081,-.099,.087,.045,.01,M.wood,0x8c714f)
        q.box(.155,.081,-.099,.055,.045,.01,M.wood,0x83633e)
        for(let j=0;j<7;j++){
          const x=-.096,y=.06+.0062*j,d=r(.006,.024)
          q.face([x,y,-.104],[x+d,y+.002,-.103],[x+d*.74,y+.004,-.103],[x,y+.007,-.104],
            M.wood,tint(0xa08358,r(.71,1.09)))
        }
      }else q.box(.001,.027+.054*i,s*.099,.365,.045,.01,M.wood,i?0x8c714f:0x695339)
      for(const t of [-1,1])q.bar([t*.166,.024+.053*i,s*.104],[t*.166,.024+.053*i,s*.106],.0033,M.metal,0x48352d,5,.0033,1)
    }
  }
  bottle(q.child(-.036,.014,.023,-.22+.31*k),(5+k)%6,r)
  if(k%2===0)soda(q.child(.046,.014,-.021,.35),{seed:14553+k*113,lite:true,empty:true})
  else if(k%3===0)bottle(q.child(.071,.014,-.027,.52),k%6,r)
  // Folded cardboard plugging the larger gap. Stitched with a pale cord.
  const pad=q.child(-.116,.014,-.007,-.082)
  for(let i=0;i<5;i++){
    const h=.112+r(-.012,.002)
    pad.box(i*.008,h*.5,-.008*r(),.007,h,.129,M.cloth,i%2?0x786348:0xb09c75,1,4)
  }
  pad.bar([-.005,.061,-.073],[.036,.063,-.073],.002,M.cloth,0xe9d59b,4)
  q.w.detail(3,()=>{
    for(let i=0;i<21;i++){
      const x=r(-.158,.141),y=.018+(i%2&&x<-.139?.054:0)+r(-.011,.018)
      q.panel(x,y,-.1044,r(.002,.044),r(.00075,.0025),M.plain,i%2?0x36281e:0x987b51,.91)
    }
  })
}
