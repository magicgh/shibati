import { M, PI, TAU, clamp, cos, sin, max, min, rng, smooth, tint } from './math.js'

// The divider is 12 mm thick. At serving height the tapered steel wall
// reaches 290 mm. The two menisci sit on different water lines.
const west=0xb4ac85,east=0x8d623b
const waterRadius=.2885
function basin(f,side,y,light){
  const c=side<0?west:east
  const count=32,arc=k=>PI*((k/count)-.5)*.986
  const pt=(k,u)=>{
    const t=arc(k),z=waterRadius*sin(t),x=waterRadius*cos(t)
    return [side*(.00575+(x-.00575)*u),y,z]
  }
  for(let j=0;j<count;j++){
    const a=pt(j,0),b=pt(j,1),c0=pt(j+1,1),d=pt(j+1,0)
    const shade=(k,u)=>light*(.849+.099*sin(k*.75+side*.56+2.87*u)+.041*cos(k*.38))
    const wet=q=>[q[0]*1.0096,y+.00245,q[2]*1.0096]
    const corner=q=>[q[0]+side*.004,y+.00056,q[2]]
    const against=q=>[q[0],y+.0024,q[2]]
    const uv=[a,b,c0,d].flatMap(v=>[v[0]*1.56,v[2]*1.56])
    f.face(a,b,c0,d,M.glass,c,[shade(j,0),shade(j,1),shade(j+1,1),shade(j+1,0)],uv)
    f.face(b,wet(b),wet(c0),c0,M.glass,c,[.93,.536,.55,.89])
    f.face(corner(a),against(a),against(d),corner(d),M.glass,c,[.975,.73,.68,.959])
  }
}

// Starch clings in crescents at the steel rim. The stock side carries
// thinner islands of fat, some touching the baffle and some breaking away.
function surface(f,side,y,random){
  const cloudy=side<0
  const lines=cloudy?7:5
  for(let i=0;i<lines;i++){
    const angle=(i+.5)/lines*2.87-1.435+random(-.043,.047)
    const length=random(.037,.182)
    const width=random(.003,cloudy?.016:.01)
    const p=(k,u)=>{
      const theta=angle+(k/8-.5)*2*length
      const r=.288-width*(u*(.48+.55*sin(k*PI/8))+random(-.11,.08))
      return [side*r*cos(theta),y+.00024,r*sin(theta)]
    }
    let a=p(0,0),b=p(0,1)
    for(let j=1;j<=8;j++){
      const d=p(j,0),e=p(j,1)
      const col=cloudy?0xe4d9ac:0xb49149
      f.face(a,b,e,d,M.glass,col,[.79,1.034,.97,.842])
      a=d;b=e
    }
  }
  // Froth thrown up by the boil gathers in clots around the hanging basket.
  if(cloudy)for(let i=0;i<13;i++){
    const [x,z]=open(random)??[-.2,.15]
    for(let j=0;j<4;j++){
      const r=random(.0035,.0095),a=random(0,TAU),u=x+random(-.012,.012),v=z+random(-.012,.012)
      const p=k=>[u+r*cos(a+k*TAU/6),y+.00052,v+r*.82*sin(a+k*TAU/6)]
      f.face(p(0),p(1),p(2),p(3),M.glass,j%2?0xf0ead4:0xe6dfc4,[1.12,1.04,.97,1.06])
      f.face(p(3),p(4),p(5),p(0),M.glass,j%2?0xf0ead4:0xe6dfc4,[1.06,.95,1.02,1.12])
    }
  }
  const count=cloudy?63:38
  for(let i=0;i<count;i++){
    const t=random(-1.409,1.409),d=i%3&&cloudy?random(.257,.283):random(.091,.268)
    const x=side*d*cos(t),z=d*sin(t),r=random(.00075,cloudy?.004:.0085)
    const s=r*random(.496,.985),h=y+.00044,angle=random(0,TAU)
    const point=(u,v,t=0)=>[x+r*u*cos(angle)-s*v*sin(angle),h+t,z+r*u*sin(angle)+s*v*cos(angle)]
    const col=cloudy?i%3?0xe1daba:0xd2c595:i%3?0xce8d39:0x693a1e
    const left=point(-1,0),right=point(1,0)
    f.face(left,point(-.6,-.81),point(.52,-.896),right,M.glass,col,[.91,1.16,.93,.86])
    f.face(left,right,point(.6,.84),point(-.45,.923),M.glass,col,[.87,.918,.59,.774])
  }
}

