import { M, clamp, floor, max, min, mix, rng, scales } from '../math.js'

// Match the mortar courses in M.block, with a small tear in the bed joint.
// The backing mesh UV includes its reflection on the opposite side of the lane.
export function joint(y,H,site){
  if(!site.wallUV)return y
  const [,v,,dv]=site.wallUV
  const course=1/Math.abs(dv*12)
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
  // Recessed lip around a root where lime has fallen from the bed joint.
  // The dark core follows the seam. Chips above and below slope all the
  // way back to the block, even at an oblique approach along the stairs.
  const longest=min(A-Math.abs(x)-.013,woody?.201:.146)
  for(const d of [-1,1]){
    const span=longest*r(.5,1)
    const gap=woody?.014:.009
    let last
    for(let k=0;k<=9;k++){
      const t=k===9?1:k?r(k-.28,k+.3)/9:0
      const w=gap*(1.04-t**1.33)
      const X=x+d*t*span,Y=y+r(-.0026,.0027)+.0031*Math.sin(t*11)
      const top=Y+r(.46,1.17)*w,bot=Y-r(.51,1.02)*w
      const row=[
        [X,clamp(bot-r(.002,.009),.002,H-.002),0],
        [X,bot,-r(.0023,.0061)],
        [X,top,-r(.002,.0049)],
        [X,clamp(top+r(.0018,.0083),.002,H-.002),0]
      ]
      if(last){
        face([last[1],row[1],row[2],last[2]],M.block,rock,[.55,.62,.39,.44])
        if(k<4||r()<.72)face([last[0],row[0],row[1],last[1]],M.block,rock,[.86,.78,1.46,1.12])
        if(k<5||r()<.56)face([last[2],row[2],row[3],last[3]],M.block,rock,[.47,.54,1.18,.97])
      }
      last=row
    }
  }
  // Moss crust occurs in small colonies on damaged joints, not a green border.
  const count=floor(3+11*water)
  for(let i=0;i<count;i++){
    const dx=clamp(x+(r()-.5)*.212,-A+.016,A-.016)
    const dy=clamp(y+r(-.013,.013),.013,H-.013)
    const a=r(.002,.013),b=a*r(.33,.81),z=r(-.0039,-.0021)
    const pigment=r()<.7?0x557038:0x788644
    const crown=[dx,dy,z-.0026]
    const ring=[[dx-a,dy-b*.53,0],[dx-a*.22,dy-b,0],[dx+a*.63,dy-b*.68,0],
      [dx+a,dy+b*.46,0],[dx+a*.31,dy+b,0],[dx-a*.62,dy+b*.94,0]]
    for(let j=0;j<6;j+=2)
      face([crown,ring[j],ring[j+1],ring[(j+2)%6]],M.detail,pigment,[1.14,.63,.79,.56])
  }
}
