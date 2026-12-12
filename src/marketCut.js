import { M, PI, TAU, cos, sin, rng, tint } from './math.js'
import { cutFace } from './fruitTree.js'
import { turned, cylinder, aluminium } from './interiorProps.js'
import { hamper } from './marketWeave.js'

// A section from the middle of the melon. Both damp cut surfaces use the
// same rind profile and seed spacing as the half on the display pile.
function wedge(f,radius,thick,r){
  const a=1.13*PI,L=.74*PI,n=18
  for(const s of [-1,1]){
    const q=(x,y,z)=>[x*radius,radius*(1+z),s*(thick+y*radius)]
    cutFace(f,q,radius,n,L,a,r,[0,0,s])
  }
  const p=(i,k,s)=>[radius*k*cos(a+L*i/n),radius*(1+k*sin(a+L*i/n)),s*thick]
  for(let i=0;i<n;i++){
    for(let j=-2;j<2;j++){
      const q=(k,v)=>p(k,1,v*.5)
      const stripe=sin(i*2.31+j*.14)
      const c=stripe<-.164?0x204a23:stripe<.419?0x548334:0x82a943
      f.face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),M.skin,tint(c,r(.913,1.138)))
    }
  }
  for(const i of [0,n]){
    let k=0
    for(const [w,c] of [[.331,0xf65a49],[.771,0xe13b28],[.861,0xe97b56],[.951,0xdde0ac],[1,0x447237]]){
      f.face(p(i,k,-1),p(i,k,1),p(i,w,1),p(i,w,-1),M.skin,tint(c,r(.88,1.027)))
      k=w
    }
  }
}

export function slices(g,remaining,seed){
  const r=rng(73671+seed)
  const f=g.child(0,.33,-.009,-.061)
  aluminium(f,[[0,.13,.56],[.001,.173,.69],[.012,.193,.89],[.016,.197,1.11],
    [.024,.199,1.03],[.025,.19,1.08],[.014,.179,.85],[.009,.167,.88],[.008,.001,.93]],
    0xa8a495,32)
  const count=2+Math.round(3*remaining)
  for(let j=0;j<count;j++){
    const z=(j-2)*.053
    wedge(f.child(r(-.016,.016),.009,z,r(-.046,.05)),r(.091,.113),r(.018,.023),r)
  }
  f.w.detail(2,()=>{
    for(let i=0;i<40;i++){
      const a=r(0,TAU),k=r(.103,.153),x=k*cos(a),z=k*sin(a)
      const c=i%5===1?0x502819:i%3?0xc6845a:0xf4c394
      f.face([x-.002,.0097,z],[x,.0097,z-.004],[x+.003,.0097,z],[x,.0097,z+.005],M.skin,c)
    }
  })
}

// Sugarcane offcuts, peeled shavings, juice stains and a steel scraper
// share a scarred narrow chopping board that fits between bucket and crate.
export function board(f,cane,seed){
  const r=rng(671+seed)
  f.box(0,.017,0,.256,.034,.575,M.wood,0xb18753)
  for(let j=0;j<58;j++){
    const x=r(-.103,.107),z=r(-.224,.247)
    const t=r(-.31,.24)
    const pt=(u,v)=>[x+u*.028+v*t,.0344,z+u*t*.058+v]
    f.face(pt(-1,0),pt(1,0),pt(1,.0014),pt(-1,.002),M.wood,j%3?0x82603e:0xe0b77b)
  }
  const tool=f.child(.068,.04,.037,.077)
  tool.box(0,.002,-.09,.031,.021,.139,M.wood,0x673d24)
  tool.box(0,.002,.062,.047,.003,.173,M.metal,0x81786c)
  tool.floor(-.019,.004,.068,.008,.153,M.glass,0xb6b8ae)
  for(const z of [-.129,-.056])cylinder(tool,0,.012,z,.004,.0016,0xa89055,M.metal,7)
  if(cane){
    for(let i=0;i<3;i++){
      const g=f.child([-.071,-.02,-.047][i],i===2?.099:.058,r(-.041,.022),r(-.026,.026))
      const l=r(.102,.169)
      g.bar([0,0,-l],[0,0,l],.024,M.wood,0xdfce86,9,.023,true)
      for(const z of [-.093,.038]){
        g.bar([0,0,z],[0,0,z+.008],.0247,M.skin,0xb39854,9)
        g.bar([0,0,z+.008],[0,0,z+.011],.0247,M.skin,0xe9dc94,9)
      }
    }
    for(let i=0;i<28;i++){
      const g=f.child(r(-.084,.077),.035,r(-.254,-.206),r(-.543,.42))
      const p=(k,s)=>[.011*k,.021*(sin(PI*k/6)**2)+s*.001,.005*sin(k*1.67)+s*.006]
      for(let j=-3;j<3;j++)g.face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),M.wood,i%3?0xcbaf6d:0x633938)
    }
  }else{
    for(let i=0;i<9;i++){
      const g=f.child(-.045,.038+i*.004,r(-.021,.012),r(-.04,.04))
      g.box(0,0,0,.114,.004,.237,M.cloth,tint(0xc8ac78,r(.87,1.113)))
      g.floor(-.039,.0027,0,.006,.229,M.cloth,0x93694b)
    }
    for(const t of [-1,1])f.bar([-.107,.074,-.005*t],[.016,.074,.005*t],.0028,M.cloth,0xb74b27,4)
  }
}

