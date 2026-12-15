import { M, PI, TAU, sin, cos, tint, ink, rng, floor } from './math.js'
import { rings, oval } from './model.js'
import { basin, cylinder, drape, pipe, turned } from './interiorProps.js'
import { bowlStack, steelCan, oilDrops, lathe } from './noodlePottery.js'
import { delivery, jarName, cartonLabel } from './noodleLabels.js'

const steel=0x949383

// One end of the squashed bag has been pinched and knotted with twine.
function sack(f,x,y,z,c,angle=0){
  const q=f.child(x,y,z,angle)
  rings(q,[
    [0,0,0,.147,.119,.553],[-.006,.019,0,.182,.147,.641],
    [-.004,.06,0,.196,.153,.71],[.001,.124,.004,.183,.129,.866],
    [.011,.187,.002,.131,.099,.942],[.029,.233,.006,.046,.032,.733],
    [.036,.249,0,.038,.021,.65],[.049,.286,.012,.093,.032,.922],
    [.054,.281,.006,.072,.02,.651],[.049,.257,.006,.012,.006,.421],
  ],M.cloth,c,14,true)
  cylinder(q,.036,.238,.005,.041,.011,0x80583c,M.cloth,8,.038,false)
  q.wire([.032,.236,-.027],[.123,.174,-.039],.01,.0027,0x8d5940,4)
  for(let i=-2;i<=2;i++){
    const u=i*.041
    q.face([u-.018,.065,-.149+u*u*3],[u+.019,.065,-.149+u*u*3],[u+.008,.13,-.132+u*u*2],[u-.024,.132,-.132+u*u*2],
      M.cloth,i%2?0x856851:0x977254)
  }
}

export function condimentBottle(f,x,y,z,r,h,c,b,name){
  const p=f.child(x,y,z)
  turned(p,0,0,0,[[0,r*.926,.49],[.01,r],[h*.63,r*.978],[h*.758,r*.545],[h*.81,r*.452],[h*.984,r*.446]],c,M.glass,12)
  cylinder(p,0,h*.24,0,r*1.015,h*.244,b,M.plain,12,r*1.015,false)
  cylinder(p,0,h*.972,0,r*.586,h*.047,0x8a2f1b,M.plain,10)
  cylinder(p,0,h*.427,0,r*1.021,h*.017,0xc4a259,M.plain,8,r*1.021,false)
  jarName(p,name,0,h*.357,0,r*1.051,h*.161,.119*cos(x*21))
}

// A Sichuan paocai crock in opaque iron glaze, which runs thin and amber over
// the foot and the edge of the water seal. The lid is an inverted bowl whose
// rim stands in the moat water, so no air reaches the brine. Brine spilt when
// the lid comes off leaves the front of the seal and shoulder darker and wet.
function crock(f,x,y,z,glaze,amber,seed){
  const q=f.child(x,y,z),clay=0x8c5d40,r=rng(seed),n=f.w.compact?16:24
  const front=n*(.75+r(-.05,.05)),reach=r(.9,1.6)
  const wet=(s,depth)=>j=>{
    const d=Math.abs(((j-front)%n+1.5*n)%n-.5*n),spread=n*(.16-.09*depth)+.6*sin(j*2.7+seed)
    return s*(1-.55*Math.max(0,Math.min(1,(spread-d)/1.5))*(depth<reach?1:0))
  }
  const wall=[[0,.079,.5,clay],[.006,.085,.6,clay],[.016,.089,.72,amber],[.024,.095,.8],[.05,.1095,.88],
    [.095,.1255,.97],[.135,.128,1],[.18,.1255,1.04],[.215,.1145,wet(1.06,1.4)],[.24,.0995,wet(1.02,1)],
    [.252,.089,wet(.9,.8)],[.258,.0865,wet(.82,.6)],[.272,.0905,wet(.9,.4)],[.287,.0975,wet(1.04,.2),amber],
    [.293,.0995,wet(1.1,0),amber],[.297,.0985,wet(1.12,0),amber],[.2975,.0955,1.05],[.293,.0925,.86],
    [.284,.0895,.74],[.276,.0875,.7]]
  f.w.intact(()=>{
    lathe(q,wall,glaze,n,M.stoneware)
    lathe(q,[[.281,.0889],[.281,.078]],0x231e18,n,M.stoneware)
    lathe(q,[[.2832,.0889],[.2817,.0885]],0x9c8d72,n,M.plain)
    lathe(q,[[.277,.0795,.6,amber],[.284,.08,.8,amber],[.296,.0795,.95],[.308,.0765,1.02],[.318,.0705,1.07],
      [.326,.0615,1.1],[.331,.05,1.08,amber],[.3335,.04,.9,clay],[.334,.0365,.8,clay],[.3375,.0355,.95,clay],
      [.3378,.032,1,clay],[.3365,.0295,.9,clay],[.3355,.028,.85,clay],[.3358,0,.9]],glaze,n,M.stoneware)
  })
  jarName(q,x>0?'酸菜':'芽菜',0,.137,0,.1288,.08,-.07)
}

