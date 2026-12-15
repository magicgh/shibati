import { M, PI, TAU, rng, tint, mix, min, max, floor, cos, sin } from './math.js'
import { apartments } from './skyline/apartments.js'
import { archedHall, offices } from './skyline/commercial.js'
import { hillside, substructure } from './skyline/hillside.js'
import { finish, mediaFacade } from './skyline/rooftops.js'

// View uphill from the steps. The old inner-city skyline includes small-tile
// offices, deep residential galleries, and first-generation curtain walls.
// The seed remainder selects a profile. Colours are deliberately low-chroma.
//                 spandrel   column    window    trim     cut   pitch  recess
const profiles = [
  /* red tile */ [0xab7360,0xb3ac96,0xa8aaa0,0x6b6158, .012, 3.03, .40],
  /* offices */  [0xd4d3c6,0xc6c4b8,0x77969e,0x647173, .032, 3.58, .30],
  /* hotel */    [0xc2b29d,0xd6cbbb,0x9b9b92,0x837467, .145, 3.36, .49],
  /* flats */    [0xb7b7a6,0xcecaba,0x90958b,0x787d77, .057, 3.04, .86],
  /* glass */    [0x577378,0xb4b6a7,0x6a9a9e,0x394f56, .114, 3.91, .21],
  /* galleries */[0xa59a83,0xbbae97,0x7f8379,0x635d52, .036, 3.17, .69]
]

// Four independent façade frames, with a shared octagonal footprint. Widths
// include each reveal. The outer cut ends coincide with the next elevation.
function perimeter(f, w, d, cut, draw){
  for(let side=0;side<4;side++){
    const l=side&1 ? d:w, depth=side&1 ? w:d
    const p=f.child(0,0,0,side*PI/2).child(0,0,-depth/2)
    draw(p,l-2*cut,side)
  }
}

// Terrace covers are split into a centre and trapezoidal edges. No projecting
// rectangular corners are visible over the diagonal windows when seen uphill.
function lid(f,w,d,cut,y,col,shade=1){
  const x=w/2,z=d/2
  f.floor(0,y,0,w,d-2*cut,M.concrete,col,shade)
  for(const s of [-1,1])f.face([-x,y,s*(z-cut)],[x,y,s*(z-cut)],[x-cut,y,s*z],[-x+cut,y,s*z],M.concrete,col,shade)
}

function fascia(p,span,y,h,z,col,m=M.tile,ao=1){
  p.panel(0,y+h/2,z,span,h,m,col,[ao*.89,ao*.91,ao*1.04,ao])
}

// A continuous masonry pier is cheaper and more legible at street distance
// than a grid of separate window boxes. Its returns meet the glazing plane.
function pier(p,x,y,h,w,front,back,col,m=M.concrete){
  p.panel(x,y+h*.5,front,w,h,m,col,[.79,.72,.96,1])
  for(const a of [x-w/2,x+w/2]){
    p.face([a,y,front],[a,y,back],[a,y+h,back],[a,y+h,front],m,col,[.77,.44,.65,.95])
  }
}

