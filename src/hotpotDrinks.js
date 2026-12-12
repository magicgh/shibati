import { beerBottle } from './beerBottle.js'
import { M, PI, TAU, cos, sin, tint } from './math.js'
import { turned, cylinder } from './interiorProps.js'

export function beer(f,open=true,angle=0,signs,brand='cq'){
  // The stock layer leaves a small clearance for the plates. A bottle
  // stands on its own glass heel directly against the table.
  beerBottle(f.child(0,-.0018,0,angle),brand,open,.04,.316,signs,true)
}

export function beerGlass(f,level=.068) {
  const c=0xbda779,h=.104
  turned(f,0,0,0,[[0,.025,.41],[.004,.029,.74],[.013,.029,.82],[level,.033,1.01],
    [level+.004,.0335,.91],[h,.035,1.08]],0xc68b35,M.glass,10)
  cylinder(f,0,.006,0,.03,.007,c,M.glass,10,.03,false)
  cylinder(f,0,.102,0,.036,.003,0xd4c5a6,M.glass,10,.036,false)
  for(let i=0;i<5;i++){
    const q=f.child(0,0,0,i*TAU/5)
    q.bar([0,.027,-.03],[0,.097,-.034],.0013,M.glass,0xe3cda6,3)
  }
  cylinder(f,0,level,0,.033,.004,0xd7ae54,M.plain,10)
  cylinder(f,0,level+.004,0,.031,.003,0xe1c08a,M.plain,10)
}

export function toothpicks(f){
  const c=0x7e3a22
  cylinder(f,0,0,0,.021,.051,c,M.plain,8,.024)
  cylinder(f,0,.041,0,.0245,.003,0xe3c765,M.plain,8,.0245,false)
  for(let i=0;i<9;i++){
    const a=i*2.4
    const x=.015*cos(a),z=.015*sin(a)
    f.bar([x,.049,z],[1.26*x,.068+.007*cos(i),1.26*z],.0013,M.wood,0xcda45b,3,.001)
  }
}

export function tissues(f){
  f.box(0,.033,0,.131,.063,.086,M.plain,0x762e23)
  f.box(0,.066,0,.136,.012,.091,M.plain,0x9e4131)
  f.floor(0,.073,0,.072,.015,M.plain,0x381f19)
  for(let i=0;i<6;i++){
    const p=(k,j)=>[(k-3)*(.011+j*.006),.071+j*(.037+.009*cos(.84*k)),.009*sin(k*1.83+j)-j*.013]
    f.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.cloth,tint(0xe0d4b6,.89+.19*sin(i)))
  }
  for(let i=-2;i<=2;i++)f.panel(i*.016,.035,-.0437,.009,.017,M.plain,0xe0b94c)
}
