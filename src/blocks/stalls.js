import { wearCard } from '../wallMasks.js'
// Small businesses sharing one tiled roof. All merchandise is inside a
// shallow, closed shopfront. No part of a display occupies the pavement.
import { M, PI, TAU, cos, sin, rng, min, max, floor, mix, tint } from '../math.js'

import { placard, counterWear } from './stallTags.js'
import { closure } from '../routines/closures.js'

const wood = 0x715139
const iron = 0x493e32
const black = 0x24221d
const brass = 0xb58943
const cloth = [0x446467, 0x884033, 0xa78350, 0x394768, 0x9f6645, 0xc1bba3, 0x75535b]
const widths = [4,2,4,2]
const pick = (r, items) => items[floor(r(0, items.length))]
const line = (f, a, b, radius, color, mat=M.metal) => f.bar(a,b,radius,mat,color,3)

// A short run of timber and brick, both sides visible from the connecting alley.
function structure(f, width, depth, r, bays, timber) {
  const a=width/2, b=depth/2, eaves=r(5.01,5.47)
  const top=eaves+r(.95,1.46), peak=depth*r(.44,.57)
  const plaster=pick(r,[0xafa58c,0xb19a72,0xaeab9a,0xaaa086])
  const brick=pick(r,[0x77624d,0x7f6955,0x80523f])
  const frame=tint(wood,r(.6,.83))
  f.box(0,-1.19,b,width,2.62,depth,M.block,0x716b5d,[.43,.46,.81,.78])
  f.box(0,1.291,(depth+1.08)/2,width,2.34,depth-1.08,M.brick,brick,[.52,.59,.93,.85],6)
  // The overstorey and shop fascia are split to preserve a distinct shadow.
  f.box(0,2.742,b,width,.562,depth,M.plank,frame,.78,2)
  f.panel(0,2.514,-.006,width,.064,M.wood,tint(frame,1.35))
  f.box(0,(3.023+eaves)*.5,b,width,eaves-3.023,depth,M.render,plaster,[.83,.88,.76,.68],7)
  f.panel(0,(3.023+eaves)*.5,depth,width,eaves-3.023,M.render,plaster,[.74,.89,.76,.73])
  backLane(f.child(0,0,depth,PI),width,rng(947+floor(top*913)))
  f.box(0,3.035,.008,width,.142,.161,M.wood,frame,.95,5)
  for(const sign of [-1,1]){
    const side=f.child(sign*a,0,b,-sign*PI/2)
    const p=sign*(peak-b)
    side.face([-b,eaves,0],[b,eaves,0],[p,top,0],[p,top,0],M.brick,brick,.69,
      [0,0,depth/2.45,(top-eaves)/2.45])
    side.panel(0,eaves-.037,-.003,depth,.15,M.wood,frame,.82)
    side.panel(p,eaves+.26,-.004,.485,.375,M.plank,black)
    side.panel(0,.366,-.003,depth,.467,M.block,0x746754,.78)
    // No projecting side windows, even on a 6m plot with a very close neighbour.
    for(const u of [-.208,.236]){
      const x=u*depth
      side.panel(x,4.032,-.006,1.06,1.31,M.wood,frame)
      side.panel(x,4.04,-.011,.937,1.191,M.glass,0x383d38,[.75,.72,.42,.43])
      side.panel(x,4.04,-.016,.055,1.205,M.wood,frame)
      side.panel(x,4.212,-.02,.95,.043,M.wood,frame)
      side.panel(x,3.39,-.022,1.126,.082,M.stone,0x8d836e)
    }
    f.w.detail(1,()=>{
      for(let j=-1;j<=1;j++)side.panel(p+j*.109,eaves+.26,-.009,.047,.39,M.brick,brick,.78)
      for(let j=0;j<4;j++) {
        const x=r(-.35,.35)*depth, h=r(.51,1.3), w=r(.069,.32)
        wearCard(side,x+w*.481,(h+.44)*.5,-.007,w,h-.44,
          M.wallLime,tint(brick,r(.69,.85)),[.59,.61,.95,.95])
      }
    })
  }
  for(const [i,{x,w}] of bays.entries()){
    f.panel(x,4.075,depth+.002,w*.42,1.162,M.plank,frame,.71)
    f.panel(x,4.075,depth+.006,w*.42-.132,1.045,M.glass,0x3d4239,.66)
    f.panel(x,4.075,depth+.01,.075,1.059,M.wood,frame)
    f.panel(x,4.234,depth+.013,w*.42-.132,.047,M.wood,frame)
    if(timber)f.panel(x,(eaves+3.105)/2,-.003,w-.12,eaves-3.105,M.plank,tint(frame,1.2),.94)
    else f.panel(x,(eaves+3.105)/2,-.003,w-.1,eaves-3.105,i%2?M.render:M.peel,
      tint(plaster,.93+.068*sin(11.7*x)),[.76,.83,.69,.71],[x*.416,.73*x,w/3.36,(eaves-3.105)/3.36])
    landingWindow(f.child(x,0,0),w,eaves,r,frame,timber)
  }
  for(const x of [-a+.068,...bays.slice(1).map(q=>q.x-q.w*.5),a-.068]){
    f.box(x,(eaves+3.004)*.5,-.033,.124,eaves-3.116,.103,M.wood,frame,.89,7)
  }
  // Roof clay sits on an uneven fascia. A second skin under its front edge
  // encloses the gap one sees from directly below the eave.
  const over=r(.34,.529),tiles=pick(r,[0x534e46,0x504a3f,0x555653,0x615750])
  const slope=(top-eaves)/peak,edge=eaves-over*slope
  const strips=Math.ceil(width/.845)
  for(let i=0;i<strips;i++){
    const x=i*width/strips-a,b=x+width/strips
    const patch=i===floor(.74*strips)&&!timber
    f.face([x,edge,-over],[b,edge,-over],[b,top,peak],[x,top,peak],patch?M.metal:M.roof,
      patch?0x80817d:tint(tiles,.94+.127*sin(17.29*i+top)),[.82,.89,.97,1],
      [(x+a)/1.58,0,(b-x)/1.58,(peak+over)/1.58])
  }
  f.face([-a,top,peak],[a,top,peak],[a,eaves,depth],[-a,eaves,depth],M.roof,tiles,.92,
    [0,0,width/1.58,(depth-peak)/1.58])
  f.box(0,top+.04,peak,width,.12,.239,M.roof,tint(tiles,1.17))
  f.box(0,edge-.064,-over+.079,width,.137,.15,M.plank,frame,.71)
  f.floor(0,edge-.052,-over/2,width,over,M.wood,frame,.62)
  for(const x of [-a,a])f.face([x,edge-.062,-over],[x,edge-.062,0],[x,eaves,0],[x,edge,-over],
    M.wood,frame,.81,[0,0,.6,.2])
  f.w.detail(1,()=>{
    const n=Math.ceil(width/.218)
    for(let j=0;j<n;j++){
      const u=width/n,x=-a+(j+.5)*u,t=r(-.021,.023)
      f.panel(x,edge+t,-over-r(.006,.03),u-.007,.076,M.stone,tint(tiles,r(.76,1.34)),.94)
      if(j%3===0)f.box(x,edge-.082,-over*.47,.047,.071,.846*over,M.wood,frame,.77,7)
    }
    const h=3.238
    cable(f,-a+.098,h,a-.092,h+.041,-.159,r(.126,.218),.023,0x242422)
    cable(f,-a+.098,h+.076,a-.092,h+.066,-.149,r(.143,.288),.014,0x34312a)
    for(const side of [-1,1])line(f,[side*(a-.098),h,-.028],[side*(a-.098),h+.087,-.198],.017,iron)
  })
}

