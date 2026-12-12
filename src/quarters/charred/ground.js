import { M, rng, tint, mix, sin, cos, PI } from '../../math.js'
import { beam, fibres, planks, nail } from './timber.js'
import { casement } from './upper.js'
import { threshold, scars } from './scars.js'

function courses(f,l,r,b,n,z,random){
  const step=.078
  const width=r-l,t=b+step*n
  f.panel((l+r)/2,(b+t)/2,z+.011,width,t-b,M.brick,0x8b735e,[.49,.51,.83,.91])
  f.w.detail(2,()=>{
    for(let i=0;i<n;i++){
      let left=l
      const a=b+i*step
      const base=0x98664c
      for(let k=0;left<r-.025;k++){
        let w=k===0&&i%2===0?.119:random(.204,.268)
        if(left+w>r-.063)w=r-left
        const x=left+.003,y=a+random(.002,.006),p=z+random(-.008,.002)
        const c=tint(random()<.17?0x8b7a68:base,random(.74,1.11))
        const h=a+step-random(.002,.006)
        const k1=left+w-.005
        const fade=mix(.52,.94,(i+.25)/n)
        f.face([x,y,p],[k1,y+.001,p+.002],[k1,h,p],[x,h-.001,p],M.render,c,
          [.79*fade,.86*fade,fade,fade])
        f.face([x,h-.001,p],[k1,h,p],[k1,h,z+.013],[x,h-.001,z+.013],M.concrete,tint(c,1.14))
        f.w.detail(3,()=>{
          for(const [u,by,ty,dz] of [[x,y,h-.001,p],[k1,y+.001,h,p+.002]])
            f.face([u,by,dz],[u,by,z+.013],[u,ty,z+.013],[u,ty,p],
              M.render,c,[fade*.53,fade*.42,fade*.55,fade*.72])
        })
        if(random()<.21){
          const j=random(.016,.058)
          f.face([x,y,p-.004],[x+j,y,p-.004],[x+.018,y+.012,p-.004],
            [x,y+.023,p-.004],M.concrete,0x937f66,fade)
        }
        left+=w
      }
    }
  })
}

// An old post has lost a narrow sliver from one edge. The board alongside
// is packed out and strapped to the surviving core, showing pale saw marks.
function post(f,x,deck,uv,charred,random){
  const w=charred?.185:.165,h=.235
  const p=f.child(x,0,0)
  p.box(0,h*.5-.033,0,.223,h+.066,.24,M.stone,0x83745f,[.49,.55,.92,.82],5)
  p.box(0,.212,0,.199,.047,.209,M.stone,0x706455,.95,5)
  const col=charred?0x3c3127:0x644b39
  const u=-w/2,b=h-.022,t=deck-.075
  const z=-.079
  if(!charred){
    p.face([u,b,z],[-u,b,z],[-u-.009,t,z],[u+.01,t,z],M.wood,col,
      [.69,.79,.91,.81],[random(),0,w/.94,(t-b)/.94])
    for(const s of [-1,1]){
      const x=s*w/2
      p.face([x,b,z],[x,b,.141],[x-s*.009,t,.141],[x-s*.009,t,z],M.wood,col,.86)
    }
    return
  }
  // The charred post loses material along its exposed right arris. Sample
  // the same vertical strip continuously around the surviving bevel.
  const [fu,fv,du,dv]=uv(0),fractions=[0,.14,.63,.89,1]
  const levels=[0,.056,.148,.279,.313,.376,.459,.49,.562,.662,.73,.866,.938,1]
  const wear=rng(0x5219)
  let previous
  for(let j=0;j<levels.length;j++){
    const v=levels[j],h=mix(b,t,v)
    const chip=wear(.001,.006)+(j===7||j===8?.012:j===4?.007:0)
    const low=u+.01*v,high=-u-.009*v-chip
    const pts=fractions.map((dx,i)=>[mix(low,high,dx),h,
      i===4?z+chip*.63:i===0?z+.003:z-.0015+wear(-.0012,.0012)])
    if(previous){
      const a=levels[j-1]
      for(let i=0;i<4;i++){
        const k=fractions[i],s=fractions[i+1]
        p.face(previous[i],previous[i+1],pts[i+1],pts[i],M.sign,0xffffff,
          i===3?[.88,.59,.74,.91]:[.88,.94,.93,.89],[fu+du*k,fv+dv*a,du*(s-k),dv*(v-a)])
      }
      for(const i of [0,4]){
        const A=previous[i],B=pts[i]
        p.face(A,[A[0],A[1],.141],[B[0],h,.141],B,M.wood,col,.8)
      }
    }
    previous=pts
  }
  const pl=-w/2-.079,pr=-w/2+.006
  p.box((pl+pr)/2,1.318,-.027,pr-pl,2.182,.145,M.wood,0x916b4a,.96,1)
  p.panel((pl+pr)/2,1.318,-.101,pr-pl-.003,2.176,M.sign,0xffffff,[.68,.79,.94,.88],uv(4,true,.13,.89))
  p.w.detail(1,()=>{
    for(const y of [.514,1.958,2.176]){
      const a=pl-.012,c=-u+.003
      p.box((a+c)*.5,y,-.106,c-a,.039,.009,M.metal,0x5c5346,.87,1)
      for(const x of [a+.006,c-.006])p.box(x,y,.0175,.01,.039,.238,M.metal,0x483f35,.92,1)
      for(const x of [pl+.025,.052])p.bar([x,y,-.109],[x,y,-.117],.012,M.metal,0x73654e,6,.011,1)
    }
  })
  p.w.detail(3,()=>{
    for(let i=0;i<19;i++){
      const x=random(-.055,.045),y=random(.71,2.222)
      const end=y+random(.025,.22),dx=random(-.011,.01)
      const z=-.0808-random(.001,.003)
      p.face([x,y,z],[x+.008,y+.005,z],[x+.004+dx,end,z],[x+.002+dx,end,z],M.bark,0x261f19,.84)
    }
  })
}

