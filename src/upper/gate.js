import { clearSite } from '../live/sites.js'
import { M, PI, cos, floor, tint, rng } from '../math.js'
import { home } from '../house.js'
import { building, register } from '../lots.js'
import { windowBay } from '../facade.js'
import { billWall } from '../handbills.js'
import { lamp, utility } from '../props.js'
import { pot, creeper } from '../plants.js'
import { sprout, fern, litter } from './garden.js'
import { wallWeather } from '../wallWeather.js'
import { curb, wall } from './stone.js'
import tailor from '../trades/tailor.js'
import timber from '../blocks/timber.js'

function end(g,w,h,m,c,id){
  wall(g,w,h,.481,m,c,id)
  if(w>1.4)billWall(g.child(.092,.269,-.016),w*.74,1.92,id)
}

// A louvred service door on a shallow tiled utility block. The broken
// skirts continue round the corner. A short splash channel leads right
// into the kerb, and the ceramic duct turns into a cast iron rain shoe.
function waterworks(f,w){
  const tile=0xaeac96,green=0x48645b
  f.barrier(0,-.052,w,.108)
  f.panel(0,.598,-.017,w,1.21,M.tile,tile,[.51,.57,.927,.89],[0,.2,w/1.36,1.21/1.36])
  f.box(0,1.197,-.051,w,.089,.097,M.tile,green)
  f.box(0,.065,-.047,w,.123,.085,M.block,0x5a574a)
  const x=.68,l=-.493
  f.box(x,1.081,-.082,1.027,2.178,.169,M.metal,0x3e4d49,.954,1)
  f.panel(x,1.077,-.17,.909,2.053,M.metal,0x607975,[.68,.57,.96,.93])
  f.box(x,.027,-.153,1.11,.131,.361,M.concrete,0x726858)
  f.barrier(x,-.167,1.11,.353)
  for(let j=0;j<11;j++){
    const y=.271+.044*j
    f.box(x,y,-.179,.578,.037,.017,M.plain,0x333c33)
    f.face([x-.306,y+.018,-.186],[x+.306,y+.018,-.186],
      [x+.306,y-.009,-.208],[x-.306,y-.009,-.208],M.metal,green)
  }
  for(const y of [.263,1.764])f.bar([x+.468,y,-.184],[x+.468,y+.154,-.184],.017,M.metal,0x6a4831)
  f.box(x-.368,1.083,-.181,.107,.192,.033,M.metal,0x806540)
  f.bar([x-.378,1.087,-.168],[x-.378,1.087,-.247],.014,M.metal,0x927c53,7)
  f.bar([x-.42,1.087,-.239],[x-.259,1.087,-.239],.016,M.metal,0x967c43,7)
  f.barrier(l,-.082,.965,.192)
  f.box(l,1.874,-.062,.918,.654,.156,M.concrete,0x887e68)
  f.panel(l,1.878,-.143,.804,.548,M.plain,0x393a33)
  f.panel(l,1.878,-.148,.786,.526,M.grate,0x867e60,.95,[0,0,1,1.31])
  for(let j=-2;j<=2;j++)f.bar([l+j*.163,1.612,-.161],[l+j*.163,2.159,-.161],.011,M.metal,0x614939,5)
  const pipe=f.child(-1.317,0,-.163)
  pipe.bar([0,.084,0],[0,2.768,0],.047,M.metal,0x716958,8)
  pipe.bar([0,2.767,0],[0,2.843,.178],.049,M.metal,0x6c5a45,8)
  for(const y of [.115,.684,1.331,2.406]){
    pipe.bar([0,y,0],[0,y+.049,0],.058,M.metal,0x674a35)
    pipe.box(0,y+.027,.071,.042,.021,.148,M.metal,0x673c2b)
  }
  pipe.box(0,.069,-.017,.181,.152,.192,M.block,0x645b4a)
  pipe.barrier(0,.01,.201,.255)
  f.w.detail(2,()=>{
    const r=rng(1471)
    for(let j=0;j<9;j++){
      const x=r(-1.082,.055),y=r(.17,1.061),w=r(.005,.016)
      f.face([x-w,y,-.019],[x+w,y-.004,-.019],[x+w*.7,y+w,-.019],[x-w,y+w*.5,-.019],
        M.concrete,0x6b5543,.83)
    }
    for(let j=0;j<15;j++){
      const p=j/14
      const x=l-.429+p*.86
      f.box(x,.013,-.213,.021,.017,.224,M.metal,0x564f43)
    }
    f.box(l,.005,-.213,.907,.019,.238,M.plain,0x34342a)
  })
}

