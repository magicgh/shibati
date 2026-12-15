import { M, PI, TAU, cos, sin, tint, rng, floor, max, sqrt, hypot, smooth } from './math.js'
import { colorMix } from './humanMesh.js'
import { grid } from './fruitSurface.js'
import { bowl, contact } from './noodlePottery.js'
import { cylinder, turned } from './interiorProps.js'
import { ticket } from './marketInk.js'

const tubs=[[.224,.153,.188,.207],[.646,.151,.184,.186]]
const dishes=[[-.606,-.225,.122],[-.225,-.183,.137],[.159,-.235,.113],[.583,-.209,.135]]

// An inverted ceramic cup seats in the water channel. The broad shoulder
// has a darker foot ring, combed horizontal lines and uneven oxide glaze.
function crock(g,R,H,col,seed){
  const r=rng(seed),n=48
  const profile=[
    [0,.616,.42],[.036,.642,.55],[.081,.677,.58],[.198,.817,.76],
    [.331,.938,.91],[.473,1,1],[.601,.957,1.08],[.679,.817,1.03],
    [.736,.565,.878],[.757,.496,.829],[.788,.483,.66],
    [.797,.662,.85],[.826,.697,.93],[.869,.701,1.12],[.875,.668,1.18],
    [.866,.634,.97],[.823,.613,.87],[.819,.441,.73],[.891,.412,.74]
  ]
  const p=(a,y,k,extra=0)=>{
    const u=(k*(1+.007*cos(4*a+seed)+.004*cos(8*a+11*y))*R)+extra
    return [u*cos(a),H*(y+.0027*sin(a*5)*y),u*sin(a)]
  }
  // Iron glaze breaks to amber where it runs thin over the shoulder rings
  // and the lip. The foot ring is left as bare buff-red clay.
  const amber=tint(col,1.9)
  grid(g,n,profile.length-1,M.stoneware,col,(u,v,i,j)=>{
    const [y,k,b]=profile[j],a=u*TAU
    const glaze=.84+.11*cos(3*a+seed)+.095*cos(6*a+y)+.13*max(0,cos(8*a+1.05))**8
    const thin=j===13||j===14||j===6?.34:j===5||j===12?.16:0
    const c=j===0?0x7d523a:j===1?0x5a3522:tint(colorMix(col,amber,thin),r(.93,1.07))
    return [...p(a,y,k),b*glaze,c,null,u,y]
  },true)
  cylinder(g,0,H*.82,0,R*.63,H*.031,tint(col,.8),M.stoneware,n,R*.638)
  // Water stands in the seal channel around the rim of the inverted bowl.
  // It shares the glaze's catchlights, so the crock never reads as glass.
  grid(g,n,1,M.stoneware,0x1d1914,(u,v)=>{
    const a=u*TAU,k=R*(.449+.178*v)
    return [k*cos(a),H*.853,k*sin(a),.72]
  },true,[0,1,0])
  const ring=(y,k,h,c)=>cylinder(g,0,H*y,0,R*k,h,c,M.stoneware,n,R*k,false)
  for(const [y,k] of [[.471,1.01],[.647,.886],[.661,.858],[.763,.508]])ring(y,k,.0059,tint(col,1.37))
  turned(g,0,0,0,[[.846,.481,.68],[.884,.458,.89],[.947,.353,1.06],
    [.97,.283,.99],[.969,.153,.74],[.983,.136,.85],[.991,.17,1.11],[1,.154,.87],[1,.001,1]]
    .map(([y,k,b])=>[y*H,k*R,b]),tint(col,1.152),M.stoneware,n)
  g.w.detail(2,()=>{
    for(let j=0;j<99;j++){
      const a=r(-PI,0),v=floor(r(2,8)),w=r(.003,.042)
      const [h,k]=profile[v],[y,s]=profile[v+1]
      const q=(i,t)=>p(a+w*i,h+(y-h)*t,k+(s-k)*t,.0012)
      g.face(q(.5,r(.06,.473)),q(1,.82),q(.768,.96),q(0,.84),M.stoneware,
        j%7===0?tint(amber,.8):tint(col,r(.78,1.32)))
    }
    // A pale mineral line marks the top-up level on the channel wall.
    for(let j=0;j<n;j++){
      const a=TAU*j/n,b=TAU*(j+1)/n
      g.face(p(a,.857,.626,-.0006),p(b,.857,.626,-.0006),p(b,.866,.629,-.0006),p(a,.866,.629,-.0006),
        M.plain,tint(0x9c8d72,r(.62,.9)))
    }
  })
  const neck=R*.512
  for(const y of [.759,.768,.772])ring(y,.515,.0042,0xa97f47)
  if(R>.2){
    const a0=4.062
    const tag=(u,v)=>{
      const t=a0+.173*u+.062*v
      const k=R*(.572+.428*v+.071*sin(PI*v))
      return [k*cos(t),H*(.765-.159*v),k*sin(t)]
    }
    for(let i=0;i<5;i++){
      const a=i/5,b=(i+1)/5
      g.face(tag(-1,a),tag(1,a),tag(1,b),tag(-1,b),M.cloth,
        i%2?0x8d3220:0x963e23,[.864,.95,.91,.834])
    }
    const knot=tag(0,.035)
    g.bar(knot,[-.089,H*.75,-.098],.019,M.cloth,0x8f3624,6,.01,1)
  }
  g.wire([-.029,H*.769,-neck],[-.048,H*.724,-R*.617],.008,.0031,0x9b6d35,4)
  g.wire([-.029,H*.769,-neck],[-.001,H*.693,-R*.811],.019,.0033,0x886536,6)
}

