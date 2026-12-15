// A barber working on a single stone landing. The washstand, chair and old
// tenement share that landing. Only the apron of the step occupies the street.
// The three-yuan wash is documented in an October 2010 account of Shibati.
import { M, PI, TAU, rng, min, max, floor, sin, cos, mix, tint } from '../math.js'
import { barberLabels } from './haircutLabels.js'
import { mirror, recess, silverFrame, laneReflection } from './barberMirror.js'
import { wearCard } from '../wallMasks.js'
import { lettering, jot } from '../handwriting.js'
import { scuff } from '../signWear.js'
import { shopSlip } from '../shopSlips.js'
import { closure } from '../routines/closures.js'

const iron=0x423c33, steel=0xada899, soot=0x282522, elm=0x674731, enamel=0xd6d4b7
const pick=(r,arr)=>arr[floor(r(0,arr.length))]
const pipe=(f,a,b,rad,col=steel,n=4)=>f.bar(a,b,rad,M.glass,col,n)
const brace=(f,a,b,rad,col=iron)=>f.bar(a,b,rad,M.metal,col,3)
function cable(f,points,d=.009,c=soot){
  for(let i=1;i<points.length;i++)brace(f,points[i-1],points[i],d,c)
}

// Painted plank shutters. Worn patches follow the grain and sit below hand level.
function shutters(f,left,right,r,c){
  const n=Math.ceil((right-left)/.293),u=(right-left)/n,span=right-left
  const age=rng(n*75321),paint=left<0?0x778570:0x867456
  f.panel((left+right)*.5,1.375,.058,right-left,2.52,M.plank,soot,.58)
  for(let i=0;i<n;i++){
    const x=left+(i+.5)*u,y=.185+r(-.018,.023),t=2.55+r(-.028,.016),z=r(.009,.036)
    const base=i%4===1?c:paint
    f.panel(x,(y+t)*.5,z,u-.005,t-y,M.wood,tint(base,r(.88,1.144)),[.55,.61,1.08,.95],[i*.183,0,u/1.1,2.2])
    f.w.detail(1,()=>{
      const a=x+r(-.33,.33)*u,h=r(.09,.29)
      wearCard(f,a,.384+h*.44,z-.002,.087,h,M.wallFlake,0x412c20,.95)
      wearCard(f,x,.698,z-.0026,u-.009,.728,M.wallSkirt,0x56482d,.79)
      // A narrow tongue is visible on the sunken side of each stave.
      f.box(x-u*.5+.006,1.392,z+.012,.012,2.174,.033,M.wood,tint(base,.68),.89,7)
      for(const y of [.379,2.428]){
        f.bar([x,y,z+.003],[x,y,z-.003],.009,M.metal,0x786853,6,.008,1)
        wearCard(f,x,y-.068,z-.003,.055,.135,M.wallLeak,0x4a2f1a,.84)
      }
      for(let j=0;j<6;j++){
        const u=age(-.091,.088),t=age(.046,.217)
        wearCard(f,x+u,age(.557,2.32),z-.0035-j*.00017,age(.022,.07),t,M.wallFlake,
          age()<.66?0xb88d58:0x4b3121,.84,age(-.004,.003))
      }
    })
  }
  for(const y of [.282,2.506])f.box((left+right)*.5,y,.013,right-left,.115,.086,M.wood,elm,.82,1)
  f.w.detail(1,()=>{
    const run=left<0?span-.12:span-1.36
    if(run<.52)return
    const g=f.child(left+.06+run*.5,0,0)
    // The two leaf stacks are held by removable bars, with iron loops
    // socketed into the face boards and a small lock at the free end.
    const y=left<0?1.019:.858
    g.box(0,y,.003,run,.083,.073,M.wood,left<0?0x95724f:0x765239,.98)
    for(const s of [-1,1]){
      const x=s*(run*.5-.066)
      g.box(x,y,-.013,.047,.161,.091,M.metal,0x4b4940,.81,1)
      for(const k of [-1,1])g.panel(x,y+k*.061,-.06,.012,.012,M.metal,0xb09064)
    }
    if(left<0){
      g.box(.018,1.652,.006,.423,.285,.079,M.plank,0x99764e,.96,1)
      shopSlip(g,.007,1.647,-.036,'visit',.388,31187)
    }else{
      const x=run*.5-.063
      for(const s of [-1,1])g.bar([x+s*.017,y-.123,-.071],[x+s*.017,y-.048,-.055],.004,M.metal,0x978a71,5)
      g.box(x,y-.117,-.072,.061,.055,.026,M.metal,0xa9854c,.98)
      g.panel(x,y-.118,-.086,.014,.022,M.plain,soot)
    }
  })
}

// A much older panel door is still shut beside the open work bay. The ledge
// and lock are shallow enough to sit on the same rectangular frontage.
function houseDoor(f,paint,beam,r){
  f.box(0,1.381,-.009,1.023,2.263,.055,M.wood,beam,.81,1)
  f.panel(0,1.369,-.04,.897,2.121,M.plank,paint,[.57,.63,.88,.79])
  f.panel(0,1.812,-.047,.741,.963,M.wood,beam,.84)
  f.panel(0,1.812,-.051,.655,.867,M.glass,0x343d36,[.67,.75,.45,.42])
  f.panel(0,1.921,-.055,.673,.043,M.wood,paint,.94)
  for(const x of [-.114,.114])f.panel(x,1.802,-.059,.034,.876,M.wood,paint,.91)
  f.panel(0,.794,-.048,.733,.804,M.wood,tint(beam,1.13))
  f.panel(0,.803,-.052,.657,.726,M.plank,tint(paint,1.12))
  f.w.detail(1,()=>{
    for(const y of [.593,1.213,2.101]){
      f.panel(.432,y,-.064,.136,.044,M.metal,iron)
      f.panel(.39,y,-.066,.017,.017,M.metal,0xa58b58)
    }
    f.box(-.388,1.133,-.057,.129,.069,.025,M.metal,0x564331,.94,1)
    f.panel(-.36,1.099,-.071,.037,.068,M.metal,steel)
    f.box(-.362,1.07,-.065,.068,.066,.023,M.metal,0x9a7140,.94,1)
    f.panel(-.362,1.068,-.078,.015,.019,M.plain,soot)
    for(let k=0;k<13;k++){
      const u=r(-.419,-.282),v=r(.767,1.316)
      wearCard(f,u,v,-.055-.00024*k,.062,.094,M.wallFlake,0xad8254,.91,.006)
    }
  })
}

