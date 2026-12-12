// A demountable cold-noodle counter. The work surface, the fan and the
// day's food all use the same ground-level frame, customer on the -z side.
import { M, TAU, PI, sin, cos, max, min, rng, tint } from './math.js'
import { pipe } from './interiorProps.js'
import { counterY, fanStand } from './coldNoodlesFan.js'
import { paving, counterBarrier } from './coldFood/paving.js'
import { paperArt } from './coldNoodlesInk.js'

export { coldNoodleFan } from './coldNoodlesFan.js'
export { coldNoodleStock } from './coldNoodlesFood.js'

const steel=0x797870,rust=0x794c31,iron=0x433d30,paint=0x7b4433
const wood=0x88633f,frame=0x644533,galvanized=0x999e95

function wheel(f){
  const n=30
  const point=(i,r,z)=>[r*cos(TAU*i/n),max(-.218,r*sin(TAU*i/n)),z]
  const sections=[[.174,-.02],[.184,-.026,0x443e37],[.21,-.023,0x2a2726],
    [.22,-.013,0x353230],[.22,.012,0x453e37],[.209,.024,0x393330],
    [.19,.027,0x312f2c],[.181,.021,0x524e45],[.176,.011,0xa6a79d],
    [.169,.011,0x7e7666],[.169,-.017,steel],[.174,-.02,steel]]
  for(let i=0;i<n;i++)for(let j=1;j<sections.length;j++){
    const [r,z]=sections[j-1],[d,w,c]=sections[j]
    f.face(point(i,r,z),point(i+1,r,z),point(i+1,d,w),point(i,d,w),
      j<8?M.plain:M.metal,tint(c,.978+.06*sin(4.7*i)))
  }
  f.bar([0,0,-.038],[0,0,.028],.029,M.metal,iron,12,.025,1)
  f.bar([0,0,.028],[0,0,.041],.018,M.metal,0xa5a291,10,.019,1)
  f.bar([0,0,.041],[0,0,.052],.012,M.metal,0x6e5541,6,.012,1)
  for(let j=0;j<24;j++){
    const a=j*n/24,u=j%2?-1:1
    const p=point(a,.169,0)
    f.bar(point(a+u*3,.022,.019*u),p,.0018,M.metal,j%3?0xaca895:0x796148,3)
    if(j%2===0)f.bar(point(a-u*3,.022,.015*u),p,.0014,M.metal,0x878276,3)
  }
  f.w.detail(2,()=>{
    for(let j=0;j<44;j++){
      const a=j*n/44
      f.face(point(a,.221,-.009),point(a+.103,.221,-.009),point(a+.289,.221,.014),
        point(a+.175,.221,.014),M.plain,0x211f1c)
    }
    f.bar(point(6.47,.17,0),point(6.47,.143,0),.0044,M.plain,0x2c231c,5,.003,1)
  })
}

function cabinet(f){
  // A narrow board of replacement timber, screws and steel-angle corners
  // break up the old painted panels. The two access doors face the seller.
  f.box(0,.486,0,1.301,.558,.752,M.plank,0x705440,.89)
  const touch=paving(f)
  const axle=[-1,1].map(s=>.218+touch(s*.711,-.032,.012,.0229))
  const hub=s=>axle[s>0?1:0]
  f.bar([-.748,hub(-1),-.032],[.748,hub(1),-.032],.021,M.metal,iron,8,.021,true)
  for(const s of [-1,1]){
    const x=s*.711
    wheel(f.child(x,hub(s),-.032,s*PI/2))
    f.box(s*.627,.223,0,.05,.048,.728,M.metal,iron)
    f.box(s*.648,.484,.005,.021,.557,.738,M.wood,wood)
    f.box(s*.665,.585,.005,.009,.059,.749,M.wood,frame)
    for(const z of [-.309,.303]){
      const leg=s*.561
      f.bar([leg,.217,z],[leg+.023*s,.02,z],.016,M.metal,steel,6,.017)
      const foot=touch(leg+.023*s,z,.0475,.027)
      f.box(leg+.023*s,.01475+.5*foot,z,.095,.0295-foot,.054,M.plain,0x36322e)
      f.bar([leg,.076,z],[leg-.127*s,.215,z],.009,M.metal,rust,4)
      f.box(s*.641,.483,z+.059*Math.sign(z),.046,.562,.038,M.metal,paint)
    }
    f.box(s*.321,.492,.383,.593,.477,.027,M.wood,0x73513b)
    f.box(s*.321,.492,.398,.5,.392,.014,M.plank,0x76503b)
    for(const z of [.273,.71]){
      f.box(.321*s,z,.402,.592,.039,.014,M.wood,wood)
      f.box(.61*s,z,.41,.072,.043,.005,M.metal,steel)
      f.bar([.619*s,z-.023,.415],[.619*s,z+.024,.415],.007,M.metal,iron,6)
    }
    pipe(f,[[.079*s,.446,.397],[.079*s,.446,.436],[.079*s,.559,.436],[.079*s,.559,.397]],
      .007,0x948c75,M.metal,6)
    for(const h of [.225,.747])f.box(0,h,s*.385,1.313,.046,.026,M.wood,frame)
  }
  const r=rng(16662)
  for(let i=0;i<7;i++){
    const x=(i-3)*.174
    f.box(x,.489,-.382,.171,.485,.018,M.plank,
      i===5?0x6f6650:tint(0x994f35,r(.81,1.03)))
    for(const y of [.286,.68]){
      f.bar([x,y,-.39],[x,y,-.397],.0053,M.metal,0x948466,5,.005,1)
      f.panel(x-.0007,y-.012,-.392,.0026,.022,M.plain,rust)
    }
  }
  f.w.detail(2,()=>{
    for(let i=0;i<80;i++){
      const x=r(-.603,.592),y=i%4?r(.249,.347):r(.483,.707)
      const w=r(.005,.038),h=r(.002,.011)
      f.face([x-w,y,-.392],[x+.33*w,y+h*.44,-.392],[x+w,y+h,-.392],
        [x+.23*w,y+h*.87,-.392],M.plain,i%3?0x9c794c:0x62432e)
    }
  })
}

