// Horizontal geometry uses (x,z) metres. A patch can be rectangular, or a
// convex block in either winding. Shared planes give the walker, rain, fallen
// leaves and the map the same edges on diagonal lanes.
import { clamp, floor, hypot, max, min, smooth } from './math.js'

export function corners(a){
  return a.outline??[[a.x1,a.z1],[a.x2,a.z1],[a.x2,a.z2],[a.x1,a.z2]]
}

export function polygon(outline){
  const x=outline.map(p=>p[0]),z=outline.map(p=>p[1])
  const x1=min(...x),x2=max(...x),z1=min(...z),z2=max(...z)
  const planes=[]
  let twiceArea=0
  for(let i=0,j=x.length-1;i<x.length;j=i++){
    const u=x[i]-x[j],v=z[i]-z[j],d=hypot(u,v)
    if(d<1e-8)continue
    twiceArea+=x[j]*z[i]-z[j]*x[i]
    planes.push([v/d,-u/d,(u*z[i]-v*x[i])/d])
  }
  if(Math.abs(twiceArea)<1e-8)throw new Error('Degenerate street polygon')
  if(twiceArea<0)for(const p of planes)for(let k=0;k<3;k++)p[k]=-p[k]
  return {x1,x2,z1,z2,outline,planes}
}

// The maximum plane distance is negative inside, zero along a wall. For
// rounded body clearance use the distance to the closest edge at a corner.
export function outside(a,x,z){
  if(!a.planes)return max(a.x1-x,x-a.x2,a.z1-z,z-a.z2)
  let d=-Infinity
  for(let i=0;i<a.planes.length;i++){
    const p=a.planes[i]
    d=max(d,p[0]*x+p[1]*z+p[2])
  }
  return d
}
export function inside(a,x,z,eps=.0001){
  if(x<a.x1-eps||x>a.x2+eps||z<a.z1-eps||z>a.z2+eps)return false
  return !a.planes||outside(a,x,z)<=eps
}
export function distanceSq(a,x,z,ride=null,limit=Infinity){
  const points=a.outline
  if(!points){
    const dx=max(0,a.x1-x,x-a.x2),dz=max(0,a.z1-z,z-a.z2)
    const d=dx*dx+dz*dz
    // Only moving assemblies need to check the disjoint contours of
    // their posed mesh. Callers testing clearance can stop at r squared.
    return d<limit&&a.contactDistance?a.contactDistance(x,z,ride,limit):d
  }
  if(outside(a,x,z)<=0)return 0
  let best=Infinity
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const start=points[j],end=points[i]
    const u=end[0]-start[0],v=end[1]-start[1]
    const px=x-start[0],pz=z-start[1]
    const t=clamp((u*px+v*pz)/(u*u+v*v||1))
    const dx=px-t*u,dz=pz-t*v
    best=min(best,dx*dx+dz*dz)
  }
  return best
}

export function station(a,x,z){
  const g=a.grade
  return clamp(g?x*g[0]+z*g[1]+g[2]:(z-a.z1)/(a.z2-a.z1))
}

export function surfaceHeight(a,x,z,raw=false){
  if(!a)return NaN
  if(!a.dy)return a.y
  const v=station(a,x,z)
  if(!a.steps)return a.y-v*a.dy
  const u=v*a.steps,j=floor(u+1e-9)
  return a.y-a.dy*min(a.steps,j+(raw?0:smooth(.28,1,u-j)))/a.steps
}

const tables=new WeakMap(),EMPTY=[]
const key=(i,j)=>i+j*65536
const tile=x=>floor(x/5)
// Immutable after each build phase. Keep the serialised world free of map
// caches when its data is transferred to the lighting worker.
export function near(records,x,z,pad=0){
  if(records.length<21)return records
  let entry=tables.get(records)
  if(!entry||entry.length!==records.length||entry.pad<pad){
    const map=new Map()
    entry={map,length:records.length,pad:Math.max(.55,pad)}
    tables.set(records,entry)
    for(const a of records){
      for(let j=tile(a.z1-entry.pad);j<=tile(a.z2+entry.pad);j++){
        for(let i=tile(a.x1-entry.pad);i<=tile(a.x2+entry.pad);i++){
          const k=key(i,j),items=map.get(k)
          if(items)items.push(a)
          else map.set(k,[a])
        }
      }
    }
  }
  return entry.map.get(key(tile(x),tile(z)))??EMPTY
}
export function region(world,x,z){
  for(const a of near(world.patches,x,z))if(inside(a,x,z))return a
}
export function blocked(world,x,z,r){
  for(const a of near(world.solids,x,z,r)){
    if(x<=a.x1-r||x>=a.x2+r||z<=a.z1-r||z>=a.z2+r)continue
    if(distanceSq(a,x,z,null,r*r)<r*r)return true
  }
  return false
}
