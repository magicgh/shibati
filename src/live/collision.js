import {blocked,region,surfaceHeight} from '../terrain.js'
import {clamp,stride} from '../math.js'
import {deckHeight,stepHeight} from './support.js'

// Test the volume swept by a standing pedestrian, relative to the pavement
// at each sample. The broad phase runs once, only over newly drawn faces.
// A wall of an arch and the passage underneath must remain distinct.
const cell=1/16, ankle=.012,head=1.82
const {max,min,abs,floor}=Math
function floorAt(w,x,z){
  return surfaceHeight(region(w,x,z),x,z,true)
}
function touches(w,x,z,lo,hi){
  const y=floorAt(w,x,z)
  return hi>y+ankle&&lo<y+head
}
function checked(a){
  return [a.x1,a.z1,a.x2,a.z2].every(Number.isFinite)&&a.x1<=a.x2&&a.z1<=a.z2&&
    a.x2-a.x1<160&&a.z2-a.z1<160&&max(abs(a.x1),abs(a.z1),abs(a.x2),abs(a.z2))<2000
}
// Clip one triangle to a slab, keeping its projected vertices in order.
// For the static scan the slab is a row in Z. For moving parts it is the
// height between ankle and head at the actual pedestrian position.
function slice(b,a,c,d,axis,u,v,lo,hi,out){
  out.length=0
  let p=a,q=c
  for(let j=0;j<3;j++){
    const from=b[p+axis],delta=b[q+axis]-from,x=b[p+u],y=b[p+v]
    if(from>=lo&&from<=hi)out.push(x,y)
    if(delta)for(let i=0;i<2;i++){
      const edge=(delta>0)===(i===0)?lo:hi
      const t=(edge-from)/delta
      if(t>0&&t<1)out.push(x+t*(b[q+u]-x),y+t*(b[q+v]-y))
    }
    p=q;q=j?a:d
  }
}

export function contactScan(w){
  const rows=new Map()
  let left=Infinity,right=-Infinity,front=Infinity,back=-Infinity
  let nodes=0,probes=0
  function add(i,j,lo,hi,x,z){
    let row=rows.get(j)
    if(row?.has(i))return
    if(++probes>1800000)throw Error('detail')
    if(!touches(w,x,z,lo,hi))return
    if(!row)rows.set(j,row=new Set())
    row.add(i)
    if(++nodes>65000)throw Error('detail')
  }
  // Slice one triangle into narrow strips, retaining the actual height
  // range of the clipped vertices. Even an edge-on sheet has thickness.
  function triangle(b,a,c,d){
    const z0=min(b[a+2],b[c+2],b[d+2]),z1=max(b[a+2],b[c+2],b[d+2])
    if(!Number.isFinite(z0+z1)||abs(z0)>2000||abs(z1)>2000||z1-z0>128)throw Error('collision')
    const low=floor(z0/cell),high=floor(z1/cell)
    const strip=[]
    for(let j=low;j<=high;j++){
      slice(b,a,c,d,2,0,1,j*cell,(j+1)*cell,strip)
      let l=Infinity,r=-Infinity,bottom=Infinity,top=-Infinity
      for(let k=0;k<strip.length;k+=2){
        l=min(l,strip[k]);r=max(r,strip[k])
        bottom=min(bottom,strip[k+1]);top=max(top,strip[k+1])
      }
      if(!Number.isFinite(l+r+bottom+top)||abs(l)>2000||abs(r)>2000||r-l>128)throw Error('collision')
      left=min(left,l);right=max(right,r);front=min(front,z0);back=max(back,z1)
      // Stay on the actual tread when a small object lies between the
      // stair edge and the centre of a scan cell.
      const z=clamp((j+.5)*cell,z0,z1)
      const first=floor(l/cell),last=floor(r/cell)
      for(let i=first;i<=last;i++){
        const x=clamp((i+.5)*cell,l,r)
        if(first===last||top===bottom){add(i,j,bottom,top,x,z);continue}
        // An inclined beam can be low at one end and clear at the other.
        // Keep only the heights inside this column of the row.
        let lo=Infinity,hi=-Infinity
        const from=i*cell,to=from+cell
        for(let p=0,q=strip.length-2;p<strip.length;q=p,p+=2){
          const a=strip[p]<=strip[q]?p:q,b=a===p?q:p
          if(strip[a]>to||strip[b]<from)continue
          const y=strip[a+1],h=strip[b+1],slope=(h-y)/(strip[b]-strip[a]||1)
          const u=y+max(0,from-strip[a])*slope,v=h-max(0,strip[b]-to)*slope
          lo=min(lo,u,v);hi=max(hi,u,v)
        }
        add(i,j,lo,hi,x,z)
      }
    }
  }
  function inspect(g,start=0){
    for(let k=start;k<g.n;k+=stride*4){
      triangle(g.buffer,k,k+stride,k+stride*2)
      triangle(g.buffer,k,k+stride*2,k+stride*3)
    }
  }
  // Existing street barriers can cover a cell without being revalidated.
  function finish(solids,cover){
    if(solids.length>4000||!solids.every(checked))throw Error('collision')
    const manual={solids:cover?cover.concat(solids):solids},boxes=[],ends=new Map()
    for(const [j,row] of [...rows].sort(([a],[b])=>a-b)){
      const z1=j*cell,z2=z1+cell
      // Keep intentional, precise hand-authored footprints. Repair a
      // missing barrier or a partial one with merged scanline rectangles.
      const list=[...row].filter(i=>!blocked(manual,(i+.5)*cell,z1+cell/2,.049)).sort((a,b)=>a-b)
      for(let k=0;k<list.length;k++){
        const first=list[k]
        while(k+1<list.length&&list[k+1]===list[k]+1)k++
        const end=list[k]+1,key=first+':'+end
        const prev=ends.get(key)
        if(prev?.z2===z1)prev.z2=z2
        else{
          const box={x1:first*cell,x2:end*cell,z1,z2}
          ends.set(key,box)
          boxes.push(box)
        }
      }
    }
    if(boxes.length>4096)throw Error('detail')
    for(const box of boxes){
      box.x1=max(left,box.x1);box.x2=min(right,box.x2)
      box.z1=max(front,box.z1);box.z2=min(back,box.z2)
    }
    solids.push(...boxes)
    if(cover)manual.solids.push(...boxes)
    for(const [j,row] of rows)for(const i of row){
      if(!blocked(manual,(i+.5)*cell,(j+.5)*cell,.053))throw Error('collision')
    }
    return {contacts:nodes,generated:boxes.length}
  }
  return {inspect,finish}
}

