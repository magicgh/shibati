import { M, stride, floor, max, min, clamp, exp } from './math.js'

// Rasterise only walkable stone. Water spills from a tread over its actual
// broken nose, or into a lower joint. Coordinates and heights are in metres.
// A millimetre bucket queue makes the flood linear in the occupied area.
export function basins(world,width,height,rect){
  const {x0,z0,w,h}=rect
  const sx=width/w,sz=height/h
  const n=width*height,mm=new Int32Array(n)
  const EMPTY=-2147483648
  mm.fill(EMPTY)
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
          const level=Math.round((y+u*d1+t*d2)*1000)
          if(level>mm[k]){mm[k]=level;lo=min(lo,level);hi=max(hi,level)}
        }
      }
    }
  }
  if(lo===Infinity)return water
  const head=new Int32Array(hi-lo+1),next=new Int32Array(n)
  const insert=(k,h)=>{
    next[k]=head[h-lo]||-1
    head[h-lo]=k
  }
  const adj=[1,-1,width,-width]
  for(let i=width+1;i<n-width-1;i++){
    if(mm[i]===EMPTY)continue
    // Only exposed drains seed the flood. No flow is permitted through walls.
    for(const d of adj)if(mm[i+d]===EMPTY){insert(i,mm[i]);break}
  }
  for(let h=lo;h<=hi;h++){
    while(head[h-lo]>0){
      const i=head[h-lo]
      head[h-lo]=next[i]
      for(const d of adj){
        const k=i+d
        if(mm[k]===EMPTY||next[k])continue
        insert(k,max(h,mm[k]))
        water[k*2]=clamp((h-mm[k])*14,0,255)
      }
    }
  }
  for(let i=0;i<n;i++)if(mm[i]!==EMPTY){
    // Store actual elevation modulo twelve centimetres to recover the impact
    // point from the local patch at runtime, including inside chisel marks.
    water[2*i+1]=1+Math.round((((mm[i]%200)+200)%200)*254/200)
  }
  return water
}

export function wetPoint(contact,x,z,nominal){
  if(!contact?.water)return {y:nominal,bowl:0}
  const {width,height,water,rect:{x0,z0,w,h}}=contact
  const u=floor((x-x0)*width/w),v=floor((z-z0)*height/h)
  if(u<0||u>=width||v<0||v>=height)return {y:nominal,bowl:0}
  const i=2*(v*width+u),code=water[i+1]
  if(!code)return {y:nominal,bowl:0}
  const f=(code-1)*(.2/254)
  const y=f+.2*Math.round((nominal-f)*5)
  if(y>nominal+.015||y<nominal-.074)return {y:nominal,bowl:0}
  return {y,bowl:water[i]/255}
}

// Simulated accumulated film for the most recent showers. Standing water
// persists in shaded hollows long after direct rainfall has stopped.
export function retention(showers,temp,humidity,cloud,speed,hour){
  const noon=max(0,Math.cos((hour-13.2)*Math.PI/13.7))
  const loss=.132+.108*speed+(.15+.83*noon*(1-cloud))*exp((temp-20)*.051)*(1.54-humidity)
  let amount=0
  for(const {volume,duration,since} of showers){
    const mm=volume*min(1,since/duration)
    const retained=(1-exp(-mm*.48))*exp(-max(0,since-duration)*loss)
    amount+=retained*(1-amount)
  }
  return clamp(amount)
}