// Laundry on a bamboo rod tied to the sill. The shader's wind strength is
// reduced for this short cloth and is zero along its two pegged corners.
function drying(f,span,r){
  const a=span*.439,b=min(.495,a-.118),v=r(-.052,.052)
  const base=pick(r,[0xd2c39e,0x9d9a85,0x97a5a3,0xc5b493])
  const stripe=pick(r,[0x734536,0x4c6060,0x415a6b])
  f.bar([-a,0,0],[a,0,0],.021,M.wood,0x97734f,5)
  for(const s of [-1,1]){
    brace(f,[s*(a-.061),-.181,.269],[s*(a-.061),0,0],.013)
    f.panel(s*b*.918,.021,-.028,.026,.091,M.wood,0xa68b67)
  }
  const edge=(u,t)=>{
    const q=2*u-1,fold=sin(13*u+1.53*t)
    return [q*b*(1-.039*t)+.008*t*fold,.019-.843*t+t*(v*q+.012*fold),-.024+t*.02*fold]
  }
  const rows=[0,.27,.779,.808,.848,.868,1]
  for(let j=1;j<rows.length;j++){
    const t=rows[j],s=rows[j-1],c=(j===3||j===5)?stripe:base
    for(let i=0;i<7;i++){
      const u=i/7,x=(i+1)/7
      f.face(edge(u,t),edge(x,t),edge(x,s),edge(u,s),M.laundry,c,[.89,.97,.93,.86],[u,1-.247*t,x-u,.247*(t-s)])
    }
  }
}

function tenement(f,w,d,r,plaster,beam,paint){
  const a=w/2,b=d/2,H=2.63,e=r(5.09,5.38),k=e+r(.92,1.23),z=d*r(.405,.49)
  const roof=pick(r,[0x4d4945,0x514e46,0x595348,0x565651])
  // Keep the building shell closed even when small furniture has culled.
  f.box(0,-1.165,b,w,2.67,d,M.block,0x766e5e,[.54,.61,.83,.78])
  // The work bay includes a mirror aperture. Close the rear and side walls
  // independently so a box face cannot occlude the reflected furnishings.
  f.panel(0,1.40,d,w,2.46,M.brick,0x765949,[.53,.59,.85,.77])
  for(const s of [-1,1]){
    f.child(s*a,0,(d+.956)*.5,-s*PI*.5).panel(0,1.40,0,d-.956,2.46,M.brick,0x765949,[.53,.59,.85,.77])
  }
  const ceiling=e-.123
  f.box(0,(H+ceiling)*.5,b-.028,w,ceiling-H,d+.056,M.peel,plaster,[.65,.62,.89,.75])
  for(const s of [-1,1]){
    const side=f.child(s*a,0,b,-s*PI*.5)
    const p=s*(z-b)
    side.face([-b,e,0],[b,e,0],[p,k,0],[p,k,0],M.plank,beam,.67,[0,0,d/2.25,(k-e)/2.25])
    side.panel(0,e-.076,-.004,d,.191,M.wood,beam,.91)
    side.panel(0,.417,-.006,d,.515,M.block,0x786c57,.83)
    side.panel(0,2.697,-.005,d,.163,M.wood,beam)
    for(const v of [-.18,.258]){
      const x=v*d
      side.panel(x,3.989,-.008,1.016,1.238,M.wood,beam)
      side.panel(x,4.01,-.013,.914,1.101,M.glass,0x42443b,[.72,.79,.53,.39])
      side.panel(x,4.15,-.018,.914,.062,M.wood,paint)
      side.panel(x,3.992,-.019,.05,1.127,M.wood,paint)
      side.box(x,3.354,-.014,1.175,.086,.038,M.wood,beam,.81,1)
      side.panel(x,1.812,-.008,.801,.574,M.mesh,0x423c34)
      for(let j=-2;j<=2;j++)side.panel(x+.12*j,1.812,-.014,.029,.586,M.metal,iron)
    }
    f.w.detail(1,()=>{
      side.panel(p,e+.288,-.009,.55,.276,M.mesh,soot)
      for(let j=-1;j<=1;j++)side.panel(p+.137*j,e+.288,-.014,.046,.297,M.wood,beam)
      for(let i=0;i<6;i++){
        const x=r(-.434,.434)*d,y=r(.5,1.4),u=r(.06,.28)
        wearCard(side,x,.556+y*.25,-.008-.0004*i,u*1.82,y*.61,M.wallLime,0xaf9e7d,.86)
      }
    })
  }
  const rear=f.child(0,0,d,PI)
  rear.panel(0,e-.074,-.003,w,.167,M.wood,beam,.87)
  rear.panel(a*.41,1.205,-.009,.97,2.075,M.plank,beam,.92)
  rear.panel(a*.41,1.682,-.014,.778,.635,M.glass,0x343d36,.91)
  rear.panel(a*.41,1.68,-.017,.036,.654,M.wood,paint)
  rear.panel(a*.41-.331,1.019,-.019,.053,.161,M.metal,0x89673f)
  for(const s of [-1,1]){
    const x=a*s*.531
    rear.panel(x,3.893,-.004,1.369,1.333,M.wood,beam)
    rear.panel(x,3.948,-.01,1.229,1.118,M.glass,0x515547,[.81,.81,.44,.37])
    rear.panel(x,4.095,-.016,1.26,.059,M.plank,paint)
    for(let j=-1;j<=1;j++)rear.panel(x+.31*j,3.935,-.019,.038,1.12,M.wood,paint)
  }
  rear.panel(-a*.57,1.478,-.006,1.17,1.001,M.mesh,0x333225)
  rear.bar([-a+.182,.03,-.041],[-a+.182,e,-.041],.04,M.metal,0x8a8272,6)
  for(const y of [.491,2.675,4.799])rear.panel(-a+.182,y,-.085,.14,.062,M.metal,iron)
  // Roof in two courses. A sagged front edge, shadow beneath the overlapping
  // barrel tiles and exposed rafter ends break up its silhouette.
  const n=Math.ceil(w/.168)
  const edge=i=>[w*(i/n-.5),e-.448*(k-e)/z-.056*sin(PI*i/n)+.014*sin(2.74*i),-.453+.01*cos(i*9.37)]
  for(let j=0;j<n;j++){
    const l=edge(j),q=edge(j+1),x=l[0],X=q[0],shade=tint(roof,r(.79,1.22))
    f.face(l,q,[X,k,z],[x,k,z],M.roof,shade,[.71,.78,.96,.99],[(x+a)/1.58,0,(X-x)/1.58,(z+.45)/1.58])
    f.face([x,l[1]-.061,l[2]],[X,q[1]-.061,q[2]],q,l,M.stone,tint(shade,.81))
    if(j%3===1)f.box((x+X)*.5,(l[1]+q[1])*.5-.108,-.248,.082,.099,.409,M.wood,beam,.88,3)
    f.w.detail(1,()=>{
      const top=[x+.049,l[1]+.046,l[2]-.018],far=[x+.049,k+.026,z]
      f.face(l,top,far,[x,k,z],M.roof,tint(shade,1.18),.91)
      f.face(top,[x+.098,q[1],q[2]],[x+.098,k,z],far,M.roof,tint(shade,1.06),.94)
    })
  }
  f.face([-a,k,z],[a,k,z],[a,e,d],[-a,e,d],M.roof,roof,.93,[0,0,w/1.58,(d-z)/1.58])
  f.box(0,k+.02,z,w,.123,.218,M.roof,tint(roof,1.18))
  // An overlapping apron hides the soffit without breaching the roof plane.
  const eave=e-.458*(k-e)/z
  f.box(0,eave-.129,-.19,w,.089,.382,M.plank,beam,.71,3)
  for(const x of [-a,a])f.face([x,eave-.173,-.382],[x,eave-.173,0],[x,e,0],[x,e-.39*(k-e)/z,-.382],M.wood,beam)
  f.box(0,2.713,-.109,w,.189,.197,M.wood,beam,.77,1)
  const count=w<6.8?3:4,span=(w-.216)/count
  const shaded=floor(r(0,count)),linen=(shaded+count-1)%count
  for(let i=0;i<count;i++){
    const g=f.child((i-(count-1)*.5)*span,0,-.102)
    const h=eave-3.621,v=3.397+h*.5
    g.panel(0,v,.003,span-.119,h+.137,M.wood,beam)
    g.panel(0,v,-.001,span-.237,h,M.plain,0x201c18,[.73,.67,.38,.36])
    for(const s of [-1,1]){
      const u=(span-.246)/2,open=(i===shaded||i===linen)?0:r(.134,.35)/u*(s===(i%2?1:-1))
      const leaf=g.child(s*u,v,-.027,-s*open).child(-s*u*.5,0,0)
      leaf.box(0,0,0,u-.004,h,.047,M.wood,paint,.85,3)
      const warm=i===linen&&s>0
      leaf.panel(0,0,-.026,u-.096,h-.109,warm?M.night:M.glass,warm?0x625340:pick(r,[0x374446,0x484f40,0x535544]),[.93,.9,.41,.31])
      leaf.panel(0,.207,-.03,u-.057,.049,M.wood,paint)
      leaf.panel(0,.006,-.034,.035,h-.069,M.wood,paint)
      if(i===(shaded+1)%count&&s<0)f.w.detail(1,()=>{
        // A corner repaired with wrapping paper held down by two yellowed
        // strips. One piece of glazing still has a diagonal crack above it.
        const x=.039-u*.5,y=.057-h*.5
        leaf.face([x,y,-.037],[-.036,y,-.037],[-.041,y+.222,-.037],[x,y+.353,-.037],M.cloth,0xb6a883,.75)
        leaf.face([x+.047,y+.317,-.041],[x+.081,y+.301,-.041],[x+.114,y+.377,-.041],[x+.08,y+.389,-.041],M.cloth,0xb8a169)
        leaf.face([-.099,y+.188,-.041],[-.071,y+.18,-.041],[-.069,y+.283,-.041],[-.103,y+.291,-.041],M.cloth,0xb8a169)
        leaf.face([-.11,y+.247,-.038],[-.104,y+.24,-.038],[-.067,.051,-.038],[-.072,.054,-.038],M.plain,0x28322d)
      })
      if(open>.1)g.face([0,v-h*.5,-.004],[s*u*.6,v-h*.5,-.004],[s*u*.42,v+h*.5,-.005],[s*.08,v+h*.5,-.005],M.cloth,0xc2ab85,.44)
    }
    g.box(0,3.346,-.065,span-.052,.128,.204,M.wood,beam,.85,1)
    g.panel(0,3.032,-.001,span-.106,.452,M.plank,tint(beam,r(1.05,1.47)),[.76,.83,.71,.63])
    if(i===linen)f.w.detail(1,()=>drying(g.child(0,3.538,-.311),span,r))
    if(i===shaded){
      const l=span*.445,top=eave-.173
      g.face([-l,4.026,-.207],[l,3.951,-.207],[l,top,-.118],[-l,top,-.118],M.wood,0x96754e,[.99,.89,.65,.63])
      g.bar([-l-.032,4.016,-.205],[l+.032,3.941,-.207],.049,M.wood,0x785b3a,7)
      f.w.detail(1,()=>{
        for(let j=0;j<11;j++){
          const t=(j+1)/12,z=mix(-.207,-.118,t),y=mix(4.026,top,t),b=mix(3.951,top,t)
          g.face([-l,y,z-.008],[l,b,z-.008],[l,b+.014,z-.008],[-l,y+.014,z-.008],M.wood,0x5c482f)
        }
        for(const x of [-l*.64,l*.68])brace(g,[x,3.855,-.237],[x,top,-.139],.012,0x584029)
      })
    }
  }
  f.box(0,eave-.2,-.133,w,.095,.184,M.wood,beam,.86,7)
  for(let j=0;j<=count;j++)f.box((j-count*.5)*span,(2.8+eave-.173)*.5,-.118,.112,eave-.173-2.8,.167,M.wood,beam,.86,7)
  f.w.detail(1,()=>{
    f.wire([-a+.046,3.191,-.224],[a-.053,3.299,-.276],.51,.016,0x302d26,7)
    f.wire([-a+.046,3.258,-.235],[a-.053,3.251,-.247],.409,.009,0x39322a,6)
    for(const s of [-1,1])brace(f,[s*(a-.055),s>0?3.263:3.22,-.114],[s*(a-.055),s>0?3.263:3.22,-.291],.024)
  })
}

