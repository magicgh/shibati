import { trades } from "./facade.js"
import { min, max, M, PI, ink, clamp, tint, steel, hypot, sin, cos } from "./math.js"
import { noodles } from "./interiorNoodles.js"
import { tea } from "./interiorTea.js"
import { home } from "./interiorHome.js"
import { supplies } from "./interiorSupplies.js"
import { hotpot } from "./interiorHotpot.js"
import { repairedTiles, plasterEdge } from "./interiorWear.js"

const decor={
  noodles:[M.tile,0xa69c87,0xd4c8a8,M.tile,0x699183],
  tea:[M.concrete,0x9b9181,0xc5ae87,M.plank,0x774d33],
  hotpot:[M.concrete,0x8c8171,0xc6b697,M.tile,0xa3a98e],
  supplies:[M.tile,0xb5ac99,0xddd2ad,M.render,0x73918a],
  home:[M.concrete,0x958879,0xcdb99b,M.plank,0x79563c]
}

function wall(p,width,kind){
  const [, ,base,m,col]=decor[kind]
  const tiled=kind==='noodles',h=tiled?1.574:1.046
  const n=Math.ceil(width/.79)
  const offset=sin(p.x*.711+p.z*.792),v=cos(.434*p.z+.615*p.x)
  const k=4.47+offset*.83
  for(let i=0;i<n;i++){
    let x=width*((i+.5)/n-.5)
    const u=offset+(x-.5*width/n)/k
    p.panel(x,h/2,-.012,width/n,h,m,col,[.64,.64,.97,.97])
    p.panel(x,h+.442,0,width/n,.884,M.render,base,1,[u,v,width/n/k,.884/k])
    p.panel(x,(h+.884+3.034)/2,0,width/n,3.034-h-.884,M.render,base,[1,1,.68,.68],[u,v+.884/k,width/n/k,(3.034-h-.884)/k])
  }
  p.box(0,.062,-.017,width,.121,.037,M.wood,0x453b31,.85,5)
  p.box(0,h,-.021,width,.035,.039,tiled?M.plain:M.wood,tiled?0x416d66:0x63472f,.91,1)
  p.w.detail(2,()=>{
    if(tiled)repairedTiles(p,width,h,col)
    plasterEdge(p,width,h,base)
  })
}

function roomShell(f,width,a,d,kind){
  const wood=kind==='tea'||kind==='home'
  wall(f.child(0,0,d),a*2+.02,kind)
  for(let t of [-1,1]){
    const l=f.child(t*a,0,d/2,t*PI/2)
    wall(l,d,kind)
    f.box(t*(width/2-.116),1.562,.014,.244,3.184,.296,M.wood,wood?0x4d3523:0x5c493a)
    f.barrier(t*(width/2-.126),.021,.257,.321)
    f.box(t*(a-.049),1.483,d-.055,.093,2.967,.101,M.wood,0x634831,.88,1)
  }
  f.panel(0,2.763,0,width,.94,M.plank,0x5d412b)
  f.box(0,2.335,0,width,.145,.254,M.wood,0x483220)
  f.box(0,.014,-.075,width-.347,.038,.16,M.stone,0x98866f)
  for(let i=0;i<5;i++){
    const z=(i+.5)*d/5
    f.floor(0,2.97,z,width,d/5,wood?M.plank:M.render,wood?0x745239:0xaaa083,.81)
    if(wood||i%2===0)f.box(0,2.897,z,width,.148,.125,M.wood,0x4f3726,.87,2)
  }
  // Entry wiring, old porcelain insulators and a surface-mounted switch.
  const p=f.child(a-.054,0,.365,PI/2)
  p.bar([0,1.353,0],[0,2.64,0],.008,M.plain,ink,4)
  p.box(0,1.356,-.007,.082,.095,.041,M.plain,0xc5b690)
  p.box(0,1.366,-.031,.029,.048,.016,M.plain,ink)
  p.wire([0,2.641,0],[-d+.48,2.681,0],.236,.008,ink,11)
  f.wire([a-.061,2.63,.355],[-a+.094,2.811,.271],.163,.009,ink,11)
  if(kind==='home')return
  for(let t of [-1,1]){
    // The folded-up shop fronts stay behind their own collision footprints.
    const x=t*(a-.245)
    f.barrier(x,.142,.264,.57)
    const g=f.child(x,0,.111)
    if(wood){
      for(let j=-1;j<=1;j++){
        g.box(j*.054,1.107,.01,.049,2.192,.489,M.plank,j?0x704b32:0x63452c)
        for(let y of [.297,1.4,1.96])g.box(j*.054,y,-.235,.05,.066,.031,M.wood,0x4b3422)
      }
    }else{
      g.box(0,1.118,.029,.168,2.214,.345,M.shutter,0x787364)
      for(let j=-1;j<=1;j++)g.box(j*.073,1.113,-.152,.019,2.19,.067,M.metal,0x574f42)
      g.box(0,.794,-.182,.114,.16,.024,M.metal,0x6f614b)
      g.box(0,.798,-.201,.134,.043,.046,M.metal,0x7a6951)
      for(let y of [1.229,1.262,1.472]){
        g.panel(-t*.039,y,-.189,.051,.028+.013*sin(37*y),M.cloth,0xbbae87)
      }
    }
  }
  if(!wood)f.box(0,2.479,.273,2*a-.224,.299,.287,M.shutter,0x817a67)
}

