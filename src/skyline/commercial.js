import { M, PI, cos, sin, min, max, tint, floor } from '../math.js'
import { plan, section, belt, deck, cover } from './section.js'
import { panes } from './panes.js'
import { officeCrown, wash, bulb, tube } from './illumination.js'

const tile=0xd3cdb9,stone=0xaba99b,bronze=0x736750

// Stepped caps are assembled from short, tapered rings. This also preserves
// the silhouette of the old rooftop domes when seen through a street gap.
function drum(f,y,h,radius,profile,segments){
  for(let i=1;i<profile.length;i++){
    const [v0,a]=profile[i-1],[v1,b,col,m]=profile[i]
    f.bar([0,y+h*v0,0],[0,y+h*v1,0],a*radius,m,col,segments,max(.016,b*radius))
  }
}
function cupola(f,y,h,radius,c,k){
  drum(f,y,h,radius,[
    [0,.795],[.096,.84,stone,M.concrete],[.119,.97,bronze,M.metal],
    [.26,1,c,M.metal],[.414,.941,c,M.metal],[.546,.732,c,M.metal],
    [.688,.36,c,M.metal],[.773,.096,c,M.metal],
    [.811,.119,bronze,M.metal],[.833,.037,bronze,M.metal],[1,.012,0x908365,M.metal]
  ],k)
}
function arch(p,x,y,w,h){
  const c=0x516b72,a=w*.5
  const point=(k,scale,z)=>{
    const t=k*PI/6
    return [x+a*cos(t)*scale,y+sin(t)*h*scale,z]
  }
  for(let k=0;k<6;k++){
    const a=point(k,1,-.166),b=point(k+1,1,-.166)
    const mid=[x,y,-.166]
    if(k%2===0)p.face(mid,a,b,point(k+2,1,-.166),M.glass,c,.87)
    p.face(a,b,point(k+1,1.23,-.198),point(k,1.23,-.198),M.tile,stone)
  }
}

// Zhongxing Road had a place of worship on the eighteenth floor before
// relocation. The four corner towers and blue-green arched bays correspond
// to that earlier high rise, not the low detached hall at the newer site.
export function archedHall(f,w,d,y,h,r){
  const roof=h-9.64
  const edges=section(f,plan(w,d,1.08,1,(point,a)=>point(-a,0)))
  const levels=15,pitch=(roof-y-2.15)/levels
  for(const e of edges){
    const {p,kind,length:l,side,visible}=e
    p.panel(0,(roof+y)*.5,0,l,roof-y,M.tile,tile,[.73,.81,1,.95])
    belt(e,roof-.72,.72,.228,M.tile,tile,.99,true)
    if(kind==='corner')continue
    const n=side%2?3:5
    const width=l*(n===3?.46:.598),bay=width/n
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*bay
      const span=bay*.722
      p.panel(x,y+levels*pitch*.5,-.121,span,levels*pitch,M.skyline,
        tint(0x547480,r(.87,1.07)),.963,[.4*(i%3),.014,.4,levels*.2])
      arch(p,x,y+levels*pitch,span,1.177)
      if(!visible)continue
      for(const s of [-1,1])p.panel(x+s*span*.522,(y+roof-2.11)*.5,-.169,.18,levels*pitch,M.tile,stone)
    }
    for(const s of [-1,1]){
      p.box(s*l*.439,(roof+y)*.5,-.19,l*.084,roof-y,.465,M.tile,0xd1c9b8,.94,7)
      p.panel(s*l*.434,(roof+y)*.5,-.497,.42,roof-y,M.tile,stone,.89)
      if(visible)wash(p,s*l*.434,roof-4.78,-.518,l*.079,8.84,0xedc27b)
      if(side%2&&visible)p.panel(s*l*.312,(roof+y)*.5,-.067,l*.079,roof-y,
        M.skyline,0x8e9794,.89,[.22,0,.166,levels*.2])
    }
    for(let j=0;j<levels;j++){
      p.panel(0,y+j*pitch+.355,-.159,width,.591,M.tile,j%3?0xaba899:tile,.96)
    }
    if(visible)tube(p,0,roof-.31,-.262,l,.219,0xb48a51)
  }
  deck(edges,roof,0x828373)
  const room=2.946
  f.box(0,roof+room*.5,0,w*.476,room,d*.44,M.tile,tile,.92,4)
  f.box(0,roof+room-.132,0,w*.491,.264,d*.458,M.stone,stone,.95,4)
  cupola(f,roof+room,h-roof-room,min(w,d)*.157,0x65867a,14)
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const p=f.child(w*.389*sx,roof,d*.388*sz)
    p.box(0,.368,0,3.08,.736,3.08,M.tile,stone,.96,4)
    drum(p,.71,5.87,1.293,[[0,.92],[.59,.793,tile,M.tile],[.62,1.12,stone,M.stone],
      [.68,1.06,0xafa286,M.metal],[.725,.724,stone,M.metal],
      [.95,.73,0x536f73,M.glass],[1,.942,tile,M.tile]],8)
    cupola(p,6.58,2.47,1.16,0x95815a,8)
    for(const z of [-1.39,1.39])bulb(p,0,4.75,z,.487,0xf2b464)
  }
}