// Double-leaf casement with a fixed outer grille or a loosened old shutter.
function landingWindow(f,w,h,r,c,wooden){
  const span=min(1.849,w*r(.49,.693)), t=min(1.352,h-4.015), y=3.472+t/2
  const faded=pick(r,[0x4d685d,0x597370,0x766141,0x685039])
  const glass=pick(r,[0x494d39,0x4e554c,0x566363,0x383f39])
  const open=r()<.61
  f.panel(0,y,-.019,span+.14,t+.162,M.plank,c,.94)
  f.panel(0,y,-.024,span,t,M.plain,0x201f1a,[.55,.58,.31,.28])
  f.box(0,3.414,-.105,span+.282,.094,.236,wooden?M.wood:M.concrete,wooden?c:0x938671,.89,5)
  f.box(0,y+t*.5+.054,-.069,span+.212,.101,.098,M.wood,c,.79,5)
  for(const side of [-1,1]){
    const turn=side>0&&open?r(.16,.691):.004
    const u=span*.5
    const leaf=f.child(side*u,y,-.061,-side*turn).child(-side*u*.5,0,0)
    leaf.box(0,0,0,u-.008,t,.052,M.wood,faded,.88,7)
    leaf.panel(0,.011,-.028,u-.092,t-.102,M.glass,glass,[.85,.96,.58,.42])
    leaf.panel(0,.171,-.034,u-.079,.056,M.wood,faded)
    leaf.panel(0,.006,-.039,.043,t-.078,M.wood,tint(faded,.93))
    if(turn>.04){
      const p=u*.5
      f.face([p-.25,y-.5*t,-.032],[p+.311,y-.5*t,-.032],[p+.16,y+.474*t,-.032],
        [p+.018,y+.48*t,-.032],M.cloth,0x9e9582,[.62,.45,.31,.29])
    }
    if(r()<.36)leaf.panel(-u*.23,-.171,-.033,u*.395,.48,M.cloth,0x9f916c,.73)
  }
  f.w.detail(1,()=>{
    if(!open)for(let i=0;i<8;i++)f.panel(span*(i/7-.5),y,-.111,.018,t,M.metal,iron)
    if(!wooden){
      // Missing lime exposes narrow woven laths underneath the infill.
      const side=r()<.5?-1:1,x=side*w*.198
      const y=3.238,u=.147*w
      f.face([x-u,y-.061,-.012],[x+.14*u,y-.11,-.012],[x+.907*u,y+.102,-.012],
        [x-.64*u,y+.142,-.012],M.plank,c,.64)
      for(let j=0;j<5;j++){
        f.panel(x-.27*u+r(-.037,.037)+.045*j,3.164+j*.047,-.016,w*r(.08,.189),.024,M.wood,
          tint(0x988057,r(.73,1.1)))
      }
    }
  })
}

// The joints between neighbouring leases are slightly irregular. A closed
// inner wall backs each recess, with the timber counter at the public edge.
function partyWall(f,x,w,r){
  f.box(x,1.293,.543,w,2.34,1.081,M.peel,tint(0xb5a68e,r(.72,.95)),[.52,.51,.89,.82],7)
  f.box(x,.358,.515,w+.012,.477,1.086,M.block,0x706553,.92,5)
  f.panel(x,1.428,-.012,w*.479,1.672,M.wood,0x705441,.84)
  f.panel(x,2.373,-.01,w,.166,M.wood,iron)
  f.w.detail(2,()=>{
    for(let i=0;i<6;i++){
      const q=r(-.27,.27)*w,t=r(.643,1.836),a=r(.008,.036)
      f.face([x+q-a,t,-.016],[x+q,t-.031,-.016],[x+q+a,t+.037,-.016],[x+q-a*.36,t+.023,-.016],
        M.plain,pick(r,[0x978064,0x6f5644,0x413429]),.86)
    }
  })
}