function cooper(f,R,H,phase){
  const n=23,r=rng(phase)
  const p=(i,h,k=0)=>{
    const a=TAU*i/n,q=R*(.854+.146*h)+k
    return [q*cos(a),H*h,q*sin(a)]
  }
  for(let i=0;i<n;i++){
    const c=tint(phase%2?0xb48249:0x89623d,r(.813,1.11))
    f.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.wood,c,[.496,.613,1,.944])
    f.face(p(i,.11,.001),p(i+.056,.11,.001),p(i+.056,1,.001),p(i,1,.001),M.wood,0x5b412f)
    f.face(p(i,1),p(i+1,1),p(i+1,1,-.013),p(i,1,-.013),M.wood,tint(c,1.149))
    f.face(p(i,1,-.013),p(i+1,1,-.013),p(i+1,.534,-.013),p(i,.534,-.013),M.wood,tint(c,.81))
    for(const y of [.122,.803]){
      f.face(p(i,y,.003),p(i+1,y,.003),p(i+1,y+.069,.003),p(i,y+.069,.003),
        M.metal,0x423931,[.69,.83,1.023,.976])
      if(i%5===1)f.bar(p(i,y+.03,.002),p(i,y+.03,.007),.005,M.metal,0x695a49,5,.005,1)
    }
  }
  cylinder(f,0,H*.539,0,R*.876,.002,0x6c442c,M.wood,n)
}

