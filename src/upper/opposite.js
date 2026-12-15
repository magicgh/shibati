import { M, PI, rng, tint, sin, cos, min } from '../math.js'
import { wearCard } from '../wallMasks.js'
import { billWall } from '../handbills.js'
import { air } from '../props.js'
import { fig } from '../plants.js'
import { road } from './plan.js'

// The kerb looks across to the uphill side of the road. Its shops occupy
// the raised ground floor of the five apartment slabs behind it. Their
// sill heights vary by up to a metre. The shop names are reconstructions.
const shops=[
  // west edge of each bay, south face, floor slab and entrance
  [-30.692,-19.873,3.948,'store'],
  [-25.436,-19.773,2.467,'work'],
  [-21.056,-19.918,2.477,'rail'],
  [-15.808,-20.061,2.475,'shoe'],
  [-11.328,-20.194,2.495,'gate'],
  [-7.341,-19.667,3.935,'rack'],
  [-1.634,-19.518,3.949,'print'],
  [2.747,-19.435,3.941,'door'],
  [6.289,-19.893,3.82,'work'],
  [11.151,-19.948,3.797,'repair'],
  [15.973,-20.184,3.83,'rail'],
  [19.615,-20.23,3.806,'gate'],
  [24.846,-20.323,3.823,'cloth'],
  [29.227,-20.458,3.744,'rack'],
  [33.63,-20.5,3.742,'work'],
  [40.135,-20.688,3.744,'rail']
]

function shutter(f,x,w,h,c){
  const g=f.child(x,0,-.032)
  g.panel(0,h*.5,-.012,w,h,M.shutter,c,[.657,.715,.86,.637],[0,0,1,h])
  for(const s of [-1,1])g.box(s*(w*.5-.043),h*.5,-.057,.083,h,.121,M.metal,tint(c,.729))
  g.box(0,.092,-.039,w,.069,.086,M.metal,tint(c,.58))
  g.box(0,h-.072,-.097,w+.061,.258,.217,M.metal,tint(c,.904))
  g.w.detail(1,()=>{
    for(const y of [.18,.236])g.box(0,y,-.025,w-.117,.027,.021,M.metal,tint(c,.787))
    g.box(.025,.128,-.108,.133,.154,.047,M.metal,0x65533f)
    g.bar([-.042,.138,-.126],[.08,.138,-.126],.023,M.metal,0x46392c,5)
    wearCard(g,w*.341,.391,-.014,w*.298,.586,M.wallLeak,0x765443,.72)
  })
}

// The glass strips and shutter tracks sit in front of a dark shop. Shelves
// behind a remaining pane make a deep window without another playable room.
function glazed(g,w,h,fr,lit,bales,r){
  const n=Math.max(2,Math.round(w/.793)),t=w/n,top=h-.471
  g.panel(0,h*.5,-.017,w,h,M.plain,0x292720,.6)
  g.panel(0,h-.242,-.026,w-.04,.428,lit?M.night:M.glass,lit?0xb69c69:0x685c4a,.661)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*t
    if(i<2){
      g.panel(x,top*.53,-.054,t-.066,top*.924,M.glass,tint(0x57666a,r(.811,1.02)),
        [.456,.757,.989,.88])
      g.box(x,.189,-.07,t-.014,.34,.073,M.metal,fr)
      const k=x+(i?-.396:.396)*t
      for(const u of [.83,1.237])g.bar([k,u,-.054],[k,u,-.141],.018,M.metal,0x947453,5)
      g.bar([k,.83,-.14],[k,1.237,-.14],.019,M.metal,0x95743f,5)
      continue
    }
    g.panel(x,top*.501,-.025,t-.024,top-.04,M.glass,0x4b5856,[.606,.629,.503,.49])
    if(!bales)continue
    const colors=[0xad774a,0xa95f35,0x778479,0xb7a377,0x596368,0x846555]
    const count=Math.floor(r(5,11))
    for(let j=0;j<count;j++){
      const width=r(.596,.863)*t,height=.115*r(.841,1.07)
      g.box(x+r(-.049,.051),.55+j*.116,-.087,width,height,.131,M.cloth,
        colors[Math.floor(r(0,colors.length))],r(.757,.928),5)
    }
  }
  for(let i=0;i<=n;i++){
    const x=(i-n*.5)*t
    g.box(x,h*.5,-.119,.056,h,.148,M.metal,fr,.927,5)
  }
  for(const y of [h,top,.093])g.box(0,y,-.125,w+.089,.067,.157,M.metal,fr,.913,5)
  if(n===2)return
  const q=g.child(t,0,-.156)
  q.box(0,.228,0,w-t*2,.409,.209,M.tile,tint(fr,1.372))
  q.box(0,.429,-.02,w-t*2+.036,.065,.31,M.metal,fr)
}

