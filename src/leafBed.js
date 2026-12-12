import { M, stride, min, max, floor, abs, cos, sin, TAU, rng, clamp, tint, blend } from './math.js'
import { inside, blocked, surfaceHeight } from './terrain.js'

// Project only once. A walking height misses the chipped noses of treads,
// displaced flagstones and open joints. The temporary index is discarded
// after building the leaf bed so it never pins a second copy of the city.
function stoneHeight(world){
  const cells=new Map()
  const key=(i,j)=>i+j*4096,bin=x=>floor(2*x)
  const groups=world.groups??[]
  for(let gi=0;gi<(world.staticCount??groups.length);gi++){
    const g=groups[gi]
    if(g.lod!==0)continue
    const b=g.packed,v=b?.xyzuv??g.buffer,D=b?6:stride
    if(!v)continue
    for(let i=0,j=1;i<v.length;i+=4*D,j+=16){
      if((v[i+(b?5:8)]|0)!==M.stone)continue
      if((b?b.normals[j]/32767:v[i+4])<.28)continue
      const x1=bin(min(v[i],v[i+D],v[i+2*D],v[i+3*D]))
      const x2=bin(max(v[i],v[i+D],v[i+2*D],v[i+3*D]))
      const z1=bin(min(v[i+2],v[i+D+2],v[i+2*D+2],v[i+3*D+2]))
      const z2=bin(max(v[i+2],v[i+D+2],v[i+2*D+2],v[i+3*D+2]))
      if(x2-x1>20||z2-z1>20)continue
      for(let u=x1;u<=x2;u++)for(let t=z1;t<=z2;t++){
        const k=key(u,t)
        let cell=cells.get(k)
        if(!cell)cells.set(k,cell=[])
        cell.push(v,i,D)
      }
    }
  }
  if(!cells.size)return ()=>-Infinity
  return (x,z,level)=>{
    const cell=cells.get(key(bin(x),bin(z)))
    if(!cell)return -Infinity
    let y=-Infinity
    for(let j=0;j<cell.length;j+=3){
      const v=cell[j],i=cell[j+1],D=cell[j+2],dy=v[i+1]-level
      if(dy>.026||dy<-.052)continue
      const dx=x-v[i],dz=z-v[i+2]
      for(let a=i+D;a<=i+2*D;a+=D){
        const px=v[a]-v[i],pz=v[a+2]-v[i+2]
        const qx=v[a+D]-v[i],qz=v[a+D+2]-v[i+2]
        const d=px*qz-pz*qx
        if(abs(d)<.00000001)continue
        const u=(dx*qz-dz*qx)/d,t=(dz*px-dx*pz)/d
        if(u<0||t<0||u+t>1)continue
        y=max(y,v[i+1]+u*(v[a+1]-v[i+1])+t*(v[a+D+1]-v[i+1]))
      }
    }
    return y
  }
}

const beds=new WeakMap()
export function leafBed(world){
  if(beds.has(world))return beds.get(world)
  const bed=[],trees=world.trees??[],r=rng(92144)
  if(!trees.length)return bed
  const height=stoneHeight(world)
  for(const a of world.patches){
    if(a.indoor||!a.meta)continue
    const width=a.x2-a.x1,length=a.z2-a.z1
    if(width<.75||length<.56)continue
    const n=Math.ceil(width*length*1.39)
    for(let i=0;i<n;i++){
      const s=.043+.44*r()**3.3
      const x=a.x1+width*(r()<.5?s:1-s)
      let z=a.z1+length*r(.023,.977)
      if(a.steps&&!a.grade){
        const step=length/a.steps,k=floor((z-a.z1)/step)
        z=clamp(z,a.z1+k*step+.079,a.z1+(k+1)*step-.105)
      }
      if(!inside(a,x,z,-.075)||blocked(world,x,z,.079))continue
      let distance=Infinity,index=-1
      for(let k=0;k<trees.length;k++){
        const t=trees[k],d=((x-t.x)**2+(z-t.z)**2)/t.height**2
        if(d<distance){distance=d;index=k}
      }
      if(distance>2.45||r()>.99-.27*distance)continue
      if(world.interiors.some(room=>inside(room,x,z,.12)))continue
      const y=height(x,z,surfaceHeight(a,x,z,true))
      if(!Number.isFinite(y))continue
      const angle=r(0,TAU),size=r(.09,.176),width0=size*r(.184,.292)
      const c=cos(angle),sn=sin(angle)
      const at=(u,v,lift=0)=>{
        const px=x+u*c+v*sn,pz=z+v*c-u*sn
        const py=height(px,pz,y)
        return [px,py+.0024+lift,pz]
      }
      const root=at(0,-size*.51,r(.0003,.004))
      const tip=at(size*r(-.076,.076),size*.49,r(.0004,.008))
      const fold=at(0,-size*.056,r(.0002,.0036))
      const l=at(-width0,-size*.08,r(.0004,.0035))
      const h=at(width0,-size*.03,r(.0004,.0045))
      if([root,tip,fold,l,h].some(p=>abs(p[1]-y)>.014))continue
      const color=tint([0xbb8335,0x98914d,0xca993f,0x998241,0xaf6326,0xe3ab42][floor(r(0,6))],r(.57,1.08))
      const leaf={index,root,tip,fold,l,h,color,accept:r()}
      shape(leaf,height)
      bed.push(leaf)
    }
  }
  beds.set(world,bed)
  return bed
}

