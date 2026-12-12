import { M, PI, tint, rng } from '../math.js'
import { home } from '../house.js'
import { building } from '../lots.js'
import timber from '../blocks/timber.js'
import { lamp, utility } from '../props.js'
import { billWall } from '../handbills.js'
import { wallWeather } from '../wallWeather.js'
import { pot } from '../plants.js'
import { sprout } from './garden.js'
import { core, flank, shoulders, wall, curb } from './stone.js'
import { road } from './plan.js'

function returnWall(f,a,b,z,y,h,m,c){
  const width=b-a,g=f.child((a+b)/2,y,z)
  if(h>1.4)wall(g,width,h,.37,m,c,12115)
  else curb(g,width,h,.38,m,c)
  return g
}

// One short flight opens from the roadside into the shade of two houses.
// The next is narrower and offset. Air and rain can still pass between
// the high flank walls and the backs of the houses lining the main stairs.
function shelf(f,q,s,width,top){
  const edge=s>0?q.x2:q.x1,len=q.z2-q.z1
  const g=f.child(edge+s*.373,top,(q.z1+q.z2)/2,s*PI/2)
  const r=rng(Math.floor((q.z2+11)*65117))
  g.box(0,-2.467,width/2,len+.022,4.913,width,M.block,0x706b5f,.79,4)
  g.floor(0,-.009,width/2,len-.013,width-.021,M.render,0x614936,.78)
  const n=Math.ceil(len*1.18)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*(len-.39)/n,z=r(.38,.738)
    sprout(g,x,-.009,z,r(.37,.883),9)
  }
  g.w.detail(1,()=>{
    for(let j=0;j<24;j++){
      const x=r(-.47,.47)*len,z=r(.13,width-.15)
      g.box(x,.018,z,r(.042,.236),r(.065,.154),r(.044,.14),M.stone,tint(0x857868,r(.74,1.13)),.9,4)
    }
  })
  return g
}

function landing(f,q,s){
  return f.child((s>0?q.x2:q.x1)+s*.051,q.y,(q.z1+q.z2)/2,s*PI/2)
}

// An exhaust vent, a mottled rectangle around the kitchen grating and
// three pipes returning into a patched opening at the foot of the wall.
function vent(g,x,y){
  const h=g.child(x,y,0)
  h.barrier(0,-.082,1.087,.222)
  h.box(0,0,-.012,.95,.526,.042,M.concrete,0x797362)
  h.panel(0,0,-.034,.849,.442,M.plain,0x302f28,.64)
  h.panel(0,0,-.036,.819,.417,M.mesh,0x574739,.92,[0,0,3,2])
  h.box(0,-.263,-.079,1.08,.055,.217,M.concrete,0x98876e)
  for(let i=-3;i<=3;i++)h.bar([i*.128,-.235,-.063],[i*.128,.228,-.063],.011,M.metal,0x775544,6)
  for(const v of [-.214,.214])h.box(0,v,-.072,.917,.031,.026,M.metal,0x654f3c)
  const stream=g.child(x-.691,0,0)
  for(let i=0;i<3;i++){
    const u=i*-.071,k=1.155-.14*i
    const col=[0x685340,0x473931,0x867457][i]
    for(const [p,q] of [[[u,.022,-.089],[u,k,-.089]],[[u,k,-.089],[u+.081,k+.065,-.079]],
      [[u+.081,k+.065,-.079],[u+.234,k+.065,-.019]]])stream.bar(p,q,.018,M.metal,col,6)
    stream.bar([u,.146,-.089],[u,.238,-.089],.022,M.metal,0x978556,6)
  }
  stream.box(-.071,.532,-.107,.224,.031,.015,M.metal,0x865d42)
  stream.box(-.052,.031,-.085,.363,.12,.218,M.concrete,0x75685b)
  stream.barrier(-.054,-.093,.39,.205)
}

function overhead(f,lo,hi,off,r){
  const gray=0x4e4137
  for(const a of [lo,hi]){
    f.box(a[0],a[1],a[2],.089,.249,.09,M.wood,gray)
    for(let j=0;j<3;j++)f.bar([a[0]-.051,a[1]+j*.083-.098,a[2]],
      [a[0]+.049,a[1]+j*.083-.098,a[2]],.023,M.tile,0x91886f,5)
  }
  for(let i=0;i<3;i++){
    const at=p=>[p[0],p[1]+i*.083-.098,p[2]]
    f.wire(at(lo),at(hi),off+r(-.034,.05),i===1?.012:.007,0x292720,9)
  }
}