// A point of open water on the blanching side, clear of the hanging basket.
function open(random){
  for(let i=0;i<5;i++){
    const d=.05+.21*Math.sqrt(random()),a=(random()-.5)*2.7
    const x=-max(.036,d*cos(a)),z=d*sin(a)
    if(Math.hypot(x+.145,z-.008)>.1)return [x,z]
  }
}

// Thin curves of alkaline noodle breaking the surface inside the wire
// skimmer. The water line cuts the basket at a different radius per batch.
function blanch(f,y,plan){
  const r=rng(770199+plan.seed),n=plan.rush?17:9
  const reach=.133*((y-.884)/.093)**(1/1.68)*.91
  for(let j=0;j<n;j++){
    const a=r(0,TAU),length=reach*r(.51,.956),roll=r(-.032,.028)
    const ca=cos(a),sa=sin(a),phase=r(0,TAU),wave=r(.002,.01)
    const at=(u,v)=>{
      const dx=length*u,dz=(roll+wave*sin(u*4+phase))*(1-.62*u*u)+v*.00137
      const lift=.006*max(0,1-u*u)+.004*sin(u*3.4+phase)
      return [-.145+dx*ca-dz*sa,y-.0033+lift+(1-v*v)*.00135,.008+dz*ca+dx*sa]
    }
    const col=[0xead7a0,0xe1c784,0xe3c988,0xd7b968][j%4]
    for(let i=0;i<9;i++){
      const u=i/4.5-1,v=(i+1)/4.5-1
      for(const s of [-1,1]){
        f.face(at(u,s),at(v,s),at(v,0),at(u,0),M.plain,col,s===1?[.68,.71,1.12,1.088]:[.956,.847,1.072,1.11])
      }
    }
  }
}

// These values live on one existing steam source only. No scene reference
// or callback is stored. A closed pot has no sources and no moving geometry.
export function chargeBoiler(f,plan,steam,first){
  const record={pos:f.at(0,0,0),yaw:f.a,vents:[],glints:[]}
  const r=rng(14259+plan.day*112)
  for(const side of [-1,1]){
    const water=side<0
    const y=water?plan.water:.861+.046*plan.stock
    basin(f,side,y,water?1.08:.973)
    f.w.detail(2,()=>{
      surface(f,side,y,r)
      if(water&&!plan.prep&&!plan.finish&&(plan.rush||plan.evening||plan.seed%3===0))blanch(f,y,plan)
    })
    const source=steam[first+(water?0:1)]
    source.pos[1]=f.y+y+.008
    const k=plan.cook*(water?1:.55)
    // The noodle water is held at a rolling boil over the ring burner. Its
    // largest bubbles break nearest the middle, smaller ones near the wall,
    // and none are spent under the hanging basket. The stock only simmers.
    const count=Math.round(water?6+26*k:3+8*k)
    for(let i=0;i<count;i++){
      let d,a,x,z
      do{
        d=water?.045+.225*r()**.9:r(.052,.247);a=water?r(-1.3,1.3):r(-1.085,1.085)
        x=side*max(.04,d*cos(a));z=d*sin(a)
      }while(water&&Math.hypot(x+.145,z-.008)<.098)
      const centre=1-d/.3
      record.vents.push({x,y,z,
        speed:r(.85,1.75)*(.74+.66*k),phase:r(0,1),
        radius:min(.0162,r(.004,water?.0135:.0115)*(.75+.45*k)*(water?.75+.7*centre:1)),
        stretch:r(.63,1),lean:r(-.33,.33)})
    }
    // The broken surface of a rolling boil throws back the tube light in
    // short glints that never stay in one place.
    if(water)for(let i=0;i<Math.round(8+48*k*k);i++)
      record.glints.push({y,period:r(.16,.34),phase:r(0,9),size:r(.0035,.0085)})
  }
  steam[first].boiler=record
}

