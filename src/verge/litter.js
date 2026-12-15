import {M, PI, TAU, cos, sin, rng, tint} from '../math.js'
import {folded,packet,carrier} from './litterFold.js'
import {crease} from './litterShade.js'
import {rind,cane,melon} from './litterFruit.js'
import {cup,ticket,carton,sleeve} from './litterGoods.js'
import {tie,wire,thread,stick,twist,china} from './litterSweep.js'
import {greens,scallion,garlic,tea,peel} from './litterGreens.js'
import {foam,bottle} from './litterBulk.js'

const discarded={cup,ticket,crate:carton,sleeve,tie,wire,thread,stick,twist,china,greens,scallion,garlic,tea}

// Coordinates for an individual fragment are in millimetres, in its own
// rotated plane. Project only after rotating back to the site's local axes.
function plane(site,x,z,yaw){
  const c=cos(yaw),s=sin(yaw)
  return (u,v,h=.8)=>{
    const X=(x+u*c+v*s)*.001,Z=(z-u*s+v*c)*.001
    return site.project?site.project(X,Z,h*.001):[X,(site.ground?.(X,Z)||0)+h*.001,Z]
  }
}

function shell(f,r,p,cracked){
  const tip=r(6.7,10),a=r(1.7,2.7),lean=r(-1.4,1.4)
  const dark=r()<.22?0x60493b:0x312b26
  const left=p(-a,-tip*.42,.7),right=p(a,-tip*.42,.66)
  const b=p(-a*.55,-tip,.91),c=p(a*.56,-tip,1.4),d=p(lean,tip,1.19)
  const rib=p(lean*.27,-tip*.12,r(2.4,3.8))
  f.face(b,c,right,left,M.bark,dark,.72)
  const side=p(-a*.69+lean*.3,tip*.47,.83)
  const seam=p(a*.72+lean*.3,tip*.43,.71)
  f.face(left,rib,d,side,M.wood,dark)
  f.face(rib,right,seam,d,M.wood,cracked?0xd9c69e:0x634e39)
  f.face(left,right,rib,rib,M.cloth,dark,.93)
  if(!cracked){
    const line=pt=>[pt[0],pt[1]+.000106,pt[2]]
    const edge=left.map((v,i)=>v*.31+rib[i]*.69)
    const end=line(d)
    f.face(line(rib),line(edge),end,end,M.cloth,0xc3ad85,.94)
  }
}
function husks(f,r,site,x,z,count){
  let a=r(0,TAU)
  for(let i=0;i<count;i++){
    a+=r(1.34,3.63)
    const radius=r(8,24)+i*r(1,4)
    const u=x+cos(a)*radius,v=z+sin(a)*radius*.74
    const X=u*.001,Z=v*.001
    // A whole shell must not hover over the joint between two setts.
    if(site.clear&&(!site.clear(X,Z,.007)||Math.abs(site.ground?.(X,Z)??0)>.012))continue
    shell(f,r,plane(site,u,v,r(-PI,PI)),r()<.39)
  }
}

// A crushed filter is slightly flattened against the stone. The last two
// segments are browned paper and cold, irregular ash.
function butt(f,r,p){
  const len=r(10.2,21),fold=r(-3.7,3.7),radius=r(3.36,4.26)
  crease(f,p,(len-11)*.5,fold*.34,(len+12)*.56,radius*1.35)
  const sections=[[-11,1,0],[-7,.99,.1],[2,1,0],[3,1.05,0],
    [len-4,.91,fold*.67],[len-2,.79,fold],[len,.68,fold]]
  const palette=[0xb97f3d,0xd38d3b,0xaf5f24,0xeae2cc,0x604235,0x38332e]
  let prev
  for(const [j,[x,s,z]] of sections.entries()){
    const row=[]
    for(let i=0;i<5;i++){
      const a=i*TAU/5-.31+j*.018
      const crimp=j>=4?1-.18*cos(2.12*i+j):1
      const crush=j>3?.65:.92
      row.push(p(x+(j===6?r(-1.5,1.1):0),z+cos(a)*radius*s*crimp,.28+(1+sin(a))*radius*s*crush))
    }
    if(prev)for(let i=0;i<5;i++){
      const k=(i+1)%5
      f.face(prev[i],row[i],row[k],prev[k],M.cloth,tint(palette[j-1],r(.76,1.06)))
    }
    if(!j||j===6){
      const c=p(x+(j?0:-.1),z,3*s)
      for(let i=0;i<5;i++)f.face(c,row[i],row[(i+1)%5],row[(i+1)%5],M.cloth,j?0x423930:0xd9bc8e)
    }
    prev=row
  }
  // Chips of cold ash beside the charred end.
  f.w.detail(3,()=>{
    for(let j=0;j<3;j++){
      const x=len+r(1.9,8),z=fold+r(-5.6,4.7),scale=r(.4,1.7)
      f.face(p(x-scale,z,.5),p(x,z-scale*.6,.7),p(x+scale*1.2,z,.51),p(x,z+scale,.63),
        M.bark,j===2?0x978d75:0x3c3531)
    }
  })
}