// Leather over horsehair. Coordinate t runs out through the face of the pad,
// so the same upholstered seam works on the cushion and on the raked back.
function pad(f,w,h,d,c,vertical){
  const a=w*.5,b=h*.5,r=.051
  const outline=[[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]]
  const p=(i,s,t)=>{
    const [x,y]=outline[i%8]
    return vertical?[x*s,y*s,.164*y*s-d*t]:[x*s,d*t,y*s]
  }
  for(let i=0;i<8;i++){
    f.face(p(i,.92,-.51),p(i+1,.92,-.51),p(i+1,1,-.299),p(i,1,-.299),M.cloth,tint(c,.68))
    f.face(p(i,1,-.299),p(i+1,1,-.299),p(i+1,1,.239),p(i,1,.239),M.cloth,c,[.7,.83,.97,.97])
    f.face(p(i,1,.239),p(i+1,1,.239),p(i+1,.91,.48),p(i,.91,.48),M.cloth,tint(c,1.18))
    if(i%2===0){
      f.face(p(i,.91,.48),p(i+1,.91,.48),p(i+2,.91,.48),p(i,0,.58),M.cloth,c,[.81,.88,.97,1.12])
      if(vertical)f.face(p(i,.92,-.51),p(i+1,.92,-.51),p(i+2,.92,-.51),p(i,0,-.55),M.cloth,tint(c,.79))
    }
    if(vertical)f.w.detail(2,()=>{
      f.face(p(i,.931,-.489),p(i+1,.931,-.489),p(i+1,.966,-.397),p(i,.966,-.397),M.cloth,tint(c,1.69))
      f.bar(p(i,.925,-.512),p(i+1,.925,-.512),.003,M.cloth,tint(c,1.47),4)
      const a=p(i,.867,-.517),b=p(i+1,.867,-.517)
      const at=t=>a.map((x,k)=>mix(x,b[k],t))
      const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.017)
      for(let j=0;j<n;j++)if((j+3*i)%11!==0)
        f.bar(at(j/n),at((j+.579)/n),.00087,M.cloth,0xb68b65,3)
    })
  }
}

