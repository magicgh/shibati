import { M, TAU, sin, cos, tint, rng, unit, floor, clamp } from '../../math.js'
import { bao, mantou } from './food.js'
import { texture } from './cards.js'
import { board, glass, hearth } from './counter.js'

const bright=0xc9c8b5,aluminium=0xa9aba1,scorch=0x686253,bamboo=0xbd8b51,tea=0x734121
const orders=[4,7,6,4,7,5,3,6,5,4,3,1]
const cases=[5,8,7,5,7,6,5,6,4,3,2,1]
const stacks=[2,2,2,2,2,2,2,2,1,1,1,1]

function drum(f,lo,hi,r,col,n=20,end=r,cap=false){
  // Rolled aluminium uses the undamaged patch of the same metal stock.
  // Keep uniform normals across the handle brackets and separate the
  // crown from the side to avoid a radial smear at the centre of the lid.
  const slope=(r-end)/(hi-lo)
  const topCenter=f.at(0,hi,0)
  const ring=(i,y,radius)=>f.at(radius*sin(i*TAU/n),y,-radius*cos(i*TAU/n))
  const normal=i=>f.dir(unit([sin(i*TAU/n),slope,-cos(i*TAU/n)]))
  for(let i=0;i<n;i++){
    const j=i+1
    const a=ring(i,lo,r),b=ring(j,lo,r),c=ring(j,hi,end),d=ring(i,hi,end)
    const u=.858+.268*i/n,v=.341+.021*sin(lo*35)**2
    const shine=i=>1.04+.055*cos(i*TAU/n+.32)+.023*cos(i*TAU*4/n)
    const p=shine(i),q=shine(j)
    f.w.emit(a,b,c,d,M.metal,col,[p*.934,q*.934,q,p],[u,v,.268/n,.042],
      [normal(i),normal(j),normal(j),normal(i)])
    if(cap)f.w.emit(topCenter,d,c,c,M.metal,col,1.004,[.708,.546,.026,.032])
  }
}

function kettle(f,count){
  const [x,h,z]=hearth
  const g=f.child(x,h+.049,z)
  const n=24
  for(let i=0;i<count;i++){
    const y=.104*i,layer=g.child(0,y,0,.146-i*.31)
    drum(layer,0,.104,.296,i===0?0xb1b3aa:0xbbc1b8,n,.296)
    layer.w.detail(2,()=>{
      drum(layer,.004,.014,.296,scorch,n,.298)
      drum(layer,.014,.021,.299,bright,n,.297)
      drum(layer,.086,.092,.298,0x787d77,n,.30)
      drum(layer,.092,.103,.301,bright,n,.301)
      for(const s of [-1,1]){
        const h=layer.child(s*.214,.056,-.204,s*-.795)
        h.box(0,0,-.004,.088,.035,.014,M.metal,0x7a7564)
        h.box(0,.014,-.018,.094,.012,.041,M.metal,0xbebbab)
        for(const x of [-.028,.028])h.bar([x,0,-.007],[x,0,-.015],.005,M.metal,bright,5,.005,1)
      }
    })
  }
  const y=count*.104
  const cap=g.child(0,y,0)
  drum(cap,0,.005,.286,scorch,n,.31)
  drum(cap,.005,.017,.31,scorch,n,.308)
  drum(cap,.017,.095,.308,0xc4c6ba,n,.047,1)
  cap.w.detail(2,()=>{
    drum(cap,.014,.021,.311,bright,n,.31)
    for(const x of [-.038,.038])cap.box(x,.113,0,.012,.044,.019,M.metal,scorch)
    cap.box(0,.138,0,.086,.013,.02,M.metal,scorch)
    cap.box(0,.139,-.007,.069,.014,.028,M.wood,0x7b452e)
    for(const u of [-.84,1.71]){
      const g=cap.child(0,0,0,u)
      g.bar([0,.022,-.298],[0,.097,-.045],.0024,M.metal,aluminium,4)
    }
  })
  return h+.049+y
}

