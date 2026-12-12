import { M, TAU, sin, cos, rng, smooth, tint } from '../math.js'
import { grid, section, bell, tone, tuft } from '../animalMesh.js'

// The velvet pinna bends over a thick attached root. Cross-sections shrink
// towards a rounded free tip against the side of each cheek.
const shape=[
  [47,39,1,21,14],[54,57,3,30,13],[62,68,5,32,10],
  [69,66,5,34,10],[75,58,6,37,9],[80,49,6,38,8.6],
  [83,39,7,34,8.2],[85,26,11,27,6.7],[85,14,17,21,5.7],
  [84,5,24,13,4.2],[82,.1,28,6,3.1],[81,-1.3,29,.17,.16]
]

export function ear(f,lod,s){
  const n=[25,15,9][lod],m=[23,16,10][lod]
  const at=(a,v)=>{
    const [r,y,z,width,thick]=section(shape,v)
    const u=sin(a),k=cos(a)
    const fold=bell(u+.69,.176)*sin(v*3.09)
    const x=s*(r+thick*k-.349*width*u-1.67*fold)
    const h=y+u*4.76*sin(v*TAU+.17)+s*.89
    const d=z-width*u+.24*k*thick-1.32*fold
    return [x,h,d]
  }
  grid(f,n,m,M.hair,0x332826,(u,v)=>{
    const a=s*u*TAU,t=sin(a)
    const p=at(a,v)
    const root=smooth(.14,.34,v)
    const edge=bell(t+.84,.122)
    const ridge=bell(t+.58,.24)
    const shade=.87+.097*cos(a)+.14*edge+.23*ridge
    const dark=tone(0x242020,0x554838,.42*ridge+.58*edge+.09*sin(t*13+v*5))
    const coat=tone(0xc1a57f,dark,root)
    return [...p,shade,coat]
  },true)
  if(lod)return
  const r=rng(3493+87*s)
  for(let i=0;i<58;i++){
    const a=r(-1.7,1.76),v=r(.28,.92),p=at(a,v),q=at(a+r(-.04,.04),v+r(.021,.047))
    q[0]+=s*1.02
    tuft(f,p,q,r(.098,.322),tint(0x52463d,r(.53,1.27)),[s,.04,.37])
  }
}