// A clipped triangle projects to a convex polygon, segment or point.
// Use actual edge distances for rounded clearance at corners and keep
// disconnected pieces separate, even when they share a single pivot.
function distance(points,x,z){
  let positive=false,negative=false,best=Infinity
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const u=x-points[j],v=z-points[j+1]
    const a=points[i]-points[j],b=points[i+1]-points[j+1]
    const cross=u*b-v*a
    if(cross>0)positive=true
    if(cross<0)negative=true
    const t=max(0,min(1,(u*a+v*b)/(a*a+b*b||1)))
    best=min(best,(u-t*a)**2+(v-t*b)**2)
  }
  return positive!==negative?0:best
}

// Keep adjacent faces in small runs. The bounds come from the same pass
// that gathers the moving envelope, and stay valid for this posed buffer.
const run=16*4*stride
const intervals=new WeakMap()
function nearbyFaces(world,part,group,ranges,x,z,ride,limit){
  const b=group.buffer,d=part.carrier
  const ground=floorAt(world,x,z)
  const floor=ride?max(ground,deckHeight(ride,x,z)):ground
  const top=d&&deckHeight(d,x,z)
  const aboard=d&&(d===ride||top<=floor+stepHeight)
  const y=aboard?max(top,floor):floor
  const lo=y+ankle,hi=y+head,points=[]
  let best=limit
  for(let start=0,i=0;start<group.n;start+=run,i+=6){
    if(ranges){
      if(ranges[i+5]<=lo||ranges[i+4]>=hi)continue
      const u=max(0,ranges[i]-x,x-ranges[i+1]),v=max(0,ranges[i+2]-z,z-ranges[i+3])
      if(u*u+v*v>=best)continue
    }
    const end=min(start+run,group.n)
    for(let k=start;k<end;k+=4*stride){
      const a=k+stride,c=k+2*stride,e=k+3*stride
      if(aboard&&max(part.raw[k+1],part.raw[a+1],part.raw[c+1],part.raw[e+1])<=d.top+ankle)continue
      if(max(b[k+1],b[a+1],b[c+1],b[e+1])<=lo||min(b[k+1],b[a+1],b[c+1],b[e+1])>=hi)continue
      slice(b,k,a,c,1,0,2,lo,hi,points)
      best=min(best,distance(points,x,z))
      if(!best||Number.isFinite(limit)&&best<limit)return best
      slice(b,k,c,e,1,0,2,lo,hi,points)
      best=min(best,distance(points,x,z))
      if(!best||Number.isFinite(limit)&&best<limit)return best
    }
  }
  return best
}