function shopShade(f,w,r,trade,aging,offer){
  // Faded oilcloth and a loose sheet-metal patch above the alley. The bottom
  // hem is kept above a tall umbrella even when it sags between the brackets.
  const n=Math.ceil(w/.368), length=r(.672,1.01), h=r(2.48,2.57)
  const colors=[0x5a6257,0x62726a,0x456377,0x8b7456,0x92573d]
  const canvas=pick(r,colors)
  const stripe=r()<.53, phase=r(0,TAU)
  const p=(j,t,edge=0)=>{
    const u=j/n
    const sag=t*(.043*sin(u*PI)+.015*sin(4*PI*u+phase))+.054*sin(t*PI)
    return [w*(u-.5),mix(2.975,h,t)-sag-edge,-.03-t*length+.015*sin(j*4.4)*t]
  }
  for(let i=0;i<n;i++){
    const c=tint(stripe&&i%3===2?0xb6aa89:canvas,r(.84,1.085))
    const a=p(i,1), b=p(i+1,1)
    f.face(a,b,p(i+1,.52),p(i,.52),M.cloth,c,[1,.96,.91,.95])
    f.face(p(i,.52),p(i+1,.52),p(i+1,0),p(i,0),M.cloth,c,[.95,.91,.78,.79])
    f.face(p(i,1,r(.101,.159)),p(i+1,1,r(.092,.157)),b,a,M.cloth,tint(c,.71))
  }
  const a=w*.48
  for(const s of [-1,1]){
    line(f,[a*s,2.93,-.016],[a*s,h-.04,-length],.019,iron)
    line(f,[a*s,2.311,-.047],[a*s,h-.039,-length],.014,tint(iron,1.21))
  }
  line(f,[-a,h-.047,-length],[a,h-.047,-length],.023,iron)
  // The shorter sign is hung on a piece of plank, leaving the ends of a
  // previous paint job visible. Keep the old width and random sequence.
  const span=min(w-.158,widths[trade]*r(.326,.421))
  const sign=f.child((w-span)*r(-.35,.35),2.262,-.038,r(-.013,.013))
  sign.box(0,0,0,span+.075,.411,.059,M.wood,0x5b3c28,.91,1)
  f.w.detail(2,()=>placard(sign,span,trade,aging,offer))
  f.w.detail(2,()=>{
    for(const s of [-1,1]){
      sign.panel(s*(span/2-.02),.005,-.038,.012,.181,M.metal,iron,.8)
      sign.panel(s*(span/2-.021),.053,-.041,.016,.018,M.metal,0x9c866a)
    }
    for(let j=0;j<9;j++){
      const x=span*r(-.48,.48),y=r()<.48?-.155:.156
      const u=r(.005,.038)
      sign.face([x-u,y,-.037],[x,y-r(.003,.019),-.037],[x+u*.74,y,-.037],[x,y+.005,-.037],
        M.wood,0x6d593d,.82)
    }
  })
}

// Inset seats and hems of small objects are too far above the street for the
// city's ground contact map. Interpolate local occlusion directly across the
// real counter surface, keeping grain UVs continuous from one board to the next.
function topSurface(f, w, y, c, contacts) {
  const section=max(10, Math.ceil(w/.178))
  const a=f.child(0,y,0)
  const z0=.11,z1=.749
  const shadow=(x,z)=>{
    let shade=.968
    for(const [cx,cz,dx,dz,power] of contacts){
      const q=((cx-x)/dx)**2+((cz-z)/dz)**2
      shade-=power*Math.exp(-q)
    }
    if(z>z1-.012)shade*=.594
    return max(.217,shade)
  }
  for(let i=0;i<section;i++)for(let j=0;j<3;j++){
    const x=w*(i/section-.5),b=w*((i+1)/section-.5)
    const z=mix(z0,z1,j/3),d=mix(z0,z1,(j+1)/3)
    a.face([x,0,z],[b,0,z],[b,0,d],[x,0,d],M.wood,c,
      [shadow(x,z),shadow(b,z),shadow(b,d),shadow(x,d)],
      [x/1.1,z/1.1,(b-x)/1.1,(d-z)/1.1])
  }
}

function bench(f,w,y,c,contacts){
  const d=.639
  f.box(0,.5*(y+.095),.43,w-.073,y-.145,d-.064,M.plank,c,[.54,.49,.86,.89],7)
  f.box(0,y-.026,.43,w,.052,d,M.wood,tint(c,1.27),.87,3)
  topSurface(f,w,y,tint(c,1.27),contacts)
  f.panel(0,.201,.131,w-.059,.128,M.wood,tint(c,.71))
  f.panel(0,y-.014,.108,w-.009,.011,M.wood,tint(c,1.56),.96)
  const n=floor(w/.429)
  for(let i=1;i<n;i++)f.panel((i/n-.5)*w,y*.5+.055,.139,.024,y-.124,M.wood,tint(c,.71))
  f.w.detail(2,()=>{
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n-w*.5
      f.panel(x,y-.157,.138,w/n-.055,.149,M.wood,tint(c,1.08))
      f.panel(x,y-.16,.125,.093,.022,M.metal,0x475043,.76)
      f.panel(x,y-.151,.122,.09,.012,M.metal,0xa68f5b,.93)
    }
  })
}

