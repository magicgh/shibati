import { M, TAU, cos, sin, tint, rng } from './math.js'
import { aluminium, bottle, cupboard, cylinder, drape, mug, pipe, shelves, thermos, turned } from './interiorProps.js'
import { receipt, cupRing, wornEdge } from './interiorWear.js'
import { blackboard } from './hotpotMenu.js'
import { kitchenWindow } from './hotpotVent.js'
import { drinksCooler } from './hotpotCooler.js'

const enamel=0xe6d8b8,blue=0x36506b,steel=0x8f917f,metal=0x5a564a

function crockery(f,count,r=.104,c=enamel){
  const rise=r*.166
  for(let i=0;i<count;i++){
    const y=i*rise,u=.002*sin(i*4),v=.002*cos(3*i)
    const bottom=i===0?0:y+r*.145
    cylinder(f,u,bottom,v,i===0?r*.45:r*.777,y-bottom+r*.408,c,M.plain,12,r,false)
    cylinder(f,u,y+r*.397,v,r,r*.039,i%3===1?blue:0xa99e7c,M.plain,12,r,false)
  }
  const y=(count-1)*rise
  cylinder(f,0,y+r*.128,0,r*.47,r*.321,tint(c,.85),M.plain,12,r*.994,false)
  cylinder(f,0,y+r*.327,0,r*.79,r*.025,c,M.plain,12)
}

function jar(f,c,r=.109,salt=false){
  const section=[[0,.63,.71],[.22,.91,.89],[1.04,1,1],[1.35,.729,1.03],[1.36,.83,.83],
    [1.43,.829,1.12],[1.46,.689,.93],[1.56,.224,1.17],[1.68,.194,1.02],[1.69,.016,1.36]]
  turned(f,0,0,0,section.map(([a,b,k])=>[a*r,b*r,k]),c,M.glass,11)
  if(salt)f.sign(0,.071,-r-.001,r*.89,r*.921,'盐',0xdbb069,0x7b301f,'chalk')
}

function stockpan(f,r=.15){
  const shape=[[0,.803,.46],[.08,.987,.64],[1.16,1,.81],[1.205,1.04,.88],[1.25,1.018,1.09],
    [1.28,.955,.71],[1.47,.413,1.05],[1.476,.023,.81]]
  aluminium(f,shape.map(([y,a,b])=>[y*r,a*r,b]),0x9f9b8e,16)
  for(const s of [-1,1]){
    f.box(s*1.045*r,.87*r,0,.487*r,.134*r,.289*r,M.plain,0x493827)
  }
  cylinder(f,0,1.464*r,0,.142*r,.169*r,0x363025,M.plain,9,.214*r)
}

function counter(f){
  const x=-1.254,h=.894
  cupboard(f,x,0,1.551,.521,h,0x683e2b,M.wood,3,[[-.552,.08,.106],[.009,-.04,.275,.161],[.548,.03,.084]])
  const p=f.child(x,h,0)
  p.w.detail(2,()=>{
    thermos(p,-.607,0,.062,0x923728)
    mug(p,-.441,.002,-.101)
    cupRing(p,-.391,.001,.074)
    // Clothbound ledger and a simple pocket calculator.
    const ledger=p.child(-.127,0,-.049,-.071)
    ledger.box(0,.011,0,.315,.022,.231,M.cloth,0x3b3e32)
    for(const s of [-1,1]){
      const u=.078*s
      ledger.box(u,.025,0,.149,.011,.228,M.plain,0xbba982)
      ledger.floor(u,.031,0,.148,.225,M.cloth,0xe5d5ae)
      ledger.floor(u,.032,.083,.131,.002,M.plain,0x9a4934)
      ledger.floor(u-.036,.032,0,.001,.217,M.plain,0x9a4934)
      for(let i=0;i<11;i++){
        const z=.063-i*.014
        ledger.floor(u,.032,z,.132,.001,M.plain,0x967f5c)
        if(i<7)ledger.floor(u+.005*sin(i),.0326,z+.005,.052+.025*cos(i*47.8),.002,M.plain,0x5b5445)
      }
    }
    ledger.bar([-.111,.037,-.033],[.019,.037,.015],.004,M.plain,0x2b453f,6,.005)
    const calc=p.child(.186,0,-.087,.15)
    calc.box(0,.009,0,.123,.018,.132,M.plain,0x352e26)
    calc.floor(0,.019,.046,.103,.031,M.glass,0x6b7255)
    for(let i=0;i<20;i++){
      calc.box((i%5-2)*.021,.02,Math.floor(i/5)*.022-.05,.017,.007,.016,M.plain,i%5===4?0xac4a2c:0xb6b09b)
    }
    const tray=p.child(.487,.004,.038,.06)
    tray.box(0,.016,0,.295,.031,.221,M.wood,0x4d3020)
    tray.floor(0,.032,0,.261,.196,M.wood,0x271f17)
    tray.box(0,.042,.011,.269,.011,.01,M.wood,0x74422b)
    for(let i=-5;i<=5;i++){
      const x=i*.023
      tray.box(x,.039,0,.002,.008,.18,M.wood,0xc3a06b)
      for(let j=0;j<6;j++){
        const y=j<4?-.081+.016*j+(i%3===0?.019:0):.036+.018*(j-4)
        tray.box(x,.043,y,.02,.018,.014,M.wood,0x886034)
      }
    }
  })
}

