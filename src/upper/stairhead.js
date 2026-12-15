import { M, PI, sin, cos, rng, tint } from '../math.js'
import { fig } from '../plants.js'
import { railing, utility } from '../props.js'
import { parasol } from '../marketCanopy.js'
import { press } from '../quarters/papers/press.js'
import { billWall } from '../handbills.js'
import { wallWeather } from '../wallWeather.js'
import { core, flank, curb, wall, shoulders } from './stone.js'
import { streetEnamel } from '../streetEnamel.js'
import { sprout, fern, litter } from './garden.js'
import { papersX, road } from './plan.js'

// In the reverse photograph the red brick cheek is low enough to see
// the tree roots and the repairs on the concrete beyond it. Its end pier
// turns downhill. The vertical price board on the opposite corner stays
// visible from the uppermost step.
function planter(f,q){
  const {x1,z2}=q,h=.786
  const front=f.child((-4.4+x1)/2,0,z2-.043,PI)
  curb(front,x1+4.4,h+.11,.269,M.brick,0x935940)
  const side=f.child(x1-.029,0,(q.z1+z2)*.5,-PI/2)
  const len=z2-q.z1
  curb(side,len,.943,.309,M.brick,0x995e45)
  wallWeather(side,len-.15,.86,6980,{material:M.brick,base:0x975c43})
  f.box(x1-.214,.467,z2-.235,.39,.948,.384,M.brick,0x864d38)
  f.barrier(x1-.213,z2-.228,.465,.456)
  f.box(x1-.213,.983,z2-.228,.461,.108,.452,M.stone,0xa08f73)
  f.box(-1.136,h-1.98,-5.166,3.268,3.954,2.718,M.block,0x53483c,.74,4)
  f.floor(-1.136,h,-5.16725,3.268,2.7175,M.render,0x493c2e,.71)
  f.box(-3.442,.048,-4.232,1.646,1.411,1.107,M.block,0x7e7461,.73,4)
  const r=rng(45927)
  f.w.detail(1,()=>{
    // Inset stretcher faces and occasional pale closing bricks interrupt
    // the long manufactured-brick courses at the corner.
    for(let j=0;j<11;j++){
      for(let i=-6;i<=6;i++){
        const x=(i+(j%2)*.5)*.246,y=.035+j*.0758
        if(r()<.52||Math.abs(x)+.116>len*.5-.014)continue
        const c=tint(r()<.087?0x92705b:0x92523a,r(.81,1.16))
        side.box(x,y,-.002,.231,.064,.013,M.concrete,c,.87,1)
      }
    }
    for(let i=0;i<49;i++){
      const x=r(-2.65,.052),z=r(-6.398,-3.98)
      const g=f.child(x,h+.005,z,r(0,PI))
      if(i%3===2)g.floor(0,.001,.012,.048,.117,M.leaf,tint(0x977743,r(.76,1.23)),.86,[0,0,1,1])
      else g.box(0,.002,0,r(.041,.124),r(.016,.047),r(.034,.082),M.stone,tint(0x776653,r(.76,1.13)),.76,4)
    }
  })
  for(const [x,z,k] of [[-.19,-5.72,.7],[-2.26,-4.41,.51],[-1.12,-3.96,.46],[.014,-5.12,.5]]){
    sprout(f,x,h,z,k,11)
  }
  fern(f,-2.54,h,-4.156,.46,11491)
  fern(f.child(.207,h,-4.165,2.428),0,0,0,.352,9412)
  litter(f,-1.113,h,-5.196,2.987,2.429,11643,186)
  fig(f.child(-1.361,h,-5.516),6.77,.77)
}