export function pickleFrame(f,s){
  const top=f.child(0,s.height,0)
  crock(top.child(-.621,0,.123,-.09),.23,.598,0x3f2416,26831)
  crock(top.child(-.183,0,.153,.082),.182,.467,0x2a1a10,21651)
  for(let i=0;i<tubs.length;i++){
    const [x,z,r,h]=tubs[i]
    cooper(top.child(x,0,z),r,h,1471+i)
  }
  const post=top.child(.45,0,.331,.062)
  post.box(0,.335,0,.027,.676,.021,M.wood,0x79543b)
  post.box(0,.513,-.018,.209,.043,.022,M.wood,0x674a2d)
  ticket(post.child(0,.523,-.026),'pickle',.219,.354,-.027,.017,46873)
  for(const y of [.593,.649])post.box(.001,y,-.013,.032,.01,.016,M.wood,0x8d6a41)
  f.w.detail(2,()=>{
    // Brine dripped from the tongs soaks into the boards as soft dark rounds.
    const drips=rng(811)
    for(let i=0;i<52;i++){
      const x=drips(-.793,.82),z=drips(-.319,.277),s=drips(.004,.013),e=drips(.7,1.3)
      const c=i%7===0?0x6a3c22:i%3?0x4d3320:0x58391f
      const q=Array.from({length:8},(_,k)=>{
        const a=TAU*k/8+i,w=s*(1+.18*sin(k*2.3+i))
        return [x+w*cos(a),.0009,z+w*e*sin(a)]
      })
      for(let k=0;k<8;k+=2)top.face([x,.0009,z],q[k],q[k+1],q[(k+2)%8],M.wood,c,[.8,.86,.86,.86])
    }
    // Stacked bamboo serving chopsticks hang off the rear beam.
    const q=top.child(-.385,-.304,.335,.013)
    q.box(0,0,0,.176,.146,.085,M.wood,0x805331)
    for(const side of [-1,1])q.box(side*.059,.13,.023,.017,.221,.011,M.metal,0x5b4839)
    for(let i=0;i<10;i++)q.bar([.006*i-.033,0,0],[.009*i-.061,.255,.024],.005,M.wood,0x9d6b3c,6,.005,1)
  })
}

// What comes out of the jar on a market morning: cut red radish with skin
// on one face, mustard stems, coiled long beans and whole chillies. Each
// heap stands proud of cloudy brine. Pickling turns green skins olive.
const pickles={
  radish:{flesh:[0xdcc8a2,0xd2b994,0xe0cdab,0xcbb08a],skin:0x9e3446,brine:0x51492f,size:[.012,.019],chili:.1},
  mustard:{flesh:[0xb0a253,0xa29545,0xbdb060,0x948b3f],skin:0x66722e,brine:0x4b452b,size:[.009,.015],chili:.08},
  beans:{flesh:[0x7a7533,0x6d6a2e,0x857e3c,0x625e28],brine:0x4a4429,chili:.12},
  pepper:{flesh:[0xcf3a17,0xbe2c12,0xda521c,0xb22a10,0xa8a23e,0x9b9737],brine:0x553f26,chili:1}
}
const spow=(x,e)=>Math.sign(x)*Math.abs(x)**e

// A cut block with rounded edges, tipped to rest on the heap.
function chunk(g,x,y,z,s,o,rand,rich,stalk){
  const n=rich?8:6,m=rich?5:3
  const a=s*(stalk?rand(1.9,2.6):rand(1,1.7)),b=s*rand(.5,.75),c=s*rand(.65,1.05)
  const tilt=rand(-.45,.45),roll=rand(-.35,.35),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll)
  const flesh=o.flesh[floor(rand(0,o.flesh.length))],skin=rand()<.65,phase=rand(0,TAU)
  // Knife cuts leave blocks, wedges and half moons rather than cubes.
  const e1=rand(.3,.7),e2=rand(.38,.7),taper=rand(-.1,.45)
  grid(g.child(x,y,z,rand(0,TAU)),n,m,M.skin,flesh,(u,v)=>{
    const t=TAU*u,h=PI*(v-.5),k=spow(cos(h),e2)*(1+.07*sin(3*t+phase))
    const px=a*k*spow(cos(t),e1),py=b*spow(sin(h),e2)*(1-taper*px/a),pz=c*k*spow(sin(t),e1)
    const qy=py*ct-pz*st,qz=py*st+pz*ct
    let col=flesh
    if(stalk)col=colorMix(flesh,o.skin,smooth(-.2,1,px/a)*.7)
    else if(skin)col=colorMix(flesh,o.skin,smooth(.15,.9,pz/c)**1.6)
    return [px*cr-qy*sr,px*sr+qy*cr,qz,.62+.38*smooth(-1,1,(px*sr+qy*cr)/b),col]
  },true)
}

