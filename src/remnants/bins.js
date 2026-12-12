import {patch as news} from '../verge/salvageInk.js'
import {heelFace} from './contact.js'
import {M, TAU, PI, mix, tint, sin, cos, blend} from '../math.js'
import {pick, loop, polar, fill, carrier, scrap, rubble} from './scraps.js'

// Rolled seams, bent wire handles and a few surviving bands of paint.
// The enamel pot has lost a section of its rim and the glaze underneath.
// Heights and taper are per vessel. A little domestic pail holds about
// 11 litres, the restaurant slop pail about 18, the one cut drum about 35.
// Decoration bands are worn paint, independent of the rolled wire lip.
const metal={
  pail:   [.254,0x758686,0x855344,.43,.79],
  scraps: [.306,0x8c8473,0x385552,.49,.75],
  drum:   [.409,0x646957,0x99583c,.43,.93],
  enamel: [.217,0xafa88c,0x335656,.52,.78],
  pot:    [.139,0x845b3b,0x523b31,.41,.61],
  bowl:   [.086,0xa9a695,0x3d5669,.43,.47]
}

export function bin(f,s,r){
  const [h,skin,band,ratio,taper]=metal[s.kind]
  const crock=s.kind==='pot'||s.kind==='bowl',drum=s.kind==='drum'
  const n=20,R=s.radius-(crock?.011:.022),m=crock?M.tile:M.metal
  const oxide=crock?0x866f5b:0x704b35,bright=crock?0xc4aa7a:0xa39c8a
  const phase=r(0,.6)
  const height=s.ground(0,0),dings=Array.from({length:n},()=>r(.96,1.01))
  const ring=(t,offset=0)=>dings.map((ding,i)=>{
    const a=i*TAU/n+phase,chip=crock&&i>=4&&i<=6
    const width=(crock?1-(1-t)**2*(1-taper):mix(taper,1,t))*ding
    const dent=i===9||i===10?(1-.061*t*t):1
    const y=height+t*h*(chip?[.76,.46,.83][i-4]:1+.011*cos(a*3))
    const p=polar(a,y,R*width*dent+offset)
    if(!t)p[1]=s.ground(p[0],p[2])-.00046
    return p
  })
  const bottom=ring(0),heel=ring(.05,.003),shoulder=ring(crock?.56:.76),lip=ring(.964)
  const fold=ring(.98,.005),top=ring(1,.004),turn=ring(1,-.004),inner=ring(.963,-.004)
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    heelFace(f,bottom[i],bottom[j],heel[j],heel[i],s.ground,m,tint(skin,.6),.55,.00046)
  }
  loop(f,heel,shoulder,m,skin,[.47,.47,.93,.94])
  loop(f,shoulder,lip,m,skin,[.93,.92,1,1])
  loop(f,lip,fold,m,oxide,.69)
  loop(f,fold,top,m,crock?band:bright)
  loop(f,top,turn,m,crock?band:bright)
  loop(f,turn,inner,m,tint(skin,.8))
  // The backing face at the wall is double-sided. The rough heap seals
  // each side at its true cross-section, without a second interior cylinder.
  const q=(ratio-.05)/(crock?.51:.71)
  const edge=heel.map((p,i)=>blend(p,shoulder[i],q))
  const surface=fill(f,r,edge,0x39332b)

  f.w.detail(2,()=>{
    // Use the two actual triangles of each dented facet, split along
    // its lower-left to upper-right diagonal. A bilinear interpolation
    // would lift a decal off the bent steel or bury half a rust streak.
    const paint=(base,end,i,u,v,d=.00038)=>{
      const j=(i+1)%n,A=base[i],B=base[j],C=end[j],D=end[i]
      const p=A.map((x,k)=>v<u?x+u*(B[k]-x)+v*(C[k]-B[k]):
        x+v*(D[k]-x)+u*(C[k]-D[k]))
      p[0]+=d*cos((i+.5)*TAU/n+phase)
      p[2]+=d*sin((i+.5)*TAU/n+phase)
      return p
    }
    for(let i=0;i<n;i++){
      const point=(u,v)=>paint(shoulder,lip,i,u,v)
      const chipped=r()<.32
      const v=drum?.51:crock?.75:.63,h=drum?.19:crock?.073:.122
      if(chipped){
        const crack=r(.14,.79)
        f.face(point(0,v),point(crack-.06,v+.021),point(crack,v+h*.41),point(0,v+h),m,band,.84)
        f.face(point(crack+.06,v+h*.75),point(1,v),point(1,v+h),point(crack-.01,v+h),m,band,.89)
      }else{
        f.face(point(0,v),point(1,v),point(1,v+h),point(0,v+h),m,band,r(.78,.94))
      }
      if(drum||crock)f.face(point(0,.17),point(1,.17),point(1,.206),point(0,.206),m,band,.83)
      if(!crock)f.bar(shoulder[i],shoulder[(i+1)%n],.0026,m,tint(skin,.87),4)
    }
    for(let l=0;l<(crock?8:18);l++){
      const i=Math.floor(r(0,n)),u=r(.16,.83),v=r(.11,.86)
      const w=r(.021,.099),h=r(.011,.067)
      const p=(x,y,d)=>paint(heel,shoulder,i,u+x*w,v+y*h,d)
      const dark=tint(oxide,r(.67,.88)),light=tint(oxide,r(.9,1.23))
      const a=p(-1,.81),b=p(-.3,.96),c=p(.17,.46),d=p(-.83,.03)
      const e=p(.89,.22),g=p(.63,-.37),h0=p(-.19,-.67)
      f.face(a,b,c,d,m,light,.86)
      f.face(d,c,e,h0,m,dark,.88)
      f.face(e,g,p(.17,-r(.71,1.34)),h0,m,light,.83)
      if(!crock){
        const run=v*r(.024,.19)
        const tip=paint(heel,shoulder,i,u+w*r(-.21,.84),v-h-run)
        f.face(p(-.06,-.54),p(.39,-.72),tip,tip,m,oxide,.72)
      }
    }
    if(!crock){
      const pin=[]
      for(const i of [0,n/2]){
        const p=shoulder[i],q=polar(i*TAU/n+phase,p[1],R+.008)
        f.bar(p,q,.009,m,oxide,7,.006,1)
        pin.push(q)
      }
      let last=pin[0]
      for(let i=1;i<=16;i++){
        const a=i*PI/16
        const p=i===16?pin[1]:polar(phase-a,pin[0][1]-sin(a)*R*.95,R+.008)
        f.bar(last,p,.0023,m,i>5&&i<11?0x5d584a:0x60584a,5,i>5&&i<11?.0053:.0023)
        last=p
      }
      const bag={pail:0x575c5c,scraps:0x733f34,drum:0x77614f,enamel:0x918875}
      carrier(f,r,surface,-.21*R,-.2*R,.503*R,.407*h,tint(bag[s.kind],r(.91,1.03)))
      carrier(f,r,surface,.33*R,.43*R,.288*R,.247*h,
        pick(r,[0x4b514e,0x8f4736,0x989785,0xb8ae9b]))
    }
    for(let i=0;i<(crock?7:12);i++){
      const a=i*2.399,q=R*r(.42,.66)
      const x=q*cos(a),z=q*sin(a)
      const heap=(x,z)=>surface(x,z)-.002
      rubble(f,r,heap,x,z,R*r(.075,.173),R*r(.043,.146),pick(r,[0x574539,0x6a6643,0x827648,0x91876f,0x624e3e]))
      if(i%2)scrap(f,r,surface,x,z,R*r(.254,.491),a+1.57,crock?'leaf':pick(r,['paper','leaf','paper','peel']))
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
        const offset=s.kind==='scraps'?.04:s.kind==='enamel'?.27:drum?.445:.137
        const [m,c,uv]=news(f,7,offset+i*.092,.035,.092,drum?.754:.92)
        f.face(sheet(a,0),sheet(b,0),sheet(b,1),sheet(a,1),m,c,[.47,.42,.93,.95],uv)
      }
    }
    // A pair of used chopsticks stays about 21 cm long even in a small
    // bucket. Keep the submerged ends inside its narrowest cross section.
    if(s.kind==='scraps'||s.kind==='enamel')for(const i of [0,1]){
      const x=R*(.076+.094*i),z=-R*.26
      const p=[x,surface(x,z)-.01,z]
      const dx=.17*R,dz=-(.61-i*.026)*R
      const dy=Math.sqrt((.21+.003*i)**2-dx*dx-dz*dz)
      const q=[x+dx,p[1]+dy,z+dz],tip=blend(p,q,.13)
      f.bar(p,tip,.0018,M.wood,0x845231,5,.002)
      f.bar(tip,q,.002,M.wood,0xb29568,5,.0029,1)
    }
  })
}
