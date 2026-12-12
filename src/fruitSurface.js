import { stride, max, min } from './math.js'

// A single dish or piece of produce occupies at most a few centimetres around
// its frame. Keep the whole patch in its frame's cell. This avoids hashing
// and allocating temporary points for every face on a busy market morning.
// The shared scratch space is only used while rebuilding the half-hour stock.
let samples=new Float64Array(stride*1024)
function copy(dst,k,src,p){
  dst[k]=src[p];dst[k+1]=src[p+1];dst[k+2]=src[p+2]
  dst[k+3]=src[p+3];dst[k+4]=src[p+4];dst[k+5]=src[p+5]
  dst[k+6]=src[p+6];dst[k+7]=src[p+7];dst[k+8]=src[p+8]
  dst[k+9]=src[p+9];dst[k+10]=src[p+10];dst[k+11]=src[p+11]
  dst[k+12]=src[p+12]
  // Ambient and lamp values are filled by lightGroups after the stock is built.
}
export function grid(f,width,height,material,color,point,wrap=false,outward=null){
  const world=f.w,g=world.cell(f.x,f.z)
  const nx=width+1,step=nx*stride
  const faces=width*height,columns=wrap?width:nx
  if((height+1)*step>samples.length)samples=new Float64Array((height+1)*step)
  const v=samples
  const cos=f.c,sin=f.s
  for(let j=0;j<=height;j++){
    const row=j*step
    for(let i=0;i<columns;i++){
      const k=row+i*stride,u=i/width,w=j/height
      const p=point(u,w,i,j)
      const c=p[4]??color
      v[k]=f.x+p[0]*cos+p[2]*sin
      v[k+1]=f.y+p[1]
      v[k+2]=f.z-p[0]*sin+p[2]*cos
      g.minY=min(g.minY,v[k+1]);g.maxY=max(g.maxY,v[k+1])
      const normal=p[5]
      if(normal){
        v[k+3]=normal[0]*cos+normal[2]*sin
        v[k+4]=normal[1];v[k+5]=-normal[0]*sin+normal[2]*cos
      }else v[k+3]=NaN
      v[k+6]=p[6]??u;v[k+7]=p[7]??w;v[k+8]=material
      v[k+9]=(c>>16)/255;v[k+10]=((c>>8)&255)/255;v[k+11]=(c&255)/255
      v[k+12]=p[3]??1
    }
  }
  for(let j=0;j<=height;j++){
    const row=j*step
    for(let i=0;i<columns;i++){
      const k=row+i*stride
      if(!Number.isNaN(v[k+3]))continue
      const l=i?k-stride:wrap?row+(width-1)*stride:row
      const r=i===columns-1?(wrap?row:k):k+stride
      const b=j?k-step:k,t=j<height?k+step:k
      const ux=v[r]-v[l],uy=v[r+1]-v[l+1],uz=v[r+2]-v[l+2]
      const vx=v[t]-v[b],vy=v[t+1]-v[b+1],vz=v[t+2]-v[b+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      const mag=Math.sqrt(x*x+y*y+z*z)
      let dir=wrap?-1:1
      if(outward&&(x*outward[0]+y*outward[1]+z*outward[2])*dir<0)dir=-dir
      if(mag<1e-12){v[k+3]=0;v[k+4]=1;v[k+5]=0}
      else {const sc=dir/mag;v[k+3]=x*sc;v[k+4]=y*sc;v[k+5]=z*sc}
    }
    if(wrap){
      const k=row+stride*width
      copy(v,k,v,row)
      // For explicitly projected coordinates, the seam shares identical UV.
      if(v[row+6]===0)v[k+6]=1
    }
  }
  const end=g.n+faces*stride*4
  if(end>g.buffer.length){
    let capacity=g.buffer.length
    while(capacity<end)capacity*=2
    const fresh=new Float32Array(capacity)
    fresh.set(g.buffer);g.buffer=fresh
  }
  let dst=g.n
  for(let j=0;j<height;j++)for(let i=0,k=j*step;i<width;i++,k+=stride){
    copy(g.buffer,dst,v,k)
    copy(g.buffer,dst+stride,v,k+stride)
    copy(g.buffer,dst+stride*2,v,k+step+stride)
    copy(g.buffer,dst+stride*3,v,k+step)
    dst+=stride*4
  }
  g.n=end
  world.faces+=faces
}