// A whole pickled chilli, curved and tapering from shoulder to tip.
function chili(g,x,y,z,rand,rich){
  const len=rand(.05,.082),R=rand(.0055,.0085),red=rand()<.74,{flesh}=pickles.pepper
  const col=red?flesh[floor(rand(0,4))]:flesh[4+floor(rand(0,2))]
  const bend=rand(-.22,.22)*len,dip=rand(-.15,.1)*len
  const radius=[.05,.62,.92,1,.97,.88,.74,.56,.34,.08]
  const q=g.child(x,y,z,rand(0,TAU))
  grid(q,rich?6:4,radius.length-1,M.skin,col,(u,v,i,j)=>{
    const t=j/(radius.length-1),a=TAU*u,r=R*radius[j]
    const sx=(t-.5)*len,sz=bend*(t*t-.25),sy=dip*t*t
    return [sx,sy+r*sin(a),sz+r*cos(a),.6+.4*smooth(-1,1,sin(a)),tint(col,.96+.08*sin(a))]
  },true)
  q.bar([-.5*len,.0005,-.25*bend],[-.5*len-.011,.004,-.25*bend+.002],R*.32,M.wood,0x6e6a2c,4,R*.25,1)
}

function heap(g,y0,R,peak,kind,seed,count,rich){
  const rand=rng(seed),o=pickles[kind]
  const height=(x,z)=>y0+peak*max(0,1-(x*x+z*z)/(R*R))**.8
  // The shaded mass between the pieces is the same food, not brine.
  const mass=tint(o.flesh[0],.44)
  grid(g,rich?20:12,4,M.skin,mass,(u,v)=>{
    const a=TAU*u,d=R*.96*(1-v),x=d*cos(a),z=d*sin(a)
    return [x,height(x,z)-.006,z,.5+.18*v,tint(mass,.9+.1*sin(a*5+seed))]
  },true)
  g.w.detail(1,()=>{
    if(kind==='beans'){
      // Long beans come out in loose coils. Neighbours run side by side.
      for(let s=0;s<count*.16;s++){
        let a=rand(0,TAU),d=R*.8*sqrt(rand()),x=d*cos(a),z=d*sin(a)
        let dir=rand(0,TAU),curl=rand(-.32,.32)
        const path=[]
        for(let k=0;k<11;k++){
          path.push([x,z,dir])
          dir+=curl+rand(-.22,.22)
          x+=.026*cos(dir);z+=.026*sin(dir)
          const e=hypot(x,z)
          if(e>R*.9){x*=R*.9/e;z*=R*.9/e;dir+=2.1}
        }
        const strands=2+floor(rand(0,3)),lift=s*.0011
        for(let i=0;i<strands;i++){
          const col=tint(o.flesh[floor(rand(0,o.flesh.length))],rand(.9,1.08)),r=rand(.0034,.0046)
          const off=(i-(strands-1)/2)*.0092,start=floor(rand(0,3)),stop=11-floor(rand(0,3))
          let prev=null
          for(let k=start;k<stop;k++){
            const [px,pz,d]=path[k],X=px-off*sin(d),Z=pz+off*cos(d)
            const p=[X,height(X,Z)+r*.6+lift+.0015*sin(k*1.7+i),Z]
            if(prev)g.bar(prev,p,r,M.skin,col,rich?5:3)
            prev=p
          }
        }
      }
      for(let k=0;k<count*o.chili;k++){
        const a=rand(0,TAU),d=R*.8*sqrt(rand()),x=d*cos(a),z=d*sin(a)
        chili(g,x,height(x,z)+.006,z,rand,rich)
      }
      return
    }
    for(let k=0;k<count;k++){
      const a=k*2.39996+rand(-.3,.3),d=R*.9*sqrt((k+.5)/count)
      const x=d*cos(a),z=d*sin(a),sunk=rand(-.012,.003)
      if(kind==='pepper'||rand()<o.chili)chili(g,x,height(x,z)+.005+sunk*.5,z,rand,rich)
      else{
        const s=rand(...o.size)
        chunk(g,x,height(x,z)+s*.3+sunk,z,s,o,rand,rich,kind==='mustard')
      }
    }
  })
  return height
}

