import { M, PI, cos, sin, tint } from '../../math.js'
import { press } from './press.js'
const iron=0x615449,russet=0x774a31,cord=0x332f2a
const sides=[-1,1]
function notice(f){
  // Pin holes, oxidised staples and two earlier scraps under a room notice.
  const card=press(f.w,25)
  const p=(u,v)=>[.221*(u-.5)+.008*v,.198*(v-.5)+.014*u,
    -.003-.012*(1-v)**3*(.32+u)-.004*sin(u*PI)]
  for(const s of sides){
    f.face([-.093*s,-.121,-.001],[.094*s,-.079,-.002],[.083*s,.112,-.001],
      [-.109*s,.117,-.001],M.cloth,s===1?0x9a7952:0xab9071,.89)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=i/3,v=j/3,q=u+1/3,t=v+1/3
    f.face(p(u,v),p(q,v),p(q,t),p(u,t),M.sticker,0xffffff,
      [.89,.95,.96,.94],[card[0]+card[2]*u,card[1]+card[3]*v,card[2]/3,card[3]/3])
  }
  for(const u of [.12,.885]){
    const pt=p(u,.915),g=f.child(...pt)
    g.box(0,0,.002,.018,.0037,.008,M.metal,iron,.91,1)
  }
  for(let j=0;j<6;j++){
    const x=j*.021-.091,h=.024+.018*cos(7.56*j)
    f.face([x,-.093,-.0011],[x+.019,-.102,-.002],[x+.018,-.101-h,-.005],
      [x+.004,-.111-h,-.009],M.cloth,j%2?0x937b60:0xb39a73,.83)
  }
}
function serviceWire(f,r){
  const x=.544
  const g=f.child(x,1.918,-.039)
  g.box(0,0,.007,.178,.274,.047,M.wood,0x5b4b3a,.92,1)
  g.box(0,.022,-.031,.144,.151,.064,M.metal,0x3d443d,.92,1)
  g.box(0,.027,-.066,.104,.084,.017,M.glass,0x736e57,.87,1)
  g.panel(0,.036,-.076,.088,.024,M.metal,0x2a2924,.84)
  for(let j=0;j<6;j++)g.panel(-.032+.013*j,.036,-.077,.007,.015,M.cloth,j===5?russet:0xa59b7e)
  g.panel(0,-.001,-.076,.059,.012,M.cloth,0x9b8768)
  g.box(0,-.08,-.024,.097,.044,.047,M.metal,iron,.87,1)
  for(const s of sides){
    g.bar([s*.058,.115,-.011],[s*.058,.115,-.038],.011,M.metal,iron,6,.01,1)
    g.bar([s*.022,-.082,-.051],[s*.029,-.177,-.012],.006,M.cloth,cord,4)
  }
  const c=[x-.036,3.381,-.164]
  const wire=[c,[x-.051,3.282,-.102],[x-.026,3.21,-.047],[x-.026,2.363,-.041],
    [x-.049,2.161,-.058],[x-.041,2.074,-.07],[x-.017,2.002,-.065]]
  for(let i=1;i<wire.length;i++)f.bar(wire[i-1],wire[i],.009,M.cloth,cord,4)
  f.bar([x-.025,3.392,-.008],[x-.025,3.392,-.188],.023,M.metal,iron,5,.022,1)
  for(const y of [2.191,2.507,2.922]){
    f.box(x-.028,y,-.034,.051,.019,.052,M.metal,iron,.87,1)
  }
  for(const s of sides){
    let last=c
    for(let i=0;i<=12;i++){
      const angle=PI*2*i/12,rad=.13+s*.012
      const next=[x-.161+rad*cos(angle),3.37+.83*rad*sin(angle),-.17+s*.011+r(-.006,.007)]
      f.bar(last,next,.007,M.cloth,cord,3)
      last=next
    }
  }
}
function doorHardware(f,r){
  f.box(-.316,1.167,-.066,.081,.159,.034,M.metal,iron,.89,1)
  f.bar([-.314,1.193,-.078],[-.314,1.193,-.101],.024,M.metal,0x9e8758,8,.021,1)
  f.bar([-.319,1.193,-.103],[-.206,1.191,-.104],.013,M.metal,0xb19969,6,.015,1)
  f.bar([-.316,1.145,-.079],[-.316,1.145,-.088],.014,M.metal,0xa4875a,7,.014,1)
  f.panel(-.316,1.143,-.089,.0037,.014,M.metal,0x342a22)
  for(const s of sides)for(const u of sides)f.panel(-.316+.027*s,1.167+.066*u,-.084,.006,.007,M.metal,0x92806b)
  for(const y of [.466,1.958]){
    f.box(.36,y,-.061,.086,.052,.016,M.metal,iron,.85,1)
    f.bar([.397,y-.044,-.071],[.397,y+.044,-.071],.012,M.metal,russet,5,.012,1)
    for(const x of [.337,.377])f.panel(x,y,-.071,.008,.009,M.metal,0x4d493e)
  }
  // A rubbed patch radiating from the old latch.
  for(let j=0;j<28;j++){
    const x=-.193+.051*cos(j*1.43),v=1.152+.112*sin(j*.71),w=r(.005,.024)
    f.face([x,v,-.0583],[x+w,v+.003,-.0584],[x+.91*w,v+r(.014,.024),-.0589],
      [x+.13*w,v+.008,-.0587],M.wood,tint(0x96744e,r(.71,1.01)))
  }
}
export function door(f,r){
  f.box(0,1.328,.227,1.055,2.657,.426,M.peel,0x817767,[.66,.69,.82,.93],4)
  f.panel(0,1.265,.006,.914,2.387,M.wood,0x483d31)
  f.box(0,.051,-.018,1.007,.111,.194,M.stone,0x726555,.87,5)
  f.box(0,1.171,-.016,.789,2.126,.072,M.plank,0x6b4934,[.62,.69,.92,.87],5)
  f.panel(0,2.351,-.017,.792,.17,M.glass,0x373e37)
  for(const v of [-.393,-.133,.133,.393])f.box(v,2.346,-.022,.032,.219,.051,M.wood,0x4b362d,.85,7)
  for(const u of [-.427,.427])f.box(u,1.281,-.01,.058,2.369,.134,M.wood,0x56402e,.82,1)
  f.w.detail(1,()=>{
    for(let j=0;j<6;j++)f.panel((j-2.5)*.128,1.177,-.056,.123,2.101,M.wood,tint(0x67513e,r(.81,1.167)),[.64,.69,.89,.95])
    for(const y of [.172,.848,2.181])f.box(0,y,-.068,.787,.077,.041,M.wood,0x523a2c,.91,1)
    for(let j=0;j<20;j++){
      const x=(j-9.5)*.038+r(-.004,.004),h=r(.037,.326)
      f.panel(x,.114+h*.51,-.059,r(.008,.026),h,M.peel,tint(0x524537,r(.78,1.155)))
    }
    notice(f.child(.114,1.573,-.056))
    f.w.detail(2,()=>{
      doorHardware(f,r)
      serviceWire(f,r)
      f.box(.041,2.221,-.053,.912,.038,.082,M.wood,0x534330,.83,1)
      for(let j=0;j<9;j++){
        const x=-.405+.094*j
        f.face([x,.108,-.114],[x+.064,.108,-.11],[x+.073,.108,-.075],
          [x+.013,.108,-.082],M.stone,tint(0x847665,r(.79,1.13)))
      }
    })
  })
}