// Towel draped across the upper edge of the chair. A repeated pair of indigo
// threads runs through the weave at the short end of the loose hem.
function towel(f){
  const arc=[[.786,.137],[.96,.167],[.996,.21],[.996,.292],[.962,.328],[.694,.322],[.663,.323],[.653,.322],[.642,.323],[.605,.323]]
  const p=(i,j)=>{
    const t=i/7,[y,z]=arc[j]
    return [-.208+.165*t+.01*sin(3.7*t+j*.23),y+.007*cos(5.96*t)+.004*t+.003*sin(19*t),z+.009*cos(t*19.7+.12*j)]
  }
  for(let i=0;i<7;i++)for(let j=0;j<arc.length-1;j++){
    const col=j===5||j===7?0x556873:0xd5c8ab
    f.face(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),M.cloth,col,[.84,.94,.98,.91])
  }
}

function chair(f,r,hide){
  // Flared cast pedestal with a raised lip, central hydraulic piston and lever.
  f.bar([0,0,0],[0,.027,0],.267,M.metal,iron,22,.261)
  f.bar([0,.027,0],[0,.032,0],.264,M.glass,0x8b826b,22,.261)
  f.bar([0,.032,0],[0,.084,0],.261,M.metal,0x6c5645,22,.104,1)
  f.bar([0,.083,0],[0,.242,0],.089,M.metal,0x4d4a42,8,.076)
  pipe(f,[0,.241,0],[0,.343,0],.061,steel,8)
  f.box(0,.35,0,.492,.059,.415,M.metal,iron,.93,2)
  pad(f.child(0,.433,0),.523,.488,.133,hide,false)
  pad(f.child(0,.724,.202),.497,.523,.118,hide,true)
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const x=s*.22
      pipe(f,[x,.341,.116],[x,.377,.27],.018)
      pipe(f,[x,.377,.27],[x,.782,.293],.018)
      for(const u of [-.151,.143])pipe(f,[x,.36,u],[s*.286,.649,u],.017)
      f.box(s*.286,.638,0,.097,.059,.409,M.wood,0x5b3d2b)
      f.box(s*.286,.668,-.002,.082,.021,.391,M.cloth,tint(hide,1.27),1,4)
      pipe(f,[s*.152,.334,-.114],[s*.152,.126,-.429],.021,0x817d70)
    }
    f.box(0,.117,-.422,.371,.046,.16,M.metal,0x548278,.9,2)
    f.floor(0,.141,-.422,.365,.16,M.mesh,0x423f37)
    pipe(f,[.001,.13,0],[.31,.116,0],.016)
    f.box(.32,.127,-.001,.074,.026,.114,M.metal,iron)
    pipe(f,[0,.721,.232],[0,1.081,.307],.018)
    f.bar([-.142,1.082,.273],[.142,1.082,.273],.058,M.cloth,tint(hide,1.15),10,.058)
    for(const s of [-1,1]){
      pipe(f,[s*.219,.761,.286],[s*.219,.761,.244],.028,0x8d8673)
      f.bar([s*.142,1.082,.273],[s*.149,1.082,.273],.058,M.cloth,tint(hide,.76),10,.045,1)
    }
    f.w.detail(2,()=>{
      towel(f)
      for(let i=0;i<7;i++){
        const x=r(.094,.166),y=r(.581,.854),u=r(.009,.024)
        // Follow the sloped, slightly crowned surface, including in
        // the reflected chair. The fibre backing only shows at cracks.
        const at=(a,b)=>{
          const v=y+b-.724,t=max((x+a)/.22862,Math.abs(v)/.24058)
          return [x+a,y+b,.26751+.164*v-.00472*t]
        }
        f.face(at(-u,-.016),at(u,-.016),at(u,.018),at(-u,.018),M.wallFlake,0xab895d,.93,
          [.004+(i&1)*.5,.006+(i&2)*.25,.49,.49])
      }
    })
  })
}

function washstand(f){
  const c=0xb4b6a4,p=0x828073
  f.box(0,.304,0,.556,.608,.478,M.tile,c,[.54,.57,.93,.95],4)
  f.panel(0,.102,-.241,.555,.188,M.peel,0x71634c,.84)
  f.box(0,.63,0,.609,.044,.544,M.stone,0x958570,.84)
  // Rolled enamel lip, inner glaze, plug, drain and splash marks.
  f.bar([0,.652,0],[0,.704,0],.163,M.glass,enamel,28,.21)
  f.bar([0,.704,0],[0,.801,0],.21,M.glass,enamel,28,.257)
  f.bar([0,.8,0],[0,.811,0],.265,M.glass,0x344569,28,.26)
  f.bar([0,.811,0],[0,.805,0],.26,M.glass,0x414c6b,28,.241)
  f.bar([0,.805,0],[0,.716,0],.241,M.glass,0xe1dec6,28,.198)
  f.bar([0,.716,0],[0,.668,0],.198,M.glass,0xd3cfb8,28,.149,1,.86)
  f.bar([0,.668,0],[0,.675,0],.027,M.metal,iron,7,.027,1)
  f.w.detail(1,()=>{
    pipe(f,[0,.102,.298],[0,1.07,.298],.019,p,6)
    pipe(f,[0,1.063,.297],[0,1.064,.073],.023)
    f.bar([0,1.07,.082],[0,1.014,.082],.024,M.glass,steel,6,.023,1)
    pipe(f,[0,1.064,.279],[0,1.151,.279],.014)
    f.bar([-.055,1.143,.279],[.055,1.143,.279],.012,M.glass,steel,8,.012,true)
    pipe(f,[0,.176,.296],[0,.176,.51],.025,p)
    f.w.detail(2,()=>{
      f.bar([0,1.074,.28],[0,1.097,.28],.03,M.glass,0xa19e85,6,.033,1)
      f.bar([0,1.095,.28],[0,1.116,.28],.026,M.metal,0x8e846f,8,.02,1)
      f.bar([0,1.149,.279],[0,1.159,.279],.011,M.glass,0x385977,8,.01,1)
      f.bar([0,1.028,.082],[0,1.008,.082],.027,M.metal,0xabaa9c,10,.027,1)
      f.bar([0,1.008,.082],[0,1.006,.082],.021,M.mesh,0x393328,10,.019,1)
      for(const y of [.319,.668,.956]){
        pipe(f,[0,y,.295],[0,y,.53],.009,0x655c51,5)
        pipe(f,[0,y-.012,.298],[0,y+.012,.298],.024,0x786756,8)
      }
    })
    // A hose and spring clip run down the side to a trapped drain.
    cable(f,[[.253,.063,.16],[.349,.017,.23],[.368,.012,.107],[.34,.027,-.161],[.324,.242,-.225],[.32,.526,-.101],
      [.316,.843,.103],[.248,.966,.207],[.114,1.014,.264],[0,1.024,.287]],.013,0x726f4f)
    for(let i=0;i<6;i++){
      const t=i*1.1+.5
      const rim=f.child(.252*cos(t),.795,.252*sin(t),-PI*.5-t)
      wearCard(rim,0,0,-.004,.021+i*.002,.015,M.wallFlake,0x735d43)
    }
  })
}

