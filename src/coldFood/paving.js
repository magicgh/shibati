import { M, stride, min, max, abs, clamp } from '../math.js'

// A trolley's rubber feet touch the *drawn* slabs, which are a few mm
// above or below the level used for walking. The support of a broad foot
// is the highest point under it, even if its centre sits over a joint.
// Read nearby triangles once, before the lighting worker takes the buffers.
export function paving(f){
  const tiles=[]
  for(const g of f.w.cells.values()){
    if(g.lod!==0||abs(g.x-f.x)>6.5||abs(g.z-f.z)>6.5||g.maxY<f.y-.025||g.minY>f.y+.018)continue
    const v=g.buffer
    for(let k=0;k<g.n;k+=4*stride){
      if(v[k+8]!==M.stone||abs(v[k]-f.x)>3||abs(v[k+2]-f.z)>3)continue
      const x=v[k],y=v[k+1]-f.y,z=v[k+2]
      for(let i=1;i<=2;i++){
        const b=k+i*stride,c=b+stride
        const u=v[b]-x,t=v[b+2]-z,w=v[c]-x,s=v[c+2]-z,D=u*s-t*w
        if(abs(D)<1e-9)continue
        const l=v[b+1]-f.y,h=v[c+1]-f.y
        if(max(y,l,h)<-.024||min(y,l,h)>.014)continue
        tiles.push({x,y,z,u:u/D,t:t/D,w:w/D,s:s/D,l:l-y,h:h-y})
      }
    }
  }
  return (x,z,rx,rz)=>{
    let top=-Infinity
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const [X,,Z]=f.at(x+i*.5*rx,0,z+j*.5*rz)
      for(const a of tiles){
        const dx=X-a.x,dz=Z-a.z,B=dx*a.s-dz*a.w,C=dz*a.u-dx*a.t
        if(B<-.00001||C<-.00001||B+C>1.00001)continue
        const y=a.y+B*a.l+C*a.h
        if(y<.014)top=max(top,y)
      }
    }
    // Small pads compress slightly. An isolated contact should not drop
    // the full depth of a broken joint or change the trolley's frame.
    return Number.isFinite(top)?clamp(top-.00023,-.009,.008):0
  }
}

// The walker and several street queries use world-axis rectangles. Bound
// each strip of the oblique counter separately, with smaller rectangles
// at the two ends to avoid cutting across the lane or exposing a corner.
export function counterBarrier(f,width,depth){
  const tilt=min(abs(f.c),abs(f.s))
  const columns=max(1,Math.ceil(tilt*width/.024))
  const dx=width/columns
  for(let i=0;i<columns;i++){
    const ends=i===0||i===columns-1
    const rows=ends?max(1,Math.ceil(tilt*depth/.024)):1
    const dz=depth/rows
    for(let j=0;j<rows;j++)f.barrier((i+.5)*dx-width/2,(j+.5)*dz-depth/2,dx,dz)
  }
}
