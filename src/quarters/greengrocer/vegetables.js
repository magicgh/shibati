import { M, PI, TAU, sin, cos, tint, rng, max, min, sqrt, smooth } from '../../math.js'
import { grid } from '../../fruitSurface.js'
import { settle } from './settle.js'
import { colorMix } from '../../humanMesh.js'

// Stains under the produce are modulated by what is left on the cloth.
// A fold near the rim often survives the sale of the last bunch.
function liner(f,width,depth,spots,c){
  grid(f,10,8,M.cloth,c,(u,v)=>{
    const x=width*(u-.5),z=depth*(v-.5)
    let ao=.91
    for(const [a,b,rx,rz] of spots){
      const k=((x-a)/rx)**2+((z-b)/rz)**2
      if(k<3.1)ao=min(ao,.924-.642*Math.exp(-k))
    }
    const hem=Math.abs(2*u-1)**9+Math.abs(2*v-1)**9
    return [x,.002+.005*hem*(.61+.37*cos(53*x+32*z)),z,ao]
  })
}

function rosette(f,seed,scale,short){
  const r=rng(seed)
  const green=short?colorMix(0x24513a,0x65954f,r()):colorMix(0x34652d,0xb5c74e,r(.025,.954))
  const petiole=colorMix(0xeae4bf,0xc7d397,r(.06,.76))
  const length=(short?.28:.341)*scale,phase=r(0,TAU)
  // Six overlapping petioles flare from a single root disc. The outside
  // blades roll down against the cloth while the two central ones turn up.
  for(let j=0;j<6;j++){
    const t=phase+TAU*j/6+r(-.11,.11),dx=cos(t),dy=sin(t)
    const reach=r(.87,1.096)*length,span=r(.048,.076)*scale
    const pitch=short?.231:.077
    const twist=r(-.43,.37),angle=r(0,TAU),curl=r(.018,.051)
    const tone=tint(green,r(.85,1.093)+.065*dy)
    const ribs=[.013,.024,.033,.058,.077,.093,.107]
    const drift=r(-.035,.029)*scale
    grid(f,2,6,M.ficus,green,(u,v,i,k)=>{
      const side=2*u-1,mid=i===1
      const bend=ribs[k]*scale,leaf=smooth(.17,.68,v)
      const half=span*[.214,.368,.358,.606,.988,.854,.219][k]
      const a=dx*(1-leaf)+leaf
      const rippled=sin(angle+side*4.5+v*12.7)
      const x=dx*bend+drift*v+side*half*(leaf+dy*(1-leaf))*(1+.104*rippled)
      const y=.031*scale+dy*bend+v*pitch*reach+.098*sin(v*2.47)*scale+
        side*half*(twist*leaf-dx*(1-leaf))+.008*leaf*rippled+curl*leaf*(mid?-.24:.45)
      const z=-.108*scale+reach*v+(.011*a*dx*side-.022*side*side)*leaf
      const col=colorMix(petiole,tone,smooth(.195,mid?.714:.49,v)*(mid?.899:1))
      return [x,max(.002,y),z,(.71+.364*v+.104*dy)*(mid?1.048:.97),col]
    })
  }
  const root=.021*scale
  f.bar([0,root,-.125*scale],[0,.033*scale,-.093*scale],root,M.skin,0xcece93,5,.023*scale,true)
}

export function greens(f,seed,fill,round){
  const r=rng(seed)
  const slots=round?
    [[-.084,-.052,.36],[.077,.052,3.88],[-.056,.057,2.68],[.082,-.054,-.53],[.034,.024,-.67,.079]]:
    [[-.257,-.146,.289],[.114,.086,3.91],[.23,-.111,-.212],[-.116,.137,2.93],
     [-.029,-.087,-.851],[.237,.133,3.15],[-.266,.107,3.44],[.107,-.173,.182],
     [-.135,.064,-1.03,.079],[.137,-.065,2.497,.088]]
  const points=[]
  for(let j=0;j<Math.ceil(fill*slots.length);j++){
    const [a,b,yaw,lift=0]=slots[j],k=round?.006:.024
    const x=a+r(-k,k),z=b+r(-k,k)
    const g=f.child(x,.003+lift,z,yaw+r(-.192,.173))
    const scale=round?r(.819,.939):r(.883,1.14)
    rosette(g,seed+j*3187,scale,round)
    points.push([x,z,.106,.212])
  }
  if(!round)liner(f,.765,.655,points,0xae9d78)
}

const forms={
  radish:{length:.285,radius:.047,shape:[.008,.324,.815,.967,1,.801,.032],base:0xe1dfc7,top:0x99af61},
  carrot:{length:.234,radius:.034,shape:[.011,.268,.506,.732,.981,.924,.042],base:0xbf672c,top:0xbc8d4d},
  cucumber:{length:.312,radius:.028,shape:[.026,.762,.926,.979,1,.831,.08],base:0x668036,top:0x2e531e},
  eggplant:{length:.29,radius:.041,shape:[.027,.786,1,.925,.71,.62,.072],base:0x55364d,top:0x5e6938}
}