function alcove(f,width,r,trade,aging,offer){
  const w=width-.202
  const door=min(.714,w*.286),side=r()>.5?1:-1
  const work=w-door,wooden=trade===0||trade===1
  const wall=pick(r,[0xa79878,0x7d795d,0x9b8e78,0xb3ac8f])
  const post=wooden?pick(r,[0x614732,0x534137,0x836048]):pick(r,[0x656455,0x557165,0x7a7966])
  const corner=side*work*.5
  // A half-width boarded gate and rear shutter make this a street display,
  // not an accessible room.
  f.floor(0,.134,.536,w,1.074,M.stone,0x837b73,[.87,.91,.48,.54])
  f.box(0,.098,.015,w,.117,.161,M.stone,0x878171,.84,5)
  f.panel(0,1.159,1.069,w,2.044,trade===3?M.tile:M.peel,wall,[.43,.52,.74,.63])
  f.floor(0,2.242,.522,w,1.07,M.wood,iron,.63)
  f.panel(0,2.257,.082,w,.42,M.plank,post,.76)
  f.box(corner,1.135,.563,door,1.986,.79,wooden?M.plank:M.shutter,post,[.41,.47,.88,.82],7)
  f.box(side*(work-door)*.5,1.153,.546,.063,2.039,.963,M.wood,tint(post,.76),.85,7)
  f.panel(corner,1.578,.16,door-.112,.633,M.glass,0x394947,[.86,.95,.48,.37])
  f.panel(corner,1.592,.151,door-.097,.042,M.wood,post)
  f.panel(corner,1.579,.147,.034,.673,M.wood,post)
  f.w.detail(1,()=>{
    f.box(corner-side*door*.324,1.05,.139,.048,.142,.065,M.metal,iron,.97,1)
    f.panel(corner-side*door*.324,1.068,.104,.029,.071,M.metal,0x9d895c)
    f.panel(corner,.711,.151,door-.133,.399,M.plank,tint(post,.79))
    for(const y of [.359,1.862])f.panel(corner+side*(door*.5-.069),y,.152,.095,.044,M.metal,iron)
  })
  shopShade(f,width-.026,r,trade,aging,offer)
  const g=f.child(-side*door*.5,0,0)
  const warm=trade<2?.91:.43
  g.box(0,2.054,.483,work*.44,.051,.092,M.wood,iron,.91,5)
  g.panel(0,2.012,.445,work*.44-.077,.033,M.light,trade<2?0xffda93:0xd6f2dc,.94)
  g.lamp(0,1.91,.264,warm,.81,2.53)
  return {g,work,post}
}

// A shop shirt on a bent wire hanger. The shoulder seam, folds and two
// sleeves break the silhouette even under a nearly black awning.
function shirt(f,size,r,c){
  const s=size, l=r(.48,.635)*s
  const p=(u,t)=>[u*(.43-.039*t)*s,-.125*s-t*l-.154*u*u*s,
    .036*s*sin(14.81*u+1.2*t)-t*.055]
  for(let i=0;i<6;i++){
    const a=i/6-.5,b=(i+1)/6-.5
    f.face(p(a,1),p(b,1),p(b,0),p(a,0),M.cloth,c,[.83,.91,.933,.8])
  }
  for(const q of [-1,1]){
    f.face(p(q*.5,.313),[q*.306*s,-.391*s,-.055],[q*.362*s,-.325*s,-.004],p(q*.5,0),
      M.cloth,tint(c,.91),.89)
    f.face([0,-.248*s,-.018],[q*.093*s,-.156*s,-.014],p(q*.174,0),[0,-.153*s,.001],
      M.cloth,tint(c,1.28),.92)
    const end=p(q*.452,0)
    f.face([0,-.046,.003],end,[end[0],end[1]+.008,end[2]],[0,-.035,.003],M.plain,0xaf9874)
  }
  f.panel(0,-.026,.004,.007,.068,M.plain,0xad9c7a)
  f.w.detail(2,()=>{
    for(let j=0;j<3;j++)f.panel(-.008,-s*(.294+.112*j),-.061-.008*j,.012,.014,M.plain,0xc6c0a9)
  })
}

// Cast-iron arm, gold transfer line, exposed needle and a spoked handwheel.
function machine(f) {
  const paint=0x221f1c
  f.box(0,.013,0,.453,.025,.229,M.plain,paint,1,5)
  f.box(.132,.118,0,.123,.187,.133,M.metal,paint,.97,5)
  const body=[[-.232,.144],[-.163,.123],[-.121,.183],[.021,.171],[.084,.137],[.19,.169],[.182,.252],
    [.136,.264],[-.142,.268],[-.183,.282],[-.229,.266]]
  const point=(i,z)=>[body[i][0],body[i][1],z]
  const strip=[0,1,2,3,4,5,6,7,8,9,10,0]
  for(let i=0;i<11;i++)f.face(point(strip[i],-.057),point(strip[i+1],-.057),
    point(strip[i+1],.057),point(strip[i],.057),M.metal,paint)
  for(const j of [-1,1]){
    const z=.057*j
    for(const [a,b,c,d] of [[0,1,2,10],[10,2,8,9],[2,3,7,8],[3,4,5,6],[3,6,7,7]]){
      f.face(point(a,z),point(b,z),point(c,z),point(d,z),M.plain,0x252622)
    }
  }
  f.panel(-.04,.248,-.059,.31,.005,M.plain,brass)
  f.panel(-.026,.218,-.061,.101,.014,M.plain,brass)
  f.box(-.185,.078,-.021,.012,.112,.018,M.glass,0xb4b5a1,1,7)
  f.panel(-.174,.022,-.043,.049,.013,M.plain,0xc5bba1)
  f.bar([.062,.259,.011],[.062,.33,.011],.018,M.cloth,0xd8d9bc,5,.018,1)
  f.panel(.155,.115,-.069,.016,.117,M.metal,brass)
  const wheel=f.child(.22,.206,0,-1.376)
  const q=(t,r)=>[r*cos(t),r*sin(t),0]
  for(let i=0;i<12;i++){
    let a=i*TAU/12,b=(i+1)*TAU/12
    wheel.face(q(a,.072),q(b,.072),q(b,.089),q(a,.089),M.glass,0x88887b)
    if(!(i%3))wheel.face(q(a,.008),q(a+.073,.073),q(a+.23,.073),q(a+.58,.008),M.metal,paint)
  }
  wheel.bar([0,0,-.04],[0,0,.032],.018,M.metal,0x52493b,5)
}

