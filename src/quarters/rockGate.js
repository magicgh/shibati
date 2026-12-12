import {M,PI,clamp,cos,rng,sin,tint} from '../math.js'
import {bluff,buttress} from './rockGate/rock.js'
import {retainingWall} from './rockGate/return.js'
import {clefts} from './rockGate/fissures.js'
import {scaling,sill} from './rockGate/erosion.js'
import {steel} from './rockGate/door.js'

export const size=[8.2,4.2]
const rx=1.269,ry=1.084,spring=1.862,extra=.348
const concrete=0xa39985

// Cross section of the cast liner. The two arrises are bevelled. Formwork
// on the intrados runs along the tunnel and the face is trowelled across it.
function liner(f,seed){
  const r=rng(seed^0x5a784)
  const arc=(t,delta,z)=>[(rx+delta)*cos(t),spring+(ry+delta)*sin(t),z]
  const section=[[0,2.103],[0,-.034],[.031,-.073],[extra-.022,-.071],[extra,-.037],[extra,.212]]
  const tone=[0x746a5a,0x938674,concrete,0x918570,0x716a5b]
  const shade=[.052,.72,.96,.96,.8,.56]
  const run=(a,b,side=0)=>{
    for(let i=1;i<a.length;i++){
      const q=[a[i-1],b[i-1],b[i],a[i]]
      const k=shade[i-1],j=shade[i]
      const base=side?clamp(.61+.46*a[0][1],.59,1):1
      const upper=side?clamp(.61+.46*b[0][1],.59,1):1
      const uv=i===3?q.flatMap(([x,y])=>[x*.5,y*.5]):undefined
      f.face(...q,M.concrete,tone[i-1],[base*k,upper*k,upper*j,base*j],uv)
    }
  }
  for(let i=0;i<24;i++){
    const p=t=>section.map(([d,z])=>arc(PI*t/24,d,z))
    run(p(i),p(i+1))
  }
  for(const s of [-1,1]){
    const end=y=>section.map(([d,z])=>[s*(rx+d),y,z])
    run(end(-.059),end(.743),s)
    run(end(.743),end(spring),s)
    f.w.detail(2,()=>{
      // Where water has travelled over a shutter joint, the paste flakes
      // and leaves an angular, darker patch of exposed aggregate below it.
      for(let i=0;i<29;i++){
        const y=i<11?r(.072,.433):r(.41,spring-.021)
        const a=r(.069,.289),x=s*(rx+a),h=r(.011,.063)
        const d=r(.006,.017),skew=r(-.011,.011)
        const bed=-.073+.002*(a-.031)/.295
        const z=bed-.0019-.000041*i
        f.face([x-d,y,z],[x+d*.88,y+.002,z],[x+skew+d*.72,y-h*.87,z],[x+skew-d*.48,y-h,bed+.0003],
          M.stone,tint(i<11?0x716951:0x847964,r(.83,1.14)),.86)
      }
    })
  }
  f.w.detail(2,()=>{
    for(let i=0;i<32;i++){
      const t=r(.03,PI-.03),d=r(.043,.248),dx=r(.003,.021),h=r(.016,.059)
      const at=(u,v)=>arc(t+u,d+v,-.073+.002*(d+v-.031)/.295-.0023-i*.000033)
      f.face(at(0,0),at(dx,.007),at(dx*.81,h),at(dx*.11,h*.62),M.concrete,tint(0x89785d,r(.78,1.22)),.93)
    }
  })
}

function apron(f){
  f.box(0,-1.214,.455,4.39,2.403,.92,M.block,0x756f60,.64)
  // The paving continues into the rebate beneath the door.
  f.box(0,-.048,.355,2*rx,.185,.958,M.stone,0x8a7e67,[.57,.62,.89,.84],1)
  f.floor(0,.011,1.455,2*rx+.018,1.345,M.concrete,0x585144,[.61,.63,.05,.06])
}

export default function build(f,width=size[0],depth=size[1],seed=61){
  const offset=-.089*width
  const stone=bluff(f,width,depth,offset,seed)
  clefts(f,stone,seed)
  const gate=f.child(offset,0,0)
  retainingWall(f,width,offset,seed)
  apron(gate)
  buttress(gate,rng(seed^0x1bbfa6),spring,rx+extra,ry+extra)
  liner(gate,seed)
  scaling(gate,seed,rx,ry,spring)
  sill(gate,rx,seed)
  steel(gate,rx,ry,spring,seed)
}
