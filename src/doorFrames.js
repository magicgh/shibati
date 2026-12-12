import { M, PI, tint, sin, rng } from './math.js'

// Metres from the finished floor. The folded doors, sign hooks and moving
// roller all use this local coordinate system. +z goes into the room.
const lintel=2.2625
const oak=0x543621,dark=0x392b21,rust=0x654633
const iron=0x5e5746
const finishes={
  parlor:[0x533922,0x705139,0x5b4028],
  tea:[0x5c3e26,0x765336,0x4f3223],
  home:[0x67462d,0x7e5535,0x4b3527],
  hotpot:[0x55483c,0x675443,0x574334],
  noodles:[0x5c4b36,0x6e5841,0x493b2e],
  supplies:[0x524639,0x65523f,0x534132]
}

function nail(f,x,y,z,size=.006){
  f.bar([x,y,z+.002],[x,y,z-.0024],size,M.metal,0x87715a,6,size*.82,1)
  f.panel(x,y,z-.0027,size*1.2,.0014,M.plain,0x36291d)
}

// End checks in old wood follow the grain and branch off before a joint.
// Keep these in the local plane of their post so they cannot hang in air.
function checks(g,seed,height,half=.086){
  const r=rng(seed)
  for(let j=0;j<7;j++){
    let y=r(.066,height-.18),x=r(-half,half),width=r(.0014,.0052)
    const base=j%4?dark:0x9c7854
    for(let i=0;i<5&&y<height-.073;i++){
      const u=x+r(-.004,.004),t=y+r(.008,.062)
      const a=width*(i===0?.4:1),b=width*r(.44,.91)
      g.face([x,y,0],[x+a,y,0],[u+b,t,0],[u,t,0],M.wood,base,.89)
      x=u;y=t;width=b
    }
  }
}

function post(f,width,t,colour,kind){
  const u=t*(width*.5-.116)
  const g=f.child(u,0,0)
  const base=kind==='home'?.091:kind==='tea'?.136:.172
  g.box(0,(base+3.223)*.5,.014,.244,3.223-base,.296,M.wood,colour,[.62,.73,1,.81])
  g.box(0,(base-.028)*.5,.017,.257,base+.028,.323,M.block,0x776b59,.89,4)
  g.box(0,base+.003,.016,.259,.023,.332,M.metal,0x514536,.92)
  g.barrier(-t*.01,.021,.257,.321)
  // A tongue runs behind the edge of the folded stack. Close the full
  // depth of the joint, even at oblique angles from across the counter.
  if(kind!=='home'){
    g.box(-t*.124,1.14,.086,.042,2.254,.214,M.wood,tint(colour,.73))
    g.box(-t*.112,1.17,-.117,.023,2.147,.066,M.wood,tint(colour,1.18))
  }
  g.w.detail(2,()=>{
    const r=Math.floor((g.x-5*g.z)*397)
    checks(g.child(0,base+.025,-.1347),r,2.19-base)
    for(const y of [base+.094,2.219]){
      const x=-t*.064
      g.bar([x,y,-.131],[x,y,-.14],.014,M.wood,tint(colour,1.21),7,.013,1)
    }
    for(let j=0;j<3;j++){
      const x=.081*(j-1)
      g.panel(x,base*.562,-.145,.021,base*.712,M.block,0x5e5242,.78)
    }
  })
}