export function westernLane(f,p){
  const {lip,near,far,runs,west}=p
  const [a,b,c]=runs
  const r=rng(42162)
  const ascents=[lip,near,far],bases=[near,far,west]
  for(let i=0;i<runs.length;i++){
    core(f,runs[i])
    shoulders(f,runs[i],ascents[i],true,[.874,.45,1.066][i])
    shoulders(f,runs[i],bases[i],false,.512)
  }
  const face=f.child(lip.x1-.043,lip.y,(lip.z1+lip.z2)/2,-PI/2)
  wall(face,lip.z2-lip.z1+.034,2.947,.171,M.brick,0x876654,34581)
  billWall(face.child(.174,.386,-.016),1.24,1.77,42217)
  // Narrow cheek beside the northern entrance.
  returnWall(f,15.69,lip.x1,road.z2+.045,road.y,2.949,M.brick,0x846853)
  flank(f,a,-1,1.18,M.brick,0x796b58,{flat:true,wide:.367,rand:1273})
  flank(f,a,1,.431,M.block,0x857865,{guard:true,rand:55331})
  flank(f,b,-1,.481,M.block,0x7f7667,{guard:true,rand:12953})
  flank(f,b,1,1.109,M.concrete,0x897d66,{flat:true,wide:.407,rand:859})
  flank(f,c,-1,1.568,M.block,0x78756b,{flat:true,wide:.488,rand:82432})
  flank(f,c,1,.584,M.brick,0x8b6351,{guard:true,rand:2314})
  const left=landing(f,near,-1),right=landing(f,near,1)
  const w=near.z2-near.z1
  home(left,w-.026,3.345,3,7,{number:16,drop:2.64,gable:true})
  building(right,timber,w-.032,4.56,9841)
  const down=landing(f,far,-1),lower=landing(f,far,1)
  const length=far.z2-far.z1
  home(down,length-.031,4.137,2,11,{number:25,drop:3.25,gable:true})
  home(lower,length-.024,4.86,3,0,{number:26,drop:3.38,gable:true})
  shelf(f,a,1,4.383,.44)
  shelf(f,b,-1,4.39,-1.087)
  shelf(f,c,1,4.83,-3.64)
  // The shoulders are real abutments, not rows of floating parapets.
  for(const [q,s,depth,h] of [[a,-1,4.06,1.11],[b,1,4.418,1.02],[c,-1,3.57,1.52]]){
    const x=(s<0?q.x1:q.x2)+s*.317
    const z=.5*(q.z1+q.z2),d=q.z2-q.z1
    const g=f.child(x,q.y+h,z,s*PI/2)
    g.box(0,-2.66,depth/2,d+.005,5.291,depth,M.block,0x675d4d,.84,4)
    g.floor(0,-.011,depth/2,d-.007,depth-.013,M.concrete,0x7e7765)
    const rack=g.child(0,.004,.883)
    curb(rack,d-.008,.941,.209,M.brick,0x875c46,.142)
    for(const u of [-.713,.514])pot(g,u,-.006,.544,.167)
  }
  // A blocked cellar window and a steel kitchen duct are visible on the
  // broad face of the retaining wall, above the lower stair returns.
  const window=f.child(b.x2+.027,far.y,b.z2-1.37,PI/2)
  vent(window,0,2.131)
  const flankWall=f.child(c.x1-.027,west.y,c.z2-1.47,-PI/2)
  wallWeather(flankWall,2.663,3.186,18151,{base:0x78756b,material:M.block,levels:1})
  billWall(flankWall.child(.547,1.063,-.018),.895,1.32,9374)
  // Keep the service run anchored to upper floors, above every head.
  overhead(f,left.at(-.416,4.338,-.038),right.at(1.63,4.228,-.037),.506,r)
  overhead(f,right.at(-2.247,4.228,-.023),down.at(-1.554,4.956,-.02),.873,r)
  overhead(f,down.at(1.514,4.633,-.025),lower.at(-1.564,4.744,-.027),.521,r)
}
