import { beerBottle } from './beerBottle.js'
import { M, TAU, cos, sin, tint, rng, unit } from './math.js'
import { cylinder } from './interiorProps.js'

export function beer(f,open=true,angle=0,signs,brand='cq'){
  beerBottle(f.child(0,0,0,angle),brand,open,.04,.316,signs,true)
}

// Fluted canteen tumblers. The heel takes the weight directly on the
// timber, followed by a thick foot, the beer line and a turned-in lip.
// The anonymous glasses have different moulds and foam settles as diners eat.
export function beerGlass(f,level=.068,age=1,seed=88,tall=false) {
  const r=rng(seed),n=tall?18:16,H=tall?.115:.097,R=tall?.0335:.0359
  const base=tall?.767:.819,phase=r(-.48,.48),side=r(-.5,.5)
  const fill=Math.min(.866,Math.max(.144,level/H))
  const taper=t=>base+(1-base)*t
  const cover=[.061,.035,.018,.007][age]
  const cut=t=>taper(t)-.074
  const neck=Math.min(.887,fill+cover)
  const outline=[
    [0,.703,0x3a3326,.47],[.014,base-.019,0x7e795e,.66],
    [.046,base+.018,0xd1c5a4,1.17],[.084,base-.005,0x69725e,.8],
    [.101,taper(.101),0xaf915c,.93],
    [fill-.009,taper(fill),0xc67a19,1.03],
    [fill,taper(fill),0xdd9d29,1.21],[neck,taper(neck),0xe7d3a2,1.14],
    [.924,.972,0x94866a,.89],[.976,1,0xb9a583,1.12],
    [.995,1.003,0xc1ba9b,1.21],[1,.956,0xf0ddbb,1.27],
    [.979,.928,0xab9771,1.17],[neck,cut(neck),0x84643d,.74]
  ]
  let row
  for(let j=0;j<outline.length;j++){
    const [t,rho,ink,tone]=outline[j]
    const last=row;row=[]
    const inside=j>11
    for(let k=0;k<=n;k++){
      const a=TAU*k/n,x=sin(a),z=-cos(a)
      const rib=k%2||j<2||j>8?0:.018
      const d=(rho+rib)*R
      const h=t+(j===7||j===13?.0027*cos(a*3+phase)+.0017*sin(a*5):0)
      const value=tone*(.932+.115*cos(a*3+side)+.15*Number(rib>0)+.32*cos(a*2+phase)**16)
      const up=j===11?1.86:j===10?.46:j===1?-.56:-.05
      const sign=inside?-1:1
      row.push({p:f.at(x*d,h*H,z*d),N:f.dir(unit([x*sign,up,z*sign])),value})
      if(!last||k===0)continue
      const quad=[last[k-1],last[k],row[k],row[k-1]]
      f.w.emit(...quad.map(q=>q.p),j===7||j>9?M.glass:M.bottle,ink,
        quad.map(q=>q.value),[(k-1)/n,outline[j-1][0],1/n,h-outline[j-1][0]],quad.map(q=>q.N))
    }
  }
  const Y=neck*H
  const rim=[]
  for(let j=0;j<n;j++){
    const a=j*TAU/n
    const core=[.61,.74,.85,.899][age]
    const d=R*cut(neck)*(core+r(-.093,.076))
    rim.push(f.at(d*sin(a),Y,-d*cos(a)))
  }
  for(let j=0;j<n;j++){
    const k=(j+1)%n
    f.w.emit(row[j].p,row[k].p,rim[k],rim[j],M.plain,0xe2bf79,[.8,.85,1.13,1.06])
    if(j%2===0)f.w.emit(f.at(0,Y-.0001,0),rim[j],rim[k],rim[(k+1)%n],
      M.glass,age?0xcb8318:0xeac385,[.91,1.06,1.13,1.02])
    const point=(i,d)=>[d*sin(i*TAU/n),.00026,-d*cos(i*TAU/n)]
    f.face(point(j,.69*R),point(k,.69*R),point(k,.858*R),point(j,.858*R),
      M.plain,0x573323,[.43,.55,.96,.89])
  }
  // Irregular islands in the foam leave the centre itself amber.
  for(let j=0;j<[12,8,5,1][age];j++){
    const a=r(0,TAU),rr=R*cut(neck)*r(.423,.824),s=r(.00058,.00265)
    const p=f.child(rr*sin(a),Y+.00029,-rr*cos(a),a)
    const o=[0,s*.27,0]
    p.face(o,[-s,0,0],[-s*.48,.00016,-.81*s],[s,0,-s*.5],M.plain,0xffe5af)
    p.face(o,[s,0,-s*.5],[s*.44,0,s*.68],[-s,0,0],M.plain,0xefdb9e)
  }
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
