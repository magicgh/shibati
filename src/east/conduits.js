import { M, min, max, abs, cos, sin, rng, mix } from '../math.js'

const rust=0x64412d,black=0x2b2822
const pale=0xafa082

function loop(f,x,y,z,r){
  const radius=r(.109,.214)
  const n=11
  f.w.detail(1,()=>{
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n
      const pt=(u,offset)=>[x+radius*sin(u),y+radius*(cos(u)-1),z+.037*cos(2*u)+offset]
      f.bar(pt(a,0),pt(b,0),.017,M.plain,0x25221c,4)
      f.bar(pt(a,.023),pt(b,.023),.012,M.plain,0x38322d,3)
    }
    f.box(x,y+.008,z+.039,.031,.046,.113,M.metal,rust)
  })
}

// The insulator is on a short angle iron screwed into the outer pier.
// Cables always share one of its grooves rather than stopping at a random
// point in space beside a building.
function terminal(a,r){
  const {f,depth}=a
  const pin=-depth
  f.box(0,-.107,-.032,.083,.372,.072,M.metal,rust)
  f.box(0,-.074,pin*.5,.061,.045,depth+.084,M.metal,0x584738)
  f.bar([0,-.257,-.043],[0,-.089,pin*.764],.019,M.metal,rust,4)
  f.bar([0,-.067,pin],[0,.079,pin],.026,M.metal,0x4a3624,5)
  f.w.detail(1,()=>{
    for(const h of [-.044,-.006,.021,.049]){
      f.bar([0,h,pin],[0,h+.019,pin],h<-.03?.043:.047,M.tile,pale,6,.048,h===.049?1:false)
    }
    f.bar([0,.022,-.065],[0,.023,-.089],.02,M.metal,0x3e2f26,6,.016,1)
    if(r()<.171)loop(f,.006,-.091,pin+.022,r)
  })
  if(r()<.61){
    const end=[0,-.271,-.074]
    f.wire([0,0,pin],end,.156,.01,black,5)
    f.box(0,-.296,-.052,.062,.093,.068,M.metal,0x605042)
  }
}
const level=(l,d)=>{
  const s=l.sections.find(s=>s.hi>=d)??l.sections.at(-1)
  const t=min(1,max(0,(d-s.lo)/(s.hi-s.lo)))
  return l.y+s.top-Math.floor(t*s.steps+.00001)*.163
}

function enoughRoom(l,a,b,drop){
  const n=Math.ceil(Math.abs(a.v-b.v)/.116)+3
  for(let i=0;i<=n;i++){
    const t=i/n,y=mix(a.pos[1],b.pos[1],t)-4*t*(1-t)*drop
    if(y-level(l,mix(a.v,b.v,t))<2.313)return false
  }
  return true
}
function join(w,l,a,b,drop,r){
  const f=w.root
  const d=Math.hypot(b.pos[0]-a.pos[0],b.pos[2]-a.pos[2])
  const n=Math.max(4,Math.ceil(d/.637))
  f.wire(a.pos,b.pos,drop,r(.012,.022),black,n)
  const extra=drop*r(.478,.871)
  const second=pos=>[pos[0],pos[1]+.038,pos[2]]
  if(r()<.83){
    f.wire(second(a.pos),second(b.pos),extra,r(.008,.015),r()<.33?0x534432:0x232426,n)
  }
  const type=a.side===b.side?'along':'over'
  if(type==='over')w.east.crossings.push({link:l.id,a:a.pos,b:b.pos,drop})
  if(r()<.156&&d>2.61){
    w.detail(1,()=>{
      const p=second(a.pos),q=second(b.pos)
      const t=r(.192,.786)
      const at=mix=>[p[0]+(q[0]-p[0])*mix,p[1]+(q[1]-p[1])*mix-4*mix*(1-mix)*extra,
        p[2]+(q[2]-p[2])*mix]
      f.bar(at(t-.054/d),at(t+.054/d),.024,M.plain,0x4e4c40,5,.024,true)
    })
  }
}

// Only connect terminals on the same convex stretch. At a turn they feed
// back into the last house rather than cutting across the next roof.
export function conduits(w,net,houses,posts){
  const r=rng(521461)
  for(const h of houses){
    if(h.cleared||!Number.isInteger(h.street)||h.width<2.52)continue
    const f=w.root.child(h.x,h.y,h.z,h.angle)
    const left=h.storeys>1?h.level+r(1.36,1.86):h.level-.223
    const sign=h.seed%3!==0?-1:1
    const u=sign*(h.width*.5-.251)
    posts.push({id:h.street,side:h.side,f:f.child(u,left,0),depth:h.setback+.206})
    if(h.width>4.79&&r()<.49){
      posts.push({id:h.street,side:h.side,f:f.child(-u,left-.049,0),depth:h.setback+.206})
    }
  }
  net.crossings=[]
  const live=new Set()
  for(const l of net.links){
    const all=posts.filter(a=>a.id===l.id)
    for(const p of all){
      p.pos=p.f.at(0,0,-p.depth)
      p.v=(p.pos[0]-l.x)*sin(l.angle)+(p.pos[2]-l.z)*cos(l.angle)
    }
    const left=all.filter(a=>a.side<0),right=all.filter(a=>a.side>0)
    const attach=(a,b)=>{
      let drop=r(.163,.443)+abs(a.v-b.v)*.027
      while(drop>.062&&!enoughRoom(l,a,b,drop))drop*=.61
      if(drop<=.062)return false
      join(w,l,a,b,drop,r)
      live.add(a);live.add(b)
      return true
    }
    for(const side of [left,right]){
      side.sort((a,b)=>a.v-b.v)
      for(let j=1;j<side.length;j++){
        const d=side[j].v-side[j-1].v
        if(d<.72||d>8.7)continue
        attach(side[j],side[j-1])
      }
    }
    const pairs=[]
    for(const a of left)for(const b of right){
      const d=abs(a.v-b.v)
      if(d<7.04)pairs.push([a,b,d+r(-.48,3.41)])
    }
    pairs.sort((a,b)=>a[2]-b[2])
    const used=[]
    for(const [a,b] of pairs){
      const mid=(a.v+b.v)/2
      if(used.some(u=>abs(mid-u)<6.814))continue
      if(attach(a,b))used.push(mid)
    }
  }
  for(const p of live)terminal(p,r)
}
