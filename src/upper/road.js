import { M, PI, sin, cos, rng, tint } from '../math.js'
import { streetEnamel } from '../streetEnamel.js'
import { road } from './plan.js'
import { opposite } from './opposite.js'

// The opposite pavement is part of the view from Shibati. The old guard
// rail is continuous along the accessible kerb. It ends against the two
// return walls so that the limit of the walk is always physically apparent.
function rail(f){
  const r=rng(310229)
  const w=road.x2-road.x1-.137,panels=Math.ceil(w/1.784)
  const gap=w/panels,mid=(road.x1+road.x2)/2
  const green=0x334c46
  for(let i=0;i<=panels;i++){
    const x=mid+(i-panels*.5)*gap
    const p=f.child(x,0,-.039)
    p.box(0,.045,0,.204,.127,.207,M.concrete,0x847666)
    p.bar([0,.079,0],[0,.928,0],.033,M.metal,green,6,.029,1)
    if(i%4===1){
      p.bar([0,.781,0],[0,.891,0],.034,M.metal,0xb49558,6)
      p.bar([0,.904,0],[0,.967,0],.035,M.metal,0x8d7e61,6,.021,1)
    }
    p.w.detail(2,()=>{
      p.box(0,.114,0,.126,.019,.127,M.metal,0x525c4c)
      for(const s of [-1,1])p.box(.045*s,.124,.044,.018,.016,.019,M.metal,0x624639)
    })
    if(i===panels)continue
    const k=tint(green,r(.81,1.23))
    for(const y of [.192,.781])p.bar([.014,y,0],[gap-.014,y,0],.018,M.metal,k,5)
    for(let j=0;j<8;j++){
      const a=(j+.5)*gap/8,b=r(.846,.875)
      p.box(a,.5*(b+.173),0,.022,b-.173,.026,M.metal,tint(k,r(.84,1.12)),.93,6)
      p.w.detail(1,()=>{
        const on=j<7&&j%2===0
        if(on){
          const bend=(q,t)=>[a+gap/16*(1+cos(q)),b+t+.064*sin(q),0]
          for(let l=0;l<4;l++)p.bar(bend(PI*l/4,0),bend(PI*(l+1)/4,0),.012,M.metal,k,4)
        }
        if(r()<.27)p.box(a,.773,0,.023,.077,.028,M.metal,0x76604d)
      })
    }
  }
}

function roadside(f){
  const r=rng(80889),w=road.x2-road.x1
  f.box(0,-2.12,-2.588,92,3.886,4.917,M.block,0x504c46,.76,4)
  const ny=4,nx=43
  for(let i=0;i<nx;i++){
    const a=(i/nx-.5)*92,b=a+92/nx
    for(let j=0;j<ny;j++){
      const p=(x,l)=>[x,-.173+.033*sin(l*PI/ny),-.141-l*4.652/ny]
      f.face(p(a,j),p(b,j),p(b,j+1),p(a,j+1),M.concrete,0x5a5853,
        [.726,.786,.811,.749],[a/1.5,j*.761,(b-a)/1.5,.761])
    }
  }
  const n=Math.ceil(w/.938)
  f.box(0,-.104,-.071,92,.145,.151,M.stone,0x675d4e)
  for(let i=0;i<n;i++){
    const a=road.x1+i*w/n,b=a+w/n
    f.box((a+b)*.5,-.09,-.072,b-a-.004,.189,.194,M.stone,tint(0x847c70,r(.83,1.145)),.971)
    if(i%4!==2)continue
    const drain=f.child((a+b)/2,-.152,-.375)
    drain.box(0,-.016,0,.677,.021,.374,M.metal,0x342e2a)
    for(let k=-6;k<=6;k++)drain.box(k*.05,0,0,.018,.017,.361,M.metal,0x615448)
  }
  for(let i=-8;i<=8;i++){
    const x=4.867*i
    for(let j=0;j<8;j++){
      const a=x+j*.294
      const p=(y,z)=>[y,-.136,z+r(-.011,.012)]
      f.face(p(a,-2.44),p(a+.294,-2.44),p(a+.294,-2.321),p(a,-2.321),
        M.concrete,tint(0xc0a660,r(.77,1.03)),.81)
    }
  }
  f.box(0,-1.163,-6.697,92,2.298,4.23,M.stone,0x786e5e)
  f.box(0,-.083,-4.593,92,.157,.161,M.block,0x8a7967)
}

export function pavement(f){
  const g=f.child(0,road.y,road.z1)
  roadside(g)
  rail(g)
  opposite(f)
  streetEnamel(f.child(-.843,road.y+.008,road.z2-.276,-.175),'较场口')
}
