import { M, PI, TAU, cos, sin, abs, tint, rng } from './math.js'
import { cylinder } from './interiorProps.js'

// Small glazed dishes. Squared plates and round saucers share an inset foot,
// a glaze line and a lighter rolled rim. The inside of the dish catches light
// from the shop differently from its outside.
const cream=0xdfd4b7,blue=0x385270
const power=(v,n)=>Math.sign(v)*abs(v)**n
function dish(f,rx,rz,y,square=false,dark=false,depth=19){
  const clay=dark?0x765038:cream
  const outline=(r,h,k)=>{
    const t=TAU*k/depth
    return [power(cos(t),square?.45:1)*rx*r,y*h,power(sin(t),square?.45:1)*rz*r]
  }
  for(let k=0;k<depth;k++){
    const quad=(r1,h1,r2,h2,c,b=1)=>{
      const p=outline(r1,h1,k),q=outline(r1,h1,k+1)
      f.face(p,q,outline(r2,h2,k+1),outline(r2,h2,k),M.plain,c,b)
    }
    quad(.54,0,.69,.193,clay,.64)
    quad(.69,.193,.98,.859,clay,.93)
    quad(.98,.859,1,1,dark?0x4d2f1c:square?0xf5ead4:blue,.94)
    quad(1,1,.93,.975,dark?0x987757:cream,1.11)
    quad(.93,.975,.58,.272,clay,[1.11,1.11,.86,.86])
    const a=outline(.58,.272,k),b=outline(.58,.272,k+1),o=[0,.272*y,0]
    f.face(o,a,b,b,M.plain,clay,.72)
    const outer=outline(.54,0,k),inner=outline(.54,0,k+1)
    f.face([outer[0]*1.43,.0002,outer[2]*1.43],[inner[0]*1.43,.0002,inner[2]*1.43],inner,outer,
      M.wood,0x693a23,[1.09,1.09,.51,.55])
  }
}

function slice(f,r,id){
  const color=[0xb53c2e,0x94261b,0x9b2d22,0xba3832,0xc3463b][id%5]
  const width=r(.016,.021),len=r(.061,.079)
  const q=f.child(0,0,0,r(-.138,.077))
  const point=(i,v)=>{
    const t=i/6
    const z=(t-.5)*2*len
    const u=width*(1-.35*abs(2*t-1)**4)*(1+.119*sin(t*17-id))
    const y=.01*cos(t*6.1+.77*id)+.004*sin(19*t+id)+.01*(1-v*v)+.006*v
    return [u*v+.005*sin(i*1.21+id*.61),y,z]
  }
  for(let j=0;j<6;j++){
    const edge=i=>.78+.136*cos(id*11+i*1.6)-.165*abs(sin(id+2*i))
    const v=edge(j),v1=edge(j+1)
    const e=point(j,-1),e1=point(j+1,-1),p=point(j,v),p1=point(j+1,v1)
    const mid=point(j,0),mid1=point(j+1,0)
    const a=point(j,1),b=point(j+1,1)
    q.face(e,mid,mid1,e1,M.plain,tint(color,r(.91,1.1)),[.69,.96,1.2,.85])
    q.face(mid,p,p1,mid1,M.plain,tint(color,1.13),[1,.81,.89,1.14])
    q.face(p,a,b,p1,M.plain,0xe0ada3,[.99,.69,.81,1])
    if(r()<.66){
      const mark=(i,t)=>{const a=point(i,t);a[1]+=.0011;return a}
      q.face(mark(j,-.8),mark(j,-.67),mark(j+1,.21),mark(j+1,.19),M.plain,0xe5b1a2)
    }
    const lip=a=>[a[0],a[1]-.008,a[2]]
    q.face(a,lip(a),lip(b),b,M.plain,tint(color,.61))
    q.face(e,e1,lip(e1),lip(e),M.plain,tint(color,.71))
  }
}

function meat(f,r){
  for(let i=0;i<6;i++)slice(f.child((i-2.5)*.024,.037+r(-.004,.009),r(-.012,.012)),r,i)
}

