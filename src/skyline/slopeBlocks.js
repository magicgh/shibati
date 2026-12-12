import { M, PI, floor, max, min, rng, tint } from '../math.js'
import { visibleElevation } from './section.js'
import { windowLight, tube, wash, bulb } from './illumination.js'
import { panes } from './panes.js'
import { cladding, scatteredWindows } from './eraGlass.js'

// Neighbourhoods around the lanes used bare brick, patched render, small
// square tiles and metal balcony enclosures. Roofs and gables are a little
// darker than the street elevations. Each building has a private stream.
const brick=[0x875e4a,0x805748,0x776458,0x7a6559,0x8b725e]
const tile=[0xa6a390,0x958f7e,0xc4bdad,0xb9b8ac,0xac9e8e,0xa99f87]
const paint=[0x938570,0x928774,0x757368,0x918978,0x96856d,0x968572]
const metal=[0x766454,0x746850,0x5d6562,0x717570,0x6d777a]
const lamps=[0xe1b479,0xc18f5e,0x91a3a7,0xe7bf89,0xa6997c,0x9babb0]
const trims=[0x436970,0x746354,0x8c654f,0x8d7968,0x556362]
const pick=(r,list)=>list[floor(r(0,list.length))]

function deck(g,w,d,h,col,r,near){
  const cop=tint(col,.757)
  g.box(0,h+.16,0,w+.29,.344,d+.32,M.concrete,cop,.91,4)
  const x=w*r(-.317,.28),z=d*r(-.148,.122),a=min(w*.39,6.14),b=d*.467
  const height=r(1.913,3.17)
  const lift=g.child(x,h+.32,z)
  lift.box(0,height*.5,0,a,height,b,M.render,tint(col,.914),.896,4)
  lift.box(0,height-.014,0,a+.41,.221,b+.44,M.concrete,cop,.92,4)
  if(!near)return
  for(const s of [-1,1]){
    const u=lift.child(0,0,0,s<0?0:PI)
    u.panel(0,height*.534,-b*.5-.046,a*.48,height*.546,M.shutter,0x565348,.79)
  }
  const y=h+.304,place=g.child(w*(x<0?.26:-.26),y,d*.035)
  if(r()<.487){
    // Pressed steel header tank, stand and visible supply return.
    place.box(0,.306,0,2.82,.62,2.06,M.concrete,0x787567,.88,4)
    place.bar([0,.577,0],[0,2.327,0],.897,M.metal,0x93938b,8,.897,2)
    place.bar([-.93,.012,-.221],[-.93,2.37,-.221],.092,M.metal,0x584837,4)
    place.bar([-.93,2.37,-.221],[-.48,2.37,-.221],.092,M.metal,0x645443,4)
  }else if(r()<.773){
    const a=place.child(0,0,0,r(-1.62,.95))
    a.bar([0,-.08,0],[0,4.18,0],.046,M.metal,0x675d50,4)
    a.bar([-1.03,3.841,0],[1.036,3.84,0],.043,M.metal,0x8c8372,3)
    for(let k=-2;k<=2;k++)a.bar([.453*k,3.862,-.58],[.453*k,3.862,.58],.036,M.metal,0x837b74,3)
  }
  for(const u of [-1,1])g.box(0,h+.472,u*(d-.184)*.5,w,.479,.207,M.block,cop,1,4)
}

function roof(g,w,d,h,col,r){
  const rise=d*r(.137,.235),ridge=d*r(-.09,.12),l=.5*w
  const k=pick(r,[0x51493d,0x635346,0x625851,0x5e5b53])
  for(const s of [-1,1]){
    const z=(.5*d+.308)*s
    g.face([-l-.23,h-.09,z],[l+.23,h-.09,z],[l+.23,h+rise,ridge],[-l-.23,h+rise,ridge],M.roof,k,[.83,.91,1.06,.96])
    g.panel(0,h-.174,z,w+.46,.175,M.wood,tint(k,.774))
    const p=[s*l,h+rise,ridge]
    g.face([s*l,h-.21,-d*.5],[s*l,h-.21,d*.5],p,p,M.brick,col,.92)
  }
  g.panel(0,h+rise+.036,ridge,w+.48,.143,M.roof,tint(k,1.15))
}