function tailor(f,w,r){
  const h=.866
  bench(f,w-.029,h,0x775139,[
    [w*.043,.393,.311,.182,.803],[w*.32,.327,.256,.194,.722],
    [-w/2+.175,.39,.156,.113,.658]
  ])
  const left=-w*.5
  f.box(0,1.982,.767,w-.07,.033,.036,M.wood,0x958064,.84,5)
  const n=floor(w/.531)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    shirt(f.child(x,1.986,.736+r(-.035,.036),r(-.35,.54)),r(.796,1.039),r,pick(r,cloth))
  }
  const fabric=pick(r,[0x4e7175,0x8d6551,0x434964])
  const w0=w*.242
  const u=left+.19+w0
  f.floor(u,h+.003,.394,w0*1.8,.637,M.cloth,fabric)
  for(let j=0;j<7;j++){
    const point=(i,v)=>[u+w0*(i/7-.5)*1.8,h+.003-v*(.454+.044*sin(i)),.076-.037*v*sin(2.79*i)-.019*v]
    f.face(point(j,1),point(j+1,1),point(j+1,0),point(j,0),M.cloth,fabric,[.74,.85,1,.98])
  }
  f.w.detail(1,()=>{
    machine(f.child(w*.043,h+.004,.391,-.192))
    for(let i=0;i<4;i++){
      const x=w*.32+r(-.018,.018),z=.324+r(-.023,.023)
      const a=f.child(x,h+.031+i*.063,z,r(-.063,.09))
      a.box(0,0,0,.436,.062,.341,M.cloth,pick(r,cloth),.96,5)
      a.panel(.081,0,-.173,.052,.063,M.cloth,0xc5b597)
    }
    const m=f.child(-.404,h+.005,.206,.141)
    m.floor(0,0,.066,.388,.019,M.cloth,0xd5ae66)
    for(let i=0;i<12;i++)m.floor(-.181+i*.031,.001,.061,.003,i%3===0?.019:.011,M.plain,black)
  })
  f.w.detail(2,()=>{
    // Thread cones and chalk on the far left are offset by a thumb's width.
    for(let i=0;i<3;i++){
      const x=left+.093+i*.087,h0=r(.085,.134)
      f.bar([x,h,.396],[x,h+h0,.396],.039,M.cloth,i===1?0xe2c982:0x883727,6,.026,1)
      f.panel(x,h+h0+.007,.394,.018,.016,M.cloth,0xaf845a)
    }
  })
}

// A worn gaiter is lofted through the heel, instep, toe box and welt.
function shoe(f,c,sole){
  const data=[[-.145,.023,.085],[-.121,.041,.094],[-.046,.043,.12],[.05,.053,.071],[.116,.046,.046],[.142,.021,.032]]
  const ring=i=>{
    const [x,z,h]=data[i]
    return [[x,.002,-z],[x,.02,-z],[x,h*.978,-z*.598],[x,h,z*.554],[x,.02,z],[x,.002,z]]
  }
  for(let i=0;i<data.length-1;i++){
    const a=ring(i),b=ring(i+1)
    for(let j=0;j<5;j++){
      const mat=j===0||j===4?M.plain:M.cloth
      f.face(a[j],b[j],b[j+1],a[j+1],mat,j===0||j===4?sole:c,[.68,.74,1,.97])
    }
  }
  for(let i of [0,data.length-1]){
    const p=ring(i)
    f.face(p[0],p[5],p[4],p[1],M.plain,sole)
    f.face(p[1],p[4],p[3],p[2],M.cloth,c)
  }
  f.face([-.121,.098,-.022],[-.061,.118,-.017],[-.061,.118,.017],[-.121,.098,.023],M.plain,black)
  for(let i=0;i<3;i++){
    const x=-.028+i*.017,h=.116-i*.008
    f.face([x,h,-.028],[x+.006,h-.002,-.028],[x+.011,h-.001,.027],[x+.006,h+.002,.027],M.cloth,0xaa9b7c)
  }
}

