import { household } from './householdTraces.js'
import {M, PI, TAU, cos, sin, rng, tint, min, max, floor, mix, cross, unit, sub} from '../math.js'

// The roof garden above the shop roofs in the old neighbourhood: groups of
// four narrow parapet lights, blackened window hoods and a later lean-to.
const paints = [0xb5ad98, 0xa6a496, 0xb8b4a5, 0x9e9a88, 0xc1b79e]
const shutters = [0x51645c, 0x3f5654, 0x63574a, 0x785945, 0x675d50]
const cloths = [0x894838, 0x49616b, 0x944f47, 0xd0ba9c, 0x7e8b93]
const rust = 0x544337
const choose = (r,items) => items[floor(r(0,items.length))]

// Keep all the surviving patches of plaster on one continuous texture grid.
function plaster(g,l,r,b,t,paint,hue,shade=1,z=0) {
  g.panel((l+r)/2,(b+t)/2,z,r-l,t-b,M.render,paint,shade,
    [l/4.74+hue,b/5.83,(r-l)/4.74,(t-b)/5.83])
}

// Wet corners, fan-shaped discolouration and isolated narrow drips from the
// lip of each sill. The plaster grain continues through the pigment changes.
function weeps(g,r,x,y,w,h,paint,hue,deep) {
  const count=deep?4:2
  for(let i=0;i<count;i++){
    const px=x+r(-w,w)*.4,a=r(.014,.18)*w,b=a*r(.08,.86),s=r(-.034,.034)
    const bottom=y-h*r(.28,1)
    const z=-.0021-.00125*i
    g.face([px-b+s,bottom,z],[px+b+s,bottom+.027,z],[px+a,y,z],[px-a,y,z],
      M.peel,paint,[.81,.89,r(.11,.43),r(.18,.57)],
      [(px-a)/4.74+hue,bottom/5.83,2*a/4.74,(y-bottom)/5.83])
  }
}

// A real opening in the masonry, with a dark bevel in front of a sealed sash.
function reveal(g,x,y,w,h,d,c) {
  const l=x-w/2,r=x+w/2,t=y+h
  for(const p of [l,r])g.face([p,y,0],[p,y,d],[p,t,d],[p,t,0],M.concrete,c,[.69,.48,.43,.74])
  g.floor(x,t,d/2,w,d,M.concrete,c,.47)
  g.floor(x,y,d/2,w,d,M.concrete,c,[.93,.95,.66,.64])
}

