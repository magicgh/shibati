import { clamp, cross, dot, floor, max, min, mix, plus, stride, sub, times, unit } from './math.js'

function rgb(r,g,b){
  return (clamp(r,0,255)<<16)|(clamp(g,0,255)<<8)|floor(clamp(b,0,255))
}
function colorMix(a,b,t){
  return rgb(mix(a>>16,b>>16,t),mix((a>>8)&255,(b>>8)&255,t),mix(a&255,b&255,t))
}

// Generate surfaces from a parametric grid. Each sample contains a position,
// occlusion, pigment, optional smooth normal and optional texture coordinates.
// The grid includes a matched seam on closed contours.
function grid(f,width,height,material,color,point,wrap=false,outward=null){
  const verts=[],world=f.w
  const columns=wrap?width:width+1
  for(let j=0;j<=height;j++){
    const row=[]
    for(let i=0;i<columns;i++){
      const p=point(i/width,j/height,i,j)
      row.push({
        pos:f.at(...p),normal:p[5]?f.dir(p[5]):null,
        shade:p[3]??1,color:p[4]??color,u:p[6]??i/width,v:p[7]??j/height
      })
    }
    verts.push(row)
  }
  for(let j=0;j<=height;j++){
    const row=verts[j]
    for(let i=0;i<columns;i++){
      const item=row[i]
      if(item.normal)continue
      const left=wrap?(i+columns-1)%columns:max(0,i-1)
      const right=wrap?(i+1)%columns:min(columns-1,i+1)
      const du=sub(row[right].pos,row[left].pos)
      const dv=sub(verts[min(height,j+1)][i].pos,verts[max(j-1,0)][i].pos)
      let n=unit(wrap?cross(dv,du):cross(du,dv))
      if(outward&&dot(n,outward)<0)n=times(n,-1)
      if(!dot(n,n))n=outward||[0,0,1]
      item.normal=n
    }
    if(wrap)row.push({...row[0],u:1})
  }
  for(let j=1;j<=height;j++){
    const previous=verts[j-1],row=verts[j]
    for(let i=1;i<=width;i++){
      const a=previous[i-1],b=previous[i],c=row[i],d=row[i-1]
      if(world.emit(a.pos,b.pos,c.pos,d.pos,material,a.color,
        [a.shade,b.shade,c.shade,d.shade],[a.u,a.v,b.u-a.u,d.v-a.v],
        [a.normal,b.normal,c.normal,d.normal])===false)continue
      // The ordinary street builder uses flat pigment and rectangular UVs.
      // Skin and hair need a gradual colour change and freely flowing grain.
      const cell=world.cell((a.pos[0]+c.pos[0])*.5,(a.pos[2]+c.pos[2])*.5)
      const data=cell.buffer
      let k=cell.n-4*stride
      for(const sample of [a,b,c,d]){
        const col=sample.color
        data[k+6]=sample.u;data[k+7]=sample.v
        data[k+9]=(col>>16)/255
        data[k+10]=((col>>8)&255)/255
        data[k+11]=(col&255)/255
        k+=stride
      }
    }
  }
}

// A tapered, curved ribbon, useful for eyebrow hairs and fine creases.
function filament(f,samples,normal,material,color){
  const pairs=[]
  for(let j=0;j<samples.length;j++){
    const p=samples[j]
    const along=sub(samples[min(j+1,samples.length-1)],samples[max(0,j-1)])
    const wing=times(unit(cross(along,normal)),p[3])
    pairs.push([sub(p,wing),plus(p,wing)])
  }
  grid(f,1,samples.length-1,material,color,(_,t,i,j)=>[
    ...pairs[j][i],samples[j][4]??1,undefined,normal,i,t
  ])
}

export { grid, filament, rgb, colorMix }
