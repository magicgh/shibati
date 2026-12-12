import {heelFace} from './contact.js'
import {M, TAU, sin, cos, tint, blend, abs} from '../math.js'
import {polar, pick, scrap, fill} from './scraps.js'

// Split bamboo. Every other horizontal strip passes under the uprights.
// The upper courses carry a torn section with isolated projecting fibres.
export function basket(f,s,r){
  const citrus=s.kind==='citrus',shallow=s.kind==='peel',woody=s.kind==='stalks'
  const R=s.radius-.029,h=citrus?.197:shallow?.102:woody?.253:.174
  const n=shallow?16:22,rows=shallow?7:12,split=woody?7:citrus?18:5
  const phase=r(-.4,.3)
  const cane=woody?0x987343:shallow?0x916439:citrus?0xaa855a:0x998252
  const hp=s.ground(0,0),spokes=[]
  const ring=(i,t,offset=0)=>{
    const a=i*TAU/n+phase,cut=Math.min(abs(split-i),n-abs(split-i))
    if(t>0&&t<1)t+=.011*sin(3.7*a+13*t)*sin(3.14*t)
    const dent=t*t*(cut<3?.12*(1-cut/3):0)
    const radius=R*(.716+.284*t+.036*sin(a*3)+.013*cos(a*7)-dent)+offset
    const y=hp+h*t*(1+.047*sin(a*2)+.018*sin(a*5)-dent*.87)
    const p=polar(a,y,radius)
    if(t===0)p[1]=s.ground(p[0],p[2])-.00044
    return p
  }

  for(let i=0;i<n;i++){
    const cracked=i===split||i===split-1
    const top=ring(i,1),end=ring((i+1)%n,1)
    spokes.push(ring(i,woody?.55:shallow?.53:.64))
    if(!cracked){
      f.bar(top,end,.0047,M.wood,tint(cane,r(.69,.88)),5)
      if(i%4===1)f.w.detail(3,()=>{
        for(const t of [.12,.19,.26])f.bar(blend(top,end,t),blend(top,end,t+.05),.0053,M.cloth,0x6d4d30,5)
      })
    }
    const col=tint(cane,r(.7,1.02)),stop=i===split?1.075:1
    const reed=(u,t)=>{
      const p=ring(u,t,.0006)
      if(t>.8&&i===split){p[0]+=.085*(t-.8);p[2]-=.016*(t-.8)}
      return p
    }
    for(let j=0;j<3;j++){
      const t=j*.34,v=j===2?stop:t+.34
      const a=reed(i-.075,t),b=reed(i+.075,t),c=reed(i+.075,v),d=reed(i-.075,v)
      if(j)f.face(a,b,c,d,M.wood,col)
      else heelFace(f,a,b,c,d,s.ground,M.wood,col,1,.00044)
    }
    for(let j=0;j<rows;j++){
      if(cracked&&j>=rows-(i===split?3:2))continue
      const t=j/rows,v=(j+.95)/rows,d=((i+j)%2?1:-1)*.0018
      const shade=.53+.45*t
      const a=ring(i,t,d),b=ring((i+1)%n,t,-d),c=ring((i+1)%n,v,-d),e=ring(i,v,d)
      const tone=tint(cane,r(.77,1.13)),light=[shade*.88,shade*.87,shade*1.05,shade]
      if(j)f.face(a,b,c,e,M.plank,tone,light)
      else heelFace(f,a,b,c,e,s.ground,M.plank,tone,light,.00044)
    }
    if(cracked)f.w.detail(2,()=>{
      for(let k=0;k<3;k++){
        const p=ring(i+(i===split?1:0),1-k*.064),q=ring(i+r(.25,.76),r(.83,1.15)-k*.04)
        q[2]-=r(.013,.03)
        f.bar(p,q,.0026,M.wood,0xc6a271,3,.0009)
      }
    })
  }

  // Half-crushed, slightly dark centres. Leaves cover part of each stem.
  const surface=fill(f,r,spokes,woody?0x6e5737:0x656035)
  f.w.detail(2,()=>{
    // Torn cups of pith and leaf tips sit on a darker bed of peelings.
    // Their lengths follow the produce, independently of basket diameter.
    const skin=citrus||shallow
    const spin=r(-.39,.19)
    const count=shallow?11:skin?17:13
    for(let i=0;i<count;i++){
      const a=i*2.399+spin,q=Math.sqrt((i+.5)/count)*R*.664
      const peel=skin&&i%5!==1
      const size=peel?r(.041,.092):r(.048,woody?.114:.129)
      const len=Math.min(size,R*(shallow?.62:.71))
      scrap(f,r,surface,q*cos(a),q*sin(a),len,a+r(1.22,1.89),peel?'peel':'leaf')
    }
    if(woody)for(let i=0;i<16;i++){
      const x=r(-.48,.24)*R,z=r(-.41,.38)*R
      const p=[x,surface(x,z)-.008,z],q=[x+r(.006,.09),hp+h+r(-.033,.073),z+r(-.067,.048)]
      const col=pick(r,[0xa59e53,0x746f3b,0xb7b779,0x96a24c])
      f.bar(p,q,r(.004,.01),M.wood,col,5,.0039,1)
      const side=blend(p,q,.6)
      side[0]-=.036
      f.face(blend(p,q,.22),blend(p,q,.61),q,side,M.cloth,tint(col,.74),.84)
    }
  })
}
