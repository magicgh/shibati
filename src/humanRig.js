// Anatomical skinning in metres. All limb profiles use the same rest pose,
// shoulders/hips at y=0 and the cuff or trouser hem at decreasing y.
import { abs, clamp, cos, cross, dot, max, min, mix, plus, sin, smooth, sqrt, stride, sub, times, unit } from './math.js'
import { World } from './world.js'
import { grip, chestGrip } from './humanHands.js'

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
  const shoulder=(person.feminine?.16:.18)*(.58+build*.42)
  const stepWidth=(person.feminine?.064:.076)*(.84+.16*build)
  const hips=.089*(.73+.27*build)
  const sway=-(porter?.02:.014)*wave
  const neckForward=.035*age+.015
  const motion=sin(t*Math.PI)
  const spinePitch=.025+.055*age+.103*max(0,slope)+(porter?.071:0)
  const twist=porter?.019:.077
  const bones={}
  const turn=basis(center,heading)
  const ankles=[]
  // The ankle joint is behind the shoe centre. Place the pelvis over the
  // ankles at mid-stance and trail a little as the leading heel lands.
  const pelvisZ=-.042-.011*cos(2*angle)+.013*slope
  // Anticipate full extension when both shoes touch the ground. Interpolating
  // these heights prevents a sudden hip drop when the next tread is lower.
  function supportHeight(step){
    if(!step)return .89
    const [length,rise]=step
    const reach=length*.5/scale+(rise>0?-.009:.014)
    return min(.916-.012*age,.075-abs(rise)*.5/scale+sqrt(max(.01,(thigh+shin-.004)**2-reach*reach)))
  }
  const baseHeight=mix(supportHeight(pose.strideA),supportHeight(pose.strideB),t)
  const lift=(.934-.004*age-baseHeight)*(1-.82*smooth(0,.58,abs(slope)))
  let hipY=baseHeight+lift*motion*motion
  // Foot trajectory is in scene units. Resolve the stride in the individual's
  // local units first, so differently sized walkers all touch the same tread.
  for(const side of [0,1]){
    const sign=side*2-1
    const local=times(sub(foot[side],center),1/scale)
    const base=[dot(turn.x,local),local[1],dot(turn.z,local)]
    const yaw=(footYaw?.[side]??heading)-heading
    const offset=rotate(basis([0,0,0],yaw),[sign*stepWidth,0,0])
    const roll=pose.swing===side?.443*motion*cos(t*Math.PI):0
    const anchor=plus(base,offset)
    // Let the heel peel up and toes land first without pivoting below ground.
    anchor[1]+=.123*abs(sin(roll))+.002
    const shoe=bones['shoe'+side]=basis(anchor,yaw+sign*.035,roll)
    const ankle=ankles[side]=at(shoe,[0,.075,-.036])
    const delta=(ankle[0]-sign*hips-sway)**2+(ankle[2]+.007-pelvisZ)**2
    hipY=min(hipY,ankle[1]+sqrt(max(.01,(thigh+shin-.003)**2-delta)))
  }
  // Contralateral shoulder swing and a restrained lateral weight transfer.
  const hip=bones.hip=basis([sway,hipY,pelvisZ],.071*swing,0,.031*wave)
  const body=bones.body=basis(hip.p,-twist*swing,spinePitch,-.028*wave)
  const glance=.116*sin(variant*67+paceTime*(.69+.34*variant))+.038*sin(1.73*paceTime)
  const chin=.047-.107*slope-.49*spinePitch+.014*sin(1.24*paceTime+variant*31)
  bones.head=compose(body,basis([.003,.609,neckForward],twist*swing*.64+glance,chin,.023*wave))
  const cycle=(paceTime+variant*12.96)%(3.31+1.843*variant)
  const blink=smooth(0,.074,cycle)*(1-smooth(.093,.192,cycle))
  const pole=bones.pole=basis(at(body,[.131,.468,-.006]),-.023*swing,.041*sin(2*angle)-.215*slope)
  for(const side of [0,1]){
    const sign=side*2-1
    const top=at(hip,[sign*hips,0,-.007]),ankle=ankles[side]
    const knee=solve(top,ankle,thigh,shin,[sign*.093,0,1])
    bones['thigh'+side]=bone(top,knee,thigh)
    bones['shin'+side]=bone(knee,ankle,shin,thigh)

    const shoulderJoint=at(body,[shoulder*sign,.382,-.003])
    const lift=(porter?.113:.183)*swing*sign
    const wrist=at(body,[sign*(shoulder+.047),-.142+.031*swing*swing+.014*swing*sign,.047+lift])
    let bend=[sign*.118,-.35,-1]
    let hand
    const grasp=grip(person,side)
    if(gear===1&&!side){
      wrist[0]=shoulderJoint[0]-.11
      wrist[1]=shoulderJoint[1]-.524
      wrist[2]=top[2]+.044+lift*.32
      hand=basis(wrist,-.067,-.075*swing)
      bones.shopping=basis(at(hand,grasp.center),-.067,-.075*swing)
    }
    if(gear===3&&!side){
      wrist.splice(0,3,...at(body,[-.154,.205,.156]))
      bend=[-.372,-1,-.35]
      const lean=clamp(pose.canopyLean||0,-.18,.18)/(.922+.048*variant)
      const shaft=bones.umbrella=basis(wrist,.073*sin(.43*paceTime),.035*sin(angle*2),.066+lean)
      hand=compose(shaft,basis([0,0,0],0,-Math.PI*.5))
      shaft.p=at(hand,grasp.center)
      // Lower the canopy gently alongside the old storefront awnings.
      const full=.922+.048*variant
      let extension=full
      for(const roof of person.eaves||[]){
        const room=roof.edge[0][1]-center[1]
        if(room<1.55||room>2.46)continue
        const dx=max(0,roof.x1-center[0],center[0]-roof.x2)
        const dz=max(0,roof.z1-center[2],center[2]-roof.z2)
        const margin=smooth(.79,1.51,sqrt(dx*dx+dz*dz))
        const available=(room-.064)/scale-wrist[1]-.051
        extension=min(extension,mix(available,full,margin))
      }
      extension=max(extension,bones.head.p[1]-wrist[1]+.231)
      bones.canopy=compose(shaft,basis([0,extension,0]))
      shaft.y=times(shaft.y,extension/full)
    }
    if(gear===5&&person.sling!==sign){
      wrist.splice(0,3,...at(body,[sign*(shoulder+.116),-.091+.023*swing*sign,.118+.104*swing*sign]))
      bend=[sign*.953,-.34,-.196]
    }
    if((gear===2&&side)||(gear===5&&person.sling===sign)){
      const {point,axis}=chestGrip(person,sign)
      const x=times(unit(sub([0,0,1],times(axis,axis[2]))),sign)
      hand=compose(body,{p:point,x,y:cross(axis,x),z:axis})
      hand.p=sub(hand.p,rotate(hand,grasp.center))
      wrist.splice(0,3,...hand.p)
      bend=[.438*sign,-1,.026]
    }
    if(porter&&side){
      hand=compose(pole,basis([0,-.0069,.332],0,Math.PI,.139))
      hand.p=sub(hand.p,rotate(hand,grasp.center))
      wrist.splice(0,3,...hand.p)
      bend=[.289,-1,0]
    }
    const elbow=solve(shoulderJoint,wrist,humerus,forearm,bend)
    bones['upper'+side]=bone(shoulderJoint,elbow,humerus)
    bones['lower'+side]=bone(elbow,wrist,forearm,humerus)
    const pitch=-.745*Math.atan2(wrist[2]-elbow[2],elbow[1]-wrist[1])
    bones['hand'+side]=hand||basis(wrist,.093*sign,pitch,.035*wave)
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
  bones.lids={...bones.head,blink}
  return bones
}

