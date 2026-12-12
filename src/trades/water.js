import { M, PI, TAU, cos, sin, floor, min, rng, tint } from '../math.js'
import { waterDetails, topTicket } from './waterInk.js'

// 厚慈街口老虎灶. Boiler arrangement and flask finishes follow Zheng Zhongtian's
// recollections (重庆晨报, 2024-06-17). The dwelling above is a reconstruction.
const iron = 0x584236, scale = 0xb8ab88, soot = 0x322b24
const brass = 0xb7864d, timber = 0x614130, dark = 0x292521
const brick = 0x925f47, stone = 0x726b5e

// Brush strokes on the limewashed pier and wicket. Distances in a 100-unit
// square, last coordinate controls the pressure at turns and the dry ends.
const strokes = {
  开: [
    [[12,18,5],[20,15,10],[75,9,9],[87,12,4]],
    [[2,45,4],[12,44,10],[85,38,10],[96,41,6]],
    [[34,16,8],[33,53,12],[28,72,9],[17,87,6],[6,94,1]],
    [[64,12,11],[66,52,12],[65,91,8],[67,97,2]]
  ],
  水: [
    [[4,39,4],[30,35,11],[35,36,9],[25,56,10],[13,71,7],[2,79,1]],
    [[45,3,6],[51,9,12],[53,76,12],[51,88,11],[47,93,8],[33,83,2]],
    [[79,20,11],[82,23,9],[69,36,9],[56,46,3]],
    [[52,28,5],[62,47,8],[81,68,13],[98,75,3]]
  ],
  票: [
    [[6,10,6],[91,7,7]], [[33,10,6],[34,36,6]], [[61,10,6],[62,35,6]],
    [[16,19,6],[17,38,6],[82,36,6],[83,19,7],[15,21,5]],
    [[19,50,6],[78,47,7]], [[6,64,7],[91,60,6]],
    [[51,62,7],[52,88,8],[48,94,4],[36,89,1]],
    [[32,71,8],[20,84,5],[9,90,2]], [[66,70,4],[82,80,8],[89,86,3]]
  ]
}

function brush(f, word, size, col) {
  const k = size / 100
  for (const stroke of strokes[word]) {
    for (let j=1;j<stroke.length;j++) {
      const [x,y,p] = stroke[j-1], [a,b,q] = stroke[j]
      const n = Math.hypot(a-x,b-y)
      const dx = (a-x)/n, dy = (b-y)/n
      const point = (u,v,d,r) => [(u-50+d*dx-r*dy)*k,(50-v-d*dy-r*dx)*k,0]
      f.face(point(x,y,-p*.2,p*.5),point(a,b,q*.2,q*.5),point(a,b,q*.2,-q*.45),
        point(x,y,-p*.2,-p*.55),M.concrete,col,[.83,.97,.94,.76])
    }
  }
}

// Metal bands with even segment counts. End disks are strips of quads
// to keep the flasks and boiler round within the close-up face budget.
function spun(f,y,h,r,q,col,mat=M.metal,cap=false,n=10) {
  f.bar([0,y,0],[0,y+h,0],r,mat,col,n,q)
  if(cap) {
    const p=i=>[sin(i*TAU/n)*q,y+h,-cos(i*TAU/n)*q]
    for(let i=0;i<n/2-1;i++) f.face(p(i),p(i+1),p(n-i-2),p(n-i-1),mat,col)
  }
}