function washBasin(f){
  const silver=0xaaa894,w=.709,d=.527
  const u=.274,v=.172
  for(const s of [-1,1]){
    const rim=w*.5-u
    f.box(s*(u+rim*.5),-.026,0,rim,.052,d,M.glass,silver)
    const lip=d*.5-v
    f.box(0,-.026,s*(v+lip*.5),2*u,.052,lip,M.glass,silver)
    f.box(s*u,.003,0,.021,.011,v*2+.017,M.glass,0xc1bca5)
    f.box(0,.003,s*v,2*u-.018,.011,.021,M.glass,0xc1bca5)
    const vert=(x,z,t)=>[x*(u-.034*t),-.161*t,z*(v-.035*t)]
    f.face(vert(s,-1,0),vert(s,1,0),vert(s,1,1),vert(s,-1,1),M.glass,steel,[.89,.75,.49,.58])
    f.face(vert(-1,s,0),vert(1,s,0),vert(1,s,1),vert(-1,s,1),M.glass,steel,[.79,.85,.58,.49])
  }
  f.floor(0,-.161,0,.482,.279,M.glass,0x707368)
  cylinder(f,.117,-.16,0,.046,.001,0x4d5149,M.plain,10)
  cylinder(f,.117,-.159,0,.036,.003,0x838270,M.glass,10)
  for(let i=0;i<8;i++){
    cylinder(f,.117+.022*cos(i*TAU/8),-.156,.022*sin(i*TAU/8),.004,.001,0x303831,M.plain,4)
  }
  // Bent wall tap, little enamel hot and cold crossbars, yellow sponge.
  const spout=[[0,.321,.301],[0,.321,.195],[0,.337,.151],[0,.374,.106],[0,.38,.059],
    [0,.375,-.004],[0,.367,-.038],[0,.346,-.052],[0,.313,-.052]]
  pipe(f,spout,.015,0xb3b196,M.glass,9)
  cylinder(f,0,.301,-.052,.022,.034,0x736f5b,M.glass,10)
  f.bar([0,.322,.278],[0,.322,.172],.034,M.metal,0x8b816e,10,.021,1)
  cylinder(f,0,.344,.226,.014,.046,0xada48d,M.glass,8)
  f.box(0,.393,.226,.118,.019,.023,M.glass,0x898677)
  f.bar([0,.319,.263],[0,-.14,.263],.016,M.glass,metal,6)
  f.box(-.151,.013,-.212,.097,.022,.064,M.plain,0xb49342)
  f.box(-.151,.027,-.212,.097,.008,.064,M.cloth,0x485940)
}

function chopping(f){
  const c=0x946335,r=rng(42364)
  const profile=[[0,.16,.58],[.009,.179,.72],[.063,.178,.84],[.071,.17,1.05]]
  turned(f,0,0,0,profile,c,M.wood,22)
  cylinder(f,0,.068,0,.17,.003,0xb28858,M.wood,22)
  cylinder(f,0,.028,0,.18,.01,metal,M.metal,22,.179,false)
  for(let i=0;i<36;i++){
    const x=r(-.096,.101),z=r(-.106,.089),a=r(-.016,.043)
    f.face([x,.072,z],[x+a,.072,z+.042],[x+a+.001,.072,z+.041],[x+.001,.072,z],M.wood,i%3?0x8b5e36:0xcca071)
  }
  const q=f.child(-.001,.074,.016,-.723)
  q.box(-.027,0,0,.169,.003,.076,M.glass,0xaca690)
  q.floor(-.027,.002,0,.158,.01,M.glass,0xc8bfa2)
  q.bar([.051,0,.028],[.178,.005,.028],.007,M.wood,0x694428,7,.012,true)
  for(let i=0;i<22;i++){
    const x=r(-.046,.063),z=r(-.119,-.061),w=r(.003,.01)
    q.face([x,.001,z],[x+w,.003,z-.004],[x+w,.002,z+.005],[x,.003,z+.004],M.plain,
      i%3===2?0xebd396:i%3===1?0x607134:0x9c3a1a)
  }
}

