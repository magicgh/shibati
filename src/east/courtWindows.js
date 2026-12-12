import { M, PI, clamp, floor, max, min, mix, rng, tint } from '../math.js'
import { distanceSq } from '../terrain.js'
import { windowCircuit } from '../circuits.js'
import { panes } from '../skyline/panes.js'

// The court houses aren't registered as walkable lots. Some nevertheless
// sit only a few metres behind a low wall across the lane. Test the outward
// half-plane of each elevation against the actual paved streets.
function fromStreet(g){
  let best=34*34
  for(const p of g.w.patches){
    if(p.x1>g.x+34||p.x2<g.x-34||p.z1>g.z+34||p.z2<g.z-34)continue
    const dx=(p.x1+p.x2)*.5-g.x,dz=(p.z1+p.z2)*.5-g.z
    if(dx*g.s+dz*g.c>1.03)continue
    best=min(best,distanceSq(p,g.x,g.z))
  }
  return Math.sqrt(best)
}

const pick=(r,a)=>a[floor(r(0,a.length))]
const iron=0x534c41
const glass=[0x4a5e5e,0x526057,0x695d49,0x4d524e,0x464d44,0x465354]
const lamps=[0xb99b73,0xa38769,0x98805d,0x7b9393,0xc3ad77,0x827869]
const curtains=[0xab8768,0xb4af99,0xa59690,0x977264,0x828777,0x6f8285,0x8f6c56]
const boards=[0x6e5940,0x695137,0x5e4334,0x605444]

// A gathered curtain is behind the sash. Pleats run from a narrow rail to
// the heavier hem. The gap at the side reveals the room at an oblique angle.
function drape(g,w,h,r,z){
  const side=r()<.5?1:-1,a=.493*w*side,spread=-w*side*r(.27,.74),c=pick(r,curtains)
  const hem=h*r(.015,.19),pull=spread*r(-.26,.11)
  const point=(i,t)=>[a+spread*i*.2+pull*i*.2*t,t?h-.018:hem+.011*(i%2),z+(i%2?.024:0)]
  for(let i=0;i<5;i++)g.face(point(i,0),point(i+1,0),point(i+1,1),point(i,1),
    M.cloth,c,i%2?[.72,.89,.65,.57]:[.84,.65,.45,.62])
}

// Thin shelf, a painted cupboard and the objects on its ledge. They are
// entirely inside the house, recessed behind a partly open window leaf.
function room(g,w,h,d,r,lit){
  const a=(r()<.5?-.24:.24)*w,q=g.child(a,0,d-.196)
  const c=pick(r,boards),top=r(.24,.49)*h,b=.415*w
  q.panel(0,top*.5,0,b,top,M.wood,c,.69)
  q.panel(0,top,-.017,b+.054,.043,M.wood,tint(c,1.31))
  q.floor(0,top+.018,.052,b+.054,.15,M.wood,c)
  q.panel(0,top*.5,-.011,.019,top,M.wood,tint(c,.55))
  for(let j=0;j<3;j++){
    const x=b*(j-1)*.22,y=r(.104,.291)
    const col=pick(r,[0x797875,0xa58a64,0x704438,0x465557])
    q.panel(x,top+.021+y*.5,-.015,.088,y,M.metal,col,.76)
    q.panel(x,top+.024+y,-.02,.081,.026,M.metal,tint(col,.69))
  }
  if(lit){
    const k=-a*.84,y=h*r(.72,.91)
    g.panel(k,(y+h)*.5,d-.089,.011,h-y,M.metal,iron)
    g.panel(k,y,d-.094,.288,.042,M.night,0xdabb80,.87)
  }
}

function awning(g,w,h,r){
  const c=pick(r,[0x546463,0x44616e,0x784636,0x5d7159,0x756c56])
  const a=w*.588,z=-r(.32,.52)
  g.face([-a,h-.019,z],[a,h-.019,z],[a,h+.199,.002],[-a,h+.199,.002],M.metal,c,.91)
  g.panel(0,h-.058,z,2*a,.082,M.metal,tint(c,.83))
  for(const s of [-1,1]){
    const x=a*s*.874
    g.face([x-.014,h-.273,-.008],[x+.014,h-.273,-.008],
      [x+.014,h-.021,z],[x-.014,h-.021,z],M.metal,iron,.84)
  }
}