function cobbler(f,w,r){
  const h=.733
  bench(f,w-.033,h,tint(wood,.81),[
    [-w*.36,.304,.173,.125,.881],[-w*.36+.277,.46,.15,.162,.752],
    [.041,.267,.145,.131,.93],[.334,.242,.113,.137,.646],[w*.381,.442,.119,.192,.851]
  ])
  f.box(0,1.397,.896,w-.091,.04,.297,M.wood,0x865636,.87,1)
  f.panel(0,1.743,1.047,w-.056,.644,M.plank,0x69523b,.85)
  f.w.detail(1,()=>{
    const a=w*.36
    shoe(f.child(-a,h,.304,.413),0x523529,0x2e2924)
    shoe(f.child(-a+.277,h,.46,.785),0x3d4040,0x988164)
    shoe(f.child(a-.023,1.418,.877,.312),0x8a4a30,0x483322)
    // Assorted bootlaces, replacement leather straps and straps with buckles.
    for(let j=0;j<9;j++){
      const x=w*(j/10-.417),y=r(1.471,1.614),z=.953+r(-.046,.031)
      const k=r(.031,.064),drift=r(-.034,.034)
      f.face([x-k*.5+drift,y,z],[x+k*.5+drift,y,z],[x+k*.5,1.962,1],[x-k*.5,1.962,1],
        M.cloth,pick(r,[0x422c1e,0x362924,0x221d1d,0x774838,0x8a633b]),[.69,.83,.92,.87])
      f.panel(x,1.961,.991,k+.009,.024,M.metal,tint(brass,r(.71,1.064)))
      f.panel(x+drift,y+.026,z-.006,k,.011,M.cloth,0xad945f)
    }
    const last=f.child(.043,h,.267,-.13)
    last.box(0,.026,0,.196,.052,.11,M.metal,iron,1,5)
    last.bar([0,.028,0],[0,.285,0],.041,M.metal,iron,5,.022)
    last.bar([-.063,.25,0],[.126,.287,0],.045,M.metal,0x636058,6,.029,true)
    f.bar([.107,h+.023,.46],[.334,h+.021,.223],.016,M.wood,0x9c6839,5)
    f.box(.337,h+.026,.221,.056,.056,.133,M.metal,iron)
  })
  f.w.detail(2,()=>{
    const x=w*.381
    for(let i=0;i<2;i++){
      const u=x+r(-.03,.03),z=.37+i*.147
      f.bar([u,h,z],[u,h+.136,z],.061,M.cloth,i?0xab974b:0x8b3c2a,7,.061)
      f.bar([u,h+.136,z],[u,h+.148,z],.064,M.glass,0x958b78,7,.063,1)
      f.panel(u,h+.066,z-.062,.081,.048,M.cloth,0xcbba8b)
    }
  })
}

// Several partially nested basins are visible from above when descending.
// The rolled rim, inside glaze and foot form distinct, open circular sections.
function enamelBasin(f,radius,height,c,lip,drain) {
  const n=11
  const foot=radius*.617
  f.bar([0,0,0],[0,height-.012,0],foot,M.glass,c,n,radius-.006)
  f.bar([0,height-.013,0],[0,height,0],radius,M.glass,lip,n,radius-.004)
  f.bar([0,height,0],[0,height-.015,0],radius-.004,M.glass,lip,n,radius-.024)
  f.bar([0,height-.015,0],[0,.021,0],radius-.024,M.glass,tint(c,1.059),n,foot-.008,1,.84)
  if(drain)f.bar([0,.018,0],[0,.025,0],.026,M.metal,black,6,.026,1)
}

function cushion(f,w,h,d,c,back){
  const X=w/2,Y=h/2,R=.043
  const outline=[[-X+R,-Y],[X-R,-Y],[X,-Y+R],[X,Y-R],[X-R,Y],[-X+R,Y],[-X,Y-R],[-X,-Y+R]]
  const p=(x,y,z)=>back?[x,y,z+.157*y]:[x,-z,y]
  const pt=(i,s,t)=>p(outline[i%8][0]*s,outline[i%8][1]*s,d*t)
  for(let i=0;i<8;i++){
    f.face(pt(i,1,.421),pt(i+1,1,.421),pt(i+1,1,-.203),pt(i,1,-.203),
      M.cloth,tint(c,.874),[.69,.77,.99,1])
    f.face(pt(i,1,-.203),pt(i+1,1,-.203),pt(i+1,.91,-.457),pt(i,.91,-.457),
      M.cloth,tint(c,1.114))
    if(i%2===0)f.face(pt(i,.91,-.457),pt(i+1,.91,-.457),pt(i+2,.91,-.457),p(0,0,-d*.53),
      M.cloth,c,[.82,.85,.92,1.045])
  }
}