function bottle(g, woven) {
  const body = woven ? 0xc39454 : 0xb33921
  const rim = woven ? 0x74512f : 0xc8bea2
  const ring = (y,h,r,q,c,m,cap) => spun(g,y,h,r,q,c,m,cap)
  ring(0,.021,.076,.077,rim)
  ring(.021,.263,.073,.073,body,woven?M.wood:M.metal)
  ring(.284,.014,.076,.076,rim)
  ring(.298,.043,.073,.04,body,woven?M.wood:M.metal)
  ring(.341,.023,.04,.038,rim,M.metal,1)
  if (!woven) ring(.364,.025,.027,.031,0xcba36a,M.wood,1)
  else ring(.364,.002,.027,.027,0x201c18,M.plain,1)
  g.w.detail(2,()=>{
    for(const side of [-1,1]) {
      const x=side*.076
      g.bar([x,.282,0],[x,.342,-.043],.004,M.metal,iron,4)
      g.bar([x,.342,-.043],[side*.036,.361,-.074],.004,M.metal,iron,4)
    }
    g.bar([-.04,.361,-.074],[.04,.361,-.074],.008,M.wood,0x6d4431,5)
    if (woven) {
      const pt=(angle,h)=>[sin(angle)*.0744,h,-cos(angle)*.0744]
      for (let i=-5;i<5;i++) {
        const a=PI*i/10
        g.face(pt(a,.022),pt(a+PI/10,.022),pt(a+PI/10,.285),pt(a,.285),M.mesh,
          0xaf8149,[.74,.82,.99,.91],[0,0,.114,.68])
      }
      for (let i=-2;i<=2;i++) {
        const a=i*.615+.1
        g.face(pt(a,.019),pt(a+.062,.019),pt(a+.062,.291),pt(a,.291),M.wood,0xc79855)
      }
    } else {
      // Painted peony petals follow the curve of the enamelled sheet.
      const p=(x,y,r)=>[sin(x/.073)*r,y,-cos(x/.073)*r]
      for(const d of [-1,1])
        g.face(p(0,.107,.075),p(d*.028,.113,.0755),p(d*.046,.143,.076),
          p(.014*d,.135,.076),M.plain,0x9ea065)
      for(let i=0;i<9;i++) {
        const pt=(a,d,r)=>p(sin(a)*d,.178+cos(a)*d,r)
        const a=i*TAU/9
        g.face(pt(a,.007,.077),pt(a-.43,.034,.079),pt(a,.046,.079),
          pt(a+.38,.035,.079),M.plain,i%2 ? 0xf2bea2 : 0xdea17c)
      }
      for(let i=0;i<6;i++){
        const a=(i+.21)*TAU/6
        const petal=(t,h)=>p(sin(t)*h,.178+cos(t)*h,.081)
        g.face(petal(a,.002),petal(a-.63,.021),petal(a,.026),
          petal(a+.54,.021),M.plain,i%2?0xfcdbb6:0xffbd94)
      }
      g.panel(0,.18,-.082,.014,.011,M.plain,0xe7a346)
    }
  })
}

function tap(g, right) {
  const bar=(a,b,r,c=brass,n=6,q=r,cap=false)=>g.bar(a,b,r,M.metal,c,n,q,cap)
  bar([0,0,.136],[0,0,-.01],.066,iron,8,.059,1)
  bar([0,0,0],[0,0,-.203],.025,brass,7,.025,1)
  bar([0,0,-.016],[0,0,-.051],.039,0x817049,6,.038,1)
  bar([0,0,-.117],[0,.061,-.117],.042,brass,7,.03,1)
  bar([0,.055,-.117],[0,.105,-.117],.012,0xc1ac78)
  const end = right ? .06 : -.055
  bar([-end,.105,-.13],[end,.105,-.104],.013,right?0xa54228:0x78422b,6,.012,1)
  bar([0,.012,-.188],[0,-.043,-.236],.026)
  bar([0,-.026,-.232],[0,-.093,-.232],.025,0xb09964,7,.021,1)
  g.floor(0,-.094,-.232,.027,.028,M.plain,dark)
}

function feedValve(g) {
  // Cast red hand wheel with oxidised spokes on the cold water supply.
  g.bar([0,0,.037],[0,0,-.082],.034,M.metal,0x8a7048,6,.029)
  g.bar([0,0,-.073],[0,0,-.119],.018,M.metal,brass,6,.019,1)
  const pt = (a,s,z)=>[sin(a)*s,cos(a)*s,z]
  for(let i=0;i<10;i++) {
    const a=i*TAU/10,b=(i+1)*TAU/10
    g.face(pt(a,.072,-.116),pt(b,.072,-.116),pt(b,.088,-.119),pt(a,.088,-.119),
      M.metal,i===4 ? 0x823d28 : 0xa63821)
    g.face(pt(a,.088,-.119),pt(b,.088,-.119),pt(b,.088,-.103),pt(a,.088,-.103),
      M.metal,0x772d1d)
  }
  for(let i=0;i<3;i++){
    const a=i*TAU/3
    g.face(pt(a-.38,.014,-.114),pt(a+.38,.014,-.114),
      pt(a+.092,.081,-.114),pt(a-.092,.081,-.114),M.metal,0x9e3821)
  }
}