// Four separate toiletries keep the original footprints on the dresser.
// Each printed band follows the facets of its actual bottle wall.
// Frame.bar chooses a world-space tangent for a vertical axis. Build these
// rings in local space so labels and shoulders stay flush at every street yaw.
function sleeve(f,y0,y1,r0,r1,n,m,col,cap=false){
  const d=Math.hypot(y1-y0,r1-r0),a=(y1-y0)/d,b=(r0-r1)/d
  const point=(i,y,r)=>[r*sin(i*TAU/n),y,-r*cos(i*TAU/n)]
  const normal=i=>f.dir([a*sin(i*TAU/n),b,-a*cos(i*TAU/n)])
  for(let i=0;i<n;i++){
    const l=point(i,y0,r0),r=point(i+1,y0,r0),q=point(i+1,y1,r1),p=point(i,y1,r1)
    const nl=normal(i),nr=normal(i+1)
    f.w.emit(f.at(...l),f.at(...r),f.at(...q),f.at(...p),m,col,1,[i*r0*TAU/n,y0,r0*TAU/n,d],[nl,nr,nr,nl])
    if(cap)f.face([0,y1,0],p,q,q,m,col,.94)
  }
}

function band(f,uv,id,radius,n,first,last,y,h){
  const point=(i,t)=>{
    const angle=i*TAU/n
    return [(radius+.00067)*sin(angle),y+h*t,-(radius+.00067)*cos(angle)]
  }
  for(let i=first;i<last;i++){
    const t=(i-first)/(last-first)
    f.face(point(i,0),point(i+1,0),point(i+1,1),point(i,1),M.sticker,0xffffff,.91,
      uv(id,t,t+1/(last-first)))
  }
}

export function barberBottle(f,uv,id,col,u,h){
  const cap=[0xcfc6ac,0x763025,0x62411f,0x31514a][id]
  const y=h-.04
  sleeve(f,0,.008,u*.88,u,12,M.glass,tint(col,.76))
  sleeve(f,.008,y,u,u,12,M.glass,col)
  sleeve(f,y,h-.025,u,.018,12,M.glass,tint(col,1.12))
  sleeve(f,h-.025,h-.017,.018,.018,12,M.glass,tint(col,.81))
  sleeve(f,h-.017,h-.015,.018,.021,12,M.plain,0xc9ae7f)
  sleeve(f,h-.015,h,.021,.019,12,M.plain,cap,true)
  const length=min(2.42*u,(y-.012)*.83)
  band(f,uv,id,u,12,-2,2,(y+.006-length)*.5,length)
  band(f,uv,5,u,12,5,7,(y+.006-length)*.5,length)
  if(id===0||id===3){
    f.bar([0,h,0],[0,h+.021,0],.008,M.plain,cap,5)
    const s=id===0?-1:1
    f.box(.012*s,h+.022,0,.051,.009,.017,M.plain,cap)
    f.panel(.036*s,h+.017,-.006,.005,.009,M.plain,cap)
  }
}

function papers(f,uv){
  // A pencilled supply list. The sheet is held by one strip of masking tape
  // and lifts slightly towards the folded lower edge.
  const memo=f.child(.823,1.228,.949,-.014)
  const puck=(t,v)=>[(t-.5)*.246+.011*(1-v),.19*(v-.5)-.017*t,-.008-.013*(1-v)**2-.003*sin(6*t)*v]
  for(let i=0;i<4;i++){
    const a=i/4,b=(i+1)/4
    memo.face(puck(a,0),puck(b,0),puck(b,1),puck(a,1),M.sticker,0xffffff,.96,uv(6,a,b))
  }
  memo.face([-.029,.075,-.014],[.037,.073,-.014],[.037,.092,-.013],[-.029,.094,-.013],M.cloth,0xb69564,.92)
  memo.face([-.029,.094,-.013],[.037,.092,-.013],[.037,.112,.003],[-.029,.114,.003],M.cloth,0xcdac75,.97)
  memo.face(puck(0,0),puck(.13,0),[-.103,-.077,-.029],puck(0,.153),M.cloth,0xcab492,.96)
  memo.face(puck(0,0),puck(1,0),[.139,-.116,-.011],[-.115,-.099,-.011],M.cloth,0xb19c72,.71)
  // Small redeemed pink ticket slipped under one corner of the mirror.
  const ticket=f.child(.438,1.764,.852,-.039)
  ticket.face([-.074,-.04,-.006],[.074,-.026,-.011],[.074,.041,0],[-.074,.027,0],M.sticker,0xffffff,.94,uv(7))
  ticket.panel(.052,.032,-.006,.031,.022,M.cloth,0x987655)
  // A thumb-worn drawer pull with a handwritten tab.
  f.panel(.367,.709,.632,.113,.046,M.metal,0x493122)
  f.panel(.366,.71,.63,.105,.04,M.sticker,0xffffff,.87,uv(8))
  for(const x of [.316,.417])f.panel(x,.709,.628,.007,.018,M.metal,0x8a704a)
  // Mineral trails on the splashback behind the tap.
  for(let i=0;i<7;i++){
    const x=.734+i*.088,y=1.102-.027*sin(31*i),h=.116+.113*cos(4*i)
    f.face([x-.004,y-h,.947],[x+.004,y-h,.947],[x+.012,y,.947],[x-.002,y,.947],M.tile,0x6d806d,.76)
  }
}

// Ground contact does not reach the dresser. Short, tapered rings under the
// bottle feet darken the wood where moisture collects.
function foot(f,x,z,r){
  const p=(i,s)=>[x+cos(i*TAU/8)*r*s,.00068,z+sin(i*TAU/8)*r*s]
  for(let i=0;i<8;i++)f.face(p(i,.89),p(i+1,.89),p(i+1,1.184),p(i,1.184),
    M.wood,0x694128,[.23,.19,.659,.673])
}

function shears(f){
  for(const s of [-1,1]){
    const y=s===1?.0026:.0012
    const loop=(i,r)=>{
      const a=i*PI/4
      return [-.059+cos(a)*r,y,s*.016+sin(a)*r*.93]
    }
    for(let j=0;j<8;j++)f.face(loop(j,.011),loop(j+1,.011),loop(j+1,.016),loop(j,.016),
      M.glass,0xc5c0ab,[.633,.89,1.083,.744])
    const a=.015*s,b=.005*s
    f.face([-.051,y,a+b],[-.051,y,a-b],[.005,y,-b],[.004,y,b],M.glass,0xada899)
    f.face([-.004,y,b],[.005,y,-b],[.082,y,-a],[.066,y,-a*.57],M.glass,0xb5b4a4)
  }
  f.floor(0,.0034,0,.007,.007,M.metal,0x534837)
  f.floor(.001,.0039,0,.002,.007,M.glass,0xc1baa7)
}

