import { M, rng, tint, min, max, cos, sin, PI, TAU } from '../math.js'
import { wearCard } from '../wallMasks.js'
import { air } from '../props.js'

// Decades of use on a lane front, kept off every opening: render lost to
// the brick behind it, a black wet base, streaks from the eaves, soot over
// a stove flue, a meter board and its tangle, air conditioners that drip
// and corners knocked back to the brick by barrows and shoulder poles.
export function facade(f,{width,height,storeys,level,mat,colour,timber,openings,H,seed,skirt=true,scale=1,tries=14,hung=true}){
  const r=rng(seed^0x2f9e3),phone=!!f.w.compact
  const b=width/2,lo=min(H(-b+.1),H(b-.1),H(0))
  const coat=mat===M.render||mat===M.peel||mat===M.concrete
  const brick=mat===M.brick
  const clear=(x,y,w,h,pad=.06)=>x-w/2>-b+.02&&x+w/2<b-.02&&
    !openings.some(([l,rr,bt,t])=>x-w/2<rr+pad&&x+w/2>l-pad&&y-h/2<t+pad&&y+h/2>bt-pad)
  const place=(w,h,y0,y1,n=14)=>{
    for(let k=0;k<n*tries/14;k++){
      const x=r(-b+w/2,b-w/2),y=r(y0+h/2,max(y0+h/2,y1-h/2))
      if(clear(x,y,w,h))return [x,y]
    }
  }
  const brickTone=()=>tint(r()<.7?0x8a5240:0x7c746a,r(.85,1.1))
  // The wet, black base of every wall that stands on a damp stoop. It
  // breaks at each door, so it never hangs across a leaf or a step.
  if(!timber){
    const k=r(.85,1.25),doors=openings.filter(o=>o[2]<lo+.9).sort((p,q)=>p[0]-q[0])
    let x=-b+.03
    for(const [l,rr] of [...doors,[b-.03,b]]){
      const e=min(l,b-.03)
      if(skirt&&e-x>.12)wearCard(f,(x+e)/2,lo+.5,-.0035,e-x,k,M.wallSkirt,tint(colour,.42),.92)
      x=max(x,rr)
    }
  }
  // Large losses where the render has come away from the brick.
  if(coat||timber){
    const n=timber?1:Math.floor(r(1,3.99))
    for(let k=0;k<n;k++){
      const w=r(.7,2.1)*scale,h=r(.45,1.35)*scale
      const at=place(w,h,lo+.15,height-.35)
      if(at)wearCard(f,at[0],at[1],-.0046,w,h,timber?M.wallFlake:M.wallBrick,timber?tint(colour,.7):brickTone(),.86)
    }
  }
  if(brick){
    // Grey cement and odd bricks where the wall was patched.
    for(let k=0;k<Math.floor(r(1,3.5));k++){
      const w=r(.5,1.4)*scale,h=r(.4,1.1)*scale
      const at=place(w,h,lo+.2,height-.4)
      if(at)wearCard(f,at[0],at[1],-.0045,w,h,r()<.6?M.wallLime:M.wallBrick,r()<.6?0x8f8b80:0x7a6f62,.88)
    }
  }
  // Rain off the eaves, in long tracks down the piers.
  for(let k=0;k<Math.floor(r(1,3.99));k++){
    const w=r(.22,.55),h=r(1.3,min(3.4,height-.6))
    const at=place(w,h,height-h-.2,height-.1,8)
    if(at)wearCard(f,at[0],at[1],-.0031,w,h,M.wallLeak,tint(colour,.4),.9)
  }
  // Corners knocked back to the brick at barrow height.
  if(!timber)for(const s of [-1,1]){
    if(r()<.25)continue
    const w=r(.35,.62),h=r(.55,1.25),x=s*(b-w/2-.01)
    const y=min(H(x-w/2),H(x+w/2))+h/2+r(.05,.3)
    if(clear(x,y,w,h,.02))wearCard(f,x,y,-.0052,w,h,coat?M.wallBrick:M.wallFlake,coat?brickTone():tint(colour,.62),.88)
  }
  // Hands, shoulders and loads polish a dark, greasy patch beside each
  // door and round the corners people swing past. The arrises themselves
  // are chipped back to the brick at random heights.
  const grease=()=>brick?tint(colour,.5):tint(colour,r(.46,.56))
  for(const [l,rr,bt] of openings){
    if(bt>lo+.5)continue
    for(const s of [-1,1]){
      if(r()<(s<0?.35:.55))continue
      const w=r(.18,.3),h=r(.55,.85),x=s<0?l-w/2:rr+w/2,y=lo+r(1.02,1.22)
      if(clear(x,y,w,h,-.012))wearCard(f,x,y,-.0057,w,h,M.wallLime,grease(),.9)
    }
  }
  if(!timber)for(const s of [-1,1]){
    if(r()<.55){
      const w=r(.2,.32),h=r(.6,.95),x=s*(b-w/2-.005),y=lo+r(1,1.25)
      if(clear(x,y,w,h,.02))wearCard(f,x,y,-.0058,w,h,M.wallLime,grease(),.9)
    }
    for(let k=0;k<Math.floor(r(1,3.99));k++){
      const w=r(.09,.2),h=r(.12,.42),x=s*(b-w/2-.004),y=r(lo+.4,height-.5)
      if(!phone&&clear(x,y,w,h,.02))wearCard(f,x,y,-.006,w,h,coat?M.wallBrick:M.wallFlake,coat?brickTone():tint(colour,.6),.86)
    }
  }
  // A stove flue through the wall, its soot fanning up the render.
  if(r()<(phone?.2:.42)){
    const at=place(.5,2.1,lo+1.7,lo+4.2,10)
    if(at){
      const [x,y]=at,base=y-.75,c=0x3b3631
      f.bar([x,base,.01],[x,base,-.21],.043,M.metal,c,8)
      f.bar([x,base-.03,-.21],[x,base+.42,-.21],.043,M.metal,c,8)
      f.bar([x,base+.42,-.21],[x,base+.47,-.21],.07,M.metal,0x2d2925,8,.05,true)
      wearCard(f,x,base+.95,-.003,.55,1.55,M.wallLeak,0x2b2826,.94)
    }
  }
  // Meter board and the tangle of service wires up to the eaves.
  if(r()<.4){
    const at=place(.42,.5,lo+1.65,lo+2.4,10)
    if(at){
      const [x,y]=at
      f.box(x,y,-.065,.34,.44,.12,M.metal,tint(0x6d7568,r(.8,1.1)),[.7,.7,.9,.9])
      f.box(x+.25,y-.1,-.05,.16,.22,.09,M.metal,0x5e5a50)
      f.w.detail(2,()=>{
        for(let k=0;k<Math.floor(r(2,4.99));k++){
          f.wire([x+r(-.12,.12),y+.22,-.075],[x+r(-1.2,1.2),height-r(.15,.45),-.05],r(.04,.16),.006,0x1f1c19,5)
        }
      })
    }
  }
  // Air conditioners on their brackets, with drips running from the tray.
  for(let i=0;i<storeys;i++){
    if(r()>(phone?(i?.18:.1):(i?.36:.2)))continue
    // The unit, its brackets and the valve side cover about 1 x 1 m.
    const y0=i*level+(i?.32:lo+1.55)
    const at=place(1.05,1.05,y0,y0+1.25,8)
    if(!at)continue
    const x=at[0]-.06,y=at[1]+.23
    f.w.seeded(seed+i*977,()=>air(f,x,y))
    wearCard(f,x+r(-.2,.2),y-1.15,-.003,.32,1.3,M.wallLeak,tint(colour,.38),.88)
  }
  if(hung&&!phone)household(f,b,lo,openings,clear,seed)
}

