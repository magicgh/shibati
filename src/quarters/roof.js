import { M, PI, cos, sin, min, max, floor, mix, rng, tint } from '../math.js'

export const size=[14.7,9]

// The exposed slab is kept by the caller. A shallow screed pitches away
// from a wandering crest, leaving washed-out patches and dark wall edges.
const gutter=.03
function screed(f,width,depth,r){
  const w=width/2-.574,d=depth/2-.574
  const c=tint(r()<.44?0x77715f:0x77766b,r(.83,1.14))
  const u=r(0,3),v=r(0,3),crest=r(-.28,.28)*d
  // One UV at every shared corner keeps the salt bloom continuous while
  // breaking up the rows of repeated pale marks across the broad slabs.
  const point=(x,y,z,shade)=>({p:[x,y,z],shade,uv:[
    u+x/3.66+sin(.57*z)*.18+r(-.095,.095),
    v+z/3.92+cos(.48*x)*.21+r(-.08,.08)
  ]})
  let prev
  for(let i=0;i<=3;i++){
    const edge=!i||i===3
    const x=mix(-w,w,i/3)+(edge?0:w*r(-.127,.127))
    const z=crest+r(-.14,.14)*d
    const row=[
      point(x,gutter,-d,r(.61,.79)),
      point(x+(edge?0:r(-.28,.28)),edge?gutter:r(.065,.091),z,edge?r(.6,.77):r(.95,1.12)),
      point(x,gutter,d,r(.54,.77))
    ]
    if(prev)for(let j=0;j<2;j++){
      const corners=[prev[j],row[j],row[j+1],prev[j+1]]
      const uv=corners.flatMap(p=>p.uv)
      f.face(...corners.map(p=>p.p),M.concrete,tint(c,r(.91,1.06)),corners.map(p=>p.shade),uv)
    }
    prev=row
  }
}

// Four mitred runs. Each includes the coping, its dark nose and the cove
// where the roof membrane turns up the wall. The deck belongs to the caller.
function parapet(f,width,depth,r){
  const height=r(.555,1.086), c=tint(0x817967,r(.8,1.16))
  const m=r()<.4?M.brick:M.render
  const rise=Array.from({length:4},()=>height+r(-.043,.039))
  for(let j=0;j<4;j++){
    const g=f.child(0,0,0,-j*PI/2)
    const u=(j%2?depth:width)*.5-.125,v=(j%2?width:depth)*.5-.125
    const h=rise[j],k=rise[(j+1)%4]
    const row=(a,b,x)=>[[-u+x,a,-v+x],[u-x,b,-v+x]]
    const strip=(a,b,m,col,light)=>{
      const end=2*u/(3.84+k),offset=rise[(j+2)%4]
      const uv=m===M.render?[0,offset,end,offset+.217,end+.071,offset+.217+k/3.26,-.049,offset+h/3.26]:undefined
      g.face(a[0],a[1],b[1],b[0],m,col,light,uv)
    }
    const edge=row(h-.068,k-.068,0), top=row(h,k,-.028),inside=row(h-.015,k-.015,.201)
    strip(row(0,0,0),edge,m,c,[.81,1,.71,.65])
    strip(edge,top,M.concrete,0x49443b,.88)
    strip(top,inside,M.concrete,tint(c,1.14),[1,.93,.8,.91])
    const foot=row(.11,.11,.201)
    strip(foot,inside,m,c,[.46,.61,.83,.95])
    strip(row(gutter,gutter,.449),foot,M.concrete,0x504e43,[1,.92,.61,.54])
  }
}

