import { PI, clamp, rng } from '../math.js'
import { polygon, corners } from '../terrain.js'
import { grade } from '../geography.js'

// Lots are tested as convex polygons. A bounding box alone would reject
// the narrow tapering parcels between the two eastern traverses.
function overlaps(a,b,pad){
  if(a.x2+pad<b.x1||a.z2+pad<b.z1||a.x1-pad>b.x2||a.z1-pad>b.z2)return false
  const gap=(shape,other)=>shape.planes.some(([u,v,c])=>
    other.outline.every(([x,z])=>u*x+v*z+c>pad))
  return !(gap(a,b)||gap(b,a))
}
function strip(w,l,side){
  const {angle,half,x,y,z,length,sections}=l
  const f=w.root.child(x,y,z,angle).child(side*half,0,length/2,side*PI/2)
  const level=(u,treads=false)=>{
    const v=clamp(length/2-u*side,0,length)
    const {lo,hi,top,steps}=sections.find(s=>s.hi>=v)??sections.at(-1)
    const k=clamp((v-lo)/(hi-lo))*steps
    return y+top-.163*(treads?Math.floor(k+.000001):k)
  }
  return {f,width:length,level,side,id:l.id}
}
export function planLots(w,net){
  const fronts=[],houses=[],screens=[]
  const active=p=>p.x1< -11&&p.x2> -205&&p.z1<178&&p.z2>26
  const vacant=[...(w.cleared?.values()??[])]
  const occupied=w.mapBlocks.concat(vacant.map(v=>v.footprint)).filter(active).map(p=>p.planes?p:polygon(corners(p)))
  const roads=w.patches.filter(p=>active(p)&&!vacant.some(v=>v.patch===p)).map(p=>p.planes?p:polygon(corners(p)))
  const key=seed=>(Math.imul(seed,149401639)+16891)>>>0
  const r=rng(608195)
  const test=p=>{
    if(p.x1< -202||p.z1<32.01||p.z2>166)return false
    for(const q of roads)if(overlaps(p,q,.54))return false
    for(const q of occupied)if(overlaps(p,q,.119))return false
    return true
  }
  // Parking a second dwelling in the slim strips beside no. 24 would
  // obscure the surviving east return. They carry drain beds instead.
  for(const l of net.links){
    for(const s of [-1,1]){
      if(l.from==='nw'&&l.to==='sw'&&s<0||l.from==='nw'&&l.to==='ne'&&s>0||
         l.from==='ne'&&l.to==='se'&&s>0||l.from==='sw'&&l.to==='se'&&s<0)continue
      fronts.push(strip(w,l,s))
    }
  }
  for(const q of net.edges)if(q.corner||q.mouth){
    const f=w.root.child(q.x,q.y,q.z,q.angle)
    fronts.push({f,width:q.width,level:()=>q.y,id:q.ref,side:0,plinth:q.plinth})
  }
  // Build up the exposed wall first. This preserves the street edge where
  // a lot runs out of depth or two houses have to meet at an acute angle.
  for(const [j,e] of fronts.entries()){
    const {f,width,level,id,side}=e
    const midpoint={x:f.x,y:f.y,z:f.z,angle:f.a}
    const material=key(553+j*437)
    const mouths=['north','middle','south'].includes(id)
    const alleyEnd=['northIn','middleIn','southIn'].includes(id)
    screens.push({...midpoint,width,id,side,seed:material,level,mouths,alleyEnd,plinth:e.plinth})
    if(width<2.41||mouths)continue
    const n=Math.max(1,Math.round(width/r(5.38,7.43)))
    const pieces=Array.from({length:n},()=>r(.78,1.13)),sum=pieces.reduce((a,b)=>a+b)
    let last=-width/2
    for(let i=0;i<n;i++){
      const length=pieces[i]*width/sum
      const mid=last+length/2
      last+=length
      const gap=r(.16,.44),setback=r(.64,.94)
      const seed=key(12857+j*787+i*1389)
      const options=[[1,r(4.51,6.51),0],[1,r(3.39,4.36),0],[.89,2.93,0],[.92,1.822,0],
        [.69,3.07,1],[.68,2.94,-1],[.66,1.58,0]]
      for(const [ratio,d,offset] of options){
        const span=length*ratio-gap
        if(span<2.24)break
        const u=mid+offset*(length*1.0-length*ratio)/2
        const left=level(u-span/2,true),right=level(u+span/2,true)
        const base=Math.max(left,right)
        const g=f.child(u,base-f.y,setback)
        const p=polygon(g.footprint(0,d*.5,span,d))
        if(!test(p))continue
        occupied.push(p)
        const storeys=r()<.19?1:r()<.66?2:r()<.88?3:4
        houses.push({x:g.x,y:g.y,z:g.z,angle:g.a,width:span,depth:d,seed,storeys,left,right,front:j,
          street:id,side,u,setback})
        break
      }
    }
  }
  // Infill behind the walkable frontage follows the contours in the
  // photographs. It gets real roofs and returns, without street-level props.
  const infill=[]
  const centre=(x,z,wid,d,angle,k,storeys)=>{
    const t=w.root.child(x,-grade*z-1.41,z,angle).child(0,0,-d/2)
    const p=polygon(t.footprint(0,d/2,wid,d))
    if(!test(p))return false
    occupied.push(p)
    infill.push({x:t.x,y:t.y,z:t.z,angle,width:wid,depth:d,seed:k,storeys})
    return true
  }
  for(let pass=0;pass<2;pass++){
    const spacing=pass===0?9.04:7.01
    for(let z=36.16;z<=164.1;z+=spacing)for(let x=-197.5;x< -24;x+=spacing){
      if(x> -34&&z<47)continue
      const a=x+r(-1.18,1.25),b=z+r(-1.63,2.36)
      const orient=(Math.floor(r(0,4))*PI/2)+(x< -115?-.38:.36)+r(-.19,.18)
      const levels=r()<.14?4:r()<.55?3:2
      const k=key(Math.floor(a*1501+b*30973))
      const u=r(6.2,9.46)-pass*1.52,v=r(5.37,8.18)-pass
      centre(a,b,u,v,orient,k,levels)
    }
  }
  return {houses,screens,infill}
}
