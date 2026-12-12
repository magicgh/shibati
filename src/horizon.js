import roofFittings from './quarters/roof.js'
import { tradeLights, ringLights, bulb } from './skyline/illumination.js'
import { cityLots, nearLane, terraces } from './skyline/yuzhong.js'
import { cladding, scatteredWindows } from './skyline/eraGlass.js'
import { visibleElevation } from './skyline/section.js'
import { skylineBatch } from './skyline/cells.js'
import { riverside, riversideRoad } from './riverside.js'
import { ridgeBay } from './ridgeWindows.js'
import tower from './tower.js'
import river from './river.js'
import { angle, local, grade } from './geography.js'
import { M, PI, cos, sin, min, max, rng, tint, floor } from './math.js'

// Place named landmarks by distance and bearing from the surveyed terrace.
// The intervening anonymous skyline follows the storey rhythms in old photos.
// The historic tall, narrow south elevation of the World Trade Centre has a
// pale frame, paired roof poles and a dark slot at the top of the wall.
function tradeCentre(g) {
  const concrete=0xb1b4ad,steel=0x697d80,clad=0xbec6c1
  g.box(0,11.88,0,65,23.76,54,M.concrete,concrete)
  g.box(0,134,0,42.3,228,32.6,M.glass,0x809bad)
  for(let i=0;i<4;i++){
    const w=i%2?32.6:42.3
    const f=g.child(0,0,0,i*PI/2).child(0,0,-(i%2?21.15:16.3))
    const tone=i%2?0x567783:0x91aab8
    f.panel(0,129.6,-.18,w-2,214.3,M.skyline,tone,1,[0,0,i%2?2.4:3.2,10.6])
    for(let j=0;j<55;j++){
      const y=22.6+j*3.805
      f.box(0,y,-.32,w-.18,.57,.37,M.metal,j===15||j===32?steel:clad,.89,4)
      if((j===28||j===30)&&i%2===0){
        for(let k=0;k<10;k++)f.panel((k-4.5)*3.35,y+1.87,-.44,2.63,2.56,M.glass,0x425664)
      }
    }
    for(const side of [-1,1]){
      f.box((w/2-.65)*side,138,-.69,1.96,217,1.93,M.concrete,clad)
      f.box((w/2-2.61)*side,142,-.53,.72,218,1.3,M.metal,concrete)
    }
    f.box(0,242,-.52,w,17,1.63,M.concrete,concrete)
    f.panel(0,241.5,-1.37,w*.72,10.63,M.glass,0x3e6172)
    for(const x of [-.25,0,.25])f.panel(x*w,242,-1.44,.53,13.2,M.metal,clad)
    tradeLights(f,w,i)
  }
  g.box(0,248.5,0,39.5,6.8,29.5,M.metal,clad)
  g.box(-13,251,-9,9,10.2,11.65,M.concrete,concrete)
  for(const x of [-20.8,-18.5]){
    g.bar([x,17,-15.94],[x,262,-15.94],1.49,M.metal,clad,8,.94)
    g.bar([x,261,-15.94],[x,282.9,-15.94],.46,M.metal,steel,6,.21)
    g.box(x,282.97,-15.94,.56,.53,.56,M.night,0xdf462d)
    bulb(g,x,282.97,-16.27,1.87,0xff5a39)
  }
}

