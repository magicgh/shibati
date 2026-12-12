import { M, PI, mix, cos, rng, tint } from '../math.js'
import { garden } from './courtyard/planting.js'
import { door, cooler } from './courtyard/doorstep.js'
import { flank, rear, roofPatches } from './courtyard/returns.js'
import { traces } from './courtyard/repairs.js'
import { drying } from './courtyard/drying.js'

export const size=[7.8,5.2]
const lime=0xaba995, ash=0x7c7969, timber=0x624833, blue=0x485e57
const half=2.865, eaves=5.64, sill=.099

// Old plaster and stone returns are built around the holes. The shadow
// in an open window sits behind the joinery, never on the street plane.
function reveal(g,x,b,w,h,d,c) {
  for(const a of [x-w/2,x+w/2])
    g.face([a,b,0],[a,b,d],[a,b+h,d],[a,b+h,0],M.concrete,c,[.81,.59,.42,.71])
  g.floor(x,b,d/2,w,d,M.concrete,c,.82)
  g.floor(x,b+h,d/2,w,d,M.concrete,c,.43)
}
function bay(g,r,x,y,w,h,style) {
  const plain=style==='plain', open=style==='out',bars=style==='low'
  const wood=bars||open?blue:plain?0x635441:0x744c35
  const d=plain?.107:.177
  reveal(g,x,y,w,h,d+.008,ash)
  const t=g.child(x,y,d)
  t.panel(0,h/2,.006,w+.01,h+.01,M.wood,0x352c22,.67)
  const n=w>1.47?3:2,p=(w-.08)/n
  for (let i=0;i<n;i++) {
    const u=p*(i+.5-n/2), pivot=i===0?1:-1
    const out=open&&i!==1
    const light=style==='warm'&&i!==2
    const c=out?0x1a1a19:light?0xc6a676:i===1&&!plain?0x877969:tint(0x48514c,r(.72,1.16))
    t.panel(u,h/2,-.007,p-.04,h-.097,out?M.plain:light?M.night:i===1&&!plain?M.cloth:M.glass,c,[.64,.86,.71,.58])
    if(out) {
      const m=t.child(u-pivot*p/2,.035,-.034,pivot*(i===0?1.15:.81))
      const l=pivot*p/2
      m.box(l,h*.5-.035,0,p-.022,h-.077,.034,M.wood,blue,.9)
      for(const s of [-1,1]){
        m.panel(l,h*.5-.035,s*.0187,p-.094,h-.16,M.glass,s>0?0x667166:0x515e5e)
        m.w.detail(1,()=>{
          for(const v of [.305,.642])m.box(l,h*v,s*.017,p-.079,.031,.018,M.wood,blue,.93)
        })
      }
    }
    if(plain)continue
    t.w.detail(2,()=>{
      for(const a of [-1,1])t.box(u+a*(p/2-.014),h/2,-.02,.026,h-.05,.028,M.wood,wood,.95,7)
      if(!out)for(const v of [.343,.691])t.box(u,h*v,-.025,p-.041,.033,.031,M.wood,tint(wood,.94),1,9)
      if(out||bars){
        for(const a of [-1,1])
          t.bar([u+a*p*.24,.018,-.067],[u+a*p*.24+r(-.012,.009),h-.018,-.067],.008,M.metal,0x423729,4)
      }
    })
  }
  if(plain)t.box(0,h*.667,-.005,w-.012,.034,.026,M.wood,wood,.93,1)
  else t.panel(0,h*.667,-.014,w,.033,M.wood,wood)
  g.box(x,y-.043,.016,w+.172,.087,plain?.158:.238,M.concrete,0x867f6c,.91,1)
  if(!plain) {
    g.box(x,y+h+.064,.019,w+.288,.132,.197,M.peel,0x928976,.92,1)
    g.w.detail(1,()=>{
      for(const s of [-1,1])g.box(x+s*(w/2-.016),y+h/2,d*.51,.064,h-.017,d-.007,M.wood,wood,1,7)
      for(const v of [.039,h-.039])g.box(x,y+v,d*.57,w-.014,.052,d-.038,M.wood,wood,.91,1)
      for(let i=0;i<7;i++) {
        const u=x+(i%2?1:-1)*(w*.49+r(-.063,.075)),a=r(.005,.023),b=y-.086
        const v=b-r(.095,.64)
        const brick=style==='low'&&x<0,m=brick?2.45:3.5
        const strip=[[u-a*.4,v,-.002],[u+a*.51,v+.038,-.002],[u+a,b,-.0032],[u-a,b,-.0032]]
        g.face(...strip,brick?M.brick:M.peel,brick?0x776b54:0x898573,
          [.91,.94,.59,.71],strip.flatMap(([x,y])=>[x/m,y/m]))
      }
    })
  }
}

