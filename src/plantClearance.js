import { M, stride as D, min, max, abs } from './math.js'

// Read the builder's geometry, before batching, so an overhanging beam,
// balcony or sloping eave is respected independently of the house footprint.
// Index by builder cell. A subsequent planter visits only newly appended faces.
const scanned=new WeakMap()
// Peel also forms whole plain walls, such as the tall lane-end panels.
const active=new Set([M.render,M.brick,M.wood,M.plank,M.tile,M.glass,M.block,M.roof,
  M.concrete,M.shutter,M.mesh,M.sign,M.grate,M.metal,M.peel])
function boxes(g){
  let cache=scanned.get(g)
  if(!cache)scanned.set(g,cache={n:0,items:[]})
  const v=g.buffer
  for(let i=cache.n;i<g.n;i+=4*D){
    const type=v[i+8]|0
    if(!active.has(type))continue
    const x1=min(v[i],v[i+D],v[i+2*D],v[i+3*D])
    const x2=max(v[i],v[i+D],v[i+2*D],v[i+3*D])
    const y1=min(v[i+1],v[i+D+1],v[i+2*D+1],v[i+3*D+1])
    const y2=max(v[i+1],v[i+D+1],v[i+2*D+1],v[i+3*D+1])
    const z1=min(v[i+2],v[i+D+2],v[i+2*D+2],v[i+3*D+2])
    const z2=max(v[i+2],v[i+D+2],v[i+2*D+2],v[i+3*D+2])
    const u=x2-x1,h=y2-y1,d=z2-z1
    if(max(u,h,d)<.32||h*(u+d)+u*d<.071)continue
    cache.items.push({x1,x2,y1,y2,z1,z2})
  }
  cache.n=g.n
  return cache.items
}

// Coordinates and radii are world metres. Test a whole swept branch against
// the three slabs of each box, including the interval between its endpoints.
export function plantClearance(w,x,y,z,reach=9,low=1.25,high=11){
  const local=[]
  for(const g of w.cells.values()){
    if(g.lod<0||g.minY>y+high||g.maxY<y+low||
      abs(g.x-x)>reach+9||abs(g.z-z)>reach+9)continue
    for(const b of boxes(g)){
      if(b.y1>y+high||b.y2<y+low||b.x1>x+reach||b.x2<x-reach||b.z1>z+reach||b.z2<z-reach)continue
      local.push(b)
    }
  }
  return (a,b,r=0)=>{
    const x0=a[0],y0=a[1],z0=a[2]
    const dx=b[0]-x0,dy=b[1]-y0,dz=b[2]-z0
    const x1=min(x0,b[0])-r,x2=max(x0,b[0])+r
    const y1=min(y0,b[1])-r,y2=max(y0,b[1])+r
    const z1=min(z0,b[2])-r,z2=max(z0,b[2])+r
    for(const q of local){
      if(y1>q.y2||y2<q.y1||x1>q.x2||x2<q.x1||z1>q.z2||z2<q.z1)continue
      let lo=0,hi=1
      if(abs(dx)>1e-8){
        lo=max(lo,((dx>0?q.x1-r:q.x2+r)-x0)/dx)
        hi=min(hi,((dx>0?q.x2+r:q.x1-r)-x0)/dx)
      }
      if(abs(dy)>1e-8){
        lo=max(lo,((dy>0?q.y1-r:q.y2+r)-y0)/dy)
        hi=min(hi,((dy>0?q.y2+r:q.y1-r)-y0)/dy)
      }
      if(abs(dz)>1e-8){
        lo=max(lo,((dz>0?q.z1-r:q.z2+r)-z0)/dz)
        hi=min(hi,((dz>0?q.z2+r:q.z1-r)-z0)/dz)
      }
      if(lo<=hi)return false
    }
    return true
  }
}