function sash(g,r,x,y,w,h,front,ground,paint,hue,balcony) {
  const d=front?.157:.13
  reveal(g,x,y,w,h,d+.012,paint)
  const p=g.child(x,y,d),wood=choose(r,shutters)
  const lit=!ground&&r()<.152
  const cols=w>1.25?3:2
  const gap=.057,pane=(w-2*gap)/cols
  const light=lit?0xe6bd84:choose(r,[0x475157,0x363936,0x3e4747,0x434e4b])
  // A dim wool curtain is visible through a few panes. The open leaf is
  // hinged at the jamb so that its cast shadow falls across the deep reveal.
  const open=front&&!ground&&r()<.26
  const left=r()<.5
  const openIndex=left?0:cols-1
  const drape=front&&r()<.82?floor(r(0,cols)):-1
  p.panel(0,h/2,.004,w+.011,h+.009,M.wood,tint(wood,.83),.86)
  for(let i=0;i<cols;i++){
    const u=pane*(i+.5-cols/2)
    const move=open&&i===openIndex,curtain=i===drape
    const tone=curtain&&!lit?choose(r,[0xa09280,0x756866,0x806353]):tint(light,r(.73,1.17))
    const m=lit?M.night:curtain?M.cloth:M.glass
    const tinting=[.73,.88,.74,.58]
    p.panel(u,h/2,-.003,pane-.034,h-2*gap,move?M.plain:m,move?0x171a18:tone,tinting)
    if(move){
      const sign=left?1:-1
      const q=p.child(u-sign*pane*.5,gap,-.016,sign*r(.64,1.34))
      q.panel(sign*pane/2,h*.386,0,pane,h*.772,M.wood,wood)
      q.panel(sign*pane/2,h*.38,-.008,pane-.063,h*.76-.057,M.glass,0x4c5a59)
      q.panel(sign*pane/2,h*.429,-.013,pane,.031,M.wood,wood)
      q.panel(sign*pane/2,h*.38,.008,pane-.063,h*.76-.057,M.glass,0x596266)
      q.panel(sign*pane/2,h*.429,.013,pane,.031,M.wood,wood)
    }
  }
  p.panel(0,h*.806,-.014,w,.054,M.wood,wood)
  if(front){
    p.w.detail(1,()=>{
      for(let i=1;i<cols;i++){
        const u=pane*(i-cols*.5)
        p.panel(u,h/2,-.021,.046,h,M.wood,tint(wood,1.11))
      }
      if(!open)p.panel(0,h*.419,-.019,w,.026,M.wood,tint(wood,.79))
      if(ground){
        for(let i=1,n=Math.ceil(w/.135);i<n;i++){
          const u=w*(i/n-.5)
          p.panel(u,h/2,-d+.016,.015,h,M.metal,0x393a34)
        }
        for(const t of [.26,.77])p.panel(0,h*t,-d+.012,w,.028,M.metal,rust)
      }
    })
    // Sills stay inside the path's ten-centimetre clearance at street level.
    const lip=ground?.085:.156
    if(!balcony)g.box(x,y-.049,-lip*.49,w+.165,.098,lip,M.concrete,0x958a79,.94,1)
    g.box(x,y+h+.066,-.108,w+.292,.131,.226,M.peel,tint(paint,.69),.98,1)
    g.w.detail(1,()=>{
      const cap=y+h+.159
      const b=w/2+.146
      g.face([x-b,cap-.03,-.221],[x+b,cap-.03,-.221],
        [x+b,cap+.0275,-.278],[x-b,cap+.0275,-.278],M.concrete,0x72685b,.95)
      g.floor(x,cap+.0275,-.139,w+.292,.278,M.concrete,0x847e6e)
      for(const side of [-1,1]){
        const a=x+b*side
        g.face([a,cap-.03,0],[a,cap-.03,-.221],[a,cap+.0275,-.278],[a,cap+.0275,0],
          M.concrete,0x766f60)
      }
      if(!balcony)for(const s of [-1,1])weeps(g,r,x+s*(w*.5-.066),y-.09,.29,min(y-.16,r(.49,.99)),paint,hue,false)
    })
  }
}

// A small, hand-inked 福 on the closed timber door. Each stroke tapers;
// keeping it in the geometry also works when the sign atlas is already full.
function blessing(g) {
  g.face([-.188,.001,0],[.009,-.189,.002],[.195,.008,.002],[.003,.199,0],
    M.cloth,0xb72f20,[.73,.88,1,.96],[0,0,.34,.34])
  const stroke=(a,b,x,y,size)=>{
    const dx=x-a,dy=b-y
    const d=.001*(size/Math.hypot(dx,dy))
    const l=-dy*d,h=dx*d
    const u=(a-50)*.00194,v=(50-b)*.00194
    const i=(x-50)*.00194,j=(50-y)*.00194
    g.face([u+l,v+h,-.003],[u-l*.85,v-h*.85,-.003],[i-l*1.25,j-h*1.25,-.003],
      [i+l*1.06,j+h*1.06,-.003],M.plain,0x261712)
  }
  stroke(9,3,21,12,9)
  stroke(2,27,32,22,7)
  stroke(32,21,2,63,7)
  stroke(18,45,16,96,9)
  stroke(22,44,33,58,6)
  stroke(36,12,95,7,7)
  stroke(45,22,48,44,6)
  stroke(45,23,87,19,6)
  stroke(88,17,85,43,8)
  stroke(47,42,84,40,6)
  stroke(39,51,40,94,7)
  stroke(39,54,94,50,7)
  stroke(94,49,92,95,8)
  stroke(40,73,91,70,5)
  stroke(67,52,66,90,7)
  stroke(39,91,93,90,6)
}