function base(f,w,d,h,cut,t,r){
  const [,stone,,edge]=profiles[t]
  const shop=r(.38,.6)*h
  perimeter(f,w,d,cut,(p,L,side)=>{
    const n=max(3,Math.round(L/3.92)),module=L/n
    const shopfront=t===0||t===3||t===5
    const screen=t===1||t===4
    const core=t===1 && (side&1)
    const col=shopfront?0x615f56:edge
    const width=screen?.38:t===2?.93:.54
    const high=core?h:shop
    p.panel(0,high/2,.78,L,high,shopfront?M.shutter:M.glass,0x3f524f,[.48,.52,.24,.21])
    for(let i=0;i<=n;i++)pier(p,-L*.5+module*i+(i===0?width*.5:i===n?-width*.5:0),0,high,width,.02,.81,col,M.stone)
    if(!core){
      const rows=shopfront?n:2*n
      p.panel(0,(h+shop)/2,.18,L,h-shop,M.skyline,tint(stone,.76),.92,[0,0,rows*.2,.2])
      for(const x of [-L*.5,L*.5])p.face([x,shop,0],[x,shop,.18],[x,h,.18],[x,h,0],M.concrete,col,.81)
      p.floor(0,shop,.45,L,.9,M.concrete,edge,.53)
      fascia(p,L,shop-.24,shopfront?.92:.61,0,tint(stone,.73),M.stone)
      if(shopfront){
        const left=L*.5-module*.5,span=module-width-.02
        for(let i=0;i<n;i++)p.panel(i*module-left,shop-.78,.019,span,.83,M.metal,
          [0x764537,0x516560,0x5e4941,0x4c5864,0x83745d][floor(r(0,5))],.86)
      }
      if(t===4)for(let i=1;i<n;i++)pier(p,module*(i-n*.5),shop,h-shop,.14,.03,.19,stone,M.metal)
    }else p.floor(0,h-.56,.42,L,.84,M.concrete,col,.55)
    fascia(p,L,h-.56,.56,0,stone)
    if(!core)p.floor(0,h-.56,.1,L,.2,M.concrete,edge,.54)
    const a=L*.5
    p.face([a,0,0],[a+cut,0,cut],[a+cut,h,cut],[a,h,0],M.stone,edge,[.49,.61,1,.94])
  })
  lid(f,w,d,cut,h,0x716e60)
}

// Blank gables dominate the white-tile office blocks. Only the paired fire
// stair windows and a slender vertical run of offices perforate the end wall.
function gable(p,L,y,h,n,side,casing){
  const q=side===1?1:-1
  const slit=min(1.9,L*.14)
  p.panel(0,y+.5*h,0,L,h,M.tile,casing,[.75,.81,.93,1.05])
  for(const a of [-1,1]){
    const x=(a*.79+q*.98)*slit
    p.panel(x,y+h*.5,-.044,slit*.94,h,M.skyline,0xb0b4a9,.91,[a*.4,0,.4,n*.2])
    p.panel(x+slit*.48,y+h*.5,-.05,.12,h,M.concrete,0xbcbdb4,.81)
  }
  const x=-q*L*.358
  pier(p,x,y,h,L*.17,-.32,.06,casing,M.tile)
  p.floor(x,y+h,-.16,L*.17,.32,M.concrete,0x817e74,.97)
  p.panel(x,y+h*.5,-.35,L*.109,h,M.skyline,0x767f79,.8,[.03,0,.2,n*.2])
  for(let k=0;k<n;k++){
    const floorY=y+(k+.79)*h/n
    p.panel(x,floorY,-.39,L*.17,.19,M.tile,0xb8b7ad,.96)
    if(k%5===0)p.panel(0,floorY+.21,-.036,L,.088,M.concrete,0x918c7e,.83)
  }
  fascia(p,L,y+h-.53,.53,-.1,casing)
}

