import { M, PI, cos, sin, tint, rng } from '../../math.js'

const iron=0x58483b,wood=0x423024,insulator=0xa79b7a

// Newer corrugated sheeting bridges a missing run of tiles above the windows.
// The old slope still extends under both laps. Only the corrugations rise off it.
function tinPatch(f,depth,r){
  const ridge=depth*.484,slope=1.027/ridge
  const p=(i,t)=>{
    const x=.159+.065*i-.074*t
    const z=.164+.034*cos(i*2.394)+1.337*t+.012*sin(i*1.79)*t
    const y=5.94+z*slope+.004+(i%2)*.018
    return [x,y,z]
  }
  for(let i=0;i<18;i++){
    const color=tint(0x756c5d,r(.76,1.04))
    f.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.metal,color,[.84,.9,.92,.96])
    const base=a=>[a[0],5.94+a[2]*slope-.004,a[2]]
    f.face(base(p(i,0)),base(p(i+1,0)),p(i+1,0),p(i,0),M.metal,iron)
  }
  for(const i of [1,15]){
    const [x,y,z]=p(i,i===1?.19:.781)
    const a=(u,v,b)=>[x+.121*u,y-.006+slope*.072*v+.076*b,z+v*.072]
    for(const t of [-1,1]){
      f.face(a(t,-1,0),a(t,1,0),a(t,1,1),a(t,-1,1),M.concrete,0x8e6950)
      f.face(a(-1,t,0),a(1,t,0),a(1,t,1),a(-1,t,1),M.concrete,0x80604c)
    }
    f.face(a(-1,-1,1),a(1,-1,1),a(1,1,1),a(-1,1,1),M.concrete,0x977558)
  }
}
function returnWall(f,d,side,r){
  const u=side*1.471
  // Service conduit in clips, following the outer corner to a small junction box.
  f.bar([u,.186,-.012],[u,3.307,-.012],.011,M.metal,0x807256,5)
  for(const y of [.357,1.127,2.654,3.274])
    f.box(u,y,-.008,.065,.024,.034,M.metal,iron,.87,1)
  f.box(u,3.177,-.009,.184,.239,.03,M.metal,0x534d3e,.84,1)
  f.panel(u,3.204,-.025,.094,.036,M.plain,0x43392d)
  f.wire([u,3.14,-.016],[-side*(d*.5-.049),3.457,-.011],.191,.006,0x29241f,8)
  f.box(-side*(d*.5-.049),3.457,-.009,.041,.047,.026,M.plain,insulator)
  for(let k=-3;k<=3;k++){
    f.panel(.641+.097*k,1.842,-.009,.016,.635,M.metal,0x51473b)
    if(k%2===0)f.panel(k*.106+.165,6.218,-.008,.035,.288,M.wood,wood)
  }
  for(const s of [-1,1])f.box(.641+s*.389,1.847,-.005,.039,.672,.024,M.concrete,0x716452,.89,1)
  f.box(.641,2.193,-.008,.876,.082,.031,M.concrete,0x827464,.83,1)
  const stripe=r(-.066,.048)
  for(let i=0;i<4;i++){
    const x=.641+stripe+.104*i
    f.face([x-.022,1.402-r(.17,.46),-.004],[x+.026,1.316,-.004],[x+.048,1.472,-.004],
      [x-.037,1.475,-.004],M.peel,0x695b45,[.94,.84,.65,.53])
  }
}
function rear(f,r){
  f.box(-.966,.118,-.017,1.199,.217,.045,M.stone,0x706655,.89)
  f.box(-.966,2.458,-.014,1.247,.116,.047,M.block,0x746956)
  f.box(-.612,1.145,-.014,.064,.183,.042,M.metal,iron)
  f.panel(-.609,1.151,-.037,.048,.097,M.metal,0x99876a)
  for(const y of [.436,2.218])f.box(-1.454,y,-.006,.119,.059,.012,M.metal,tint(iron,r(.72,.94)),1,1)
  for(let i=-2;i<=2;i++)f.panel(-.966+i*.161,1.806,-.011,.019,.588,M.wood,0x4e3c2f)
  f.box(1.019,1.234,-.018,1.504,.108,.046,M.concrete,0x716650)
  for(let i=-3;i<=3;i++)f.panel(1.019+.18*i,1.715,-.022,.017,.865,M.metal,iron)
  f.box(1.019,1.775,-.021,1.317,.027,.018,M.metal,iron)
  f.bar([1.954,.014,-.017],[1.954,5.921,-.017],.015,M.metal,0x867f6d,6)
  for(const y of [.42,1.721,2.546,3.628,5.387])f.box(1.954,y,-.013,.096,.034,.051,M.metal,iron)
}

function laundry(f){
  // A faded kitchen cloth, clipped to the lower rail of the window guard.
  const p=(i,t)=>{
    const u=i/11
    return [-1.626+.487*u+.014*sin(5.6*t),3.84-.468*t+.018*t*sin(i*1.874),
      -.167-.033*t-.019*sin(t*PI)+.011*sin(i*1.81+1.9*t)]
  }
  for(let i=0;i<11;i++){
    const grey=tint(0xa59e86,.96+.063*cos(i*1.818))
    for(const [a,b,band] of [[0,.375,0],[.375,.8,0],[.8,.847,1],[.847,1,0]]){
      f.face(p(i,b),p(i+1,b),p(i+1,a),p(i,a),M.cloth,band?0x4c6764:grey,[.93,.82,.84,.91])
    }
  }
  for(const i of [1,9]){
    const [x,,z]=p(i,0)
    f.box(x,3.826,z-.016,.027,.074,.033,M.wood,0x856039)
    f.panel(x,3.828,z-.033,.03,.015,M.metal,iron)
  }
}
export function repairs(f,w,d,seed){
  const r=rng(seed^17087)
  const dw=d-.044
  f.w.detail(2,()=>{
    tinPatch(f,d,r)
    for(const s of [-1,1])returnWall(f.child(s*(w-.054)*.5,0,dw*.5,-s*PI*.5),dw,s,r)
    rear(f.child(0,0,dw,PI),r)
    laundry(f)
  })
}