function doorway(g,r,x,w,h,paint,traces) {
  reveal(g,x,.075,w,h-.075,.225,paint)
  const t=g.child(x,.075,.208)
  const color=choose(r,shutters)
  const panelH=h-.453
  t.panel(0,(h-.075)*.5,.008,w+.011,h-.066,M.wood,0x362b20)
  t.panel(0,panelH+.178,-.01,w-.113,.225,M.glass,0x323834)
  for(let i=-2;i<=2;i++)t.panel(w*i/6,panelH+.184,-.017,.026,.267,M.metal,rust)
  t.box(0,panelH,-.013,w,.096,.089,M.wood,tint(color,.71),.91,1)
  for(const side of [-1,1]){
    const c=tint(color,r(.84,1.12)),x=w*.236*side,b=w*.46
    t.panel(x,panelH*.499,-.018,b,panelH-.079,M.plank,c,[.56,.61,.99,.87])
    for(const s of [-1,1])t.box(x+s*(b/2-.035),panelH*.49,-.026,.067,panelH-.073,.038,
      M.wood,tint(c,.84),1,7)
    for(const y of [.111,.87,panelH-.136])
      t.box(x,y,-.032,b-.094,.112,.05,M.wood,tint(c,1.094),.91,9)
    t.w.detail(2,()=>{
      for(const j of [.236,panelH-.259]){
        t.panel(side*(w*.46-.081),j,-.058,.18,.058,M.metal,rust)
        t.bar([side*w*.46,j-.049,-.065],[side*w*.46,j+.048,-.065],.018,M.metal,0x524432,4)
      }
      t.panel(side*.096,1.075,-.052,.063,.137,M.metal,0x6f5b3b)
      t.bar([side*.096,1.12,-.066],[side*.094,1.03,-.084],.011,M.metal,0x806c48,4)
    })
  }
  t.w.detail(2,()=>{
    if(r()<.71&&traces.spring)blessing(t.child(-w*.233,1.431,-.037))
    t.box(0,.878,-.068,.285,.037,.023,M.metal,0x534231)
    t.bar([.019,.824,-.096],[.021,.907,-.083],.007,M.metal,0x796342,4)
    t.box(.024,.821,-.104,.07,.059,.029,M.metal,0x95724c)
  })
  traces.door(t,w)
  g.box(x,.037,0,w+.14,.078,.166,M.stone,0x797363,.91,5)
  g.box(x,h+.064,-.226,w+.328,.125,.47,M.concrete,0x908c78,1,1)
  g.lamp(x,h-.258,-.351,.96,.76,2.79)
  g.w.detail(1,()=>{
    g.box(x,h+.142,-.246,w+.39,.044,.51,M.peel,0x757366)
    // Small enamel shade, porcelain socket and tungsten bulb.
    g.bar([x,h,-.248],[x,h-.116,-.248],.024,M.metal,rust,5)
    g.bar([x,h-.112,-.248],[x,h-.17,-.248],.032,M.metal,0x45605e,8,.116)
    g.bar([x,h-.171,-.248],[x,h-.228,-.248],.029,M.night,0xf6ce88,6,.036,1)
  })
}

// A weathered single-phase meter case under a pair of slack service lines.
// The wiring follows the wall above the entrance and bends down to the box.
function meter(f,r,x,span,y) {
  const g=f.child(x,1.438,0)
  g.box(0,0,-.027,.262,.38,.079,M.metal,0x655f4e,.96,1)
  g.panel(0,-.004,-.07,.231,.341,M.metal,0x777866,.83)
  g.panel(0,.061,-.073,.163,.119,M.glass,0x2c302e)
  g.w.detail(2,()=>{
    g.panel(0,.069,-.077,.131,.047,M.plain,0xb5ab8c,.69)
    g.panel(.008,.069,-.081,.107,.026,M.plain,0x2b251e)
    for(let i=0;i<4;i++)g.panel(i*.024-.031,.07,-.084,.007,.017,M.plain,0xb9ac8e)
    for(let i=0;i<3;i++)g.panel(-.022,-.057-i*.021,-.076,.109,.008,M.metal,0x30291d)
    g.panel(.082,-.089,-.081,.037,.064,M.metal,0x4b3d30)
    g.box(0,.194,-.043,.295,.019,.094,M.metal,0x786856,1,5)
  })
  const lo=-span*.5+.062,hi=span*.5-.062
  f.bar([x-.071,1.618,-.036],[x-.071,y,-.036],.013,M.metal,0x5d5848,4)
  f.bar([x+.032,1.62,-.032],[x+.017,y+.038,-.055],.008,M.plain,0x373128,3)
  f.w.detail(1,()=>{
    f.wire([lo,y+.095,-.054],[x,y,-.054],r(.025,.096),.012,0x302b25,3)
    f.wire([x,y,-.054],[hi,y+.072,-.069],r(.025,.098),.013,0x312b25,3)
    const strand=(u,k)=>[mix(lo,hi,u),y+.15+.041*u-.636*u*(1-u)+k,-.049]
    for(let i=0;i<5;i++)
      f.face(strand(i/5,0),strand((i+1)/5,0),strand((i+1)/5,.02),strand(i/5,.02),M.plain,0x362b25)
    f.box(x,y+.022,-.051,.096,.14,.071,M.wood,0x544635,.98,1)
  })
}