function tools(f,r,uv,image){
  const stock=[[-.66,.044,0x497165,.194],[-.578,.078,0x95552f,.143],[-.475,.071,0xa18b55,.213],[.594,.063,0xa09f8b,.21]]
  shears(f.child(-.533,0,-.076,-.117))
  for(const [id,[x,z,col,h]] of stock.entries()){
    const u=id===3?.033:id===2?.042:.038
    foot(f,x,z,u*.876)
    const yaw=[.104,-.162,.078,-.142][id]
    barberBottle(f.child(x,0,z,yaw),uv,id,col,u,h)
    barberBottle(image.child(x,0,z,yaw),uv,id,col,u,h)
  }
  // The squat white powder jar has a dark Bakelite lid.
  foot(f,.245,.016,.052)
  // A few flecks of powder beside the jar.
  for(let j=0;j<7;j++){
    const x=.312+.034*sin(29*j),z=-.046+.021*cos(8*j)
    f.floor(x,.00072,z,.0017+.00034*j,.00136+.00057*j,M.plain,0xe4d9bb,.86)
  }
  const jar=f.child(.245,0,.016,-.083)
  sleeve(jar,0,.059,.052,.052,10,M.glass,0xbeb8a6)
  sleeve(jar,.059,.075,.054,.052,10,M.plain,0x422d20,true)
  band(jar,uv,4,.052,10,-1,1,.004,.052)
  // Comb teeth, electric clipper and shaving brush.
  const comb=f.child(.103,.004,-.055,-.24)
  comb.floor(0,0,0,.171,.011,M.plain,0x803626)
  f.w.detail(3,()=>{
    for(let i=0;i<20;i++)comb.floor(-.081+.0084*i,0,-.016,.004,.024,M.plain,0x7f3d2e)
  })
  const motor=f.child(-.187,0,-.003,.29)
  motor.box(0,.016,0,.151,.033,.049,M.plain,0x282521,1,4)
  motor.box(.061,.036,0,.054,.016,.05,M.metal,steel,1,4)
  motor.floor(.093,.028,0,.04,.053,M.mesh,0xb9beba)
  cable(f,[[-.261,.009,.009],[-.302,.011,.056],[-.319,.009,-.041],[-.396,.007,-.174],[-.399,-.19,-.185],
    [-.303,-.41,-.182],[-.246,-.463,-.177],[-.163,-.437,-.167],[-.15,-.28,-.105]],.006)
  f.bar([.412,0,-.063],[.412,.083,-.063],.028,M.wood,0x95603c,6,.019)
  f.bar([.412,.083,-.063],[.412,.142,-.063],.019,M.cloth,0xb8a17f,7,.035,1)
  f.bar([.412,.079,-.063],[.412,.093,-.063],.021,M.metal,0x896c41,7,.023)
  for(let i=0;i<6;i++){
    const x=.393+.008*i
    f.face([x,.096,-.082],[x+.002,.096,-.082],[x+.006,.145,-.094],[x+.002,.14,-.094],M.cloth,0x89765a,.91)
  }
  for(let i=0;i<8;i++)f.panel(r(-.69,.69),r(-.064,-.011),-.152,r(.007,.035),.004,M.plank,0x99825f)
}

function landing(f,r){
  f.barrier(0,-.264,3.212,.528)
  f.box(0,.044,-.242,3.181,.121,.533,M.block,0x655d50,.78,1)
  const joints=[-1.604,-.803,-.127,.854,1.604]
  for(let j=0;j<4;j++){
    const l=joints[j],u=joints[j+1],x=.5*(l+u),col=tint(0x8f8571,r(.87,1.073))
    const front=r(-.526,-.511)
    f.box(x,.125,front*.5,u-l-.003,.092,-front,M.stone,col,[.62,.79,.95,.88],5)
    f.w.detail(1,()=>{
      for(let i=0;i<5;i++){
        const t=r(l+.024,u-.027),y=r(.089,.154),b=r(.004,.023)
        f.face([t-b,y,front-.002],[t,y-.007,front-.002],[t+b,y+.003,front-.002],[t-b*.5,y+.011,front-.002],
          M.plain,i%3?0x685e4b:0xafa288)
      }
    })
  }
  // A gently stained apron follows the stone joints. The pedestal and walls
  // have their own ambient contact instead of a painted circular drop shadow.
  const xs=[-1.477,-1.301,-1.155,-.846,-.699,-.47,-.317,-.228,-.064,.043,.212,.513,.63,1.157,1.337,1.477]
  const ds=[-.51,-.314,-.19,-.033,.043,.162,.22,.406,.621,.956]
  function contact(x,z){
    const dx=x+.22,dz=z+.009
    const v=Math.exp(-(dx*dx/.109+dz*dz/.078))
    const underSink=x>.59&&x<1.23&&z>.153&&z<.79
    const underStool=(Math.abs(x+1.301)<.02||Math.abs(x+.846)<.02)&&z>0&&z<.36
    return max(.19,.97-.74*v-(z>.61?.33:0)-(Math.abs(x)>1.45?.27:0)-(underSink?.662:0)-(underStool?.561:0))
  }
  for(let j=1;j<ds.length;j++)for(let i=1;i<xs.length;i++){
    const l=xs[i-1],u=xs[i],v=ds[j-1],t=ds[j]
    f.face([l,.173,v],[u,.173,v],[u,.173,t],[l,.173,t],M.stone,0x8a8171,
      [contact(l,v),contact(u,v),contact(u,t),contact(l,t)],[l/1.62,v/1.62,(u-l)/1.62,(t-v)/1.62])
  }
  f.w.detail(2,()=>{
    for(let j=0;j<23;j++){
      const t=r(0,TAU),a=r(.28,.44),x=-.22+a*cos(t),z=-.009+a*sin(t),u=r(.005,.049),k=r(-.012,.013)
      f.face([x,.175,z],[x+u*.5,.175,z+k],[x+u,.175,z],[x+u*.56,.175,z+k+.0024],M.plain,0x453a2d)
    }
  })
}