// On the older residential towers the open rooftop truss is visible between
// two curved rings, with individual stanchions and a central service cabin.
function roofCage(g,height){
  const ochre=0xab986b,steel=0x807557
  const pt=(i,ratio,y)=>{
    const a=PI*i/16
    return [12.2*ratio*sin(a),height+y,9.3*ratio*cos(a)]
  }
  // The broad outer hoop sits over the parapet. Pulling it in by even a
  // metre hides the crown behind the last gallery when seen from below.
  const bow=[[.917,-.11],[.921,2.247],[.861,3.627],[.77,4.577],[.591,4.823]]
  for(let i=0;i<32;i++){
    for(const j of [1,3,4])g.bar(pt(i,...bow[j]),pt(i+1,...bow[j]),.122,M.metal,ochre,4)
    for(let j=1;j<bow.length;j++)g.bar(pt(i,...bow[j-1]),pt(i,...bow[j]),.128,M.metal,ochre,4)
    g.bar(pt(i,.773,5.166),pt(i+1,.773,5.166),.106,M.metal,ochre,4)
    if(i%2)g.bar(pt(i,...bow[1]),pt(i+1,...bow[3]),.082,M.metal,steel,3)
    else g.bar(pt(i,...bow[3]),pt(i,.773,5.166),.091,M.metal,steel,3)
  }
  g.box(-1,height+1.33,.86,7.8,3.35,5.24,M.concrete,0x888277)
  g.box(-1,height+2.961,.86,8.23,.218,5.67,M.concrete,0x716e60)
}

function skyline(w,lots){
  const r=rng(487166)
  // World x,z are downhill aligned. Use an independent local grid for the
  // city. Globe headings in this table are measured clockwise from north.
  const at=(x,z,h,a=0)=>{
    const [u,v]=local(x,z)
    const p=w.root.child(u,h,v,a-angle),batch=skylineBatch(w)
    const cell=batch.cell(u,v)
    batch.cell=()=>cell
    p.w=batch
    return p
  }
  const bearing=(az,d,y,a=0)=>at(-sin(az*PI/180)*d,-cos(az*PI/180)*d,y,a)
  const a=bearing(8,600,10,.33)
  tradeCentre(a)
  w.faces+=a.w.faces
  // The large department store was already present by the late 1990s.
  const hall=bearing(43,760,2,-.23)
  tower(hall,47,31,187,512)
  w.faces+=hall.w.faces
  // The skyline rises behind the crest. No towers in the stepped lanes and
  // no wall of random high-rises along the waterline.
  const plots=[
    [28,-101,26,19,97,3,-.02],[91,-115,25,19,97,3,-.02],
    [175,-82,29,28,66,1,.14],[226,-109,34,23,94,0,.026],
    [-53,-88,25,34,115,1,.55],[-16,-113,24,27,79,0,.48],
    [-98,-64,35,25,77,5,.51],[-174,-98,23,42,57,2,.47],
    [310,28,35,20,114,2,.61],[323,82,31,22,91,3,.55],
    [271,122,23,32,83,5,.17],[264,202,35,24,92,3,.17],
    [-210,232,22,36,91,4,-.26],[-237,196,23,33,88,4,-.21],
    [-184,123,21,30,78,3,-.24],[-201,77,28,26,82,0,.31],
    [-138,20,24,27,94,5,-.84],[-164,298,25,28,69,0,.12],
    [316,301,38,21,73,5,.17],[367,320,21,25,54,3,.29]
  ]
  for(let i=0;i<4;i++)for(let j=0;j<12;j++){
    const x=(j-5.75)*62+r(-11,9)-24*i,z=-197-94*i+r(-25,17)
    const kind=(i*3+j*7)%6
    // A cast-in-place tower behind the old roofline. Its mast must clear
    // the intermediate residential slabs to read from the stair landings.
    const ordinary=r(58,118)+i*18
    const h=i===0&&j===5?157.68:ordinary
    plots.push([x,z,r(17,39),r(17,35),h,kind,r(-.6,.39)])
  }
  let i=0
  for(const [x,z,width,depth,height,type,yaw] of plots){
    const level=3.7+min(0,-z*.155)+r(-5.3,2.9)
    const g=at(x,z,level-6.83,yaw)
    lots.tower(g,width,depth,i,type)
    tower(g,width,depth,height,6*(231+i)+type)
    if(i<2){
      roofCage(g,height)
      ringLights(g,height,i)
    }
    w.faces+=g.w.faces;i++
  }
}