function porch(g,r,w,paint,hue) {
  const c=tint(paint,.824),z=-.827
  g.box(0,-.005,z*.5,w,.146,-z+.022,M.concrete,0x7c7460,.97,1)
  const wall=g.child(0,0,z+.029)
  wall.box(0,.383,.003,w,.646,.126,M.peel,c,1,4)
  wall.box(0,.735,0,w+.044,.063,.147,M.concrete,0x918673,.96,4)
  for(const s of [-1,1]){
    const x=s*(w*.5-.052)
    g.box(x,.382,z*.43,.103,.644,-z*.868,M.render,c,.95,4)
    g.bar([x,.966,z],[x,.963,-.005],.019,M.metal,rust,4)
  }
  wall.bar([-w*.5,.968,0],[w*.5,.968,0],.022,M.metal,0x584436,5)
  wall.w.detail(1,()=>{
    for(let j=0;j<=6;j++){
      const x=(w-.06)*(j/6-.5)
      wall.panel(x,.851,0,.021,.243,M.metal,rust)
    }
    for(const s of [-1,1])weeps(wall.child(0,0,-.062),r,s*w*.32,.7,.359,.471,c,hue,false)
    // A folded facecloth hangs across the rail and clears the concrete lip.
    const q=wall.child(w*.193,.985,-.129)
    const fabric=choose(r,[0x8e533f,0xbbac90,0x748f91])
    linen(q,()=>0,0,.632,.501,fabric,r(0,2),'towel')
    q.floor(0,0,.081,.632,.162,M.cloth,fabric)
    q.panel(0,-.081,.16,.632,.162,M.cloth,tint(fabric,.83))
    for(let j=0;j<7;j++){
      const sprig=wall.child(r(-w*.416,-w*.13),.578,.184,j*.49)
      sprig.face([-.046,0,0],[.059,0,0],[.153,r(.421,.71),.113],[-.106,.405,.163],
        M.leaf,0x62743f,[.42,.49,1,.88],[0,0,1,1])
    }
  })
}

// Green-grey lime wash at boot height. Its upper edge has broken away in
// short sections, with older coats showing through further down.
function wash(g,r,a,b) {
  const n=Math.ceil((b-a)/.272)
  let left=.683
  for(let i=0;i<n;i++){
    const x=mix(a,b,i/n),u=mix(a,b,(i+1)/n)
    const right=i===n-1?.683:.698+r(-.147,.052)
    g.face([x,0,-.009],[u,0,-.009],[u,right,-.009],[x,left,-.009],
      M.peel,0x787967,[.29,.38,.74,.88],[x/2.65,0,(u-x)/2.65,.25])
    left=right
  }
}