function rollBlind(f,w,h,c){
  const p=(x,u,v=0)=>[x*w,h-u*.257+v,-.144-u*.583]
  const n=Math.ceil(w/.192)
  for(let j=0;j<n;j++){
    const a=j/n-.5,b=(j+1)/n-.5,y=-.073+.018*cos(j*4.4)
    const k=j%6===1?0xb39562:tint(c,.92+.031*sin(j*.683))
    f.face(p(a,0),p(b,0),p(b,1),p(a,1),M.cloth,k,.9)
    f.face(p(a,1,y),p(b,1,y-.008),p(b,1),p(a,1),M.cloth,k,.827)
  }
  for(const t of [-.475,.475]){
    f.bar(p(t,.047,-.417),p(t,.983,-.01),.022,M.metal,0x735a3e,5)
  }
}

function fascia(f,w,y,h,label,base,fg,kind='shop'){
  f.box(0,y,-.148,w,h,.231,M.metal,tint(base,.718),.92,5)
  f.sign(0,y,-.271,w-.079,h-.061,label,base,fg,kind,.041)
}

function frontage(g,w,h,type,r){
  const x=w*.5,c=type==='cloth'?0x586561:0x766150
  const plinth=type==='door'||type==='gate'||type==='rail'
  g.box(0,.039,-.148,w-.174,.102,.344,M.stone,0x796b5c,.863,5)
  if(plinth){
    const width=type==='gate'?w-.494:type==='door'?1.987:w-.409
    const a=type==='door'?-.315:0
    const u=g.child(a,0,-.02),t=min(h-.32,2.674)
    const b=type==='rail'?1.054:.129,z=(t+b)*.5
    u.panel(0,z,-.009,width,t-b,type==='rail'?M.glass:M.plank,type==='rail'?0x3f4641:0x403732,.633)
    const n=Math.ceil(width/.134)
    for(let j=0;j<=n;j++)u.box((j/n-.5)*width,z,-.073,.024,t-b,.051,M.metal,0x4b5147,.876,6)
    for(const v of [z-.215,b+.035,t-.041])u.box(0,v,-.081,width,.054,.068,M.metal,0x51493d)
    for(const x of [-width*.5,0,width*.5])u.box(x,z,-.075,.076,t-b,.096,M.metal,0x665945)
    if(type==='door'){
      billWall(g.child(1.054,.32,-.011),1.13,1.847,432)
      u.box(0,t+.099,-.276,width+.3,.156,.767,M.concrete,0x8c806a)
      u.sign(-.663,t+.096,-.669,.395,.194,'18',0x225575,0xd8ddd1,'number')
    }else if(type==='rail'){
      u.box(0,b-.051,-.128,width+.138,.103,.271,M.stone,0x95856b)
      u.panel(0,.43,-.021,w-.116,.772,M.tile,0x75745d)
      if(h>3)air(u,x-.898,3.247,-.009)
    }
  }else if(type==='work'||type==='store'||type==='rack'){
    const v=min(2.672,h-.219)
    if(type==='work')shutter(g,0,w-.387,v,0x737467)
    else {
      shutter(g,x*.448,x-.374,v,type==='rack'?0x536465:0x645c4c)
      glazed(g.child(-x*.492,0,0),x-.223,v,c,true,type==='rack',r)
    }
    if(h>3.7){
      g.panel(0,3.057,-.046,w-.426,.47,M.grate,0x675f51,.76,[0,0,w*1.08,.84])
      g.box(0,3.411,-.163,w-.346,.13,.413,M.concrete,0x776d62)
    }
  }else if(type==='print'){
    glazed(g,w-.487,2.764,0x8d8980,true,false,r)
    fascia(g,w-.372,3.17,.742,'打字复印',0x922f26,0xf2e6c6)
    g.box(.652,1.423,-.197,1.294,.396,.055,M.plank,0x78613c)
    g.sign(.652,1.423,-.226,1.278,.372,'彩印名片',0xede1b4,0x943f2c,'ink')
    for(const x of [.057,1.246])g.bar([x,1.602,-.198],[x,2.295,-.112],.005,M.metal,0xa18056,4)
    const shelf=g.child(x-1.018,.461,-.233)
    shelf.box(0,.268,0,1.063,.523,.309,M.metal,0xada288)
    shelf.box(.067,.569,-.023,1.127,.081,.343,M.plain,0x473b2f)
    for(let j=0;j<3;j++)shelf.box(-.037,.091+j*.119,-.162,.829,.083,.034,M.metal,0x706862)
    shelf.box(-.081,.239,-.184,.621,.027,.026,M.plain,0x312d28)
    shelf.box(.323,.493,-.19,.202,.061,.051,M.glass,0x536456)
    shelf.box(.089,.639,-.052,.875,.079,.332,M.metal,0xb6b5a1)
    shelf.box(-.643,.417,.011,.262,.031,.274,M.metal,0x7d7865)
    const paper=shelf.child(-.627,.431,-.009,.12)
    paper.box(0,.018,0,.202,.036,.222,M.plain,0xbab397)
    rollBlind(g,w-.438,2.844,0xb95736)
    g.box(-.673,2.678,-.371,1.161,.053,.093,M.metal,0x90816a)
    g.box(-.673,2.641,-.389,1.102,.032,.049,M.night,0xede8ce)
    g.lamp(-.673,2.594,-.484,.224,.517,2.041)
  }else if(type==='repair'){
    const gap=1.156
    shutter(g,-gap*.5,w-gap-.367,2.684,0x596c63)
    glazed(g.child(x-.733,0,0),1.045,2.684,c,false,false,r)
    fascia(g,w-.397,3.107,.681,'友联电器维修',0x355856,0xdfd3a9)
    const unit=g.child(.364,.478,-.392,.061)
    unit.box(0,0,0,.835,.531,.369,M.metal,0xaaa086)
    unit.panel(-.117,-.014,-.197,.477,.407,M.grate,0x625c50,.84,[0,0,1,2])
    unit.panel(.241,.157,-.191,.127,.064,M.plain,0x325369)
    for(let i=0;i<3;i++){
      const k=-.076*i
      for(let j=0;j<10;j++){
        const p=t=>[.525+.119*sin(t),k+.124*cos(t),-.034+.038*i]
        unit.bar(p(j*.629),p((j+1)*.629),.013,M.metal,0x956547,4)
      }
    }
    g.box(.364,.165,-.403,.991,.092,.48,M.wood,0x5b4a34)
    g.box(.364,.091,-.404,.67,.121,.303,M.block,0x605646)
    g.box(-1.399,1.624,-.055,.449,1.274,.033,M.plank,0x67563d)
    g.sign(-1.399,1.624,-.073,.431,1.26,'回收',0xc9bc91,0x653522,'paper')
  }else if(type==='shoe'){
    glazed(g,w-.573,2.15,c,false,true,r)
    fascia(g,w-.453,2.206,.486,'皮鞋修补',0xb59561,0x64391d)
  }else if(type==='cloth'){
    glazed(g,w-.532,2.653,c,true,true,r)
    fascia(g,w-.276,3.089,.695,'利民棉布店',0x883830,0xe4c98f)
    rollBlind(g,w-.359,2.785,0x5f756e)
  }
}