function scallion(f,r,seed){
  const R=.038
  const tone=tint(0x4e742c,r(.79,1.149))
  for(let i=0;i<13;i++){
    const a=i*2.399,d=R*Math.sqrt(i/13),x=d*cos(a),z=d*sin(a)
    const len=r(.34,.557)
    const mid=[x,.179,z]
    f.bar([x*.69,.014,z*.69],mid,.0076,M.skin,0xe4d7a7,5,.0066)
    for(let j=0;j<2;j++){
      const dx=r(-.049,.037),dz=r(-.031,.083),L=len*r(.84,1.07)
      const p=t=>[x*(1+t*.534)+dx*t*t,.179+(L-.179)*(t-.079*t**3),z*(1+t*.425)+dz*t*t]
      f.bar(mid,p(.281),.0059,M.skin,0x8eae5b,5,.0065)
      f.bar(p(.281),p(.686),.0064,M.skin,tint(tone,r(.911,1.183)),5,.0051)
      f.bar(p(.686),p(1),.0052,M.skin,tint(tone,r(.71,.946)),5,.0017)
    }
  }
  for(const h of [.131,.187])cylinder(f,0,h,0,.045,.008,seed%2?0x8f3423:0x926633,M.cloth,16,.045,false)
}

function garlic(g,phase,r){
  const h=r(.023,.029),c=tint(0xdac596,r(.92,1.1))
  turned(g,0,.001,0,[[0,h*.4,.33],[h*.56,h,.69],[h*1.32,.86*h,.91],[h*1.674,h*.233,1]],c,M.skin,11)
  for(let i=0;i<8;i++){
    const a=TAU*i/8+phase
    const p=(k,y)=>[k*h*cos(a),h*y,k*h*sin(a)]
    g.bar(p(.38,.32),p(.891,.73),.0077,M.skin,i%2?0xdfc8ad:0xd5b197,5,.012)
    g.bar(p(.891,.72),p(.264,1.59),.012,M.skin,c,5,.004)
  }
  g.bar([0,1.44*h,0],[.006,r(1.98,2.71)*h,.004],.006,M.skin,0xd1b087,6,.0038,1)
}

export function bunches(f,remaining,seed){
  const r=rng(1179+seed)
  const back=f.child(.651,0,.154,-.061)
  aluminium(back,[[0,.112,.45],[.011,.119,.59],[.166,.136,1.08],
    [.18,.141,.92],[.186,.137,1.087],[.181,.127,.96],[.039,.107,.68]],0x95968c,20)
  cylinder(back,0,.084,0,.121,.002,0x3f4b37,M.plain,20)
  for(let i=0;i<3;i++){
    const t=TAU*i/3+.3
    scallion(back.child(.064*cos(t),0,.064*sin(t),t),r,i)
  }
  const basket=f.child(.654,0,-.172,.13)
  hamper(basket,.161,.099,.132,7124,0xbc9153)
  cylinder(basket,0,.013,0,.118,.032,0x88643b,M.cloth,16,.135)
  basket.w.detail(1,()=>{
    const count=11+Math.ceil(remaining*8)
    for(let j=0;j<count;j++){
      const t=j*2.4,d=.0264*Math.sqrt(j)
      garlic(basket.child(d*cos(t),.045,d*sin(t),r(0,PI)),t,r)
    }
  })
}
