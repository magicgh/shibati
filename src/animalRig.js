import { clamp, cos, cross, max, mix, M, plus, sin, smooth, sqrt, stride, sub, times } from './math.js'
import { World } from './world.js'
import { bell, spot } from './animalMesh.js'
import { buildAnimalHead } from './animalHead.js'
import { buildAnimalBody } from './animalBody.js'

// Local axes form an orthonormal frame. Gaze and tail movements follow their
// own irregular schedule, never the viewer's direction or input.
function basis(p,yaw=0,pitch=0,roll=0){
  const x=[cos(yaw),0,-sin(yaw)],y=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
  return {p,x:plus(times(x,cos(roll)),times(y,sin(roll))),
    y:sub(times(y,cos(roll)),times(x,sin(roll))),z:cross(x,y)}
}
function rotate(b,p){
  return plus(times(b.x,p[0]),plus(times(b.y,p[1]),times(b.z,p[2])))
}
function attach(b,l) {
  return {p:plus(b.p,rotate(b,l.p)),x:rotate(b,l.x),y:rotate(b,l.y),z:rotate(b,l.z)}
}
function pivot(frame,axis){
  frame.p=plus(frame.p,sub(axis,rotate(frame,axis)))
  return frame
}
const span=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
function poseFor(home,t,c){
  const {cat}=home,r=cat?t:t+8.9
  const breath=sin(r*(cat?2.01:1.71)+.12*sin(.63*r))
  const rest=clamp(smooth(20.7,23,c.hour)+smooth(5.6,3.3,c.hour)+.61*c.rain)
  const glance=span(r%18.4,3.1,4.3,7.6,8.23)-.72*span(r%18.4,14.4,14.98,16.2,17.11)
  const lift=span(r%22.1,2.7,3.38,5.1,6.26)
  const doze=rest*span(r%23.8,5.5,7.8,18.4,21.6)
  const blink=span((r+.45*sin(r*.37))%5.15,2.1,2.18,2.21,cat?2.54:2.34)
  const raise=cat?.39:.156
  const yaw=(cat?-.459:.43)+glance*(cat?.54:.37)+.051*sin(r*.66)
  const pitch=raise+.036*sin(r*1.08)+lift*.19-.39*doze
  const head=basis(cat?[0,326+breath*1.7,68]:[0,311+breath*2.1,216],yaw,pitch,.043*cos(.66*r))
  const body=basis([0,0,0])
  body.y[1]+=breath*(cat?.0056:.0094)
  body.x[0]+=breath*(cat?.0091:.0071)
  const ear=(s)=>{
    const twitch=span((r+s*2.3+12)%10.4,4.1,4.24,4.32,4.76)
    const yaw=s*(.21+.125*sin(.83*r+s)+.41*twitch)
    const angle=basis([0,0,0],yaw,.09*twitch,-s*.117*twitch)
    return attach(head,pivot(angle,cat?[38*s,21,-7]:[55*s,33,-7]))
  }
  const curl=cat?.44+.36*sin(r*1.65+.46*sin(.88*r))+.16*sin(.42*r):
    (.4+.34*sin(5.7*r)+.21*sin(3.6*r))*span(r%14.7,1,1.32,5,6.43)
  const warm=smooth(20,32,c.temp)*(1-doze)
  return {body,head,eyes:{...head,amount:max(blink,doze)},
    jaw:{...head,amount:warm*(.83+.154*sin(6.7*r))},
    left:ear(-1),right:ear(1),tail:{...basis([0,0,0]),amount:curl}}
}

// The same corner appears in up to four quads. Reuse transformed coordinates
// and lamp irradiance for identical vertices. Keep separate pigment and UVs.
function cornerReuse(values,parts) {
  const bits=new Uint32Array(values.buffer)
  const vertices=values.length/stride
  const count=2**Math.ceil(Math.log2(vertices*1.5))
  const cache=new Int32Array(count).fill(-1),prior=new Int32Array(vertices).fill(-1)
  // When a dog's mouth is shut, two different lip edges can coincide.
  // They only share a transform if their open positions and normals also match.
  function sameMorph(target,a,b){
    for(let i=0;i<6;i++)if(target[a+i]!==target[b+i])return false
    return true
  }
  for(const {start,end,target} of parts)for(let k=start;k<end;k+=stride){
    const sample=Math.imul(bits[k],59)^Math.imul(bits[k+1],373)^Math.imul(bits[k+2],2797)
    const key=(sample^(sample>>>16))&(count-1)
    const prev=cache[key]
    if(prev>=start&&bits[prev]===bits[k]&&bits[prev+1]===bits[k+1]&&bits[prev+2]===bits[k+2]&&
      bits[prev+3]===bits[k+3]&&bits[prev+4]===bits[k+4]&&bits[prev+5]===bits[k+5]&&
      (!target||sameMorph(target,k-start,prev-start))){
      prior[k/stride]=prev
    }else cache[key]=k
  }
  return prior
}

// Soft contact underneath the jaw, between folded legs and at the paw pads.
function occlusion(cat,name,x,y,z,nx,ny,nz){
  const lit=.86+.097*ny+.078*nz-.053*nx
  if(name==='body'){
    const feet=1-.68*bell(y,cat?14:21)
    const neck=cat?spot(y-297,z-82,38,77):spot(y-238,z-191,48,99)
    const chest=cat?spot(x,y-218,52,41):spot(x,y-157,89,76)
    const fold=cat?spot(Math.abs(x)-55,y-67,12,78):spot(Math.abs(x)-94,y-96,24,87)
    return lit*feet*(1-.52*neck-.23*fold+.061*chest)
  }
  if(name==='tail')return lit*(1-.48*bell(y,cat?9:21))
  if(name==='left'||name==='right')return lit*(.59+.56*smooth(cat?24:37,cat?69:102,y))
  if(name==='eyes')return 1
  return lit*(1-.37*smooth(cat?-21:-33,cat?-56:-77,y)-.13*smooth(cat?24:37,cat?60:74,y))
}