// A continuous outside band. Only the indexed tile changes between the
// prepared atlas and a non-canvas test world.
function basket(g,signs){
  const tile=texture(signs,'hoop'),liner=texture(signs,'tray'),N=24
  const pt=(i,y,r)=>[r*sin(i*TAU/N),y,-r*cos(i*TAU/N)]
  const uv=(p,tile)=>[tile[0]+(.5+p[0]/.514)*tile[2],tile[1]+(.5+p[2]/.514)*tile[3]]
  for(let i=0;i<N;i++){
    const j=i+1
    const lower=pt(i,0,.259),a=pt(i,.089,.26),b=pt(j,.089,.26)
    const A=pt(i,.089,.246),B=pt(j,.089,.246),p=pt(i,.036,.247),q=pt(j,.036,.247)
    if(tile){
      g.face(lower,pt(j,0,.259),b,a,M.sign,0xffffff,[.68,.7,.95,.97],
        [tile[0]+i/N*tile[2],tile[1],tile[2]/N,tile[3]])
    }else g.face(lower,pt(j,0,.259),b,a,M.wood,bamboo)
    g.face(a,b,B,A,M.wood,0xc69e64)
    g.face(p,q,B,A,M.wood,tint(bamboo,i%2?.82:.77),[.51,.52,.93,.97])
    const center=[0,.036,0]
    if(liner){
      g.face(center,p,q,q,M.sign,0xffffff,[.93,.81,.78,.78],[...uv(center,liner),...uv(p,liner),...uv(q,liner),...uv(q,liner)])
    }else g.face(center,p,q,q,M.wood,0xb48950)
  }
  g.w.detail(3,()=>{
    g.bar([0,.008,0],[0,.013,0],.26,M.plain,tea,24,.262)
    g.bar([0,.077,0],[0,.082,0],.263,M.plain,0xb28053,24,.263)
    // Lapped end with three fasteners and a pale split in the outer cane.
    const wall=g.child(0,0,0,-.38)
    wall.box(0,.045,-.26,.045,.086,.006,M.wood,0xaf7342)
    for(let j=0;j<3;j++)wall.bar([0,.016+j*.027,-.261],[0,.016+j*.027,-.266],.0034,M.metal,0x453a25,5,.0037,1)
  })
}

function tray(g,count,signs,seed){
  basket(g,signs)
  const r=rng(seed)
  const phase=r(0,.83)
  for(const j of [0,2,5,1,4,6,3].slice(0,count)){
    const a=phase+j*TAU/6,u=j?.152:0
    const bun=g.child(cos(a)*u+r(-.006,.007),.036,sin(a)*u+r(-.007,.006),r(-.62,.57))
    bao(bun,r,j===0)
  }
}

function sales(f,n,seed){
  const [x,h,z]=glass
  const r=rng(seed)
  const order=[[0,0,0],[1,-1,-1],[1,1,0],[0,1,-1],[0,-1,-1],[1,0,-1],[0,0,-1],[1,-1,0]]
  for(const [tier,i,j] of order.slice(0,n)){
    const u=x+i*.176+r(-.008,.007),v=z+j*.168+.074+r(-.011,.007)
    const y=h+(tier?.284:.049)
    mantou(f.child(u,y,v,r(-.23,.25)),r,tier===0)
  }
}

// Thin lidded portions of soy milk next to the basket, as in the 2009
// view. The tongs stay in reach until the wood top has been wiped down.
function takeaway(f,slot){
  const n=slot<2?1:slot<7?2:slot<9?1:0
  for(let i=0;i<n;i++){
    const cup=f.child(.531+.009*i,board[1],-.547+.121*i)
    cup.bar([0,0,0],[0,.113,0],.031,M.plain,0xe4d7ba,10,.042,false,[.7,.74,.97,1])
    cup.bar([0,.111,0],[0,.12,0],.044,M.plain,0xe9e4d9,10,.045,1)
    cup.bar([0,.12,0],[0,.124,0],.037,M.plain,0xe4ddd2,10,.035,1)
    cup.box(.042,.117,0,.018,.0015,.022,M.cloth,0xdfd2a5)
  }
  const t=f.child(-.121,board[1],-.323,.061)
  // One folded strip, bent back on itself at the narrow end.
  t.bar([-.008,.005,.139],[.008,.005,.139],.005,M.plain,0x8d9084,6,.005)
  for(const s of [-1,1]){
    const x=s*.022
    t.bar([s*.008,.005,.139],[x,.007,-.091],.004,M.plain,0x9e9e93,5)
    t.face([x-.007,.009,-.069],[x+.007,.009,-.069],[x+.013,.001,-.121],
      [x-.013,.001,-.121],M.plain,0xb9b7ab)
    t.face([x-.013,.001,-.121],[x+.013,.001,-.121],[x+.013,.002,-.143],
      [x-.013,.002,-.143],M.plain,0xb5b4a3)
    for(const i of [-1,0,1]){
      const k=x+i*.009
      t.face([k-.004,.002,-.143],[k+.004,.002,-.143],[k+.002,.0003,-.149],
        [k-.002,.0003,-.149],M.plain,0xc1c1ae)
    }
  }
}