function door(f,uv,random){
  const half=.615,b=.146,t=2.155
  threshold(f)
  f.box(0,.173,.023,1.273,.088,.193,M.wood,0x6a4b33,.88,5)
  f.panel(0,1.414,.107,1.295,2.53,M.plank,0x392a20,.66)
  for(const s of [-1,1]){
    const l=s<0?-half:.003,r=s<0?-.003:half
    planks(f,l,r,b,t,.039,4,random,(i)=>{
      if(i===(s>0?1:2)||i===(s>0?3:0))return [M.wood,tint(0x95664b,random(.86,1.21)),
        [random(),random(),.139,1.766],[.51,.61,.92,.86]]
      const low=random(.012,.202),high=random(.756,.993)
      const turn=s>0?i===0:i===1
      return [M.sign,0xffffff,uv(3,i<2,turn?high:low,turn?low:high),
        [random(.43,.63),.65,.88,.97]]
    })
    for(const y of [.364,1.913])beam(f,l+.005,r-.006,y,-.012,.094,.069,0x6c4934)
    f.box(s*(half-.019),1.177,-.005,.042,2.019,.139,M.wood,0x5c412e,.94,7)
    f.w.detail(2,()=>{
      for(const y of [.36,1.911]){
        for(let j=0;j<3;j++)nail(f,s*(.072+j*.19),y+random(-.013,.01),-.012)
        f.box(s*.524,y,-.026,.189,.047,.016,M.metal,0x4e4437,.94,1)
        f.bar([s*.616,y-.056,-.033],[s*.616,y+.056,-.033],.013,M.metal,0x514639,6,.013,1)
      }
    })
  }
  f.box(.022,1.142,.006,.049,1.961,.071,M.wood,0x513925,.94,7)
  beam(f,-half-.055,half+.055,t,-.079,.124,.181,0x60422e)
  f.panel(0,2.391,.065,1.273,.376,M.mesh,0x574a38,.8,[0,0,.72,1])
  for(let i=-5;i<=5;i++)f.box(.107*i,2.391,.031,.029,.385,.047,M.wood,0x795538,1,7)
  f.w.detail(1,()=>{
    // A folded metal hasp sits on both leaves and is held by a short lock.
    f.box(0,1.064,-.001,.381,.083,.106,M.wood,0x61432e,1,1)
    f.box(0,1.065,-.06,.363,.049,.015,M.metal,0x5d554a,1,1)
    f.box(.031,1.063,-.081,.036,.038,.033,M.metal,0x4b3d2d,1,1)
    for(const x of [-.147,.153])nail(f,x,1.067,-.068,true)
    const centre=.031
    let p=[centre-.025,1.016,-.102]
    for(let i=0;i<=7;i++){
      const a=i*PI/7
      const q=[centre-.025*cos(a),1.041+.026*sin(a),-.106+.017*sin(a)]
      f.bar(p,q,.0047,M.metal,0xa58d65,5);p=q
    }
    f.bar(p,[centre+.025,1.016,-.102],.0047,M.metal,0x806e57,5)
    f.box(centre,.989,-.104,.073,.058,.03,M.metal,0xa0804d)
    f.panel(centre,.984,-.121,.027,.012,M.plain,0x403523)
  })
}