function sillStuff(g,w,r){
  const x=w*(r()<.5?-.3:.3)
  if(r()<.46){
    const b=g.child(x,0,-.051),h=r(.126,.23),v=h*.52
    const c=pick(r,[0x784831,0x8d5f45,0x676e5c,0x847665])
    b.bar([0,0,0],[0,h,0],v*.69,M.stoneware,c,5,v)
    b.panel(0,h,-v,v*2.05,.025,M.stoneware,tint(c,.81))
    for(let i=0;i<2;i++){
      b.panel(i*.077-.033,h+.093,-.012*i,.243,.272,M.ivy,0x657249,1,[0,0,1,1])
    }
  }else{
    const c=pick(r,curtains)
    g.floor(x,.027,-.056,.258,.24,M.cloth,c)
    g.face([x-.129,-.31,-.188],[x+.126,-.334,-.187],
      [x+.129,.027,-.174],[x-.129,.027,-.174],M.laundry,c,[.84,.9,1.02,.95],[0,0,1,1])
  }
}

function opening(g,w,h,r,style,bars){
  const {tone,deep,near,timber,stone,transom}=style
  const m=timber?M.wood:M.metal,glassTint=pick(r,glass)
  if(!near){
    // At the far side of the court a single atlas cell can carry the
    // transom, curtain and narrow glazing bars. Lit rooms remain switched.
    g.panel(0,h*.5,-.028,w+.123,h+.136,m,tone,.76)
    panes(g,.014,-.051,h-.027,w,1,timber?0:1,r,0)
    return
  }
  const lit=r()<.47
  const open=deep&&!bars&&r()<.286
  const roomDepth=open?r(.41,.648):.243
  const back=deep?roomDepth:-.031,sash=deep?.086:-.062
  const x=w*.5
  const c=lit?pick(r,lamps):glassTint
  if(deep){
    for(const a of [-x,x])g.face([a,0,0],[a,0,back],[a,h,back],[a,h,0],M.render,stone,[.89,.48,.34,.643])
    g.floor(0,h,back*.5,w,back,M.render,stone,.47)
    g.floor(0,0,back*.5,w,back,M.render,stone,.78)
  }else g.panel(0,h*.5,-.022,w+.129,h+.142,m,tone,.74)
  g.panel(0,h*.5,back,w,h,lit?M.night:open?M.render:M.glass,c,
    open?[.61,.52,.83,.64]:[.76,.82,.68,.53])
  if(open)g.w.detail(1,()=>room(g,w,h,roomDepth,r,lit))
  if(r()<.527)drape(g,w,h,r,deep?.157:-.043)
  const n=w>1.42?3:2,mid=transom*h,v=w/n
  if(deep){
    for(const a of [-1,1])g.panel(a*(x-.032),h*.5,sash,.064,h,m,tone,.89)
    for(const b of [h-.037,.031])g.panel(0,b,sash,w,.066,m,tone,.89)
    if(open){
      const left=r()<.5
      const q=g.child(left?-x+.033:x-.033,0,sash-.015,left?r(.36,.894):r(-.89,-.375))
      const a=(left?1:-1)*(v-.039),t=mid*.5+.019
      q.panel(a*.5,t,0,v-.033,mid-.064,m,tone)
      q.panel(a*.5,t,-.021,v-.122,mid-.147,M.glass,glassTint,.891)
      q.panel(a*.5,t,.019,v-.122,mid-.147,M.glass,glassTint,.817)
      q.panel(a*.5,mid*.39,-.03,v-.073,.03,m,tone)
    }
  }
  for(let j=1;j<n;j++)g.panel(j*v-x,h*.5,sash-.006,.055,h,m,tone,.92)
  g.panel(0,mid,sash-.008,w,.057,m,tone,.96)
  const z=-.174
  g.panel(0,-.056,z,w+.21,.112,M.concrete,stone,[.71,.77,.95,1.04])
  g.floor(0,.003,z*.5,w+.209,-z,M.concrete,stone,.92)
  if(!deep)return
  g.floor(0,-.112,z*.5,w+.209,-z,M.concrete,stone,.59)
  for(const a of [-1,1]){
    const b=(x+.105)*a
    g.face([b,-.112,z],[b,-.112,0],[b,0,0],[b,0,z],M.concrete,stone,.75)
  }
  if(r()<.185)awning(g,w,h,r)
  g.w.detail(1,()=>{
    if(timber||r()<.41)g.panel(0,h*.339,sash-.008,w,.034,m,tone,.93)
    if(bars){
      const n=Math.ceil(w/.143)
      for(let i=0;i<n;i++)g.panel(w*((i+.5)/n-.5),h*.492,-.048,.023,h*.988,M.metal,iron)
      for(const a of [.056,.515,.961])g.panel(0,h*a,-.059,w+.064,.032,M.metal,iron)
    }else if(!open&&r()<.22)sillStuff(g,w,r)
    if(r()<.64){
      const dx=x*r(.66,.95)*(r()<.5?1:-1),height=r(.244,.768)
      g.panel(dx,-height*.46,-.007,r(.092,.289),height,M.wallLeak,0x785e47,.65,[0,0,1,1])
    }
  })
}

