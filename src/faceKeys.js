import { World } from './world.js'
import { anatomy, buildFace, blinkLayer } from './humanFace.js'
import { lipLine } from './portraitMouth.js'
import { abs, clamp, cos, mix, sin, smooth, stride } from './math.js'

// Named facial shape keys. Each one rebuilds the visitor's own face with
// offsets to the resting traits (millimetres or trait units), so every key
// follows the same landmarks, lids and lip margins as the neutral mesh.
// `jaw` adds a rotation of the mandible about the condyles in radians.
export const faceKeys=[
  // Zygomaticus with the cheek raiser: corners up and back, fuller cheeks,
  // a deeper nasolabial fold and the lower lid pushed up. The cheeks rise
  // through their own height rather than a stronger pull: past about .5 the
  // pull cuts the fold more sharply than the skull grid can follow.
  {name:'smile',traits:{smile:5.4,pull:.4,lipWidth:2.2,expression:.35,cheekHeight:1.6},lids:.1},
  // The lower lip, chin and the floor of the mouth follow the mandible.
  {name:'jawOpen',traits:{parted:.55,lipHeight:-.06},jaw:.118},
  // Frontalis lifts the brows with their soft tissue and uncovers the lid.
  {name:'browRaise',traits:{browRaise:3.4,brow:1.35,relaxed:.13,hood:-.24,upperFold:.24,fullness:-.18}},
  // Corrugator: the medial brows draw down and together over the glabella.
  {name:'browKnit',traits:{knit:1.3},lids:.06},
  // Depressor anguli oris.
  {name:'mouthDown',traits:{smile:-3.4,pull:-.25}},
  // Orbicularis presses the vermilion together and rolls it inwards.
  {name:'lipsPress',traits:{parted:-1.6,restGap:-1,lipHeight:-.2,pout:.55}},
  // Lid tightener with a little cheek raise, as against glare or effort.
  // `lids` also closes the separate lid layer part way at close range.
  {name:'squint',traits:{relaxed:-.24,tired:.34,cheekHeight:2.3,pull:.12},lids:.3},
  // Rounded lips for o, u and w.
  {name:'pucker',traits:{lipWidth:-4.4,pout:2.1,lipVolume:.55}},
  // Risorius and platysma: the lips pulled flat and wide, as for i or strain.
  {name:'stretch',traits:{lipWidth:2.7,smile:-.5,pull:.22,lipHeight:-.08}}
]
export const keyNames=faceKeys.map(k=>k.name)

// Keep moves of a hundredth of a millimetre and normal changes of a tenth
// of a degree. Anything smaller is under a pixel even in a 4K close-up.
const posEps=1e-5,normEps=1.5e-3

function capture(make,size){
  const w=new World(813),chunk=w.cell(0,0)
  chunk.buffer=new Float32Array(size*stride)
  w.cell=()=>chunk
  make(w.root)
  return chunk.buffer.subarray(0,chunk.n)
}