function header(f,width,palette){
  const w=width-.468
  const [shade,highlight,base]=palette
  // The outside plaster starts at 3.22. Embedding the top of this board
  // behind it used to leave a strip of competing surfaces across the shop.
  f.box(0,2.811,-.002,w,.818,.115,M.plank,shade,.93,4)
  f.box(0,lintel+.0725,0,w,.145,.254,M.wood,base)
  f.box(0,2.404,-.104,w,.027,.072,M.wood,highlight,.85,1)
  f.box(0,2.411,.114,w,.043,.057,M.wood,shade,.9)
  // Orient the grain down the beam and vary the board lengths overhead.
  const top=lintel+.131
  f.face([-w/2,lintel+.012,-.1276],[w/2,lintel+.012,-.1276],
    [w/2,top,-.1276],[-w/2,top,-.1276],M.wood,tint(base,1.15),
    [.64,.71,.99,.89],[.36,.74,.36,.74+w/1.91,.446,.74+w/1.91,.446,.74])
  f.w.detail(1,()=>{
    const n=Math.ceil(w/.337)
    for(let i=1;i<n;i++){
      const x=(i/n-.5)*w
      f.box(x,2.817,-.064,.022,.805,.019,M.wood,tint(shade,1+.15*sin(i*97)),.91,1)
    }
    for(const t of [-1,1]){
      const g=f.child(t*(.5*w-.118),2.334,-.129)
      g.box(0,0,0,.153,.084,.011,M.metal,rust,.95,1)
      g.box(0,0,-.004,.151,.047,.007,M.metal,0x584334,.9,1)
      for(const u of [-.057,.057])nail(g,u,0,-.008,.011)
    }
  })
}

function timber(f,t,kind,palette){
  const far=palette[1],near=palette[2]
  // Three leaves break at the hinges. A rebate behind each joint prevents
  // a full-height view of the street through the millimetre-wide seam.
  for(let j=-1;j<=1;j++){
    const colour=j?far:palette[0]
    f.box(j*.054,1.117,.121,.049,2.174,.489,M.plank,colour,[.51,.57,.94,.78])
    for(const y of [.297,1.4,1.96]){
      f.box(j*.054,y,-.132,.05,.066,.03,M.wood,near)
    }
  }
  for(const j of [-1,1]){
    f.box(j*.027,1.121,.056,.011,2.179,.334,M.wood,dark,.78,6)
  }
  f.box(-t*.078,1.109,.217,.017,2.177,.208,M.wood,oak,.82)
  f.box(0,2.231,.038,.184,.068,.368,M.wood,near)
  f.box(0,.022,.117,.173,.033,.498,M.wood,dark)
  if(kind==='parlor')f.box(0,.987,-.135,.091,.143,.024,M.wood,near,.96,1)
  f.w.detail(1,()=>{
    for(const h of [.297,1.4,1.96]){
      f.box(0,h,.372,.159,.056,.019,M.wood,near)
      for(const x of [-.054,.054]){
        f.panel(x,h,.382,.016,.011,M.metal,rust)
        if(kind!=='parlor')nail(f,x,h,-.147,.007)
      }
    }
    const side=f.child(-t*.081,0,.119,t*PI/2)
    for(const y of [.343,1.517,2.103])side.box(0,y,0,.47,.051,.023,M.wood,near)
    f.w.detail(2,()=>{
      checks(side.child(-t*.088,.02,-.0062),Math.floor(612*f.z),1.357,.088)
      for(const h of [.343,1.517,2.103]){
        const u=t*(h>1.1?-.184:.183)
        side.box(u,h,-.015,.078,.045,.009,M.metal,rust,.84)
        for(const x of [-.026,.026])nail(side,u+x,h,-.0195)
      }
    })
  })
}