function boiler(f,r) {
  const g=f.child(-.48,0,.72)
  const blue = r()>.43?0x697672:0x73695a
  const sides=20
  const ring=(y,h,r1,r2,col,cap)=>spun(g,y,h,r1,r2,col,M.metal,cap,sides)
  g.box(0,.763,0,1.44,.354,1.38,M.brick,0x633f31,.77,5)
  ring(.897,.124,.684,.662,0x4a4035)
  ring(1.021,.919,.658,.658,blue)
  ring(1.94,.144,.658,.518,tint(blue,.86))
  ring(2.084,.029,.547,.547,iron,true)
  g.w.detail(1,()=>{
    for(const y of [1.033,1.61,1.908]) ring(y,.032,.671,.657,0x5a5044)
    // Salt drips follow the drum's facets below the rolled seams.
    const p=(k,y,d)=>{
      const j=floor(k),a=j*TAU/sides,b=a+TAU/sides,t=k-j
      return [d*(sin(a)*(1-t)+sin(b)*t),y,-d*(cos(a)*(1-t)+cos(b)*t)]
    }
    for(let i=-3;i<=3;i++) {
      for (const y of [1.624,1.924]){
        const k=i+r(.05,.78), w=r(.022,.143), l=r(.06,.294)
        const col=r()<.57 ? tint(blue,.81) : tint(scale,.83)
        g.face(p(k,y-l,.661),p(k+w*.67,y-l*.9,.661),
          p(k+w,y,.661),p(k,y,.661),M.metal,col,[.82,.78,.71,.8])
        g.face(p(k+w*.25,y-l*.94,.662),p(k+w*.65,y-l*1.11,.662),
          p(k+w*.42,y,.662),p(k+w*.27,y,.662),M.concrete,col,[.77,.85,.9,.78])
      }
      const a=i*TAU/sides
      g.bar([sin(a)*.664,1.927,-cos(a)*.664],[sin(a)*.687,1.927,-cos(a)*.687],
        .017,M.metal,0x9a815f,4,.002)
    }
    for(const s of [-1,1]){
      const k=s*1.392
      g.face(p(k-.184,1.099,.662),p(k+.152,1.073,.662),
        p(k+.238,1.214,.662),p(k-.163,1.198,.662),M.metal,0x82715c,[.74,.81,.64,.71])
      for(let j=0;j<4;j++){
        const q=k-.121+j*.084,l=.07+.014*sin(j)
        g.face(p(q,1.145-l,.663),p(q+.017,1.153-l,.663),
          p(q+.043,1.156,.663),p(q-.017,1.143,.663),M.concrete,j%2?0xa58e69:0x66513d,.8)
      }
    }
  })
  f.w.detail(1,()=>{
    for(const s of [-1,1])tap(f.child(-.48+.275*s,1.194,.03),s===1)
  })
  const dial=f.child(-.475,1.777,.056)
  dial.w.detail(1,()=>{
    const n=20
    dial.bar([0,0,.084],[0,0,-.064],.111,M.metal,iron,n,.114)
    const p=(i,s=.092,z=-.061)=>[cos(i*TAU/n)*s,sin(i*TAU/n)*s,z]
    for(let i=0;i<n;i++){
      dial.face(p(i,.114,-.064),p(i+1,.114,-.064),p(i+1),p(i),M.metal,0x78634b)
    }
    for(let i=0;i<n/2-1;i++){
      dial.face(p(i),p(i+1),p(n-i-2),p(n-i-1),M.plain,0xd4cab0)
    }
  })
  dial.w.detail(2,()=>{
    const p=(a,s,z=-.07)=>[sin(a)*s,cos(a)*s,z]
    for(let i=-5;i<=5;i++){
      const a=i*.447
      dial.face(p(a,i%2?.061:.069),p(a+.066,i%2?.061:.069),p(a+.056,.083),p(a,.083),M.plain,i>3?0xac3925:dark)
    }
    dial.face([-.015,-.019,-.072],[.0,-.022,-.072],[.038,.057,-.072],[.035,.059,-.072],M.plain,dark)
    dial.bar([0,0,-.061],[0,0,-.079],.009,M.metal,iron,5,.004,1)
  })
  // Goose-neck inlet and the float tube, with rusty compression fittings.
  for(const [a,b] of [
    [[.416,.60,.249],[.416,2.314,.249]],[[.416,2.30,.249],[-.33,2.30,.249]],
    [[-.33,2.30,.249],[-.33,2.091,.249]]
  ]) f.bar(a,b,.031,M.metal,0x917c5d,6)
  f.w.detail(1,()=>{
    feedValve(f.child(.416,1.574,.249))
    for(const x of [-.33,.416])f.bar([x,2.26,.249],[x,2.34,.249],.049,M.metal,iron,6,.049,1)
    f.bar([-.055,1.278,.128],[-.055,1.85,.128],.019,M.glass,0x9caf9e,6)
    for(const y of [1.298,1.828])f.bar([-.055,y,.286],[-.055,y,.1],.033,M.metal,brass,6,.034,1)
  })
}