function notice(f){
  const g=f.child(-.013,.513,-.402)
  const uv=paperArt(f.w)
  // A page salvaged from a brown-paper exercise book cover. The bottom
  // corners curl away and two short strips of packing tape hold the top.
  const page=(i,j,d=0)=>{
    const u=i/14,v=j/8,k=max(0,u-v-.754)
    const x=.462*(u-.5)-.022*k,y=.278*(v-.5)+.013*(u-.5)+.019*k
    const z=-.0022-.0045*(1-v)+.0018*sin(4*PI*u+.3*v)-.079*k
    return [x,y,z+d]
  }
  g.box(0,0,.006,.455,.271,.012,M.wood,0x876137)
  for(let i=0;i<14;i++)for(let j=0;j<8;j++){
    g.face(page(i,j),page(i+1,j),page(i+1,j+1),page(i,j+1),M.sticker,
      0xffffff,[.946,.985,1,.963],uv(0,i/14,j/8,1/14,1/8))
    if(i===0||i===13||!j){
      g.face(page(i,j,.00085),page(i+1,j,.00085),page(i+1,j+1,.00085),page(i,j+1,.00085),M.cloth,0xc29863)
    }
  }
  for(const s of [-1,1]){
    const x=s*.191
    g.face([x-.019,.113,-.005],[x+.01,.109,-.005],[x+.021,.164,.01],[x-.008,.171,.01],
      M.cloth,0xa68950,[1,.91,1,.948])
    g.bar([x,.127,.01],[x,.127,-.008],.0056,M.metal,0x604b34,6,.007,1)
  }
}

function worktop(f){
  const g=f.child(0,counterY,0)
  g.box(0,-.046,0,1.442,.052,.775,M.wood,wood)
  g.box(0,-.018,0,1.522,.032,.857,M.wood,0x62462f)
  // A resurfaced counter with a folded sheet-metal lip over a wooden core.
  g.box(0,-.002,0,1.528,.004,.866,M.metal,galvanized,.964,2)
  // The working face is scoured daily. Oxidation remains on the folded edges.
  g.floor(0,0,0,1.528,.866,M.metal,0xb1afa3,1,[.6,.228,.5,.3])
  for(const s of [-1,1]){
    g.box(0,-.019,.433*s,1.536,.039,.007,M.metal,steel)
    g.box(0,-.003,.434*s,1.543,.005,.009,M.plain,0xb5b6a8)
    g.box(.765*s,-.018,0,.009,.038,.866,M.metal,steel)
    g.box(.766*s,-.004,0,.012,.006,.871,M.plain,0xabaea2)
    for(let i=-4;i<=4;i++){
      const x=.18*i
      g.bar([x,-.024,.431*s],[x,-.024,.439*s],.006,M.metal,i%3?0x574f41:rust,6,.006,1)
    }
  }
  for(const z of [-.235,.235]){
    g.bar([.698,-.05,z],[.827,-.05,z],.014,M.metal,iron,7)
  }
  g.bar([.824,-.05,-.241],[.824,-.05,.241],.015,M.metal,steel,8,.015,true)
  g.bar([.824,-.05,-.142],[.824,-.05,.142],.018,M.wood,0x805137,9)
  // Dried oil rings and short intersecting knife marks.
  g.w.detail(2,()=>{
    const r=rng(24112)
    for(let i=0;i<78;i++){
      const x=r(-.684,.68),z=r(-.395,.378),w=r(.005,.069),v=r(-.018,.018)
      g.face([x,.00042,z],[x+w,.00042,z+v],[x+w,.00042,z+v+.0005],[x,.00042,z+.0012],
        M.plain,i%4?0xb8b3a4:0x656452)
    }
    for(const [x,z,w] of [[.057,.215,.063],[-.511,-.233,.071],[-.038,-.31,.044]]){
      const mark=(a,d)=>[x+cos(a)*d,.00057,z+sin(a)*d]
      for(let j=0;j<17;j++){
        const u=.33*j
        g.face(mark(u,w),mark(u+.33,w),mark(u+.33,w+.002),mark(u,w+.0012),M.plain,0x7a6446)
      }
    }
  })
}

export function coldNoodles(f){
  counterBarrier(f,1.7,1.04)
  cabinet(f)
  worktop(f)
  notice(f)
  fanStand(f)
}