// Slender, pitted, open shelving. The two clear work levels receive the bowls
// and the bundles of fresh alkaline noodles from the service pass.
export function rack(f,a){
  const g=f.child(-a+.282,0,2.129,-PI/2)
  g.barrier(0,0,1.462,.477)
  for(let t of [-1,1]){
    for(let side of [-1,1]){
      g.box(t*.721,1.057,.222*side,.029,2.072,.033,M.metal,0x8a8070)
      g.box(t*.72,.063,.222*side,.04,.101,.042,M.metal,0x433c38)
      g.box(t*.721,2.089,.222*side,.03,.012,.035,M.plain,0x544a3b)
    }
    g.bar([.695*t,1.904,.22],[-.533*t,.734,.215],.009,M.metal,0x706a5d,4)
  }
  const tops=[.111,.473,.859,1.239,1.63,2.054]
  for(const y of tops){
    g.box(0,y-.019,0,1.463,.036,.476,M.glass,0x716958,.842)
    g.floor(0,y,0,1.447,.471,M.metal,y<.8?0x696153:0x827963,[.881,.925,.709,.677])
    g.box(0,y-.006,-.239,1.463,.008,.006,M.glass,0xb2aea1)
    g.box(0,y-.032,-.239,1.461,.004,.004,M.metal,0x534533)
    for(let t of [-1,1]){
      g.bar([t*.719,y-.019,-.232],[t*.719,y-.019,-.245],.005,M.glass,steel,6,.005,1)
    }
  }
  g.w.detail(2,()=>{
    // A trio of nested strainers sits next to the flour and bean sacks. Each
    // rests on the inner wall of the one below, .155 r up, clear of its floor.
    for(let i=0;i<3;i++)basin(g,-.486,.112+.0288*i,-.011,.185,i===0?0x843722:i===1?0x745b3b:0x556a57)
    sack(g,-.042,.112,-.039,0x968769,-.23)
    sack(g,.402,.112,.008,0xb7a780,.084)
    steelCan(g,-.467,.474,.003,.178,.266,0x787566,16)
    crock(g,-.095,.474,-.022,0x3a2214,0x7a4a22,3)
    crock(g,.203,.474,.014,0x231811,0x6b3f1c,8)
    steelCan(g,.502,.474,.026,.116,.172,0x72695c,14)
    bowlStack(g,.485,1.24,-.023,6,.111,'blue',.631)
    bowlStack(g,.192,1.24,-.08,4,.106,'enamel',.22)
    bowlStack(g,-.053,1.24,-.06,8,.099,'blue',.18)
    for(let i=0;i<5;i++){
      const x=-.525+i*.26
      bowlStack(g,x,1.631,-.037+.057*sin(i*4),[6,4,9,6,5][i],.116,i===1?'enamel':'blue',i*.46)
    }
    for(let i=0;i<4;i++)condimentBottle(g,-.592+i*.116,2.055,.017+.037*cos(i),.049,.267+.042*sin(i),
      i%3?0x4a2d1b:0x463325,i%3?0xad813a:0x983e21,['椒油','醋','醋','酱油'][i])
    steelCan(g,.031,2.055,.001,.131,.184)
    basin(g,.428,2.055,.023,.197,0x833722)
    basin(g,.431,2.097,.012,.19,0x655040)
    delivery(g,.59,1.5,-.243,2,.164)
    oilDrops(g,.369,.861,-.022,.169,467)
    oilDrops(g,-.451,.861,-.027,.154,484)
    const rag=g.child(-.734,.825,.012,-PI*.5)
    rag.bar([-.145,0,-.032],[.137,0,-.032],.009,M.glass,steel,5)
    for(let x of [-.144,.133])rag.bar([x,0,-.041],[x,0,.012],.008,M.metal,0x7b7362,5)
    drape(rag,-.006,.011,-.046,.223,.341,0x6b867b)
  })
}