function edges(g,w,h,r,style,flat){
  const {stone,deep,near,timber,tone}=style
  const gutter=timber?tone:tint(stone,.711)
  if(near){
    g.box(0,h-.17,-.046,w+.089,.134,.137,timber?M.wood:M.concrete,gutter,.87,5)
    if(!flat&&deep){
      const n=Math.ceil(w/.692)
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        g.panel(x,h-.217,-.129,.103,.141,M.wood,tint(tone,1.33),.86)
      }
    }
    if(r()<.61){
      const x=(w*.5-.127)*(r()<.5?1:-1)
      const c=pick(r,[0x6c6355,0x89857b,0x70543c])
      g.bar([x,-1,-.082],[x,h-.174,-.082],.051,M.metal,c,4)
      if(deep)for(let y=.53;y<h-.4;y+=2.13)g.panel(x,y,-.14,.183,.054,M.metal,tint(c,.64))
    }
  }
}

export function courtWalls(f,plot,height,stoneY,mat,colour,tone,flat){
  const {width,depth,level,storeys,seed}=plot
  const timber=mat===M.plank
  const old=f.w.window
  try{
    for(let s=0;s<4;s++){
      const g=f.child(0,0,depth/2,s*PI*.5).child(0,0,-(s%2?width:depth)/2)
      const r=rng(seed^Math.imul(9817+s,914729))
      const w=s%2?depth:width
      const distance=fromStreet(g),deep=distance<15.6,near=distance<27.7
      const n=max(1,floor(w/2.7))
      const bay=w/n,width1=min(1.39,.58*bay),h=1.31
      const style={deep,near,timber:timber||r()<.68,tone,transom:r(.657,.8),stone:pick(r,[0x80725f,0x8d8372,0x7c786a])}
      const contact=y=>mix(.634,.949,clamp((y-stoneY)/(height-stoneY)))
      const wall=(x,span,b,t)=>g.panel(x,(b+t)*.5,0,span,t-b,mat,colour,[contact(b)*.94,contact(b),contact(t),contact(t)*.947])
      const base=1.526-h*.5
      if(!deep)wall(0,w,stoneY,height)
      else wall(0,w,stoneY,base)
      for(let i=0;i<storeys;i++){
        const y=i*level+base
        g.w.window=windowCircuit(f.x,f.y+i*level,f.z)
        if(deep){
          wall(0,w,y+h,i===storeys-1?height:y+level)
          for(let j=0;j<=n;j++){
            const span=(bay-width1)*(j===0||j===n?.5:1)
            const x=-w*.5+j*bay+(j===0?.5:j===n?-.5:0)*span
            wall(x,span,y,y+h)
          }
        }
        for(let j=0;j<n;j++){
          const u=(j+.5-n*.5)*bay
          opening(g.child(u,y,0),width1,h,r,style,!i&&r()<.54)
        }
        if(i&&near&&timber)g.panel(0,i*level,-.041,w,.139,M.wood,tone,.93)
      }
      edges(g,w,height,r,style,flat)
    }
  }finally{f.w.window=old}
}

