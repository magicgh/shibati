import { M, TAU, cos, sin, tint, unit, min, max } from '../math.js'
import { ink } from '../provisionArt.js'

// For a second row, preserve seams at both ends of every label and at
// the start of the cap. Omit alternate sub-millimetre mould details.
export function reducedProfile({bands,rows}){
  const keep=new Set(bands.flatMap(([a,b])=>[a,b]))
  const rim=rows.findIndex((row,i)=>i>0&&row[0]>.7&&row[3]===M.plain)
  return rows.filter(([y],i)=>!i||i===rows.length-1||i===rim||i===rim-1||keep.has(y)||i%2===0&&y<.965)
}

// The entire exterior is a single skin. A paper label replaces the affected
// facets, right up to shared edges, which avoids flicker at oblique angles.
// Profiles run bottom to top as [height, radius, value, material, pigment].
// Pairs of equal heights make real steps under the lid and around the heel.
export function vessel(q,{h,r,glass,rows,bands=[],n=16,aspect=1,shade=1,material=M.bottle,form,top}){
  const phase=sin(q.x*163.8+q.z*276.4+q.y*6.87)
  const step=TAU/n
  const sections=Array.from({length:n},(_,i)=>{
    const angle=(i-n/2)*step
    return {angle,s:sin(angle),c:cos(angle)}
  })
  function seal(points,side,y,color,mat){
    const normal=[0,side,0],normals=[normal,normal,normal,normal]
    // Chords, including the triangular end strips, close the pressing.
    for(let i=0;i<n/2;i++){
      const a=points[(n-i)%n],b=points[i],c=points[i+1],d=points[n-1-i]
      const corners=side>0?[a,b,c,d]:[b,a,d,c]
      // Put a nonzero edge first for the triangle at either end.
      if(i===0)corners.unshift(corners.pop())
      if(i===n/2-1)corners.push(corners.shift())
      q.w.emit(...corners.map(p=>p.p),mat,color,side>0?shade:.39,[0,y,1,0],normals)
    }
  }
  const wrap=bands.map(([start,end,id,back,arc=.5,rear=arc])=>{
    const w=2*Math.round(arc*n/2),d=min(n-w,2*Math.round(rear*n/2))
    return {start,end,id,back,w,d,a:(n-w)/2}
  })
  let prev
  for(let j=0;j<rows.length;j++){
    const [rise,radius,light=1,mat=material,col=glass]=rows[j]
    const [lo,x0]=rows[max(0,j-1)],[hi,x1]=rows[min(rows.length-1,j+1)]
    const slope=(x1-x0)*r/max(.000001,(hi-lo)*h)
    const row=sections.map(({s,c,angle},i)=>{
      const [rho,dy,lean]=form?.(angle,rise,i,j)??[1,0,0]
      return {
        p:q.at(s*radius*r*rho,(rise+dy)*h,-c*radius*r*rho*aspect),
        n:q.dir(unit([s-lean*c,-slope*rho,(-c-lean*s)/aspect])),
        light:light*shade*(.945+.07*c+.036*sin(3*angle+phase))
      }
    })
    if(!prev){
      seal(row,-1,rise,0x382c1f,M.plain)
      prev=row
      continue
    }
    const from=rows[j-1][0]
    const band=wrap.find(t=>from>=t.start&&rise<=t.end&&rise>from)
    for(let i=0;i<n;i++){
      const z=(i+1)%n
      const quad=[prev[i],prev[z],row[z],row[i]]
      let surface=mat,color=col,uv=[i/n,from,1/n,rise-from]
      let values=quad.map(t=>t.light)
      if(band){
        const {a,w,d,start,end,id,back}=band
        const flip=(i+d/2)%n
        const front=i>=a&&i<a+w
        if(front||back&&flip<d){
          const span=front?w:d
          const offset=front?i-a:flip
          ;[surface,color,uv]=ink(q,front?id:back,offset/span,(from-start)/(end-start),1/span,(rise-from)/(end-start))
          // Even a dark glass heel cannot tint the outer paper.
          values=quad.map((v,k)=>shade*(.925+.089*cos((i+(k===1||k===2?1:0))*step+Math.PI+phase*.17)
            -.015*sin(phase*45+rise*12)-(k<2&&from===start?.029:0)))
        }
      }
      q.w.emit(...quad.map(v=>v.p),surface,color,values,uv,quad.map(v=>v.n))
    }
    prev=row
  }
  const [y,,,mat=material,col=glass]=rows.at(-1)
  seal(prev,1,y,top??col,mat)
  // Detail on a polygonal bottle must lie on the polygon, not on an
  // imaginary circle outside it. Interpolate within the exact mould facet.
  return (theta,t,relief=0)=>{
    let j=1
    while(j<rows.length-1&&rows[j][0]<t)j++
    const slot=Math.floor(theta/step)
    const facet=(slot+n/2+n)%n
    const u=theta/step-slot
    const v=(t-rows[j-1][0])/max(.000001,rows[j][0]-rows[j-1][0])
    // Use the same diagonal as the world mesh. Details stay seated even on
    // a fluted shoulder, a flattened flask or a taper with very few sides.
    const point=(a,b)=>{
      const i=(facet+a)%n,jj=j-1+b
      const {s,c,angle}=sections[i]
      const [y,x]=rows[jj]
      const [rho,dy]=form?.(angle,y,i,jj)??[1,0]
      return [s*x*r*rho,(y+dy)*h,-c*x*r*rho*aspect]
    }
    const a=point(0,0),b=point(1,1),c=u>v?point(1,0):point(0,1)
    const d=max(u,v),k=min(u,v)
    return a.map((x,i)=>x*(1-d)+b[i]*k+c[i]*(d-k)+(i===1?0:relief*(i===0?sin(theta):-cos(theta))))
  }
}

// Fine impressed chevrons under the vinegar label and on shampoo bottles.
// Both halves of each cut have the same arris but different lighting.
export function chevrons(f,point,n,start,end,pale,shadow){
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    const y=i%2?start:end,z=i%2?end:start
    const low=point(a,y-.005,.00011),high=point(b,z-.005,.00011)
    const p=point(a,y,.00046),q=point(b,z,.00046)
    f.face(low,high,q,p,M.glass,i%2?shadow:pale,.82)
    f.face(p,q,point(b,z+.005,.00012),point(a,y+.005,.00012),M.glass,i%2?pale:shadow,.94)
  }
}

export function ridges(f,point,from,to,color,count,offset=0){
  for(let k=0;k<count;k++){
    const a=(k+offset)*TAU/count,b=a+.24*TAU/count
    f.face(point(a,from,.00007),point(b,from,.00024),
      point(b,to,.00024),point(a,to,.00007),M.plain,tint(color,1.07),[.71,1.05,1.15,.85])
  }
}