export function prepBench(f,a,d){
  const q=f.child(-a+1.368,0,d-.373)
  const w=2.642,depth=.702
  q.barrier(0,0,w,depth)
  for(let x of [-1.257,-.166,1.258])for(let t of [-1,1]){
    q.box(x,.41,.309*t,.037,.793,.036,M.metal,0x696052,.906)
    q.box(x,.052,.308*t,.044,.078,.042,M.metal,0x4e4237)
    q.box(x,.757,.308*t,.044,.069,.043,M.metal,0x6e6659)
  }
  const top=.858
  q.box(0,top-.034,0,w,.064,depth,M.metal,0x736957,.91)
  q.box(0,top-.007,-.348,w,.012,.012,M.glass,0xb0a28c)
  q.box(0,top-.051,-.347,w,.005,.009,M.glass,0x423b2e)
  q.box(0,top+.031,.341,w,.069,.016,M.metal,0x887f69)
  const shadow=(x,z)=>{
    const d=Math.max(0,Math.abs(x+.548)-.36)
    return .879-.356*Math.exp(-33*(d*d+z*z))-.291*Math.exp(-58*((x-.58)**2+z*z))-.27*Math.exp(-109*(z-.337)**2)
  }
  for(let j=0;j<6;j++)for(let i=0;i<22;i++){
    const x=(i/22-.5)*w,z=(j/6-.5)*depth,u=w/22,v=depth/6
    q.floor(x+u*.5,top,z+v*.5,u,v,M.metal,0x8b806b,[shadow(x,z),shadow(x+u,z),shadow(x+u,z+v),shadow(x,z+v)])
  }
  q.box(0,.131,0,w-.054,.043,depth-.06,M.metal,0x4d473d)
  q.box(0,.462,0,w-.063,.026,depth-.054,M.metal,0x605446)
  q.box(0,.397,.325,w-.027,.587,.019,M.metal,0x413c33,.693)
  q.w.detail(2,()=>{
    for(let i=0;i<5;i++){
      const u=-1.056+.497*i
      if(i<3){
        steelCan(q,u,.154,.016,.162+.013*i,.255,0x686557,14)
        cylinder(q,u,.407,.016,.179+.013*i,.009,0x7a7163,M.metal,14)
        pipe(q,[[u-.049,.413,.015],[u-.049,.438,.015],[u+.049,.438,.015],[u+.049,.413,.015]],.008,0x29231d,M.metal)
      }else sack(q,u+.1,.153,-.059,i===3?0x97856d:0x978066,i*.041)
    }
    for(let i=0;i<3;i++){
      const u=-1.015+.456*i,r=.177+.004*sin(i)
      for(let k=0;k<3;k++)basin(q,u,.475+.1555*r*k,.025,r,[0x77533f,0x74443b,0x586868][(i+k)%3])
    }
    for(let i=0;i<5;i++)condimentBottle(q,.165+i*.109,.475,-.067+.081*cos(i),.046,.24+.032*(i%2),
      i%2?0x58351e:0x553219,i%2?0x915638:0xb89545,['酱油','酱油','辣油','椒油','醋'][i])
    const crate=q.child(.968,.475,-.021)
    crate.box(0,.118,0,.432,.236,.339,M.cloth,0x896435)
    crate.panel(0,.121,-.171,.058,.229,M.cloth,0x9b7943)
    cartonLabel(crate,'酱油',.112,.149,-.175,.141,.082)
    oilDrops(q,-.851,top+.001,-.213,.11,223)
    oilDrops(q,.065,top+.001,-.108,.157,231)
  })
}

