import { M, TAU, cos, sin, rng, tint, unit, sub, plus, cross, times } from './math.js'
import { pipe, trim } from './interiorProps.js'

const soot=0x352d23,patina=0x70634e

// A pair of small cross braces and a pressed four-blade extractor, viewed
// through the bent edge of the square opening. Each motor is turned a little.
function extractor(f,angle){
  const radius=.227
  const p=(a,r,z)=>[r*cos(a),r*sin(a),z]
  f.box(0,0,.013,.527,.512,.046,M.metal,0x665744)
  f.bar([0,0,.01],[0,0,-.018],radius,M.metal,0x171b1a,20,radius,1)
  trim(f,0,0,-.013,.526,.514,.017,0x8a8270,M.metal)
  f.w.detail(2,()=>{
    for(let i=0;i<4;i++){
      const a=TAU*i/4+angle
      const c=tint(0x696352,.85+.19*sin(a))
      f.face(p(a-.34,.058,-.026),p(a-.39,.168,-.024),p(a-.233,.2,-.033),p(a,.067,-.031),M.glass,c)
      f.face(p(a,.067,-.031),p(a-.233,.2,-.033),p(a+.305,.199,-.042),p(a+.64,.07,-.044),M.glass,c)
      f.face(p(a+.64,.07,-.044),p(a+.305,.199,-.042),p(a+.562,.168,-.052),p(a+.713,.103,-.05),M.metal,c)
    }
    for(let i=0;i<24;i++){
      const a=TAU*i/24,b=TAU*(i+1)/24
      f.face(p(a,.241,-.012),p(b,.241,-.012),p(b,.218,-.053),p(a,.218,-.053),M.metal,
        tint(patina,.92+.43*sin(a)))
      f.face(p(a,.222,-.053),p(b,.222,-.053),p(b,.218,-.057),p(a,.218,-.057),M.glass,0x837d6a)
    }
    for(const sign of [-1,1]){
      f.bar([-.224,sign*.222,-.055],[.224,-sign*.222,-.055],.012,M.metal,soot,4)
      for(const j of [-1,1]){
        f.bar([j*.226,sign*.224,-.017],[j*.226,sign*.224,-.066],.026,M.metal,soot,6,.018,1)
        f.bar([j*.226,sign*.224,-.065],[j*.226,sign*.224,-.07],.007,M.glass,0x948675,5,.008,1)
      }
    }
    f.bar([0,0,-.024],[0,0,-.063],.072,M.metal,soot,14,.069,1)
    f.bar([0,0,-.061],[0,0,-.077],.061,M.glass,0x8e8878,14,.051,1)
    f.bar([0,0,-.076],[0,0,-.081],.018,M.plain,0x4a4335,9,.015,1)
    for(let i=0;i<4;i++){
      const a=TAU*i/4
      f.bar(p(a,.036,-.076),p(a,.036,-.082),.004,M.metal,soot,5,.004,1)
    }
  })
}

// The concertina duct bends gently from the kitchen vent into the right wall.
// Build cross sections in the plane normal to the centre line to keep the
// turns sealed and the pitch of the pressed ribs roughly constant.
function duct(f,right){
  const path=[
    [.344,2.128,-.064],[.344,2.107,-.312],[.389,2.046,-.453],[.551,2.012,-.531],
    [.869,2.035,-.551],[1.296,2.163,-.547],[1.646,2.254,-.581],[2.037,2.276,-.667],
    [right,2.312,-.724]
  ]
  const get=t=>{
    const i=Math.min(path.length-2,Math.max(0,Math.floor(t)))
    const q=t-i
    const p=j=>path[Math.min(path.length-1,Math.max(0,i+j))]
    return p(0).map((b,k)=>{
      const a=p(-1)[k],c=p(1)[k],d=p(2)[k]
      return b+q*.5*((c-a)+q*((2*a-5*b+4*c-d)+q*(-a+3*b-3*c+d)))
    })
  }
  const n=12,r=.088
  let last
  f.bar([.344,2.129,-.041],[.344,2.121,-.164],.113,M.metal,0x685542,16,.094)
  for(let i=0;i<=104;i++){
    const t=i*(path.length-1)/104,c=get(t)
    const dir=unit(sub(get(t+.013),get(t-.013)))
    const hor=unit(cross(dir,[0,1,0]))
    const up=unit(cross(hor,dir))
    const ring=[]
    for(let j=0;j<=n;j++){
      const a=TAU*j/n
      const radius=r+(i%2?.002:-.002)
      const p=plus(c,plus(times(hor,radius*cos(a)),times(up,radius*sin(a))))
      const shine=(.76+.198*sin(a)+.266*cos(3*a+.48)+.139*cos(6*a+.707))*(i%2?1.07:.68)
      ring.push([p,shine])
      if(last&&j){
        const strip=[last[j-1],last[j],ring[j],ring[j-1]]
        f.face(...strip.map(s=>s[0]),M.glass,i%2?0xbca782:0xa88f65,strip.map(s=>s[1]))
      }
    }
    last=ring
  }
  for(const k of [4.62,6.48]){
    const [x,y,z]=get(k)
    f.bar(get(k-.037),get(k+.037),.094,M.metal,0x494135,12)
    f.bar([x,y,z],[x,2.856,z],.004,M.metal,soot,4)
    f.box(x,2.866,z,.046,.021,.069,M.metal,patina)
  }
}