function shutter(f,open){
  const bottom=open?2.231:.146
  const y=2.372,h=y-bottom,a=1.252
  f.box(0,bottom+h*.5,.031,2*a,h,.028,M.shutter,0x777569,[.65,.76,.85,.81])
  f.box(0,bottom+.013,.021,2*a+.006,.028,.062,M.metal,0x776753)
  f.w.detail(2,()=>{
    for(let j=bottom+.068;j<y-.005;j+=.066){
      f.panel(0,j,.015,2*a-.006,.01,M.metal,0x595443,.83)
      f.panel(0,j+.007,.014,2*a-.016,.004,M.metal,0xaba08a,.91)
    }
    if(open)return
    for(let i=0;i<33;i++){
      const x=-1.214+2.42*((i*17%33)/33),y=.188+.024*sin(i*3.37)
      f.panel(x,y,.0145,.003+i%5*.004,.006+.008*(i%6),M.metal,0x795439,.86)
    }
    for(const side of [-1,1])f.box(.78*side,.209,.008,.093,.092,.031,M.metal,0x65594a)
    f.box(-.781,.195,-.021,.05,.054,.038,M.metal,0x8e7137)
  })
}

function sheet(f,seed){
  const r=rng(seed),[x,h,z]=glass
  const n=17,p=[]
  for(let i=0;i<=n;i++){
    const drape=i/n,wave=sin(drape*14.4)
    const u=x+(drape-.5)*.728,low=h+.17+.072*drape+.021*wave+r(-.008,.008)
    const b=h+.579,tip=z-.315-.008*wave+r(-.015,.014)
    p.push([[u-.007*wave,low,tip],[u,low+.019,tip+.001],[u,b-.072,z-.302-.009*wave],
      [u,b,z-.293],[u,b+.0009,z+.283]])
  }
  for(let i=0;i<n;i++){
    const col=tint(0x647a73,r(.91,1.027))
    for(let j=0;j<4;j++){
      const a=p[i],d=p[i+1],thread=j===0||i===2||i===15
      f.face(a[j],d[j],d[j+1],a[j+1],M.cloth,thread?0x768c85:col,
        [.81,.83,.93,.87],[i*.037,j*.082,.037,.087])
    }
  }
  for(const i of [0,n]){
    const s=i===0?-1:1,u=x+s*.37
    const [a,hem,b,c,d]=p[i]
    const corner=[u,h+.27,z+.252]
    f.face(a,hem,b,corner,M.cloth,0x5d746e,.83)
    f.face(b,c,corner,corner,M.cloth,0x60736d,.87)
    f.face(c,d,corner,corner,M.cloth,0x61766d,.91)
  }
}

export function breakfast(f,seed,c,signs,steam){
  const slot=floor(c.hour*2)-11,open=slot>=0&&slot<orders.length
  const day=seed^Math.imul(c.index+1,380153)
  f.w.detail(1,()=>{
    shutter(f,open)
    const h=kettle(f,open?stacks[slot]:0)
    if(!open){
      f.w.detail(2,()=>sheet(f,day))
      return
    }
    const [x,,z]=hearth
    const weight=slot>9?.58:slot>7?.86:1.22
    // A wisp from the near edge of the lid and a smaller, offset leak at
    // the opposite joint. Both go cold when the last batch has been sold.
    steam.push({kind:'steam',pos:f.at(x-.121,h+.028,z-.266),radius:.101,weight,heat:'pot',offset:3.82})
    if(stacks[slot]===2)steam.push({kind:'steam',pos:f.at(x+.184,h-.077,z-.232),radius:.077,weight:weight*.63,heat:'pot',offset:9.51})
    f.w.detail(2,()=>{
      const [u,seat,v]=board
      const count=clamp(orders[slot]+(slot===3||slot===7?day%2:0),1,7)
      const stock=clamp(cases[slot]+(slot===2||slot===5?(day>>1)%2:0),1,8)
      const batch=slot<4?0:slot<7?1:2
      tray(f.child(u,seat,v,.046),count,signs,day+batch*7919)
      sales(f,stock,day+913)
      f.w.detail(3,()=>takeaway(f,slot))
    })
  })
}