function elevation(g,r,span,bays,floors,paint,entry=-1,traces=null) {
  const front=entry>=0
  const hue=r(0,3)
  const bay=span/bays
  const windowWidth=min(bay*.529,front?1.427:1.23)
  const threshold=front?.075:0
  const perch=entry===0?bays-1:0
  g.panel(0,(-2.5+threshold)/2,0,span,2.5+threshold,M.block,0x746b5c,[.48,.52,.71,.65])
  for(let k=0;k<floors.length-1;k++){
    const y=floors[k]+(k===0?threshold:0),top=floors[k+1]
    const ground=k===0
    const darkness=ground?.52:.93
    for(let i=0;i<bays;i++){
      const door=ground&&i===entry
      const balcony=front&&k===1&&i===perch
      const x=(i+.5)*bay-span/2
      const w=door?min(bay*.63,1.58):windowWidth+(balcony?.135:0)
      const bottom=door?y:y+(balcony?.079:front?.882:1.07)
      const end=door?2.558:top-(front?.557:.75)
      const l=x-w/2,u=x+w/2
      for(const [a,b] of [[x-bay/2,l],[u,x+bay/2]]){
        plaster(g,a,b,y,top,paint,hue,[darkness,darkness,.79,.9])
      }
      plaster(g,l,u,end,top,paint,hue,[.92,.98,.89,.8])
      if(!door){
        plaster(g,l,u,y,bottom,paint,hue,[darkness,darkness,.59,.68])
        sash(g,r,x,bottom,w,end-bottom,front,ground,paint,hue,balcony)
        if(front&&ground&&i===perch)traces.sill(g.child(x,bottom,0),w,i===0?-1:1)
        if(balcony)porch(g.child(x,y,0),r,bay*.796,paint,hue)
      }else{
        doorway(g,r,x,w,end,paint,traces)
        meter(g,r,x+(i===0?1:-1)*bay*.48,span,top-.172)
      }
      if(front&&ground){
        if(door){
          wash(g,r,x-bay/2,l-.041)
          wash(g,r,u+.041,x+bay/2)
        }else wash(g,r,x-bay/2,x+bay/2)
      }
    }
  }
  if(front){
    const top=floors.at(-1)
    for(let i=0;i<=bays;i++){
      const x=i===0?.32-span/2:i===bays?span/2-.32:i*bay-span/2
      weeps(g,r,x,top,.49,r(.56,1.61),paint,hue,true)
    }
  }
}

// The four slit vents are through-openings. Coping returns around the two
// corners. A different set of water tracks runs down this outer skin.
function parapet(g,r,w,d,bays,paint) {
  const c=tint(paint,.93),base=.167,top=.518,h=.708
  const t=.137,n=w/bays
  const slot=.099,pitch=.192
  const strip=(a,b,u,v)=>{
    g.panel((a+b)/2,(u+v)/2,0,b-a,v-u,M.peel,c,[.92,.89,.68,.56],
      [a/3.5,u/3.5,(b-a)/3.5,(v-u)/3.5])
    g.panel((a+b)/2,(u+v)/2,t,b-a,v-u,M.peel,c,.7)
  }
  strip(-w/2,w/2,0,base)
  strip(-w/2,w/2,top,h)
  let prev=-w/2
  for(let j=0;j<bays;j++){
    const center=n*(j+.5)-w/2
    for(let i=0;i<4;i++){
      const x=center+(i-1.5)*pitch
      strip(prev,x-slot*.5,base,top)
      for(const u of [x-slot/2,x+slot/2])
        g.face([u,base,0],[u,base,t],[u,top,t],[u,top,0],M.concrete,0x6d6659)
      prev=x+slot*.5
    }
  }
  strip(prev,w/2,base,top)
  g.floor(0,base,t/2,w,t,M.concrete,0x8c8371)
  g.floor(0,top,t/2,w,t,M.concrete,0x656151)
  for(const side of [-1,1]){
    const x=side*(w-t)/2
    g.box(x,h*.5,(d+t)/2,t,h,d-t,M.peel,c,.87,6)
    g.box(x,h+.013,(d+.15)/2,t,.067,d-.15,M.concrete,0x827764,1,5)
  }
  g.box(0,h*.5,d-t*.5,w-2*t,h,t,M.peel,c,.82,14)
  g.box(0,h+.013,d-.08,w-2*t,.067,.153,M.concrete,0x827764,1,12)
  g.box(0,h+.016,.031,w,.084,.244,M.concrete,0x867b66,1,4)
  g.box(0,h-.058,-.026,w,.074,.067,M.peel,0x766d59,.84,5)
  g.w.detail(1,()=>{
    for(let j=0;j<bays+1;j++){
      const x=(j+r(-.25,.25))*n
      if(x>.32&&x<w-.32)weeps(g,r,x-w/2,h-.09,.35,.439,tint(c,.78),0,false)
    }
  })
}