export function ground(f,axes,deck,seed){
  const [a,b,c,d]=axes,r=rng(seed^84512),uv=fibres(f.w)
  const l=a+.069,t=b-.081,h=deck-.154
  courses(f,l,t,-.041,7,-.008,r)
  beam(f,l-.009,t+.008,.518,-.023,.082,.141,0x58432c)
  planks(f,l,t,.522,h,.025,12,r,(i,x,j)=>{
    const shade=r(.85,.99)
    if(i===3||i===7)return[M.sign,0xffffff,uv(4,i===3,i===3?.029:.884,i===3?.948:.082),[.47,.6,.83,.81]]
    if(i<4)return[M.wood,0x785842,[r(),0,(j-x)*.91,1.8],[.57,.64,.89,.74]]
    return[M.sign,0xffffff,uv([2,2,1,1,1,0,0,1][i-4],i%2,r(.01,.13),r(.844,.992)),
      [.59,.63,shade,shade*.91]]
  })
  // A small vent has been boxed out in the old smoked wall above the repairs.
  const x=l+.611
  f.box(x,1.843,.014,.88,.551,.063,M.wood,0x4c3628,.95,1)
  f.panel(x,1.845,-.021,.796,.457,M.cloth,0x2b2722)
  for(let j=-2;j<=2;j++)f.panel(x+j*.137,1.845,-.039,.026,.486,M.wood,0x72543e)
  beam(f,x-.501,x+.501,1.569,-.122,.069,.144,0x6d4d34)
  f.w.detail(1,()=>{
    // Cut-back boards are spliced at different heights, with a shallow step
    // where the weathered feet had rested on the sill.
    for(const [i,height] of [[1,.813],[2,.899],[3,.884],[8,.74],[9,.743],[10,.782]]){
      const w=(t-l)/12,u=l+(i+.5)*w
      f.box(u,(height+.519)/2,.021,w-.005,height-.519,.071,M.wood,
        tint(0xa17d58,r(.74,.99)),[.55,.63,.91,.97],1)
      f.w.detail(2,()=>nail(f,u+r(-.029,.032),height-.035,-.015))
    }
    beam(f,t-1.024,t+.02,1.239,-.034,.069,.083,0x805e42)
    for(const j of [1,2,3,4,5])nail(f,t-j*.177,1.24,-.035)
  })
  const begin=c+.069,end=d-.069
  const middle=(begin+end)/2
  courses(f,begin,end,-.056,11,-.011,r)
  f.panel(middle,(h+.8)/2,.018,end-begin,h-.8,M.peel,0xa99a82,[.73,.82,.88,.68])
  casement(f,middle-.069,1.514,-.004,1.348,1.055,3,-1,r,true)
  f.w.detail(1,()=>{
    for(let i=-4;i<=4;i++){
      const u=middle-.069+i*.146
      f.bar([u,.971,-.094],[u,2.075,-.082],.009,M.metal,0x4d493d,4)
    }
    f.box(middle-.069,1.476,-.099,1.366,.027,.022,M.metal,0x514b3e,.96,1)
    for(const i of [-1,1])f.box(middle-.069+.679*i,1.476,-.069,.032,.036,.089,M.metal,0x4e433a)
  })
  for(const x of axes)post(f,x,deck,uv,x===b,r)
  door(f,uv,r)
  scars(f,axes,seed)
  beam(f,a-.081,d+.081,h-.026,-.102,.156,.263,0x543b2b)
  for(const x of axes){
    f.box(x,deck-.134,-.141,.128,.151,.547,M.wood,0x745139,.91,3)
    f.w.detail(1,()=>{
      f.bar([x,deck-.538,-.042],[x,deck-.174,-.34],.061,M.wood,0x60442f,5,.057)
    })
  }
}
