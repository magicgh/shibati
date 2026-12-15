import { polygon } from './terrain.js'
import { rng, floor, max, min, sub, unit, cross, scales, abs, sqrt, dot, stride, cos, sin, uphill, plus, times, TAU, ink, blend, M } from "./math.js"

// +z descends the hill. Mirror z only when binding to Three's right handed camera.
class World {
  constructor(seed=1812,compact=false){
    this.compact=compact
    this.cells=new Map()
    this.random=rng(seed)
    this.pick=a=>a[floor(this.random(0,a.length))]
    this.patches=[]
    this.solids=[]
    this.lamps=[]
    this.mirrors=[]
    this.labels=[]
    this.landings=[]
    this.runs=[]
    this.lod=0
    this.faces=0
    this.root=new Frame(this,0,0,0,0)
  }
  cell(x,z){
    let i=floor(x/10),j=floor(z/10),id=(this.lod*1000+j+400)*1024+i
    let group=this.cells.get(id)
    if(!group){
      group={x:i*10+5,z:j*10+5,lod:this.lod,n:0,buffer:new Float32Array(4096),minY:1e4,maxY:-1e4}
      this.cells.set(id,group)
    }
    return group
  }
  detail(lod,fn){let old=this.lod;this.lod=max(old,lod);fn();this.lod=old}
  // For selected close-up objects, cull the whole batch by distance.
  // Per-face size filtering would punch holes in finely tessellated food.
  intact(fn){
    const before=this.keepFaces
    this.keepFaces=true
    try{return fn()}finally{this.keepFaces=before}
  }
  seeded(seed, fn){
    const original=this.random
    this.random=rng(seed)
    try {return fn()} finally {this.random=original}
  }
  finish(){
    this.groups=Array.from(this.cells.values()).filter(c=>c.n>0)
    for(const c of this.groups){
      const bytes=c.n*4,raw=c.buffer.buffer
      if(bytes===raw.byteLength)continue
      c.buffer=this.compact&&raw.transferToFixedLength?
        new Float32Array(raw.transferToFixedLength(bytes)):c.buffer.slice(0,c.n)
    }
    this.cells.clear()
    return this
  }
  patch(x1,x2,z1,z2,y,steps=0,dy=0,meta=''){
    this.patches.push({x1:min(x1,x2),x2:max(x1,x2),z1,z2,y,steps,dy,meta})
  }
  paving(points,y,dy,grade,meta,steps=0){
    const surface={...polygon(points),y,dy,grade,meta,steps}
    this.patches.push(surface)
    return surface
  }
  block(x1,z1,x2,z2){
    this.solids.push({x1:min(x1,x2),z1:min(z1,z2),x2:max(x1,x2),z2:max(z1,z2)})
  }
  // Front polygons are stored in quads, indexed in groups of four.
  emit(a,b,c,d,mat,color,shade=1,uv,normals){
    // Omit fine relief before allocating buffers. Keep readable surfaces,
    // foliage and the full topology of tread tops, even at small scales.
    if(this.compact&&!this.keepFaces&&mat!==M.sign&&mat!==M.sticker&&mat!==M.leaf&&mat!==M.ivy&&mat!==M.creeper){
      const lod=this.lod
      const limit=lod<0?3.5:lod>1?.55:lod===1?.18:.055
      if(lod>=3||max(abs(a[0]-c[0]),abs(a[1]-c[1]),abs(a[2]-c[2]),
        abs(b[0]-d[0]),abs(b[1]-d[1]),abs(b[2]-d[2]))<limit)return false
    }
    const g=this.cell((a[0]+c[0])*.5,(a[2]+c[2])*.5)
    const u=sub(b,a),v=sub(d,a)
    const normal=normals?null:unit(cross(v,u))
    const scale=scales[mat]
    if(!uv){
      const x=abs(u[0])>abs(u[2])?a[0]:a[2],y=abs(v[1])>.01?a[1]:abs(v[2])>abs(v[0])?a[2]:a[0]
      uv=[x/scale,y/scale,sqrt(dot(u,u))/scale,sqrt(dot(v,v))/scale]
    }
    if(g.n+4*stride>g.buffer.length){
      const raw=g.buffer.buffer
      if(this.compact&&raw.transferToFixedLength){
        g.buffer=new Float32Array(raw.transferToFixedLength(raw.byteLength*2))
      }else{
        const next=new Float32Array(g.buffer.length*2)
        next.set(g.buffer);g.buffer=next
      }
    }
    if(mat===M.night&&this.window){
      ;(g.windows??=[]).push(g.n/stride,this.window)
    }
    let buf=g.buffer,k=g.n
    for(let i=0;i<4;i++){
      let p=i===0?a:i===1?b:i===2?c:d,n=normal||normals[i]
      buf[k++]=p[0];buf[k++]=p[1];buf[k++]=p[2]
      buf[k++]=n[0];buf[k++]=n[1];buf[k++]=n[2]
      if(uv.length===8){
        buf[k++]=uv[2*i]
        buf[k++]=uv[2*i+1]
      }else{
        buf[k++]=uv[0]+((i===1||i===2)?uv[2]:0)
        buf[k++]=uv[1]+((i>1)?uv[3]:0)
      }
      buf[k++]=mat
      buf[k++]=(color>>16)/255
      buf[k++]=((color>>8)&255)/255
      buf[k++]=(color&255)/255
      buf[k++]=typeof shade==='number'?shade:shade[i]
      buf[k++]=0;buf[k++]=0;buf[k++]=0
      g.minY=min(g.minY,p[1]);g.maxY=max(g.maxY,p[1])
    }
    this.faces++;g.n=k
  }
}
class Frame {
  constructor(world,x,y,z,angle){
    this.w=world;this.x=x;this.y=y;this.z=z;this.a=angle;this.c=cos(angle);this.s=sin(angle)
  }
  at(x,y,z){return [this.x+x*this.c+z*this.s,this.y+y,this.z-x*this.s+z*this.c]}
  dir([x,y,z]){return [x*this.c+z*this.s,y,-x*this.s+z*this.c]}
  child(x,y,z,a=0){return new Frame(this.w,...this.at(x,y,z),this.a+a)}
  footprint(x,z,w,d){
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const [a,,b]=this.at(x+u*w*.5,0,z+v*d*.5)
      return [a,b]
    })
  }
  barrier(x,z,w,d){
    if(this.w.oriented&&abs(this.s*this.c)>.00001){
      this.w.solids.push(polygon(this.footprint(x,z,w,d)))
      return
    }
    // Project both local axes. Using only a diagonal loses rotated corners.
    const [cx,,cz]=this.at(x,0,z)
    const dx=(abs(this.c*w)+abs(this.s*d))*.5
    const dz=(abs(this.s*w)+abs(this.c*d))*.5
    this.w.block(cx-dx,cz-dz,cx+dx,cz+dz)
  }
  mirror(x,y,z,width,height,shape='rect'){
    this.w.mirrors.push({center:this.at(x,y,z),normal:this.dir([0,0,-1]),width,height,shape})
  }
  lamp(x,y,z,warm=1,strength=1,r=3.2){
    this.w.lamps.push({p:this.at(x,y,z),warm,strength,r})
  }
  face(a,b,c,d,m,col,shade=1,uv){
    this.w.emit(this.at(...a),this.at(...b),this.at(...c),this.at(...d),m,col,shade,uv)
  }
  panel(x,y,z,w,h,m,col,shade=1,uv){
    let l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2
    this.face([l,b,z],[r,b,z],[r,t,z],[l,t,z],m,col,shade,uv||[l/scales[m],b/scales[m],w/scales[m],h/scales[m]])
  }
  floor(x,y,z,w,d,m,col,shade=1,uv){
    const l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2
    this.face([l,y,b],[r,y,b],[r,y,t],[l,y,t],m,col,shade,uv||[l/scales[m],b/scales[m],w/scales[m],d/scales[m]])
  }
  box(x,y,z,w,h,d,m,col,shade=1,open=0){
    if(this.w.compact&&!this.w.keepFaces){
      const lod=this.w.lod,thin=lod<0?1.2:lod>0?.075:.036
      if((w<thin&&d<thin||w<thin&&h<thin||d<thin&&h<thin)&&max(w,h,d)<(lod<0?44:lod>0?4:1.1))return
    }
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2
    const k=scales[m]
    this.panel(x,y,n,w,h,m,col,shade)
    if(!(open&1))this.panel(x,y,f,w,h,m,col,shade)
    if(!(open&2))this.floor(x,t,z,w,d,m,col,shade)
    if(!(open&4))this.floor(x,b,z,w,d,m,col,typeof shade==='number'?shade*.72:shade)
    if(!(open&8)){
      this.face([l,b,n],[l,b,f],[l,t,f],[l,t,n],m,col,shade,[n/k,b/k,d/k,h/k])
      this.face([r,b,n],[r,b,f],[r,t,f],[r,t,n],m,col,shade,[n/k,b/k,d/k,h/k])
    }
  }
  bar(a,b,r,m,col,segments=6,endRadius=r,caps=false,shade=1){
    if(this.w.compact&&!this.w.keepFaces){
      const radius=max(r,endRadius)
      const limit=this.w.lod<0?.24:this.w.lod>0?.035:.016
      if(radius<limit&&max(abs(a[0]-b[0]),abs(a[1]-b[1]),abs(a[2]-b[2]))<1.35)return
      segments=min(segments,radius<.04?3:radius<.1?6:10)
    }
    const x=this.at(...a),y=this.at(...b),delta=sub(y,x)
    const axis=unit(delta),s=unit(cross(axis,abs(axis[1])>.95?[1,0,0]:uphill)),t=cross(axis,s)
    let norm=s,prev=plus(x,times(s,r)),far=plus(y,times(s,endRadius))
    const h=sqrt(dot(delta,delta))/scales[m],width=TAU*r/(segments*scales[m])
    for(let i=1;i<=segments;i++){
      const j=TAU*i/segments,dir=plus(times(s,cos(j)),times(t,sin(j)))
      const p=plus(x,times(dir,r)),q=plus(y,times(dir,endRadius))
      this.w.emit(prev,p,q,far,m,col,shade,[(i-1)*width,0,width,h],[norm,dir,dir,norm])
      if(caps){
        if(caps===true)this.w.emit(x,prev,p,p,m,col,shade)
        this.w.emit(y,far,q,q,m,col,shade)
      }
      prev=p;far=q;norm=dir
    }
  }
  wire(a,b,drop,r=.012,col=ink,n=9){
    let p=a
    for(let i=1;i<=n;i++){
      let t=i/n,q=blend(a,b,t)
      q[1]-=4*t*(1-t)*drop
      this.bar(p,q,r,M.plain,col,3)
      p=q
    }
  }
  sign(x,y,z,w,h,label,bg,fg,kind='shop',emission=0){
    const id=this.w.labels.length
    this.w.labels.push({label,bg,fg,kind,w,h})
    this.panel(x,y,z,w,h,kind==='paper'?M.sticker:M.sign,0xffffff,1+emission,[id+.001,.001,.998,.998])
  }
}

export { World, Frame }