function drain(f,r,x,h) {
  const c=choose(r,[0x9d9480,0x8f8d7f,0x574d40])
  const g=f.child(x,0,-.046)
  const z=-.11
  g.bar([0,.043,0],[0,2.46,0],.039,M.metal,c,6)
  g.bar([0,2.455,0],[0,2.68,z],.039,M.metal,c,6)
  g.bar([0,2.675,z],[0,h+.12,z],.039,M.metal,c,6)
  g.bar([0,h+.114,z],[0,h+.152,.053],.039,M.metal,c,6)
  g.w.detail(1,()=>{
    for(let y=.28;y<h;y+=1.73){
      const a=y<2.46?0:z
      g.bar([0,y,a],[0,y+.07,a],.048,M.metal,0x685643,6)
    }
    g.bar([-Math.sign(x)*.197,2.735,-.098],[0,h-.216,-.154],.012,M.plain,0x35302a,4)
  })
}

// Lean-to stairs under patched asbestos-cement sheets. Its sloping end walls
// meet the underside of the cover, even on the narrowest lots.
function stairhead(g,r,w,d) {
  const c=choose(r,[0x896249,0x835640,0x906250,0x816c59])
  const h=2.24,rise=r(.32,.56)
  for(const side of [-1,1]){
    const x=side*w/2
    g.face([x,0,0],[x,0,d],[x,h+rise,d],[x,h,0],M.brick,c,[.58,.75,.91,.65])
    g.box(side*(w/2-.089),h*.5,.054,.178,h,.129,M.peel,0x989381,.87,7)
  }
  g.panel(0,(h+rise)/2,d,w,h+rise,M.brick,c,.84)
  g.panel(0,h/2,0,w,h,M.brick,c,[.58,.64,.78,.82])
  g.box(0,h-.127,-.045,w+.12,.122,.13,M.wood,0x504232,1,3)
  const door=g.child(-w*.214,0,-.028)
  door.panel(0,1.02,0,.934,2.04,M.wood,0x463731)
  door.panel(0,.98,-.009,.828,1.904,M.plank,0x725037)
  for(const y of [.19,1.05,1.815])door.panel(0,y,-.018,.844,.088,M.wood,0x4a3325)
  door.panel(.335,1.05,-.046,.084,.061,M.metal,rust)
  const pane=g.child(w*.211,1.515,-.018)
  pane.panel(0,0,0,w*.315,.643,M.wood,0x44372a)
  pane.panel(0,0,-.007,w*.284,.55,M.glass,0x353839)
  pane.panel(0,0,-.013,.043,.62,M.wood,0x594f42)
  pane.box(0,-.329,-.043,w*.338,.061,.106,M.concrete,0x958974,1,5)
  // A stack of overlapping sheets with displaced edges and compressed ribs.
  const height=z=>h+rise*z/d
  const width=w+.328,panels=Math.ceil(width/.813)
  const back=d+.151
  for(let i=0;i<panels;i++){
    const a=width*(i/panels-.5),b=a+width/panels
    const z=r(-.413,-.343)
    const roof=tint(i%4===2?0x796457:0x717370,r(.86,1.11))
    g.face([a,height(z),z],[b,height(z),z],[b,height(back),back],[a,height(back),back],M.roof,
      roof,1,[0,0,(b-a)/1.22,.346])
    g.panel((a+b)/2,height(z)-.011,z,b-a,.027,M.metal,0x705b47)
    g.w.detail(1,()=>{
      const mid=mix(z,back,.42)
      for(let k=0;k<2;k++){
        const x=a+(b-a)*k/2
        g.face([x,height(z),z],[x+.009,height(z)+.023,z],
          [x+.009,height(back)+.023,back],[x,height(back),back],M.metal,tint(roof,.78))
      }
      if(i%3===1)g.face([a+.04,height(mid)+.017,mid],[a+.48,height(mid)+.017,mid],
        [a+.473,height(mid+.64)+.022,mid+.64],[a+.035,height(mid+.64)+.022,mid+.64],
        M.metal,0x8c8576)
    })
  }
  g.w.detail(1,()=>{
    for(let i=0;i<3;i++){
      const x=(i-1)*(w*.5-.074)
      g.bar([x,h-.51,-.043],[x,height(-.33)-.02,-.33],.034,M.wood,0x544430,4)
    }
  })
}

function antenna(g,r) {
  const height=r(2.85,3.96)
  g.bar([0,0,0],[0,height,0],.029,M.metal,0x645746,4,.014)
  g.w.detail(1,()=>{
    g.bar([-.714,height,0],[.714,height,0],.014,M.metal,0x776454,4)
    for(let i=-2;i<=2;i++){
      const q=.384-i*.055
      g.bar([i*.298,height,-q],[i*.298,height+.012,q],.009,M.metal,0x837a6d,3)
    }
    g.bar([.02,height-.085,0],[.14,.06,-.41],.008,M.plain,0x392f25,3)
  })
}