const rim=Array.from({length:8},(_,j)=>{
  const a=TAU*j/8
  return [cos(a),sin(a)]
})

// A steam pocket swells at a nucleation point, ruptures and fades into
// a low pressure ring. Simulated half-hour heating changes the sites and
// intensity, but real seconds drive their motion even at 10x clock speed.
export function boilingWater(moving,stock,t,eye){
  for(const source of stock.steam){
    const b=source.boiler
    if(!b)continue
    const [x,y,z]=b.pos
    const d=(x-eye.x)**2+(y+.93-eye.y)**2+(z-eye.z)**2
    if(d>5.1**2)continue
    const g=moving.root.child(x,y,z,b.yaw)
    const detail=1-smooth(2.7**2,5.1**2,d)
    for(const [i,s] of b.glints.entries()){
      const cycle=t/s.period+s.phase,n=Math.floor(cycle),life=sin(PI*(cycle-n))
      const size=s.size*life*detail
      if(size<.0012)continue
      let k=0
      const hash=()=>{const h=sin(i*127.1+n*311.7+(k++)*74.7)*43758.5453;return h-Math.floor(h)}
      const spot=open(hash)
      if(!spot)continue
      const [x,z]=spot,a=hash()*PI,c=cos(a),e=sin(a),w=size*.3
      g.face([x-size*c,s.y+.0007,z-size*e],[x-w*e,s.y+.0007,z+w*c],[x+size*c,s.y+.0007,z+size*e],
        [x+w*e,s.y+.0007,z-w*c],M.glass,0xfff4d8,1.45+.3*hash())
    }
    for(const v of b.vents){
      const a=(t*v.speed+v.phase)%1
      if(a<.054||a>.948)continue
      const emerge=clamp((a-.054)*2.45)
      const burst=smooth(.427,.549,a),settle=1-smooth(.578,.948,a)
      const scale=emerge*detail*settle
      if(scale<.044)continue
      const h=v.radius*scale*(.716-.559*burst)
      const ox=v.x+.0063*sin(t*1.47+v.phase*36),oz=v.z+.006*cos(t*1.29+v.phase*54)
      const radius=min(Math.abs(ox)-.007,.287-Math.hypot(ox,oz))
      const width=min(radius*.752,v.radius*emerge*(1.063+2.89*max(a-.51,0)))
      const hot=v.x<0
      const color=tint(hot?0xdcd3b0:0xbf8b49,1-.249*burst)
      const cap=[ox+v.lean*width*.47,v.y+h,oz+width*.093]
      const pt=(j,r,rise)=>{
        const [p,q]=rim[j%8]
        return [ox+width*r*(p+v.lean*q),v.y+rise,oz+width*r*q*v.stretch]
      }
      // The lip tears on one side first. Its remaining arcs thin and
      // spread at unequal speeds, disturbed by the surrounding currents.
      const edge=j=>{
        const k=(j+Math.floor(v.phase*8))%8
        const u=rim[k][0],w=rim[(k*3+2)%8][1]
        const lift=1+burst*(u*.54+w*.24)
        const size=1+burst*(u*.085+w*.059)
        const crest=burst*(.728+.17*(1-settle)+.077*w)
        const inner=burst?pt(j,size*crest,h*lift):cap
        return [pt(j,size,0),inner,lift]
      }
      let [last,inside]=edge(0)
      for(let j=1;j<=8;j++){
        const [next,peak,lift]=edge(j)
        const shine=1+.81*max(0,rim[(j+3)%8][0])**4*scale
        if(lift>burst*(.674+.819*(1-settle)))
          g.face(last,next,peak,inside,M.glass,color,hot?[.6,.67,shine*1.12,shine*1.05]:[.71,.78,shine,shine*.934])
        last=next;inside=peak
      }
      if(detail>.88&&scale>.4&&burst===0){
        // A narrow off-centre reflection of the overhead tube, drawn on
        // the curved cap instead of adding emissive, camera-facing sprites.
        const top=pt(2,.49,h*.53),edge=pt(3,.64,h*.39)
        g.face(top,edge,pt(3,.36,h*.69),pt(2,.28,h*.76),M.glass,hot?0xf7efcf:0xf2c57d,1.52)
      }
    }
  }
}