// The wider paving between the main street and the cliff is documented.
// The exact position of this small service building and the back kitchen
// above it are reconstructed from the available gap between the old eaves.
function north(f,w){
  const center=f.child(0,0,.049)
  if(clearSite(center.child(.255,0,.253),4.884,3.744))return center
  wall(center,w,2.963,1.04,M.peel,0x97886f,2819)
  const end=(w*.5-1.742)
  const service=center.child(end,0,-.016)
  waterworks(service,3.357)
  service.box(0,2.492,-.364,3.431,.088,.826,M.concrete,0x766f5c)
  for(let x of [-1.21,1.19])service.bar([x,2.135,-.057],[x,2.464,-.629],.023,M.metal,0x775334)
  lamp(service,.11,2.46,-.431,.131,0)
  billWall(center.child(-end,.174,-.019),2.54,2.144,3254)
  utility(center,-end+1.323,1.33,-.008,.338)
  const room=center.child(.255,0,.253),span=4.884
  register(room,span,3.744,2,-1,'upperService')
  room.box(0,2.246,1.842,span,7.37,3.681,M.brick,0x7e6651,[.54,.451,.966,.94],4)
  room.box(0,3.052,-.099,span+.092,.131,.772,M.concrete,0x695f4d)
  windowBay(room,-.925,4.309,0,1.623,1.503,'steel',true)
  windowBay(room,1.024,4.318,0,1.292,1.457,'wood',false)
  room.box(0,5.937,1.612,span+.27,.114,4.483,M.concrete,0x756e5e)
  room.box(0,6.187,0,span,.407,.17,M.brick,0x7c5e4c)
  room.box(0,6.397,-.021,span+.056,.074,.214,M.concrete,0x9b8c73)
  wallWeather(room.child(0,3.13,0),span,2.731,14657,{material:M.brick,base:0x7c6253,levels:1})
  for(let i=-1;i<=1;i++){
    const x=i*1.137
    room.box(x,3.135,-.104,.142,.121,.752,M.concrete,0x807769)
  }
  pot(room,-1.436,5.994,.39,.172)
  pot(room,.331,5.994,.521,.231)
  // Cement flower bed with a tactile rim of rough, non-matching stones.
  const bed=center.child(-.338,0,-.706)
  curb(bed,2.997,.562,.694,M.block,0x706553)
  bed.barrier(0,.327,3.07,.759)
  bed.box(0,.576,.316,2.759,.045,.417,M.render,0x504936)
  for(let i=-2;i<=2;i++)sprout(bed,.533*i,.599,.311,.481+.13*cos(7.49*i),11)
  fern(bed,-.757,.599,.341,.396,11618)
  fern(bed,.837,.599,.326,.337,6741)
  litter(bed,0,.599,.304,2.587,.311,16135,53)
  creeper(room,-1.614,6.443,.061,1.083)
  const weather=center.child(.327,.314,-.021)
  weather.wire([-3.96,1.844,0],[2.66,2.372,0],.53,.008,0x433b2f)
  weather.wire([-2.47,2.519,0],[3.075,2.316,-.03],.263,.013,0x39362a)
  return center
}

