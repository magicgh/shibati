import { clamp, cos, cross, max, mix, M, PI, plus, sin, smooth, sqrt, stride, sub, times, unit } from './math.js'
import { World } from './world.js'
import { bell, spot } from './animalMesh.js'
import { buildAnimalHead } from './animalHead.js'
import { bindCatTail, buildAnimalBody, catTailFrames, curledHead } from './animalBody.js'
import { bedtime, catSleep, dogSleep, turnFrame } from './animalSleep.js'
import { buildPugBody } from './pugBody.js'
import { buildPugHead } from './pugHead.js'
import { pugMotion } from './pugMotion.js'
import { bindPug, pugFrames } from './pugGait.js'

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
// Each paw travels forward on its plant, stays still while supporting
// the body, then returns in an arc. A short sniffing step alternates with
// long pauses. The footprint never leaves the reserved patch of ground.
function pugPose(home,t,c){
  t+=home.phase||0
  const rest=clamp(smooth(21,23,c.hour)+smooth(5.6,3.3,c.hour))
  const alert=1-.87*rest
  const r=(t+3.2)%27.8
  const stride=(delay)=>alert*(
    smooth(5+delay,5.41+delay,r)-smooth(14.2+delay,14.73+delay,r))
  const z=stride(.37)*43
  const balance=alert*(span(r,4.7,5.23,5.56,6.37)-span(r,14,14.4,14.8,15.67))
  const breath=sin(t*(2.35-.73*rest)+.16*cos(.87*t))
  const sniff=alert*span(r,5.22,6.3,8.75,10.41)
  const look=alert*(span(r,1.3,2.37,4.3,5.3)-.91*span(r,11,11.48,13.21,14.7)+.44*span(r,19.1,19.78,21.7,23.8))
  const sway=balance*3.7+1.23*sin(.71*t)
  const body=basis([sway,0,z],.013*balance,-.018*sniff)
  body.x[0]*=1+.012*breath
  body.y[1]*=1+.007*breath
  const nod=.1+.031*breath-.34*sniff+.027*alert*sin(7.3*t)*sniff-.18*rest
  const head=attach(body,basis([3.6*look,319-7*sniff+breath*1.4,205+sniff*3.9],
    .319*look+.066*sin(t*.72)*alert,nod,-.113*look+.025*cos(t*.67)))
  const ear=s=>{
    const twitch=span((t+s*2.3+12)%10.4,4.1,4.24,4.32,4.76)
    return attach(head,pivot(basis([0,0,0],s*(.035*sin(.83*t+s)+.132*twitch),.056*twitch,
      -s*(.103*twitch+.036*balance)),[62*s,41,3]))
  }
  const cycle=(t+.25*sin(.66*t))%4.82
  const blink=span(cycle,2.08,2.18,2.26,2.41)
  const warm=smooth(16,31,c.temp)*(.81+.19*sin(7.01*t))*(1-.92*sniff)*alert
  const wag=.025+.26*alert*(span(r,.4,1.46,4.41,5.72)+span(r,11,12,14.8,16.23))
  const tail=attach(body,pivot(basis([0,0,0],.13*sin(t*4.1)*alert,
    .035*cos(t*2.7),wag*sin(t*8.6+.56*sin(3.11*t))),[0,254,-167]))
  const leg=(s,front)=>{
    const delay=(s===-1)==front?.0:.46
    const step=delay+(front?.12:.33)
    const plant=stride(step)
    const swing=4*plant*(alert-plant)
    const axis=[s*(front?58:59),front?224:221,front?123:-116]
    // Shear through the limb to keep its paw level while the shoulder
    // follows the rib cage. It avoids rolling an entire rigid paw into stone.
    const b=basis([0,15*swing,43*plant])
    b.y[0]=sway/axis[1]
    b.y[1]-=b.p[1]/axis[1]
    b.y[2]=(z-b.p[2])/axis[1]
    return b
  }
  return {body,head,tail,eyes:{...head,amount:max(blink,rest*.84)},
    jaw:{...head,amount:warm},left:ear(-1),right:ear(1),
    frontLeft:leg(-1,true),frontRight:leg(1,true),backLeft:leg(-1,false),backRight:leg(1,false)}
}