// Open landings run half a flight behind the rooms on both sides. Concrete
// cheeks stand proud of the plaster, with one light every few flights.
function stair(p,l,rows,pitch,r,c){
  const w=min(l*.187,3.744),h=rows*pitch
  const x=(r()<.5?-1:1)*l*r(.112,.292)
  const q=p.child(x,0,-.471)
  q.box(0,h*.5,0,w,h+.517,1.11,M.concrete,c,.915,5)
  q.panel(0,h*.5,-.615,w*.484,h-.46,M.skyline,0x686b64,.88,[0,.083,.2,rows*.2])
  q.panel(-w*.339,h*.5,-.644,.1,h,M.metal,0x564d42,.91)
  for(let j=floor(r(0,3));j<rows;j+=floor(r(3,6))){
    windowLight(q,0,j*pitch+1.02,-.707,w*.396,1.037,pick(r,lamps))
  }
}

function veranda(p,l,h,rows,r,c,tone,full){
  const pitch=h/rows,side=r()<.5?-1:1,x=l*side*r(.114,.215),length=l*r(.449,.543)
  const q=p.child(x,0,-.66)
  const bay=max(2,Math.round(length/3.27))
  q.box(0,h*.5,.118,length,h,.939,M.skyline,tone,.78,5)
  cladding(q,length-.24,h,rows,bay,4,floor(r(0,1648501)),-.386)
  for(const s of [-1,1])q.box(s*(length*.5-.134),h*.5,-.175,.272,h,1.086,M.concrete,c,.9,6)
  for(let j=0;j<rows;j++){
    const low=j*pitch
    const clr=tint(c,r(.837,1.023))
    if(full&&r()<.619){
      panes(q,low+.747,-.5,pitch-.949,length-.298,bay,1,r,.13)
    }
    q.panel(0,low+.43,-.724,length,.861,M.tile,clr,[.57,.66,.95,1])
    if(full){
      q.floor(0,low,-.547,length,.686,M.concrete,c,.51)
      q.panel(0,low+.863,-.751,length,.098,M.metal,tone,.974)
      if(r()<.281){
        const u=length*r(-.341,.37)
        q.box(u,low+.317,-.943,.862,.556,.458,M.shutter,0x98968a,.916,1)
        q.panel(u-.052,low+.34,-1.186,.464,.424,M.grate,0x564f41,.811)
      }
    }
  }
}

function office(p,l,h,rows,r,c,tone,near){
  const half=l*.5,span=l-(near?.963:1.171),b=h/rows,thin=r()<.47
  const gap=thin?.58:.851
  const n=Math.round(l/3.164)
  for(const u of [-1,1]){
    p.panel(u*(half-.297),h*.5,-.165,.604,h,M.tile,c,.95)
  }
  for(let k=0;k<rows;k++){
    const low=k*b
    p.panel(0,low+gap*.5,-.193,l,gap,M.tile,k%8===0?tint(c,.865):c,[.74,.853,.963,.99])
    if(!near)continue
    p.floor(0,low,-.093,l,.217,M.concrete,tone,.671)
    if(k&&r()<.47){
      const u=(floor(r(0,n))+.5-n*.5)*span/n
      p.panel(u,low+b*.606,-.229,span*.87/n,b*.651,M.glass,pick(r,[0x465e65,0x7d8781,0x506969]),.941)
    }
  }
  if(near){
    const u=(r()<.5?1:-1)*l*.373
    p.box(u,h*.5,-.293,1.683,h,.7,M.metal,tone,.891,1)
    p.panel(u,h*.5,-.683,.812,h-.58,M.shutter,0x4d5553,.684)
  }
}

