import Delaunator from 'delaunator'
import {M,TAU,abs,blend,clamp,cos,cross,floor,max,min,mix,plus,rng,scales,sin,sub,unit} from './math.js'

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
    if(q.scoop[2]>near+.003&&q.scoop[2]<far-.003)points.push(along(q,q.scoop[2]))
    prev=s
  }
  // Irregular polar samples give neighbouring layers related fractures.
  // Vary shear, chip size, the side of the collapse and the exposed shelf.
  const phase=r(0,TAU),skew=r(-.54,.54),tilt=r(-.38,.38),fissure=r()<.31
  const cx=r(.416,.584),cz=r(.415,.585)
  const rx=width*r(.693,.888)*min(cx,1-cx)
  const rz=depth*(fissure?r(.348,.628):r(.688,.922))*min(cz,1-cz)
  const loss=min(r(step?.023:.031,step?.043:.059),min(rx,rz)*r(.47,.69))
  const size=step?19:23
  const lobes=floor(r(2,5)),shift=r(0,TAU),wear=r(.74,1.16)
  function insert(u,v,cut,shade){
    const x=x0+width*cx+u,z=near+depth*cz+v
    let i=a
    while(i<b-1&&ring[i+1].rear[0]<x)i++
    const l=along(ring[i],z),h=along(ring[i+1],z)
    const s=(x-l.p[0])/(h.p[0]-l.p[0])
    const base=mix(l.p[1],h.p[1],s)
    const p=point(x,max(y-.0615,base-cut),z,mix(l.shade,h.shade,s)*shade)
    p.sum=[0,0,0]
    points.push(p)
    return p
  }
  const inside=points.length
  for(let j=0;j<size;j++){
    const angle=TAU*(j+r(-.18,.18))/size
    const m=cos(angle),n=sin(angle)
    const branch=sin(angle*lobes+phase)
    const fracture=.792+.129*branch+.109*cos(angle*5-shift)+.067*sin(angle*7+phase)+r(-.047,.047)
    const x=rx*clamp((m+skew*n)*fracture,-1.04,1.04)
    const z=rz*clamp((n+tilt*m)*fracture,-1.04,1.04)
    const shelf=clamp(.72+.115*branch+r(-.089,.087),.55,.893)
    const flicker=clamp(.58*cos(angle-shift)+.39*branch+r(-.31,.53))
    const pen=.45+.52*flicker
    insert(x,z,r(-.0015,.0012),.963+flicker*.29)
    insert(x*shelf,z*shelf,loss*r(.129,.32),wear*(.774+pen*.187))
    const inner=shelf*r(.57,.848)
    insert(x*inner,z*inner,loss*r(.73,.935),wear*(.307+.266*flicker))
    if(j%2===0)insert(x*inner*.534,z*inner*.578,loss*r(.884,1.037),r(.331,.553)*wear)
  }
  insert(0,0,loss,r(.347,.472)*wear)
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