// The vent above the boiling station has a sheet-metal collar, three
// curved blades, wire guard and a little build-up along the lower lip.
export function exhaust(f,a){
  const q=f.child(-a+.054,2.499,.974,-PI/2)
  q.box(0,0,0,.563,.557,.069,M.metal,0x6f6759)
  q.panel(0,0,-.036,.509,.501,M.mesh,0x3f3b34)
  q.bar([0,0,-.036],[0,0,-.041],.224,M.plain,0x252522,24,.224,1)
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    const p=(u,v,h)=>[cos(a)*u+sin(a)*v,sin(a)*u-cos(a)*v,-.066+h]
    q.face(p(.023,-.023,.006),p(.184,-.089,.011),p(.204,-.028,.016),p(.11,.052,.007),M.metal,0x564d3f)
    q.face(p(.023,-.023,.006),p(.11,.052,.007),p(.083,.073,-.011),p(.033,.032,-.009),M.metal,0x6c6351)
  }
  q.bar([0,0,-.044],[0,0,-.091],.049,M.metal,0x8a836d,14,.041,1)
  for(let j=0;j<28;j++){
    const fanPoint=(t,r)=>[r*cos(TAU*t/28),r*sin(TAU*t/28),r>.22?-.071:-.093]
    for(let r of [.225,.172,.119])q.bar(fanPoint(j,r),fanPoint(j+1,r),r>.22?.006:.0021,M.metal,0x847663,4)
    if(j%4===0)q.bar(fanPoint(j,.225),fanPoint(j,.041),.003,M.metal,0x746955,4)
  }
  q.box(0,-.249,-.07,.514,.018,.123,M.metal,0x514334)
  const r=rng(9546)
  for(let i=0;i<29;i++){
    const u=r(-.215,.215),v=r(.001,.042),s=r(.001,.006)
    q.face([u-s,-.25,-.133],[u+s,-.251,-.133],[u+s*.54,-.251-v,-.111],[u,-.252-v,-.11],M.plain,0x583b24)
  }
  q.wire([.243,.188,-.028],[.693,.324,.013],.089,.006,ink,8)
}

export function workLamp(f,a){
  const g=f.child(-a+1.036,2.223,.948)
  g.bar([0,.126,0],[0,.669,0],.008,M.plain,ink,6)
  cylinder(g,0,.115,0,.036,.089,0x604332,M.metal,8,.034)
  cylinder(g,0,.167,0,.042,.023,0x423424,M.plain,8)
  turned(g,0,0,0,[[.001,.197],[.008,.202],[.026,.176],[.07,.124],[.093,.107],[.127,.083],[.135,.047,.728]],0x406355,M.metal,24)
  turned(g,0,0,0,[[.001,.197],[.029,.154],[.099,.095],[.107,.052]],0xb6a788,M.plain,24)
  cylinder(g,0,-.003,0,.202,.009,0x66523e,M.metal,24,.203,false)
  oval(g,0,.011,0,.053,.068,.053,M.light,0xffdd95,12)
  g.lamp(0,-.116,0,.908,.893,2.72)
}
