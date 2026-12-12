// A short downward cast at each pot checks its physical support, including
// landings where the stairs drop away beneath a house.
import { district } from '../src/district.js'
import { M, stride } from '../src/math.js'
import { Ray, Vector3 } from 'three'

const world=district()
let problems=0
for(const {p:[x,y,z],radius,local,inside} of world.pots){
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),d=new Vector3(),q=new Vector3()
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0))
  const points=[[0,0],[.52,0],[-.52,0],[0,.52],[0,-.52]]
    .map(([i,j])=>({x:x+i*radius,z:z+j*radius,gap:Infinity}))
  for(const g of world.groups){
    if(g.lod<0||Math.abs(g.x-x)>9||Math.abs(g.z-z)>9)continue
    const v=g.buffer
    for(let k=0;k<v.length;k+=4*stride){
      const mat=v[k+8]
      if(mat===M.ivy||mat===M.leaf||mat===M.creeper||mat===M.flower||Math.abs(v[k+4])<.53)continue
      a.fromArray(v,k);b.fromArray(v,k+stride);c.fromArray(v,k+2*stride);d.fromArray(v,k+3*stride)
      if(Math.min(a.y,b.y,c.y,d.y)>y+.01||Math.max(a.y,b.y,c.y,d.y)<y-4)continue
      if(Math.min(a.x,b.x,c.x,d.x)>x+radius||Math.max(a.x,b.x,c.x,d.x)<x-radius)continue
      if(Math.min(a.z,b.z,c.z,d.z)>z+radius||Math.max(a.z,b.z,c.z,d.z)<z-radius)continue
      for(const p of points){
        ray.origin.set(p.x,y+.01,p.z)
        if(ray.intersectTriangle(a,b,c,false,q)||ray.intersectTriangle(a,c,d,false,q))p.gap=Math.min(p.gap,y-q.y)
      }
    }
  }
  const worst=Math.max(...points.map(p=>p.gap)),near=Math.min(...points.map(p=>p.gap))
  if(worst>.016||near>.008){
    problems++
    console.log(inside?'inside':'outside',...[x,y,z,local[0],local[1],local[2],near,worst].map(n=>n.toFixed(3)))
  }
}
console.log('pots',world.pots.length,'unsupported',problems)
if(problems)process.exitCode=1