function towel(f) {
  // Damp, striped cotton hanging across the rolled ceramic lip.
  const corner=(u,step)=>{
    const wave=sin(u*14.8+.31)
    const drift=.034*u-.017
    const x=.302+u*.257
    const z=-.459+wave*.005
    const tail=.398+drift+.009*wave
    switch(step) {
      case 0: return [x+.024,.614,-.232+drift]
      case 1: return [x,.626,-.415]
      case 2: return [x,.624,z]
      case 3: return [x-.006,tail+.036,z-.004]
      case 4: return [x-.007,tail+.022,z-.005]
      default: return [x-.008,tail,z-.005]
    }
  }
  // The laundry shader uses (1 - UV.y) for wind. Keep all stitches on
  // the slab immobile and share the exact hem weights across stripe edges.
  const weight=[1,1,1,.989,.985,.981]
  for(let i=0;i<6;i++) {
    const u=i/6,v=(i+1)/6
    for(let j=0;j<5;j++) {
      const top=j<2
      f.face(corner(u,j+1),corner(v,j+1),corner(v,j),corner(u,j),top?M.cloth:M.laundry,
        j===3 ? 0x625b60 : 0x9f9b80,[.82,.88,.91,.95],
        top?[u,j*.18,1/6,.18]:[u,weight[j+1],1/6,weight[j]-weight[j+1]])
    }
  }
}

function counter(f,r) {
  // Service recess, open only above the raised filling slab.
  const l=-1.66,h=.68
  f.panel(-.49,1.498,1.52,2.34,1.906,M.tile,0x837f66,[.46,.6,.35,.4])
  for(const x of [l,h])
    f.face([x,.575,0],[x,.575,1.52],[x,2.445,1.52],[x,2.445,0],
      M.brick,0x966646,[.71,.33,.36,.55])
  f.floor(-.49,2.445,.76,2.34,1.52,M.wood,0x4c3a2e,.52)
  f.box(-.49,.247,-.154,2.34,.534,.308,M.brick,0x6f4a38,[.42,.48,.9,.76],5)
  f.box(-.49,.551,.54,2.46,.118,1.96,M.tile,0xb2ad94,.9,0)
  f.box(-.49,.589,-.432,2.46,.066,.034,M.concrete,0x8d8272,.96,1)
  f.barrier(-.49,-.238,2.46,.476)
  f.w.detail(1,()=>{
    for(let i=0;i<14;i++) {
      const x=r(-1.58,.57), k=r(.047,.162),y=r(.068,.395)
      f.face([x,y,-.313],[x+.023,y+.027,-.313],[x+k,.492,-.314],[x,.492,-.314],
        M.concrete,0x474036,[.62,.58,.75,.88])
    }
    // Narrow drain, wet in spots where the chrome has worn off.
    f.floor(-.446,.612,-.35,1.56,.068,M.plain,0x34342d,.74)
    for(let j=0;j<24;j++)
      f.floor(-1.205+j*.066,.614,-.35,.036,.076,M.metal,tint(0x8c8677,r(.72,1.23)))
    for(const [x,z] of [[-.755,-.202],[-1.119,-.136],[-.196,-.193]]){
      const pt = (i,d)=>[x+sin(i*TAU/10)*d,.611,z-cos(i*TAU/10)*d]
      for(let i=0;i<10;i++){
        const inner=x>-.4?.072:.04, outer=.084+.007*sin(i*3)
        if(x>-.4 && (i===3||i===7)) continue
        f.face(pt(i,inner),pt(i+1,inner),pt(i+1,outer),pt(i,outer),M.concrete,0x797467,[.72,.79,1,.96])
      }
    }
  })
  boiler(f,r)
  f.w.detail(2,()=>{
    towel(f)
    // A loose cork and the chipped glaze next to the drain.
    spun(f.child(-.911,.61,-.097),0,.038,.026,.03,0xbd9055,M.wood,true,8)
    const wear=rng(floor(r(0,1e8)))
    for (let i=0;i<6;i++) {
      const x=wear(-.296,-.098),z=wear(-.253,-.078),s=wear(.003,.016)
      f.face([x-s,.612,z],[x-s*.72,.612,z-s*.8],[x+s*.81,.612,z-s*.4],
        [x+s*.63,.612,z+s*.76],M.glass,0x7d8172,.76)
    }
    for (let i=0;i<13;i++){
      const x=wear(-1.61,.265),y=wear(.564,.605),s=wear(.013,.044)
      f.face([x,y,-.451],[x+s,y-.006,-.451],[x+s*.86,y+.016,-.451],
        [x+.006,y+.018,-.451],M.concrete,tint(0x666154,wear(.7,1.27)))
    }
  })
  f.w.detail(1,()=>{
    bottle(f.child(-.755,.61,-.202,-.12),true)
    bottle(f.child(-1.119,.61,-.136,.18),false)
  })
  // Ash hatch, breathing slots, and the projecting forged latch.
  const hatch=f.child(-.51,.27,-.325)
  hatch.box(0,0,0,.56,.372,.039,M.metal,0x44372d,.77,5)
  f.w.detail(1,()=>{
    hatch.box(0,.031,-.03,.483,.228,.032,M.metal,soot,.96,1)
    hatch.box(0,-.129,-.028,.47,.059,.021,M.metal,0x635040,.82,1)
    for(let i=-4;i<=4;i++) hatch.panel(i*.041,.023,-.049,.017,.085,M.plain,0x201c16)
    hatch.box(.15,.067,-.055,.042,.042,.042,M.metal,0x776249,.92,1)
    hatch.bar([.147,.067,-.067],[.303,.074,-.084],.015,M.metal,0xac8358,5,.016,1)
    for(const y of [-.053,.113])hatch.box(-.219,y,-.049,.133,.035,.035,M.metal,iron,.9,1)
  })
}