function oldWindow(f){
  const wet=0x4e645f
  for(const sign of [-1,1]){
    const p=f.child(sign*.5,1.536,-.027),x=sign*.5
    const r=rng(487+sign*94)
    p.panel(0,0,0,1,.928,M.glass,tint(wet,sign>0?1:.77),[.49,.68,1.21,.89])
    p.w.detail(2,()=>{
      // Cloudy streaks on the sliding left and right panes, the reflection of
      // the fluorescent and the repeated silhouettes of bars behind the glass.
      for(let i=0;i<27;i++){
        const y=-.439+i*.034
        const k=(1.05+.047*sin(i*2.43)+.38*y)*(sign>0?1:.76)
        p.panel(0,y,-.003,.998,.032,M.glass,tint(wet,k),[.64,.94,.86,.771])
      }
      for(let i=-1;i<=1;i++){
        p.panel(.279*i,-.004,-.006,.024,.909,M.glass,0x4a534c,[.58,.52,1.05,1.1])
        p.panel(.279*i-.018,-.004,-.006,.009,.909,M.glass,0x75857b,[.51,.58,.91,.9])
      }
      p.panel(0,-.069,-.007,.996,.051,M.glass,0x697870,.73)
      const edge=(u,v)=>[u,v,-.008]
      p.face(edge(-.436,-.439),edge(-.411,-.439),edge(-.052,.433),edge(-.076,.433),M.glass,0x829690,[.36,.48,.61,.57])
      p.face(edge(.20,-.341),edge(.226,-.35),edge(.476,.437),edge(.451,.439),M.glass,0x84978d,[.51,.47,.64,.89])
      p.panel(-x*.415,.288,-.009,.507,.021,M.glass,0xb7c8af,[.84,.97,.93,.81])
      for(let i=0;i<35;i++){
        const h=r(.017,.292),u=r(-.479,.475)
        p.panel(u,.456-h*.5,-.011,r(.002,.011),h,M.glass,i%2?0x777866:0x454736,[.78,.71,.36,.47])
      }
      trim(p,0,0,-.021,1,.933,.031,0x6d6854,M.metal)
      p.box(-sign*.399,-.098,-.029,.042,.136,.037,M.glass,0x968a72)
    })
  }
}

export function kitchenWindow(f,right){
  const beam=0x49382b
  f.panel(0,1.834,-.018,2.13,1.591,M.metal,soot)
  oldWindow(f)
  trim(f,0,1.819,-.067,2.134,1.598,.073,beam)
  f.box(0,2.008,-.072,2.091,.075,.091,M.wood,beam)
  f.box(0,1.031,-.121,2.182,.049,.244,M.wood,0x594128)
  f.box(0,2.609,-.104,2.214,.057,.199,M.wood,0x63442b)
  for(let i=-1;i<=1;i++){
    extractor(f.child(i*.71,2.308,-.045),.787+i*1.429)
  }
  f.w.detail(2,()=>{
    for(let i=-1;i<=1;i++){
      const x=i*.71
      f.wire([x,2.56,-.12],[x,2.699,-.023],.037,.005,soot,4)
      if(i!==1)f.wire([x,2.699,-.023],[x+.71,2.699,-.023],.067,.005,soot,7)
    }
    for(const i of [-1,1]){
      f.box(.355*i,2.301,-.076,.034,.543,.058,M.metal,patina)
    }
    const box=.931
    pipe(f,[[.71,2.699,-.023],[box,2.675,-.026],[box,2.541,-.049]],.006,soot)
    f.box(box,2.694,-.055,.157,.128,.079,M.plain,0xa69773)
    f.panel(box,2.69,-.098,.069,.054,M.plain,0x302d28)
    duct(f,right)
  })
}
