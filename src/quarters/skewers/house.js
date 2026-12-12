import { M, PI, sin, cos, rng, tint, mix } from '../../math.js'
import { ink } from './ink.js'

const iron=0x43372b, wood=0x604431, jade=0x516050, soot=0x292019

function window(f,w,r,full=false){
  const color=full?0x594432:0x474943
  f.panel(0,0,-.003,w,1.516,M.wood,color,.82)
  f.panel(0,0,-.007,w-.092,1.399,M.glass,0x41433e,[.63,.71,.29,.36])
  if(!full){
    f.panel(0,.339,-.011,w,.042,M.wood,wood)
    f.panel(0,0,-.015,.058,1.47,M.wood,color)
    f.box(0,-.788,-.009,w+.052,.076,.027,M.concrete,0x716451,.91,1)
    return
  }
  const patched=w<1.4
  if(patched){
    f.face([-.43*w,-.678,-.01],[.396*w,-.694,-.01],[.404*w,.19,-.01],[-.435*w,.263,-.01],
      M.cloth,0xa49171,[.73,.76,.63,.56])
    f.panel(0,.312,-.011,w-.128,.127,M.glass,0x504c42,.66)
  }else{
    for(let j=0;j<11;j++){
      const p=(i,t)=>[-w*.442+w*.059*i+t*.044,.66-1.326*t+.037*t*sin(4*i),-.013+.004*cos(i*2.7)]
      f.face(p(j,1),p(j+1,1),p(j+1,0),p(j,0),M.cloth,tint(0x8a8474,r(.74,1)),[.91,.86,.6,.58])
    }
  }
  for(const x of [-w*.483,0,w*.483])f.box(x,0,-.041,.051,1.49,.059,M.wood,color,.87,1)
  for(const y of [-.723,.34,.724])f.box(0,y,-.048,w,.058,.072,M.wood,color,.89,1)
  f.box(0,-.818,-.078,w+.196,.117,.188,M.concrete,0x8c7d65,.79)
  f.w.detail(1,()=>{
    for(let i=-1;i<=1;i+=2){
      f.box(.241*w*i,-.19,-.04,.024,1.017,.045,M.wood,color,1,7)
      f.box(.039*i,-.171,-.063,.042,.114,.022,M.metal,iron)
      if(patched)f.panel(i*.274*w,.194,-.017,.134,.043,M.cloth,0x726755)
    }
    if(!patched){
      for(let i=0;i<10;i++){
        const x=w*(i/10-.446)
        f.bar([x,-.735,-.162],[x,.331,-.159],.009,M.metal,iron,4)
      }
      for(const y of [-.723,.323]){
        f.box(0,y,-.167,w,.025,.027,M.metal,iron)
        for(const i of [-1,1])f.box(i*w*.476,y,-.099,.021,.025,.13,M.metal,iron,1,7)
      }
    }
    for(const i of [-1,1]){
      const x=i*(w*.5+.044)
      for(let k=0;k<4;k++){
        const dx=x+r(-.053,.045),len=r(.104,.446),z=-.003-k*.0007
        f.face([dx,-.84-len,z],[dx+.017,-.819-len,z],[dx+.036,-.84,z],[dx-.034,-.84,z],
          M.brick,tint(0x67584b,r(.78,.91)),[.93,.99,.48,.53])
      }
    }
  })
}
function masonry(f,w,d,r){
  const half=w/2, top=5.94,dw=d-.044,ridge=d*.484, peak=6.967
  const brick=0x8b7661, roof=0x585549
  // Keep the back and both blind returns inside the deed line, including their applied details.
  f.box(0,-1.113,dw/2,w,2.446,dw,M.block,0x6f6252,[.48,.49,.73,.65])
  f.box(0,1.506,(dw+.881)/2,w,2.792,dw-.881,M.peel,0x8c7e68,[.52,.45,.83,.69],6)
  for(const s of [-1,1]){
    const width=s>0?.677:.208
    f.box(s*(half-width/2),1.506,.4405,width,2.792,.881,M.peel,0x91816a,[.54,.59,.93,.81],7)
    f.panel(s*(half-width/2),.298,-.005,width,.372,M.block,0x655846,.82)
  }
  f.box(0,3.003,dw/2,w,.202,dw,M.concrete,0x7b7365)
  f.box(0,4.522,dw/2,w,top-3.104,dw,M.brick,brick,[.72,.83,.74,.68],6)
  f.box(0,3.048,-.044,w+.012,.103,.138,M.concrete,0x817567)
  for(const side of [-1,1]){
    const g=f.child(side*half,0,dw*.5,-side*PI*.5)
    const u=side*(ridge-dw*.5),a=(u+dw*.5)/2.45,h=(peak-top)/2.45
    g.face([-dw*.5,top,0],[dw*.5,top,0],[u,peak,0],[u,peak,0],M.brick,brick,.74,
      [0,0,dw/2.45,0,a,h,a,h])
    g.panel(0,.316,-.003,dw,.421,M.block,0x645746)
    g.panel(.17,6.21,-.004,.51,.292,M.mesh,0x3f3b32)
    window(g.child(-.62,4.456,0),1.22,r)
    g.panel(.641,1.85,-.004,.76,.63,M.mesh,0x494534,.69)
    g.panel(.641,1.483,-.008,.88,.095,M.concrete,0x897354)
  }
  const g=f.child(0,0,dw,PI)
  for(const side of [-1,1])window(g.child(side*1.01,4.464,0),1.31,r)
  g.panel(-.966,1.257,-.003,1.1,2.298,M.plank,wood)
  g.panel(-.966,1.806,-.007,.894,.587,M.mesh,soot)
  g.panel(1.019,1.718,-.005,1.39,.899,M.wood,jade)
  g.panel(1.019,1.718,-.009,1.29,.798,M.glass,0x383b33)
  g.panel(1.019,1.718,-.013,.047,.798,M.wood,jade)
  window(f.child(-.972,4.548,0),1.592,r,true)
  window(f.child(1.061,4.487,0),1.226,r,true)
  const edge=top-.442*(peak-top)/ridge
  f.face([-half,edge,-.442],[half,edge,-.442],[half,peak,ridge],[-half,peak,ridge],M.roof,roof,.92,[0,0,w/1.58,(ridge+.442)/1.58])
  f.face([-half,peak,ridge],[half,peak,ridge],[half,top,dw],[-half,top,dw],M.roof,tint(roof,.88),.92,[0,0,w/1.58,(dw-ridge)/1.58])
  f.box(0,peak+.03,ridge,w+.025,.12,.209,M.roof,0x625c4e)
  f.box(0,edge-.074,-.217,w+.012,.157,.461,M.wood,0x463729)
  for(const x of [-half,half])f.face([x,edge,-.444],[x,edge,0],[x,top,0],[x,top,0],M.wood,wood)
  // The brick flue comes up through the rear roof slope.
  f.box(1.42,6.814,ridge+.703,.331,.728,.421,M.brick,0x655348)
  f.box(1.42,7.203,ridge+.703,.382,.058,.481,M.concrete,0x676255)
  f.floor(1.42,7.234,ridge+.703,.238,.32,M.plain,soot)
  f.w.detail(1,()=>{
    for(let x=-half+.112;x<half-.1;x+=.158){
      f.panel(x,edge+r(-.028,.007),-.451,.151,r(.046,.096),M.roof,tint(roof,r(.78,1.28)))
    }
    for(let x=-half+.19;x<half-.117;x+=.432)f.box(x,edge-.177,-.188,.069,.07,.347,M.wood,wood,.76,7)
    f.wire([-half+.049,3.53,-.151],[half-.059,3.39,-.176],.256,.013,soot,10)
    f.wire([-half+.049,3.48,-.146],[half-.059,3.383,-.174],.198,.009,0x494237,9)
    for(const [x,y,z] of [[-half+.049,3.511,-.154],[half-.059,3.39,-.174]]){
      f.bar([x,y,.001],[x,y,z],.016,M.metal,iron,5)
      f.bar([x,y-.048,z],[x,y+.041,z],.034,M.plain,0x988d72,6,.03,1)
    }
  })
}
function shade(f,w,r){
  const s=w*.5-.043
  const green=0x516561
  const n=30
  const point=(i,t)=>{
    const k=i/n
    const sag=sin(k*PI)*.058+sin(k*3*PI)*.022
    return [(k-.5)*s*2,3.114-.319*t-sag*t-.068*sin(t*PI)+.014*sin(i*1.671+t)*t,
      -.082-.806*t+.018*t*sin(i*1.329)]
  }
  for(let i=0;i<n;i++){
    const c=tint(green,.98+.081*sin(i*2.273))
    for(let j=0;j<3;j++)f.face(point(i,(j+1)/3),point(i+1,(j+1)/3),point(i+1,j/3),point(i,j/3),
      M.cloth,j===2&&(i===3||i===24)?0x726f5d:c,[.74,.84,.93,.79],[i/12,(2-j)/5,1/12,.2])
    const bottom=j=>{
      const [x,y,z]=point(j,1)
      return [x,y-.095-.024*sin(j*.842)-.025*(j%2),z+.014*cos(j*2.061)]
    }
    f.face(bottom(i),bottom(i+1),point(i+1,1),point(i,1),M.cloth,tint(c,.89),[.74,.64,.96,.86])

  }
  for(const i of [0,n]){
    const p=point(i,1),x=p[0]
    f.bar([x,2.29,-.018],p,.015,M.metal,iron,4)
    f.bar([x,3.11,-.054],p,.016,M.metal,iron,4)
    f.box(x,2.312,-.022,.056,.182,.069,M.metal,iron)
  }
  f.w.detail(1,()=>{
    for(let i=0;i<n;i+=3){
      const p=[...point(i,1)],q=[...point(i+3,1)]
      p[2]+=.017;q[2]+=.017
      f.bar(p,q,.015,M.metal,0x504236,4)
    }
    for(let i=0;i<5;i++){
      const j=i<3?1:27
      const a=point(j,1),b=point(j+1,1)
      const t=r(.09,.74),x=mix(a[0],b[0],t),y=mix(a[1],b[1],t)
      const z=mix(a[2],b[2],t)
      f.bar([x,y+.003,z],[x+.003,y-.062,z-.007],.003,M.cloth,0x3b3226,3)
    }
  })
}