function wicket(f,r) {
  // Family ticket window inset into a painted, latched timber door.
  f.box(0,1.18,-.044,1.11,2.36,.095,M.wood,timber,[.55,.54,.87,.82],5)
  f.panel(0,1.155,-.094,.973,2.18,M.plank,0x475542,[.42,.57,1,.92])
  for(const y of [.18,.844,1.861,2.178])f.box(0,y,-.11,1.062,.089,.052,M.wood,timber,.9,9)
  f.panel(0,1.384,-.098,.914,.893,M.plain,0x211c16)
  const frame=0x624b36
  for (let i=-1;i<=1;i++){
    const x=.301*i
    f.panel(x,1.536,-.101,.274,.549,M.glass,tint(0x504b3b,r(.78,1.15)))
    for (const y of [1.255,1.631]) f.panel(x,y,-.106,.279,.038,M.wood,frame)
  }
  for (const x of [-.454,-.151,.151,.454]) f.box(x,1.39,-.116,.037,.896,.043,M.wood,frame,.94,7)
  f.w.detail(1,()=>{
    for (let i=-5;i<=5;i++) {
      if (i===0||i===2||i===-2) continue
      f.panel(i*.084,1.389,-.121,.012,.871,M.metal,iron)
    }
    for (const y of [.202,1.86]) f.panel(.435,y,-.138,.118,.041,M.metal,iron)
    f.box(-.418,.842,-.151,.228,.046,.034,M.metal,iron,.84,1)
    f.box(-.45,.786,-.161,.062,.081,.035,M.metal,0xad8756,1,1)
    f.box(.197,.988,-.197,.163,.029,.137,M.wood,tint(timber,.84),1,5)
    for(let i=0;i<3;i++){
      const g=f.child(.186+i*.011,1.0025+i*.013,-.213+r(-.014,.014),r(-.25,.25))
      g.box(0,.0065,0,.076,.013,.04,M.cloth,0xc2a887,.99,4)
      g.floor(0,.0135,0,.063,.025,M.plain,i===2?0x824438:0x485e61)
      if(i===2)f.w.detail(2,()=>topTicket(g))
    }
  })
  f.box(0,.936,-.172,1.133,.078,.349,M.wood,0x72523b,.96,1)
  f.barrier(0,-.174,1.14,.348)
  f.w.detail(1,()=>{
    const tag=f.child(-.29,1.434,-.129)
    tag.face([-.095,-.183,0],[.103,-.166,0],[.092,.188,0],[-.107,.168,0],M.cloth,0xc7af87)
    tag.panel(-.003,.153,-.003,.039,.017,M.metal,iron)
    brush(tag.child(-.009,.081,-.004),'水',.143,0x362d21)
    brush(tag.child(.001,-.074,-.004),'票',.144,0x392b21)
  })
}