// The smaller board is written in one hand on the reverse of a
// flattened carton. The upright painted board has its own brush and grain.
function washPrice(ctx,w,h){
  const light=ctx.createLinearGradient(0,0,88,h)
  light.addColorStop(0,'#a17f53')
  light.addColorStop(.22,'#cbb188')
  light.addColorStop(.76,'#dac39d')
  light.addColorStop(1,'#b99968')
  ctx.fillStyle=light
  ctx.fillRect(0,0,w,h)
  const r=rng(3451339)
  for(let i=0;i<64;i++){
    ctx.fillStyle=i%2?'#886a471b':'#efd8af23'
    ctx.fillRect(0,r(0,h),w,r(.2,1.3))
  }
  jot(ctx,'洗头',13,7,216,121,'#30251c','pen',4172,.004,'pen')
  jot(ctx,'3',253,4,75,132,'#8a2816','pen',3181,.011,'pen')
  jot(ctx,'元',335,17,111,103,'#30251c','pen',235,.004,'pen')
  ctx.fillStyle='#67472c54';ctx.fillRect(233,0,2.71,h)
  ctx.fillStyle='#ffe9bf46';ctx.fillRect(236,0,1.73,h)
  scuff(ctx,w,h,95711,'paper',.86)
}

function postLettering(g,w,h){
  const r=rng(63241),tone=g.createLinearGradient(0,0,w,h)
  tone.addColorStop(0,'#a99368');tone.addColorStop(.18,'#e4d1a5')
  tone.addColorStop(.7,'#dbc99d');tone.addColorStop(1,'#b09c77')
  g.fillStyle=tone;g.fillRect(0,0,w,h)
  for(let i=0;i<132;i++){
    const x=r(0,w)
    g.lineWidth=r(.4,2.7)
    g.strokeStyle=r()<.5?'#ead8b11d':'#65351a0f'
    g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x-1,h*.3,x+4,h*.75,x,h);g.stroke()
  }
  g.strokeStyle='#844225b2';g.lineWidth=2.1
  g.strokeRect(8.5,8,w-17,h-16)
  for(const [i,ch] of [...'理发'].entries()){
    g.save()
    g.translate(w*(i?.485:.517),h*(i?.734:.26));g.rotate(i?-.037:.032)
    g.fillStyle=i?'#942817':'#982f1c'
    lettering(g,ch,'paint',w*.972,h*.395,.008,'paint',953+17*i)
    g.restore()
  }
  scuff(g,w,h,833821,'wood',1.48)
}

function booth(f,r,beam,paint){
  const plaster=pick(r,[0xc9bb9c,0xd0c09c,0xc6c4ae])
  recess(f,1.329,.953,3.091,2.631,M.peel,plaster,[.68,.74,.93,.77])
  recess(f,.717,.95,3.065,1.208,M.tile,0x9baea2,[.52,.67,.98,.91])
  recess(f,1.294,.942,3.074,.047,M.tile,0x385954,.94)
  f.w.detail(1,()=>{
    // Damp directly under the sill and a handful of old losses in
    // the whitewash. The mirror and its bevel remain completely clear.
    wearCard(f,.74,1.497,.951,.65,.358,M.wallLeak,0x928262,.89)
    wearCard(f,-1.227,1.843,.951,.314,.782,M.wallLime,0xe4d4aa,1.04)
    wearCard(f,1.14,2.172,.951,.45,.31,M.wallFlake,0x897456,.85,.033,.003)
    wearCard(f,.824,2.237,.951,.82,.493,M.wallLeak,0x958560,.91)
    for(const s of [-1,1]){
      const side=f.child(s*1.45,0,.511,s*PI*.5)
      side.panel(0,.72,-.002,.872,1.107,M.tile,0x91a699,[.51,.73,.92,.75])
      side.panel(0,1.294,-.004,.891,.046,M.tile,0x365c54)
      side.panel(0,1.866,-.003,.865,1.102,M.peel,plaster,[.68,.91,.76,.58])
      wearCard(side,0,1.518,-.006,.864,.397,M.wallSkirt,0x968361,.88)
      side.box(-s*.431,1.356,-.007,.039,2.228,.021,M.wood,0x866745,1,7)
    }
  })
  laneReflection(f)
  f.floor(0,2.601,.413,3.119,1.117,M.plank,0x654939,.66)
  for(const s of [-1,1]){
    f.box(s*1.511,1.371,.481,.107,2.489,.952,M.wood,beam,.8,7)
    f.box(s*1.501,1.388,.014,.158,2.437,.149,M.wood,beam,.81,7)
    f.box(s*1.501,.326,.016,.171,.331,.188,M.block,0x716356,.78,5)
    f.child(s*1.451,0,.51,s*PI*.5).panel(0,1.315,0,.902,2.593,M.plank,beam,.66)
    f.w.detail(1,()=>{
      for(let i=0;i<6;i++){
        const y=r(.629,1.393),x=s*r(1.438,1.536)
        wearCard(f,x,y,-.061-i*.00041,.047,.189,M.wallFlake,0xb99368,.92,.002)
      }
    })
  }
  f.box(0,2.491,.036,3.16,.247,.354,M.plank,beam,.76,3)
  f.box(0,2.363,-.053,3.046,.065,.166,M.wood,0x7b5538,.79,1)
  // A small vertical board wired directly to the post. The barber never had
  // an illuminated fascia. An old cardboard wash price hangs by the basin.
  const board=f.child(-1.427,1.699,-.104,-.035)
  board.box(0,0,0,.341,.966,.063,M.wood,0x715337,.92,1)
  const sign=f.w.labels.length
  board.sign(0,.01,-.034,.312,.903,'理发',0xd6c9a7,0x923224,'vertical')
  if(f.w.labels.length>sign)Object.assign(f.w.labels[sign],{widthPx:212,heightPx:584,paint:postLettering})
  board.bar([-.036,.592,.069],[-.036,.592,.007],.007,M.metal,iron,6,.012,1)
  for(const s of [-1,1]){
    const u=s*.121
    brace(board,[u,.441,-.041],[u*.709,.492,-.039],.003)
    brace(board,[u*.709,.492,-.039],[-.036,.598,.02],.003)
    board.bar([u,.441,-.03],[u,.441,-.045],.009,M.metal,iron,7,.012,1)
    board.bar([u,-.431,-.03],[u,-.431,-.039],.005,M.metal,0x926238,6,.005,1)
  }
  const bill=f.child(.821,1.709,.932,.029),index=f.w.labels.length
  bill.box(0,0,.002,.674,.25,.011,M.plank,0x8c7354,.96)
  bill.sign(0,.001,-.006,.654,.221,'洗头3元',0xd0c399,0x4f3429,'ink')
  if(f.w.labels.length>index)Object.assign(f.w.labels[index],{widthPx:476,heightPx:138,paint:washPrice})
  for(const x of [-.301,.291]){
    bill.bar([x,.099,.04],[x,.099,-.009],.004,M.metal,iron,5,.008,1)
    wearCard(bill,x,.069,-.008,.018,.055,M.wallLeak,0x866242)
  }
  dresser(f,r,paint)
}