// Mandibular weight in millimetres. The lower lip turns with the jaw while
// the upper lip stays on the maxilla. Beyond the corners the boundary runs
// down towards the jaw angle over a widening band of stretching cheek.
function mandible(h,x,y,z){
  const d=abs(x),width=h.lipWidth
  let line,band
  if(d<=width){
    const a=x/width
    line=lipLine(h,a)
    band=.1+.55*smooth(.62,1,abs(a))
  }else{
    const e=d-width
    line=lipLine(h,x<0?-1:1)-.42*e
    band=.65+.38*e
  }
  return smooth(line+band,line-band,y)
}
// `probe` is the same face with a slightly wider lip gap. Every row of the
// lips and of the mouth lining in one column shares its x. In the probe
// the rows that hang from the upper lip rise, those that ride on the lower
// lip sink and the rows dividing the opening between them move in
// proportion. That proportion is each row's share of the jaw's motion, so
// the sorting needs neither the exact lip line nor the lining's layout.
// The skin does not move with the gap and follows the mandible.
function openJaw(buffer,probe,h,angle){
  const bits=new Uint32Array(buffer.buffer,buffer.byteOffset,buffer.length)
  const columns=new Map()
  for(let k=0;k<buffer.length;k+=stride){
    const d=probe[k+1]-buffer[k+1]
    if(d===0)continue
    const c=columns.get(bits[k])
    if(!c)columns.set(bits[k],[d,d])
    else if(d>c[0])c[0]=d
    else if(d<c[1])c[1]=d
  }
  // Rotate about the condyles, just in front of and below the ear canal.
  const py=-.021,pz=.004
  for(let k=0;k<buffer.length;k+=stride){
    const x=buffer[k]*1000,y=buffer[k+1]*1000,z=buffer[k+2]*1000
    const d=probe[k+1]-buffer[k+1],c=d===0?null:columns.get(bits[k])
    const open=c?c[0]-c[1]:0
    // Trust a column once it opens by about 30 microns. Towards the corners
    // the lips thin out and the boundary in the skin takes over.
    const sure=clamp(open*3e4),share=open>0?(c[0]-d)/open:0
    // The skin under the lips spans the opening once the jaw drops. It
    // sinks into the oral cavity behind the lining, which stays in front.
    // Only skin that the vermilion covers at rest takes part.
    const u=x/h.lipWidth
    if(abs(u)<1&&sure<1){
      const t=(y-lipLine(h,u))/1.5
      buffer[k+2]-=.0035*(1-sure)*(1-smooth(.68,.94,abs(u)))*Math.exp(-t*t)
    }
    // The modiolus holds each corner, so the opening becomes a lens
    // rather than a box: the lower lip follows the jaw fully only at the
    // middle.
    const ex=(abs(x)-h.lipWidth)/(.42*h.lipWidth),ey=(y-lipLine(h,x<0?-1:1))/7
    const w=mix(mandible(h,x,y,z),share,sure)*smooth(-12,14,z)*(1-.95*Math.exp(-ex*ex-ey*ey))
    if(w<=0)continue
    const a=angle*w,co=cos(a),si=sin(a)
    const dy=buffer[k+1]-py,dz=buffer[k+2]-pz
    buffer[k+1]=py+dy*co-dz*si
    buffer[k+2]=pz+dy*si+dz*co
    const ny=buffer[k+4],nz=buffer[k+5]
    buffer[k+4]=ny*co-nz*si
    buffer[k+5]=ny*si+nz*co
  }
}

// Store each moving vertex once. Vertices with identical rest position,
// normal and every delta share a record. Quad corners of one grid point
// always do, and that is what the rig's own deduplication relies upon.
function pack(rest,shapes){
  const n=rest.length/stride,K=shapes.length,span=K*6
  const dense=new Float32Array(n*span)
  const moving=new Uint8Array(n)
  let count=0
  for(let i=0;i<n;i++){
    const k=i*stride
    for(let j=0;j<K;j++){
      const s=shapes[j],o=i*span+j*6
      let big=false
      for(let c=0;c<6;c++){
        const d=s[k+c]-rest[k+c]
        dense[o+c]=d
        if(abs(d)>(c<3?posEps:normEps))big=true
      }
      if(!big)dense.fill(0,o,o+6)
      else moving[i]=1
    }
    count+=moving[i]
  }
  const bits=new Uint32Array(rest.buffer,rest.byteOffset,rest.length)
  const table=new Int32Array(2**Math.ceil(Math.log2(count*2+2))).fill(-1)
  const mask=table.length-1
  const slot=new Int32Array(n).fill(-1)
  const owner=[]
  let records=0
  const same=(i,q)=>{
    const a=i*stride,b=q*stride
    for(let c=0;c<6;c++)if(bits[a+c]!==bits[b+c])return false
    for(let c=0;c<span;c++)if(dense[i*span+c]!==dense[q*span+c])return false
    return true
  }
  for(let i=0;i<n;i++){
    if(!moving[i])continue
    const k=i*stride
    let hash=Math.imul(bits[k],31)^Math.imul(bits[k+1],73)^Math.imul(bits[k+2],107)^Math.imul(bits[k+4],131)
    hash=(hash^(hash>>>15))&mask
    while(table[hash]>=0&&!same(i,table[hash]))hash=(hash+1)&mask
    if(table[hash]>=0){slot[i]=slot[table[hash]];continue}
    table[hash]=i
    slot[i]=records++
    owner.push(i)
  }
  const delta=new Float32Array(records*span)
  for(let r=0;r<records;r++)delta.set(dense.subarray(owner[r]*span,owner[r]*span+span),r*span)
  // A few rest samples confirm that the keys belong to the same mesh.
  const probe=Int32Array.from({length:9},(_,j)=>Math.floor(j*(n-1)/8))
  const values=new Float32Array(probe.length*6)
  probe.forEach((i,j)=>values.set(rest.subarray(i*stride,i*stride+6),j*6))
  return {count:n,keys:K,slot,delta,probe,values}
}

