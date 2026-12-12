import { M, PI, cos, sin, mix, rng } from '../../math.js'

import { skin } from './surfaces.js'

const tie=0x574329,iron=0x4a4037

// A blouse on bent wire. The short sleeves continue the seam between body
// and shoulder. The collar and hem have separate knitted bands.
function blouse(f){
  const ivory=0xc5bb9d, band=0x827965
  const pt=(i,u)=>{
    const [w,y,curl]=[[.067,-.082,.007],[.192,-.153,.014],[.222,-.293,.033],
      [.203,-.473,.031],[.221,-.65,.05],[.224,-.668,.05]][i]
    const fold=sin(u*8.65-i*.41)+.29*sin(u*13+i*.63)
    return [w*u-.009*i,y+.013*fold+.011*u,-.013-curl*fold]
  }
  skin(f,Array.from({length:6},(_,i)=>Array.from({length:10},(_,j)=>pt(i,j/4.5-1))),
    M.cloth,i=>i===5?band:ivory,(i,j)=>.903+.066*sin(i*.76+j*1.72))
  for(const s of [-1,1]){
    const edge1=pt(1,s),edge2=pt(2,s)
    f.face(edge2,[s*.356,-.36,-.043],[s*.413,-.266,-.035],edge1,M.cloth,ivory,[.81,.93,.9,.96])
    f.face([s*.365,-.382,-.047],[s*.421,-.282,-.038],[s*.413,-.266,-.035],[s*.356,-.36,-.043],M.cloth,band)
    f.bar([0,-.065,.003],[s*.197,-.158,.003],.006,M.metal,iron,4)
    f.bar([s*.197,-.158,.003],[0,-.175,.003],.005,M.metal,iron,4)
  }
  f.bar([0,-.094,.008],[0,.026,.012],.006,M.metal,iron,4)
  f.bar([0,.026,.012],[-.024,.033,-.017],.006,M.metal,iron,4)
  f.bar([-.024,.033,-.017],[-.035,-.011,-.033],.006,M.metal,iron,4)
  for(let i=0;i<6;i++){
    const line=j=>[.063*cos(j*PI/6),-.081-.065*sin(j*PI/6),-.022]
    f.bar(line(i),line(i+1),.007,M.cloth,band,4)
  }
}

// Trouser legs separate below the crotch. The under-fold on each cuff sits
// behind the front edge, with a little more hang on the outer leg.
function trousers(f){
  const blue=0x394654
  const root=(u,t)=>[.237*u*(1-.04*t),.017-.286*t+.011*u,-.033+.011*sin(12*u-.47*t)]
  for(let i=0;i<8;i++){
    const a=i/4-1,b=a+.25
    for(const [s,t] of [[0,.13],[.13,1]]){
      f.face(root(a,t),root(b,t),root(b,s),root(a,s),M.cloth,s===0?0x30394a:blue)
    }
  }
  for(const s of [-1,1]){
    const leg=(u,t)=>{
      const p=root(u*s,1),fold=sin(11*u+t*.75*s)
      return [mix(p[0],s*(.039+.187*u),t),p[1]-t*(.62+.031*s+.015*fold),p[2]+.026*t*fold]
    }
    for(let i=0;i<4;i++){
      const a=i*.25,b=a+.25
      for(const [lo,hi] of [[0,.41],[.41,.958],[.958,1]])
        f.face(leg(a,hi),leg(b,hi),leg(b,lo),leg(a,lo),M.cloth,hi===1?0x51616c:blue,[.78,.91,.98,.86])
    }
    f.box(.187*s,.008,-.028,.021,.104,.027,M.wood,0xad875c)
  }
}

export function drying(f,seed){
  const r=rng(seed^27413)
  const pole=(x,y=0)=>[x,3.944-.052*x+y,-.496-.013*x]
  for(const x of [-1.069,1.948]){
    f.bar([x,3.351,-.031],pole(x),.023,M.metal,iron,5)
    f.bar([x,3.944-.052*x,-.025],pole(x),.017,M.metal,iron,5)
    for(let k=-1;k<2;k++)f.bar(pole(x+k*.013),pole(x+.007+k*.013),.04,M.cloth,tie,5)
  }
  const rod=0x9e7b50
  f.bar(pole(-1.345),pole(2.375),.026,M.wood,rod,7,.023,true)
  for(let j=-3;j<7;j++){
    const x=j*.337+r(-.066,.043)
    f.bar(pole(x),pole(x+.019),.028,M.wood,0x79573a,7,.024)
  }
  trousers(f.child(...pole(1.393),-.08))
  blouse(f.child(...pole(-.39),.044))
}
