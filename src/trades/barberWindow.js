// A shallow street-facing showcase in the upper barber's. The glass doors
// and painted mullions stay clear of the toiletries and the wall clock.
import { M, TAU, cos, sin, min, tint, rng } from '../math.js'
import { barberLabels } from './haircutLabels.js'
import { barberBottle } from './haircut.js'
import { quartzClock } from '../timepieces.js'
import { wearCard } from '../wallMasks.js'

function lookingGlass(f,w,h){
  // A nickel-rimmed oval. Narrow chords follow the silvered edge. A muted
  // red canopy and a green tiled wall face the shop across the first landing.
  const n=36
  const p=(i,k,z)=>[w*k*cos(TAU*i/n),h*k*sin(TAU*i/n),z]
  // Live reflection in front of the painted bands, inside the bevel.
  f.mirror(0,0,-.0185,1.82*w,1.82*h,'oval')
  for(let i=0;i<n;i++){
    for(const [a,b,z,t,m,c] of [
      [.91,.94,-.014,-.019,M.glass,0xb9c0ac],
      [.94,.97,-.019,-.014,M.metal,0x917553],
      [.97,1,-.014,0,M.wood,0x795034],
      [1,1,0,.026,M.wood,0x583e2d],
    ]){
      f.face(p(i,a,z),p(i+1,a,z),p(i+1,b,t),p(i,b,t),m,c,[.83,.86,.98,.97])
    }
  }
  const pt=(i,y,z)=>{
    const x=i/12-1
    const edge=.923*Math.sqrt(1-x*x)
    return [x*w*.923,h*Math.max(-edge,Math.min(edge,y)),z]
  }
  for(let i=0;i<24;i++){
    const heights=x=>[-1,-.392+x*.004,.216+x*.004,.267+x*.004,.436+x*.007,1]
    const a=heights(i),b=heights(i+1)
    const colors=[0x657470,0x929f8e,0x5b655f,0x9a6d60,0x80938c]
    for(let j=0;j<5;j++){
      const c=i===5||i===6||i===20?0x555a51:colors[j]
      const A=pt(i,a[j],-.011),B=pt(i+1,b[j],-.011),C=pt(i+1,b[j+1],-.011),D=pt(i,a[j+1],-.011)
      // Clipping a reflection band to the oval can collapse one or both
      // ends. Omit empty strips and leave the repeated corner last so the
      // first, second and fourth corners define a nonzero plane normal.
      if(A[1]===D[1]){
        if(B[1]!==C[1])f.face(A,B,C,C,M.glass,c,[.71,.73,.94,.94])
      }else if(B[1]===C[1])f.face(A,B,D,D,M.glass,c,[.71,.73,.91,.91])
      else f.face(A,B,C,D,M.glass,c,[.71,.73,.94,.91])
    }
  }
  f.w.detail(2,()=>{
    f.panel(.09*w,.112*h,-.013,w*1.02,.037*h,M.glass,0xd1cfb7)
    for(let i=-1;i<=1;i++){
      f.panel(i*.35*w,-.13*h,-.013,.31*w,.16*h,M.glass,0x637771)
      f.panel(i*.35*w,-.21*h,-.014,.31*w,.02*h,M.glass,0x545a51)
    }
    for(const u of [-.53,-.46,.011]){
      const v=u===-.46?.103:.019
      f.face([w*u,-h*.13,-.016],[w*(u+v),-h*.13,-.016],[w*(u+v+.43),h*.698,-.016],[w*(u+.43),h*.698,-.016],
        M.glass,0xb2baa5,[.63,.68,1.03,1.09])
    }
    for(let j=0;j<13;j++){
      const i=j*1.13+19
      f.face(p(i,.91,-.017),p(i+.48,.91,-.017),p(i+.38,.897,-.017),p(i-.14,.882,-.017),
        M.metal,0x785531)
    }
  })
}

function cape(f,w){
  f.bar([-w*.49,0,0],[w*.49,0,0],.011,M.wood,0x9e7a4c,7)
  for(const s of [-1,1]){
    f.box(s*w*.456,-.029,.026,.025,.085,.074,M.metal,0x79644c)
    f.panel(s*w*.31,.003,-.019,.019,.068,M.wood,0xc9aa72)
  }
  const p=(j,t)=>{
    const u=j/11,v=cos(18.8*u+.41*t)
    return [w*(u-.5)*(.743+.14*t),.009-t*(.468-.036*u+.012*v),-.013-.012*t+.017*v]
  }
  const rows=[0,.05,.18,.85,.877,.914,.927,1]
  for(let j=0;j<11;j++)for(let k=1;k<rows.length;k++){
    const a=rows[k-1],b=rows[k]
    f.face(p(j,b),p(j+1,b),p(j+1,a),p(j,a),M.cloth,k===4||k===6?0x7f4536:0xd9d4b4,
      [.74,.87,.98,.886],[j/11,1-b,1/11,b-a])
  }
}

