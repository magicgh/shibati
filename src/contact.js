import { grade, field } from './geography.js'
import { surfaceHeight, outside } from './terrain.js'
import { basins } from './runoff.js'
import {abs, clamp, floor, min, max, smooth, stride, M} from './math.js'

// A top-down record of contact occlusion, shelter and the height of each tread.
// Heights are stored relative to the slope so one byte resolves 2.5 cm over 36 m.
export function contactField(world,width=1024) {
  const height=Math.ceil(width*field.h/field.w),s=width/field.w,sz=height/field.h
  const pixels=new Uint8Array(width*height*4)
  const u=x=>(x-field.x0)*s,v=z=>(z-field.z0)*sz
  pixels.fill(255)
  for(let i=3;i<pixels.length;i+=4)pixels[i]=0
  function stamp(a,pad,paint){
    const u0=max(0,floor(u(a.x1-pad))),u1=min(width-1,floor(u(a.x2+pad)))
    const v0=max(0,floor(v(a.z1-pad))),v1=min(height-1,floor(v(a.z2+pad)))
    for(let j=v0;j<=v1;j++){
      const z=(j+.5)/sz+field.z0,dz=max(a.z1-z,z-a.z2)
      for(let i=u0;i<=u1;i++){
        const x=(i+.5)/s+field.x0,dx=max(a.x1-x,x-a.x2)
        const d=a.planes?outside(a,x,z):max(dx,dz)
        if(d<=pad)paint(4*(i+j*width),d,x,z)
      }
    }
  }
  const onto=(a,pad)=>stamp(a,pad,(k,d,x,z)=>{
    const ground=surfaceHeight(a,x,z,true)
    pixels[k+2]=clamp(Math.round((ground+grade*z+field.zero)*field.unit),0,254)
  })
  for(const a of world.patches)onto(a,.57)
  for(const a of world.patches)onto(a,0)
  for(const a of world.interiors)stamp(a,.15,(k,d)=>{
    pixels[k+1]=min(pixels[k+1],255*smooth(.01,.15,d))
  })
  for(const a of world.shelters)stamp(a,.18,(k,d,x,z)=>{
    const h=pixels[k+2]/field.unit-field.zero-grade*z
    if(a.y-h>4.1)return
    pixels[k+1]=min(pixels[k+1],255*(.093+.907*smooth(-.44,.18,d)))
    pixels[k+3]=max(pixels[k+3],97*(1-smooth(.01,.13,abs(d))))
  })
  for(const a of world.solids){
    const dx=a.x2-a.x1,dz=a.z2-a.z1
    const size=min(dx,dz),width=max(dx,dz)
    const spread=clamp(.16+.32*size+.041*width,.19,.66)
    const ambient=width>1?.34:.44
    stamp(a,spread,(k,d)=>{
      const influence=1-smooth(-.06,spread,d)
      pixels[k]=min(pixels[k],255*(1-ambient*influence))
      if(width>1.6||size<.3)pixels[k+3]=max(pixels[k+3],186*influence)
      if(size>.55)pixels[k+1]=min(pixels[k+1],255*(1-.69*influence))
    })
  }
  // Locate the feet of furniture, downpipes, plant pots and wall bases
  // directly on the rendered triangles. Tiny contact shadows stay fixed when
  // screen-space details are hidden behind another object.
  const skip=new Set([M.stone,M.block,M.leaf,M.ivy,M.light,M.sign,M.sticker,M.skyline,
    M.wallFlake,M.wallLeak,M.wallBrick,M.wallLime,M.wallSkirt])
  const step=stride*4
  for(const group of world.groups){
    if(group.lod<0)continue
    const p=group.buffer
    for(let i=0;i<p.length;i+=step){
      if(skip.has(p[i+8]))continue
      const x0=p[i],z0=p[i+2],x2=p[i+2*stride],z2=p[i+2*stride+2]
      const y0=min(p[i+1],p[i+stride+1],p[i+2*stride+1],p[i+3*stride+1])
      const top=max(p[i+1],p[i+stride+1],p[i+2*stride+1],p[i+3*stride+1])
      if(top-y0<.045||y0+grade*z0>2.5)continue
      const X=floor(u(.5*(x0+x2))),Y=floor(v(.5*(z0+z2)))
      if(X<0||X>=width||Y<0||Y>=height)continue
      const b=pixels[4*(X+width*Y)+2]
      if(b===255)continue
      const ground=b/field.unit-field.zero-grade*.5*(z0+z2),h=y0-ground
      if(h>.26||top<ground+.01)continue
      const a={x1:min(x0,x2),x2:max(x0,x2),z1:min(z0,z2),z2:max(z0,z2)}
      if((a.x2-a.x1)*(a.z2-a.z1)>.52)continue
      const wide=max(a.x2-a.x1,a.z2-a.z1)>.6
      const reach=wide?.279:.132
      stamp(a,reach,(k,d)=>{
        const effect=(1-smooth(-.04,reach,d))*(1-smooth(.026,.26,h))
        pixels[k]=min(pixels[k],255*(1-.79*effect))
        if(wide)pixels[k+3]=max(pixels[k+3],253*effect)
      })
    }
  }
  const rect=field
  const water=basins(world,width,height,rect)
  return {width,height,pixels,rect,water}
}