function flutedOffice(e,y,n,pitch,r,wide,turn,cream,dark){
  const {p,length:l,visible,kind}=e
  const h=n*pitch
  if(kind==='rib'){
    p.panel(0,y+h*.5,0,l,h,M.tile,cream,[.64,.69,1,.97])
    if(l>.62)p.panel(l*.16,y+h*.5,-.089,l*.125,h,M.metal,dark,.94)
    return
  }
  const glass=kind==='corner'||kind==='sash'||turn
  const casements=max(1,Math.round(l/(glass?1.69:1.963)))
  const tint0=glass?0x597a82:0x8b9894
  const shade=tint(tint0,r(.89,1.04))
  const head=glass?.326:.987
  // Office screens wrap around the curved nose. The grid follows the arc
  // rather than stopping at a square, unglazed end wall.
  for(let i=0;i<n;i+=4){
    const k=min(n-i,4)
    p.panel(0,y+(i+.5*k)*pitch,0,l,pitch*k,M.skyline,shade,.97,
      [.2*floor(r(0,5)),.017,.2*casements,k*.2])
  }
  if(!visible)return
  const narrow=l<3.45
  for(let j=0;j<n;j++){
    const low=y+j*pitch,plant=j!==0&&j%13===0
    const slab=plant?head+.76:head
    if(!glass&&l>4.29&&wide){
      panes(p,low+slab,-.096,pitch-slab,l,Math.round(l/4.18),2,r,.193)
    }
    if(glass&&narrow){
      p.panel(0,low+slab*.5,-.096,l,slab,M.metal,plant?dark:0x729099,.88)
    }else belt(e,low,slab,glass?.15:.233,glass?M.metal:M.tile,plant?dark:glass?0x6e9294:cream,1)
    if(plant)p.panel(0,low+slab*.614,-.279,l,.417,M.shutter,dark)
  }
  const step=l/casements
  for(let j=0;j<=casements;j++){
    const exterior=j===0||j===casements
    const thickness=glass?.12:exterior?.44:.194
    const x=(j-casements*.5)*step+(j===0?.5:j===casements?-.5:0)*thickness
    const c=glass?(exterior?0x899d9f:0x424e50):cream
    const z=glass?-.176:-.326
    p.panel(x,y+h*.5,z,thickness,h,glass?M.metal:M.tile,c,[.75,.79,1.02,.91])
    if(!exterior||glass)continue
    const u=x+(j===0?.5:-.5)*thickness
    p.face([u,y,z],[u,y,0],[u,y+h,0],[u,y+h,z],M.tile,cream,[.66,.32,.62,.8])
  }
}

function equipment(f,w,d,y,h,pale,edge){
  const top=y+h*.53
  f.box(0,(y+top)*.5,0,w*.81,top-y,d*.77,M.tile,pale,.97,4)
  f.box(0,top-.185,0,w*.829,.37,d*.79,M.metal,edge,1,4)
  for(const s of [-1,1]){
    const q=f.child(0,0,0,s===1?0:PI)
    q.panel(0,(y+top)*.5,-d*.391,w*.57,(top-y)*.514,M.shutter,0x414d4c,.8)
    for(let k=-2;k<=2;k++)q.panel(.137*w*k,(y+top)*.5,-d*.399,.134,(top-y)*.62,M.metal,pale,.81)
  }
  cover(f,0,0,top+.138,w*.662,d*.694,h*.392,0x63736e,true)
  const p=f.child(0,top+h*.392+.138,0)
  const mast=h*.078-.138
  p.bar([0,0,0],[0,mast,0],.242,M.metal,edge,6,.057)
}

// Distinct shafts rather than two scaled copies of the same extrusion.
// The older arc-front block has an opaque flank. The tall stone-faced
// office has two risers either side of a long blue central screen.
export function offices(f,w,d,y,h,index,r){
  const round=index===8,classic=index===512
  const roof=classic?11.42:round?5.25:8.3
  const floors=Math.round((h-y-roof)/(classic?3.76:3.55))
  const pitch=(h-y-roof)/floors
  const cream=round?0xc5b8a3:classic?0xc6c4b6:0xcecbbc
  const dark=round?0x726966:0x586865
  let low=y,roofW=w,roofD=d
  const sections=classic?[floors-7,4,3]:round?[floors-3,3]:[floors-5,3,2]
  for(let k=0;k<sections.length;k++){
    const n=sections[k],end=low+n*pitch
    const a=w*(round?1-k*.156:classic?1-k*.091:1-k*.109),b=d*(1-k*.071)
    const cut=min(a,b)*(round?.244:classic?.086:.048)
    roofW=a;roofD=b
    const edges=section(f,plan(a,b,cut,round?4:1,(point,u,i)=>{
      if(round||k){
        point(-u,0,round&&i%2?'rib':k===2?'sash':'windows')
        return
      }
      if(i%2){
        point(-u,0,'rib')
        point(-u*.724,0,'windows')
        point(u*.43,0,'rib')
        point(u*.664,0,'sash')
      }else{
        point(-u,0,'windows')
        point(-u*.43,0,'rib')
        point(-u*.327,.713,'sash')
        point(u*.327,.713,'rib')
        point(u*.43,0,'windows')
      }
    }))
    for(const e of edges){
      flutedOffice(e,low,n,pitch,r,!k,round,cream,dark)
      belt(e,end-.406,.406,.398,M.tile,cream,1,true)
      officeCrown(e,low,end,index,k)
    }
    deck(edges,end,0x77756b)
    low=end
  }
  if(round){
    const w0=roofW*.54,d0=roofD*.46
    f.box(0,low+roof*.29,0,w0,roof*.58,d0,M.render,cream,.91,4)
    f.box(0,low+roof*.56,0,w0+.41,roof*.04,d0+.41,M.tile,dark)
    f.box(0,low+roof*.788,0,w0*.398,roof*.423,d0*.67,M.shutter,0x748081,.94,4)
  }else equipment(f,roofW,roofD,low,roof,cream,dark)
}