// Dynamic bounds follow the rendered transform. Never leave a permanent
// obstacle behind a moving part, or a barrier below an overhead lamp.
export function movingFootprint(world,part,group){
  if(part.tread)return
  const b=group.buffer
  let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity,lo=Infinity,hi=-Infinity
  let ranges=intervals.get(group)
  if(!ranges&&group.n>run){
    ranges=new Float32Array(Math.ceil(group.n/run)*6)
    intervals.set(group,ranges)
  }
  for(let j=0,i=0;j<group.n;j+=run,i+=6){
    const end=min(j+run,group.n)
    let l=Infinity,r=-Infinity,f=Infinity,h=-Infinity,u=Infinity,v=-Infinity
    for(let k=j;k<end;k+=stride){
      l=min(l,b[k]);r=max(r,b[k]);f=min(f,b[k+2]);h=max(h,b[k+2])
      u=min(u,b[k+1]);v=max(v,b[k+1])
    }
    x1=min(x1,l);x2=max(x2,r);z1=min(z1,f);z2=max(z2,h);lo=min(lo,u);hi=max(hi,v)
    if(ranges){
      ranges[i]=l;ranges[i+1]=r;ranges[i+2]=f;ranges[i+3]=h;ranges[i+4]=u;ranges[i+5]=v
    }
  }
  if(![x1,x2,z1,z2,lo,hi].every(Number.isFinite))throw Error('collision')
  const x=(x1+x2)/2,z=(z1+z2)/2
  if(!part.carrier&&!world.carriers?.length&&!touches(world,x,z,lo,hi)&&!touches(world,x1,z1,lo,hi)&&!touches(world,x2,z2,lo,hi)
    &&!touches(world,x1,z2,lo,hi)&&!touches(world,x2,z1,lo,hi))return
  const deck=part.carrier,frame=deck?.frame
  return {x1,x2,z1,z2,contactDistance(x,z,ride,limit){
    // Supports advance before the display mesh does. During this transfer
    // a rigid part carries its riders along with its rails. Belt passengers
    // also move relative to the surface, so the rails still apply.
    if(deck&&ride===deck&&frame!==deck.frame&&!deck.beltX&&!deck.beltZ)return Infinity
    return nearbyFaces(world,part,group,ranges,x,z,ride,limit)
  }}
}

// A change to an existing street module rebuilds the whole district, which
// is deterministic. Faces absent from the original street are exactly the
// geometry that the change added or moved, whatever code emitted them.
const bits=new Float32Array(1),word=new Uint32Array(bits.buffer)
function positions(g){
  const packed=g.packed?.xyzuv
  const data=packed??g.buffer,step=packed?6:stride
  return data&&data.length>=g.n/stride*step?{data,step}:null
}
function faceHash(data,at,step){
  let h=2166136261
  for(let j=0;j<4;j++)for(let a=0;a<3;a++){
    bits[0]=data[at+j*step+a]
    h=Math.imul(h^word[0],16777619)
  }
  return h>>>0
}
function hashes(groups){
  const list=[],sums=new Map()
  for(const g of groups){
    const source=positions(g)
    if(!source)continue
    const n=g.n/(4*stride),values=new Uint32Array(n),key=g.lod+'/'+g.x+'/'+g.z
    let sum=sums.get(key)??0
    for(let f=0;f<n;f++){
      values[f]=faceHash(source.data,f*4*source.step,source.step)
      sum=(sum+values[f])>>>0
    }
    sums.set(key,sum)
    list.push({key,values,...source})
  }
  return {list,sums}
}
export function faceTable(groups){
  const {list,sums}=hashes(groups)
  const faces=new Uint32Array(list.reduce((n,g)=>n+g.values.length,0))
  let m=0
  for(const {values} of list){faces.set(values,m);m+=values.length}
  return {faces:faces.sort(),batches:sums}
}
function listed(sorted,h){
  let lo=0,hi=sorted.length
  while(lo<hi){
    const mid=(lo+hi)>>>1
    if(sorted[mid]<h)lo=mid+1
    else hi=mid
  }
  return sorted[lo]===h
}
export function editedContacts(world,table,limit=60000){
  const {list,sums}=hashes(world.groups.slice(0,world.staticCount??world.groups.length))
  const found=[]
  for(const {key,values,data,step} of list){
    if(table.batches.get(key)===sums.get(key))continue
    for(let f=0;f<values.length;f++){
      if(listed(table.faces,values[f]))continue
      if(found.length>=limit)return null
      found.push(data,f*4*step,step)
    }
  }
  if(!found.length)return []
  const buffer=new Float32Array(found.length/3*4*stride)
  for(let i=0,k=0;i<found.length;i+=3,k+=4*stride){
    const data=found[i],at=found[i+1],step=found[i+2]
    for(let j=0;j<4;j++)for(let a=0;a<3;a++)buffer[k+j*stride+a]=data[at+j*step+a]
  }
  const scan=contactScan(world),boxes=[]
  scan.inspect({buffer,n:buffer.length})
  scan.finish(boxes,world.solids)
  return boxes
}
