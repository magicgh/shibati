import { M, PI, cos, sin, tint, rng } from '../math.js'
import { vine } from '../plants.js'

// The growth point sits above the soil. A short stub connects it to the
// root below the fill, avoiding accidental rejection of all its leaves by
// the plant-clearance test against the surface of the bed itself.
export function sprout(f,x,y,z,k,n=9){
  const g=f.child(x,y,z)
  g.bar([0,-.009,0],[0,.047,0],.029*k+.004,M.bark,0x63542f,5,.018*k+.006)
  vine(g,0,.045,0,k,n)
}

// Thin sprays of maidenhair in the joints of shaded, damp masonry.
// Rounded pairs peel off the black rachis on successively shorter stems.
function frond(f,size,r){
  const color=tint(0x667a32,r(.681,1.228))
  const bend=r(-.16,.21),tilt=r(.68,1.447)
  const p=(t,b,h)=>[size*(bend*t*t+b),size*(t*(tilt-.811*t)+h),size*(t*(-.43-.49*t))]
  for(let i=0;i<6;i++){
    const t=i/6,q=(i+1)/6
    f.bar(p(t,0,0),p(q,0,0),size*(.009-.005*t),M.wood,0x534b28,3)
    if(i<1)continue
    for(const s of [-1,1]){
      const length=r(.134,.219)*(1.25-.66*t),delta=.113-.047*t
      const u=t+s*.033
      const o=p(u,0,0),a=p(u+.033,s*length*.45,.02)
      const b=p(u+.051,s*length,.014),d=p(u+delta+.033,s*length*.673,.05)
      const e=p(u+delta,s*length*.21,.037),c=tint(color,r(.791,1.116))
      f.bar(o,a,.0015,M.wood,0x574825,3)
      f.face(a,b,d,e,M.creeper,c,[.61,.878,1.117,.923],[0,0,1,1])
    }
  }
}

export function fern(f,x,y,z,size,seed){
  const r=rng(seed),g=f.child(x,y,z)
  g.w.detail(1,()=>{
    for(let j=-2;j<=2;j++)frond(g.child(0,0,0,j*.531+r(-.214,.212)),size*r(.674,1.14),r)
  })
}

export function litter(f,x,y,z,w,d,seed,n){
  const r=rng(seed),g=f.child(x,y,z)
  f.w.detail(2,()=>{
    for(let i=0;i<n;i++){
      const q=g.child(r(-w*.5,w*.5),0,r(-d*.5,d*.5),r(0,2*PI))
      const a=r(.017,.073),b=r(.016,.037),t=r(.003,.016)
      const m=i%4===1?M.stone:M.leaf
      const col=tint(m===M.stone?0x847663:i%5===0?0x748041:0x906731,r(.688,1.179))
      for(const s of [-1,1]){
        q.face([0,.003,-a],[s*b,t,-.811*a],[s*b*.776,t*.284,a*.744],[0,.004,a],
          m,col,[.6,.83,1,.74],[.5,.014,s*.5,.957])
      }
    }
  })
}