function cup(f){
  f.bar([0,0,0],[0,.123,0],.041,M.glass,0xded5ba,12,.048,1)
  f.bar([0,.121,0],[0,.127,0],.049,M.glass,0x36536c,12,.049,1)
  f.bar([0,.127,0],[0,.128,0],.045,M.plain,0x594933,12,.045,1)
  for(let i=0;i<3;i++){
    const x=.024*(i-1),t=i*.021+.192
    f.bar([x,.126,0],[x*1.69,t,.006],.009,M.wood,i?0x845037:0x5c392a,6)
    f.bar([x*1.69,t,.006],[x*1.98,t+.019,.007],.011,M.metal,0x85684a,6)
    f.bar([x*1.98,t+.019,.007],[x*2.33,t+.054,.01],.012,M.cloth,0xb8ac8a,8,.021,1)
  }
  for(let j=0;j<6;j++){
    const a=TAU*j/6,b=TAU*(j+1)/6
    const pt=t=>[.055+.023*cos(t),.072+.035*sin(t),0]
    f.bar(pt(a),pt(b),.006,M.glass,0xb8baa5,4)
  }
}

export function barber(f,w){
  const x=-w*.328,y=1.505
  const r=rng(8221)
  const a=min(.317,w*.139)
  f.panel(0,1.431,-.042,w,1.19,M.peel,0xb4ac90,[.62,.66,.78,.72])
  f.panel(0,1.092,-.044,w,.515,M.tile,0x8da392,[.51,.62,.89,.92])
  f.panel(0,1.34,-.047,w,.035,M.tile,0x376661)
  f.box(0,1.034,-.12,w-.018,.051,.151,M.wood,0x735035,.92,1)
  f.panel(0,.949,-.09,w-.04,.143,M.plank,0x534130,.84)
  for(let j=-1;j<2;j++){
    const u=j*w/3
    f.panel(u,.948,-.093,w/3-.037,.104,M.wood,0x8a6847,.8)
    f.box(u,.951,-.106,.083,.022,.019,M.metal,0x866849)
  }
  lookingGlass(f.child(x,y,-.079),a,.368)
  f.w.detail(1,()=>{
    const g=f.child(-.007*w,1.805,-.112)
    cape(g,w*.262)
    const width=min(w*.245,.499)
    f.box(x,1.905,-.101,width+.087,.053,.103,M.metal,0xa09881)
    f.bar([x-width/2,1.873,-.128],[x+width/2,1.873,-.128],.011,M.night,0xe4e2c5,6)
    for(let j=0;j<3;j++){
      const t=f.child(w*.056+r(-.013,.013),1.087+j*.056,-.131,r(-.047,.058))
      t.box(0,0,0,min(.281,w*.14),.055,.107,M.cloth,j===1?0x7c958f:0xd5cdb5,.9,4)
      for(const x of [-.053,-.065])t.panel(x,0,-.055,.005,.054,M.cloth,0x8a6154,.9)
    }
    if(w>1.52)quartzClock(f.child(w*.328,1.671,-.093),min(.165,w*.104),0x633e2b,'display')
    f.w.detail(2,()=>{
      const uv=barberLabels(f.w)
      for(const [i,dx,h,c] of [[2,-.55,.202,0xae8149],[0,-.21,.174,0x34685d],[1,.38,.147,0x8f5934]]){
        const ux=x+a*dx
        barberBottle(f.child(ux,1.0595,-.134,r(-.07,.18)),uv,i,c,min(.036,a*.152),h)
      }
      if(w>1.5){
        cup(f.child(w*.268,1.0595,-.124,.04))
        barberBottle(f.child(w*.369,1.0595,-.14,-.24),uv,3,0x808e77,.039,.223)
        f.panel(w*.211,1.386,-.051,.14,.073,M.sticker,0xffffff,.94,uv(7))
        f.panel(w*.209,1.423,-.054,.051,.018,M.cloth,0xb6975c,.87)
      }
      f.panel(-w*.078,1.207,-.052,.163,.119,M.sticker,0xffffff,.91,uv(6))
      for(let i=0;i<16;i++){
        const u=r(-.46,.46)*w
        wearCard(f,u,1.034+r(-.017,.016),-.197-i*.000038,r(.018,.058),r(.007,.018),M.wallFlake,i%3?0xb7955f:0x604327)
      }
    })
  })
}
