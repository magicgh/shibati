import { M, PI, sin, cos, mix, rng, tint } from '../../math.js'

// This fold is seen only through a narrow fixed light. The cut edge has
// stretched at the centre in several washes, leaving a dark gap below.
function curtains(f,x){
  const g=f.child(x,1.845,-.03)
  for(const s of [-1,1]){
    const p=(k,v)=>{
      const t=k/8
      return [s*(.399-t*(.344-.102*sin(PI*v)-.074*v)),.226-.397*v+.009*cos(2*k)*v,
        .004*cos(PI*k)-.001*v]
    }
    for(let i=0;i<8;i++){
      for(const [a,b,c] of [[0,.19,0xcb9973],[.19,.364,0xcb9973],[.364,.48,0xcb9973],[.48,.632,0xc49673],[.632,.79,0xc49673],[.79,.83,0x92654b],
        [.83,.868,0xc0a587],[.868,1,0xb48b6b]]){
        g.face(p(i,b),p(i+1,b),p(i+1,a),p(i,a),M.cloth,
          tint(c,.85+.15*cos(i*2.91)),[.67,.78,.81,.72],[i*.018,.2*b,.018,(a-b)*.2])
      }
    }
  }
}

// Reused enamel mug and onion shoots. The mug is small enough to sit on
// the remaining width of the sill, with the handle turned along the wall.
function greens(g,r){
  const blue=0x35566a,cream=0xb3ad93
  g.bar([0,0,0],[0,.009,0],.026,M.tile,blue,10,.03)
  g.bar([0,.008,0],[0,.086,0],.03,M.tile,cream,10,.034)
  g.bar([0,.085,0],[0,.09,0],.036,M.tile,blue,10,.035)
  g.bar([0,.09,0],[0,.084,0],.032,M.tile,cream,10,.031,1)
  g.bar([0,.084,0],[0,.086,0],.031,M.bark,0x453726,10,.031,1)
  let prev=[.029,.02,0]
  for(let i=0;i<=7;i++){
    const a=i*PI/7,p=[.032+.023*sin(a),.047-.026*cos(a),0]
    g.bar(prev,p,.004,M.tile,cream,4);prev=p
  }
  for(const [x,y,w,h] of [[-.015,.031,.009,.003],[.003,.082,.007,.009],[.017,.077,.004,.004]]){
    const z=-Math.sqrt(.034**2-x*x)
    g.face([x-w,y,z+.001],[x+.003,y-h,z-.002],[x+w,y+.002,z-.001],[x+.001,y+h,z-.002],M.metal,0x594534)
  }
  for(let i=0;i<11;i++){
    const x=r(-.017,.018),z=r(-.011,.013),h=r(.103,.286)
    const side=r(-.092,.092),bend=r(-.024,.012),fold=r(.031,.09)
    const colour=tint(i%4===2?0x819053:0x53703a,r(.85,1.22))
    let p=[x,.082,z]
    for(let j=1;j<=4;j++){
      const t=j/4,q=[x+side*t*t,.081+h*t-fold*t*t*t,z+bend*t*t]
      g.bar(p,q,.0053-.0011*(j-1),M.cloth,j===1?0xadb17a:colour,3,j===4?.0005:.0053-.0011*j)
      p=q
    }
  }
}

function laundry(f,centre,y){
  const g=f.child(centre,y,-.697)
  const bamboo=0x9a794e
  for(const x of [-.827,.839]){
    g.box(x,-.004,.201,.035,.038,.516,M.metal,0x5c5341,.94,1)
    g.bar([x,-.319,.493],[x,-.015,.029],.016,M.metal,0x574738,4)
    g.box(x,-.31,.448,.099,.113,.101,M.metal,0x664a39,1,1)
    for(const u of [-.018,.018]){
      let p=[x+u,-.022,.018]
      for(let k=0;k<=5;k++){
        const angle=k*PI/5,q=[x+u,.035+.024*sin(angle),.025*cos(angle)]
        g.bar(p,q,.003,M.cloth,0x69583f,3);p=q
      }
      g.bar(p,[x+u,-.028,-.024],.003,M.cloth,0x69583f,3)
    }
  }
  g.bar([-.975,.036,0],[.909,.036,0],.023,M.wood,bamboo,7,.02,true)
  for(const x of [-.68,-.331,.044,.421,.758]){
    g.bar([x,.036,0],[x+.019,.036,0],.025,M.wood,0x745736,6,.024)
  }
  // V=1 pins the fold and the first 75 mm under the pegs. The two layers
  // share wind shelter until the front falls below the shorter return.
  // Only the free hem can travel the full 101 mm under a peak gust.
  const x0=-.578,w=.493
  const p=(u,v,back=false)=>[
    x0+w*u+.024*sin(4*u)*v,
    .061-v*(back?.327:.527)+.014*sin(11*u+.93)*v,
    (back?1:-1)*(.028+v*(.033+.029*cos(19*u+.24)))]
  const cloth=0x889e9a,ink=0x50636c,cream=0xc0b89e
  const front=[[0,.144,cloth],[.144,.69,cloth],[.69,.824,cloth],[.824,.848,cream],[.848,.902,ink],[.902,.932,cream],[.932,1,cloth]]
  const drop=t=>t<=.144?0:t<=.69?.048*(t-.144)/.546:.048+.132*(t-.69)/.31
  for(let i=0;i<11;i++){
    const a=i/11,b=(i+1)/11
    for(const [u,v,c] of front)
      g.face(p(a,v),p(b,v),p(b,u),p(a,u),M.laundry,c,.86+.12*sin(1.74*i),[a,1-drop(v),b-a,drop(v)-drop(u)])
    for(const [u,v,motion] of [[0,.232,0],[.232,1,.04]])
      g.face(p(a,v,true),p(b,v,true),p(b,u,true),p(a,u,true),M.laundry,cloth,.69,[a,1-motion,b-a,motion])
    g.face(p(a,0),p(b,0),p(b,0,true),p(a,0,true),M.laundry,cloth,.96,[a,1,b-a,0])
  }
  for(const x of [x0+.058,x0+w-.071]){
    const colour=x<x0+.1?0x916047:0xb9ad83
    g.box(x,.063,-.033,.019,.065,.011,M.wood,colour)
    g.box(x,.063,.032,.02,.064,.011,M.wood,colour)
    g.bar([x,.077,-.042],[x,.077,.042],.006,M.metal,0x655648,5)
  }
}

export function household(f,axes,deck,seed){
  const [a,,c,d]=axes
  const left=a+.68
  f.w.detail(2,()=>{
    curtains(f,left)
    greens(f.child(left-.219,1.6035,-.063,-.076),rng(seed^89952))
    laundry(f,(c+d)/2,deck+.603)
  })
}
