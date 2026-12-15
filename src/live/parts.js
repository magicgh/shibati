import { World } from '../world.js'
import { M, TAU, clamp, cos, sin, cross, unit, sub, stride } from '../math.js'
import { gust, exposure } from '../breeze.js'

// An indexed surface in scene metres. The border derivatives are one-sided.
// A periodic first dimension shares normals across a cylinder's seam.
export function surface(f,n,m,at,mat,color,wrap=false){
  n=clamp(Math.floor(n),3,128);m=clamp(Math.floor(m),1,96)
  const rows=[]
  for(let j=0;j<=m;j++){
    const row=[]
    for(let i=0;i<=n;i++){
      const p=at(i/n,j/m)
      row.push({p:f.at(p[0],p[1],p[2]),shade:p[3]??1})
    }
    rows.push(row)
  }
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const row=rows[j],s=row[i]
    const u=sub(row[i<n?i+1:wrap?1:n].p,row[i?i-1:wrap?n-1:0].p)
    const v=sub(rows[Math.min(m,j+1)][i].p,rows[Math.max(0,j-1)][i].p)
    s.normal=unit(cross(v,u))
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=rows[j],b=rows[j+1]
    const q=[a[i],a[i+1],b[i+1],b[i]]
    const tint=typeof color==='function'?color((i+.5)/n,(j+.5)/m):color
    f.w.emit(...q.map(v=>v.p),mat,tint,q.map(v=>v.shade),[i/n,j/m,1/n,1/m],q.map(v=>v.normal))
  }
}
export function turn(f,profile,mat,color,n=28){
  surface(f,n,profile.length-1,(u,v)=>{
    const [y,r,d=r,b=1]=profile[Math.round(v*(profile.length-1))]
    return [r*sin(TAU*u),y,d*cos(TAU*u),b]
  },mat,color,true)
}

// Compile local geometry once. At run time only the pose and lighting are
// refreshed. Different pieces have independent pivots and characteristic
// frequencies, with shared time, gusts and temperature.
export function motion(f,pivot,build,animate,support){
  const child=new World(19),g=child.cell(0,0)
  child.cell=()=>g
  build(child.root)
  if(!g.n||g.n>stride*4*45000)throw Error('detail')
  const raw=g.buffer.slice(0,g.n)
  const [x,y,z]=f.at(...pivot)
  const part={x,y,z,yaw:f.a,animate,support,raw,group:{x,z,n:raw.length,lod:0,
    minY:y-4,maxY:y+4,buffer:raw.slice()}}
  ;(f.w.motion??=[]).push(part)
  return part
}

// Calm and gusty air at one instant. Verification compares the two, so
// foliage, fabric and hanging parts have to answer the wind, not a clock.
export const calm={wind:0,probe:'calm'},gusty={wind:1.2,probe:'gusty'}
export function environment(sky,t,x,z,second=0,world){
  const c=sky.climate
  return {...c,t,second,daylight:sky.dayMix,
    wind:gust(c,t,x,z)*(world?exposure(world,x,z,c):1)}
}

// Y-X-Z order is shared by the software and GPU street renderers.
// Translation is measured from the pivot, and rotation is about that pivot.
export function matrix(part,e){
  const q=part.animate(e)??{}
  const yaw=part.yaw+(q.yaw??0),pitch=q.pitch??0,roll=q.roll??0
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),u=cos(roll),v=sin(roll)
  const x=q.x??0,z=q.z??0
  return [a*u+b*d*v,c*v,-b*u+a*d*v,
    -a*v+b*d*u,c*u,b*v+a*d*u,b*c,-d,a*c,
    part.x+cos(part.yaw)*x+sin(part.yaw)*z,part.y+(q.y??0),
    part.z-sin(part.yaw)*x+cos(part.yaw)*z,clamp(q.light??0,0,1)]
}

export function posePart(part,sky,t,world,second=0){
  const {raw,group,x,z}=part
  const data=group.buffer
  const [a,b,c,d,e,f,g,h,i,j,k,l,lit]=matrix(part,environment(sky,t,x,z,second,world))
  for(let n=0;n<raw.length;n+=stride){
    const x=raw[n],y=raw[n+1],z=raw[n+2]
    data[n]=j+a*x+d*y+g*z;data[n+1]=k+b*x+e*y+h*z;data[n+2]=l+c*x+f*y+i*z
    const nx=raw[n+3],ny=raw[n+4],nz=raw[n+5]
    data[n+3]=a*nx+d*ny+g*nz;data[n+4]=b*nx+e*ny+h*nz;data[n+5]=c*nx+f*ny+i*nz
    data[n+8]=raw[n+8]
    data[n+13]=.54
    data[n+14]=lit*(raw[n+8]===M.cloth?.74:.31)
    data[n+15]=0
  }
  return group
}