function dresser(f,r,paint){
  const g=f.child(-.365,.173,0)
  g.box(0,.423,.794,1.518,.843,.305,M.plank,paint,[.45,.51,.94,.79],5)
  g.box(0,.851,.765,1.543,.061,.369,M.wood,0x755134,1,3)
  const xs=[-.7715,-.639,-.476,-.358,-.201,-.063,.119,.283,.407,.517,.594,.703,.7715]
  const zs=[.5805,.692,.813,.9495]
  const shadow=(x,z)=>{
    let v=.988-max(0,(z-.81)*2.18)
    for(const [u,t,w,d] of [[-.564,.81,.157,.067],[-.183,.743,.115,.043],[.414,.68,.04,.036],[.595,.81,.059,.049]]){
      v-=.703*Math.exp(-(((x-u)/w)**2+((z-t)/d)**2))
    }
    return max(.19,v)
  }
  for(let j=1;j<zs.length;j++)for(let i=1;i<xs.length;i++){
    const x=xs[i-1],b=xs[i],z=zs[j-1],d=zs[j],h=.882
    g.face([x,h,z],[b,h,z],[b,h,d],[x,h,d],M.wood,0x79553b,
      [shadow(x,z),shadow(b,z),shadow(b,d),shadow(x,d)],[x/1.1,z/1.1,(b-x)/1.1,(d-z)/1.1])
  }
  for(let j=-1;j<=1;j++){
    const x=j*.491
    g.panel(x,.712,.638,.467,.193,M.wood,tint(paint,r(1.16,1.34)))
    g.panel(x,.718,.634,.102,.028,M.metal,iron)
    g.panel(x,.715,.63,.073,.013,M.metal,0x977551)
    g.panel(x,.336,.638,.46,.47,M.plank,tint(paint,.84))
  }
  mirror(g.child(0,1.462,.901))
  g.box(0,2.073,.872,1.272,.039,.142,M.wood,0x876541,.77,1)
  g.box(0,2.188,.61,1.025,.059,.086,M.metal,0x817768,.92,1)
  g.bar([-.464,2.15,.59],[.464,2.15,.59],.019,M.light,0xc5dfc7,6)
  for(const x of [-.461,.461])brace(g,[x,2.193,.628],[x,2.438,.628],.009)
  g.lamp(0,1.99,.423,.21,.74,2.84)
  f.w.detail(2,()=>{
    cable(f,[[.11,2.344,.651],[.175,2.475,.849],[.441,2.498,.904],[1.322,2.486,.909],[1.332,1.616,.927]],.009,0x433931)
    f.box(1.331,1.573,.93,.092,.109,.05,M.plain,0xd1c5a6,.81,1)
    f.panel(1.328,1.573,.901,.039,.06,M.plain,0x7f775f)
    // A spare barber cape, pinched at the collar and left on a wall hook.
    brace(f,[-1.246,2.117,.952],[-1.246,2.117,.831],.011)
    const drape=(u,t)=>{
      const x=-1.246+(u-.5)*(.072+.279*t)
      return [x,2.117-t*(.886+.029*cos(u*11.7))-.023*(u-.5)**2,.84-.093*t+.032*cos(u*16.81+t)*t]
    }
    const folds=[0,.298,.852,.88,1]
    for(let i=0;i<6;i++)for(let j=1;j<folds.length;j++){
      const u=i/6,e=(i+1)/6,s=folds[j-1],t=folds[j]
      f.face(drape(u,t),drape(e,t),drape(e,s),drape(u,s),M.cloth,j===3?0x7e5542:0xc4bd9e,[.91,.89,.76,.83])
    }
  })
  f.w.detail(1,()=>{
    const angle=r(2.157,2.481),hide=pick(r,[0x723831,0x7e3927,0x583926,0x4f5650])
    const image=silverFrame(f)
    chair(f.child(-.219,.173,-.006,angle),r,hide)
    chair(image.child(-.219,.173,-.006,angle),rng(1793),hide)
    washstand(image.child(.893,.173,.429))
    washstand(f.child(.893,.173,.429))
    const stool=f.child(-1.075,.173,.158,-.115)
    stool.box(0,.398,0,.571,.048,.289,M.wood,0x8f6a47,.94)
    for(const s of [-1,1]){
      stool.box(s*.217,.187,0,.048,.374,.229,M.wood,0x755337,1,6)
      stool.panel(s*.217,.393,-.147,.032,.012,M.plain,0x5b402c)
    }
    stool.box(0,.16,0,.425,.048,.049,M.wood,0x795539)
    // Folded towels on the waiting stool.
    for(let j=0;j<3;j++){
      const a=stool.child(-.064,.448+j*.051,0,r(-.076,.119))
      a.box(0,0,0,.317,.051,.232,M.cloth,j===1?0x8e8475:0xc9c4ad,.93,4)
      a.panel(-.102,.002,-.118,.012,.049,M.cloth,0x694432)
    }
  })
  f.w.detail(2,()=>{
    const uv=barberLabels(f.w)
    tools(g.child(0,.882,.743),r,uv,silverFrame(g).child(0,.882,.743))
    papers(g,uv)
  })
}

export default function haircut(f,width,depth,seed=0){
  const r=rng(Math.imul(seed+8321,0x1ef1371d)^0x62ef19)
  const w=width-.081,d=depth-.094,a=w*.5
  const plaster=pick(r,[0xb0a384,0xaa9773,0xb7af9b,0xaea58e])
  const beam=pick(r,[0x533f31,0x544331,0x57412d,0x5c4634])
  const paint=pick(r,[0x436259,0x53695a,0x506567,0x715439])
  tenement(f,w,d,r,plaster,beam,paint)
  const offset=-.483
  for(const [l,u] of [[-a,offset-1.524],[offset+1.524,a]]){
    const x=(l+u)*.5,t=u-l
    f.box(x,1.4,.511,t,2.46,.892,M.brick,0x78604c,.84,7)
    f.box(x,.239,.474,t,.224,.954,M.block,0x786951,.86,5)
    shutters(f,l,u,r,paint)
  }
  for(const x of [-a+.065,a-.065])f.box(x,1.399,.012,.129,2.48,.115,M.wood,beam,.81,7)
  houseDoor(f.child(a-.704,0,0),paint,beam,r)
  const g=f.child(offset,0,0)
  landing(g,r)
  const mirrorStart=f.w.mirrors?.length
  booth(g,r,beam,paint)
  const glass=f.w.mirrors?.[mirrorStart]
  // The two solid 892 mm returns start 65 mm behind the face. Use
  // their common opening as a conservative portal for the mirror pass.
  if(glass)glass.opening={center:g.at(0,1.4,.511-.892/2),width:3.048,height:2.46}
  // Night boards stand on the step along the posts. The chair is too long for
  // the shallow booth, so it is boxed in where it stands forward of the post
  // line: a low plank hutch with sides and a lid, under the sign's sightline.
  closure(f,'repair',[[offset-.86,offset+.27,.173,1.45,-.47,.375,.375],
    [offset-1.43,offset-.86,.173,2.335,-.095],[offset+.27,offset+1.43,.173,2.335,-.095],
    [offset-.86,offset+.27,1.45,2.335,-.095]])
}
