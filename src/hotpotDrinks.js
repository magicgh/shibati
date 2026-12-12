import { M, PI, TAU, cos, sin, tint } from './math.js'
import { turned, cylinder } from './interiorProps.js'

export function beer(f,open=true,angle=0){
  const q=f.child(0,0,0,angle),green=0x234225,cream=0xe2bc64
  turned(q,0,0,0,[[0,.031,.31],[.005,.038,.82],[.016,.04],[.193,.04],[.213,.037],[.233,.024],[.249,.017],
    [.304,.014],[.309,.016],[.312,.015],[.316,.014]],green,M.glass,12)
  turned(q,0,0,0,[[.053,.0405,.77],[.058,.0406],[.116,.0406],[.121,.0404]],cream,M.plain,12)
  for(const h of [.052,.116])cylinder(q,0,h,0,.041,.004,0xbd361b,M.plain,12,.041,false)
  cylinder(q,0,.298,0,.016,.007,0x386034,M.glass,10,.017,false)
  cylinder(q,0,.314,0,.016,.004,open?green:0xb8ae85,M.glass,9,.016,!open)
  if(open)cylinder(q,0,.313,0,.012,.001,0x15261b,M.plain,9)
  q.panel(0,.092,-.041,.047,.026,M.plain,0x962f1a)
  q.panel(0,.098,-.0416,.037,.004,M.plain,0xe8d698)
  q.panel(0,.089,-.0417,.022,.003,M.plain,0xf1d695)
  for(const x of [-.009,.006]){
    q.panel(x,.092,-.0416,.002,.012,M.plain,0xe8d698)
    q.panel(x,.07,-.0417,.013,.005,M.plain,0x466544)
  }
  for(let i=0;i<2;i++){
    const p=q.child(0,0,0,i*PI+.42)
    p.panel(0,.168,-.039,.004,.041,M.glass,0x739268)
    p.bar([0,.203,-.037],[0,.233,-.024],.0017,M.glass,0x839374,4)
    p.bar([0,.244,-.019],[0,.295,-.015],.0014,M.glass,0x667f52,4)
  }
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