// A wall need not have even bays. All the fragments of lime wash use a
// common UV origin, so that the grain survives a cut through a window.
function wall(g,r,l,u,b,h,mat,c,holes) {
  const paint=(a,z,y,t)=>{
    if(z<=a||t<=y)return
    const ao=k=>k<.18?.53:k===h?.73:.94
    g.panel((a+z)/2,(y+t)/2,0,z-a,t-y,mat,c,[ao(y),ao(y)*.96,ao(t),ao(t)*.96])
  }
  let cursor=l
  for(const [x,y,w,v,kind] of holes){
    const a=x-w/2,d=x+w/2
    paint(cursor,a,b,h)
    paint(a,d,b,y)
    paint(a,d,y+v,h)
    if(kind==='door'){
      reveal(g,x,y,w,v,.245,ash)
      door(g.child(x,y,0),r,w,v)
    }else bay(g,r,x,y,w,v,kind)
    cursor=d
  }
  paint(cursor,u,b,h)
}

function gallery(f,r,X){
  const l=.21, w=X-l, x=(l+X)/2
  const p=f.child(0,0,.703)
  wall(p,r,l,X,half,eaves,M.plank,0x684d38,[[x,3.45,1.878,1.545,'warm']])
  // The outer cheek is already the gable wall. Only close the inner return.
  f.face([l,half,0],[l,half,.704],[l,eaves,.704],[l,eaves,0],M.peel,ash,[.64,.48,.43,.76])
  f.floor(x,eaves-.025,.354,w,.721,M.plank,0x51473a,.62)
  f.box(x,half-.081,.186,w+.012,.166,1.163,M.plank,0x584231)
  f.box(x,half-.063,-.403,w+.084,.156,.133,M.wood,timber)
  const railing=f.child(x,half,-.318)
  for(const i of [-1,0,1]) {
    const a=(w/2-.058)*i
    railing.box(a,1.267,0,.102,2.556,.111,M.wood,i<0?0x684939:0x51382b)
    railing.w.detail(1,()=>{
      railing.box(a,-.17,.451,.111,.179,1.178,M.wood,timber)
      railing.box(a,.0465,.001,.124,.086,.141,M.metal,0x695b48)
    })
  }
  for(const y of [.123,.971])railing.box(0,y,-.012,w,.079,.081,M.wood,0x7d5640)
  for(const s of [-1,1]) {
    const u=(w/2-.061)*s
    railing.box(u,.964,.493,.078,.074,1.012,M.wood,0x654a35)
    for(let i=0;i<10;i++){
      const q=(i+1)*s*(w/2-.06)/11
      const b=r(-.009,.016)
      const color=tint(i===4&&s===1?0xa68054:0x805842,r(.77,1.11))
      railing.face([q-.017,.14,.01],[q+.017,.14,.01],[q+.017+b,.963,.01],[q-.017+b,.963,.01],M.wood,color)
      railing.w.detail(1,()=>{
        for(const v of [-.017,.017]){
          const a=q+v
          railing.face([a,.14,.01],[a,.14,.049],[a+b,.963,.049],[a+b,.963,.01],M.wood,color,.74)
        }
      })
    }
    railing.w.detail(1,()=>{
      railing.box(u,.123,.493,.078,.068,1.012,M.wood,0x594232)
      for(let i=1;i<6;i++)railing.box(u,.536,i*.165,.035,.833,.037,M.wood,timber,.97,6)
      railing.bar([u,.014,.527],[u,-.275,.301],.044,M.wood,timber,4)
    })
  }
  drying(railing,r,w)
}