function poseFor(home,t,c){
  if(home.kind==='pug')return pugPose(home,t,c)
  const {cat}=home,r=t+(home.phase||0)+(cat?0:8.9)
  const night=bedtime(home,c)
  const sleep=cat?catSleep(night):dogSleep(night)
  const asleep=cat?sleep.curl:clamp(sleep.chin)
  const deep=cat?sleep.head:asleep
  // Slower, deeper breaths in sleep, with one long sigh as the dog settles.
  const breath=mix(sin(r*(cat?2.01:1.71)+.12*sin(.63*r)),1.3*sin(r*(cat?1.42:1.13)+.09*sin(.41*r)),deep)
    +(sleep.sigh?2.4*sleep.sigh*sin(PI*smooth(25,31,night.t)):0)
  // Drowsy for the last hour and a half before bed, and lazy in the morning
  // once the first minutes of being awake have passed.
  const evening=night.asleep?1:max(smooth(5400,500,night.until),smooth(200,900,night.t)*(1-smooth(1500,4300,night.t)))
  const rest=clamp(evening+.61*c.rain)
  const glance=span(r%18.4,3.1,4.3,7.6,8.23)-.72*span(r%18.4,14.4,14.98,16.2,17.11)
  const lift=span(r%22.1,2.7,3.38,5.1,6.26)
  const nod=rest*span(r%23.8,5.5,7.8,18.4,21.6)*(night.asleep?1-smooth(0,2.5,night.t):1)
  const doze=max(nod,night.asleep?sleep.eyes:0)
  const blink=span((r+.45*sin(r*.37))%5.15,2.1,2.18,2.21,cat?2.54:2.34)
  const raise=cat?.39:.156
  const alert=(1-.98*doze)*(1-asleep)+sleep.stir*.8
  const yawn=sleep.yawn??0
  const yaw=(cat?-.459:.43-.391*asleep)+(glance*(cat?.54:.37)+.051*sin(r*.66))*alert
  const pitch=raise+(.036*sin(r*1.08)+lift*.19)*alert-.39*doze*(1-asleep)+.21*yawn
  let head=basis(cat?[0,326+breath*1.7,68]:[6*asleep,311+breath*2.1-158*asleep,216+74*asleep],yaw,pitch,.043*cos(.66*r))
  const body=basis([0,0,0])
  if(cat){
    const coiled=curledHead(),look=.16*sleep.stir*sin(.7*r)
    coiled.p=[coiled.p[0],coiled.p[1]+.8*breath,coiled.p[2]]
    // The head rides on the neck as the body coils, then tucks in.
    const tuck=basis([0,0,0],look,.35*(1-sleep.head)-.2*sleep.stir,0)
    head=turnFrame(head,attach(coiled,pivot(tuck,[0,-30,-40])),clamp(asleep))
  }
  body.amount=asleep
  body.y[1]+=breath*(cat?.0056:.0094)
  body.x[0]+=breath*(cat?.0091:.0071)
  const ear=(s)=>{
    const twitch=span((r+s*2.3+12)%10.4,4.1,4.24,4.32,4.76)
    const relax=1-.97*deep
    const yaw=s*(.21+.18*deep*(cat?1:0)+(.125*sin(.83*r+s)+.41*twitch)*relax)
    const angle=basis([0,0,0],yaw,.09*twitch*relax+(cat?.2*deep:0),-s*.117*twitch*relax)
    return attach(head,pivot(angle,cat?[38*s,21,-7]:[55*s,33,-7]))
  }
  const curl=cat?.44+.36*sin(r*1.65+.46*sin(.88*r))+.16*sin(.42*r):
    (.4+.34*sin(5.7*r)+.21*sin(3.6*r))*span(r%14.7,1,1.32,5,6.43)
  const warm=smooth(20,32,c.temp)*(1-doze)*(1-asleep)
  const frames={body,head,eyes:{...head,amount:max(blink*(1-yawn),nod,sleep.eyes,.8*yawn)},
    jaw:{...head,amount:max(warm*(.83+.154*sin(6.7*r)),1.12*yawn)},
    left:ear(-1),right:ear(1),tail:{...basis([0,0,0]),amount:curl*(1-.973*doze)}}
  if(!cat)return frames
  Object.assign(frames,catTailFrames(.11*sin(.47*r)*alert,curl*(1-.973*doze)*.95,clamp(sleep.tail),asleep,turnFrame))
  // The whole animal turns about the seat while it stands to settle.
  const spin=basis([0,0,0],sleep.turn)
  for(const k of Object.keys(frames))frames[k]={...attach(spin,frames[k]),amount:frames[k].amount}
  return frames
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
  if(name.startsWith('tail'))return lit*(1-.48*bell(y,cat?9:21))
  if(name==='left'||name==='right')return lit*(.59+.56*smooth(cat?24:37,cat?69:102,y))
  if(name==='eyes')return 1
  return lit*(1-.37*smooth(cat?-21:-33,cat?-56:-77,y)-.13*smooth(cat?24:37,cat?60:74,y))
}

