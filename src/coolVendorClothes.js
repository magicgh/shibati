import { M, PI, TAU, abs, cos, max, mix, rng, sin, smooth, tint } from './math.js'
import { colorMix, grid } from './humanMesh.js'
import { oval } from './model.js'

// Block-printed cotton. Each sprig bends around the folds of the fabric.
function sprigs(f,p,panel,pocket){
  const r=rng(p.variant*71233)
  function flower(point,x,y,width,height){
    const phase=r(0,TAU),s=r(.71,1.21)
    for(let j=0;j<7;j++){
      const petal=j<5,a=phase+j*1.257+(petal?0:.52)
      const tone=petal?r()<.32?0x8d5446:0x9e695e:0x69674e
      grid(f,2,3,M.cloth,tone,(u,v)=>{
        const len=(petal?1:1.73)*v*s
        const k=(u-.5)*(.12+.81*sin(PI*v)**.72)*s
        const dx=len*cos(a)-k*sin(a),dy=k*cos(a)+len*sin(a)
        const q=point(x+width*dx,y+height*dy,.0018)
        q[4]=colorMix(tone,0xd9c099,.18*v+.18*abs(2*u-1))
        return q
      })
    }
  }
  for(let j=0;j<7;j++){
    const y=.304-.096*j
    for(let k=0;k<5;k++){
      const x=-.792+k*.365+.111*(j%2)+r(-.057,.057)
      if(y<.055&&y>-.15&&abs(x)<.57)continue
      flower(panel,x,y+r(-.016,.016),.054+.038*smooth(.13,.35,y),.014)
    }
  }
  for(let j=0;j<2;j++)for(let k=0;k<3;k++){
    flower(pocket,.132+.33*k+.061*j,.24+.461*j,.048,.072)
  }
}

// A work apron has a narrow bib, a gathered waist and a skirt standing
// clear of the knees. All piping and pockets follow the same folds.
function apron(f,p,lod){
  const near=lod===0,medium=lod<=1
  const cols=[32,16,10,8][lod],rows=[30,16,9,6][lod]
  const mass=.56+.44*p.build
  const fill=p.coat?.018:p.jacket?.01:0
  const fabric=p.apron,hem=p.floral?0x88453d:tint(fabric,.79)
  const welt=p.floral?0x9d594f:colorMix(fabric,0xcfc2a7,.31)
  const phase=p.variant*TAU
  const waistX=.19*mass+fill,waistZ=.14*mass+fill
  function panel(s,y,offset=0){
    const bib=smooth(.094,.352,y),skirt=smooth(.068,-.382,y)
    const flare=smooth(.077,-.126,y)
    const arc=s*(1.61-.96*bib-.328*skirt)
    const width=waistX-.006*bib+.027*skirt+.012*flare
    const depth=waistZ+.023*bib+.058*flare+.037*skirt
    const folds=cos(s*15+.82*sin(y*13+phase))+.6*sin(s*23+4*y+phase)
    const draw=sin(69*y+9*abs(s)+phase)*max(0,1-abs(y-.086)/.147)
    const ridge=.0053*draw+(.0029+.004*skirt)*folds
    const side=sin(arc),front=cos(arc)
    const rise=(p.floral?.203:.046)*abs(s)**4*skirt
    return [(width+offset+ridge*.52)*side,
      y+rise-.009*(1-s*s)*bib+.0038*sin(s*6+phase)*skirt,
      (depth+ridge+offset)*front+.006*flare,
      .949+.032*draw+.031*folds-.05*s*s]
  }
  grid(f,cols,rows,M.cloth,fabric,(u,v)=>{
    const s=2*u-1,y=mix(-.376,.354,v)
    const a=panel(s,y)
    // Washed-out ridges and an uneven line of dampness at the counter.
    const wet=max(0,1-abs(y+.014-.023*sin(13*s+phase))/.074)
    a[3]*=.98-.118*wet+.028*cos(61*s+y*4.3)
    a[4]=colorMix(fabric,0xcfc7b2,.047*abs(sin(4*s+phase))+.079*(1-v))
    return a
  })
  for(const side of [-1,1]){
    // Crossed ties over the shoulders, with one passing over the other
    // between the shoulder blades. Coordinates follow the collar profile.
    const strap=[
      [.087,.323,.139],[.094,.36,.124],[.096,.396,.104],
      [.096,.43,.078],[.094,.451,.041],[.094,.461,.012],
      [.093,.462,-.023],[.087,.449,-.067],[.07,.412,-.101],
      [.045,.356,-.122],[0,.271,-.128-(side>0?.004:0)],
      [-.054,.179,-.117],[-.112,.084,-.108]
    ]
    const points=medium?strap:strap.filter((a,i)=>i%2===0)
    grid(f,near?4:1,points.length-1,M.cloth,p.floral?hem:fabric,(u,v,i,j)=>{
      const [x,y,z]=points[j]
      const slope=(.24*fill+.0023*side*(1-2*u))*smooth(.41,.456,y)
      return [side*x+.025*(u-.5),y+.002*sin(PI*u)+slope,
        z*mass+fill*Math.sign(z),.867+.126*sin(PI*u)]
    })
    if(medium){
      const band=p.floral?.081:.023
      grid(f,1,rows,M.cloth,hem,(u,v)=>panel(side*(1-band+band*u),mix(-.376,.354,v),.0025))
      const [x,y,z]=panel(side*.774,.336,.004)
      oval(f,x,y,z,.0053,.0053,.0038,M.metal,0x9d876a,near?8:5)
    }
  }
  grid(f,cols,1,M.cloth,p.floral?hem:tint(fabric,.88),(u,v)=>{
    const a=TAU*u,t=sin(a*5+phase)
    return [(waistX+.004)*cos(a),.069+.026*v+.004*t,(waistZ+.007)*sin(a),.934+.051*t]
  },true)
  if(!medium)return
  for(const y of [-.376,.344]){
    grid(f,cols,1,M.cloth,welt,(u,v)=>panel(2*u-1,y+(p.floral&&y<0?.027:.009)*v,.0027))
  }

  // Cash pocket, bound opening, split seam and a folded cotton corner.
  function pocket(u,v,d=0){
    const s=.486*(2*u-1),y=-.132+.171*v-.011*(1-s*s)*v
    return panel(s,y,.005+d+.012*sin(PI*u)*v)
  }
  const count=near?18:10
  grid(f,count,near?9:4,M.cloth,tint(fabric,1.08),(u,v)=>pocket(u,v))
  grid(f,count,1,M.cloth,hem,(u,v)=>pocket(u,.937+.063*v,.0026))
  grid(f,1,9,M.cloth,hem,(u,v)=>pocket(.591+.012*u,v,.0025))
  if(!near)return
  if(p.floral)sprigs(f,p,panel,pocket)
  for(const u0 of [.019,.972,.616]){
    grid(f,1,9,M.cloth,welt,(u,v)=>pocket(u0+.006*u,.024+.902*v,.0029))
  }
  const rag=(u,v)=>{
    const s=.133+.246*u-.024*v
    const y=.021+v*(.033+.014*u+.003*cos(9*u))
    return panel(s,y,.011+.003*sin(u*19))
  }
  grid(f,12,5,M.cloth,0xc8bc9e,rag)
  for(const k of [.121,.207])grid(f,1,5,M.cloth,0x71493e,(u,v)=>{
    const a=rag(k+.034*u,v)
    a[2]+=.0013
    return a
  })

  // Bent loops and hanging ends of the knot on the back.
  const z=-waistZ-.009
  for(const side of [-1,1]){
    grid(f,3,12,M.cloth,tint(fabric,.96),(u,v)=>{
      const a=v*TAU
      return [.018+side*(.04-.041*cos(a)),.081+.016*sin(a)+.017*(u-.5)+.012*side*sin(v*PI),
        z-.014*sin(v*PI)+.006*cos(a),.896+.103*sin(PI*u)]
    })
    grid(f,4,9,M.cloth,fabric,(u,v)=>[
      .018+.021*(u-.5)+side*(.046*v+.015*sin(v*3.9)),.081-(side>0?.172:.203)*v,
      z-.009-.011*sin(7*v+u*1.77),.929+.069*cos(2*PI*u)
    ])
  }
  oval(f,.018,.082,z-.006,.019,.016,.016,M.cloth,hem,8)
}

