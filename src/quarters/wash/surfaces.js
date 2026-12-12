import { M, TAU, cos, sin, unit, sub, cross, dot, plus, times, scales } from '../../math.js'

// Use one frame along the whole hose. At a bend the two neighbouring
// segments meet on the same ring, so looking into an elbow shows no gap.
export function pipe(f,points,r,col,n=5,m=M.metal){
  let rim,prevNormals,along=0,perp
  const k=scales[m]
  points.forEach((p,i)=>{
    const from=i?unit(sub(p,points[i-1])):null
    const to=i+1<points.length?unit(sub(points[i+1],p)):null
    const axis=!from?to:!to?from:unit(plus(from,to))
    if(!perp)perp=unit(cross(axis,Math.abs(axis[1])>.89?[1,0,0]:[0,1,0]))
    const b=unit(cross(axis,perp))
    perp=unit(cross(b,axis))
    const ring=[],normals=[]
    const bend=from&&to?sub(to,from):null
    const offset=bend&&dot(bend,bend)>1e-6?unit(bend):null
    const width=offset?Math.min(1.48,1/dot(axis,to))-1:0
    const length=i?Math.hypot(...sub(p,points[i-1])):0
    for(let t=0;t<n;t++){
      const a=t*TAU/n,d=plus(times(perp,cos(a)),times(b,sin(a)))
      const v=width?plus(d,times(offset,width*dot(offset,d))):d
      ring.push(f.at(...plus(p,times(v,r))))
      normals.push(f.dir(d))
    }
    if(rim)for(let j=0;j<n;j++){
      const b=(j+1)%n
      f.w.emit(rim[j],rim[b],ring[b],ring[j],m,col,1,[j*TAU*r/(n*k),along/k,TAU*r/(n*k),length/k],
        [prevNormals[j],prevNormals[b],normals[b],normals[j]])
    }
    along+=length
    rim=ring
    prevNormals=normals
  })
}

// Interpolate normals on a soft continuous surface but leave a hard break
// at rolled enamel edges. The samples themselves remain at measured joins.
export function skin(f,rows,mat,color,shade,wrap=false){
  const count=rows[0].length,last=rows.length-1
  const normals=rows.map((row,j)=>row.map((p,i)=>{
    const lo=wrap?(i+count-1)%count:Math.max(0,i-1),hi=wrap?(i+1)%count:Math.min(count-1,i+1)
    const around=unit(sub(row[hi],row[lo]))
    const a=unit(sub(p,rows[Math.max(0,j-1)][i]))
    const b=unit(sub(rows[Math.min(last,j+1)][i],p))
    const tangent=unit(plus(a,b))
    return f.dir(unit(cross(tangent,around)))
  }))
  const cols=wrap?count:count-1
  for(let j=1;j<=last;j++)for(let i=0;i<cols;i++){
    const b=(i+1)%count
    const coords=[[j-1,i],[j-1,b],[j,b],[j,i]]
    const vertices=coords.map(([y,x])=>rows[y][x])
    const uv=vertices.flatMap(v=>[v[0]/scales[mat],v[1]/scales[mat]])
    f.w.emit(...vertices.map(v=>f.at(...v)),mat,color(j,i),
      coords.map(([y,x])=>shade(y,x)),uv,coords.map(([y,x])=>normals[y][x]))
  }
}