// The shoulder blade glides over the ribs under a continuous layer of
// fur. Blend the outer normals across that overlap in the standing mesh.
// The ventral contours keep their own direction and contact shading.
function groomPug(buffer,k,name){
  const x=buffer[k],y=buffer[k+1],z=buffer[k+2]
  let nx=buffer[k+3],ny=buffer[k+4],nz=buffer[k+5]
  const side=x<0?-1:1
  const lit=()=>.917+.064*ny+.056*nz-.023*nx
  if(name==='body'){
    // The weighted bend stretches the nape while sniffing. Distribute
    // the crest normal across the upper arc so the far slope of a fold
    // cannot catch light from the underside of the coat.
    const arc=smooth(243,293,y)*smooth(47,80,z)*smooth(158,134,z)
    if(arc>0){
      const normal=unit([nx,ny,mix(nz,-.213,arc*.819)])
      buffer[k+3]=nx=normal[0]
      buffer[k+4]=ny=normal[1]
      buffer[k+5]=nz=normal[2]
    }
    const throat=spot(y-237,z-178,48,92)
    const joint=bell(Math.abs(x)-64,25)*smooth(219,131,y)
    return lit()*(1-.268*throat-.169*joint+.083*spot(x,y-161,68,53))
  }
  if(name==='tail')return lit()*(1-.221*spot(y-291,z+142,37,41))
  if(name==='left'||name==='right')return lit()*(.847+.278*smooth(-11,43,y))
  if(name==='eyes')return 1
  const front=name.startsWith('front')
  if(front||name.startsWith('back')){
    const amount=(front?.824:.678)*smooth(front?111:119,front?174:213,y)*smooth(39,77,Math.abs(x))
    if(amount>0){
      const normal=unit([mix(nx,.91*side,amount),mix(ny,.0093*(y-204),amount),
        mix(nz,.0047*(z-(front?92:-76)),amount)])
      buffer[k+3]=nx=normal[0]
      buffer[k+4]=ny=normal[1]
      buffer[k+5]=nz=normal[2]
    }
    const inside=smooth(71,35,Math.abs(x))*smooth(112,167,y)
    const foot=.548+.488*smooth(0,25,y)
    return lit()*foot*(1-.338*inside-.048*smooth(189,233,y))
  }
  return lit()*(1-.286*smooth(-37,-77,y)-.052*smooth(46,74,y))
}

