import { M, rust, ink, sin, cos, steel, PI, plus, tint } from "./math.js"

function railing(f,x,y,z,width,h=.93,c=0x555c50){
  const n=Math.ceil(width/1.23)
  for(let i=0;i<=n;i++)f.box(x+width*i/n-width/2,y+h*.5,z,.048,h,.053,M.metal,c)
  for(let ty of [.13,h])f.box(x,y+ty,z,width+.05,.045,.05,M.metal,c)
  f.w.detail(1,()=>{
    let m=Math.ceil(width/.153)
    for(let i=1;i<m;i++)f.box(x+width*i/m-width/2,y+h*.57,z,.013,h-.12,.019,M.metal,c,1,6)
  })
}
function air(f,x,y,z=0){
  const w=f.w,r=w.random,c=w.pick([0xc2bda3,0xa5997f,0xd0c9ad,0xaca388])
  f.box(x,y,z-.21,.85,.56,.38,M.metal,c)
  w.detail(1,()=>{
    for(const t of [-.31,.31]){
      f.box(x+t,y-.305,z-.27,.042,.052,.59,M.metal,rust)
      f.bar([x+t,y-.74,z-.02],[x+t,y-.32,z-.43],.026,M.metal,rust,4)
    }
    f.bar([x-.109,y,z-.402],[x-.109,y,z-.424],.233,M.plain,0x322f2e,16,.233,1)
    f.panel(x-.11,y,z-.429,.49,.48,M.grate,0xb4b3a2,.9,[0,0,1,2])
    f.panel(x+.277,y+.15,z-.414,.154,.07,M.metal,0x345675)
    f.panel(x+.24,y,z-.412,.009,.53,M.plain,0x695646)
    // Units are hung as close as 0.2 m to the end of a wall. The insulated
    // pair and the cable enter just past the valve side, never beyond it.
    f.wire([x+.4,y-.05,z-.22],[x+.52,y-.04,z],r(.18,.47),.029,0xb6ad8f,7)
    f.wire([x+.39,y-.12,z-.05],[x+.55,y-.78,z],.28,.009,ink,5)
    f.bar([x+.52,y-.66,z-.03],[x+.49,y-r(1.42,3.1),z-.095],.014,M.metal,0xafa483,4)
  })
}
function stool(f,x,y,z,s=.3,plastic=false){
  const c=plastic?0xb52f1c:0x825636,h=s*1.21,a=s*.36
  f.box(x,y+h,z,s,.042,s*.96,plastic?M.metal:M.wood,c)
  for(let i of [-1,1])for(let j of [-1,1])
    f.bar([x+i*a*1.18,y,z+j*a*1.18],[x+i*a,y+h,z+j*a],s*.088,M.wood,c,4,s*.106)
  for(let j of [-1,1]){
    f.box(x,y+h*.33,z+j*a,s*.81,.035,.029,M.wood,c,1,6)
    f.box(x+j*a,y+h*.46,z,.038,.032,s*.8,M.wood,c,1,6)
  }
}
function table(f,x,y,z,width=.92,depth=.72){
  const c=0x69442e
  f.box(x,y+.731,z,width,.055,depth,M.wood,0x986c48)
  for(let i of [-1,1]){
    for(let j of [-1,1])f.box(x+i*(width*.5-.064),y+.346,z+j*(depth*.5-.053),.063,.704,.065,M.wood,c,1,6)
    f.box(x,y+.678,z+i*(depth*.5-.053),width-.068,.097,.052,M.wood,c)
  }
  for(let i of [-1,1]){
    let z1=z+depth*i*.234
    f.bar([x+.16,y+.76,z1],[x+.16,y+.832,z1],.039,M.tile,0xd8d5bc,8,.096)
    f.bar([x+.16,y+.808,z1],[x+.16,y+.825,z1],.082,M.concrete,0x908d79,8,.09,1)
    f.bar([x+.16,y+.814,z1],[x+.16,y+.821,z1],.092,M.plain,0x305686,8)
  }
  f.bar([x-.265,y+.76,z],[x-.265,y+.95,z],.056,M.metal,0x963d21,8,.067)
  for(let k=0;k<8;k++){
    let q=.048*sin(k*2.4)
    f.bar([x-.265+q*.5,y+.84,z+.04*cos(k*2.4)],[x-.265+q*1.26,y+1.054+.02*sin(k),z+.059*cos(k*2.4)],.005,M.wood,0xc4935e,3)
  }
}
function tub(f,x,y,z,radius=.174){
  f.barrier(x,z,2*radius,2*radius)
  const c=f.w.pick([0xa0291f,0xb33d27,0x407b7c,0x8e4433,0xbd4935])
  let h=radius*1.58
  f.bar([x,y,z],[x,y+h,z],radius*.79,M.metal,c,11,radius)
  f.bar([x,y+h-.019,z],[x,y+h,z],radius*1.034,M.metal,c,11)
  f.bar([x,y+h-.035,z],[x,y+h-.034,z],radius*.976,M.glass,0x211913,11,radius*.98,1)
  f.wire([x-radius,y+h*.9,z],[x+radius,y+h*.9,z],-h*.76,.006,steel,8)
}
function utility(f,x,y,z,width=.36){
  const h=width*1.32
  f.barrier(x,z-.11,width,.22)
  f.box(x,y,z-.095,width,h,.17,M.metal,0xcba248)
  f.panel(x,y,z-.184,width*.87,h*.84,M.metal,0xc78b33)
  f.panel(x,y+.083,z-.188,width*.62,.075,M.mesh,0x372e29)
  for(let t of [-1,1])f.bar([x+t*.11,y-h*.5,z-.084],[x+t*.11,0,z-.084],.024,M.metal,0x9d7f43,5)
  f.box(x-.11,y-.082,z-.201,.026,.069,.032,M.metal,steel)
}
// A crossing pier is hidden behind the house front built over it, so its
// meter box hangs on that front. A shop is glazed across the middle 80.5 %
// of its front, so the box goes on the wall beyond the frame post, at the
// end away from the downpipe. A plain house front keeps its door, window
// and couplets clear and gets no box.
function pierMeter(f,x,y,z){
  const [px,,pz]=f.at(x,0,z)
  const host=f.w.mapBlocks?.find(b=>px>b.x1-.05&&px<b.x2+.05&&pz>b.z1-.05&&pz<b.z2+.4)
  const turn=host&&host.door[3]-f.a
  if(!host||Math.abs(sin(turn))>.02||cos(turn)<0)return utility(f,x,y,z)
  if(host.trade<0)return
  const width=host.x2-host.x1,inner=width*.4025+.09,outer=width*.5-.025
  if(outer-inner<.3)return
  utility(f.w.root.child(...host.door),-(inner+outer)/2,y+f.y-host.door[1],-.012,Math.min(.36,outer-inner-.05))
}
import { canopy } from './awning.js'
function awning(f,width,drop=1.14,choice=0,h=2.94){
  const w=f.w,r=w.random
  // Save the footprint and actual lip of the canopy for shelter and runoff.
  const lip=h-drop*.31
  const a=f.at(-width*.5,0,-drop),b=f.at(width*.5,0,0)
  const roofs=w.shelters??=[]
  roofs.push({x1:Math.min(a[0],b[0]),x2:Math.max(a[0],b[0]),
    z1:Math.min(a[2],b[2]),z2:Math.max(a[2],b[2]),y:f.y+h,
    edge:[f.at(-width*.49,lip-.17,-drop-.023),f.at(width*.49,lip-.17,-drop-.023)]})
  // Keep one legacy cut per 19 cm so added stitches do not move a shop.
  const cuts=Array.from({length:Math.ceil(width/.19)},()=>r(-.196,-.124))
  canopy(f,width,drop,h,choice,cuts)
}
import { oldPole } from './poles.js'
function pole(f,height=7.1,index,side){
  // Keep street layout deterministic as the individual pole notices change.
  f.barrier(0,0,.28,.28)
  for(let i=0;i<3;i++)f.w.random()
  return oldPole(f,height,index,side)
}
function lamp(f,x,y,z,drop=.32,warm=1){
  const c=warm?0xffbf71:0xcff4e4
  f.bar([x,y,z],[x,y-drop,z],.012,M.metal,ink,4)
  f.bar([x,y-drop,z],[x,y-drop-.076,z],.046,M.metal,0x473e2e,7)
  f.bar([x,y-drop-.06,z],[x,y-drop-.116,z],.05,M.metal,0x626451,9,.133)
  f.bar([x,y-drop-.12,z],[x,y-drop-.194,z],.043,M.light,c,8,.035,1,1.84)
  f.lamp(x,y-drop-.23,z,warm,1.6)
}

export { railing, air, stool, table, tub, utility, pierMeter, awning, pole, lamp }