// Brine level, a wet band on the staves above it and a pale salt line.
function brineLevel(g,R,H,y,o,n){
  const wall=(h,k=0)=>R*(.854+.146*h/H)-.013+k
  // Seen in the deep tub, the brine is dark. Like the crock glaze it keeps
  // only narrow catchlights, instead of the grey sheen of a glass sheet.
  grid(g,n,1,M.stoneware,o.brine,(u,v)=>{
    const a=TAU*u,d=wall(y,-.0004)*(1-v)
    return [d*cos(a),y,d*sin(a),.8,o.brine,null,.37,.61]
  },true,[0,1,0])
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const at=(t,h)=>[wall(h,-.0009)*cos(t),h,wall(h,-.0009)*sin(t)]
    g.face(at(a,y-.002),at(b,y-.002),at(b,y+.007),at(a,y+.007),M.wood,0x4b3423,[.7,.7,.82,.82])
    g.face(at(a,y+.007),at(b,y+.007),at(b,y+.0095),at(a,y+.0095),M.plain,0xa79a7c,.86)
  }
}

function pincers(g){
  const steel=0xabb2a5
  for(const t of [-1,1]){
    const a=[t*.028,0,0],b=[t*.007,.19,.148]
    g.bar(a,b,.0064,M.glass,steel,6,.0084)
    g.bar([a[0],.011,.004],[a[0],-.016,-.013],.013,M.metal,0x898879,6,.012,1)
    g.bar([t*.012,.136,.101],b,.01,M.wood,0x7d4d26,6,.01)
  }
  g.bar([-.008,.19,.148],[.008,.19,.148],.009,M.metal,steel,5)
}

export function pickleStock(f,c,remaining,open){
  const early=c.hour<10.5,hot=c.month>=4&&c.month<=8,rich=!f.w.compact
  const selection=hot?['radish','beans','pepper','mustard']:['mustard','radish','beans','pepper']
  for(let j=0;j<tubs.length;j++){
    const [x,z,r,h]=tubs[j],g=f.child(x,0,z)
    if(!open){
      cylinder(g,0,h,0,r,.019,0xa67543,M.wood,24,r-.009)
      for(const x of [-.064,.074])g.box(x,h+.027,0,.029,.024,r*1.57,M.wood,0x825638)
      continue
    }
    const kind=selection[j]
    // The brine falls through the morning, the heap is sold down with it.
    const level=h*.6+.035*remaining
    brineLevel(g,r,h,level,pickles[kind],23)
    const height=heap(g,level,r*.8,.028+.022*remaining,kind,1571+j+349*c.index,
      Math.round((rich?150:60)*(.55+.45*remaining)),rich)
    pincers(g.child(.068,height(.068,-.043)+.006,-.043,j?.805:-.145))
  }
  if(!open)return
  for(let j=0;j<dishes.length;j++){
    const [x,z,r]=dishes[j],g=f.child(x,0,z,(j-2)*.17)
    contact(g,0,.001,0,r*.66,0x63482f)
    const kind=selection[(j+2)%4]
    const enamel=j===0||j===3
    const y=bowl(g,0,.001,0,r,enamel?'cream':'blue',.202,1+j*2.48)
    const o=pickles[kind]
    grid(g,20,1,M.stoneware,tint(o.brine,1.25),(u,v)=>{
      const a=TAU*u,d=r*.9*(1-v)
      return [d*cos(a),y-.016,d*sin(a),.78,null,null,.37,.61]
    },true,[0,1,0])
    const height=heap(g,y-.016,r*.78,(early?.026:.018)+.012*remaining,kind,821+j+c.index*79,
      rich?52:24,rich)
    if(j===1||j===3)for(const s of [-1,1]){
      const base=height(.038,.024)
      g.bar([.038+s*.006,base,.024],[.094+s*.013,base+.19,.138],.0036,M.wood,0x8a582c,5,.005,1)
    }
  }
}