export class AnimalRig {
  constructor(home,lod,night){
    this.home=home
    this.walking=home.edited&&home.kind==='pug'
    this.parts=[]
    const w=new World(53982)
    const g=w.cell(0,0)
    w.cell=()=>g
    const part=(name,fn,animated=false)=>{
      const start=g.n
      const head=name==='head'
      const guard=this.walking?name==='body'||name==='tail':home.kind!=='pug'&&(head||name==='body')
      w.groom=guard&&lod===0?{cat:home.cat,head}:null
      fn(w.root,0)
      const end=g.n
      let target=null
      if(typeof animated==='function')target=animated(g.buffer.slice(start,end),start)
      else if(animated){
        fn(w.root,1)
        if(g.n-end!==end-start)throw Error('Unmatched animal pose')
        target=g.buffer.slice(end,g.n)
        g.n=end
      }
      this.parts.push({name,start,end,target})
    }
    if(home.kind==='pug'){
      buildPugBody(part,lod,night)
      buildPugHead(part,lod,night)
    }else{
      buildAnimalBody(part,home.cat,lod)
      buildAnimalHead(part,home.cat,lod,night)
    }
    const {x,y,z,yaw}=home
    this.base=basis([0,0,0],yaw)
    this.rest=g.buffer.slice(0,g.n)
    const buffer=this.rest
    if(!home.cat&&home.kind!=='pug'){
      // A sleeping dog rests its chin between both paws. Fold the upper
      // chest into the neck instead of leaving a second upright neck.
      const body=this.parts.find(p=>p.name==='body')
      body.target=buffer.slice(body.start,body.end)
      const dest=body.target
      for(let i=0;i<dest.length;i+=stride){
        const x=dest[i],y=dest[i+1],z=dest[i+2]
        const front=smooth(-64,190,z),q=front*smooth(73,316,y)
        dest[i+1]-=q*(121+12*bell(x,64))
        dest[i+2]+=q*67
        dest[i+12]*=1-.53*front*bell(x,87)*smooth(136,271,y)
      }
    }
    if(this.walking)this.parts=bindPug(this.parts,buffer)
    else if(home.cat)this.parts=bindCatTail(this.parts,buffer,lod)
    for(const p of this.parts){
      for(let k=p.start;k<p.end;k+=stride){
        if(buffer[k+8]!==M.hair&&buffer[k+8]!==M.fur)continue
        const x=buffer[k],y=buffer[k+1],z=buffer[k+2]
        if(this.walking){
          buffer[k+12]*=groomPug(buffer,k,p.name)
          continue
        }
        if(home.kind==='pug'&&(p.name.startsWith('front')||p.name.startsWith('back'))){
          buffer[k+12]*=(.55+.42*smooth(0,25,y))*(1-.33*smooth(141,228,y))
          continue
        }
        buffer[k+12]*=occlusion(home.cat,p.name,x,y,z,buffer[k+3],buffer[k+4],buffer[k+5])
      }
    }
    this.previous=cornerReuse(buffer,this.parts)
    this.group={animal:true,lod:0,x,z,n:g.n,buffer:this.rest.slice(),minY:y-.262,maxY:y+.55}
  }
  move(time,climate,lamps,gpu=false,motion=null) {
    if(this.walking)motion??=pugMotion(this.home,time,climate)
    const frames=motion?pugFrames(motion,climate,{basis,attach,pivot}):poseFor(this.home,time,climate)
    const {cat}=this.home
    const {x,y,z,yaw}=motion?.root??this.home
    const base=motion?basis([0,0,0],yaw):this.base
    const mesh=this.group.buffer,rest=this.rest
    const near=lamps.filter(l=>(x-l.p[0])**2+(z-l.p[2])**2<(l.r+.6)**2)
    if(gpu){
      const skeleton={}
      for(const name of Object.keys(frames)){
        const b=attach(base,frames[name])
        b.p=plus([x,y,z],times(b.p,.001))
        b.x=times(b.x,.001);b.y=times(b.y,.001);b.z=times(b.z,.001)
        b.amount=frames[name].amount||0
        skeleton[name]=b
      }
      return {rig:this,animal:true,n:this.group.n,x,z,center:[x,y,z],skeleton,lamps:near,scale:.001,shade:1}
    }
    this.group.x=x
    this.group.z=z
    for(const {name,start,end,target,second} of this.parts){
      const frame=frames[name],b=attach(base,frame)
      const other=second?attach(base,frames[second]):null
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
        let a=tx+.001*(ax*X[0]+ay*Y[0]+az*Z[0])
        let h=ty+.001*(ax*X[1]+ay*Y[1]+az*Z[1])
        let d=tz+.001*(ax*X[2]+ay*Y[2]+az*Z[2])
        let u=nx*X[0]+ny*Y[0]+nz*Z[0]
        let v=nx*X[1]+ny*Y[1]+nz*Z[1]
        let w=nx*X[2]+ny*Y[2]+nz*Z[2]
        if(other&&rest[k+13]>0){
          const {x:A,y:B,z:C,p}=other,weight=rest[k+13]
          a=mix(a,x+.001*(p[0]+ax*A[0]+ay*B[0]+az*C[0]),weight)
          h=mix(h,y+.001*(p[1]+ax*A[1]+ay*B[1]+az*C[1]),weight)
          d=mix(d,z+.001*(p[2]+ax*A[2]+ay*B[2]+az*C[2]),weight)
          u=mix(u,nx*A[0]+ny*B[0]+nz*C[0],weight)
          v=mix(v,nx*A[1]+ny*B[1]+nz*C[1],weight)
          w=mix(w,nx*A[2]+ny*B[2]+nz*C[2],weight)
        }
        mesh[k]=a;mesh[k+1]=h;mesh[k+2]=d
        mesh[k+3]=u;mesh[k+4]=v;mesh[k+5]=w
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
