// A demountable cold-noodle counter. The work surface, the fan and the
// day's food all use the same ground-level frame, customer on the -z side.
import { M, TAU, PI, sin, cos, max, rng } from './math.js'
import { carryingStand } from './marketYoke.js'
import { counterY, fanStand } from './coldNoodlesFan.js'
import { counterBarrier } from './coldFood/paving.js'
import { paperArt } from './coldNoodlesInk.js'

export { coldNoodleFan } from './coldNoodlesFan.js'
export { coldNoodleStock } from './coldNoodlesFood.js'

const steel=0x797870,rust=0x794c31,wood=0x88633f,galvanized=0x999e95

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
  g.box(0,0,.006,.475,.309,.012,M.wood,0x876137)
  for(const s of [-1,1])g.box(s*.191,.19,.012,.023,.165,.031,M.wood,0x784725)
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
  carryingStand(f,1.66,.929,counterY-.072,16662,1.514,-.204)
  worktop(f)
  notice(f)
  fanStand(f)
}
