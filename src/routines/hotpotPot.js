import {M,PI,TAU,cos,sin,rng,tint} from '../math.js'
import {spot} from './hotpotWare.js'
import {paint} from './hotpotInk.js'

// Follow the iron grid's 0.071 rad rotation. Softening vegetables and the
// last folds of curd stay in the slower corner cells. The centre stays clear.
function leaf(f,r){
  const bend=r(-.015,.011),wide=r(.009,.019)
  const p=(k,s)=>{
    const t=k/6,a=PI*t
    const w=s*wide*(.063+sin(a))
    return [bend*sin(a)+w*cos(4*t),.015*sin(a)-.0029+.004*sin(a*4+4*s),
      .069*(t-.5)+.007*sin(4*s+2*t)]
  }
  for(let i=0;i<6;i++){
    const c=i%2?0x847420:0x7b5911
    f.face(p(i,-1),p(i,0),p(i+1,0),p(i+1,-1),M.plain,c,[.69,.98,1,.82])
    f.face(p(i,0),p(i,1),p(i+1,1),p(i+1,0),M.plain,tint(c,.84))
    f.bar(p(i,0),p(i+1,0),.00142,M.glass,0xc79a37,3)
  }
}
function roll(f,r){
  const lean=r(-.015,.017)
  const p=(i,t,lift=0)=>{
    const k=i/7
    const a=1.1*sin(k*6)
    return [.012*t*cos(a)+lean*cos(5*k),.011*t*sin(a)+.015*sin(k*PI)*(.9+.14*cos(13*k))-.003+lift,
      .073*(k-.5)+.004*sin(t*3+7*k)]
  }
  for(let i=0;i<7;i++){
    f.face(p(i,-1),p(i,0),p(i+1,0),p(i+1,-1),M.plain,0xae5423,[.63,.92,1,.87])
    f.face(p(i,0),p(i,1),p(i+1,1),p(i+1,0),M.plain,0xd98833)
    f.face(p(i,0,.00034),p(i,.14,.00034),p(i+1,.11,.00034),p(i+1,0,.00034),M.glass,0xffc065)
  }
}

export function cooking(f,p){
  const {batch,step}=p
  if(step==='start')return
  const tired=step==='paid'
  const r=rng(batch+6473)
  const q=f.child(0,tired?.029:.056,0,.071)
  const tray=(x,z)=>q.child(x+r(-.011,.01),0,z+r(-.008,.009),r(-1.28,1.21))
  roll(tray(-.167,-.133),r)
  if(step==='rush')return
  leaf(tray(.007,.164),r)
  leaf(tray(.146,.141),r)
  if(step==='eating')roll(tray(-.174,.034),r)
}

// A simmering shader would continue to boil after the flame was turned
// off. This lower, still surface reveals a ring of blackened iron instead.
export function cooling(f,p,signs){
  const q=f.child(0,.029,0,.071),r=rng(p.batch+499)
  const radius=.266,oil=paint(signs,'settled',0x792007)
  const z=i=>radius*sin(PI*(i/32-.5))
  for(let i=0;i<32;i++){
    const a=z(i),b=z(i+1)
    const x=Math.sqrt(radius**2-Math.min(a*a,b*b))
    oil(q,[-x,0,a],[x,0,a],[x,0,b],[-x,0,b],.96,
      .5-.5*x/radius,.5+.5*a/radius,x/radius,(b-a)*.5/radius)
  }
  for(const a of [0,PI/2])for(const s of [-1,1]){
    const g=q.child(0,0,0,a)
    g.box(.083*s,.027,0,.005,.065,.524,M.plain,0x55301d)
    g.box(.083*s,.059,0,.006,.002,.522,M.glass,0x92705a)
    for(const t of [-1,1])g.box(.083*s+.0029*t,.008,0,.0009,.0165,.496,M.plain,0x6b1b07)
  }
  f.w.detail(2,()=>{
    // Whole peppers break the still oil film.
    for(let k=0;k<37;k++){
      const a=r(0,TAU),d=r(.045,.229)
      const x=d*cos(a),z=d*sin(a)
      const c=k%5===0?0x431909:k%7===0?0xe99223:0x9b380b
      spot(q,x,.002,z,r(.002,.006),r(.001,.004),c,false)
    }
    for(let k=0;k<14;k++){
      const a=r(0,TAU),d=r(.013,.204)
      const g=q.child(d*cos(a),0,d*sin(a),r(-PI,PI))
      const l=r(.016,.039),size=r(.004,.008)
      const point=(i,t)=>[l*(i/4-.5),.002+size*(1-t*t)+.0013*sin(i*3),
        .0036*sin(i)+size*t]
      for(let i=0;i<4;i++)for(const s of [-1,1]){
        const c=s<0?0x822013:0xad2311
        g.face(point(i,s),point(i,0),point(i+1,0),point(i+1,s),M.plain,c,[.44,1.16,1.05,.45])
      }
    }
    cooking(f,p)
  })
}
