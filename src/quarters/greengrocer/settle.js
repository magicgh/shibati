import { grid } from '../../fruitSurface.js'
import { M, cos, sin, max, min } from '../../math.js'

// The packing search uses a round proxy. Before emitting its final surface,
// lower every piece onto the real polygon facets of its neighbours. Test
// both directions so that a crown between two bottom vertices is not missed.
function against(vertices,triangles,direction){
  let lift=-Infinity
  for(const [x,y,z] of vertices){
    for(const t of triangles){
      if(x<t.x0||x>t.x1||z<t.z0||z>t.z1)continue
      const u=((x-t.x)*t.vz-(z-t.z)*t.vx)*t.inv
      const v=((z-t.z)*t.ux-(x-t.x)*t.uz)*t.inv
      if(u<0||v<0||u+v>1)continue
      lift=max(lift,direction*(t.y+u*t.uy+v*t.vy-y))
    }
  }
  return lift
}

export function settle(f,pile,x,z,yaw,n,steps,point,basin=false){
  const vertices=[],triangles=[],u=cos(yaw),v=sin(yaw)
  let lift=-Infinity,x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  function triangle(a,b,c){
    const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2]
    const det=ux*vz-uz*vx
    if(Math.abs(det)<1e-11)return
    triangles.push({x:a[0],y:a[1],z:a[2],ux,uz,vx,vz,uy:b[1]-a[1],vy:c[1]-a[1],inv:1/det,
      x0:min(a[0],b[0],c[0]),x1:max(a[0],b[0],c[0]),z0:min(a[2],b[2],c[2]),z1:max(a[2],b[2],c[2])})
  }
  for(let j=0;j<=steps;j++)for(let i=0;i<n;i++){
    const p=point(i/n,j/steps,i,j)
    const a=p[0]*u+p[2]*v+x,b=p[2]*u-p[0]*v+z
    p[0]=a;p[2]=b;vertices.push(p)
    x0=min(x0,a);x1=max(x1,a);z0=min(z0,b);z1=max(z1,b)
    const bottom=basin?1.16*max(0,Math.hypot(a,b)-.265):0
    lift=max(lift,bottom-p[1])
  }
  for(let j=1;j<=steps;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n
    triangle(vertices[a-n],vertices[b-n],vertices[b])
    triangle(vertices[a-n],vertices[b],vertices[a])
  }
  for(const p of pile){
    if(x1<p.x0||x0>p.x1||z1<p.z0||z0>p.z1)continue
    lift=max(lift,against(vertices,p.triangles,1),against(p.vertices,triangles,-1))
  }
  for(const p of vertices)p[1]+=lift
  for(const t of triangles)t.y+=lift
  pile.push({vertices,triangles,x0,x1,z0,z1})
  grid(f,n,steps,M.skin,0xffffff,(u,v,i,j)=>vertices[j*n+i],true)
  return f.child(x,lift,z,yaw)
}
