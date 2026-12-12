import {M, TAU, PI, mix, tint, sin, cos, blend} from '../math.js'
import {pick, loop, polar, fill, carrier, scrap, rubble} from './scraps.js'

// Rolled seams, bent wire handles and a few surviving bands of paint.
// The enamel pot has lost a section of its rim and the glaze underneath.
const metal={
  pail:   [.354,0x758686,0x855344,.5,.83],
  scraps: [.408,0x8c8473,0x385552,.56,.73],
  drum:   [.526,0x646957,0x99583c,.46,.92],
  enamel: [.287,0xafa88c,0x335656,.58,.78],
  pot:    [.183,0x845b3b,0x523b31,.41,.61],
  bowl:   [.129,0xa9a695,0x3d5669,.43,.47]
}

export function bin(f,s,r){
  const [h,skin,band,ratio,taper]=metal[s.kind]
  const crock=s.kind==='pot'||s.kind==='bowl',drum=s.kind==='drum'
  const n=18,R=s.radius-(crock?.011:.022),m=crock?M.tile:M.metal
  const oxide=crock?0x866f5b:0x704b35,bright=crock?0xc4aa7a:0xa39c8a
  const phase=r(0,.6)
  const height=s.ground(0,0),dings=Array.from({length:n},()=>r(.96,1.01))
  const ring=(t,offset=0)=>dings.map((ding,i)=>{
    const a=i*TAU/n+phase,chip=crock&&i>=4&&i<=6
    const width=(crock?1-(1-t)**2*(1-taper):mix(taper,1,t))*ding
    const dent=i===9||i===10?(1-.061*t*t):1
    const y=height+t*h*(chip?[.76,.46,.83][i-4]:1+.011*cos(a*3))
    const p=polar(a,y,R*width*dent+offset)
    if(!t)p[1]=s.ground(p[0],p[2])-.0012
    return p
  })
  const bottom=ring(0),heel=ring(.05,.003),shoulder=ring(crock?.56:.76),lip=ring(.964)
  const fold=ring(.98,.005),top=ring(1,.004),turn=ring(1,-.004),inner=ring(.963,-.004)
  loop(f,bottom,heel,m,tint(skin,.6),.55)
  loop(f,heel,shoulder,m,skin,[.47,.47,.93,.94])
  loop(f,shoulder,lip,m,skin,[.93,.92,1,1])
  loop(f,lip,fold,m,oxide,.69)
  loop(f,fold,top,m,crock?band:bright)
  loop(f,top,turn,m,crock?band:bright)
  loop(f,turn,inner,m,tint(skin,.8))
  // The backing face at the wall is double-sided. The rough heap seals
  // each side at its true cross-section, without a second interior cylinder.
  const q=crock?ratio/.56:(ratio-.05)/.71
  const edge=heel.map((p,i)=>blend(p,shoulder[i],q))
  const surface=fill(f,r,edge,0x39332b)

  f.w.detail(2,()=>{
    // Chipped bands and islands of rust sit on the faceted wall itself.
    const paint=(base,end,i,u,v,d=.00065)=>{
      const j=(i+1)%n
      const p=blend(blend(base[i],end[i],v),blend(base[j],end[j],v),u)
      p[0]+=d*cos((i+.5)*TAU/n+phase)
      p[2]+=d*sin((i+.5)*TAU/n+phase)
      return p
    }
    for(let i=0;i<n;i++){
      if(r()>.12){
        const u=r(0,.09),v=r(.92,1)
        const point=(u,v)=>paint(shoulder,lip,i,u,v)
        f.face(point(u,.5),point(v,.51),point(v,.78),point(u,.77),m,band,r(.67,1.04))
        if(drum||crock)f.face(point(0,.12),point(1,.12),point(1,.19),point(0,.19),m,band,.91)
      }
      if(!crock){
        f.bar(shoulder[i],shoulder[(i+1)%n],.0034,m,tint(skin,.87),4)
      }
    }
    for(let l=0;l<(crock?9:22);l++){
      const i=Math.floor(r(0,n)),u=r(.2,.78),v=r(.18,.74)
      const w=r(.054,.21),h=r(.026,.17)
      const p=(x,y)=>paint(heel,shoulder,i,x,y)
      const tip=p(u,v-h*r(.6,1.01))
      f.face(p(u-w,v),tip,p(u+w*.91,v+.38*h),p(u+w*.15,v+h),m,tint(oxide,r(.68,1.1)),.84)
      const stain=(x,y)=>paint(heel,shoulder,i,x,y,.00117)
      f.face(stain(u,v-.75*h),stain(u+w*.3,v),stain(u+w*.1,v+h*.25),stain(u-w*.57,v-.23*h),m,0x49382b,.76)
    }
    if(!crock){
      const pin=[]
      for(const i of [0,n/2]){
        const p=shoulder[i],q=polar(i*TAU/n+phase,p[1],R+.012)
        f.bar(p,q,.014,m,oxide,7,.009,1)
        pin.push(q)
      }
      let last=pin[0]
      for(let i=1;i<=16;i++){
        const a=i*PI/16
        const p=i===16?pin[1]:polar(phase-a,pin[0][1]-sin(a)*R*.95,R+.012)
        f.bar(last,p,.0036,m,i>5&&i<11?0x5d584a:0x60584a,5,i>5&&i<11?.006:.0036)
        last=p
      }
      carrier(f,r,surface,-.21*R,-.2*R,.503*R,.407*h,
        pick(r,[0x4f5455,0x77614f,0x633831,0x918875,0x3e4441]))
      carrier(f,r,surface,.33*R,.43*R,.288*R,.247*h,
        pick(r,[0x4b514e,0x8f4736,0x989785,0xb8ae9b]))
    }
    for(let i=0;i<(crock?7:12);i++){
      const a=i*2.399,q=R*r(.42,.66)
      const x=q*cos(a),z=q*sin(a)
      const heap=(x,z)=>surface(x,z)-.002
      rubble(f,r,heap,x,z,R*r(.109,.24),R*r(.067,.203),pick(r,[0x574539,0x6a6643,0x827648,0x91876f,0x624e3e]))
      if(i%2)scrap(f,r,surface,x,z,R*r(.39,.61),a+1.57,crock?'leaf':pick(r,['paper','leaf','paper','peel']))
    }
    // Folded, water-darkened packing slip lodged behind the handles.
    if(!crock){
      const angle=phase-1.35
      const sheet=(x,t)=>{
        const a=angle+x*.31
        const p=polar(a,0,R*(.59+.22*t+.07*sin(x*4)))
        const y=surface(p[0],p[2])-.007
        p[1]=mix(y,height+h*.93+.016*x,t)
        return p
      }
      for(let i=0;i<5;i++){
        const a=i*.4-1,b=a+.4
        const col=0xc4b99e
        f.face(sheet(a,0),sheet(b,0),sheet(b,1),sheet(a,1),M.cloth,col,[.47,.42,.93,.95])
        for(const t of [.44,.51,.63,.73,.86]){
          const ink=(x,t)=>{
            const p=blend(sheet(x,0),sheet(x,1),t)
            return [p[0]*.987,p[1],p[2]*.987]
          }
          f.face(ink(a,t),ink(b,t),ink(b,t+.019),ink(a,t+.019),M.cloth,t===.86?0x80453b:0x685f55)
        }
      }
    }
    // Discarded chopsticks slant against the inner edge.
    if(s.kind==='scraps'||s.kind==='enamel')for(const x of [.035,.049]){
      const p=[x,surface(x,-.078)-.009,-.078]
      f.bar(p,[x+.036,p[1]+.217,-.119],.0022,M.wood,0xb29568,5,.003,1)
    }
  })
}
