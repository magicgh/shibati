import { M, rng, tint, sin, cos, mix, clamp } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'
import { jot } from '../handwriting.js'

// Sill and lintel faces are shared with roomShell. The moving leading edge
// stays on the same side of the jamb as the old folded doors. The bottom two
// courses are still visible when somebody is leaving a closed restaurant.
const top=2.2625,sill=.033,runner=.063
const count=33,pitch=(top-sill-runner)/count
const iron=0x51443a,brass=0xa57b46,flint=0x302d2a
const notice='cq5/hotpot/hours'
addCard(notice,288,184,(ctx,w,h)=>{
  const r=rng(73210)
  ctx.fillStyle='#dbb876';ctx.fillRect(0,0,w,h)
  for(let j=0;j<8;j++){
    ctx.fillStyle=j===2?'#99433094':'#82473340'
    ctx.fillRect(1,16+21*j,w,1)
  }
  ctx.fillStyle='#963e2490';ctx.fillRect(21,0,1,h)
  const write=(s,x,y,a,b,c,seed)=>jot(ctx,s,x,y,a,b,c,'pen',seed,.018,'pen')
  write('营业时间',68,12,148,33,'#8e311e',6619)
  write('上午十点半开门',23,58,243,41,'#302c29',6214)
  write('晚上十点收市',37,112,229,39,'#282936',9314)
  ctx.fillStyle='#9b4428b0'
  ctx.fill(new Path2D('M51 46Q162 51 231 43L216 48Q167 51 51 48Z'))
  ctx.fill(new Path2D('M262 184L288 155L286 182Z'))
  ctx.fillStyle='#e7ce9f'
  ctx.fill(new Path2D('M264 184L286 163L288 184Z'))
  for(let i=0;i<612;i++){
    ctx.fillStyle=i%2?'#5e361f2d':'#fff5c12c'
    ctx.fillRect(r(0,w),r(0,h),r(.27,4.3),r(.26,.85))
  }
})

function bolt(q,x,y,z,rad=.0044){
  q.bar([x,y,z+.0007],[x,y,z-.0016],rad,M.metal,0x857561,6,rad*.84,true)
  q.panel(x,y,z-.0018,rad*1.24,rad*.27,M.plain,0x362d22)
}

function channels(q,half,seed){
  const r=rng(seed)
  for(const side of [-1,1]){
    const x=side*(half+.013)
    const mid=(top+sill)*.5,h=top-sill
    // Folded track. The sheet moves inside the slot between the front
    // flange and its return. Tie the back to the existing folded stack.
    q.box(x+side*.014,mid,.005,.012,h,.049,M.metal,0x5e5143)
    q.box(x,mid,.024,.045,h,.012,M.metal,0x706957)
    q.box(x,mid,-.019,.043,h,.006,M.metal,0x938475)
    q.box(x-side*.02,mid,-.014,.004,h,.009,M.metal,0x493e35)
    q.panel(x+side*.014,mid,-.0226,.0028,h-.005,M.metal,0xc6b494)
    q.box(x+side*.086,top-.028,.066,.182,.056,.146,M.metal,0x635443)
    for(const y of [.121,.609,1.09,1.682,2.154]){
      q.panel(x,y-.008,-.0227,.014,.026,M.metal,0x815738)
      bolt(q,x,y,-.0231)
    }
    for(let j=0;j<23;j++){
      const a=x+r(-.019,.015),b=r(.087,2.184),w=r(.001,.004),d=r(.008,.047)
      q.face([a,b,-.0223],[a+w,b,-.0223],[a+w*.71,b+d,-.0223],[a+w*.23,b+d*.82,-.0223],
        M.metal,j%3?0x92673d:0xd3c8ad)
    }
  }
}