function skewer(f,r,p){
  const len=r(65,107)
  let prev
  const tilt=r(-1.8,1.7)
  const section=[[-1,1.57,0xb9935c],[-.48,1.54,0xb79967],[.09,1.41,0xd5ba86],
    [.61,1.48,0x995532],[.73,1.48,0x79331c],[.928,1.26,0xbd8a50],[1,.19,0x9b6736]]
  for(const [t,w,ink] of section){
    const x=t*len,z=t*t*tilt
    const row=[p(x,z-w*.88,.47),p(x,z,1.77*w+.12),p(x,z+w*.88,.52)]
    if(prev)for(let i=0;i<2;i++)f.face(prev[i],row[i],row[i+1],prev[i+1],M.wood,ink,i?.78:1.1)
    prev=row
  }
  // A torn split at the blunt end and a little chilli oil on the wood.
  const a=r(.53,.81)*len
  const z=tilt*(a/len)**2
  const e=p(-len-5,tilt+2,1.6)
  f.face(p(-len+2,tilt,1.88),p(-len+8,tilt+1.35,1.6),e,e,M.wood,0xc9a76e)
  const b=p(a,z-.8,2),c=p(a+4,z-1.8,1.4)
  f.face(b,c,p(a+6,z+.9,2.12),p(a+2,z+.73,3.05),M.bark,0x772f1c)
  f.face(c,p(a+6,z-2.4,.58),p(a+7,z+.42,.73),p(a+6,z+.9,2.12),M.bark,0x542314)
}

