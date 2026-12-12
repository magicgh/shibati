// Anatomical skinning in metres. All limb profiles use the same rest pose,
// shoulders/hips at y=0 and the cuff or trouser hem at decreasing y.
import { abs, clamp, cos, cross, dot, max, min, mix, plus, sin, smooth, sqrt, stride, sub, times, unit } from './math.js'
import { World } from './world.js'

export const thigh = .437, shin = .43, humerus = .289, forearm = .252

function basis(p, yaw = 0, pitch = 0, roll = 0) {
  const x = [cos(yaw),0,-sin(yaw)]
  const y = [sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch)]
  const z = cross(x,y)
  return {
    p, z,
    x: plus(times(x,cos(roll)),times(y,-sin(roll))),
    y: plus(times(y,cos(roll)),times(x,sin(roll)))
  }
}
function rotate(b,[x,y,z]) {
  return [
    x*b.x[0]+y*b.y[0]+z*b.z[0],
    x*b.x[1]+y*b.y[1]+z*b.z[1],
    x*b.x[2]+y*b.y[2]+z*b.z[2]
  ]
}
function at(b,v) { return plus(b.p, rotate(b,v)) }
function compose(b,part) {
  return { p:at(b,part.p), x:rotate(b,part.x), y:rotate(b,part.y), z:rotate(b,part.z) }
}
function bone(a,b,length,offset=0) {
  const y=times(sub(a,b),1/length),ny=unit(y)
  const x=unit(sub([1,0,0],times(ny,ny[0])))
  return {p:plus(a,times(y,offset)),x,y,z:cross(x,ny)}
}

// Two-link inverse kinematics. Project the bend vector onto the plane
// perpendicular to the segment, then solve the triangle with the cosine rule.
function solve(a,b,upper,lower,dir) {
  const span=sub(b,a),axis=unit(span)
  const d=max(.001,sqrt(dot(span,span)))
  const p=(upper*upper-lower*lower+d*d)/(2*d)
  const normal=unit(sub(dir,times(axis,dot(dir,axis))))
  return plus(plus(a,times(axis,p)),times(normal,sqrt(max(.00009,upper*upper-p*p))))
}
function frameFor(person,pose) {
  const {age,scale,build,gear,variant=.5}=person
  const {phase,heading,center,foot,footYaw,slope=0}=pose
  const angle=phase*Math.PI,t=phase%1,wave=sin(angle),swing=cos(angle)
  const paceTime=pose.seconds??phase
  const porter=gear===4
  const shoulder=(person.feminine?.163:.183)*(.54+build*.46)
  const stepWidth=(person.feminine?.072:.083)*(.84+.16*build)
  const hips=.092*(.73+.27*build)
  const sway=-(porter?.02:.014)*wave
  const neckForward=.035*age+.015
  const motion=sin(t*Math.PI)
  const spinePitch=.025+.055*age+.103*max(0,slope)+(porter?.071:0)
  const twist=porter?.025:.092
  const bones={}
  const turn=basis(center,heading)
  const ankles=[]
  let hipY=.902+.024*motion*motion-.012*age
  // Foot trajectory is in scene units. Resolve the stride in the individual's
  // local units first, so differently sized walkers all touch the same tread.
  for(const side of [0,1]){
    const sign=side*2-1
    const local=times(sub(foot[side],center),1/scale)
    const base=[dot(turn.x,local),local[1],dot(turn.z,local)]
    const yaw=(footYaw?.[side]??heading)-heading
    const offset=rotate(basis([0,0,0],yaw),[sign*stepWidth,0,0])
    const roll=pose.swing===side?.168*motion*cos(t*Math.PI):0
    const anchor=plus(base,offset)
    // Let the heel peel up and toes land first without pivoting below ground.
    anchor[1]+=.123*abs(sin(roll))+.002
    const shoe=bones['shoe'+side]=basis(anchor,yaw+sign*.035,roll)
    const ankle=ankles[side]=at(shoe,[0,.075,-.036])
    const delta=(ankle[0]-sign*hips-sway)**2+(ankle[2]+.007)**2
    hipY=min(hipY,ankle[1]+sqrt(max(.01,(thigh+shin-.006)**2-delta)))
  }
  // Contralateral shoulder swing and a restrained lateral weight transfer.
  const hip=bones.hip=basis([sway,hipY,0],.071*swing,0,.031*wave)
  const body=bones.body=basis(hip.p,-twist*swing,spinePitch,-.028*wave)
  const glance=.122*sin(variant*67+paceTime*.84)+.039*sin(1.73*paceTime)
  bones.head=compose(body,basis([.003,.609,neckForward],twist*swing*.64+glance,.034-.079*slope-.49*spinePitch,.023*wave))
  const pole=bones.pole=basis(at(body,[.131,.468,-.006]),-.023*swing,.041*sin(2*angle)-.215*slope)
  for(const side of [0,1]){
    const sign=side*2-1
    const top=at(hip,[sign*hips,0,-.007]),ankle=ankles[side]
    const knee=solve(top,ankle,thigh,shin,[sign*.093,0,1])
    bones['thigh'+side]=bone(top,knee,thigh)
    bones['shin'+side]=bone(knee,ankle,shin,thigh)

    const shoulderJoint=at(body,[shoulder*sign,.397,-.003])
    const lift=(porter?.11:.162)*swing*sign
    const wrist=at(body,[sign*(shoulder+.055),-.108+.076*swing*swing,.045+lift])
    let bend=[sign*.31,-.46,-1]
    let hold=0
    if(gear===1&&!side){
      wrist[0]=shoulderJoint[0]-.068
      wrist[1]=shoulderJoint[1]-.524
      wrist[2]=top[2]+.044+lift*.32
      bones.shopping=basis(plus(wrist,[0,-.056,0]),-.14,-.1*swing)
      hold=1
    }
    if(gear===3&&!side){
      wrist.splice(0,3,...at(body,[-.152,.205,.173]))
      bend=[-.61,-1,-.35]
      bones.umbrella=basis(plus(wrist,[.018,0,.022]),.073*sin(.43*paceTime),.035*sin(angle*2),.046)
      hold=1
    }
    if((gear===2||gear===5)&&side){
      wrist.splice(0,3,...at(body,[.155,.234,.16]))
      bend=[.44,-1,-.2]
      hold=1
    }
    if(porter&&side){
      wrist.splice(0,3,...at(pole,[.031,-.017,.361]))
      bend=[.4,-1,0]
      hold=1
    }
    const elbow=solve(shoulderJoint,wrist,humerus,forearm,bend)
    bones['upper'+side]=bone(shoulderJoint,elbow,humerus)
    bones['lower'+side]=bone(elbow,wrist,forearm,humerus)
    bones['hand'+side]=basis(wrist,.12*sign,hold?-.39:-.17-.16*swing*sign,.04*wave)
    if(porter){
      // A flexible carrying pole transmits some of each step to both loads.
      const hook=at(pole,[0,-.043,.829*sign])
      bones['basket'+side]=basis(hook,.056*wave,-.068*cos(2*angle+.42*sign),-.072*wave)
    }
  }
  for(const k in bones)bones[k]=compose(turn,{
    p:times(bones[k].p,scale),
    x:times(bones[k].x,scale), y:times(bones[k].y,scale), z:times(bones[k].z,scale)
  })
  return bones
}

