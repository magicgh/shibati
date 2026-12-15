import Delaunator from 'delaunator'
import {M,TAU,abs,blend,clamp,cos,cross,floor,max,min,mix,plus,rng,scales,sin,smooth,sub,unit} from './math.js'

// The stations of a flaked nosing can be a few millimetres apart. Pick a
// contiguous strip across them so that a lost piece can be larger than a
// single tessellation cell. Keep a strip of intact rock at both margins.
export function pocketSite(ring,step,seed){
  const r=rng(seed^0x16bd77c3)
  const last=ring.length-1
  const lo=ring[0].rear[0],hi=ring[last].rear[0]
  if(hi-lo<.334)return
  const traffic=ring[floor(last*.5)].traffic
  const wet=ring.reduce((m,s)=>max(m,s.wash),0)
  if(r()>(step?.138:.194)+.13*traffic+.142*wet)return
  const width=step?r(.32,.61):r(.37,.93)
  const aim=lo+(hi-lo)*r(.18,.82)
  let best
  for(let a=0;a<last;a++){
    let near=-Infinity,far=Infinity
    const x=ring[a].rear[0]
    for(let b=a;b<=last;b++){
      const q=ring[b]
      near=max(near,q.rear[2]+.009)
      far=min(far,q.level[2]-.009)
      const span=q.rear[0]-x
      if(far-near<(step?.131:.237))break
      if(span<.307)continue
      const cost=abs(x+span*.5-aim)+abs(width-span)+max(0,.24-(far-near))
      if(!best||cost<best.cost)best={a,b,near,far,cost,r}
      if(span>width+.1)break
    }
  }
  return best
}