function leadingEdge(q,half,bottom,locked,seed){
  const r=rng(seed^779)
  const p=q.child(0,bottom,0)
  p.box(0,.034,.001,2*half,.058,.023,M.metal,0x877f6c)
  p.box(0,.004,0,2*half,.008,.029,M.plain,0x37312a)
  p.box(0,.053,-.011,2*half,.008,.009,M.metal,0xaea597)
  p.panel(0,.012,-.011,2*half-.026,.003,M.metal,0x5b4837)
  for(const t of [-1,1]){
    const x=t*(half-.131)
    p.box(x,.03,-.015,.173,.033,.01,M.metal,0x72583d)
    p.panel(x,.032,-.0205,.075,.008,M.plain,flint)
    const lock=x+t*(locked?.025:-.021)
    p.bar([lock,.032,-.019],[lock,.032,-.026],.008,M.metal,brass,8,.006,true)
    p.panel(lock,.032,-.0264,.003,.007,M.plain,flint)
    for(const s of [-1,1])bolt(p,x+s*.074,.029,-.0206)
  }
  for(let i=0;i<60;i++){
    const x=r(-half+.026,half-.13),w=r(.005,.103)
    p.panel(x,.055+r(-.004,.001),-.016,w,r(.001,.0034),M.metal,i%3?0x644626:0xb7ab8b)
  }
  const x=-.081
  p.box(x,.031,-.014,.211,.036,.007,M.metal,0x635443)
  for(const t of [-1,1]){
    bolt(p,x+t*.087,.031,-.018)
    const x0=x+t*.068
    p.bar([x0,.031,-.016],[x0,.029,-.045],.007,M.metal,iron,7)
    p.bar([x0,.029,-.045],[x+t*.059,.028,-.053],.007,M.metal,iron,7)
  }
  p.bar([x-.06,.028,-.053],[x+.06,.028,-.053],.007,M.metal,0x7a654b,9,.007,1)
  p.bar([x-.053,.028,-.053],[x+.051,.028,-.053],.0074,M.metal,0x544737,9)
  if(!locked)return
  // Low brass lock on the welded staple, above the stone rather than in it.
  const k=p.child(.224,.015,-.015)
  k.box(0,.015,.002,.087,.028,.008,M.metal,0x634837)
  k.box(.003,.007,-.017,.008,.043,.034,M.metal,0x796047)
  k.box(.001,.004,-.032,.043,.023,.018,M.metal,brass)
  k.panel(.001,.004,-.0414,.021,.012,M.metal,0xca9c64)
  k.panel(.001,.004,-.0417,.009,.004,M.plain,iron)
  for(const t of [-1,1]){
    bolt(k,t*.034,.016,-.0024)
    k.bar([t*.011,.013,-.032],[t*.011,.027,-.032],.0038,M.metal,iron,6)
    k.bar([t*.011,.027,-.032],[t*.006,.032,-.032],.0038,M.metal,iron,6)
  }
  k.bar([-.006,.032,-.032],[.006,.032,-.032],.0038,M.metal,0x978572,6)
}

function openingHours(q,signs){
  const p=q.child(-.638,1.437,-.0152)
  const point=(x,v)=>{
    const edge=(1-v)**3
    return [x*.142+v*.007,(v-.5)*.181-x*.0055,-edge*(.002+.009*(x+.47)**2)]
  }
  const uv=cardUV(signs,notice)
  for(const [a,b] of [[0,.14],[.14,.39],[.39,.95],[.95,1]]){
    const verts=[point(-1,a),point(1,a),point(1,b),point(-1,b)]
    if(uv)p.face(...verts,M.sign,0xffffff,[.917,.96,.991,.964],
      [uv[0],uv[1]+a*uv[3],uv[2],(b-a)*uv[3]])
    else p.face(...verts,M.cloth,0xd1b077)
  }
  // Two repurposed plastic-covered magnets hold the bent paper over the ribs.
  for(const t of [-1,1]){
    const [x,y,z]=point(t*.89,.88)
    p.bar([x,y,z+.005],[x,y,z-.004],.009,M.metal,0x3b3429,9,.009,true)
    p.bar([x,y,z-.004],[x,y,z-.009],.009,M.plain,t<0?0x7f201b:0x37534c,9,.008,true)
  }
}

// Cross section from the tucked upper edge down to the rolled knuckle.
// The outside of each steel strip has a gradual convex crown. Two bent
// lower courses are deformed at the same spot that lost its paint.
const section=[
  [0,-.002,.52],[.084,-.007,.81],[.238,-.01,1.12],
  [.728,-.011,.99],[.887,-.005,.79],[.949,.0002,.42],[1,-.002,.54]
]