// A tied shade on the low cheek and a short stair stool on the high side
// are visible in the uphill view of the old entrance. The two pairs of
// stool feet differ by one riser so both pairs meet real tread surfaces.
function rest(f,q){
  const run=(q.z2-q.z1)/q.count,rise=q.drop/q.count
  const x=q.x1-.184,z=q.z1+3.372*run,h=q.y+.884-3.372*rise
  const p=f.child(x,h,z,.135),w=1.114
  p.bar([0,-.114,0],[0,1.337,0],.022,M.metal,0x6f6554,7,.02)
  p.bar([0,1.334,0],[0,2.312,0],.018,M.metal,0x787364,8,.016)
  p.bar([0,1.116,0],[0,1.334,0],.026,M.metal,0x736853,7)
  p.bar([0,-.034,0],[0,.114,0],.049,M.metal,0x574933,7,.038,1)
  for(const i of [-1,1]){
    p.bar([0,.314,0],[0,-.082,.218*i],.011,M.metal,0x77563d,5)
    p.bar([0,.041*i+.299,0],[0,.041*i+.345,0],.031,M.metal,0x604435,7)
  }
  const stand={landing:27,width:w,height:.159,canopy:0xae4e24}
  parasol(p.child(w*.24,0,-.273),stand,true)
  f.w.shelters.push({x1:x-.839,x2:x+.839,z1:z-.839,z2:z+.839,y:h+1.863,
    edge:[p.at(-.425,1.755,-1.042),p.at(.425,1.738,-1.042)]})

  const seat=f.child(q.x2-.376,q.y-3*rise,q.z1+3*run,PI/2)
  const col=0x714829
  seat.barrier(0,0,.523,.454)
  const top=.467
  for(let i=-1;i<=1;i++)seat.box(0,top,.119*i,.516,.046,.116,M.wood,tint(0x926642,1+.081*i))
  for(const s of [-1,1]){
    const a=s*.165,level=s<0?-.019:rise-.019
    seat.box(a,top-.054,0,.067,.061,.329,M.wood,col)
    for(const t of [-1,1]){
      seat.bar([a*1.169,level,t*.152],[a,top-.048,t*.114],.038,M.wood,col,4,.041)
      seat.box(a,top+.023,t*.11,.021,.003,.023,M.plank,0x634831)
    }
    seat.box(a*1.108,.3,0,.043,.058,.254,M.wood,tint(col,1.042))
  }
  seat.box(0,.302,0,.386,.041,.046,M.wood,0x8b6241)
  seat.w.detail(2,()=>{
    const paper=seat.child(.073,top+.024,.014,.124)
    for(let j=0;j<4;j++)paper.box(0,.003+.003*j,.003*j,.226,.003,.168,M.plain,0xb5a88a)
    paper.floor(0,.014,0,.222,.162,M.sticker,0xffffff,.994,press(f.w,2))
  })
}

function serviceFace(f,q){
  // Downspout turning into a rain shoe against the high wall. Its clips
  // and wire stand off the plaster. The bend returns into a bed joint.
  const g=f.child(q.x2+.027,0,(q.z1+q.z2)/2,PI/2)
  const gable=(q.z2-q.z1)/2
  const x=-gable+.318
  const line=[[x,.367,-.157],[x,.523,-.094],[x,3.982,-.094],[x,4.069,.114]]
  for(let i=1;i<line.length;i++)g.bar(line[i-1],line[i],.047,M.metal,0x807762,8)
  for(const y of [.572,1.731,3.514]){
    g.bar([x,y,-.094],[x,y+.057,-.094],.057,M.metal,0x634d38,9)
    g.box(x,y+.029,-.048,.028,.026,.107,M.metal,0x5a4635)
    for(const s of [-1,1])g.box(x+s*.054,y+.016,-.011,.075,.029,.023,M.metal,0x705240)
  }
  g.box(x,.355,-.119,.17,.109,.234,M.stone,0x715d47)
  g.barrier(x,-.117,.18,.198)
  billWall(g.child(-.653,.81,-.018),.736,1.81,61357)
  // The street plate faces the head of the flight from 较场口, on plain
  // render between the bills and the riser pipe, about 2.6 m above the
  // landing in front. The service pair runs under the ledge, above it.
  streetEnamel(g.child(.3,1.18,0),'十八梯','wall')
  g.wire([-gable,3.928,-.02],[gable,3.979,-.02],.047,.011,0x363128)
  g.wire([-gable,3.946,-.032],[gable,3.994,-.031],.032,.008,0x534530)
  wallWeather(g.child(0,1.77,0),2*gable-.09,2.288,1581,{material:M.peel,base:0xb4a280,levels:1})
  // Upper concrete ledge and the old bracket below it.
  g.box(0,4.163,-.228,2*gable+.013,.118,.533,M.concrete,0x746c61)
  for(const u of [-1.11,.34]){
    g.bar([u,3.803,-.021],[u,4.116,-.403],.018,M.metal,0x674232,4)
    g.box(u,4.095,-.247,.05,.032,.48,M.metal,0x4b3e31)
  }
}