// What a household hangs on nails and hooks beside its door, above the
// stoop things: a mop, a dustpan, a bamboo sieve, a straw hat, a coil of
// hose, a broom, a basin hung by its rim, a bag of odds and ends, and a
// bamboo pole of washing pushed out of an upper window. A stream of its
// own leaves the wall's other draws alone. Nothing reaches far out.
const bamboo=[0xb59a62,0xa58a55,0x9c8a5e]
function household(f,b,lo,openings,clear,seed){
  const q=rng(seed^0x6a7b1)
  const spot=(w,h,y0,y1)=>{
    for(let k=0;k<24;k++){
      const x=q(-b+w/2+.04,b-w/2-.04),y=q(y0+h/2,y1-h/2)
      if(clear(x,y,w,h,.025))return [x,y]
    }
  }
  const across={mop:.18,broom:.3,dustpan:.27,sieve:.39,hat:.47,hose:.34,basin:.47,bag:.25}
  const things=['mop','dustpan','sieve','hat','hose','broom','basin','bag']
  const n=Math.floor(q(3,5.99))
  for(let k=0;k<n;k++){
    const kind=things[Math.floor(q(0,things.length))]
    const tall=kind==='mop'||kind==='broom'
    const at=spot(across[kind],tall?1.2:.5,lo+(tall?.15:1),lo+(tall?1.75:2.2))
    if(!at)continue
    const [x,y]=at
    f.w.detail(1,()=>{
      // A nail or hook in the wall.
      f.box(x,y+(tall?.55:.2),-.02,.02,.02,.04,M.metal,0x3b3631)
      if(kind==='mop'){
        f.bar([x,y+.55,-.03],[x+q(-.06,.06),y-.35,-.05],.013,M.wood,0x8a6a45,5)
        for(let j=0;j<7;j++){const a=j/6-.5;f.bar([x,y-.33,-.05],[x+a*.16,y-.62,-.07+q(-.02,.02)],.012,M.cloth,tint(0x9d978a,q(.7,1)),3)}
      }else if(kind==='broom'){
        f.bar([x,y+.55,-.03],[x,y-.2,-.05],.012,M.wood,pick(q,bamboo),5)
        for(let j=0;j<6;j++){const a=j/5-.5;f.bar([x,y-.18,-.05],[x+a*.3,y-.6,-.05+q(-.015,.015)],.009,M.wood,tint(0xa18a5a,q(.8,1)),3)}
      }else if(kind==='dustpan'){
        const c=pick(q,[0x3f6f8f,0xb53a2c,0x4f8a55,0x8a8577])
        f.child(x,y,-.03,0).box(0,0,0,.26,.24,.025,M.metal,c,.9)
        f.bar([x,y+.12,-.035],[x,y+.24,-.035],.012,M.metal,tint(c,.8),5)
      }else if(kind==='sieve'){
        f.bar([x,y,-.005],[x,y,-.07],.19,M.wood,pick(q,bamboo),12,.17)
      }else if(kind==='hat'){
        f.bar([x,y,-.005],[x,y,-.02],.23,M.wood,tint(0xc2a66a,q(.85,1)),12)
        f.bar([x,y,-.02],[x,y,-.09],.1,M.wood,tint(0xb59a62,q(.85,1)),10,.085)
      }else if(kind==='hose'){
        const c=pick(q,[0x3f7a4a,0x3a5f8a,0x8a3a2f,0x6e6a5c])
        for(const R of [.15,.12])for(let j=0;j<10;j++){
          const a0=j*TAU/10,a1=(j+1)*TAU/10
          f.bar([x+R*cos(a0),y+R*sin(a0),-.03-R*.08],[x+R*cos(a1),y+R*sin(a1),-.03-R*.08],.014,M.plain,c,4)
        }
      }else if(kind==='basin'){
        const c=pick(q,[0xb53a2c,0xd8d2c0,0x3f6f8f,0x4f8a55,0xc9a23a])
        f.bar([x,y,-.005],[x,y,-.09],.17,M.metal,tint(c,q(.75,.95)),10,.23)
      }else{
        const c=pick(q,[0xd8d2c0,0xb53a2c,0x3f6f8f,0x2b2e2c])
        f.child(x,y-.05,-.07,q(-.2,.2)).box(0,0,0,.24,.3,.12,M.plain,tint(c,q(.8,1)),[.6,.6,.95,.95])
        f.bar([x-.05,y+.1,-.07],[x,y+.2,-.03],.006,M.plain,c,3)
        f.bar([x+.05,y+.1,-.07],[x,y+.2,-.03],.006,M.plain,c,3)
      }
    })
  }
  // A bamboo pole pushed out of an upper window and tied to its frame, high
  // enough that a sheet clears anyone below. The lane lines take these up
  // once every front stands, and the washing pass dresses them with the
  // weather, as it does the lines across the lane.
  const net=f.w.east
  const upper=openings.filter(o=>o[2]>lo+3.05&&o[2]<lo+6.5&&o[1]-o[0]<2.4)
  if(net&&upper.length&&q()<.55){
    const [l,rr,bt]=upper[Math.floor(q(0,upper.length))],s=q()<.5?-1:1
    const x0=s<0?l+.05:rr-.05,y0=bt+.15,len=q(1.6,2.1),out=q(.65,.9)
    const x1=x0+s*Math.sqrt(len*len-out*out),y1=y0+q(.04,.16),colour=pick(q,bamboo)
    // Washing hangs from the outer three quarters only, clear of the wall.
    const loc=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t,-.06+(.06-out)*t],A=f.at(...loc(.25)),B=f.at(...loc(1))
    if(x1>-b-.3&&x1<b+.3)(net.windowPoles??=[]).push({
      rack:{pos:A.map((v,i)=>(v+B[i])/2),angle:Math.atan2(A[2]-B[2],B[0]-A[0]),width:Math.hypot(B[0]-A[0],B[2]-A[2]),
        depth:out,balcony:false,guard:false,bamboo:true,radius:.018,slope:(B[1]-A[1])/2,sag:.004},
      draw:()=>f.w.detail(1,()=>f.bar(loc(0),loc(1.05),.018,M.wood,colour,5))})
  }
}
const pick=(q,list)=>list[Math.floor(q(0,list.length))]