export class AnimalRig {
  constructor(home,lod,night){
    this.home=home
    this.parts=[]
    const w=new World(53982)
    const g=w.cell(0,0)
    w.cell=()=>g
    const part=(name,fn,animated=false)=>{
      const start=g.n
      const head=name==='head'
      w.groom=lod===0&&(head||name==='body')?{cat:home.cat,head}:null
      fn(w.root,0)
      const end=g.n
      let target=null
      if(animated){
        fn(w.root,1)
        if(g.n-end!==end-start)throw Error('Unmatched animal pose')
        target=g.buffer.slice(end,g.n)
        g.n=end
      }
      this.parts.push({name,start,end,target})
    }
    buildAnimalBody(part,home.cat,lod)
    buildAnimalHead(part,home.cat,lod,night)
    const {x,y,z,yaw}=home
    this.base=basis([0,0,0],yaw)
    this.rest=g.buffer.slice(0,g.n)
    const buffer=this.rest
    this.previous=cornerReuse(buffer,this.parts)
    for(const p of this.parts){
      for(let k=p.start;k<p.end;k+=stride){
        if(buffer[k+8]!==M.hair&&buffer[k+8]!==M.fur)continue
        const x=buffer[k],y=buffer[k+1],z=buffer[k+2]
        buffer[k+12]*=occlusion(home.cat,p.name,x,y,z,buffer[k+3],buffer[k+4],buffer[k+5])
      }
    }
    this.group={animal:true,lod:0,x,z,n:g.n,buffer:this.rest.slice(),minY:y-.262,maxY:y+.55}
  }
  move(time,climate,lamps,gpu=false) {
    const frames=poseFor(this.home,time,climate)
    const {x,y,z,cat}=this.home
    const mesh=this.group.buffer,rest=this.rest
    const near=lamps.filter(l=>(x-l.p[0])**2+(z-l.p[2])**2<(l.r+.6)**2)
    if(gpu){
      const skeleton={}
      for(const {name} of this.parts){
        const b=attach(this.base,frames[name])
        b.p=plus([x,y,z],times(b.p,.001))
        b.x=times(b.x,.001);b.y=times(b.y,.001);b.z=times(b.z,.001)
        b.amount=frames[name].amount||0
        skeleton[name]=b
      }
      return {rig:this,animal:true,n:this.group.n,x,z,center:[x,y,z],skeleton,lamps:near,scale:.001,shade:1}
    }
    for(const {name,start,end,target} of this.parts){
      const frame=frames[name],b=attach(this.base,frame)
      const amount=frame.amount||0,X=b.x,Y=b.y,Z=b.z
      const tx=x+.001*b.p[0],ty=y+.001*b.p[1],tz=z+.001*b.p[2]
      for(let k=start;k<end;k+=stride){
        if(name==='eyes'){
          const j=k-start
          for(let i=9;i<=11;i++)mesh[k+i]=mix(rest[k+i],target[j+i],amount)
        }
        const prior=this.previous[k/stride]
        if(prior>=0){
          mesh[k]=mesh[prior];mesh[k+1]=mesh[prior+1];mesh[k+2]=mesh[prior+2]
          mesh[k+3]=mesh[prior+3];mesh[k+4]=mesh[prior+4];mesh[k+5]=mesh[prior+5]
          mesh[k+13]=mesh[prior+13];mesh[k+14]=mesh[prior+14];mesh[k+15]=mesh[prior+15]
          continue
        }
        let ax=rest[k],ay=rest[k+1],az=rest[k+2]
        let nx=rest[k+3],ny=rest[k+4],nz=rest[k+5]
        if(target){
          const j=k-start
          ax=mix(ax,target[j],amount);ay=mix(ay,target[j+1],amount);az=mix(az,target[j+2],amount)
          nx=mix(nx,target[j+3],amount);ny=mix(ny,target[j+4],amount);nz=mix(nz,target[j+5],amount)
        }
        const a=mesh[k]=tx+.001*(ax*X[0]+ay*Y[0]+az*Z[0])
        const h=mesh[k+1]=ty+.001*(ax*X[1]+ay*Y[1]+az*Z[1])
        const d=mesh[k+2]=tz+.001*(ax*X[2]+ay*Y[2]+az*Z[2])
        const u=mesh[k+3]=nx*X[0]+ny*Y[0]+nz*Z[0]
        const v=mesh[k+4]=nx*X[1]+ny*Y[1]+nz*Z[1]
        const w=mesh[k+5]=nx*X[2]+ny*Y[2]+nz*Z[2]
        let warm=0,cool=0
        for(let i=0;i<near.length;i++){
          const l=near[i],dx=l.p[0]-a,dy=l.p[1]-h,dz=l.p[2]-d
          const dist=dx*dx+dy*dy+dz*dz
          if(dist>=l.r*l.r)continue
          const light=max(0,dx*u+dy*v+dz*w)/sqrt(dist+.01)
          const power=l.strength*(1-dist/(l.r*l.r))**2*(.37+.63*light)/(.57+dist)
          warm+=l.warm*power;cool+=(1-l.warm)*power
        }
        mesh[k+13]=(cat?.47:.44)+.28*clamp(h-y,0,.63)
        mesh[k+14]=warm;mesh[k+15]=cool
      }
    }
    return this.group
  }
}