// Category weights change with the nearest stall. The same selection stays
// put all day. Only food remnants follow the four seasonal stock changes.
const mix={
  all:['scrap','paper','seeds','butt','skewer','rind','cane','carrier','carrier','paper','pack','food','foam','bottle'],
  fruit:['carrier','food','food','cane','food','paper','food','scrap'],
  greens:['carrier','rind','paper','cane','rind','food','scrap','carrier'],
  tea:['seeds','seeds','seeds','pack','butt','paper','butt','scrap','rind'],
  supplies:['scrap','pack','bottle','carrier','seeds','paper','butt','bottle'],
  snacks:['scrap','seeds','skewer','paper','food','foam','butt','bottle'],
  hotpot:['skewer','skewer','foam','skewer','butt','pack','paper','bottle'],
  noodles:['paper','butt','foam','scrap','skewer','foam','butt'],
  bread:['paper','paper','scrap','seeds','cane','paper','butt']
}
function select(r,site,season){
  if(site.item==='fruit'||site.item==='food')return ['rind','cane','melon','rind'][season]
  if(site.item==='snack')return ['cane','rind','stick','twist'][season]
  if(site.item==='wrapper')return 'paper'
  if(site.item==='grease')return 'scrap'
  if(site.item)return site.item
  if(site.stairs)return ['scrap','butt','paper','twist','bottle','ticket','scrap','stick'][Math.floor(r(0,8))]
  const menu=Object.hasOwn(mix,site.trade)?mix[site.trade]:mix.all
  const k=menu[Math.floor(r(0,menu.length))]
  if(k==='pack'&&r()<.45)return r()<.5?'paper':'seeds'
  if(k==='food')return ['rind','cane','melon','rind'][season]
  if(k==='rind'&&season===2)return r()<.72?'melon':'seeds'
  if(k==='cane'&&season===2)return r()<.47?'seeds':'paper'
  if(k==='cane'&&season===3&&r()<.52)return 'rind'
  return k
}
function paperStock(site,kind,seed,r){
  // Small scraps can be a torn spice packet, sweet wrapper or newsprint.
  // Select independently of the random decision to put a scrap on a step.
  if(site.stairs)return [4,5,3][(seed>>>0)%3]
  if(site.item==='wrapper')return 1
  if(site.item==='grease')return ['houci','noodles','cooked','coldNoodles'].includes(site.trade)?4:1
  if(site.trade==='bread')return 1
  if(kind==='paper')return r()<.49?0:3
  if(r()<.43)return 5
  return r()<.5?1:4
}
export default function litter(f,seed,c={},site={}){
  const r=rng(Math.imul(seed|0,0x9e3779b1)^0x41af3793)
  const slot=(x,z,a)=>plane(site,x,z,a)
  const season=c.season??0,kind=select(r,site,season)
  const sign=r()<.5?1:-1
  const spread=site.stairs ? .31 : site.density??.61
  const wrapper=kind==='paper'||kind==='scrap'||kind==='pack'
  const dx=r(-35,-13)*sign,dz=r(-13,9),angle=r(-.55,.6)+r(-.2,.2)
  const area=slot(wrapper?dx*.62:dx,wrapper?dz*.41:dz,
    angle*(wrapper?.29:1)+(r()<.5?PI:0))
  f.w.detail(2,()=>{
    if(kind==='garlic'&&site.trade==='houci'){
      // Near the wheeled bin the sweepings collect in a couple of clumps,
      // instead of one equally spaced clipping per patch of stone.
      garlic(f,r,site,slot(-91,31,r(-.31,.2)),season)
      const sheet=slot(54,-10,r(-.12,.11))
      folded(f,{...site,moisture:.87},r,(x,z,h)=>sheet(x*.96,z*.96,h),3)
      husks(f,r,site,-102,-51,5)
    }else if(kind==='greens'){
      const nearBin=site.trade==='houci',market=site.trade==='greengrocer'
      const center=nearBin?-63:market?34:r(-23,24)
      greens(f,r,site,slot(center,r(-12,8),r(-.29,.31)+(sign>0?PI:0)),season)
      if(nearBin||market){
        peel(f,r,site,slot(nearBin?89:-97,nearBin?-16:18,r(-.37,.18)),season)
      }
    }else if(kind==='foam'||kind==='bottle'){
      // Bulky refuse fills most of the swept patch, so it barely turns.
      const fragment=slot(r(-8,8),r(-5,5),r(-.12,.12)+(r()<.5?PI:0))
      ;(kind==='foam'?foam:bottle)(f,r,site,fragment)
    }else if(Object.hasOwn(discarded,kind)){
      const long=['crate','sleeve','scallion','cup'].includes(kind)
      const phi=long?r(-.23,.23):r(-.82,.82)
      const fragment=slot(r(-26,19),r(-7,7),phi+(r()<.5?PI:0))
      const size=kind==='cup'?1.24:kind==='crate'?1.52:kind==='ticket'?1.42:kind==='sleeve'?1.12:1
      discarded[kind](f,r,site,(x,z,h=.8)=>fragment(x*size,z*size,h*Math.min(1.25,size)),season)
    }else if(kind==='carrier'){
      const bag=slot(r(-9,9),r(-4,4),r(-.09,.09)+(r()<.5?PI:0))
      carrier(f,r,(x,z,h=.8)=>bag(1.58*x,1.42*z,1.65*h))
    }else if(kind==='pack'){
      packet(f,site,r,(x,z,h=.8)=>area(x*1.51,z*1.54,h*1.36))
      if(spread>.45)butt(f,r,slot(r(76,126)*sign,r(-45,55),r(0,TAU)))
    }else if(kind==='paper'||kind==='scrap'){
      const id=paperStock(site,kind,seed,r)
      folded(f,site,r,area,id)
      if(spread>.49)f.w.detail(3,()=>husks(f,r,site,91*sign,r(-22,24),4))
    }else if(kind==='skewer'){
      const angle=r(-.42,.32)
      skewer(f,r,slot(r(-29,30),r(-10,14),angle))
      if(spread>.49)skewer(f,r,slot(r(-38,38),r(-43,-33),angle+r(-.114,.241)))
      f.w.detail(3,()=>husks(f,r,site,62*sign,39,4))
    }else if(kind==='butt'){
      butt(f,r,area)
      if(spread>.57)butt(f,r,slot(r(54,120)*sign,r(-45,57),r(0,TAU)))
    }else if(kind==='melon'){
      melon(f,r,area)
    }else if(kind==='rind'||kind==='cane'){
      if(kind==='rind')rind(f,r,area,season)
      else cane(f,r,area,season)
      if(spread>.65)f.w.detail(3,()=>husks(f,r,site,88*sign,r(-29,29),3))
    }else{
      husks(f,r,site,-52*sign,r(-27,28),site.stairs?5:Math.floor(7+6*spread))
      if(!site.stairs)f.w.detail(3,()=>husks(f,r,site,86*sign,r(-34,26),4))
    }
  })
  return kind
}