function slats(q,half,n,seed){
  const xs=[-1,-.957,-.866,-.552,-.447,-.325,.156,.65,.907,1].map(u=>u*half)
  // The rails hold separate replacement strips. Offset the mill texture
  // at different courses and vary its scale, keeping all folded lips aligned.
  const stamp=[2,2,2,3,3,5,7,11,11]
  const depth=(x,row,p)=>{
    const bent=clamp(1-Math.abs(x+1.187)*3.4)*clamp(1-Math.abs(row+p-24.6)*.44)
    return .011*bent+.0012*sin(x*5.6+row+p)
  }
  const sunken=(x,row,p)=>{
    let x0=0
    while(x0+1<xs.length&&xs[x0+1]<x)x0++
    const x1=Math.min(xs.length-1,x0+1)
    const u=(x-xs[x0])/(xs[x1]-xs[x0]||1)
    return mix(depth(xs[x0],row,p),depth(xs[x1],row,p),u)
  }
  for(let j=0;j<n;j++){
    const row=count-n+j,y=top-j*pitch
    const r=rng(seed^Math.imul(row+1,73117))
    const ao=x=>.78+.22*clamp((half-Math.abs(x))/.26)
    const uv=x=>x*.46+.227*sin(row*.18+x*.77)+.039*cos(row*.46-x*.71)
    const metal=tint(row===22?0xbbc4b5:row>28?0xb0ab94:0xc3c0ae,r(.963,1.027))
    for(let k=1;k<section.length;k++){
      const [u,z,b]=section[k-1],[v,w,c]=section[k]
      for(let i=1;i<xs.length;i++){
        const l=xs[i-1],h=xs[i],a=ao(l),d=ao(h)
        q.face([l,y-v*pitch,w+depth(l,row,v)],[h,y-v*pitch,w+depth(h,row,v)],
          [h,y-u*pitch,z+depth(h,row,u)],[l,y-u*pitch,z+depth(l,row,u)],
          M.shutter,metal,[a*c,d*c,d*b,a*b],
          [uv(l),(count-row-v+stamp[i-1])/14,uv(h)-uv(l),(v-u)/14])
      }
    }
    // Water gathers in the rolled edge. Broad rust blooms run along the
    // bottom few strips. Smaller pits cluster by the corroded guide rails.
    const heavy=row===26||row===29||row===31
    const specks=heavy?91:row>24?23:12
    for(let i=0;i<specks;i++){
      const length=heavy?r(.012,.236):r(.004,.084)
      const l=i%4===0?-half+r(.019,.312):i%5===0?half-r(.03,.38)-length:r(-half+.03,half-length-.013)
      const d=r(.251,.603),span=r(.014,heavy?.131:.076)
      const pos=(x,v)=>{
        const p=(v-.238)/(.728-.238)
        const z=mix(-.01+sunken(x,row,.238),-.011+sunken(x,row,.728),p)
        return [x,y-pitch*v,z-.00057]
      }
      const pigment=i%5===2?0xe1dac3:i%3?0x875434:0x5d3929
      q.face(pos(l,d+.4*span),pos(l+length*.764,d+span),pos(l+length,d-.05*span),pos(l+.219*length,d),
        M.metal,pigment,[.793,.923,.81,.732])
    }
    if(row===19||row===8||row===5){
      const x=row===19?1.313:row===8?-1.928:.793
      q.box(x,y-.032,-.0092,.282,.027,.0082,M.metal,0xbab29e)
      for(const t of [-1,1])bolt(q,x+t*.126,y-.033,-.0134)
    }
  }
}

// Courses of curtain below the drum: the whole height when locked, two to
// let a late occupant out, and about half while the floor is being washed.
export const courses={locked:count,exit:2,washing:17}

export function roller(g,a,seed,n,signs,tracks=true,card=n>=courses.washing){
  const locked=n>=count
  const half=a-.349,q=g.child(0,0,-.064)
  if(tracks)channels(q,half,seed)
  slats(q,half,n,seed)
  leadingEdge(q,half,locked?sill:top-n*pitch-runner,locked,seed)
  if(card)openingHours(q,signs)
}


// Return face of the interlocked slats, inside the relief of the folded
// channel. Its outer corners tuck behind the stack at both ends.
export function shutterBack(f,a){
  const width=2*(a-.326),height=top-sill
  f.box(0,sill+height*.5,-.035,width,height,.016,M.shutter,0x847f71,[.58,.7,.78,.71],6)
}