// Folding the textured black leaves gives a different silhouette from the flat
// red slices. Tight rows of small papillae follow the folds of the tripe.
function tripe(f,r){
  for(let k=0;k<5;k++){
    const q=f.child((k-2)*.03,.043+r(-.004,.006),r(-.009,.009),r(-.159,.138))
    const curve=(i,t,h=0)=>{
      const z=(i/7-.5)*.144
      const w=.026+.006*sin(i*3+k)
      const y=h+.015*cos(2.3*t)+.006*sin(1.52*i+3*t+.57*k)+.0013*cos(i*6+k)
      return [t*w+.005*sin(1.18*i+k),y,z+.006*cos(6*t+k)]
    }
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
      const u=.5*j-1,v=u+.5
      const c=j===3?0xb7947c:j===0?0x936f57:0x70523c
      const tone=.95+.139*cos(k)
      q.face(curve(i,u),curve(i,v),curve(i+1,v),curve(i+1,u),M.render,tint(c,tone))
      if(j===0||j===3){
        const t=j===0?u:v,v1=t*.891
        q.face(curve(i,t,.001),curve(i,v1,.002),curve(i+1,v1,.002),curve(i+1,t,.001),M.plain,0xd1aa8a)
        continue
      }
      for(let b=0;b<2;b++){
        const t=i+r(.16,.86),p=u+r(.063,.41)
        q.face(curve(t-.098,p,.0007),curve(t,p+.112,.0021),curve(t+.097,p,.003),curve(t,p-.092,.0018),M.plain,
          r()>.51?0x30261f:0xbfa285)
      }
    }
  }
}

// Wedges of pale root flesh surround real openings. The wet outside skin is
// darker and the cut edges catch the light even when several slices overlap.
function lotus(f,r){
  const sections=7
  for(let k=0;k<5;k++){
    const q=f.child((k-2)*.02,.021+.0069*k,r(-.021,.017),r(-.21,.23))
    const tilt=-.183,radius=r(.042,.049),color=k%2?0xebd5ab:0xf1dcb2
    const point=(a,d,h)=>[d*cos(a),h+tilt*d*cos(a)+.084*d*sin(a),d*sin(a)]
    const depth=p=>[p[0],p[1]-.0057,p[2]]
    for(let i=0;i<sections;i++){
      const t=TAU*i/sections,delta=PI/sections
      const perimeter=[point(t,0,0),point(t-delta,.026,0),point(t-delta,radius,0),
        point(t,radius*1.053,.0013),point(t+delta,radius,0),point(t+delta,.026,0)]
      const inner=[point(t,radius*.306,0),point(t-.324,radius*.476,0),point(t-.18,radius*.763,0),
        point(t,radius*.817,0),point(t+.17,radius*.756,0),point(t+.308,radius*.459,0)]
      for(let j=0;j<6;j++){
        const b=(j+1)%6,p=perimeter[j],p1=perimeter[b],l=inner[j],l1=inner[b]
        q.face(p,p1,l1,l,M.plain,color,[.98,1,.93,.96])
        q.face(l,l1,depth(l1),depth(l),M.plain,0xc2a372,[1.04,.94,.49,.66])
        if(j===2||j===3)q.face(p,p1,depth(p1),depth(p),M.plain,0xb9915e,[1.13,.96,.66,.72])
      }
    }
  }
}

function duck(f,r){
  for(let j=0;j<4;j++){
    const q=f.child(r(-.016,.012),.028+j*.007,r(-.014,.014),r(0,TAU))
    const path=(i,k)=>{
      const t=i/19,a=t*TAU*1.07
      const radius=.049+.017*sin(3*a+j)+.008*cos(5*a-j)-.013*t
      const h=.008*cos(5*a)+.011*sin(2*a+j)
      const roll=sin(3*a+.83*j)
      const w=radius+.011*k*cos(roll)
      return [w*cos(a),h+.008*roll*k+.007*(1-k*k),w*sin(a)]
    }
    for(let i=0;i<19;i++){
      const a=path(i,0),b=path(i+1,0)
      q.face(path(i,-1),a,b,path(i+1,-1),M.plain,0xe5af88,[.69,.94,.93,.72])
      q.face(a,path(i,1),path(i+1,1),b,M.plain,0xeab697,[1.09,.8,.73,1])
      const edge=(u,k)=>{const p=path(u,k);p[1]+=.0008;return p}
      q.face(edge(i,-.15),edge(i,.13),edge(i+1,.067),edge(i+1,-.139),M.plain,0xf7cfb1)
    }
  }
}