// Clothes are pinned at v=1. Independent lower hems use the existing rain
// and wind displacement, including the silhouettes in the directional pass.
function linen(g,line,x,width,h,c,phase,kind) {
  const quilt=kind==='quilt',towel=kind==='towel'
  const cols=quilt?12:5
  const rows=quilt?[0,.34,.78,.82,.934,.956,1]:[0,.34,.71,.92,1]
  const accent=quilt?0xd1c5a4:0x65564b
  function edge(u,t){
    const local=(u-.5)*width
    const a=phase+u*(quilt?20.8:10.9)
    const fold=(sin(a+t*.74)+.28*sin(a*1.84-t*2.53))
    const slack=sin(t*PI)
    return g.at(x+local*(.994-t*.047)+.028*t*sin(phase),line(x+local)-h*t+
      t*(.022*fold+.047*(u-.5)*cos(phase)),.047*fold*min(1,2.91*t)-.032*slack)
  }
  const points=rows.map(t=>Array.from({length:cols+1},(_,i)=>edge(i/cols,t)))
  const normals=points.map((row,j)=>row.map((_,i)=>{
    const right=sub(row[min(cols,i+1)],row[max(0,i-1)])
    const up=sub(points[max(0,j-1)][i],points[min(j+1,rows.length-1)][i])
    return unit(cross(up,right))
  }))
  for(let j=1;j<rows.length;j++)for(let i=0;i<cols;i++){
    const a=points[j],b=points[j-1],n=normals[j],m=normals[j-1]
    const v=rows[j],t=rows[j-1]
    const stripe=quilt?(j===3||j===5):towel&&j===3
    const shade=j===rows.length-1?.82:j===1?.91:1
    const dye=stripe?accent:quilt&&(i===1||i===cols-2)?tint(c,1.16):c
    g.w.emit(a[i],a[i+1],b[i+1],b[i],M.laundry,dye,shade,[i/cols,1-v,1/cols,v-t],
      [n[i],n[i+1],m[i+1],m[i]])
  }
  if(quilt)g.w.detail(1,()=>{
    for(let i=0;i<cols;i++){
      const a=points[0][i],b=points[0][i+1]
      const offset=g.dir([0,-.112,.036])
      const back=p=>p.map((x,j)=>x+offset[j])
      g.w.emit(back(a),back(b),b,a,M.laundry,tint(c,.82),.91,[i/cols,.908,1/cols,.092])
    }
  })
}

function clothesline(g,r,width) {
  const drop=r(.106,.194),rise=r(-.064,.064)
  const line=x=>rise*x/width-drop*(1-(2*x/width)**2)
  for(const s of [-1,1]){
    const x=s*width*.5
    g.bar([x,-2.24,0],[x,.11,0],.024,M.metal,rust,4,.021)
  }
  g.wire([-width/2,-rise/2,0],[width/2,rise/2,0],drop,.014,0x4b3b2a,8)
  const other=choose(r,cloths)
  const side=r()<.5?-1:1
  const qx=-side*(width*.265)
  linen(g,line,qx,1.58,r(.98,1.216),other,r(0,TAU),'quilt')
  g.w.detail(1,()=>{
    const towel=side*(width*.393)
    linen(g,line,towel,.433,.648,0xd7cdb4,1.1,'towel')
    // Dark work trousers, split at the crotch and gently spread.
    const pants=side*(width*.248)
    const y=line(pants)
    const denim=choose(r,[0x37434c,0x3a4540,0x464a56])
    g.face([pants-.216,y-.231,0],[pants+.214,y-.231,0],
      [pants+.223,line(pants+.223),0],[pants-.221,line(pants-.221),0],
      M.laundry,denim,1,[0,.742,1,.258])
    for(const s of [-1,1]){
      const a=pants+s*.108,phase=s*1.15
      const p=(t,n)=>[a+n*(.106-.021*t)+s*t*.058,y-.229-t*.721,
        .012*sin(phase+s+t*3.44)+n*.01*t]
      for(let j=0;j<3;j++){
        const u=j/3,v=(j+1)/3
        g.face(p(v,-1),p(v,1),p(u,1),p(u,-1),M.laundry,denim,1,
          [s<0?0:.5,.742*(1-v),.5,.742/3])
      }
      for(const x of [qx+.642*s,towel+.14*s,pants+.174*s])
        g.panel(x,line(x)+.001,-.015,.021,.086,M.wood,0x995a32)
    }
  })
}