// Discrete sheets share their edges. Turn the shutter ribs along the fall
// and vary the exposure, bent drip edges and replacement panels separately.
function tin(g,width,z0,z1,h,pitch,r){
  const n=Math.round(width/.82),c=r()<.52?0x756956:0x717775
  const pt=(x,z,dy=0)=>[x,h+pitch*z+dy,z]
  const join=mix(z0,z1,r(.37,.62)),split=z1-z0>2.86
  let x=-width/2,a=pt(x,z0),seam=pt(x,join)
  for(let i=1;i<=n;i++){
    const t=i===n?width/2:width*(i/n-.5)+r(-.118,.118)
    const b=pt(t,z0+r(-.054,.052)), color=r()<.16?0x8b6247:tint(c,r(.82,1.23))
    const u=x/.99,v=t/.99,o=r(-1,1)
    const next=pt(t,join+r(-.09,.09))
    const uv=[o,u,o,v,o+.83,v,o+.83,u]
    if(split){
      const c1=pt(x,seam[2],.034),c2=pt(t,next[2],.034)
      g.face(a,b,next,seam,M.shutter,color,[.76,.95,.7,.75],uv)
      g.face(seam,next,c2,c1,M.metal,0x4d473e,.76)
      g.face(c1,c2,pt(t,z1),pt(x,z1),M.shutter,tint(c,r(.73,1.15)),[1,.89,1,.84],uv)
    }else{
      g.face(a,b,pt(t,z1),pt(x,z1),M.shutter,color,[.76,.96,1,.89],uv)
    }
    const lip=p=>[p[0],p[1]-r(.06,.104),p[2]-.018]
    g.face(lip(a),lip(b),b,a,M.metal,tint(color,.65))
    x=t;a=b;seam=next
  }
}

function stair(g,w,d,sheet,r){
  const h=r(2.39,2.73),pitch=sheet?r(.078,.145):0
  const l=-w/2,t=w/2,back=h+d*pitch
  const m=r()<.55?M.brick:M.render
  const c=tint(m===M.brick?(r()<.45?0x885d48:0x756e63):0xa39883,r(.85,1.12))
  const ao=[.62,.73,.85,.71]
  g.panel(0,h*.5,0,w,h,m,c,ao)
  g.panel(0,back*.5,d,w,back,m,c,ao)
  for(const x of [l,t])g.face([x,0,0],[x,0,d],[x,back,d],[x,h,0],m,c,ao)
  const x=r(-.66,-.37)
  g.panel(x,1.06,-.035,1.07,2.12,M.wood,0x352f29)
  g.panel(x,1.015,-.064,.888,2.03,M.plank,r()<.48?0x48605b:0x624a36,[.64,.79,1,.72])
  g.panel(x,1.81,-.084,.76,.34,M.grate,0x655c4c)
  g.floor(x,1.64,-.073,.82,.046,M.wood,0x48382b)
  g.box(x,.081,-.174,1.24,.162,.374,M.concrete,0x817765,.86,5)
  const pane=g.child(l,0,d*.4,PI/2)
  pane.panel(0,1.48,-.039,1.23,.94,M.glass,0x35413e,[.9,1,.56,.44])
  pane.panel(0,1.48,-.066,.083,.95,M.wood,0x786248)
  pane.face([-.63,1.676,-.083],[.63,1.676,-.083],[.63,1.744,-.039],[-.63,1.744,-.039],M.wood,0x786248)
  pane.box(0,.96,-.069,1.43,.109,.17,M.concrete,tint(c,1.14),.94,5)
  const n=floor(r(2,5))
  for(let j=0;j<n;j++){
    g.panel(.39+.221*j,1.69,-.038,.128,.53,M.plain,0x292720)
    g.panel(-.99+.231*j,back-.46,d+.038,.138,.42,M.plain,0x322e29)
  }
  g.floor(.39+.221*(n-1)/2,1.425,-.034,n*.221+.073,.084,M.brick,tint(c,.84))
  g.floor(-.99+.231*(n-1)/2,back-.67,d+.034,n*.231+.073,.084,M.brick,tint(c,.84))
  // Tar fillets run out unevenly into the slab on either side of the step.
  const tar=0x524c3e
  for(const s of [-1,1]){
    const side=t*s,e=side+s*r(.155,.289)
    g.face([side,.202,0],[side,.26,d],[e,0,d+.142],[e,0,-.174],M.concrete,tar,[.75,.71,1,1])
    g.face([side,.202,0],[x+s*.61,.148,0],[x+s*.61,0,-.294],[e,0,-.174],M.concrete,tar)
  }
  if(sheet)tin(g,w+.42,-.41,d+.234,h,pitch,r)
  else{
    g.box(0,h+.074,d*.5-.118,w+.39,.148,d+.617,M.concrete,0x787163,[.65,.69,.95,.8])
    const edge=t+.189
    g.face([-edge,h+.014,-.452],[edge,h+.014,-.452],[edge,h+.077,-.4265],[-edge,h+.077,-.4265],M.render,0x493f34)
  }
  return h+.148
}