function bays(f){
  const r=rng(16813)
  let a=-41.817
  for(const [i,[b,z,h,type]] of shops.entries()){
    const frame=f.child((a+b)*.5,road.y-.015,z,PI)
    const w=b-a
    const c=[0x91816b,0x846d53,0x8e8b77,0x7d7460][i%4]
    const m=i===4||i===14?M.brick:i===8||i===5?M.tile:M.peel
    frame.box(0,h*.5-1.438,1.911,w+.012,h+2.776,3.822,m,c,[.51,.61,.86,.94],5)
    frame.box(0,h-.056,1.617,w+.039,.181,4.094,M.concrete,tint(c,1.142),.855,4)
    frame.box(0,h-.137,-.225,w-.026,.087,.569,M.concrete,tint(c,.683),.817,5)
    frame.box(.5*w-.086,h*.49,-.071,.184,h*.977,.181,m,tint(c,1.127),.922,5)
    frontage(frame,w,h,type,r)
    const e=frame.child(-w*.5+.06,0,-.079)
    if(i%3!==0){
      e.bar([0,.126,0],[0,h-.159,0],.052,M.metal,0x61554a,6)
      for(let j=0;j<3;j++){
        const y=.23+(h-.623)*j*.5
        e.bar([0,y,0],[0,y+.068,0],.066,M.metal,0x70513c,7)
      }
      e.box(0,.092,.011,.171,.183,.18,M.stone,0x685a4c)
    }
    if(i>0){
      const prev=shops[i-1]
      frame.box(.5*w-.046,min(h,prev[2])*.45,.316,.176,min(h,prev[2])*.92,.703,M.block,0x746253)
    }
    a=b
  }
}