function steel(f,t,kind){
  const silver=kind==='hotpot'?0x7a7163:kind==='noodles'?0x777666:0x77786d
  const darkIron=0x4d493e
  // Preserve the position of the three front ridges. Delivery slips, hook
  // screws and the provision shop's paper notices all sit at z = -.0745.
  f.box(0,1.126,.14,.168,2.19,.345,M.shutter,silver,[.68,.71,.92,.83])
  for(let j=-1;j<=1;j++)f.box(j*.073,1.126,-.041,.019,2.19,.067,M.metal,darkIron)
  f.box(0,2.236,.09,.188,.059,.366,M.metal,darkIron)
  f.box(0,.024,.105,.179,.039,.408,M.metal,iron)
  f.box(0,.794,-.075,.114,.16,.024,M.metal,0x6f614b)
  f.box(0,.798,-.096,.134,.043,.046,M.metal,0x7a6951)
  const edge=f.child(-t*.084,0,0,t*PI/2)
  // Non-restaurant tracks guide only the first courses of a partly raised
  // screen. The restaurant carries its own deeper channels when it closes.
  if(kind!=='hotpot'){
    edge.box(-.023*t,1.062,-.006,.153,2.067,.019,M.metal,darkIron)
    edge.box(-.074*t,1.06,-.014,.021,2.056,.021,M.metal,iron)
    edge.box(.053*t,1.059,-.014,.024,2.055,.024,M.metal,0x82735d)
  }
  f.w.detail(1,()=>{
    f.box(0,1.113,.315,.161,2.154,.012,M.metal,iron)
    for(let i=0;i<6;i++)f.box((i-2.5)*.026,1.114,.323,.014,2.155,.012,M.metal,silver)
    for(const y of [1.229,1.262,1.472]){
      f.panel(-t*.0365,y,-.0752,.069,.028+.013*sin(37*y),M.cloth,0xbbae87)
    }
    for(const y of [.751,.836])for(const s of [-1,1])nail(f,s*.037,y,-.087)
    for(const y of [.165,1.171,2.051]){
      edge.box(-t*.215,y,-.004,.14,.048,.011,M.metal,0x594e43)
      for(const h of [.17,.26])nail(edge,-t*h,y,-.01,.007)
    }
  })
}

function switchLead(f,a,d){
  // A vertical chased pair meets the transverse wire at the porcelain
  // junction. Both ends sit against the plaster. The sag clears the roller.
  const x=a-.011,z=.497
  const p=f.child(x,0,z,PI/2)
  p.bar([0,1.353,0],[0,2.64,0],.008,M.plain,0x282319,4)
  p.box(0,1.356,-.007,.082,.095,.041,M.plain,0xc5b690)
  p.box(0,1.366,-.031,.029,.048,.016,M.plain,0x2d261d)
  const pin=(g,y)=>{
    g.box(0,y,.009,.066,.087,.022,M.wood,0x5c412e,.96,1)
    g.bar([0,y,.003],[0,y,-.031],.022,M.tile,0xa89774,7,.028,1)
  }
  pin(p,2.64)
  pin(f.child(-x,0,z+.042,-PI/2),2.811)
  pin(f.child(x,0,d-.098,PI/2),2.681)
  for(const y of [1.751,2.341])p.box(0,y,.002,.032,.017,.024,M.metal,iron)
  p.wire([0,2.64,-.017],[z-d+.098,2.681,-.017],.236,.008,0x272320,11)
  f.wire([x-.014,2.64,z],[-x+.014,2.811,z+.042],.163,.009,0x29271f,11)
}

export function doorFrame(f,width,a,d,kind){
  const wood=kind==='parlor'||kind==='tea'
  const palette=finishes[kind]
  for(const t of [-1,1]){
    post(f,width,t,palette[0],kind)
    if(kind==='home')continue
    const x=t*(a-.245)
    f.barrier(x,.142,.264,.57)
    const g=f.child(x,0,0)
    if(wood)timber(g,t,kind,palette)
    else steel(g,t,kind)
  }
  header(f,width,palette)
  f.box(0,.014,-.075,width-.347,.038,.16,M.stone,0x98866f)
  if(!wood&&kind!=='home'){
    // The roller case is carried by an angle iron bolted to the lintel.
    const w=2*a-.224
    f.box(0,2.472,.119,w,.191,.057,M.metal,iron)
    f.box(0,2.479,.273,w,.299,.287,M.shutter,0x817a67)
    f.box(0,2.332,.256,w+.013,.023,.306,M.metal,0x5e5245)
    for(const t of [-1,1]){
      f.box(t*(w*.5-.027),2.475,.271,.042,.334,.313,M.metal,0x65594c)
    }
  }
  switchLead(f,a,d)
}