function leanTo(g,w,d,r){
  const h=r(1.89,2.01),pitch=.31/d
  tin(g,w,-.18,d+.015,h,pitch,r)
  const rail=0x55483c
  g.bar([-w*.49,h-.046,0],[w*.49,h-.046,0],.064,M.wood,rail,4)
  for(const s of [-1,1]){
    const x=s*(w/2-.18)
    g.bar([x+r(-.062,.062),0,.05],[x,h-.037,0],.054,M.metal,rail,4)
    g.bar([x,h-.043,0],[x,h+.277,d+.04],.049,M.wood,rail,4)
  }
}

// The upper bracket holds an old Yagi. Unequal elements shorten towards
// the outer end of the boom. The mast starts in a cast concrete shoe.
function aerial(g,r){
  const iron=0x57534a,h=r(1.83,2.69),n=floor(r(4,8))
  g.box(0,.117,0,.36,.234,.37,M.concrete,0x685e4f,.88,4)
  g.bar([0,.179,0],[.028,h+.13,0],.041,M.metal,iron,5,.031)
  g.bar([.026,h,-.78],[.026,h,1.21],.035,M.metal,0x898374,4)
  const lead=[.186,h*.56,.129]
  g.bar([.026,h,.23],lead,.014,M.plain,0x3e382d,3)
  g.bar(lead,[.091,.197,.084],.014,M.plain,0x3e382d,3)
  for(let j=0;j<n;j++){
    const z=mix(-.732,1.172,j/(n-1)),span=.86-.069*j
    const bend=r(-.044,.036)
    g.bar([.026-span,h+.02-bend,z],[.026+span,h+.02+bend,z],.023,M.metal,iron,3)
  }
}

function cistern(g,r){
  const radius=r(.693,.94),h=r(1.48,1.94)
  const zinc=tint(0x84857a,r(.81,1.08)),iron=0x65503f
  g.box(0,.099,0,radius*2.06,.198,radius*2.06,M.concrete,0x726855,.85,4)
  const pt=(i,y,R)=>[R*cos(i*PI/4),y,R*sin(i*PI/4)]
  for(let i=0;i<8;i++){
    const part=(y,Y,a,b,c,ao)=>g.face(pt(i,y,a),pt(i+1,y,a),pt(i+1,Y,b),pt(i,Y,b),M.metal,c,ao)
    const c=tint(zinc,r(.9,1.04))
    part(.198,h*.53,radius,radius,c,[.59,.72,.87,.98])
    part(h*.53,h*.53+.071,radius,radius+.018,iron,.9)
    part(h*.53+.071,h,radius+.018,radius,c,[.7,.69,.97,.92])
    part(h,h+.08,radius,radius+.047,iron,.91)
    part(h+.08,h+.212,radius+.047,.168,zinc,.95)
  }
  g.box(0,h+.215,0,.358,.103,.358,M.metal,iron,1,4)
  g.bar([0,.52,-radius+.024],[0,.52,-radius-.28],.052,M.metal,iron,5)
  g.bar([0,0,-radius-.25],[0,.555,-radius-.25],.051,M.metal,iron,5)
}

// A soil-stack extension with a flare and a recessed dark throat.
function vent(g,h,r){
  const c=r()<.5?0x989381:0x645446
  g.bar([0,0,0],[0,h-.118,0],.096,M.metal,c,4)
  g.bar([0,h-.118,0],[0,h+.012,0],.096,M.metal,tint(c,.79),4,.137)
  const y=h-.014
  g.face([0,y,-.129],[-.129,y,0],[0,y,.129],[.129,y,0],M.plain,0x302924)
}

// A few broad terraces have a short brick trough against the parapet.
function trough(g,r){
  const length=r(1.56,2.68),h=r(.34,.57)
  g.box(0,h/2,0,.59,h,length,M.brick,0x75533e,.9,6)
  g.floor(0,h,0,.59,length,M.concrete,0x352f22)
  for(let i=0;i<8;i++){
    const q=g.child(r(-.14,.14),h-.032,r(-.443,.443)*length,r(0,PI))
    const a=r(.239,.454),b=r(.41,1.03),z=r(-.265,.265)
    q.face([-a,0,0],[a,0,0],[a,b,z],[-a,b,z],M.ivy,tint(0x596d41,r(.68,1.12)),
      [.51,.43,1,1.06],[0,0,1,1])
  }
}

