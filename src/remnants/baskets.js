import {M, TAU, sin, cos, tint, blend, abs, PI} from '../math.js'
import {polar, pick, scrap, fill} from './scraps.js'

// Split bamboo. Every other horizontal strip passes under the uprights.
// The upper courses carry a torn section with isolated projecting fibres.
export function basket(f,s,r){
  const citrus=s.kind==='citrus',shallow=s.kind==='peel',woody=s.kind==='stalks'
  const R=s.radius-.029,h=citrus?.267:shallow?.131:woody?.301:.226
  const n=shallow?16:22,rows=shallow?7:12,split=woody?7:citrus?18:5
  const phase=r(-.4,.3)
  const cane=woody?0x987343:shallow?0x916439:citrus?0xaa855a:0x998252
  const hp=s.ground(0,0),spokes=[]
  const ring=(i,t,offset=0)=>{
    const a=i*TAU/n+phase,cut=Math.min(abs(split-i),n-abs(split-i))
    const dent=t*t*(cut<3?.12*(1-cut/3):0)
    const radius=R*(.716+.284*t+.036*sin(a*3)+.013*cos(a*7)-dent)+offset
    const y=hp+h*t*(1+.047*sin(a*2)+.018*sin(a*5)-dent*.87)
    const p=polar(a,y,radius)
    if(t===0)p[1]=s.ground(p[0],p[2])-.001
    return p
  }

  for(let i=0;i<n;i++){
    const cracked=i===split||i===split-1
    const top=ring(i,1),end=ring((i+1)%n,1)
    spokes.push(ring(i,woody?.55:shallow?.53:.64))
    if(!cracked){
      f.bar(top,end,.0067,M.wood,tint(cane,r(.69,.88)),5)
      if(i%4===1)f.w.detail(3,()=>{
        for(const t of [.12,.19,.26])f.bar(blend(top,end,t),blend(top,end,t+.05),.0075,M.cloth,0x6d4d30,5)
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
      f.face(reed(i-.075,t),reed(i+.075,t),reed(i+.075,v),reed(i-.075,v),M.wood,col)
    }
    for(let j=0;j<rows;j++){
      if(cracked&&j>=rows-(i===split?3:2))continue
      const t=j/rows,v=(j+.95)/rows,d=((i+j)%2?1:-1)*.0028
      const shade=.53+.45*t
      f.face(ring(i,t,d),ring((i+1)%n,t,-d),ring((i+1)%n,v,-d),ring(i,v,d),
        M.plank,tint(cane,r(.77,1.13)),[shade*.88,shade*.87,shade*1.05,shade])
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
    for(let j=0;j<(shallow?5:7);j++){
      const a=j*2.399,rho=r(.32,.57)*R
      const x=rho*cos(a),z=rho*sin(a)
      // Tangled skins and leaf stalks above a dark bed of compost. The
      // arched centres curl upwards, the ends dip back into the heap.
      const length=R*r(.63,1.05),phase=r(0,1.5)
      const skin=citrus||shallow
      const col=pick(r,skin?[0xd98737,0xc08b46,0xa36b26,0xc07629]:[0x859440,0xb5bd64,0xbfc78f,0x797f38])
      const u=sin(a),v=cos(a)
      let prev
      for(let i=0;i<=8;i++){
        const t=i/8,dx=(t-.5)*length,dz=sin(t*5+phase)*R*.084
        const row=[]
        for(let k=-1;k<=1;k++){
          const offset=dz+k*R*(skin?.092:.167)*r(.68,1.11)
          const X=x+dx*u-offset*v,Z=z-dx*v-offset*u
          const curl=sin(t*PI)*R*(skin?.29:.26)
          const edge=R*(skin?.067*sin(t*5)*k:.078*abs(k))*sin(t*PI)
          const Y=surface(X,Z)+curl+edge-.008
          row.push([X,Y,Z])
        }
        if(prev){
          f.face(prev[0],row[0],row[1],prev[1],M.cloth,tint(col,r(.86,1.15)),[.81,.81,1,1])
          f.face(prev[1],row[1],row[2],prev[2],M.cloth,col,[1,1,.79,.79])
          if(!skin)f.bar(prev[1],row[1],.0044-.003*t,M.plain,0xddcc93,3)
          else if(j%2)f.bar(prev[0],row[0],.0019,M.plain,0xd9b375,3)
        }
        prev=row
      }
    }
    for(let i=0;i<(shallow?4:6);i++){
      const a=i*2.399,q=r(.19,.55)*R
      scrap(f,r,surface,q*cos(a),q*sin(a),R*r(.53,.83),a+1.65,
        (citrus||shallow)&&i%3?'peel':'leaf')
    }
    if(woody)for(let i=0;i<16;i++){
      const x=r(-.48,.24)*R,z=r(-.41,.38)*R
      const p=[x,surface(x,z)-.008,z],q=[x+r(.006,.09),hp+h+r(-.035,.109),z+r(-.067,.048)]
      const col=pick(r,[0xa59e53,0x746f3b,0xb7b779,0x96a24c])
      f.bar(p,q,r(.006,.015),M.wood,col,5,.0048,1)
      const side=blend(p,q,.6)
      side[0]-=.036
      f.face(blend(p,q,.22),blend(p,q,.61),q,side,M.cloth,tint(col,.74),.84)
    }
  })
}