// M.skyline stores a 5 x 5 grid of windows. Map one real storey to a
// cropped row, with integer horizontal phases so piers stay registered.
// Random row selection prevents identical patterns of lit windows upstairs.
function elevation(p,L,side,cut,y,start,n,pitch,t,r,jacket,compact,accents){
  const [wall,pale,glass,edge,,,reveal]=profiles[t]
  const residential=t===0||t===3||t===5
  const gallery=t===3||t===5 && !(side&1)
  const width=L-.02
  const pane=[1.72,2.11,2.46,1.93,1.73,2.04][t]
  const cols=max(4,Math.round(width/pane)),module=width/cols
  const end=y+n*pitch
  const strip=t===4?M.metal:M.tile
  const slabH=pitch*[.36,.40,.25,.25,.145,.29][t]
  const jamb=max(.26,min(module*.55,cut+.35))
  const casing=tint(pale,jacket)
  const mullion=t===4?.112:gallery?.19:t===2?.52:.34
  const group=t===4?2:t===2?1:gallery?2:3
  const phase=floor(r(0,5))
  const a=L*.5,diag=p.child(a+cut*.5,0,cut*.5,-PI/4)
  const flat=cut*Math.SQRT2
  if(t===1 && (side&1) && !start){
    diag.panel(0,(y+end)/2,0,flat,end-y,M.tile,casing,.91)
    gable(p,L,y,end-y,n,side,casing)
    return
  }
  // Returns close the deep reveal behind the two corner strips.
  for(const a of [-1,1])pier(p,a*(L-jamb)/2,y,end-y,jamb,0,reveal,casing,strip)
  for(let i=group;i<cols;i+=group){
    const x=module*(i-cols/2)
    const spine=t===0 && i===group
    const u=spine?module*.66:mullion
    if(n===1)p.panel(x,y+pitch/2,.012,u,pitch,strip,casing,.95)
    else pier(p,x,y,end-y,u,.012,reveal,spine?edge:casing,strip)
    if(spine)p.panel(x,(y+end)/2,-.08,u*.62,end-y,M.shutter,0x555751,.75)
  }
  // The broad edge of a bevelled tower carries a separate narrow grille.
  const fenestrated=t===4 || t===2 || t===3 && cut>1.1
  if(fenestrated){
    diag.panel(0,(y+end)/2,0,flat,end-y,M.skyline,tint(glass,.9),.92,[.03,0,.2*Math.max(1,Math.round(flat/2.1)),n*.2])
    for(const s of [-1,1])diag.panel(s*flat*.44,(y+end)/2,-.018,flat*.12,end-y,strip,casing,.93)
  }else diag.panel(0,(y+end)/2,0,flat,end-y,strip,casing,[.7,.75,.91,1])

  // Stairwell stacks often run outside the line of the balconies. The broad
  // end of a tan slab block has exposed concrete and narrow landing lights.
  const stack=!start && ((t===5 && side%2) || (t===0 && side===1))
  const sx=L*(side===1?-.23:.23),sw=min(4.95,L*.31)
  if(stack){
    const band=t===0?0x846452:0xaca38e
    pier(p,sx,y,end-y,sw,-.40,.12,band)
    p.floor(sx,end,-.20,sw,.4,M.concrete,edge)
    p.panel(sx,(y+end)/2,-.44,sw*.61,end-y,M.skyline,0x86847b,.84,[0,0,.4,n*.2])
    for(const s of [-1,1])p.panel(sx+s*sw*.44,(y+end)/2,-.448,.118,end-y,M.metal,edge,.68)
  }

  for(let i=0;i<n;i++){
    const row=start+i,low=y+pitch*i,top=low+pitch
    const belt=row>0 && row%11===0 && !gallery
    const trim=belt ? min(pitch*.58,slabH+.34) : slabH
    const paint=tint(belt?edge:wall,jacket*r(.94,1.04))
    const upper=top-trim
    const v=floor(r(0,5))
    const crop=gallery?.024:t===2?.013:.041
    const shift=(phase+floor(r(0,5)))/5
    const panelAO=gallery?[.71,.74,.37,.39]:[1.01,.98,.66,.69]
    // Tall residential slabs have up to 45 floors. Group four storeys
    // behind the projecting floor plates, keeping the deep sills intact.
    if(compact){
      const count=min(4,n-i)
      if(i%4===0)p.panel(0,low+.5*count*pitch,reveal,L,count*pitch,M.skyline,
        tint(glass,r(.92,1.04)),gallery?.69:.86,[shift,v/5+trim/(10*pitch),cols/5,.2*count])
    }else{
      // Split selected ribbons on a mullion, so the five-bay texture can't
      // turn the entire street into bright repeating windows at night.
      const split=cols>=7 && (v===1||v===3||v===0) && (n<=21||t===1||t===2)
      const bay=split?floor(cols*r(.35,.64)):cols
      const span=L*bay/cols
      const cy=(low+upper)/2
      p.panel((span-L)/2,cy,reveal,span,upper-low,M.skyline,tint(glass,r(.95,1.08)),
        panelAO,[shift,v/5+crop,bay/5,.2-2*crop])
      if(split){
        const phase=floor(r(0,5))*.2, v2=floor(r(0,5))
        p.panel(span/2,cy,reveal,L-span,upper-low,M.skyline,tint(glass,r(.94,1.05)),
          panelAO,[phase,v2/5+crop,(cols-bay)/5,.2-2*crop])
      }
    }
    // The lower surface of the slab and its head produce real parallax.
    // Offset the fascia from the posts to avoid horizontal z fighting.
    const z=.085
    fascia(p,L,upper,trim,z,paint,strip)
    p.floor(0,upper,(reveal+z)/2,L,reveal-z,M.concrete,edge,.58)
    if(i!==n-1)p.floor(0,top,(reveal+z)/2,L,reveal-z,M.concrete,pale,.92)
    if(fenestrated && ((!compact&&t!==2)||belt))fascia(diag,flat,upper,trim,-.095,paint,strip)
    if(gallery){
      // The old galleries are partially enclosed at different dates. Opaque
      // cheeks, dark balustrades and pale aluminium infills break the rhythm.
      p.panel(0,low+.43,.107,L,.86,M.concrete,tint(wall,r(.67,.92)),[.65,.72,.94,.98])
      if((!compact || i%2===side%2) && r()<.62){
        const span=2*module-.2
        const col=2*floor(r(0,floor(cols/2)))
        const x=(col+1-cols/2)*module
        const frame=r()<.44?0x9aabae:0xcdcbb9
        accents.push([1,()=>p.panel(x,(low+.86+upper)/2,.14,span,upper-low-.86,M.skyline,frame,.9,[.02,.23,.6,.14])])
      }
    }else if(t===4){
      p.panel(0,upper-.051,.092,L,.091,M.metal,edge,.75)
    }
    if(compact && (i+side)%3)continue
    const col=floor(r(0,cols)),x=(col+.5-cols/2)*module
    if(stack && Math.abs(x-sx)<sw/2+.5)continue
    if(r()<.29){
      const shade=r()<.83
      const mat=shade?M.glass:M.night
      const c=shade?(r()<.5?0x45565b:0x7d877f):(r()<.45?0xdcaa6c:0xc3d3d8)
      const span=module*.58,h=(upper-low)*.71
      accents.push([1,()=>p.panel(x,(low+upper)/2,reveal-.089,span,h,mat,c,[.89,.87,.63,.69])])
    }
    if(residential && (!compact || (i+side)%6===0) && r()<(t===0?.41:.22)){
      // Window AC on a rail. Two dark returns and the grille read at 60 m.
      const b=low+pitch-.6
      const air=r()<.5?0xa4a393:0xd1cfc0
      accents.push([5,()=>{
        p.panel(x,b,-.33,.82,.51,M.shutter,air,.98)
        p.floor(x,b-.255,-.115,.82,.43,M.metal,edge,.72)
        p.floor(x,b+.255,-.115,.82,.43,M.metal,air,.97)
        for(const j of [x-.41,x+.41])p.face([j,b-.255,-.33],[j,b-.255,.1],[j,b+.255,.1],[j,b+.255,-.33],M.metal,air,.71)
      }])
    }
  }
}

