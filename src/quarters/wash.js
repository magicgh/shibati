import { M, rng, tint } from '../math.js'
import { house } from './wash/house.js'
import { seat } from './wash/seat.js'
import { supplies } from './wash/supplies.js'
import { transfer } from './wash/print.js'

export const size=[5.8,5.9]

function apron(f,seed){
  const r=rng(seed^0x9983575),stone=0x817867
  f.box(.51,-.044,-.431,3.774,.144,.89,M.concrete,stone,[.58,.61,.87,.79],5)
  for(let j=0;j<6;j++){
    const x=.51+(j-2.5)*.629
    f.floor(x,.03,-.442,.622,.855,M.stone,tint(stone,r(.82,1.09)),[.893,.93,.64,.6])
  }
  f.w.detail(2,()=>{
    const g=f.child(-.444,.03,-.698)
    // The wet halo is broader on the low side of the outlet.
    for(let j=0;j<13;j++){
      const x=r(-.456,.308),z=r(-.044,.174),w=r(.04,.227),h=r(.012,.07)
      const y=.0005+j*.0001
      g.face([x-w,y,z-h],[x+w,y,z-h*.3],[x+w*.552,y,z+h],[x-.54*w,y,z+.6*h],M.stone,0x605a47,.91)
    }
    g.floor(0,.0026,0,.269,.197,M.metal,0x504e41)
    g.floor(0,.004,0,.237,.169,M.plain,0x272722)
    for(let i=-4;i<=4;i++)if(i!==0)g.box(.026*i,.006,0,.012,.007,.172,M.metal,0x706955,.92,4)
    for(const a of [-1,1])g.floor(0,.009,a*.059,.241,.014,M.metal,0x7a6550)
  })
}
function board(f,uv){
  const g=f.child(.011,1.845,0)
  const p=(x,y,z)=>[x,y+.037*x,z]
  const q=(x,y,z)=>p(x*.461,y*.157,z)
  for(const z of [-.045,-.009])g.face(q(-1,-1,z),q(1,-1,z),q(1,1,z),q(-1,1,z),M.wood,0x745232)
  for(const s of [-1,1]){
    g.face(q(-1,s,-.009),q(1,s,-.009),q(1,s,-.045),q(-1,s,-.045),M.wood,0x806242)
    g.face(q(s,-1,-.045),q(s,1,-.045),q(s,1,-.009),q(s,-1,-.009),M.wood,0x886746)
    g.bar([0,.345,-.028],p(.355*s,.14,-.027),.005,M.cloth,0x786445,4)
    g.panel(.421*s,.132+s*.016,-.049,.015,.012,M.metal,0x6a4937)
  }
  g.face(q(-.993,-.978,-.047),q(.992,-.978,-.047),q(.992,.983,-.047),q(-.993,.983,-.047),M.sticker,0xffffff,.95,uv(0))
  g.bar([0,.346,0],[0,.346,-.048],.012,M.metal,0x574736,5,.013,'end')
}

export default function build(f,width=size[0],depth=size[1],seed=79031){
  const uv=transfer(f.w)
  house(f,width,depth,seed)
  apron(f,seed)
  board(f,uv)
  seat(f.child(-.32,.03,-.447),seed)
  supplies(f,uv,seed)
}