function roof(f,r,X,d,seed){
  // The ridge is offset inward. The wall-heads meet the roof on all four
  // sides. Front eave boards are not all cut to the same length.
  const z=d*.462, top=6.548, edge=.817, pitch=(top-eaves)/z
  const y=v=>v<z?eaves+pitch*v:eaves+(top-eaves)*(d-v)/(d-z)
  for(const a of [-X,X]){
    const sideUV=v=>Math.sign(a)*(v-d/2)/2.45
    f.face([a,eaves,0],[a,eaves,d],[a,top,z+.001],[a,top,z-.001],M.brick,ash,.81,
      [sideUV(0),eaves/2.45,sideUV(d),eaves/2.45,sideUV(z+.001),top/2.45,sideUV(z-.001),top/2.45])
    f.w.detail(1,()=>{
      for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
        const x=a+Math.sign(a)*.002,b=z+.23*(k-1+j*.5),h=eaves+.134+j*.147
        f.face([x,h,b-.073],[x,h,b+.073],[x,h+.074,b+.073],[x,h+.074,b-.073],M.plain,0x242321)
      }
    })
  }
  const R=X+.099, back=d+.129
  for(const end of [-edge,back]){
    const head=y(end)
    f.face([-R,head,end],[R,head,end],[R,top,z],[-R,top,z],M.roof,0x55534c,1,[0,0,R*2/1.573,Math.abs(z-end)/1.6])
    f.face([-R,head-.085,end],[R,head-.085,end],[R,top-.085,z],[-R,top-.085,z],M.plank,0x483b2e,.77)
    for(const a of [-R,R])f.face([a,head-.085,end],[a,head,end],[a,top,z],[a,top-.085,z],M.wood,0x544935)
    f.panel(0,head-.0425,end,R*2,.085,M.wood,0x574531)
  }
  f.bar([.006-R,top,z],[R-.006,top,z],.093,M.roof,0x605c52,7,.091,true)
  f.box(0,5.441,-.218,X*2,.15,.173,M.wood,0x493828)
  roofPatches(f,rng(seed^333),y)
  f.w.detail(1,()=>{
    const n=Math.ceil(R*2/.392)
    for(let i=0;i<n;i++){
      const x=(i+.5)*R*2/n-R,b=-edge+r(.015,.083)
      f.bar([x,y(b)-.113,b],[x,y(.14)-.113,.14],r(.056,.075),M.wood,tint(timber,r(.67,1.05)),4,.058,true)
    }
    f.w.detail(2,()=>{
      for(let i=0;i<50;i++){
        const a=(i+.5)*R/25-R,b=-edge-r(.022,.096)
        const c=tint(i%7===1?0x655647:0x55554b,r(.76,1.12))
        const pt=(q,v,t)=>[a+q,y(v)+t,v]
        for(const s of [1,-1])f.face(pt(.062*s,b,-.013),pt(0,b,.031),pt(0,b+.25,.01),pt(.062*s,b+.25,-.024),M.roof,c)
        f.face(pt(-.062,b,-.013),pt(.062,b,-.013),pt(.023,b,.031),pt(-.023,b,.031),M.concrete,0x36322b)
      }
    })
    for(let i=0;i<13;i++) {
      const a=-R+R*i*2/13
      f.bar([a,top,z],[a+r(.41,.55),top,z],.105,M.roof,tint(0x5d5851,r(.77,1.14)),6,.108)
    }
  })
}