// The washroom shares the slab with a water tank or drying rail. Keep the
// equipment on the clear half of the roof, including the narrow back lots.
export function courtRoof(f,w,d,concrete,seed,washroom){
  const r=rng(seed^0x332d517)
  const coping=tint(concrete,1.183)
  if(washroom){
    const g=f.child(-w*.18,0,d*.66)
    const a=w*.19,z=d*.215
    g.panel(0,.927,-z-.032,1.066,1.86,M.wood,pick(r,boards))
    g.panel(0,1.416,-z-.056,.753,.537,M.glass,pick(r,glass),.82)
    for(let j=0;j<3;j++)g.panel((j-1)*.183,1.416,-z-.071,.03,.537,M.wood,iron)
    g.panel(.306,1.142,z+.047,.898,.687,M.shutter,0x766553,.89)
    for(const s of [-1,1]){
      const p=g.child(a*s,0,.181,-PI*s*.5)
      p.panel(0,1.183,-.022,.877,.792,M.wood,iron)
      p.panel(0,1.183,-.041,.794,.706,M.glass,pick(r,glass),.89)
      p.panel(0,1.279,-.054,.872,.052,M.wood,iron)
      p.panel(0,1.182,-.052,.058,.765,M.wood,iron)
    }
  }
  if(r()<.673){
    f.box(0,.098,d-.053,w,.296,.164,M.brick,coping,.944,4)
    for(const s of [-1,1])f.box(s*(w-.157)*.5,.114,d*.5,.161,.237,d-.142,M.concrete,concrete,.93,4)
  }
  const place=f.child(w*.277,0,d*r(.406,.671))
  if(r()<.392){
    const c=pick(r,[0x8f8e7e,0xaca994,0x728184])
    const rad=min(.649,w*.114)
    place.box(0,.124,0,rad*2.369,.25,rad*2.382,M.concrete,coping,.928,4)
    place.bar([0,.24,0],[0,1.479,0],rad,M.metal,c,8,rad,2)
    place.bar([0,1.469,0],[0,1.572,0],rad*.58,M.metal,tint(c,.741),7,rad*.501,2)
    place.bar([-.121,-.078,rad+.036],[-.121,1.528,rad+.036],.043,M.metal,iron,4)
    place.bar([-.121,1.528,rad+.036],[-.121,1.528,rad*.284],.043,M.metal,iron,4)
  }else if(r()<.484){
    // Folded quilts over the line, with a weighted hem on the far side.
    const x=min(1.447,d*.309),h=r(1.396,1.796)
    const p=f.child(w*.219,0,d*.5,PI*.5)
    for(const s of [-1,1])p.bar([x*s,-.047,0],[x*s,h+.093,0],.051,M.metal,iron,4)
    p.bar([-x-.131,h,0],[x+.138,h,0],.033,M.wood,0x936a46,4)
    const c=pick(r,curtains)
    p.floor(0,h+.036,0,x*1.318,.137,M.cloth,c)
    for(const s of [-1,1]){
      const z=.063*s,k=h-(s<0?.964:.642)
      p.face([-.651*x,k,z*1.62],[.649*x,k-.027,z*1.27],[.658*x,h+.036,z],[-.66*x,h+.036,z],
        M.cloth,c,[.788,.697,.986,.913])
      p.panel(0,k+.126,z*1.66,1.294*x,.063,M.cloth,tint(c,.751))
    }
  }else if(r()<.743){
    const p=f.child(w*.278,0,d*.318,r(-.918,1.106))
    const y=r(2.97,4.17)
    p.bar([0,-.043,0],[0,y+.158,0],.038,M.metal,iron,4)
    p.bar([-.884,y,0],[.819,y,0],.027,M.metal,0x81746a,3)
    for(let j=0;j<6;j++)p.bar([-.838+.317*j,y,.41],[-.838+.317*j,y,-.41],.023,M.metal,iron,3)
  }
}