function seasonings(f){
  f.box(0,.036,0,.641,.068,.306,M.wood,0x724322)
  for(const i of [-1,0,1]){
    const p=f.child(.202*i,.068,-.028)
    const c=[0x6f2b0e,0xbb9a58,0x4e642d][i+1],r=rng(9725+23*i)
    aluminium(p,[[0,.071,.61],[.046,.082,.92],[.051,.086,1.06],[.058,.082,.88],[.052,.075,.76]],steel,13)
    cylinder(p,0,.043,0,.078,.004,c,M.plain,13)
    for(let j=0;j<39;j++){
      const a=r(0,TAU),d=r(.004,.067),x=d*cos(a),z=d*sin(a)
      const h=.052+.013*(1-d/.064)+r(0,.009),w=r(.004,.014)
      p.face([x-w,h,z],[x,h-.002,z-w],[x+w,h+.002,z],[x,h,z+w],M.plain,tint(c,r(.66,1.59)))
    }
    p.bar([-.015,.048,.018],[-.051,.162,.121],.005,M.glass,0xb6afa0,4,.011,1)
    p.sign(0,-.035,-.128,.158,.043,['海椒面','蒜泥','葱花'][i+1],0xc99b59,0x602d1e,'chalk')
  }
}

function prep(f){
  const x=.781,w=2.451,h=.871,depth=.527
  f.barrier(x,0,w,depth)
  const q=f.child(x,h,0)
  q.box(0,-.485,0,w-.045,.679,depth-.051,M.plain,0x625b48,1,5)
  q.box(0,-.091,-.239,w-.025,.107,.036,M.metal,0x8c8976)
  q.box(0,-.099,.232,w-.016,.121,.036,M.metal,metal)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.59
    q.box(u,-.488,-.24,.579,.673,.032,M.metal,0x77766c)
    q.box(u+(i%2?-.143:.143),-.232,-.266,.169,.024,.032,M.glass,0xb6ab91)
    q.box(u,-.821,0,.054,.076,.432,M.plain,0x483f34)
  }
  q.box(-.3545,-.026,0,w-.709,.052,depth,M.glass,0xaaa894,1,0)
  q.box(.862,-.092,0,.71,.091,depth-.073,M.metal,metal)
  washBasin(q.child(.871,0,0))
  q.w.detail(2,()=>{
    seasonings(q.child(-.832,.001,-.062))
    chopping(q.child(-.204,.001,-.023))
    for(const i of [-1,1]){
      bottle(q,.197+i*.062,.001,.084,.037,.242,i===1?0x63502d:0x392c22,0xb47536)
    }
    crockery(q.child(.311,.001,-.091),4,.109)
    jar(q.child(-.511,.001,.141,.061),0x824522,.069,true)
    wornEdge(q,-.311,-.001,-.265,1.464,steel)
    cupRing(q,.119,.001,-.128,.029,0x796b52)
    drape(q,.675,-.002,-.294,.211,.381,0xae855c)
    q.floor(.675,.001,-.252,.21,.085,M.cloth,0xae855c)
  })
}

function storage(f){
  const x=2.449
  shelves(f,x,0,.765,.461,[.134,.532,.917,1.284,1.685],0x71462c)
  const q=f.child(x,0,0)
  q.w.detail(2,()=>{
    q.box(0,.277,0,.627,.281,.374,M.plain,0x4b5130)
    for(let i=0;i<5;i++)q.panel(0,.212+.037*i,-.189,.588,.015,M.plain,0x2b3825)
    for(let i=-4;i<=4;i++)q.panel(.068*i,.275,-.19,.011,.209,M.plain,0x75743d)
    q.sign(0,.277,-.191,.319,.101,'山城啤酒',0x556040,0xb7ae73,'street')
    stockpan(q.child(-.141,.533,-.001),.158)
    jar(q.child(.177,.533,-.029),0x7b4224,.116)
    for(let i=-1;i<=1;i++){
      crockery(q.child(i*.217,.918,-.062),i<0?6:i>0?7:11,.093,i===1?0xb8b19d:enamel)
    }
    stockpan(q.child(.117,1.285,.029),.179)
    crockery(q.child(-.186,1.285,-.078),6,.097)
    for(let i=-1;i<=1;i++){
      jar(q.child(i*.21,1.686,.038*sin(7*i),.52*i),[0x4b3324,0x8d6139,0x603a21][i+1],i===0?.117:.088)
    }
  })
}

export function kitchen(f,a,d){
  const p=f.child(0,0,d-.322)
  drinksCooler(p.child(-2.462,0,0))
  counter(p)
  kitchenWindow(f.child(.79,0,d),a-.79)
  prep(p)
  storage(p)
  blackboard(f.child(-1.284,1.846,d-.052))
  for(let i=0;i<3;i++)receipt(f,-1.601+i*.203,1.164,d-.05-i*.001,.14,.208)
}