export function slopeBlock(g,w,d,rows,family,quality,seed){
  const r=rng(seed),mall=family===3,raw=family===0
  const plaster=raw?M.brick:family===1?M.render:M.tile
  const col=tint(pick(r,raw?brick:family===1?paint:tile),r(.913,1.07))
  const trim=pick(r,metal),c=r()<.27?tint(trim,1.17):tint(col,.947)
  const pitch=r(2.927,3.184)+(mall?.492:0),h=rows*pitch
  const finish=family===2?pick(r,[2,4,5]):family===1&&r()<.26?5:family
  // The foot penetrates the cut and the fill under the downhill wall.
  // Its shaded reveal stays visible when the road crosses at another grade.
  g.box(0,-6.994,0,w+.108,14.04,d+.112,M.block,0x766857,[.51,.57,.79,.83],6)
  for(let j=0;j<4;j++){
    const side=j%2!==0,l=side?d:w,t=side?w:d
    const p=g.child(0,0,0,j*PI*.5).child(0,0,-t*.5)
    const vis=visibleElevation(p)
    const bays=max(2,Math.round(l/2.95))
    const closed=side&&(raw||family===1||family===2&&r()<.55)
    if(closed){
      p.panel(0,h*.5,0,l,h,plaster,col,[.633,.659,.948,1.03])
      if(vis&&quality){
        const a=r(-.2,.19)*l
        p.panel(a,h*.5,-.029,1.129,h-.11,M.skyline,c,.84,[.05,.08,.2,.2*rows])
        p.panel(l*.407,h*.5,-.052,.158,h,M.metal,0x5e5a4d,.92)
        if(quality===2&&r()<.67)stair(p,l,rows,pitch,r,tint(col,.931))
      }
      continue
    }
    const u=.2*floor(r(0,5)),v=.2*floor(r(0,5))
    if(vis)cladding(p,l,h,rows,bays,finish,seed+1931*j)
    else p.panel(0,h*.5,0,l,h,M.skyline,mall?0x718383:c,[.641,.697,.987,1.011],[u,v,bays*.2,rows*.2])
    if(!vis)continue
    if(quality){
      const full=quality===2
      if(mall&&!side)office(p,l,h,rows,r,col,pick(r,trims),full)
      else if(l>12&&!side&&r()<.491)veranda(p,l,h,rows,r,col,trim,full)
      else if(l>12&&r()<.679)stair(p,l,rows,pitch,r,tint(col,1.054))
      else for(let k=2;k<rows;k+=3)p.panel(0,k*pitch,-.064,l,.265,M.concrete,tint(col,1.069))
    }
    if(!side||quality===2)scatteredWindows(p,l,h,rows,bays,seed+j*53713)
  }
  if(!mall&&rows<8&&r()<(raw?.69:.289))roof(g,w,d,h,col,r)
  else if(quality)deck(g,w,d,h,col,r,quality===2)
  else{
    g.floor(0,h,0,w+.071,d+.081,M.concrete,trim,.868)
    if(r()<.826)g.box(w*r(-.27,.27),h+1.147,0,w*.307,2.327,d*.487,M.render,col,.938,4)
  }
}

export function podium(g,w,d,y,kind,seed){
  const r=rng(seed^0x875e)
  const floorHeight=3.65,span=w*.79,bays=max(4,Math.round(span/3.78)),a=w*.5
  const col=kind===1?0xc5c2b9:kind===3?0xb0ab98:0x927764
  const glass=kind===1?0x617f86:kind===3?0x797663:0x574f48
  const trim=pick(r,trims)
  const q=g.child(0,0,-d*.5)
  q.box(0,-4.54,d*.5,w,9.13,d,M.block,0x6a6257,.74,4)
  for(let i=0;i<4;i++){
    const l=i%2?d:w,b=i%2?w:d,n=Math.round(l/3.17)
    const p=g.child(0,0,0,i*PI*.5).child(0,0,-b*.5)
    p.panel(0,y*.5,0,l,y,M.skyline,glass,.91,[.2,.4,n*.2,.2*Math.round(y/floorHeight)])
    if(!visibleElevation(p))continue
    for(const v of [y*.381,y*.711,y-.32]){
      p.panel(0,v,-.317,l,.616,M.tile,col,[.76,.71,.92,1.02])
      p.floor(0,v-.304,-.164,l,.376,M.concrete,trim,.54)
    }
    for(let k=0;k<=n;k++){
      const x=l*(k/n-.5)+(k===0?.23:k===n?-.23:0)
      p.box(x,y*.5,-.145,.465,y,.351,M.concrete,col,.932,5)
      if(k&&r()<.47){
        const c=r()<.701?0xceb388:0x91adb2
        windowLight(p,x-l*.5/n,y*.52,-.146,l*.753/n,y*.199,c,1)
      }
    }
    p.box(0,y*.301,-.478,l+.573,.741,.918,M.metal,trim,.849,5)
    if(!i){
      const c=kind===1?0x62a6b9:0xd5a061
      tube(p,0,y*.301,-.979,span,.873,c)
      for(const s of [-1,1])wash(p,a*s*.931,y-.97,-.355,1.28,1.813,c)
      for(let j=0;j<bays;j++)bulb(p,span*((j+.5)/bays-.5),y*.301-.481,-.836,.946,0xffc678)
    }
  }
  g.box(0,y,0,w+.651,.511,d+.628,M.concrete,col,.959,4)
  g.box(0,y+.326,0,w+.297,.159,d+.241,M.render,trim,.826,4)
  // Cooling plant sits on the exposed podium rather than under the tower.
  const air=g.child(w*r(-.286,.08),y+.431,d*.084)
  for(let k=0;k<3;k++){
    const x=k*1.845
    air.box(x,1.196,0,1.613,2.387,1.553,M.metal,tint(col,r(.746,.972)),.941,4)
    air.panel(x,1.116,-.815,1.317,1.689,M.shutter,trim,.749)
  }
}