function garden(g,r,w) {
  // A cracked concrete trough and two old earthenware jars reused as planters.
  const c=0x8a8070
  g.box(0,.232,0,w,.464,.513,M.peel,c,.86,6)
  g.box(0,.463,0,w+.059,.085,.579,M.concrete,tint(c,.88),1,4)
  g.floor(0,.509,0,w-.034,.436,M.stone,0x463926,.71)
  const green=[0x71814a,0x436139,0x5d783c,0x3e5835]
  for(let k=0;k<4;k++){
    const x=r(-w*.41,w*.41),y=r(.83,1.162)
    const z=r(-.12,.12)
    g.bar([x,.5,z],[x-.051,y,z],.013,M.wood,0x58432b,3,.006)
    const n=k===0?7:5
    for(let j=0;j<n;j++){
      const a=j*TAU/n
      const size=r(.239,.407)
      const l=g.child(x-.05,y-.113+j*.018,z,a)
      l.face([-.056,-.11,0],[.058,-.111,0],[.148,r(.03,.274),size],[-.113,.007,size*.82],
        M.leaf,choose(r,green),[.52,.55,1,.95],[0,0,1,1])
    }
  }
  g.w.detail(1,()=>{
    for(let i=0;i<2;i++){
      const x=(i-.5)*.441,z=.516
      const h=r(.267,.41)
      g.bar([x,0,z],[x,h,z],.119,M.concrete,i?0x8a4d36:0xa66243,6,.187)
      g.bar([x,h-.042,z],[x,h+.012,z],.196,M.concrete,0xa9684a,6,.194)
      g.floor(x,h+.006,z,.264,.264,M.stone,0x493525,.58)
      for(let j=0;j<5;j++){
        const l=g.child(x,h,z,j*TAU/5)
        l.face([-.026,0,0],[.05,0,0],[.149,.33,.18],[-.123,r(.13,.56),.14],
          M.leaf,choose(r,green),.91,[0,0,1,1])
      }
    }
  })
}

export default function terrace(f,width,depth,seed=0) {
  const r=rng(Math.imul(seed^0x73941,1664525)+914691)
  const paint=choose(r,paints)
  const bays=min(4,max(2,Math.round(width/2.72)))
  const floors=[0,r(2.988,3.157)]
  floors.push(floors[1]+r(2.682,2.914))
  if(r()<.53)floors.push(floors[2]+r(2.676,2.933))
  const height=floors.at(-1)
  const direction=r()<.5?-1:1
  const doorwayIndex=r()<.26?floor(bays/2):direction<0?0:bays-1
  elevation(f,r,width,bays,floors,paint,doorwayIndex,household(seed,false))
  for(const side of [-1,1]){
    const wall=f.child(side*width/2,0,depth/2,-side*PI/2)
    elevation(wall,r,depth,depth>6.7?2:1,floors,tint(paint,.81))
  }
  elevation(f.child(0,0,depth,PI),r,width,bays===4?3:2,floors,tint(paint,.82))
  drain(f,r,direction*(width/2-.125),height)
  const roof=f.child(0,height,0)
  roof.floor(0,0,depth/2,width,depth,M.concrete,0x87816f,.92)
  f.box(0,height-.085,-.06,width,.136,.154,M.peel,tint(paint,.83),.94,1)
  parapet(roof,r,width,depth,bays,paint)
  const w=min(4.04,width*r(.39,.504)),d=min(3.29,depth*.419)
  const hut=roof.child(direction*(width/2-w/2-.488),0,depth-d-.48)
  stairhead(hut,r,w,d)
  antenna(roof.child(-direction*(width/2-1.064),0,r(1.86,2.21),r(-.73,.69)),r)
  const rack=roof.child(0,2.233,.312,r(-.014,.014))
  clothesline(rack,r,width-.906)
  garden(roof.child(-direction*(width/2-1.097),0,.904),r,1.369)
}