// An inclined band of blue-grey laminated panels below the upper office
// floors. Each corner meets both adjoining offsets, including narrow plots.
function shoulders(f,w,d,cut,x,z,bevel,y,h){
  perimeter(f,w,d,cut,(p,L,i)=>{
    const a=L/2,b=((i&1)?z:x)*.5-bevel
    const v=((i&1)?w-x:d-z)*.5
    p.face([-a,y,0],[a,y,0],[b,y+h,v],[-b,y+h,v],M.glass,0x5c777f,[.71,.69,.95,.94])
    p.face([a,y,0],[a+cut,y,cut],[b+bevel,y+h,v+bevel],[b,y+h,v],M.metal,0x536a73,.89)
    for(let j=0;j<=5;j++){
      const k=j*.4-1
      p.face([k*a-.088,y,-.036],[k*a+.088,y,-.036],[k*b+.088,y+h,v-.036],[k*b-.088,y+h,v-.036],M.metal,0x949d9b)
    }
  })
}

function crown(f,w,d,baseY,h,t){
  const [,pale,,edge]=profiles[t]
  const wh=w*.56,dh=d*.46
  const aerial=t===4||t===1
  const room=aerial?h*.46:t===3?h*.55:t===5?h*.62:h*.79
  const top=baseY+room
  if(t!==2){
    f.box(0,baseY+room*.5,0,wh,room,dh,M.concrete,tint(pale,.89),.93,6)
    f.box(0,top-.19,0,wh+.38,.38,dh+.38,M.metal,edge,1,4)
    for(const s of [-1,1]){
      const p=f.child(0,0,0,s===-1?0:PI)
      p.panel(.08*wh,baseY+room*.52,-dh/2-.09,wh*.57,room*.41,M.shutter,0x514f47,.76)
      p.box(-wh*.32,baseY+room*.5,-dh*.5-.09,.19,room,.19,M.metal,0x74695a,1,6)
    }
  }
  if(t===2){
    // High parapet and slit windows of a stone-faced hotel mechanical storey.
    const W=w*.91,D=d*.9,C=min(W,D)*.113
    perimeter(f,W,D,C,(p,L)=>{
      const a=L/2
      p.panel(0,baseY+room*.5,0,L,room,M.tile,pale,[.78,.83,1,.92])
      p.face([a,baseY,0],[a+C,baseY,C],[a+C,top,C],[a,top,0],M.tile,pale,.88)
      for(const x of [-.28,0,.28])for(const k of [-.19,.19]){
        p.panel(x*L+k,baseY+room*.55,-.045,.21,room*.58,M.glass,0x656762,.82)
      }
    })
    lid(f,W,D,C,top,0x969081)
    const z=-dh*.23
    f.box(0,(top+baseY+h)*.5,z,W*.88,h-room,.29,M.metal,0x565b58,.92)
    for(const s of [-1,1])f.bar([W*.35*s,top,z+dh*.63],[W*.35*s,baseY+h-.12,z],.095,M.metal,edge,4)
  }else if(aerial){
    const mast=h-room
    for(let i=0;i<3;i++){
      const a=TAU*i/3,rad=min(wh,dh)*.43
      const p=[rad*cos(a),top,rad*sin(a)]
      f.bar(p,[0,top+mast*.55,0],.043,M.metal,edge,3)
    }
    f.bar([0,top,0],[0,baseY+h,0],.25,M.metal,0xa09788,7,.061)
    f.bar([0,top+.48*mast,0],[0,top+.55*mast,0],.43,M.metal,edge,6)
    for(const s of [-1,1]){
      f.box(s*.54,top+.31*mast,0,.28,mast*.33,.31,M.metal,pale,1,4)
      f.bar([0,top+.29*mast,0],[s*.54,top+.29*mast,0],.09,M.metal,edge,4)
    }
  }else if(t===3){
    // Double rim of a steel advertising support above the white galleries.
    for(let i=0;i<16;i++){
      const a=TAU*i/16,b=TAU*(i+1)/16
      const point=(t,y)=>[w*.423*cos(t),y,d*.416*sin(t)]
      const y=baseY+h
      for(const rim of [y-.75,y])f.face(point(a,rim-.19),point(b,rim-.19),point(b,rim),point(a,rim),M.metal,0x968a6d,.96)
      if(i%2===0)f.bar(point(a,baseY),point(a,y-.055),.101,M.metal,edge,4)
      else f.face(point(a,y-.83),point(a+.037,y-.83),point(b,y-.12),point(b-.037,y-.12),M.metal,edge)
    }
  }else if(t===5){
    // Raised concrete storage tank, lift room with offset flue and outlet.
    const b=baseY+h
    f.box(-wh*.19,(top+b)*.5,0,wh*.53,b-top,dh*.83,M.concrete,0x948e78,.88,6)
    f.box(-wh*.19,b-.12,0,wh*.56,.24,dh*.87,M.tile,0x776a54,.94,4)
    f.bar([wh*.29,top,0],[wh*.29,b-.11,0],.36,M.metal,edge,7)
    f.box(wh*.29,b-.16,0,1.05,.17,.95,M.metal,0x776b59,.9)
    f.bar([-wh*.24,baseY,-dh*.6],[-wh*.24,b-.46,-dh*.6],.115,M.metal,edge,5)
    f.bar([-wh*.24,b-.46,-dh*.6],[-wh*.24,b-.46,-dh*.37],.115,M.metal,edge,5)
  }else{
    // Weathered open sign truss above the lift room.
    const l=wh*.49,z=-dh*.43,y=baseY+h
    f.box(0,y-.12,z,l*2,.24,.39,M.metal,edge)
    for(let i=0;i<6;i++){
      const x=mix(-l,l,i/5)
      f.box(x,(top+y)/2,z,.16,y-top,.19,M.metal,edge,1,6)
      f.bar([x,top,z+dh*.42],[x,y-.16,z],.075,M.metal,edge,3)
    }
  }
}

