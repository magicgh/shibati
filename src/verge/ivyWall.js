import { M, clamp, floor, max, min, mix, rng, scales } from '../math.js'

// Match the mortar courses in M.block, with a small tear in the bed joint.
// The backing mesh UV includes its reflection on the opposite side of the lane.
export function joint(y,H,site){
  if(!site.wallUV)return y
  const [,v,,dv]=site.wallUV
  const course=1/(dv*12)
  const h=(Math.round((v+y*dv)*12)/12-v)/dv
  return h<.032?h+course:h>H-.032?h-course:h
}

export function seep(f,seed,site,x,y,water,woody){
  const r=rng(seed^0x3673d85c)
  const A=site.width/2,H=site.height
  const [u,v,du,dv]=site.wallUV??[0,0,1/scales[M.block],1/scales[M.block]]
  const tone=site.wallShade??.85,rock=site.wallColor??0x6c695e
  const stain=(((rock>>16)*.835)<<16)|((((rock>>8)&255)*.886)<<8)|((rock&255)*.77)
  const face=(q,m,c,t)=>{
    const uv=[]
    for(const [a,b] of q)uv.push(u+a*du,v+b*dv)
    f.face(...q,m,c,t,uv)
  }
  // A discontinuous tide mark wicks from mortar, widening at the foot.
  // Both halves share the original masonry's bump map, including its joints.
  const tail=clamp(x+r(-.086,.086),-A+.073,A-.073)
  const runs=floor(1.37+water*1.42)+(woody?1:0)
  for(let i=0;i<runs;i++){
    let a=clamp(tail+r(-.078,.078),-A+.043,A-.043)
    let b=i===0?y:clamp(joint(H*r(.13,.65),H,site),.022,H-.022)
    const rise=b<.19?1:-1
    const span=min(r(.08,.465)*(.75+water*.41),rise===1?H-.012-b:b-.012)
    const size=r(.011,.039)*(i===0?1.12:.81)
    const z=-.00088-i*.00019
    let last,prev
    for(let j=0;j<=4;j++){
      const t=j/4
      const width=size*(j===4?.07:r(.46,1.05))*(1-.43*t)
      const cx=clamp(a+r(-.28,.28)*size,-A+.05,A-.05)
      const cy=b+span*rise*t
      const row=[[cx-width*r(.73,1.09),cy,z],[cx,cy,z],[cx+width*r(.57,1.02),cy,z]]
      const dark=(j===4||j===0?.94:r(.64,.81))*tone
      if(last){
        face([last[0],last[1],row[1],row[0]],M.block,stain,[tone,prev,dark,tone])
        face([last[1],last[2],row[2],row[1]],M.block,stain,[prev,tone,tone,dark])
      }
      last=row;prev=dark
    }
  }
  // An interrupted crevice, scale chips and the compressed black edge of
  // the old bed joint beneath the exposed root neck.
  const longest=min(A-Math.abs(x)-.016,woody?.18:.113)
  for(const d of [-1,1]){
    let a=x,b=y,w=woody?.011:.006
    const dx=d*longest*r(.08,.23)
    for(let k=1;k<=5;k++){
      const X=clamp(a+dx*r(.54,1.22),-A+.005,A-.005)
      const Y=clamp(b+r(-.004,.005),.015,H-.015),h=w*r(.37,.97)
      const z=-.00181
      face([[a,b-w,z],[X,Y-h,z],[X,Y+h,z],[a,b+w,z]],M.block,rock,[.45,.51,.32,.35])
      if(k===1||r()<.37)face([[a,b+w,z],[X,Y+h,z],[X,Y+h+.002,z],[a,b+w+r(.002,.005),z]],M.block,rock,[1,.84,1.07,.97])
      a=X;b=Y;w=h
    }
  }
  // Moss crust occurs in small colonies on damaged joints, not a green border.
  const count=floor(3+11*water)
  for(let i=0;i<count;i++){
    const dx=clamp(x+(r()-.5)*.212,-A+.016,A-.016)
    const dy=clamp(y+r(-.013,.013),.013,H-.013)
    const a=r(.002,.013),b=a*r(.33,.81),z=r(-.0039,-.0021)
    face([[dx-a,dy-b*.53,z],[dx+a*.41,dy-b,z],[dx+a,dy+b*.46,z],[dx-a*.62,dy+b,z]],
      M.detail,r()<.7?0x505437:0x73804a,[.49,.66,.87,.76])
  }
}
