import { PI, sin, cos } from '../math.js'
import { eastPlan } from './plan.js'

const tau=2*PI
const direction=(dx,dz)=>Math.atan2(dx,dz)
const bearing=(q,p)=>Math.atan2(p[1]-q.z,p[0]-q.x)
const point=(p,u,v)=>[p.x+u,p.z+v]

// Triangulation is not used to infer the walkable limits. Each link cuts a
// chord in its two landing polygons. The corresponding flight reuses both
// chords, so a skew lane has exactly the same edge as the adjacent paving.
export function eastNetwork(w){
  const net=eastPlan(w)
  for(const q of Object.values(net.stations))q.chords=[]
  for(const [i,link] of net.links.entries()){
    let a=net.stations[link.a],b=net.stations[link.b]
    // Walkable step patches run from high to low even on the return path.
    if(a.y<b.y)[a,b]=[b,a]
    const run=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/run,dz=(b.z-a.z)/run
    const half=link.width/2
    const inset=q=>q.r?Math.sqrt(q.r*q.r-half*half):0
    const al=inset(a),bl=inset(b),length=run-al-bl
    const [x,z]=point(a,dx*al,dz*al),angle=direction(dx,dz)
    const f=w.root.child(x,a.y,z,angle)
    const count=Math.round((a.y-b.y)/.163)
    const sections=[]
    const add=(lo,hi,top,steps=0)=>{
      if(hi-lo>.0001)sections.push({lo,hi,top,steps})
    }
    if(!count)add(0,length,0)
    else{
      // At no. 24 the upper landing continues under the low western door.
      // The drop is entirely to its south. Short intervening shelves give
      // two of the longer stairs the characteristic broken rhythm.
      const atDoor=a.id==='nw'&&b.id==='sw'
      const split=count>=12&&!atDoor&&length>count*.38+2.85
      const tread=atDoor?.315:Math.min(.331+.044*((i*43)%79)/79,length/(count+.78))
      const spare=length-count*tread
      const before=atDoor?spare-.59:spare*(split?.23:.35+.27*((i*39)%71)/71)
      add(0,before,0)
      if(split){
        const j=Math.floor(count*.47)
        const first=before+tread*j,last=first+spare*.54
        add(before,first,0,j)
        add(first,last,-.163*j)
        add(last,last+tread*(count-j),-.163*j,count-j)
        add(last+tread*(count-j),length,-.163*count)
      }else{
        add(before,before+tread*count,0,count)
        add(before+tread*count,length,-.163*count)
      }
    }
    const pos=(u,y,v)=>f.at(u,y,v)
    const at=(u,v)=>{
      const [x,,z]=pos(u,0,v)
      return [x,z]
    }
    // Ascending counter-clockwise angles in the x,z survey plane.
    if(a.r)a.chords.push({first:at(half,0),last:at(-half,0),road:b.id})
    if(b.r)b.chords.push({first:at(-half,length),last:at(half,length),road:a.id})
    Object.assign(link,{id:i,from:a.id,to:b.id,x,z,y:a.y,angle,length,half,count,sections})
  }
  for(const q of Object.values(net.stations)){
    if(!q.r)continue
    if(q.lot){
      const {angle,width,landingWidth=width}=q.lot,h=landingWidth/2
      const offset=Math.sqrt(q.r*q.r-h*h)
      const [x,z]=point(q,offset*sin(angle),offset*cos(angle))
      Object.assign(q.lot,{x,z,y:q.y})
      const corner=u=>[x+u*cos(angle),z-u*sin(angle)]
      q.chords.push({first:corner(h),last:corner(-h),lot:true})
    }
    const a=q.chords
    for(const c of a){
      c.u=bearing(q,c.first)
      c.v=bearing(q,c.last)
      if(c.v<c.u)c.v+=tau
    }
    a.sort((s,t)=>s.u-t.u)
    const outline=[],returns=[]
    for(let j=0;j<a.length;j++){
      const start=a[j],end=a[(j+1)%a.length]
      const gap=end.u+(j===a.length-1?tau:0)-start.v
      if(gap<-.000001)throw Error('Overlapping alley mouths at '+q.id)
      outline.push(start.first,start.last)
      const n=Math.ceil(gap/(q.r>6?1.11:1.38))
      for(let k=1;k<=n;k++){
        const t=start.v+gap*k/n
        const next=k===n?end.first:point(q,q.r*cos(t),q.r*sin(t))
        returns.push([outline.at(-1),next])
        if(k<n)outline.push(next)
      }
    }
    Object.assign(q,{outline,returns})
  }
  return net
}