// Low brick roofs form the middle distance down a break in the houses. Long
// apartment slabs have offset stair towers, stacks, rooftop washhouses and
// occasional water tanks. No flat billboard is used for a building.
function tenement(f,d,h,bays,seed){
  const r=rng(seed)
  const brick=r()<.41
  const col=brick?r()<.5?0x815b48:0x7a6856:r()<.37?0xa38f76:0x999689
  const kind=brick?M.brick:M.render,steps=max(2,Math.round(h/2.94))
  const width=bays*2.94
  f.box(0,h*.5-2.1,d*.5,width,h+4.2,d,kind,col,.95,5)
  const cap=0x706959
  // The walk ends before the two outer rows behind the crest. Retain the
  // deep cages at a window across an alley. Farther rows can share the
  // smaller sash details, with real stair towers and gallery projections.
  const distance=nearLane(f.x,f.z)
  const close=Math.abs(f.x)<47&&f.z<299?2:Math.abs(f.x)<83&&f.z<343?1:0
  const riverView=f.z>255&&Math.abs(f.x)<26
  const quality=riverView?close:min(close,distance<16?2:distance<34?1:0)
  const style={trim:r()<.6?0x674e3e:0x49443a,colour:col,slab:r()<.48,plaster:kind}
  for(let side=0;side<4;side++){
    const count=side&1?Math.round(d/3.36):bays
    const span=side&1?d:width
    const g=f.child(0,0,d*.5,side*PI/2).child(0,0,-(side&1?width:d)*.5)
    if(count<2)continue
    const level=side===2?Math.max(0,quality-1):quality
    const shared=!quality&&close&&visibleElevation(g)
    if(shared){
      cladding(g,span,h,steps,count,brick?0:1,seed+side*1071,-.057)
      scatteredWindows(g,span,h,steps,count,seed+side*13241)
    }
    if(level>0){
      g.box(0,h-.23,-.18,span+.26,.198,.47,M.concrete,tint(col,1.14),1,5)
      if(style.slab)for(let i=1;i<steps;i++)g.box(0,h*i/steps,-.06,span,.087,.17,M.concrete,tint(col,.78),1,5)
    }
    for(let n=0;n<count;n++){
      const x=((n+.5)/count-.5)*span,w=span/count
      if(n===1&&count>4){
        g.box(x,h*.48,-.296,w*.82,h*1.12,.78,M.concrete,tint(col,1.04),1,5)
        g.panel(x,h*.5,-.703,1.03,h-.74,M.skyline,0x756e60,1,[.2,.01,.2,steps/5])
      }else if(!shared){
        ridgeBay(g,x,w,h,steps,r,style,level)
      }
    }
    if(side%2===0&&r()<.6){
      for(let i=1;i<steps;i++){
        g.box(width*.17,h*i/steps-.095,-.44,width*.45,.29,.94,M.concrete,tint(col,1.09),1,5)
        g.box(width*.17,h*i/steps+.49,-.84,width*.45,.89,.16,M.metal,cap,1,5)
      }
    }
  }
  const aerial=quality&&r()<.58
  const flat=r()<.53
  const dressed=flat&&quality>0&&width>8.8&&d>=6.2
  if(aerial&&!dressed){
    const a=f.child(width*.217,h+1.88,d*.52)
    a.bar([0,-1.94,0],[0,2.86,0],.053,M.metal,cap,5)
    a.bar([-.15,2.27,-1.43],[.164,2.24,1.19],.048,M.metal,0xb3a58e,4)
    for(let j=-3;j<=3;j++)a.bar([-.56,2.26,j*.36],[.58,2.26,j*.36],.031,M.metal,cap,4)
  }
  if(flat){
    f.box(0,h,d*.5,width+.32,.41,d+.46,M.concrete,cap)
    if(dressed)roofFittings(f.child(0,h+.205,d*.5),width,d,seed)
    else {
      const a=width*r(-.23,.21)
      f.box(a,h+.96,d*.41,width*.31,2.12,d*.5,kind,col)
      f.box(a,h+2.07,d*.41,width*.31+.31,.18,d*.5+.31,M.concrete,cap)
      if(r()<.54){
        const x=(a>0?-.291:.291)*width
        f.bar([x,h,d*.51],[x,h+2.01,d*.51],1.05,M.metal,0x737365,8,1.03,1)
      }
    }
  }else{
    const z=d*.42,high=h+d*.19
    for(const s of [-1,1]){
      const b=s<0?-.44:d+.44
      const l=width/2+.28
      f.face([-l,h-.06,b],[l,h-.06,b],[l,high,z],[-l,high,z],M.roof,tint(0x776a5e,r(.78,1.10)))
      const x=width/2*s
      f.face([x,h,0],[x,h,d],[x,high,z],[x,high,z],kind,col)
    }
    f.bar([-width*.5,high,z],[width*.5,high,z],.178,M.roof,0x585348,6)
  }
}