function front(f,h,r) {
  const pier=(x1,x2,y1,y2,m,c,shade) => f.panel((x1+x2)/2,(y1+y2)/2,0,x2-x1,y2-y1,m,c,shade)
  pier(-h,-1.66,0,2.445,M.peel,0xa99c80,[.41,.57,.9,.72])
  pier(.68,h,0,2.445,M.peel,0xa49678,[.51,.45,.76,.81])
  pier(-1.66,.68,0,.581,M.brick,brick,.56)
  pier(-h,h,2.445,3.04,M.brick,0x755544,[.54,.71,.88,.8])
  f.box(0,3.038,-.057,h*2,.145,.118,M.concrete,stone,.8,1)
  f.box(-.49,2.491,-.052,2.56,.136,.169,M.wood,0x5a3d2e,.82,1)
  f.w.detail(1,()=>{
    for(const [x1,x2] of [[-h,-1.66],[.68,h]]) {
      const w=x2-x1
      f.panel((x1+x2)*.5,.258,-.008,w,.516,M.brick,0x735343,.71)
      for(let i=0;i<8;i++) {
        const x=x1+r(.106,w-.174),y=r(.049,.33)
        f.panel(x,.509+y/2,-.012,r(.046,.202),y,M.peel,0x8b7f67,.85)
      }
    }
  })
  // Faded vermilion painted directly over lime, no illuminated fascia.
  const x=-2.008
  const tag=f.child(x,1.563,-.015)
  tag.face([-.282,-.66,0],[.263,-.669,0],[.292,.684,0],[-.281,.647,0],M.concrete,0xd7c8a4,[.85,.92,.96,.91])
  brush(tag.child(-.006,.306,-.005),'开',.451,0xa63320)
  brush(tag.child(.007,-.234,-.005),'水',.454,0xa4331d)
  f.w.detail(2,()=>{
    for(let i=0;i<24;i++) {
      const x=r(-.223,.213),y=r(-.493,.499),dx=r(.007,.032),dy=r(.006,.031)
      tag.face([x,y,-.009],[x+dx,y+dy*.12,-.009],[x+dx*.8,y+dy,-.009],
        [x+.002,y+dy*.8,-.009],M.concrete,0xcbba97,.86)
    }
    // Broken edges of the second coat run into the older, darker render.
    for(const side of [-1,1]){
      for(let i=0;i<13;i++) {
        const a=-.669+i*.102,b=a+r(.057,.136)
        const e=side*(side<0 ? .274 : .273+.022*a),d=side*r(.242,.275)
        tag.face([e,a,-.002],[d,a+.023,-.002],[d+side*.012,b-.004,-.002],
          [e+side*.021,b,-.002],M.concrete,tint(0x998869,r(.84,1.17)),[.88,.92,.81,.72])
      }
    }
  })
  counter(f,r)
  // One shallow green enamel shade on an old wall arm.
  const bulb=f.child(.158,2.578,-.367)
  bulb.bar([0,.067,.379],[0,.067,0],.021,M.metal,iron,5)
  bulb.bar([0,.078,0],[0,-.071,0],.026,M.metal,0x554434,6)
  bulb.bar([0,-.053,0],[0,-.13,0],.035,M.metal,0x416754,10,.158)
  bulb.bar([0,-.084,0],[0,-.153,0],.029,M.light,0xffdda1,7,.051)
  bulb.bar([0,-.153,0],[0,-.186,0],.051,M.light,0xf0b469,7,.012,1)
  bulb.lamp(0,-.215,-.022,.97,.74,2.34)
  wicket(f.child(1.485,0,0),r)
  if(h>2.92) {
    const span=h-2.37
    f.box(2.176+span/2,1.349,-.03,span,.691,.082,M.wood,timber,.9,1)
    for(let i=0;i<8;i++)
      f.panel(2.176+span/2,1.08+i*.078,-.083,span-.12,.046,M.plain,0x31281b)
  }
  f.barrier(0,-.047,2*h,.094)
}