// Bake the rest mesh once for each person / detail level. The two bones of
// each bend blend in the same sleeve or pant leg, eliminating joint gaps.
class Rig {
  constructor(person,lod,build) {
    this.lod=lod
    this.parts=[]
    const w=new World(813)
    const chunk=w.cell(0,0)
    w.cell=()=>chunk
    const part=(name,make,second=null,start=0,end=0)=>{
      const from=chunk.n
      make(w.root)
      const d=chunk.buffer
      if(second)for(let k=from;k<chunk.n;k+=stride)d[k+13]=smooth(start,end,d[k+1])
      this.parts.push({name,second,from,to:chunk.n})
    }
    build(part,person,lod)
    this.rest=chunk.buffer.slice(0,chunk.n)
    this.group={npc:true,lod:0,n:chunk.n,x:0,z:0,minY:0,maxY:0,buffer:this.rest.slice()}
  }
  animate(person,pose,lamps){
    const bones=frameFor(person,pose),group=this.group
    const src=this.rest,d=group.buffer
    const [x,y,z]=pose.center,scale=person.scale
    group.x=x;group.z=z
    group.minY=y-.24;group.maxY=y+2.3
    const nearby=lamps.filter(l=>abs(l.p[0]-x)<l.r+1&&abs(l.p[2]-z)<l.r+1)
    const shade=person.gear===3?.76:1
    for(const {name,second,from,to} of this.parts){
      const a=bones[name],b=second?bones[second]:null
      const ax=a.x,ay=a.y,az=a.z,ap=a.p
      const bx=b?.x,by=b?.y,bz=b?.z,bp=b?.p
      for(let k=from;k<to;k+=stride){
        const px=src[k],py=src[k+1],pz=src[k+2]
        const nx=src[k+3],ny=src[k+4],nz=src[k+5]
        const weight=src[k+13]
        for(let i=0;i<3;i++){
          let q=ap[i]+px*ax[i]+py*ay[i]+pz*az[i]
          let n=nx*ax[i]+ny*ay[i]+nz*az[i]
          if(weight>0){
            q=mix(q,bp[i]+px*bx[i]+py*by[i]+pz*bz[i],weight)
            n=mix(n,nx*bx[i]+ny*by[i]+nz*bz[i],weight)
          }
          d[k+i]=q;d[k+3+i]=n/scale
        }
        d[k+13]=clamp(.39+.21*(d[k+1]-y)/scale,.27,.88)*(name==='umbrella'?1:shade)
        let warm=0,cool=0
        for(let i=0;i<nearby.length;i++){
          const l=nearby[i],dx=l.p[0]-d[k],dy=l.p[1]-d[k+1],dz=l.p[2]-d[k+2]
          const s=dx*dx+dy*dy+dz*dz
          if(s>=l.r*l.r)continue
          const angle=max(0,dx*d[k+3]+dy*d[k+4]+dz*d[k+5])/sqrt(.01+s)
          const p=l.strength*(1-s/(l.r*l.r))**2*(.29+.71*angle)/(.5+s)
          warm+=p*l.warm;cool+=p*(1-l.warm)
        }
        d[k+14]=warm;d[k+15]=cool
      }
    }
    return group
  }
}
export { Rig, frameFor }