// Let each side grow independently around a curving midrib. New edge
// vertices land on the same stone, even on the worn lip of a step.
function shape(leaf,height){
  const {root,tip,fold,l,h}=leaf
  const r=rng(floor(root[0]*257803+root[2]*813147))
  const bend=r(-.13,.12)
  const point=(t,width,lift)=>{
    const p=t<.455?blend(root,fold,t/.455):blend(fold,tip,(t-.455)/.545)
    const w=.5*(bend*sin(t*Math.PI)+width)
    p[0]+=(h[0]-l[0])*w;p[2]+=(h[2]-l[2])*w
    const y=height(p[0],p[2],p[1])
    if(abs(y-p[1])<.013)p[1]=y+.0021+lift
    return p
  }
  const crease=r(.001,.005)
  leaf.axis=[root,point(.247,0,crease*.65),point(.468,0,crease),point(.708,0,crease*.8),tip]
  leaf.sides=[]
  for(const s of [-1,1]){
    const width=r(.82,1.09)*s,curl=r(.0007,.0064)
    const ts=[r(.064,.115),r(.214,.29),r(.397,.49),r(.627,.715),r(.805,.879)]
    const widths=[r(.45,.61),r(.83,.96),1,r(.7,.88),r(.31,.43)]
    const edge=ts.map((t,i)=>point(t,widths[i]*width,curl*r(.41,1.16)))
    const bite=r()<.23?1+floor(r(0,2)):-1
    let notch
    if(bite>0){
      const u=r(.29,.68),a=blend(edge[bite],edge[bite+1],u)
      notch=[blend(edge[bite],edge[bite+1],u-.16),
        blend(a,blend(leaf.axis[bite],leaf.axis[bite+1],u),r(.11,.29)),
        blend(edge[bite],edge[bite+1],u+.13)]
    }
    leaf.sides.push({edge,s,bite,notch,ts,tone:r(.85,1.08)})
  }
  // The short dry petiole also follows the stone, rather than hanging
  // over a crack on the far side of a tread.
  const foot=point(r(-.17,-.083),r(-.08,.09),.0014)
  if(abs(foot[1]-root[1])<.008){
    const a=blend(root,leaf.axis[1],.09)
    const offset=(p,s)=>[p[0]+(h[0]-l[0])*s,p[1],p[2]+(h[2]-l[2])*s]
    leaf.stem=[offset(foot,-.014),offset(foot,.014),offset(a,.026),offset(a,-.026)]
  }
}

export function groundedLeaf(shelf,leaf,wet){
  const {axis,stem,color}=leaf
  if(stem)shelf.emit(...stem,M.wood,tint(color,.61),.82)
  for(const {edge,s,bite,notch,ts,tone} of leaf.sides){
    const col=tint(color,(1-wet*.22)*tone),u=.5+s*.493
    const t=[.005,.247,.468,.708,.995]
    for(let j=0;j<4;j++){
      const a=axis[j],b=edge[j],c=edge[j+1],d=axis[j+1]
      if(j===bite){
        const [left,gap,right]=notch
        const v=(ts[j]+ts[j+1])*.5
        shelf.emit(a,b,left,gap,M.ficus,col,[.95,.87,.73,.58],[.5,t[j],u,ts[j],u,v-.04,u-.08*s,v])
        shelf.emit(a,gap,right,d,M.ficus,col,[.95,.58,.71,.94],[.5,t[j],u-.08*s,v,u,v+.04,.5,t[j+1]])
        shelf.emit(d,right,c,c,M.ficus,col,[.94,.71,.85,.85],[.5,t[j+1],u,v+.04,u,ts[j+1],u,ts[j+1]])
      }else{
        shelf.emit(a,b,c,d,M.ficus,col,[1,.89,.84,.97],[.5,t[j],u,ts[j],u,ts[j+1],.5,t[j+1]])
      }
    }
  }
}