// Coordinates are centred in the plot. All roof equipment is included in
// height. A separate local stream also makes repeated towers reproducible.
export default function tower(plot,width,depth,height,seed){
  // The distant mesh is always visible. Emit into a single 10 m cell at
  // the plot centre instead of submitting 10–25 batches for one building.
  // Use the existing cell map without changing the host frame or its LOD.
  const f=plot.child(0,0,0)
  const world=Object.create(plot.w)
  world.lod=-1
  world.faces=0
  const batch=world.cell(f.x,f.z)
  world.cell=()=>batch
  f.w=world
  finish(world,seed|0)
  const accents=[]
  try{
    const key=seed|0,r=rng(Math.imul(key,0x85ebca6b)^0x71a3cb49)
    const t=((key%6)+6)%6
    const spec=profiles[t]
    const plinth=min(10.4,height*.142)*r(.93,1.03)
    const roof=min(height*.115,t===4?16:t===1?11:7.9)*r(.83,1)
    const floors=Math.round((height-plinth-roof)/spec[5])
    const pitch=(height-plinth-roof)/floors
    const step=t===4?max(2,Math.round(floors*.135)):t===2?2:t===1?2:1
    const w=width-r(1.08,1.85),d=depth-r(1.08,1.85)
    const cut=min(w,d)*spec[4]
    const index=floor(key/6)-231
    if(plot.w.lod===-1)substructure(f,width,depth)
    base(f,width,depth,plinth,cut,t,r)
    if([0,1,3,5,6,9,10,11,16,18].includes(index)){
      const paired=index<2
      apartments(f,paired?width-1.384:min(w,width-1.346),paired?depth-1.362:min(d,depth-1.346),
        plinth,height,index,r)
      return
    }
    if(index===2)return archedHall(f,w,d,plinth,height,r)
    if(index===4||index===8||key===512)return offices(f,w,d,plinth,height,key===512?512:index,r)
    if(index>=12&&index<=19||index>=20&&index<68&&index%3!==2)
      return hillside(f,w,d,plinth,height,index,r)
    let y=plinth
    for(const k of [0,1]){
      const start=k?floors-step:0,n=k?step:floors-step
      const W=k?w*(t===4?.71:.85):w,D=k?d*(t===2?.97:.82):d
      const bevel=k?cut*.7:cut
      const p=f.child(k&&t===5?w*.06:0,0,k&&t===1?d*.07:0)
      if(k&&t===4)shoulders(f,w,d,cut,W,D,bevel,y,pitch*.95)
      perimeter(p,W,D,bevel,(side,L,index)=>{
        const compact=(t===3 && floors>=27) || ((t===5||t===0) && floors>=32)
        elevation(side,L,index,bevel,y,start,n,pitch,t,r,r(.94,1.02),compact,accents)
      })
      y+=n*pitch
      lid(p,W,D,bevel,y,0x79776b)
      if(k)crown(p,W,D,y,roof,t)
    }
    // Fit optional glazing changes and whole AC units after the envelope.
    // Reserve structural features even for an unusually dense random seed.
    for(const [cost,draw] of accents)if(world.faces+cost<=1400)draw()
    if(index===62)mediaFacade(f,w,d,plinth,(floors-step)*pitch,pitch,index,.7,-.45)
  }finally{ plot.w.faces+=world.faces }
}