function crop(basket,o,kind,settled,round){
  const {axis,radius,size,seed}=o,r=rng(seed)
  const radish=kind==='radish'||kind==='carrot',cuke=kind==='cucumber'
  const {base,top}=forms[kind],color=tint(base,r(.855,1.11)),phase=r(0,TAU)
  const f=settle(basket,settled,o.x,o.z,o.angle,7,6,(u,v,i,k)=>{
    const a=TAU*u+.5*PI,q=axis[k],dx=cos(a),dy=-sin(a)
    const k1=i===0?1:1+.043*sin(3*a+phase+2*v)+r(-.012,.026)
    const mixTop=radish?smooth(.621,1.05,v):cuke?v*.881:smooth(.79,.988,v)
    let c=colorMix(color,top,mixTop)
    const shine=max(0,dy+.19*dx)**7
    c=colorMix(c,cuke?0xaabd61:radish?0xf8f0d5:0xb8869e,(radish?.32:.285)*shine)
    return [q.x+dx*q.r*k1,q.y+q.r*dy*k1,q.z,(.752+.276*dy)*r(.953,1.048),c]
  },round)
  const p=axis[6],end=[p.x,p.y,p.z]
  if(radish){
    const root=axis[0]
    f.bar([root.x,root.y,root.z],[root.x-.008,root.y-.009,root.z-.023],.0033,M.wood,0xad956c,3,.0005)
    for(let j=0;j<3;j++){
      const a=TAU*j/3+.348
      const tip=[p.x+.024*cos(a),p.y+.02*sin(a)+.018,p.z+r(.031,.063)]
      f.bar(end,tip,.007,M.ficus,tint(0x81943c,r(.86,1.22)),3,.005,1)
    }
  }else{
    const tip=[p.x-.008,p.y+.01,p.z+.027]
    f.bar(end,tip,.007,M.wood,0x66713b,4,.004,1)
    if(!cuke)for(let j=0;j<4;j++){
      const a=TAU*j/4,neck=axis[5]
      const point=k=>[neck.x+1.13*neck.r*cos(k),neck.y+1.13*neck.r*sin(k),neck.z]
      const leaf=[neck.x+radius*.75*cos(a),neck.y+radius*.75*sin(a),neck.z-size*.09]
      f.face(end,point(a-.76),leaf,point(a+.76),M.ficus,0x6a7536)
    }
  }
}

function place(axis,angle,x,z,items,round){
  const u=cos(angle),v=sin(angle)
  let y=0
  const samples=[]
  for(const a of axis){
    const p={x:x+a.x*u+a.z*v,z:z+a.z*u-a.x*v,y:a.y,r:a.r}
    const rad=Math.hypot(p.x,p.z)+p.r
    if(round?rad>.325:Math.abs(p.x)+p.r>.317||Math.abs(p.z)+p.r>.304)return null
    const lip=round?max(0,rad-.259)*1.2:0
    y=max(y,p.r-p.y+lip)
    for(const b of items){
      const k=(b.r+p.r)**2-(b.x-p.x)**2-(b.z-p.z)**2
      if(k>0)y=max(y,b.y+sqrt(k)-p.y)
    }
    samples.push(p)
  }
  return {x,y,z,angle,samples,cost:y+.186*(x*x+z*z)}
}

export function heap(f,kind,count,seed,round=false){
  const r=rng(seed),items=[],points=[],settled=[]
  const heading=round?r(-1.51,1.173):r(-.352,.494)
  for(let j=0;j<count;j++){
    const variety=kind==='radish'?kind:j%4===2||j%4===1?(kind==='carrot'?'radish':kind==='eggplant'?'cucumber':'eggplant'):kind
    const form=forms[variety]
    const radius=form.radius*r(.861,1.124),size=form.length*r(.774,1.136)
    const curve=r(-.086,.09)*size
    const axis=form.shape.map((width,k)=>{
      const t=[0,.093,.26,.462,.71,.919,1][k]
      return {x:curve*sin(PI*t),y:radius*.197*(1-sin(PI*t)),z:(t-.5)*size,r:width*radius}
    })
    let best=null
    const yaw=heading+(r()<.374?PI:0)+[.19,-.366,.034,.341][j%4],spread=round&&j>=4?1.301:.466
    for(let i=0;i<61;i++){
      const angle=yaw+r(-spread,spread)
      const pose=place(axis,angle,r(-.267,.267),r(-.202,.202),items,round)
      if(pose&&(!best||pose.cost<best.cost))best=pose
    }
    if(!best)continue
    // Pull the selected pose towards the nearest pocket. Because the dish
    // flares out towards its rim, the bottom pieces spread less than the top.
    for(let step=.03;step>.003;step*=.5){
      const {x,z,angle}=best
      for(let i=0;i<7;i++){
        const a=i*TAU/7
        const pose=place(axis,angle,x+step*cos(a),z+step*sin(a),items,round)
        if(pose&&pose.cost<best.cost)best=pose
      }
    }
    const {x,y,z,angle,samples}=best
    for(const p of samples)items.push({...p,y:y+p.y})
    points.push([x,z,radius*1.6,size*.544])
    crop(f,{axis,x,z,angle,radius,size,seed:seed+j*31337},variety,settled,round)
  }
  if(!round)liner(f,.692,.653,points,0x9e916e)
}

export function scallions(f,seed){
  const r=rng(seed^30299)
  for(let i=0;i<10;i++){
    const a=i*2.4,dx=cos(a)*.023,dy=sin(a)*.023
    const z=r(-.079,.079),start=r(-.035,.041),tip=r(.301,.443)
    const tone=tint(i%2?0x49813f:0x457153,r(.83,1.217))
    grid(f,1,5,M.ficus,tone,(u,v,j,k)=>{
      const width=[.008,.009,.007,.009,.007,.002][k]
      const x=[-.211+start,-.134,-.079,.072,.26,tip][k]
      // The bunch rests on its tie. The blades fan out only past the knot.
      const y=.027+dy+.006*sin(v*3.1)-.019*v*v+.003*j
      const spread=max(0,(v-.4)/.6)
      return [x,max(.003,y),dx+(u*2-1)*width+z*spread*spread,.81+.157*v,
        colorMix(0xeee3ba,tone,smooth(.094,.612,v))]
    })
  }
  f.bar([-.091,.0305,0],[-.073,.0305,0],.0285,M.cloth,0x9e4b32,9)
}