// Gathered oversleeves keep the winter coat out of the syrup and water.
function sleeve(f,p,lod){
  const r=.05*(.67+.33*p.build)+(p.coat?.011:.006)
  const n=lod?10:20
  function point(u,v,bias=0){
    const a=TAU*u
    const fold=cos(9*a+v*5)+.55*sin(21*v+2*a)
    const k=1.092-.112*(1-v)+.051*fold+.085*sin(v*PI)
    const w=r*k+bias
    return [w*cos(a),-.509+.258*v+.003*fold,w*1.13*sin(a),.955+.035*fold]
  }
  grid(f,n,lod?6:15,M.cloth,0x77394e,(u,v)=>{
    const q=point(u,v)
    const fleck=abs(cos(TAU*3*u)*sin(13*v+u*TAU))
    if(fleck>.89)q[4]=0xc28288
    return q
  },true)
  for(const y of [.018,.925]){
    grid(f,n,1,M.cloth,0x552f3a,(u,v)=>point(u,y+v*.044,.0026),true)
  }
}

// An old analogue watch. The two hands use separate bones driven by the
// scene clock, so changing time never rebuilds the mesh.
function timepiece(part,p,lod){
  const near=lod===0
  part('watch',f=>{
    grid(f,near?16:9,1,M.plain,p.trim,(u,v)=>{
      const a=u*TAU
      return [.015*(v-.5),.033*cos(a),.0285*sin(a)]
    },true)
    const dial=(z,h,r,c,m)=>f.bar([0,0,z],[0,0,z+h],r,m,c,near?18:9,r,1)
    dial(.025,.006,.0171,0xb09a73,M.metal)
    dial(.031,.001,.0146,0xe2d9bc,M.plain)
    if(!near)return
    f.bar([.016,0,.028],[.019,0,.028],.0021,M.metal,0x987b59,5,.002,true)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      const tick=r=>[r*sin(a),r*cos(a),.0322]
      f.bar(tick(i%3?.012:.0104),tick(.0138),.0005,M.plain,0x3a3630,4)
    }
  })
  if(near){
    part('watchHour',f=>f.panel(0,.0037,.0325,.0017,.0105,M.plain,0x282624))
    part('watchMinute',f=>f.panel(0,.005,.0329,.0011,.015,M.plain,0x392d25))
  }
}

export function workwear(part,person,lod){
  part('body',f=>apron(f,person,lod),'hip',.22,.012)
  if(person.floral&&person.jacket&&lod<2)for(let i=0;i<2;i++){
    part('upper'+i,f=>sleeve(f,person,lod),'lower'+i,-.248,-.33)
  }
  if(lod<2)timepiece(part,person,lod)
}