function branchEnd(f,p){
  const {east,book,branch}=p
  core(f,branch)
  flank(f,branch,-1,.436,M.block,0x736b57,{guard:true,wide:.338,rand:9153})
  flank(f,branch,1,.986,M.brick,0x8e6a51,{flat:true,wide:.51,rand:1578})
  shoulders(f,branch,book,true,.392)
  const edge=road.x1,width=east.x1-edge
  const rail=f.child((east.x1+edge)/2,road.y,book.z2+.098)
  railing(rail,0,.392,0,width-.097,.748,0x384538)
  // Stone backs retain the house beds. There is no shaft behind the rail.
  const d=east.z1-book.z2
  const rear=f.child((edge+east.x1)/2,.014,book.z2+d/2)
  rear.box(0,-1.19,0,width+.128,3.404,d+.219,M.block,0x726a5d,.9,4)
  rear.floor(0,.519,0,width-.09,d-.089,M.render,0x564636,.75)
  for(let i=0;i<6;i++)sprout(rear,(i-2.5)*.473,.52,.733*cos(i*3.21),.56+.15*sin(i),9)
  const gap=book.z2-(road.z1+east.x2-east.x1+2.32)
  const shoulder=f.child(edge-.036,road.y,book.z2-gap/2,-PI/2)
  wall(shoulder,gap+.062,2.77,.403,M.brick,0x796c5a,488)
  const q=f.child(east.x2+.042,road.y,(book.z2+book.z1)/2,PI/2)
  wall(q,book.z2-book.z1+.014,2.181,1.916,M.peel,0x9a8a68,1521)
  billWall(q.child(-.57,.318,-.011),1.18,1.682,629)
  utility(q,.893,1.12,-.01,.28)
  // Between the short return and the small grocery. The retaining wall
  // continues the brick pier rather than leaving a slit into the back yard.
  const a=east.x2,b=-14.438
  const pier=f.child((a+b)/2,road.y,road.z2+.022)
  wall(pier,b-a+.008,2.227,.21,M.brick,0x856350,6293)
  pier.barrier(0,.034,b-a+.01,.264)
  pier.box(0,2.24,.124,b-a+.027,.074,.363,M.concrete,0x8c8276)
  const joint=f.child(-7.35,road.y,road.z2+.079)
  joint.box(0,2.346,.436,.256,6.092,.832,M.brick,0x726451,.76,4)
  joint.bar([0,-.017,-.039],[0,5.694,-.039],.048,M.metal,0x695646,9)
}

// The return of the old noodle counter was visible from above. Leave
// a recess wide enough for someone to turn past it, with the stair cheek
// terminating against a short, weathered retaining wall behind the viewer.
function shopReturn(f,main,corner,entry){
  const {x1,x2,z1,z2}=corner
  const w=x2-main.x2,d=z2-z1
  const rear=f.child((main.x2+x2)/2,0,z1-.037,PI)
  wall(rear,w+.015,1.811,.255,M.block,0x7a7466,131)
  const end=f.child(x2+.021,0,(z1+z2)/2,PI/2)
  wall(end,d+.08,2.668,.421,M.peel,0x837959,6152)
  utility(end,.339,.911,.001,.327)
  f.box(7.151,2.274,-9.411,.146,4.055,2.505,M.brick,0x775446,.88,4)
  const joint=f.child(x1-.037,0,(z1+z2)/2,-PI/2)
  curb(joint,d+.058,.924,.352,M.brick,0x985942)
  joint.box(0,-.331,1.756,d+.023,2.221,3.16,M.block,0x6e6150)
  joint.floor(0,.786,1.796,d,2.997,M.render,0x493c2e,.71)
  for(const z of [.591,1.086,1.518,2.56])sprout(joint,.322*cos(z*7.3),.786,z,.513+.19*sin(z*4.3),11)
  fern(joint.child(-.417,.786,2.251,2.832),0,0,0,.416,16542)
  litter(joint,0,.786,1.773,d-.136,2.814,53512,106)
  f.box(entry.x2+.234,.116,entry.z2-.103,.448,.238,.241,M.block,0x756b59)
}

export function stairhead(f,p){
  const {neck,corner,main}=p
  core(f,main)
  flank(f,main,-1,.884,M.brick,0x975d43,{wide:.305,rand:45672})
  flank(f,main,1,2.475,M.peel,0xb4a280,{flat:true,wide:.777,rand:993})
  serviceFace(f,main)
  rest(f,main)
  shopReturn(f,main,corner,p.entry)
  planter(f,neck)
  const x=papersX+2.2,w=main.x1-x
  const ledge=f.child(x+w/2,road.y,road.z2+.052)
  ledge.box(-w/2-.058,.206,.112,.242,.517,.313,M.block,0x756c5b)
  ledge.box(-w/2-.058,.473,.093,.271,.061,.348,M.concrete,0x86785e)
  curb(ledge,w,.657,.271,M.brick,0x8b5946,4.198)
  railing(ledge,0,.657,.121,w-.12,.489,0x414a40)
  ledge.box(-.134,-2.12,1.288,w-.483,3.902,2.302,M.block,0x766958,.79,4)
  ledge.floor(-.134,-.162,1.288,w-.502,2.31,M.render,0x564a38,.79)
  for(let i=0;i<5;i++)sprout(ledge,(i-2)*.57,-.157,.561+.28*i,.77,8)
  f.barrier(.669,-10.427,.39,.607)
  branchEnd(f,p)
}