// Rebuild the face prefix of the head part, and the separate lid layer at
// the closest detail level, once for each key. Nothing here touches the
// rig, so the work can run in the mesh worker.
export function faceShapes(person,lod,keys=faceKeys){
  if(lod>1||person.variant==null)return null
  const size=lod===0?56000:12000
  const face=p=>capture(f=>buildFace(f,p,lod),size)
  const shapes=keys.map(key=>{
    const p={...person,faceKey:key.traits}
    const buffer=face(p)
    if(key.jaw){
      const wider=face({...person,faceKey:{...key.traits,parted:(key.traits.parted??0)+.3}})
      openJaw(buffer,wider,anatomy(p),key.jaw)
    }
    return buffer
  })
  const result={head:pack(face(person),shapes)}
  if(lod===0){
    const lids=(p,closed=0)=>capture(f=>blinkLayer(f,p,closed),9000)
    // The closing lids travel as one more delta. The CPU mixes the stored
    // target as before, while the compute kernel reads both from one record.
    const targets=keys.map(key=>lids({...person,faceKey:key.traits},key.lids??0))
    targets.push(lids(person,1))
    result.lids={...pack(lids(person),targets),keys:keys.length,blink:true}
  }
  result.names=keys.map(k=>k.name)
  return result
}

// Attach keys built elsewhere to a rig, after confirming the vertex layout.
// The rig's skinning shares results between identical vertices. Split any
// pair whose keyed motion differs.
export function attachKeys(rig,shapes){
  if(!shapes)return false
  const parts=[]
  for(const name of ['head','lids']){
    const s=shapes[name]
    if(!s)continue
    const part=rig.parts.find(p=>p.name===name)
    if(!part||part.from+s.count*stride>part.to)return false
    const rest=rig.rest
    for(let j=0;j<s.probe.length;j++){
      const k=part.from+s.probe[j]*stride
      for(let c=0;c<6;c++)if(Math.fround(rest[k+c])!==s.values[j*6+c])return false
    }
    parts.push([part,s])
  }
  for(const [part,s] of parts){
    part.keys=s
    const first=part.from/stride,end=part.to/stride
    const slotOf=v=>v-first<s.count?s.slot[v-first]:-1
    for(let v=first;v<end;v++){
      const q=rig.shared[v]
      if(q>=0&&slotOf(q/stride)!==slotOf(v))rig.shared[v]=-1
    }
  }
  rig.keys=shapes
  return true
}

export function keyBuffers(shapes){
  const list=[]
  for(const name of ['head','lids'])if(shapes?.[name]){
    const s=shapes[name]
    list.push(s.slot.buffer,s.delta.buffer,s.probe.buffer,s.values.buffer)
  }
  return list
}