// The renderer consumes an expanded quad stream. Adjacent quads have many
// identical corners, so skin and light each unique position/normal just once.
function sharedVertices(buffer,parts){
  const bits=new Uint32Array(buffer.buffer,buffer.byteOffset,buffer.length)
  const count=buffer.length/stride
  const keys=new Int32Array(2**Math.ceil(Math.log2(count*2))).fill(-1)
  const previous=new Int32Array(count)
  for(const {from,to} of parts)for(let k=from;k<to;k+=stride){
    let hash=Math.imul(bits[k],31)^Math.imul(bits[k+1],73)^Math.imul(bits[k+2],107)
    hash=(hash^(hash>>>16))&(keys.length-1)
    let q=keys[hash]
    if(q>=from&&bits[k]===bits[q]&&bits[k+1]===bits[q+1]&&bits[k+2]===bits[q+2]
       &&bits[k+3]===bits[q+3]&&bits[k+4]===bits[q+4]&&bits[k+5]===bits[q+5]){
      previous[k/stride]=q
    }else{
      keys[hash]=k
      previous[k/stride]=-1
    }
  }
  return previous
}

// Bake the rest mesh once for each person / detail level. The two bones of
// each bend blend in the same sleeve or pant leg, eliminating joint gaps.
class Rig {
  constructor(person,lod,build) {
    this.lod=lod
    this.parts=[]
    const w=new World(813)
    const chunk=w.cell(0,0)
    // Reserve the usual footprint of one walker. World.emit still grows
    // the stream for an unusually detailed coat or load.
    chunk.buffer=new Float32Array([18432,4864,1856,1024][lod]*4*stride)
    w.cell=()=>chunk
    const part=(name,make,second=null,start=0,end=0,morph=false)=>{
      const from=chunk.n
      make(w.root,0)
      let target=null
      if(morph){
        const to=chunk.n
        make(w.root,1)
        if(chunk.n-to!==to-from)throw Error('Incompatible facial pose')
        target=chunk.buffer.slice(to,chunk.n)
        chunk.n=to
      }
      const d=chunk.buffer
      if(second)for(let k=from;k<chunk.n;k+=stride)d[k+13]=smooth(start,end,d[k+1])
      this.parts.push({name,second,from,to:chunk.n,target})
    }
    this.waist=build(part,person,lod)
    this.rest=chunk.buffer.slice(0,chunk.n)
    this.shared=sharedVertices(this.rest,this.parts)
    this.group={npc:true,lod:0,n:chunk.n,x:0,z:0,minY:0,maxY:0,buffer:this.rest.slice()}
  }
  animate(person,pose,lamps){
    const bones=pose.bones??frameFor(person,pose),group=this.group
    const src=this.rest,d=group.buffer
    const [x,y,z]=pose.center,scale=person.scale
    group.x=x;group.z=z
    group.soles=[[...bones.shoe0.p,scale],[...bones.shoe1.p,scale]]
    group.minY=y-.24;group.maxY=y+2.3
    const nearby=lamps.filter(l=>abs(l.p[0]-x)<l.r+1&&abs(l.p[2]-z)<l.r+1)
    const shade=person.gear===3?.76:1
    const waist=this.waist,hip=bones.hip,invScale=1/(scale*scale)
    for(const {name,second,from,to,target} of this.parts){
      const a=bones[name],b=second?bones[second]:null
      const tucked=waist&&(name.startsWith('thigh')||name==='hip')
      const ax=a.x,ay=a.y,az=a.z,ap=a.p
      const bx=b?.x,by=b?.y,bz=b?.z,bp=b?.p
      for(let k=from;k<to;k+=stride){
        const previous=this.shared[k/stride]
        if(previous>=0){
          d[k]=d[previous];d[k+1]=d[previous+1];d[k+2]=d[previous+2]
          d[k+3]=d[previous+3];d[k+4]=d[previous+4];d[k+5]=d[previous+5]
          d[k+13]=d[previous+13];d[k+14]=d[previous+14];d[k+15]=d[previous+15]
          continue
        }
        let px=src[k],py=src[k+1],pz=src[k+2]
        let nx=src[k+3],ny=src[k+4],nz=src[k+5]
        if(target&&a.blink>0){
          const t=k-from,m=a.blink
          px=mix(px,target[t],m);py=mix(py,target[t+1],m);pz=mix(pz,target[t+2],m)
          nx=mix(nx,target[t+3],m);ny=mix(ny,target[t+4],m);nz=mix(nz,target[t+5],m)
        }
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
        // Gather the fabric under the shirt. Work in pelvic coordinates,
        // since the forward thigh can rise sharply on an uphill step.
        if(tucked&&py>-.306&&d[k+1]>hip.p[1]+(waist.hem-.102)*scale){
          const dx=d[k]-hip.p[0],dy=d[k+1]-hip.p[1],dz=d[k+2]-hip.p[2]
          const xh=(dx*hip.x[0]+dy*hip.x[1]+dz*hip.x[2])*invScale
          const zh=(dx*hip.z[0]+dy*hip.z[1]+dz*hip.z[2])*invScale+.008
          const q=(xh/waist.rx)**2+(zh/waist.rz)**2
          if(q>1){
            const yh=(dx*hip.y[0]+dy*hip.y[1]+dz*hip.y[2])*invScale
            const tuck=(1/sqrt(q)-1)*smooth(waist.hem-.099,waist.hem-.012,yh)
            d[k]+=tuck*(xh*hip.x[0]+zh*hip.z[0])
            d[k+1]+=tuck*(xh*hip.x[1]+zh*hip.z[1])
            d[k+2]+=tuck*(xh*hip.x[2]+zh*hip.z[2])
          }
        }
        d[k+13]=clamp(.39+.21*(d[k+1]-y)/scale,.27,.88)*(name==='canopy'?1:shade)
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
export { Rig, frameFor, basis, compose, at, solve, bone }