function tofu(f,r){
  // Ruffled sheets of bean curd, pleated and stacked on the side plate.
  for(let j=0;j<5;j++){
    const q=f.child((j-2)*.029,.033+r(-.005,.009),r(-.011,.011),.016*r(-6,6))
    const point=(i,k)=>{
      const angle=i*.85
      return [.016*sin(angle),.011*cos(angle)+.003*sin(k*2.19+i*.479),.021*(k-3)+.003*sin(angle)]
    }
    for(let i=0;i<9;i++)for(let k=0;k<6;k++){
      q.face(point(i,k),point(i,k+1),point(i+1,k+1),point(i+1,k),M.plain,i%2?0xe1ab5e:0xecc17c,
        [.96,.86,1.04,.79])
    }
  }
}

function greens(f,r){
  const colors=[0x456329,0x739135,0x829543,0x6f8c2f,0x729748]
  for(let j=0;j<12;j++){
    const q=f.child(r(-.045,.045),r(.019,.048),r(-.027,.031),r(-.959,.852))
    const size=r(.019,.04),height=r(.024,.087),reach=r(.071,.12)
    const curve=(i,side)=>{
      const t=i/4
      const w=size*side*(.127+.875*sin(PI*t))*(1+.235*sin(29*t+side*3.81+j*3.741))
      const y=t*height+.027*sin(2.4*t)+.009*abs(side)*sin(8*t+.7*j)-.035*t**5
      return [w+.009*sin(t*4+j),y,.026+t*reach*.568-.034*cos(t*2+j)]
    }
    const c=colors[j%5]
    const base=[0,-.008,-.069]
    q.bar(base,curve(0,0),.005,M.plain,0xb0bb66,4,.004)
    for(let i=0;i<4;i++){
      const a=curve(i,0),b=curve(i+1,0)
      q.face(curve(i,-1),a,b,curve(i+1,-1),M.plain,c,[.8,.87,.97,1.22])
      q.face(a,curve(i,1),curve(i+1,1),b,M.plain,tint(c,.81),[.87,.97,1.22,.82])
      const v=p=>[p[0]+.0021,p[1]+.0008,p[2]]
      q.face(a,v(a),v(b),b,M.plain,0xa9b961)
    }
  }
}

function mushrooms(f,r){
  for(let i=0;i<17;i++){
    const x=r(-.058,.058),z=r(-.063,-.041),y=r(.017,.043)
    const pt=[x+r(-.017,.015),y+r(.006,.037),r(.042,.084)]
    f.bar([x,y,z],pt,.0036,M.plain,0xe4cf97,4,.0044)
    cylinder(f,pt[0],pt[1],pt[2],.008,.009,0xd4b672,M.plain,5,.005)
  }
}

const recipes={tripe,meat,greens,lotus,mushrooms,duck,tofu}
export function platter(f,kind,seed){
  const square=kind==='tripe'||kind==='meat'
  dish(f,.104,.096,.036,square,false,square?24:22)
  recipes[kind](f,rng(seed))
}

export function garlic(f,seed){
  const r=rng(seed)
  dish(f,.069,.069,.048,false,true)
  // A small saucer of fragrant oil, garlic and chopped spring onion.
  const R=.054,y=.031
  cylinder(f,0,.028,0,R,.003,0xb76c19,M.glass,12)
  for(let i=0;i<38;i++){
    const a=r(0,TAU),d=r(0,.038),x=d*cos(a),z=d*sin(a),size=r(.0021,.0061),g=i*2.371
    const c=i<19?0xe9d08e:i<33?0x69963e:0x9a340b
    const t=f.child(x,y+r(.001,.004),z,g)
    t.box(0,0,0,size*1.9,.004,size*1.61,M.plain,c,1,5)
    if(i>=19&&i<33)t.floor(0,.0021,0,.66*size,size,M.plain,0x3c511d)
  }
}

export function chopsticks(f){
  for(let j of [-1,1]){
    f.bar([.006*j,.005,-.111],[.015*j,.007,.127],.0027,M.wood,0xb28242,5,.0042,true)
    f.bar([.0147*j,.00686,.118],[.015*j,.0072,.128],.00432,M.plain,0x933826,5)
  }
}