// Fine floor subdivision interpolates the baked pools of light. Shade the foot
// of each cabinet and the damp edges of the room using the collision footprints.
function floor(f,a,d,kind,obstacles){
  const [mat,col]=decor[kind]
  const nx=Math.ceil(2*a/.254),nz=Math.ceil(d/.254)
  const w=2*a/nx,h=(d+.02)/nz
  const shade=(x,z)=>{
    let edge=min(a-Math.abs(x),d-z)
    const [u,,v]=f.at(x,0,z)
    for(let box of obstacles){
      let r=hypot(max(box.x1-u,0,u-box.x2),max(box.z1-v,0,v-box.z2))
      edge=min(edge,r+.047)
    }
    return .56+.44*clamp(edge/.378)
  }
  const grid=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>shade(i*w-a,j*h-.02)))
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const row=grid[j],next=grid[j+1]
    f.floor((i+.5)*w-a,.009,(j+.5)*h-.02,w,h,mat,col,[row[i],row[i+1],next[i+1],next[i]])
  }
  if(mat===M.tile)f.w.detail(2,()=>repairedTiles(f,2*a,d,col,true))
}

function canteen(f,width,depth,dry=false,kind=dry?'supplies':'noodles'){
  const w=f.w,a=width/2-.084,d=depth-.14
  const left=f.at(-a+.136,0,-.155),right=f.at(a-.136,0,d-.09)
  w.patch(left[0],right[0],min(left[2],right[2]),max(left[2],right[2]),f.y,0,0,'十八梯')
  const rooms=w.interiors??=[]
  rooms.push({...w.patches.at(-1),kind,type:kind,pos:f.at(0,0,0),angle:f.a,width,depth})
  const index=w.solids.length
  roomShell(f,width,a,d,kind)
  const furnish={noodles,tea,home,supplies,hotpot}[kind]
  w.detail(1,()=>furnish(f,a,d))
  floor(f,a,d,kind,w.solids.slice(index))
}
function advertisement(f,width,y,trade,tall=false){
  const [word,c,fg]=trade===18?["老灶火锅",0x882716,0xefd298]:trades[trade]
  const horizontal=width-randomBoardGap(width)
  function randomBoardGap(d){return min(.54,d*.12)}
  if(!tall){
    const h=clamp(horizontal/4.55,.47,.82)
    f.box(0,y,-.16,horizontal,h,.207,M.metal,tint(c,.63),.96,1)
    f.sign(0,y,-.269,horizontal-.04,h-.042,word,c,fg,'shop',.086)
    return
  }
  const front=f.child(width*.36,y+.24,-.62,PI/2)
  for(let d of [-1,1])front.box(0,d*.84,0,1.24,.042,.06,M.metal,steel)
  front.box(0,0,0,.695,1.9,.15,M.metal,0x45392b)
  for(let a of [0,PI]){
    let g=front.child(0,0,0,a)
    g.sign(0,0,-.079,.658,1.84,word,c,fg,'vertical',.26)
  }
  front.lamp(0,-.6,0,1,.22,1.9)
}

export { canteen, advertisement }