// A low shelf of exposed sandstone, an undercut lip and a silt bed all
// occupy the original top face. The bed participates in the runoff map.
// Retain the original perimeter for the adjacent bevels and flagstones.
export function cutPocket(f,ring,site,step,y,col,uv,origin,z0){
  const {a,b,near,far,r}=site
  const x0=ring[a].rear[0],width=ring[b].rear[0]-x0,depth=far-near
  const scale=scales[M.stone]
  const points=[]
  const point=(x,h,z,shade,n)=>{
    const p=[x,h,z]
    return {p,shade,n,coord:[uv[0]+(x-origin)/scale,uv[1]+(z-z0)/scale]}
  }
  const edge=(q,k)=>{
    const tone=q.shade*q.joint
    return k==='rear'?tone*(step?.749:.86):k==='level'?tone*q.polished:
      step?tone*(.921+.175*q.traffic-.118*q.wash):mix(tone*.86,tone*q.polished,.558)
  }
  function along(q,z){
    const i=z<q.scoop[2]?'rear':'scoop',j=i==='rear'?'scoop':'level'
    const k=clamp((z-q[i][2])/(q[j][2]-q[i][2]))
    const v=point(q.rear[0],mix(q[i][1],q[j][1],k),z,mix(edge(q,i),edge(q,j),k),
      unit(blend(q.normal[i],q.normal[j],k)))
    return v
  }
  const quad=(p,q,t,u)=>{
    const v=[p,q,t,u]
    const xyz=f===f.w.root?v.map(o=>o.p):v.map(o=>f.at(...o.p))
    const normal=f===f.w.root?v.map(o=>o.n):v.map(o=>f.dir(o.n))
    f.w.emit(...xyz,M.stone,col,v.map(o=>o.shade),v.flatMap(o=>o.coord),normal)
  }
  let prev
  for(let i=a;i<=b;i++){
    const q=ring[i],s=[along(q,q.rear[2]),along(q,near),along(q,far),along(q,q.level[2])]
    if(prev){
      quad(prev[0],s[0],s[1],prev[1])
      quad(prev[2],s[2],s[3],prev[3])
    }
    points.push(s[1],s[2])
    // Only the two outer stations join an uncut neighbour. A point at
    // the old surface height inside the excavation would become a spike.
    if((i===a||i===b)&&q.scoop[2]>near&&q.scoop[2]<far)points.push(along(q,q.scoop[2]))
    prev=s
  }
  // Irregular polar samples give neighbouring layers related fractures.
  // Vary shear, chip size, the side of the collapse and the exposed shelf.
  const phase=r(0,TAU),skew=r(-.48,.48),tilt=r(-.32,.32),fissure=r()<.258
  const cx=r(.416,.584),cz=r(.415,.585)
  const rx=width*r(.693,.888)*min(cx,1-cx)
  const rz=depth*(fissure?r(.348,.628):r(.688,.922))*min(cz,1-cz)
  const loss=min(r(step?.023:.031,step?.043:.059),min(rx,rz)*r(.47,.69))
  const size=step?17:21
  const lobes=floor(r(2,5)),shift=r(0,TAU),wear=r(.84,1.16)
  // Most hollows on an old flight are worn cups rather than fresh flakes.
  const washed=r()<.66,weather=washed?.31:1,grain=r(.01,.12)
  const ox=x0+width*cx,oz=near+depth*cz
  function surface(x,z){
    let i=a
    while(i<b-1&&ring[i+1].rear[0]<x)i++
    const l=along(ring[i],z),h=along(ring[i+1],z)
    const s=(x-l.p[0])/(h.p[0]-l.p[0])
    return [mix(l.p[1],h.p[1],s),mix(l.shade,h.shade,s)]
  }
  // Loose fines settle to the same datum even where the old slab tilts.
  const floorY=max(y-.0615,surface(ox,oz)[0]-loss)
  function insert(u,v,cut,shade){
    const x=ox+u,z=oz+v,[base,value]=surface(x,z)
    const bed=min(base-loss*.48,floorY)
    const level=mix(base-loss*cut,mix(base,bed,cut),smooth(.34,.91,cut))
    const p=point(x,max(y-.0615,level),z,value*shade)
    p.sum=[0,0,0]
    points.push(p)
    return p
  }
  const inside=points.length
  for(let j=0;j<size;j++){
    const angle=TAU*(j+r(-.14,.14))/size
    const m=cos(angle),n=sin(angle)
    const branch=sin(angle*lobes+phase)
    const fracture=.843+.108*branch+weather*(.077*cos(angle*5-shift)+.045*sin(angle*7+phase)+r(-.024,.024))
    const x=rx*clamp((m+skew*n)*fracture,-1.04,1.04)
    const z=rz*clamp((n+tilt*m)*fracture,-1.04,1.04)
    // The surviving lip is wider on the side that bears the most wear.
    // Keep the contours correlated, with a broad polished transition on
    // old cups and an intermittent light mineral seam on recent flaking.
    const edge=cos(angle-shift)
    const shelf=.745+.062*edge+.035*branch+r(-.038,.038)*weather
    const rim=smooth(-.63,1,edge+.51*branch+r(-.35,.39))
    const chalk=r(-grain,grain)+rim*.196*weather
    insert(x,z,r(-.018,.015),1.008+chalk*.49)
    insert(x*shelf,z*shelf,(washed?.294:.202)+.079*edge+r(-.041,.041),.891+chalk)
    const inner=shelf*(.56+.071*edge+weather*r(-.061,.061))
    insert(x*inner,z*inner,(washed?.705:.797)+r(-.054,.049),wear*((washed?.6:.49)+chalk*.72+rim*.122))
    if(j%2===0)insert(x*inner*.523,z*inner*.551,r(.924,.991),wear*r(.396,.604))
  }
  insert(0,0,1,(washed?r(.53,.62):r(.399,.499))*wear)
  // Tessellate only this bounded patch. Accumulating real area normals
  // softens water-worn stone but retains the broken side of a fresh flake.
  const {triangles:t,halfedges:h}=Delaunator.from(points,p=>p.p[0],p=>p.p[2])
  for(let i=0;i<t.length;i+=3){
    const p=points[t[i]],q=points[t[i+1]],s=points[t[i+2]]
    const n=cross(sub(q.p,p.p),sub(s.p,p.p))
    for(const v of [p,q,s])if(v.sum)v.sum=plus(v.sum,n)
  }
  for(let i=inside;i<points.length;i++){
    const p=points[i],v=unit(p.sum)
    p.n=unit([v[0],max(.34,v[1]),v[2]])
  }
  const next=i=>i%3===2?i-2:i+1
  const face=i=>points[t[i]]
  const done=new Uint8Array(t.length/3)
  for(let i=0;i<t.length;i+=3){
    if(done[i/3])continue
    let j=i
    while(j<i+3&&(h[j]<0||done[floor(h[j]/3)]||h[j]<i))j++
    if(j===i+3)quad(face(i),face(i+2),face(i+1),face(i+1))
    else{
      done[floor(h[j]/3)]=1
      quad(face(j),face(next(next(j))),face(next(j)),face(next(next(h[j]))))
    }
  }
}