// Sodium fittings hung from a single curved swan neck, with overlapping
// pressed shells above an oval glass bowl. The cable runs behind the pole.
function streetLight(f,x,z,h){
  const g=f.child(x,road.y-.014,z)
  const p=(y,t=0)=>[0,y,t]
  const green=0x45534c
  g.box(0,.089,0,.376,.182,.36,M.block,0x756c59)
  g.box(0,.176,0,.292,.035,.283,M.metal,0x534236)
  g.bar(p(.171),p(.838),.137,M.metal,green,8,.109)
  g.bar(p(.836),p(1.032),.118,M.metal,0x5f6e64,8,.095,1)
  g.bar(p(1.028),p(h-.689),.094,M.metal,green,8,.058,1)
  const arm=t=>p(h-.689+.688*sin(t*PI*.523),1.246*(1-cos(t*PI*.51)))
  for(let i=0;i<6;i++)g.bar(arm(i/6),arm((i+1)/6),i?.038:.046,M.metal,green,6,.038)
  const a=arm(.783)
  g.bar(p(h-.906),a,.019,M.metal,green,5)
  for(const v of [.837,1.015,h-.906,h-.691]){
    const radius=v<1.03?.119:.07
    g.bar(p(v-.049),p(v+.012),radius,M.metal,0x715e45,8,radius,1)
  }
  g.box(0,.516,.111,.128,.284,.022,M.metal,0x5d6056)
  const bowl=g.child(0,h-.073,1.389)
  const ring=(j,y,k)=>[.157*k*cos(j*.2*PI),y,.339*k*sin(j*.2*PI)]
  for(let i=0;i<10;i++){
    const band=(a,b,low,high,m,c,v)=>bowl.face(ring(i,a,low),ring(i+1,a,low),
      ring(i+1,b,high),ring(i,b,high),m,c,v)
    band(.103,.042,.301,.917,M.metal,0x777f72,1)
    band(.042,.007,.917,1,M.metal,0xa5aa98,1)
    band(.007,-.021,1,.997,M.metal,0x515044,1)
    band(-.021,-.075,.883,.753,M.light,0xffcc87,.63)
    band(-.075,-.106,.753,.004,M.light,0xffda9b,.813)
  }
  bowl.box(0,.096,0,.092,.016,.225,M.metal,0x7d887b)
  bowl.lamp(0,-.19,0,.968,3.631,7.529)
  return g.at(0,h-.939,-.033)
}

function trees(f){
  for(const [i,x] of [-21.52,-12.763,14.863,28.571].entries()){
    const z=[-18.946,-19.085,-19.183,-19.183][i],g=f.child(x,road.y-.014,z)
    const width=1.327,depth=.748
    g.box(0,-.061,0,width,.366,depth,M.block,0x645f51)
    g.floor(0,.132,0,width-.091,depth-.074,M.render,0x4d4032,.773)
    for(const s of [-1,1]){
      g.box(0,.103,s*(depth/2-.029),width,.207,.061,M.concrete,0x736b60)
      g.box(s*(width/2-.027),.101,0,.051,.196,depth-.061,M.concrete,0x726557)
    }
    // Keep the bole flare and its surface roots inside the 63 cm soil box,
    // so no root hangs over the curb above the paving or the gutter. The
    // crowns are pruned narrow, clear of the balconies two metres behind.
    fig(g.child(0,.132,0),[5.228,6.112,5.887,5.087][i],.4,.125)
  }
}

export function opposite(f){
  bays(f)
  let last
  for(const [x,h] of [[-28.152,5.309],[-7.237,5.386],[10.977,5.474],[30.711,5.352]]){
    const node=streetLight(f,x,-19.064,h)
    if(last){
      f.wire(last,node,.284,.014,0x41372d,13)
      const lower=([x,y,z])=>[x,y-.06,z-.018]
      f.wire(lower(last),lower(node),.391,.009,0x2f312e,13)
    }
    last=node
  }
  trees(f)
}
