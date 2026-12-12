import { M, TAU, sin, cos, tint, max, min, rng, clamp, smooth, hypot, stride, ink, rust } from './math.js'
import { wornEdge } from './interiorWear.js'
import { roastFrame } from './marketRoast.js'
import { yokeFrame } from './marketYoke.js'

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

function wheel(g,side){
  // The spoked wheel rotates in XY. Circular cross-sections give its worn
  // rubber tyre a rounded shoulder. A narrower metal rim sits beneath it.
  const n=28
  const bands=[
    [.247,-.006,.68],[.257,-.022,.82],[.273,-.023,.94],
    [.283,-.013,.96],[.285,.002,1],[.281,.015,.92],[.269,.024,.84],
    [.255,.022,.75],[.247,.006,.68],
  ]
  const vertex=(j,i)=>{
    const [radius,z]=bands[j],a=i*TAU/n
    return [cos(a)*radius,sin(a)*radius,z]
  }
  for(let i=0;i<n;i++){
    for(let j=1;j<bands.length;j++){
      const tint0=bands[j-1][2],tint1=bands[j][2]
      g.face(vertex(j-1,i),vertex(j-1,i+1),vertex(j,i+1),vertex(j,i),M.cloth,
        j===1||j===8?0x48413b:0x312f2b,[tint0,tint0,tint1,tint1])
    }
    for(const s of [-1,1]){
      const rim=(k,r)=>[cos(k*TAU/n)*r,sin(k*TAU/n)*r,s*.011]
      g.face(rim(i,.239),rim(i+1,.239),rim(i+1,.255),rim(i,.255),M.glass,0x969486,i%3?.91:1.14)
    }
  }
  const axle=(u,v,r,m,c)=>g.bar([0,0,u],[0,0,v],r,m,c,10,r,true)
  axle(-.046,.046,.025,M.metal,0x716458)
  axle(.046*side,.055*side,.016,M.metal,0x9e8770)
  for(const q of [-1,1])axle(q*.026,q*.03,.041,M.metal,0x514338)
  g.w.detail(2,()=>{
    for(let i=0;i<24;i++){
      const a=TAU*i/24+.02,b=a+(i%2?-.85:.85)
      const da=i%4<2?-1:1
      const spoke=(r,z,t=a)=>[cos(t)*r,sin(t)*r,z]
      g.bar(spoke(.036,da*.029,b),spoke(.242,da*.008),.0017,M.plain,0x9d9c8c,3)
      if(i%3===0)g.bar(spoke(.224,da*.008),spoke(.246,da*.008),.0028,M.metal,0x9b9278,4)
    }
    g.bar([.15,.19,0],[.127,.159,0],.005,M.metal,0x393533,5)
  })
}

function handcart(f,s){
  const {width:w,depth:d,height:h,paint}=s
  const ax=-w*.114,y=.281
  f.bar([ax,y,-d*.485],[ax,y,d*.485],.025,M.metal,0x69564a,7,.025,true)
  for(const side of [-1,1]){
    const z=side*(d/2-.131)
    f.box(0,h-.195,z,w-.122,.084,.052,M.wood,0x705235,.71)
    for(const k of [-1,1]){
      f.bar([ax,y,z],[ax+k*.251,h-.191,z],.023,M.metal,0x635041,6)
      f.box(ax+k*.25,h-.194,z,.067,.078,.06,M.metal,rust)
    }
    f.bar([ax,y,z],[ax,y+.124,z],.034,M.metal,paint,6,.024)
    // The right end of a parked handcart rests on a hinged prop.
    const right=w*.42
    f.bar([right,.005,z],[right-.066,h-.155,z],.023,M.metal,0x524739,6)
    f.bar([right-.21,h-.18,z],[right-.028,.214,z],.013,M.metal,rust,5)
    f.box(right,.012,z,.094,.026,.073,M.wood,0x564633)
    f.w.detail(1,()=>wheel(f.child(ax,y,side*(d/2-.051)),side))
  }
  f.bar([w*.41,.083,-d*.331],[w*.41,.083,d*.331],.013,M.metal,rust,5)
  f.w.detail(2,()=>{
    for(const a of [-1,1]){
      // Iron socket and scuffed wooden grips, turned in against the end rail.
      const x=-w*.5+.006,z=a*d*.262
      f.bar([x+.009,h-.106,z],[x+.038,h-.106,z],.035,M.metal,0x5a4e42,6,.035,true)
      f.bar([x,h-.101,z],[x,h-.212,z],.013,M.metal,0x806952,5)
      f.bar([x,h-.208,z],[x,h-.208,z-a*.134],.021,M.wood,0x8b6147,7,.019,1)
    }
  })
}

