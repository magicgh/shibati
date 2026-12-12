import { M, TAU, sin, cos, rng, smooth, tint } from '../math.js'
import { grid, section, bell, tone, tuft } from '../animalMesh.js'

// The velvet pinna bends over a thick attached root. Cross-sections shrink
// towards a rounded free tip against the side of each cheek.
const shape=[
  [42,29,-8,15,12],[49,43,-6,19,13],[55,53,-4,25,13],
  [63,58,-2,29,12],[71,54,4,34,11.5],[79,44,9,36,10.38],
  [85,33,14,34,9.8],[88,21,20,30,9.11],[89,11,25,24,7.7],
  [89,3,28,17,6.71],[88,-3,31,10,4.8],[86,-6,33,.17,.16]
]

export function ear(f,lod,s){
  const n=[32,19,11][lod],m=[26,17,11][lod]
  const at=(a,v)=>{
    const [r,y,z,width,thick]=section(shape,v)
    const u=sin(a),k=cos(a)
    const fold=bell(u+.53,.213)*sin(v*3.09),tip=smooth(.45,1,v)
    const x=s*(r+thick*k-.164*width*u-2.81*fold+1.64*s*tip+4.47*bell(v-.36,.22))
    const h=y+u*width*(.124+.08*sin(v*TAU+.17))+s*2.48+1.416*tip*u
    const d=z-width*u+.33*k*thick-1.82*fold+2.19*tip*s
    return [x,h,d]
  }
  grid(f,n,m,M.hair,0x332826,(u,v)=>{
    const a=s*u*TAU,t=sin(a)
    const p=at(a,v)
    const root=smooth(.067,.21,v)
    const edge=bell(t+.84,.122)
    const ridge=bell(t+.58,.24)
    const crown=bell(v-.335,.169)*bell(t,.578)
    const shade=.917+.103*cos(a)+.132*edge+.143*ridge+.109*crown
    const dark=tone(0x211c1e,0x464345,.35*ridge+.54*edge+.41*crown+.09*sin(t*13+v*5))
    const coat=tone(0x74604d,dark,root)
    return [...p,shade,coat]
  },true)
  if(lod)return
  const r=rng(3493+87*s)
  for(let i=0;i<218;i++){
    const a=r(-1.72,1.74),v=r(.134,.939),p=at(a,v),q=at(a+r(-.04,.04),v+r(.021,.047))
    q[0]+=s*1.24
    tuft(f,p,q,r(.098,.322),tint(0x534c46,r(.5,1.34)),[s,.04,.37])
  }
}