function glazing(f,w,r,front,lit) {
  const c=r()>.48 ? 0x50412e:0x435044
  f.box(0,.678,-.032,w,1.356,.071,M.wood,0x352e28,.8,1)
  const leaves=front?3:2
  const step=(w-.094)/leaves
  for (let i=0;i<leaves;i++) {
    const x=step*(i-(leaves-1)*.5)
    const m=lit?M.night:M.glass, col=lit?0xe1b073:0x474c43
    f.panel(x,.666,-.069,step-.043,1.268,m,tint(col,r(.64,1.17)),[.84,.87,.68,.6])
    if(front && i===1){
      f.face([x-step*.448,.042,-.076],[x-.01,.042,-.076],[x+.057,1.27,-.076],
        [x-step*.448,1.27,-.076],lit?M.night:M.cloth,lit?0xa7784b:0x847563,[.9,.81,.97,.76])
    }
    if(i) f.panel(x-step*.5,.68,-.078,.039,1.357,M.wood,c)
  }
  for(const y of [.052,1.026,1.306])
    f.box(0,y,-.089,w,.058,.046,M.wood,c,.87,9)
  f.box(0,-.035,-.078,w+.176,.084,.169,M.concrete,0x867d6c,.96,1)
  f.panel(0,1.418,-.029,w+.147,.122,M.concrete,stone)
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const x=s*w*.467
      f.panel(x,.675,-.084,.038,1.298,M.wood,c)
      const k=r(.312,.655)
      f.panel(x,-.081-k/2,-.007,.074,k,M.concrete,0x675b49,[.95,.91,.34,.43])
    }
    if(front){
      for(let i=0;i<9;i++)f.panel((i-4)*w*.119,.497,-.143,.016,.988,M.metal,iron)
      for(const y of [.067,.617,.975]) {
        f.panel(0,y,-.147,w+.06,.023,M.metal,iron)
        for(const s of [-1,1])
          f.face([s*w*.518,y,0],[s*w*.518,y,-.149],[s*w*.518,y+.024,-.149],[s*w*.518,y+.024,0],M.metal,iron)
      }
    }
  })
}

function storey(f,h,d,eave,r) {
  const col = r()>.36 ? 0x9a9881:0x7f8d7d
  // The old chimney pier is too narrow for another window. Small diagonal
  // air bricks are left unglazed at its head.
  const span=h-1.615
  for(let i=0;i<(span>.94?3:1);i++) {
    const x=-h+span/2+(span>.94 ? (i-1)*.226 : 0)
    for(let j=0;j<2;j++) {
      const y=4.821+j*.229
      f.face([x-.101,y,-.007],[x,y-.101,-.007],[x+.101,y,-.007],[x,y+.101,-.007],M.plain,soot,.51)
      f.face([x-.101,y,-.009],[x,y-.101,-.009],[x,y-.082,-.009],[x-.087,y,-.009],M.brick,0x867155)
    }
  }
  f.panel(0,(eave+3.04)/2,0,2*h,eave-3.04,M.peel,col,[.74,.78,.53,.51])
  const gap=(h+.91)/2,w=min(gap*.801,1.534)
  for(let i=0;i<2;i++)
    glazing(f.child(-1.016+gap*(i+.5),3.839,0),w,r,true,i===0)
  for(const side of [-1,0,1]){
    const g = side ? f.child(side*h,0,d/2,-side*PI/2) : f.child(0,0,d,PI)
    const span = side ? d : h*2
    g.panel(0,1.52,0,span,3.04,M.brick,brick,[.46,.5,.91,.8])
    g.panel(0,(eave+3.04)*.5,0,span,eave-3.04,M.peel,col,[.84,.86,.6,.49])
    g.panel(0,3.031,-.007,span,.154,M.concrete,stone,.77)
    for(const u of side ? [.122] : [-.23,.23])
      glazing(g.child(u*span,3.819,0),1.083,r,false,side===-1)
    for(let i=0;i<6;i++)
      g.panel(-span*.222+i*.139,2.438,-.009,.091,.202,M.plain,0x382921,.6)
    const x=span*.373
    g.bar([x,.08,-.049],[x,eave,-.049],.043,M.metal,0x786c5c,6)
    g.w.detail(1,()=>{
      for(let i=0;i<3;i++){
        const y=.341+i*2.48
        g.bar([x,y,-.049],[x,y+.063,-.049],.053,M.metal,iron,6)
        const l=r(.17,.59)
        g.panel(x,y-l/2,-.015,.156,l,M.concrete,0x756953,[.61,.72,.47,.55])
      }
      for(let j=0;j<10;j++){
        const x=span*(-.388+.078*j)
        const l=r(.23,1.067)
        g.panel(x,l/2,-.011,span*.078,l,M.peel,0x756545,[.41,.43,.62,.71])
      }
    })
  }
  // Service wires loop around the stack along the slab edge.
  f.w.detail(1,()=>{
    const length=h-.185
    for(const x of [-length,length]){
      f.bar([x,3.236,0],[x,3.236,-.175],.026,M.metal,iron,4)
      f.bar([x,3.198,-.15],[x,3.367,-.15],.044,M.tile,0xa29378,5,.038,1)
    }
    f.wire([-length,3.317,-.15],[length,3.32,-.15],.268,.013,soot,8)
  })
}