// Change a few panes: cardboard and newspaper over a broken light, a
// cracked pane left dark, and on upper floors a rusted projecting grille.
export function panes(f,g,w,h,count,ground,open=false){
  const [px,,pz]=g.at(0,0,0)
  const r=rng(Math.imul(Math.floor(px*733)+19,0x2c1b3c6d)^Math.imul(Math.floor(pz*911)+7,0x297a2d39))
  if(!open&&r()<.06){
    // A room given up or let as a store: the opening bricked or blocked
    // up flush behind the old frame, with a slurry of mortar over it.
    const block=r()<.4
    f.panel(0,0,-.106,w+.012,h+.012,block?M.block:M.brick,block?tint(0x8d8a80,r(.85,1.05)):tint(0x7d5341,r(.85,1.1)),.88)
    f.w.detail(2,()=>wearCard(f,r(-.2,.2)*w,r(-.15,.1)*h,-.108,w*r(.5,.9),h*r(.4,.8),M.wallLime,0x8f8b80,.85))
    return
  }
  const u=w/count
  const k=Math.floor(r(0,count)),x=-w/2+u*(k+.5)
  const roll=r()
  if(roll<.2){
    const paper=r()<.55
    f.panel(x+r(-.02,.02),r(-.1,.1)*h,-.073,u*r(.6,.95),h*r(.35,.9),M.cloth,paper?0xcfc6ae:0xa58a5f,.85)
    if(paper)f.w.detail(2,()=>f.panel(x,r(-.1,.1)*h,-.074,u*.5,h*.25,M.cloth,0x8f887a,.8))
  }else if(roll<.28){
    f.panel(x,0,-.07,u*.92,h*.94,M.plain,0x0c0d0c,.7)
    f.face([x-u*.46,h*.47,-.072],[x-u*.05,h*.47,-.072],[x-u*.3,h*.1,-.072],[x-u*.46,-h*.2,-.072],M.glass,0x56625e,.8)
  }
  if(!ground&&r()<(f.w.compact?.1:.34)){
    // A welded cage stands proud of the wall for pots and a drying rack.
    const c=tint(r()<.6?0x6b3f2c:0x4f4a42,r(.8,1.15)),d=r(.2,.32),y0=-h/2-.08,y1=h/2+.08
    const W=w+.16
    for(const y of [y0,y1])g.box(0,y,-d/2-.02,W,.025,d,M.metal,c)
    const n=Math.max(5,Math.ceil(W/.12))
    for(let j=0;j<=n;j++){
      const x=-W/2+W*j/n
      g.bar([x,y0,-d-.02],[x,y1,-d-.02],.007,M.metal,j%3?c:tint(c,.8),4)
    }
    for(const s of [-1,1])for(const y of [y0,y1])g.bar([s*W/2,y,-.02],[s*W/2,y,-d-.02],.008,M.metal,c,4)
    g.bar([-W/2,0,-d-.02],[W/2,0,-d-.02],.007,M.metal,c,4)
  }
}