function ridges(world,lots){
  const r=rng(69843),f=world.root.child(0,0,0)
  const batch=skylineBatch(world)
  f.w=batch
  const house=(g,d,h,bays,seed)=>{
    if(lots.house(g,d,bays))tenement(g,d,h,bays,seed)
  }
  // Anonymous residential infill behind the visible party walls.
  for(const side of [-1,1]){
    for(let strip=0;strip<2;strip++){
      const x=(strip===0?33:51)*side
      for(let z=-12;z<=267;){
        const n=floor(r(3,8)),length=n*2.94
        const h=r(9,18)+strip*2
        const y=-grade*(z+.5*length)-2.82
        const g=f.child(x+r(-1.8,.8),y,z+length*.5,side*PI*.5+r(-.08,.09))
        const depth=r(6,11),seed=floor(r(1,100000))
        if(!world.east||side>0||z+length<32||z>162)house(g,depth,h,n,seed)
        z+=length+r(.21,2.8)
      }
    }
  }
  for(let j=0;j<3;j++){
    const z=-22-j*17
    for(let x=-86;x<90;){
      const n=floor(r(3,8)),length=n*2.94
      const g=f.child(x+length/2,-3.7+j*.92,z+r(-2,1.3),PI+r(-.079,.073))
      house(g,r(6,12),r(9,16)+3*j,n,floor(r(1,1000000)))
      x+=length+r(1.4,4.3)
    }
  }
  // The descending skyline lets a narrow slice of the river through at
  // the end of the main walk. Walls break the view in the transverse lanes.
  for(const b of [-1,1])for(let row=0;row<=6;row++){
    for(let x=3.6+row*2.1+r(-1.4,2.9);x<146;){
      const bays=floor(r(3,9)),wd=bays*2.94
      const z=265+row*19+r(-2.29,2.1)
      const h=r(5.1,11.7)+row*r(.4,1.1)
      const g=f.child((x+wd*.5)*b,-44-row*2.44,z,r(-.184,.227))
      const depth=r(8.3,14.4),seed=floor(r(1,1000000))
      if(row||x>29)house(g,depth,h,bays,seed)
      x+=wd+r(1.38,3.34)
    }
  }
  // A stone apron and shelf roads sit well below the visible rooflines.
  riverside(f,r,house)
  const [rx,rz]=local(108,568)
  const bank=f.child(rx,-67,rz,-angle)
  riversideRoad(bank,r)
  for(const [a,y,b,t] of [[0,5.2,-36,9],[-36,9,-64,9.3],[-64,9.3,-106,11.8],
    [-106,11.8,-145,12.45],[-145,12.45,-184,12.88],[-184,12.88,-216,13.8],[-216,13.8,-323,16.83]]){
    bank.face([-433,y,a],[433,y,a],[433,t,b],[-433,t,b],M.render,0x585e50,.72,[0,0,11.63,2.31])
  }
  f.face([-236,-41.7,233],[226,-41.7,233],[226,-55.2,410],[-236,-55.2,410],M.render,0x534c3f,.54,[0,0,17.4,7.75])
  world.faces+=batch.faces
  river(world.root.child(rx,-67,rz,-angle),2010)
}
export function distant(w){
  const lots=cityLots(w)
  ridges(w,lots)
  skyline(w,lots)
  terraces(w,lots)
}
