import { M, PI, sin, cos, tint, rng, smooth } from '../math.js'
import { pipe } from '../interiorProps.js'

// A timber casement faces the close brick return of the adjoining house.
// The window opens inwards over the low bench, outside the walking aisle.
const frame=0x664632,sash=0x5a6b60,iron=0x665039
const at=(f,a,d)=>f.child(1.023-a,1.129,d)
const arch=.707

function cotton(f,s){
  const point=(i,k)=>{
    const v=i/16
    const fold=.017*sin(4.071*i+.43*k)
    const pull=sin(PI*k)**2
    return [s*(.882-(.195-.118*pull)*v-.011*sin(k*8)),1.395-k*(1.147+.016*sin(i*.31)),-.212+fold-.028*pull]
  }
  for(let i=0;i<16;i++){
    for(const [b,t] of [[0,.025],[.025,.246],[.246,.451],[.451,.539],[.539,.57],[.57,.762],[.762,.962],[.962,.976],[.976,1]]){
      const tie=t===.57,hem=t===.976||b===0
      const pigment=tie?0x986848:hem||i%5===4?0x9ca082:0x5b7374
      f.face(point(i,t),point(i+1,t),point(i+1,b),point(i,b),M.cloth,pigment,
        .79+.19*cos(i*4.071),[i*.013,-t,.013,t-b])
    }
  }
  for(let i=1;i<17;i+=4){
    const [x,y,z]=point(i,0)
    pipe(f,[[x,y,z],[x,y+.039,-.229],[x,y+.039,-.19],[x,y,-.19]],.0038,0x9d7d4e,M.metal,4)
  }
}

export function windowFrame(f,a,d){
  const p=at(f,a,d)
  p.box(0,.666,-.046,1.597,1.39,.075,M.wood,0x533e2e)
  p.panel(0,.666,-.0844,1.498,1.331,M.wood,0x453528)
  // The bottom reveal projects farther than the upper frame.
  p.box(0,-.008,-.116,1.671,.061,.24,M.wood,0x836145)
  p.box(0,-.041,-.068,1.518,.023,.127,M.wood,frame)
  for(let side of [-1,1]){
    const x=side*(arch+.037)
    p.box(x,.67,-.104,.073,1.348,.134,M.wood,frame)
    p.box(x,.67,-.177,.045,1.354,.013,M.wood,0x866143)
    p.box(x,.681,-.158,.087,.033,.021,M.wood,0x583824)
    for(let h of [.174,.848]){
      p.bar([side*arch,h-.039,-.191],[side*arch,h+.04,-.191],.008,M.metal,iron,6,.008,1)
    }
  }
  for(let y of [1.029,1.316])p.box(0,y,-.112,1.45,.055,.111,M.wood,frame)
  for(let i=0;i<5;i++){
    const x=(i-2)*.284
    p.panel(x,1.173,-.091,.276,.234,M.glass,0x9faeab,[.71,.67,1.21,1.19])
    if(i>0)p.box(x-.142,1.173,-.125,.024,.269,.085,M.wood,frame)
  }
  p.w.detail(2,()=>{
    // Painted security grille. Each bowed rod sits behind the moving sash.
    for(let i=-5;i<=5;i++){
      const x=i*.126
      p.bar([x,.022,-.119],[x,1.004,-.117],.0073,M.metal,iron,5)
      if(i===5)continue
      const u=x+.063
      pipe(p,[[x,.538,-.116],[u,.648,-.116],[x+.126,.538,-.116],[u,.428,-.116],[x,.538,-.116]],.0048,iron,M.metal,4)
    }
    for(let h of [.145,.782])p.box(0,h,-.119,1.462,.014,.019,M.metal,iron)
    p.bar([-.942,1.418,-.211],[.942,1.418,-.211],.012,M.wood,frame,8,.013,true)
    for(let s of [-1,1]){
      p.bar([s*.794,1.418,0],[s*.794,1.418,-.214],.009,M.metal,iron,7)
      cotton(p,s)
    }
    const r=rng(471)
    for(let i=0;i<17;i++){
      const x=r(-.742,.74)
      p.floor(x,.0231,r(-.231,-.143),r(.007,.042),r(.001,.004),M.wood,i%3?0x564430:0xb28754)
    }
  })
}

function wing(f,s,c,lit){
  const paint=tint(sash,s===1?.946:1.037)
  const h=.96,width=.693
  const g=f.child(-s*width*.5,.511,.014)
  for(let t of [-1,1]){
    g.box((width-.044)*.5*t,0,0,.044,h,.037,M.wood,paint)
    g.box(0,t*(h-.056)*.5,0,width,.056,.041,M.wood,paint)
  }
  g.box(0,-.051,-.001,width-.064,.036,.031,M.wood,paint)
  g.box(0,0,0,.026,h-.092,.034,M.wood,paint)
  const pigment=lit?c.rain>.43?0x93a5a0:c.hour<16?0x9faeaa:0xb0a990:0x556561
  for(let t of [-1,1]){
    const glass=g.child(t*.1595,0,0)
    for(const [b,u] of [[-.43,-.067],[-.034,.43]]){
      glass.panel(0,(u+b)*.5,.002,.297,u-b,M.glass,pigment,[.71,.69,1.06,1.13])
      glass.panel(0,b+.003,-.003,.298,.006,M.metal,0x685f4a)
      glass.face([-.133,b+.029,-.002],[-.121,b+.029,-.002],[.037,u-.019,-.002],[.029,u-.019,-.002],M.glass,tint(pigment,1.22))
      for(let i=0;i<4;i++){
        const x=.082*sin(8*i+s*t)
        const y=b+.201+.097*cos(5*i+t*8)
        if(c.rain>.24){
          glass.face([x-.001,y,-.004],[x+.0015,y,-.004],[x+.003,y+.052,-.004],[x,y+.027,-.004],M.glass,tint(pigment,1.39))
        }
      }
    }
  }
  const catchX=-s*.324
  g.box(catchX,-.119,-.023,.034,.085,.009,M.metal,iron)
  g.bar([catchX,-.107,-.025],[catchX,-.109,-.05],.008,M.metal,0xb09359,7)
  g.bar([catchX,-.109,-.05],[catchX+s*.067,-.133,-.052],.007,M.metal,0xb19160,7,.009,true)
  g.w.detail(3,()=>{
    for(let i=0;i<11;i++){
      const x=.308*sin(i*2.77+s*.6)
      g.panel(x,-.456+.021*cos(7*i),-.0215,.012+.009*cos(i),.004,M.wood,0xb69168)
    }
  })
}

export function windowDay(f,a,d,c,open){
  const p=at(f,a,d)
  const lit=c.hour>6.75&&c.hour<18.75
  const day=lit?(1-.24*c.rain):.42
  p.panel(0,.51,-.091,1.462,1.041,M.brick,0x947860,[.59*day,.54*day,1.06*day,1.13*day])
  // A fixed downpipe in the air shaft becomes visible between the leaves.
  p.bar([-.113,.004,-.099],[-.112,1.002,-.099],.013,M.metal,0x717669,7,.014)
  for(let y of [.249,.931])p.box(-.108,y,-.109,.046,.014,.014,M.metal,iron)
  const breeze=smooth(13,30,c.temp)*(1-smooth(.12,.56,c.rain))
  const early=c.hour<10||c.hour>=20
  const angle=open&&c.rain<.58?(.044+.62*breeze)*(early?.6:1):0
  for(let s of [-1,1]){
    const turn=s===1?angle:angle*.612
    wing(p.child(s*arch,0,-.19,-s*turn),s,c,lit)
  }
}