function patina(f,r,l,u) {
  // Each layer of dampness follows the same brick joints or flaked plaster
  // as the original wall. Feather it into the course above, under the tap.
  f.w.detail(1,()=>{
    let low=.274,foot=.083
    const n=Math.ceil((u-l)/.183),brick=u<0
    const m=brick?M.brick:M.peel,scale=brick?2.45:3.5
    const wet=(a,b,y,h,z,c,ao)=>{
      const p=[[a,0,z],[b,0,z],[b,h,z],[a,y,z]]
      f.face(...p,m,c,ao,p.flatMap(([x,y])=>[x/scale,y/scale]))
    }
    for(let i=0;i<n;i++){
      const a=mix(l,u,i/n),b=mix(l,u,(i+1)/n)
      const high=.154+r(.018,.089)+.254*(.5+.5*cos(2.54*b+.262))**3
      const c=brick?0x817d68:0xaba895
      wet(a,b,low,high,-.0034,c,[.327,.327,.508+.374*high,.508+.374*low])
      f.w.detail(2,()=>{
        const d=r(.235,.512)*high
        wet(a,b,foot,d,-.005,brick?0x74775a:0x91936e,[.289,.289,.504,.504])
        foot=d
      })
      low=high
    }
  })
}

function services(f,r,X) {
  const x=-X+.188
  f.bar([x,-.038,-.058],[x,5.523,-.058],.045,M.metal,0x64625a,7)
  f.w.detail(1,()=>{
    for(const y of [.24,1.66,2.916,4.763]) {
      f.bar([x,y,-.058],[x,y+.066,-.058],.053,M.metal,0x7d7663,6)
      f.box(x,y+.036,-.027,.144,.019,.07,M.metal,0x543c2e,.8,1)
    }
    for(let i=0;i<3;i++){
      const c=r(.059,.138)
      f.wire([-X+.077,2.767-i*.043,-c],[-1.53,2.662-i*.043,-c],r(.021,.112),.009,0x302d25,6)
      f.wire([-1.53,2.662-i*.043,-c],[.124,2.711-i*.051,-c],r(.036,.082),.009,0x312e28,5)
    }
    for(const x of [-X+.073,-1.536,.121])f.box(x,2.666,-.064,.071,.249,.152,M.metal,0x554637,.77,1)
  })
}

export default function build(f,width=size[0],depth=size[1],seed=44) {
  const r=rng(seed^0x5733bb0),X=width/2-.123,d=depth-.164
  f.box(0,-1.245,d/2,X*2,2.49,d,M.block,0x726956,.76,2)
  for(const s of [-1,1]){
    const a=f.child(s*X,0,d/2,-s*PI/2)
    wall(a,r,-d/2,d/2,0,half,M.brick,ash,[[.38,.964,.897,1.061,'plain']])
    const top=s===1?[-.693,3.627,1.067,1.314,'plain']:[-.367,3.698,1.236,1.117,'plain']
    wall(a,r,-d/2,d/2,half,eaves,M.brick,ash,[top])
    flank(a,rng(seed^s*1217),s)
  }
  const b=f.child(0,0,d,PI)
  for(const v of [0,half])
    wall(b,r,-X,X,v,v?eaves:half,M.brick,0x807762,[[-1.741,v+1.04,1.345,1.155,'plain'],[1.527,v+.965,1.207,1.15,'plain']])
  rear(b,rng(seed^519))
  wall(f,r,-X,-1.64,0,half,M.brick,0x827c6b,[[-2.581,1.11,1.227,.948,'low']])
  wall(f,r,-1.64,X,0,half,M.peel,lime,[[-.671,sill,1.443,2.348,'door'],[1.904,.992,1.855,1.239,'low']])
  wall(f,r,-X,.21,half,eaves,M.peel,0xa49d85,[[-2.412,3.458,1.69,1.385,'out'],[-.512,3.966,.689,.744,'plain']])
  patina(f,r,-X,-1.4)
  patina(f,r,.057,X)
  gallery(f,r,X)
  services(f,r,X)
  roof(f,r,X,d,seed)
  cooler(f,r)
  garden(f,r,X)
  traces(f,seed,X)
}
