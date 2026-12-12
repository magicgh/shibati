import { M, TAU, sin, cos, tint, max, min, rng, clamp, smooth, hypot, stride, ink, rust } from './math.js'
import { wornEdge } from './interiorWear.js'
import { roastFrame } from './marketRoast.js'
import { yokeFrame, carryingStand } from './marketYoke.js'

// Smooth baked shading at the contact points of the stove, fruit bucket,
// display trays and telephone. The upper surface follows the timber grain
// continuously across each plank, even though it is split into small cells.
function tabletop(f,stand,index,z,cut,len,depth,m,c,r){
  const {trade,width:w,height:h}=stand
  const shade=(x,z)=>{
    const box=(u,v,a,b)=>hypot(max(0,Math.abs(x-u)-a),max(0,Math.abs(z-v)-b))
    const circle=(u,v,radius)=>hypot(x-u,z-v)-radius
    const shadow=d=>.43+.57*smooth(-.019,.092,d)
    let ao=1
    if(trade==='bread')ao=min(shadow(circle(.376,.044,.233)),shadow(box(-.279,-.034,.269,.247)))
    if(stand.landing===7)ao=shadow(box(0,0,.455*w,.337))
    if(stand.landing===16)ao=min(shadow(circle(-.621,.123,.157)),shadow(circle(-.183,.153,.126)),
      shadow(circle(.224,.153,.155)),shadow(circle(.646,.151,.149)))
    if(trade==='fruit')ao=min(shadow(circle(-.29*w,.075,.155)),shadow(box(.17*w,-.014,.295*w,.299)))
    if(stand.landing===12)ao=min(shadow(circle(-.45,.05,.177)),shadow(circle(-.017,.069,.168)),
      shadow(circle(.505,.127,.057)),shadow(box(-.216,-.253,.255,.068)))
    if(trade==='phone')ao=min(shadow(box(.201,.08,.162,.109)),.19+.81*shadow(box(-.266,.011,.143,.143)))
    if(stand.canopy)ao=min(ao,shadow(circle(-w*.24,.273,.033)))
    return ao
  }
  const nx=Math.ceil(len/.083),nz=Math.ceil(depth/.083),dx=len/nx,dz=depth/nz
  const offset=r()
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const a=i*dx-len*.5-cut*.5,b=a+dx,u=z+j*dz-depth*.5,v=u+dz
    f.face([a,h,u],[a,h,v],[b,h,v],[b,h,u],m,c,
      [shade(a,u),shade(a,v),shade(b,v),shade(b,u)],
      [index*.147+j*.16/nz,offset+i*dx*.72,.16/nz,dx*.72])
  }
}

// These stalls rest on the existing rectangular footprints. Drawers and
// hardware stay below the worktop and clear of each day's changing display.
function counter(f,stand,r) {
  const { width:w,depth:d,height:h,paint,trade }=stand
  const hot=trade==='bread'||trade==='snacks',phone=trade==='phone'
  const t=trade==='greens'?.032:.049, n=hot?1:5
  const m=hot?M.metal:M.wood
  const topColor=hot?0xa8a69a:trade==='fruit'?0x946842:0x926d4c
  for(let i=0;i<n;i++){
    // One short plank around the potted plant at the end of the telephone table.
    const notch=phone&&i>=3
    const cut=notch?(i===4?.227:.197):0
    const span=w-cut,y=h-t*.5,z=((i+.5)/n-.5)*d
    const c=tint(topColor,r(.9,1.08))
    f.box(-cut*.5,y,z,span,t,d/n-.001,m,c,.88,2)
    tabletop(f,stand,i,z,cut,span,d/n-.001,m,c,r)
  }
  const beam=trade==='greens'?.071:.128
  const front=-d/2+.042
  f.box(0,h-t-beam/2,front,w-.043,beam,.036,M.wood,paint,.86)
  const edge=phone?.242:0
  f.box(-edge*.5,h-t-beam/2,-front,w-.043-edge,beam,.036,M.wood,paint,.82)
  for(const s of [-1,1]){
    const dw=phone&&s===1?d-.303:d
    f.box(s*(w*.5-.04),h-t-beam*.5,(dw-d)*.5,.043,beam,dw-.12,M.wood,tint(paint,.84))
  }
  if(hot){
    // Folded metal lip, riveted over a plank. The bright edge picks up the sky.
    for(const a of [-1,1]){
      f.box(0,h-.016,a*(d*.5+.001),w+.004,.033,.005,M.glass,0xada99b)
      f.box(a*(w*.5+.001),h-.017,0,.006,.033,d,M.metal,0xaaa999)
    }
  }
  f.w.detail(2,()=>{
    const sy=h-t-beam*.5
    const p=(x,y,bias=0)=>[x,y,front-.019-bias]
    // The timber apron has scraped-through paint and a split at one end.
    for(let i=0;i<26;i++){
      const x=r(-w*.45,w*.45),v=r(-.45,.45),l=r(.009,.092)
      const y=sy+beam*v,a=r(.002,.011)
      const b=min(w*.47,x+l)
      f.face(p(x,y),p(x+.005,y+a),p(b,y+r(-.004,.004)),p(b-.008,y-.001),
        M.wood,tint(i%4===0?0x372619:0xb28352,r(.65,1.15)),.92)
    }
    if(!hot)wornEdge(f,0,h,-d*.5-.001,w,0xaf8e67)
    for(const s of [-1,1]){
      const bx=s*(w*.5-.081)
      f.box(bx,sy,front-.021,.062,beam+.009,.009,M.metal,0x5a493b)
      for(const k of [-1,1]){
        const y=sy+beam*k*.292
        f.bar(p(bx,y,.006),p(bx,y,.011),.008,M.metal,0x928373,6,.0065,1)
      }
      if(hot)for(let j=0;j<6;j++){
        const x=(j+.5)*w/12*s
        f.bar([x,h-.021,-d*.5-.003],[x,h-.021,-d*.5-.007],.006,M.metal,0x594f3e,6,.006,1)
      }
    }
  })
}