function linens(g,w,r){
  const a=r(1.97,2.22),b=r(1.91,2.23),iron=0x65503c
  for(const [x,h] of [[0,a],[w,b]]){
    g.bar([x+r(-.076,.07),0,0],[x,h+.115,0],.046,M.metal,iron,4,.038)
  }
  const n=w<3.6?4:5,drop=r(.09,.224)
  const pt=t=>[w*t,mix(a,b,t)-drop*4*t*(1-t),0]
  const colors=[0x54656c,0x995347,0xbcb097,0x635853,0x898170]
  const start=r()<.47?1:0,stop=floor(r(3,6))
  let v=pt(0)
  for(let i=0;i<n;i++){
    const u=v
    v=pt(i===n-1?1:(i+1+r(-.16,.16))/n)
    g.bar(u,v,.019,M.wood,iron,3)
    if(i<start||i>=stop||(i===2&&stop>3&&r()<.35))continue
    const len=r(.46,1.21),c=colors[floor(r(0,colors.length))]
    const clip=t=>[mix(u[0],v[0],t),mix(u[1],v[1],t),0]
    const hem=(p,z)=>[p[0]+r(.019,.084),p[1]-len+r(-.053,.067),z]
    const l=clip(r(.03,.14)),m=clip(.44),t=clip(r(.73,.96))
    const p=hem(l,.066),q=hem(m,-.059),b=hem(t,r(.05,.136))
    g.face(p,q,m,l,M.laundry,c,[.88,.72,.79,1],[0,0,.46,1])
    g.face(q,b,t,m,M.laundry,c,[.72,.96,1,.79],[.46,0,.54,1])
  }
}

// Origin at the centre of the existing, bare flat deck. Local x and z
// span +/- half the wall dimensions. Never stack this on a pitched roof.
export default function roof(f,width=size[0],depth=size[1],seed=1){
  let hash=Math.imul(seed^0x114a28d,0x5bd1e995)
  hash=Math.imul(hash^(hash>>>13),0x5bd1e995)
  const r=rng(hash^(hash>>>15))
  const g=f.child(0,0,0,r()<.5?PI:0)
  const use=r(),equipment=use<.17?'aerial':use<.34?'trough':use<.47?'tank':use<.71?'shed':null
  const w=r(2.62,3.19),d=min(r(3.24,4.52),depth*.51)
  const x=width>=14.7?4.41-width/2:-width*r(.143,.209)
  const z=depth/2-r(.79,1.22)-d
  screed(g,width,depth,rng(hash^0x71ac2a1))
  parapet(g,width,depth,r)
  const room=g.child(x,0,z)
  const top=stair(room,w,d,equipment!=='aerial'&&r()<.56,r)
  if(equipment==='aerial'){
    aerial(room.child(0,top,d*.53,r(-1.23,1.41)),r)
  }else if(equipment==='tank'){
    const margin=r(2.01,min(2.36+(width-8.82)*.38,6.4))
    cistern(g.child(width*.5-margin,0,depth*.5-r(1.74,max(2.15,depth*.43))),r)
  }else if(equipment==='shed'){
    const span=min(r(2.64,4.33),width*.5-x-w*.5-.99)
    leanTo(room.child(w*.5+span,0,d*.49,-PI/2),d*.93,span,r)
  }
  const edge=width*.5-.78
  vent(g.child(edge,0,-depth*.5+r(.89,1.62)),r(.83,1.64),r)
  const planted=width>11&&equipment==='trough'
  if(planted)trough(g.child(-width*.5+1.015,0,-depth*.125),rng(hash^0x14ee0af))
  if(r()<.19&&!planted)vent(g.child(-edge,0,-depth*.5+r(.92,1.65)),r(.56,1.32),r)
  if(r()<.39){
    const end=width*.5-r(1.47,1.91)
    const start=max(end-r(3.45,5.62),x+w/2-.26)
    linens(g.child(start,0,-depth*.5+1.04,r(-.021,.041)),end-start,r)
  }
}

export { roof }
