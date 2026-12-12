import { M, stride, floor, max, min, clamp, exp } from './math.js'
import { inside, surfaceHeight } from './terrain.js'

// Quarter-millimetre buckets keep shallow tool marks in the flood map.
const units=4000
const EMPTY=-2147483648

// Reuse the queue storage to discard roofs, thresholds and the subbase
// visible between flagstones. Open joints are outlets, not deep reservoirs.
function streetHeights(world,grid,width,height,x0,z0,sx,sz){
  grid.fill(EMPTY)
  for(const p of world.patches){
    const xl=max(1,Math.ceil((p.x1-x0)*sx-.5)),xr=min(width-2,floor((p.x2-x0)*sx-.5))
    const zl=max(1,Math.ceil((p.z1-z0)*sz-.5)),zr=min(height-2,floor((p.z2-z0)*sz-.5))
    for(let row=zl;row<=zr;row++){
      const z=z0+(row+.5)/sz
      for(let col=xl;col<=xr;col++){
        const k=row*width+col,x=x0+(col+.5)/sx
        if(grid[k]!==EMPTY||!inside(p,x,z))continue
        grid[k]=Math.round(surfaceHeight(p,x,z,true)*units)
      }
    }
  }
}

// Rasterise only walkable stone. Water spills from a tread over its actual
// broken nose, or into a lower joint. Coordinates and heights are in metres.
// A bucket queue makes the flood linear in the occupied area.
export function basins(world,width,height,rect){
  const {x0,z0,w,h}=rect
  const sx=width/w,sz=height/h
  const n=width*height,bed=new Int32Array(n),next=new Int32Array(n)
  const mapped=world.patches?.length>0
  if(mapped)streetHeights(world,next,width,height,x0,z0,sx,sz)
  bed.fill(EMPTY)
  const water=new Uint8Array(n*2)
  let lo=Infinity,hi=-Infinity
  for(const g of world.groups){
    if(g.lod!==0)continue
    const v=g.buffer
    for(let i=0;i<v.length;i+=4*stride){
      if(v[i+8]!==M.stone)continue
      const x=(v[i]-x0)*sx-.5,z=(v[i+2]-z0)*sz-.5
      const y=v[i+1]
      for(let j=1;j<=2;j++){
        const a=i+j*stride,b=a+stride
        const U=(v[a]-v[i])*sx,V=(v[a+2]-v[i+2])*sz
        const A=(v[b]-v[i])*sx,B=(v[b+2]-v[i+2])*sz
        const area=U*B-A*V
        if(Math.abs(area)<.0001)continue
        const xl=max(1,Math.ceil(x+min(0,U,A))),xr=min(width-2,floor(x+max(0,U,A)))
        const zl=max(1,Math.ceil(z+min(0,V,B))),zr=min(height-2,floor(z+max(0,V,B)))
        const d1=v[a+1]-y,d2=v[b+1]-y
        for(let row=zl;row<=zr;row++)for(let col=xl;col<=xr;col++){
          const u=((col-x)*B-(row-z)*A)/area,t=((row-z)*U-(col-x)*V)/area
          if(u<0||t<0||u+t>1)continue
          const k=row*width+col
          const level=Math.round((y+u*d1+t*d2)*units)
          if(mapped&&(level>next[k]+.014*units||level<next[k]-.065*units))continue
          if(level>bed[k]){bed[k]=level;lo=min(lo,level);hi=max(hi,level)}
        }
      }
    }
  }
  if(lo===Infinity)return water
  if(mapped)next.fill(0)
  const head=new Int32Array(hi-lo+1)
  const insert=(k,h)=>{
    next[k]=head[h-lo]||-1
    head[h-lo]=k
  }
  const adj=[1,-1,width,-width]
  for(let i=width+1;i<n-width-1;i++){
    if(bed[i]===EMPTY)continue
    // Only exposed drains seed the flood. No flow is permitted through walls.
    for(const d of adj)if(bed[i+d]===EMPTY){insert(i,bed[i]);break}
  }
  for(let h=lo;h<=hi;h++){
    while(head[h-lo]>0){
      const i=head[h-lo]
      head[h-lo]=next[i]
      for(const d of adj){
        const k=i+d
        if(bed[k]===EMPTY||next[k])continue
        insert(k,max(h,bed[k]))
        water[k*2]=clamp(Math.round((h-bed[k])*3.5),0,255)
      }
    }
  }
  for(let i=0;i<n;i++)if(bed[i]!==EMPTY){
    // A 254 mm period keeps opposite sides of a 163 mm riser distinct.
    const mm=Math.round(bed[i]*.25)
    water[2*i+1]=1+((mm%254)+254)%254
  }
  return water
}

export function wetPoint(contact,x,z,nominal){
  if(!contact?.water)return {y:nominal,bowl:0}
  const {width,height,water,rect:{x0,z0,w,h}}=contact
  const u=(x-x0)*width/w-.5,v=(z-z0)*height/h-.5
  const col=floor(u),row=floor(v)
  if(col<0||col>=width-1||row<0||row>=height-1)return {y:nominal,bowl:0}
  // Match the GPU's linear sampler without averaging across a step edge.
  let y=0,bowl=0,weight=0
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const k=2*((row+j)*width+col+i),code=water[k+1]
    if(!code)continue
    const f=(code-1)*.001,a=f+.254*Math.round((nominal-f)/.254)
    if(a>nominal+.015||a<nominal-.066)continue
    const t=(i?u-col:1-u+col)*(j?v-row:1-v+row)
    y+=a*t
    bowl+=water[k]*t
    weight+=t
  }
  return weight>0?{y:y/weight,bowl:bowl/255}:{y:nominal,bowl:0}
}

// Simulated accumulated film for the most recent showers. Standing water
// persists in shaded hollows long after direct rainfall has stopped.
const halfDay=13.7/Math.PI
function daylight(hour){
  const day=floor(hour/24)
  const phase=clamp((hour-day*24-13.2)/halfDay,-Math.PI/2,Math.PI/2)
  return (day*2+1+Math.sin(phase))*halfDay
}
export function retention(showers,temp,humidity,cloud,speed,hour){
  if(!showers.length)return 0
  const sun=daylight(hour),drying=exp((temp-20)*.051)*(1.54-humidity)
  const local=.132+.108*speed+.15*drying
  const weight=.5-.5*Math.cos(hour*Math.PI/12)
  let amount=0
  for(const {volume,duration,since} of showers){
    const mm=volume*min(1,since/duration)
    // Integrate exposure since the rain ended. Limit the influence of the
    // current wind and cloud on older water so it cannot refill at sunset.
    const age=max(0,since-duration),lit=sun-daylight(hour-age)
    const now=weight/(1+age/3)
    const loss=age*(.34+(local-.34)*now)+lit*(.18+(.83*(1-cloud)*drying-.18)*now)
    // A thin exposed film drains first, followed by shaded depressions.
    const retained=(1-exp(-mm*.48))*(.78*exp(-loss*1.14)+.22*exp(-loss*.41))
    amount+=retained*(1-amount)
  }
  return clamp(amount)
}