// A covered lean-to over the back doors of the tailor and the timber
// house. The sheet gutters into a painted cast corner with stone brackets.
function south(f,w){
  const g=f.child(0,0,.051)
  wall(g,w,2.863,1.074,M.brick,0x836451,12974)
  const left=-(w*.5-2.36)
  windowBay(g,left,1.64,0,1.317,.987,'wood',true)
  g.barrier(left,-.217,1.678,.498)
  const length=5.391,shed=g.child(1.194,0,0),half=length*.5
  for(const x of [-half+.22,half-.197]){
    shed.box(x,1.279,-.849,.113,2.571,.113,M.wood,0x58402d)
    shed.box(x,.112,-.849,.18,.244,.174,M.stone,0x847a68)
    shed.barrier(x,-.848,.197,.204)
    shed.bar([x,1.972,-.847],[x+Math.sign(x)*-.452,2.414,-.847],.038,M.wood,0x5f4734)
  }
  shed.box(0,2.468,-.849,length,.126,.115,M.wood,0x553b24)
  shed.box(0,2.702,-.063,length,.114,.124,M.wood,0x69543d)
  const at=(x,t,u=0)=>[x,2.821-t*.358+u,-t*1.155]
  for(let i=-3;i<=3;i++){
    const x=i*.829
    shed.bar(at(x,.018,-.068),at(x,.995,-.053),.048,M.wood,0x734e37,5)
  }
  const n=89,step=length/n
  for(let i=0;i<n;i++){
    const u=i*step-half,v=u+step
    const d=i%2?.014:-.009,e=i%2?-.009:.014
    const col=i<21||i>84?0x7e5e4d:i<49?0x857f6f:0x68756e
    shed.face(at(u,0,d),at(v,0,e),at(v,1,e),at(u,1,d),M.metal,col,[.69,.718,1.015,.979])
  }
  const p=shed.at(-half,0,-1.155),q=shed.at(half,0,0)
  f.w.shelters.push({x1:p[0],x2:q[0],z1:p[2],z2:q[2],y:f.y+2.78,
    edge:[shed.at(...at(-half,1)),shed.at(...at(half,1))]})
  lamp(shed,1.117,2.461,-.829,.111,1)
  billWall(shed.child(-1.645,.252,-.011),1.116,1.853,536713)
  const shutters=shed.child(.411,0,0)
  shutters.box(0,1.191,-.054,1.548,2.349,.132,M.wood,0x45392e)
  for(let i=-4;i<=4;i++){
    const x=i*.153
    shutters.box(x,1.169,-.128,.146,2.19,.051,M.plank,tint(0x795438,.88+.18*cos(i*3.71)))
  }
  for(let y of [.338,1.136,1.994])shutters.box(0,y,-.174,1.455,.081,.062,M.wood,0x634c33)
  shutters.box(0,.035,-.183,1.713,.154,.419,M.block,0x6e685a)
  shutters.barrier(0,-.179,1.717,.439)
  for(let x of [-.144,.166]){
    shutters.box(x,1.022,-.205,.116,.126,.025,M.metal,0x957452)
    shutters.bar([x,1.04,-.232],[x,.934,-.241],.011,M.metal,0x52473a,6)
  }
  const e=g.child(w/2-1.358,0,0)
  utility(e,.473,.893,-.009,.365)
  e.wire([.496,1.005,-.047],[.654,2.813,-.068],.265,.012,0x493f38)
  e.box(-.053,.026,-.432,.368,.091,.369,M.stone,0x8b7861)
  e.barrier(-.053,-.432,.371,.369)
  pot(e,-.053,.0715,-.432,.165)
  return g
}

export function crossStreet(f,p){
  const {a,b,gate}=p,{x1,x2,z1,z2,y}=gate
  const w=x2-x1
  const length=7.64,z=a.z2-length*.5
  const key=1004161+3*16487+floor((a.x1+100)*78311)-210749+1193611
  building(f.child(a.x1-.048,y,z,-PI/2),tailor,length-.01,4.9432,key)
  const face=b.z2-7.974
  building(f.child(x1+.048,y,face+3.987,PI/2),timber,7.964,4.98662,953137)
  const after=(z1+z2)*.5+(.5+.089)*8.2+.052
  home(f.child(b.x1-.048,y,(b.z2+after)/2,-PI/2),b.z2-after-.018,3.94,4,7,
    {drop:2.54,number:31,gable:true})
  const centre=(x1+x2)/2
  const n=north(f.child(centre,y,z1,PI),w)
  const s=south(f.child(centre,y,z2),w)
  for(const [x,side,bottom] of [[x1,1,face],[x2,-1,a.z2-length]]){
    const cap=(from,to,high,material,c,seed)=>{
      const g=f.child(x+side*.043,y,(from+to)/2,side*PI/2)
      end(g,to-from+.014,high,material,c,seed)
    }
    cap(a.z1,z1,2.934,M.peel,0x98886f,11682+side)
    cap(z2,bottom,2.831,side===1?M.brick:M.peel,0x827361,19142+side)
  }
  // Cross the lane on two offset porcelain cleats. The hangers stay
  // outside the corrugated return and clear of the service door lintel.
  const cleat=(face,x,y)=>{
    const g=face.child(x,y,-.021)
    g.box(0,0,-.017,.063,.162,.066,M.metal,0x554939)
    g.bar([0,0,0],[0,0,-.156],.017,M.metal,0x554939,5)
    g.bar([0,0,-.069],[0,0,-.131],.036,M.tile,0xa09379,7,.035,1)
    return g.at(0,0,-.108)
  }
  for(const [x,t,v] of [[3.371,-4.326,.465],[-3.718,4.689,.286]]){
    const a=cleat(n,x,2.736),b=cleat(s,t,2.68)
    f.wire(a,b,v,.011,0x272621)
    if(x>0)f.wire([a[0],a[1]-.023,a[2]],[b[0],b[1]-.026,b[2]],.332,.008,0x48392d)
  }
}