function hatch(f,w,r){
  const L=-w*.5+.208,R=w*.5-.677,door=.91
  const a=L+door,b=R-a
  const x=(a+R)*.5
  const g=f.child(L+door/2,0,0)
  g.box(0,1.192,.494,door+.006,2.164,.798,M.plank,0x4e382b,[.56,.62,.96,.76],7)
  g.box(0,.123,.025,door+.032,.136,.263,M.stone,0x786f60)
  g.panel(0,1.641,.091,door-.144,.876,M.wood,0x67513a)
  g.panel(0,1.641,.087,door-.192,.797,M.glass,0x323d39)
  for(const i of [-1,1])g.panel(i*.113,1.641,.083,.033,.801,M.wood,wood)
  g.panel(0,1.695,.079,door-.178,.043,M.wood,wood)
  g.box(.291,1.051,.075,.051,.134,.053,M.metal,iron)
  g.panel(.291,1.051,.045,.029,.077,M.metal,0xb5a18a)
  g.panel(0,.694,.089,.695,.75,M.wood,wood)
  g.panel(0,.692,.087,.61,.654,M.plank,0x463326)
  f.box(0,2.593,.416,w-.028,.634,.929,M.wood,0x524437,.77)
  f.panel(x,1.153,.877,b,2.083,M.peel,0x66604d,[.47,.62,.37,.35])
  f.panel(x,.771,.871,b,1.315,M.tile,0xb4a788,[.42,.52,.78,.61])
  f.panel(x,1.375,.865,b,.067,M.tile,0x56766c)
  f.panel(x,1.769,.862,b-.144,.493,M.plank,0x45352a,.67)
  f.box(a,1.194,.436,.098,2.17,.92,M.wood,wood,.85,7)
  f.box(R,1.194,.423,.081,2.17,.914,M.wood,wood,.85,7)
  for(const u of [a+.046,R-.041])f.box(u,1.196,.087,.05,2.172,.053,M.metal,0x736451,.92,7)
  // The board tilts down towards the customer. Short side returns meet the lintel behind it.
  const lx=L+.16,rx=R-.113
  const p=(s,t)=>[s?rx:lx,2.235+.588*t+.022*s,-.104-.113*t+.008*s]
  f.face(p(0,0),p(1,0),p(1,1),p(0,1),M.sign,0xffffff,.96,ink(f,'lintel'))
  for(const i of [0,1]){
    const [x0,y0]=p(i,0),[,y1]=p(i,1)
    f.face(p(i,0),[x0,y0,-.033],[x0,y1,-.033],p(i,1),M.wood,wood)
  }
  f.face(p(0,0),p(1,0),[rx,2.257,-.031],[lx,2.235,-.031],M.wood,wood)
  // Two bent steel straps hang the fluorescent fitting from the lintel.
  for(const u of [-.656,.382])f.box(u,2.238,-.032,.034,.087,.047,M.metal,iron)
  f.box(-.127,2.171,-.033,1.304,.056,.096,M.metal,0x726452)
  f.bar([-.716,2.134,-.057],[.466,2.134,-.057],.021,M.plain,0xafaca2,6,.021,true)
  f.lamp(-.106,2.083,-.254,.39,.656,2.68)
  f.w.detail(1,()=>{
    f.wire([-.734,2.195,-.019],[-1.163,2.25,-.019],.057,.007,soot,6)
    for(const u of [-.709,.461])f.box(u,2.15,-.045,.041,.081,.063,M.plain,0x857c69)
    for(const k of [-1,1])f.box(x+k*.946,1.383,.74,.052,.237,.273,M.wood,wood,.71,7)
    f.box(x,1.52,.728,b-.22,.043,.281,M.wood,wood,.81)
  })
}

