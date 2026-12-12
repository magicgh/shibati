import { M, TAU, sin, cos, rng } from '../../math.js'
import { grid } from '../../fruitSurface.js'

// Widths sampled away from the point of suspension. A strip cut from the
// shoulder droops differently from the long narrow pieces of belly.
const cuts=[
  [1.366,.163,.593,.102,.049,-.311,[.032,.915,1,.827,.946,.54,.034],.03,.64],
  [1.034,.253,.379,.078,.063,.428,[.028,.737,.992,.911,.74,.76,.035],.384,.893],
  [1.901,.176,.564,.068,.037,-.748,[.017,.819,.94,.774,.841,.894,.027],.055,.442],
  [1.618,.211,.448,.105,.048,.096,[.021,.904,.83,1,.829,.52,.026],.276,.983]
]
const bevel=x=>Math.sign(x)*Math.abs(x)**.63
const remap=(area,x,y)=>[0xffffff,null,area[0]+area[2]*x,area[1]+area[3]*y]

function strips(f,seed,fill,area){
  for(let i=0;i<cuts.length;i++){
    const [x,h,len,width,depth,yaw,curve,left,right]=cuts[i]
    const r=rng((seed^19391)+i*631)
    const g=f.child(x+r(-.015,.016),2.011,-.364,yaw+r(-.119,.145))
    const hook=[[.004,-.011,.021],[0,.022,.018],[0,.021,-.026],[0,-h,-.025],[0,-h-.017,.025],[0,-h+.025,.037]]
    for(let k=1;k<hook.length;k++)g.bar(hook[k-1],hook[k],.0041,M.metal,0xbab7a1,4)
    if(i>=Math.ceil(fill*cuts.length))continue
    const phase=r(0,TAU),bend=r(-.037,.041),size=len*r(.909,1.169)
    const profile=curve.map(v=>v*r(.913,1.085))
    grid(g,10,6,area?M.sign:M.skin,0xb86659,(u,v,j,k)=>{
      const a=TAU*u+.162*sin(phase+v*3.31)
      const dx=bevel(cos(a)),dz=bevel(sin(a))
      const down=[1,.951,.744,.533,.315,.116,0][k]
      const skin=profile[k],q=skin*(1+.091*sin(a*3+phase+v*6.1)+r(-.025,.058))
      const fall=(i===1?.027:-.018)*dx*skin
      const point=[bend*sin(down*3.77)+width*q*dx,
        -h+.049-down*size+fall+skin*.014*sin(4*a+phase),depth*q*dz+.016*sin(2*down*3.14),
        .873+.151*skin+r(-.057,.087)]
      if(area){
        const across=(i===1||i===2?-dx:dx)*.49+.5
        return [...point,...remap(area,left+(right-left)*across,.014+.969*v)]
      }
      return [...point,j%3?0xb76b5a:0xdcb59b]
    },true)
  }
}

function wrap(f,r){
  const g=f.child(-.27,.002,-.048,-.087)
  for(let i=0;i<4;i++){
    const p=g.child(r(-.02,.02),i*.002,r(-.008,.016),r(-.061,.036))
    const point=(u,v)=>[u*.647,.003+.007*(u+.5)*Math.abs(v*2),v*.482]
    p.face(point(-.5,-.5),point(.5,-.5),point(.5,.5),point(-.5,.5),M.cloth,0xbba37c,.814)
  }
  // A folded corner catches the cut end of the paper.
  g.face([.322,.015,-.24],[.246,.013,-.238],[.266,.024,-.146],[.323,.015,-.121],M.cloth,0xc9b896)
}

export function butcher(f,b,seed,fill,uv){
  const r=rng(seed^22231),area=uv?.('pork')
  strips(f,seed,fill,area)
  wrap(b,r)
  b.w.detail(2,()=>{
    const blocks=[
      [-.427,-.081,.115,.191,.089,-.347],
      [-.149,.035,.099,.151,.117,.216],
      [-.172,-.179,.084,.096,.076,-1.34],
      [-.43,-.053,.098,.137,.063,-.286]
    ]
    for(let i=0;i<Math.ceil(fill*blocks.length);i++){
      const [x,z,rx,rz,h,a]=blocks[i]
      const g=b.child(x,i===3?.099:.011,z,a+r(-.052,.059))
      const base=r(.076,.27),vertical=r(.18,.51),phase=r(0,TAU)
      grid(g,8,4,area?M.sign:M.skin,0xb45b52,(u,v,j,k)=>{
        const t=TAU*u,dx=bevel(cos(t)),dz=bevel(sin(t)),scale=[.029,.914,1,.846,.032][k]
        const rise=[0,.021,.63,.913,1][k]
        const point=[rx*dx*scale*r(.958,1.076),h*rise*(1+.091*sin(3*t+phase)*scale),rz*dz*scale*r(.933,1.075),.66+v*.387]
        return area?[...point,...remap(area,base+.34*v+.158*(1+dx*scale),vertical+.19*(1+dz*scale))]:point
      },true)
    }
  })
}

export function board(f,uv){
  const x=.351,z=.027,n=20
  const p=(i,y,r)=>[x+r*sin(i*TAU/n),y,z+r*cos(i*TAU/n)]
  const [u,v,w,h]=uv('rings')
  const tex=(i,k=.5)=>[u+w*(.5+k*sin(i*TAU/n)),v+h*(.5+k*cos(i*TAU/n))]
  for(let i=0;i<n;i++){
    f.face(p(i,0,.229),p(i+1,0,.229),p(i+1,.132,.221),p(i,.132,.221),M.wood,0x935a35,[.6,.52,.94,.9])
    f.face(p(i,.132,.221),p(i+1,.132,.221),p(i+1,.143,.211),p(i,.143,.211),M.wood,0xb78155)
    if(i%2===0)f.face(p(i,.143,.211),p(i+1,.143,.211),p(i+2,.143,.211),p(i,.143,0),
      M.sign,0xffffff,.93,[...tex(i),...tex(i+1),...tex(i+2),...tex(i,0)])
  }
  f.bar([x,.091,z],[x,.112,z],.228,M.metal,0x535143,20)
  f.w.detail(2,()=>{
    for(const r of [.281,.352])f.panel(r,.103,-.202,.013,.014,M.metal,0x8a7160)
    f.panel(.299,.101,-.201,.096,.026,M.metal,0x625642)
  })
}