function barber(f,w,r){
  const x=-w*.145,tintGlass=0x809a92
  // Rectangular enamel-framed mirror, with a desilvered edge and window glint.
  const span=min(w*.554,1.013)
  f.box(x,1.511,.976,span+.091,.99,.088,M.wood,0x525d50,.87,1)
  f.mirror(x,1.511,.924,span,.9)
  f.panel(x,1.511,.928,span,.9,M.glass,tintGlass,[.73,.55,1.22,.93])
  for(const u of [-.284,.076]){
    const dx=x+u
    f.face([dx,1.323,.926],[dx+.059,1.307,.926],[dx+.202,1.772,.926],[dx+.179,1.815,.926],
      M.glass,tint(tintGlass,1.143),.96)
  }
  f.box(0,1.025,.931,w-.058,.064,.291,M.wood,0x927046,.86,1)
  f.box(0,.607,.965,w-.058,.795,.207,M.plank,0x4d6557,.87,7)
  // Lever-operated cast pedestal and the vinyl overstuffed chair.
  const chair=f.child(x,.141,.462,r(-.29,.275)),seat=pick(r,[0x76312a,0x64392a,0x35645c])
  chair.bar([0,.002,0],[0,.077,0],.257,M.metal,0x534b3e,9,.146,1)
  chair.bar([0,.074,0],[0,.364,0],.074,M.glass,0x887f6a,7,.068)
  chair.box(0,.359,0,.538,.063,.52,M.metal,iron,1,5)
  cushion(chair.child(0,.438,0),.518,.511,.116,seat,false)
  cushion(chair.child(0,.734,.224),.534,.533,.124,seat,true)
  chair.bar([-.162,1.011,.259],[.162,1.011,.259],.056,M.cloth,tint(seat,.9),7,.056,true)
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      for(const u of [-.163,.159])line(chair,[s*.246,.412,u],[s*.285,.629,u],.016,0xa59783,M.glass)
      chair.box(s*.286,.642,.007,.092,.064,.433,M.cloth,tint(seat,1.12),1,5)
      const u=s*.221
      chair.face([u-.004,.539,.124],[u+.004,.539,.124],[u+.004,.93,.19],[u-.004,.93,.19],
        M.cloth,tint(seat,1.43))
      chair.panel(s*.091,.826,.168,.023,.024,M.metal,brass)
      line(chair,[s*.158,.341,-.17],[s*.158,.174,-.344],.02,iron)
    }
    chair.box(0,.15,-.334,.36,.042,.125,M.metal,0x665545)
    for(const j of [-1,0,1])chair.panel(j*.094,.442,-.252,.068,.004,M.cloth,tint(seat,1.34))
    const g=f.child(w*.319,.138,.445)
    g.box(0,.365,0,.438,.728,.439,M.tile,0x99a592,1,5)
    enamelBasin(g.child(0,.729,0),.241,.141,0xd0cdb7,0x304157,true)
    g.bar([0,.615,.256],[0,1.042,.256],.019,M.glass,0xa19f8e,7)
    g.bar([0,1.042,.256],[0,1.042,.044],.019,M.glass,0xc0ba9a,7)
    g.bar([0,1.047,.044],[0,1.013,.044],.022,M.glass,0xada386,6)
    g.bar([-.059,.988,.256],[.059,.988,.256],.012,M.glass,0xbdb59e,5)
    g.panel(0,.921,.258,.015,.177,M.metal,0x776248)
    for(let j=0;j<3;j++){
      const u=w*.37-.136*j
      const h=r(.129,.228)
      f.bar([u,1.058,.894],[u,1.058+h,.894],.049,M.glass,j===0?0x527268:0x9d6c3a,5,.039)
      f.box(u,1.067+h,.894,.048,.027,.044,M.plain,0xd2bc8c,1,5)
      f.panel(u,1.042+h*.563,.842,.058,.043,M.cloth,0xd1bf9b)
    }
  })
  f.w.detail(2,()=>{
    // Narrow striped towel thrown over an arm.
    const p=(x,y,z)=>[x,y,z]
    const hem=[[-.382,.336],[-.338,.688],[-.232,.689],[-.217,.509],[-.086,.508]]
    for(let j=0;j<4;j++){
      const [u,v]=hem[j],[a,b]=hem[j+1]
      chair.face(p(u,v,-.123),p(a,b,-.121),p(a,b,.096),p(u,v,.097),M.cloth,0xd6cfac)
    }
    for(const y of [.376,.397])chair.face([-.38,y,-.116],[-.378,y+.01,-.117],
      [-.378,y+.01,.091],[-.38,y,.092],M.cloth,0x7c3822)
  })
}

function sundries(f,w,r){
  const h=.783
  bench(f,w-.041,h,0x816042,[
    [-w*.295,.361,.216,.211,.787],[.335,.402,.433,.172,.907],
    [w*.39,.36,.119,.156,.81]
  ])
  const wire=f.child(0,0,.898)
  wire.panel(.041,1.417,.154,w-.186,1.149,M.mesh,0x534931,.79)
  wire.box(0,1.355,.018,w-.056,.036,.297,M.wood,0x685343,.95,1)
  const count=max(5,floor(w/.211))
  const goods=[0x486d79,0x738a5a,0xb8462e,0xcc8c3f,0xa99971,0x8f6849,0xcdbf9b]
  f.w.detail(1,()=>{
    // Two uneven rows of small wares. Each packet hangs from the pin near
    // its folded top rather than the centre of the grid.
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5)
      const box=wire.child(x,1.371,r(-.029,.013),r(-.069,.069)),width=w/count*.867
      const c=pick(r,goods)
      const h=r(.122,.203)
      box.box(0,h*.5,0,width,h,.141,M.cloth,c,.94,5)
      box.panel(0,h*.507,-.073,width*.77,.038,M.plain,0xe2c595)
      if(j===floor(count/2))continue
      const top=r(1.895,1.938),len=r(.169,.311)
      const dx=r(-.024,.035)
      wire.face([x+dx-width*.43,top-len,.012],[x+dx+width*.43,top-len,.017],[x+width*.491,top,.102],
        [x-width*.491,top,.102],M.cloth,pick(r,goods),[.86,.77,1,.94])
      wire.panel(x,top-.027,.074,width*.89,.047,M.cloth,0xe2dac3)
      wire.panel(x,top-.019,.071,.016,.016,M.metal,iron)
    }
    // Stacked plastic basins on the counter, graduated by size and colour.
    const g=f.child(-w*.295,h,.341)
    for(let k=0;k<3;k++){
      const y=.164+k*.032, rad=.245-k*.009
      g.bar([0,k*.032,0],[0,y,0],rad-.056,M.glass,[0x3d796b,0xb85137,0xb5ae8e][k],10,rad,k===2?1:false)
    }
    const n=4
    for(let j=0;j<n;j++){
      const x=.093+j*.173,y=h+r(.119,.164),p=f.child(x,y,.421,r(-.162,.154))
      p.box(0,-.047,0,.153,.167,.246,M.cloth,pick(r,goods),.91,5)
      p.panel(0,-.072,-.126,.152,.037,M.cloth,0xd5bb85,.89)
      p.panel(.019,-.047,-.129,.027,.167,M.cloth,0xbfaf8f)
    }
  })
  // Garments in the opening, with a bamboo rail and deeper silhouettes.
  f.box(0,1.966,.352,w-.03,.035,.031,M.wood,0xa88d57)
  shirt(f.child(-w*.292,1.986,.351,.291),.899,r,0x437fac)
  shirt(f.child(-w*.162,1.986,.481,.091),.869,r,0xad6350)
  f.w.detail(2,()=>{
    const rack=f.child(w*.241,1.955,.31)
    for(const sign of [-1,1])line(rack,[0,0,0],[.263*sign,-.214,0],.006,brass)
    rack.box(0,-.215,0,.585,.018,.019,M.wood,0xb59762,.95,5)
    for(let i=0;i<4;i++){
      const g=rack.child(.123*(i-1.5),-.222,0,r(-.5,.3))
      const sock=i===1?0x6c8992:0xdccfae
      const len=r(.195,.298)
      g.panel(0,-len*.5,0,.079,len,M.cloth,sock)
      g.panel(0,-.04,-.002,.079,.014,M.cloth,0x6d7475)
      g.face([-.043,-len+.004,0],[.101,-len-.033,-.02],[.113,-len+.004,-.025],[.025,-len+.074,0],
        M.cloth,sock)
      g.box(.006,.007,0,.017,.057,.028,M.wood,0xb48a52,1,7)
    }
  })
}