export function facade(f,width,depth,seed){
  const r=rng(seed^143823)
  const w=width-.054
  masonry(f,w,depth,r)
  hatch(f,w,r)
  shade(f,w,r)
}

export function shutter(f,width,open,prep){
  const L=-width/2+.027+.208+.91,R=width/2-.027-.677
  const x=(L+R)*.5,d=R-L-.108
  const y=open?1.858:prep?1.685:.181
  const height=2.283-y
  f.box(x,(y+2.283)*.5,.094,d,height,.028,M.metal,0x4b504a,.72)
  // A different crop follows each repaired length of the rolling shutter.
  // The horizontal joints align while the zinc oxidation changes across them.
  const slats=Math.round(14*height)
  let row=0
  for(let k=0;row<slats;k++){
    const count=Math.min(slats-row,[5,4,8,6,3,7][k])
    const h=height*count/slats,b=y+row*height/slats
    const u=[.163,.491,.801,.053,.347,.294][k]
    const v=[5,3,0,6,7,3][k]/14
    const z=.076
    f.panel(x,b+h/2,z,d,h,M.shutter,tint(0x6d7972,.92+.052*cos(k*2.77)),
      [.81,.93,.92,.8],[u,v,.975+.079*sin(k*2.35),count/14])
    row+=count
  }
  f.box(x,y-.028,.089,d+.017,.064,.052,M.metal,0x665b4b)
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const u=x+s*.725
      f.box(u,y-.018,.042,.148,.021,.04,M.metal,0x9d9079)
      for(const j of [-1,1])f.box(u+.067*j,y-.018,.059,.019,.019,.037,M.metal,iron)
    }
  })
  if(!open&&!prep)f.w.detail(2,()=>{
    // The wicket at the centre stays secured when the shutter is down.
    f.box(x-.013,.208,.058,.071,.147,.032,M.metal,0x635140)
    f.box(x-.015,.159,.022,.098,.071,.047,M.metal,0x907549)
    for(const j of [-1,1])f.box(x-.015+j*.025,.218,.035,.014,.059,.019,M.metal,0x978772)
    f.box(x-.015,.247,.035,.061,.013,.023,M.metal,0x8d7e61)
    f.panel(x-.014,.151,-.004,.01,.027,M.plain,soot)
  })
  if(open||prep)f.bar([-.696,2.134,-.057],[.446,2.134,-.057],.0217,M.light,0xf1f2de,6,.0217,1,.63)
}