function roof(f,h,d,y,r) {
  const ridge=y+.184*d
  for(const x of [-h,h]){
    for(const z of [0,d])
      f.face([x,y,z],[x,y,d/2],[x,ridge,d/2],[x,ridge,d/2],M.brick,0x875b45,[.75,.68,.47,.47])
  }
  for(const end of [0,d]){
    const z=end ? d+.11:-.422
    const edge=y-Math.abs(z-end)*.368
    const n=Math.ceil(h*1.56)
    const w=2*(h+.081)/n
    for(let j=0;j<n;j++) {
      const x=(j-n/2)*w
      f.face([x,edge,z],[x+w,edge,z],[x+w,ridge,d/2],[x,ridge,d/2],
        M.roof,tint(0x544f43,r(.84,1.12)),.93,[x/1.55,0,w/1.55,d*.361])
      f.w.detail(1,()=>{
        const rise=(u,t)=>[u,edge+(ridge-edge)*t+.014,z+(d/2-z)*t]
        // Roof repairs interrupt the otherwise regular courses of clay pans.
        const a=x+w*r(.045,.38),b=a+w*r(.207,.54),s=r(.136,.74),t=s+r(.046,.134)
        f.face(rise(a,s),rise(b,s),rise(b,t),rise(a,t),M.roof,tint(0x6e5d49,r(.73,1.24)),
          .9,[a/1.55,d*.361*s,(b-a)/1.55,d*.361*(t-s)])
      })
    }
    f.box(0,edge-.059,z,h*2+.163,.144,.085,M.wood,0x503829,.92,2)
    f.w.detail(1,()=>{
      for(let x=-h+.224;x<h;x+=.427) {
        const a=end?d-.021:.021
        f.face([x,edge-.122,z],[x,y-.137,a],[x,y-.032,a],[x,edge-.039,z],M.wood,timber)
        f.face([x,edge-.122,z],[x+.072,edge-.122,z],[x+.072,y-.137,a],[x,y-.137,a],M.wood,timber,.68)
      }
    })
  }
  f.bar([-h-.076,ridge,d/2],[h+.076,ridge,d/2],.092,M.roof,0x574e41,7,.092,true)
}

function chimney(f,eave,ridge) {
  const x=-1.341,z=-.236
  const pipe=f.child(x,0,z)
  const top=ridge+.647
  pipe.box(0,2.698,.217,.364,.417,.056,M.metal,0x574237,.8,1)
  pipe.bar([.581,2.031,.772],[0,2.483,.535],.132,M.metal,iron,9)
  pipe.bar([0,2.478,.539],[0,2.875,0],.135,M.metal,iron,9)
  pipe.bar([0,2.783,0],[0,top,0],.146,M.metal,0x51453b,10,.127,1)
  pipe.w.detail(1,()=>{
    for(const y of [2.886,3.384,4.718,5.55,top-.364]){
      pipe.bar([0,y,0],[0,y+.063,0],.152,M.metal,0x83614b,9)
      if(y<5.57)pipe.box(0,y+.027,.176,.115,.064,.209,M.metal,iron,.86,4)
    }
  })
  pipe.bar([0,top-.01,0],[0,top+.127,0],.105,M.plain,0x211f1d,8)
  f.w.detail(1,()=>{
    for(const x of [-.129,.129]){
      pipe.bar([x,top-.024,0],[x,top+.153,0],.012,M.metal,iron,4)
      // Keep each stay in the rafters when the roof pitch or lot depth varies.
      const roofY=eave+.368*(.958+z)
      pipe.bar([x*.68,top-.433,.085],[x*5.6,roofY-.032,.958],.007,M.metal,iron,3)
      pipe.box(x*5.6,roofY,.958,.086,.092,.116,M.metal,0x776042,.8,4)
    }
  })
  pipe.bar([0,top+.102,0],[0,top+.208,0],.229,M.metal,0x58483b,10,.024,1)
}

export default function water(f,width,depth,seed=0){
  const r = rng(Math.imul(seed^0xa3855e2,0x7feb352d))
  const h=width/2-.18,d=depth-.18,eave=r(5.778,6.013)
  f.box(0,-1.25,d/2,h*2,2.5,d,M.block,stone,[.43,.44,.79,.73])
  front(f,h,r)
  storey(f,h,d,eave,r)
  roof(f,h,d,eave,r)
  chimney(f,eave,eave+d*.184)
  f.w.detail(2,()=>waterDetails(f))
}