export default function stalls(f,width,depth,seed=0){
  const r=rng(Math.imul(seed+73,0x27d4eb2d)^0x5a21b)
  const timber=r()<.42
  const n=width<8.01?2:3
  const bays=[],trades=[0,1,2,3]
  const start=-width*.5+.094,end=width*.5-.094
  let a=start
  for(let i=0;i<n;i++){
    const b=i+1===n?end:mix(start,end,(i+1)/n)+r(-.132,.132)
    const trade=trades.splice(floor(r(0,trades.length)),1)[0]
    bays.push({x:(a+b)*.5,w:b-a,trade})
    a=b
  }
  structure(f,width-.048,depth-.092,r,bays,timber)
  partyWall(f,start,.173,r)
  for(const {x,w,trade} of bays){
    const aging=rng(Math.imul(seed+11,0x32331a)^Math.imul(trade+3,0x42601))
    const offer=floor(aging(0,3))
    const {g,work}=alcove(f.child(x,0,0),w,r,trade,aging,offer)
    const build=[tailor,cobbler,sundries,barber][trade]
    build(g,work,r)
    // At night each display is let down behind a woven plastic sheet, tied
    // to rings in the sill. The boarded gate beside it stays as it is.
    closure(g,'supplies',[[-work*.5,work*.5,.157,2.042,0]],'tarp')
    f.w.detail(2,()=>counterWear(g,work,trade,aging,offer))
    partyWall(f,x+w*.5,.173,r)
  }
}

// An old porcelain conduit and a narrow, painted service door face the lane.
function backLane(f,w,r){
  const edge=w*.5
  const x=r(-.29,.27)*w
  const c=pick(r,[0x5c6551,0x6b4734,0x4c625a])
  f.box(x,1.122,-.024,1.104,2.012,.045,M.wood,0x483429,.91,1)
  f.panel(x,1.105,-.049,.96,1.946,M.plank,c,[.48,.53,.95,.91])
  f.box(x,.142,-.041,1.203,.156,.098,M.block,0x655f4b,.98,5)
  f.panel(x,1.724,-.053,.764,.47,M.glass,0x3c4442,[.97,.84,.52,.46])
  for(let i=-2;i<=2;i++)f.panel(x+i*.142,1.724,-.057,.025,.472,M.metal,iron)
  f.panel(x,1.723,-.06,.776,.027,M.metal,iron)
  f.box(x-.351,1.006,-.065,.058,.136,.036,M.metal,0x797151,.9,1)
  f.box(x,2.197,-.044,1.266,.126,.091,M.stone,0x7e7260,.8,5)
  const d=x>0?-1:1
  const p=f.child(d*(edge-.362),0,-.041)
  p.bar([0,.08,0],[0,4.917,0],.037,M.metal,0x70776b,6)
  f.w.detail(1,()=>{
    cable(f,-edge+.044,2.573,edge-.044,2.986,-.041,.279,.021,black)
    for(const j of [.301,1.683,3.354,4.721])p.panel(0,j,-.039,.103,.053,M.metal,iron)
    const v=d*(edge-1.446)
    f.panel(v,1.822,-.005,1.244,.687,M.wood,iron,.84)
    f.panel(v,1.822,-.009,1.121,.593,M.mesh,black,.75)
    for(let j=-2;j<=2;j++)f.panel(v+.191*j,1.822,-.013,.02,.593,M.metal,0x615243)
    for(let j=-1;j<=1;j++){
      const u=(.682+.237*j)*d
      f.panel(v+u,1.243,-.022,.203,.371,M.metal,tint(0x74634c,r(.85,1.095)))
      f.panel(v+u,1.291,-.024,.127,.087,M.glass,0x303630)
    }
    f.panel(v+.681*d,1.897,-.028,.031,.865,M.metal,0x665446)
  })
}

function cable(f,x1,y1,x2,y2,z,sag,t,c){
  const at=(i,k)=>{
    const u=i/8
    return [mix(x1,x2,u),mix(y1,y2,u)-4*u*(1-u)*sag+k,z+.017*sin(7*u)]
  }
  for(let j=0;j<8;j++)f.face(at(j,0),at(j+1,0),at(j+1,t),at(j,t),M.plain,c)
}