function repairBench(f,s){
  const {width:w,depth:d,height:h,paint}=s
  const railY=.166
  for(const a of [-1,1]){
    const x=a*(w*.5-.073)
    for(const b of [-1,1]){
      const z=b*(d*.5-.059)
      const notch=a===1&&b===1
      const px=notch?x-.202:x
      const pz=notch?z-.027:z
      f.box(px,h*.5-.03,pz,.061,h-.022,.053,M.wood,paint,[.58,.62,1,.93])
      f.box(px,.056,pz,.066,.129,.062,M.metal,rust)
      f.box(px,h-.091,pz,.071,.069,.064,M.metal,ink)
      f.w.detail(1,()=>f.bar([px,h-.285,pz],[px-a*.195,h-.142,pz],.017,M.metal,0x564536,4))
    }
    if(a===1)f.bar([x,railY,-.32],[x-.202,railY,.293],.024,M.metal,rust,4)
    else f.box(x,railY,0,.044,.061,d-.1,M.wood,0x765639,.71)
    const l=a===1?w-.345:w-.121
    f.box(l*.5-w*.5+.06,railY,a*(d*.5-.069),l,.058,.044,M.wood,tint(paint,.93))
  }
  f.box(-.096,.202,0,w-.333,.025,d-.16,M.wood,0x806447,.75)
}

export function frame(f,s) {
  if(s.landing===9)return yokeFrame(f,s)
  if(s.landing===18)return roastFrame(f,s)
  const seed=7500887+137*s.landing
  counter(f,s,rng(seed))
  if(s.trade==='phone')return repairBench(f,s)
  const seat=s.height-(s.trade==='greens'?.032:.049)
  // Keep the drying pegs and pickle price slip visible. The pole on the
  // vegetable stand rests low toward the back, away from the scale.
  const [rise,offset]={
    0:[1.53,-.246],1:[1.382,.109],7:[.979,.058],
    12:[1.449,-.315],16:[1.449,-.129]
  }[s.landing]??[]
  carryingStand(f,s.width,s.depth,seat,seed,rise,offset)
}

// Tie back only the leaves that bow over the telephone repair bench. Work in
// world space around the nearest pot, never by vertex number or generation order.
export function tieBack(f,s) {
  const {width:w,depth:d,height:h}=s
  const [targetX,,targetZ]=f.at(.47*w,0,.42*d)
  const candidate=f.w.solids.find(q=>{
    const x=(q.x1+q.x2)/2,z=(q.z1+q.z2)/2
    return hypot(x-targetX,z-targetZ)<.18&&q.x2-q.x1<.52&&q.z2-q.z1<.52
  })
  if(!candidate||!f.w.cells)return
  const x=(candidate.x1+candidate.x2)*.5,z=(candidate.z1+candidate.z2)*.5
  const localX=(x-f.x)*f.c-(z-f.z)*f.s, localZ=(x-f.x)*f.s+(z-f.z)*f.c
  const rootY=f.y+h-.31
  let overlaps=false
  for(const group of f.w.cells.values()){
    if(Math.abs(group.x-x)>6||Math.abs(group.z-z)>6)continue
    const v=group.buffer
    for(let i=0;i<group.n;i+=stride){
      if(v[i+8]!==M.leaf)continue
      const dx=(v[i]-x)*f.c-(v[i+2]-z)*f.s, dz=(v[i]-x)*f.s+(v[i+2]-z)*f.c
      const y=v[i+1]-rootY
      if(hypot(dx,dz)>.84||y<.03||y>.81)continue
      if(dx>=.08&&dz>-.29)continue
      const bend=smooth(.03,.26,y)
      const reach=clamp(.12+.42*max(0,y-.29),.11,.29)
      const scale=1-bend*(1-min(1,reach/max(.001,hypot(dx,dz))))
      const px=dx*scale+.101*bend, pz=dz*scale+.031*bend
      const rise=min(.257,max(0,hypot(y,dx,dz)-hypot(y,px,pz)))
      v[i]=x+px*f.c+pz*f.s
      v[i+1]+=rise
      v[i+2]=z-px*f.s+pz*f.c
      group.maxY=max(group.maxY,v[i+1])
      overlaps=true
    }
  }
  if(overlaps)f.w.detail(2,()=>{
    const g=f.child(localX+.112,h+.069,localZ+.035)
    g.bar([-.11,-.39,0],[.07,.211,0],.008,M.wood,0x967545,5)
    const ring=i=>[.154*cos(i*TAU/12),.006*sin(i*1.7),.138*sin(i*TAU/12)]
    for(let i=0;i<12;i++)g.bar(ring(i),ring(i+1),.003,M.cloth,0x8f6842,4)
  })
}