function table(f,s){
  const {width:w,depth:d,height:h,trade,paint}=s
  const low=trade==='greens'
  const metal=trade==='snacks'
  const leg=metal?M.metal:M.wood
  const railY=low?.077:.166
  for(const a of [-1,1]){
    const x=a*(w*.5-.073)
    for(const b of [-1,1]){
      const z=b*(d*.5-.059)
      const notch=trade==='phone'&&a===1&&b===1
      const px=notch?x-.202:x
      const pz=notch?z-.027:z
      f.box(px,h*.5-.03,pz,.061,h-.022,.053,leg,paint,[.58,.62,1,.93])
      f.box(px,.056,pz,.066,.129,.062,M.metal,rust)
      f.box(px,h-.091,pz,.071,.069,.064,M.metal,ink)
      if(!low)f.w.detail(1,()=>{
        f.bar([px,h-.285,pz],[px-a*.195,h-.142,pz],.017,M.metal,0x564536,4)
      })
    }
    const notch=trade==='phone'&&a===1
    if(notch){
      f.bar([x,railY,-.32],[x-.202,railY,.293],.024,M.metal,rust,4)
    }else f.box(x,railY,0,.044,.061,d-.1,leg,0x765639,.71)
    const l=notch?w-.345:w-.121
    f.box(l*.5-w*.5+.06,railY,a*(d*.5-.069),l,.058,.044,leg,tint(paint,.93))
  }
  if(low){
    f.w.detail(1,()=>{
      f.box(0,.096,0,w-.121,.021,d-.18,M.wood,0x7f5841,.74)
      for(let i=0;i<6;i++){
        const g=f.child((i%3-1)*.441,.115+Math.floor(i/3)*.031,.006,(i%2?1:-1)*.04)
        g.box(0,0,0,.425,.028,.441,M.cloth,i%2?0x8f7552:0xa69269,.67)
        g.panel(.037,0,-.222,.181,.012,M.cloth,i%2?0x9e3826:0x336877,.53)
      }
    })
  }else{
    const phone=trade==='phone'
    f.box(phone?-.096:0,.202,0,w-(phone?.333:.141),.025,d-.16,M.wood,0x806447,.75)
  }
}

function crate(g,width,h,tone,r) {
  const l=width*.5,z=.196
  g.box(0,h*.5,.001,width-.024,h-.016,.373,M.plank,0x433523,.64)
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const y=(i+.5)*h/3
      g.box(0,y,z*side,width,h*.271,.018,M.wood,tint(tone,r(.91,1.12)),.74)
      g.box((l-.012)*side,y,0,.015,h*.274,.392,M.wood,tint(tone,.89),.62)
    }
    for(const b of [-1,1]){
      const x=(l-.035)*side
      g.box(x,h*.51,b*(z+.014),.042,h+.026,.019,M.wood,tone,.78)
      g.w.detail(3,()=>{
        for(const y of [.035,h-.031]){
          g.bar([x,y,b*.218],[x,y,b*.222],.005,M.metal,0x443729,4,.005,1)
        }
      })
    }
  }
}

// Plastic feed sacks under the shelf, its creased sides pressing on each other.
function sack(g,w,c,seed){
  const n=12,r=rng(seed)
  const sections=[
    [.004,.71,.51],[.024,.93,.66],[.119,1,.77],[.185,.93,.87],[.22,.53,.82],[.263,.166,.71],
  ]
  const points=[]
  for(let i=0;i<sections.length;i++){
    const [y,scale,shade]=sections[i]
    const row=[]
    for(let j=0;j<n;j++){
      const a=TAU*j/n,tuck=.023*sin(a*5+.74*i)
      const x=cos(a)*w*.5*scale*(1+tuck)+.042*y
      const z=sin(a)*.177*scale
      row.push([x,y+r(-.011,.01),z+tuck*.79,shade*r(.89,1.08)])
    }
    if(i>0)for(let j=0;j<n;j++){
      const k=(j+1)%n
      const q=[points[j],points[k],row[k],row[j]]
      g.face(q[0],q[1],q[2],q[3],M.cloth,i===3&&j!==8?0x6e7052:c,q.map(p=>p[3]))
    }
    points.splice(0,n,...row)
  }
  g.bar([.012,.254,.009],[.023,.304,.009],.019,M.cloth,c,6,.035,1)
  g.bar([.012,.251,.005],[.013,.259,.005],.038,M.cloth,0x8c5736,7,.036)
}

export function frame(f,s) {
  if(s.landing===9)return yokeFrame(f,s)
  if(s.landing===18)return roastFrame(f,s,wheel)
  const r=rng(7500887+137*s.landing)
  counter(f,s,r)
  const cart=s.trade==='fruit'
  if(cart)handcart(f,s)
  else table(f,s)
  if(s.trade==='greens')return
  f.w.detail(1,()=>{
    if(cart){
      const g=f.child(s.width*.246,.156,0,.021)
      g.box(0,-.013,0,s.width*.246,.026,.398,M.wood,0x745534,.79)
      for(let t of [-1,1]){
        const x=t*s.width*.103
        g.bar([x,-.022,-.18],[x,.518,-.18],.013,M.metal,0x65523c,4)
        g.bar([x,-.022,.18],[x,.518,.18],.013,M.metal,0x553f31,4)
      }
      crate(g,s.width*.212,.241,0x956f43,r)
    }else if(s.trade!=='phone'){
      crate(f.child(-s.width*.178,.218,.017,-.048),s.width*.385,.244,0x987448,r)
      sack(f.child(s.width*.197,.219,0,.11),s.width*.371,0xb9a77d,49105+s.landing)
    }
  })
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
