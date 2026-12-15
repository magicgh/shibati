// Anatomical skinning in metres. All limb profiles use the same rest pose,
// shoulders/hips at y=0 and the cuff or trouser hem at decreasing y.
import { abs, clamp, cos, cross, dot, max, min, mix, plus, sin, smooth, sqrt, stride, sub, times, unit } from './math.js'
import { World } from './world.js'
import { hookDistance, polePoint } from './humanPorter.js'
import { footRoll, hipPath } from './humanStride.js'
import { grip, chestGrip } from './humanHands.js'
import { expression, visible } from './faceExpression.js'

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
function posture(person,pose) {
  const {age,gear}=person,{phase,slope=0}=pose
  const angle=phase*Math.PI,rest=pose.rest||0
  const wave=sin(angle)*(1-rest)+rest*.4*sin(pose.seconds*1.58),swing=cos(angle)*(1-rest)
  const porter=gear===4,haul=porter&&person.porter
  const old=smooth(.52,.953,age)
  const up=max(0,slope),down=max(0,-slope),stairs=abs(slope)
  const attitude=person.stance??0
  // An elder on a steep climb pushes down on the leading thigh with each
  // free hand in turn, bending further over the step to reach it.
  const hands=gear===0?3:gear===1||gear===3?2:gear===2?1:0
  const press=hands?smooth(.42,.86,old)*smooth(.3,.75,up)*(1-rest):0
  const weight=gear===1&&person.role==='repair'?.022:gear===1?.009:0
  const sway=-(.019+.009*stairs+.007*old+(porter?.006:.003*attitude))*wave
  const shift=cos(2*angle)
  // Climbing brings the chest over the leading foot. Going down, a loaded
  // porter keeps the trunk upright over the load and an elder stoops less.
  const carry=porter?(haul?.161:.112)*(1-.85*down)+.03*up:0
  const spinePitch=.034+.073*old*(1-.4*down)+.175*up+.016*down+carry+.2*press
    +(.009+.016*stairs)*cos(2*angle-.41)+(porter?0:attitude*(.022+.014*old))
  const twist=porter?.021:(.064-.019*stairs+.014*attitude)*(1-.157*old)
  const back=pose.shoeBack?.5*(pose.shoeBack[0]+pose.shoeBack[1])/person.scale:0
  const pelvisZ=-.042-.01*shift-.019*up+down*(.027+.027*shift)-(porter?.016:0)-back
  const hip=basis([sway,0,pelvisZ],(.069-.024*stairs)*swing,0,.036*wave)
  const body=basis(hip.p,-twist*swing,spinePitch,-.028*wave+(haul?-.023:weight+.014*attitude))
  return {hip,body,angle,wave,swing,porter,haul,old,up,down,stairs,slope,spinePitch,twist,press,hands}
}
// The palm rests on the front of the thigh just above the knee, the wrist
// raised a little so the curled fingers close over the trouser leg. It
// slides up the thigh while the straightening leg is beyond the arm.
function thighPalm(leg,shoulder,sign,depth){
  const span=(humerus+forearm)*.965
  const d=times(leg.y,-thigh),o=sub(plus(leg.p,times(leg.z,depth)),shoulder)
  const b=dot(o,d),dd=dot(d,d),disc=b*b-dd*(dot(o,o)-span*span)
  const g=disc<0?0:min(.62,(-b+sqrt(disc))/dd)
  const y=unit(plus(leg.y,times(leg.z,.3))),x=times(unit(sub(leg.z,times(leg.y,.3))),sign)
  return {g,p:plus(plus(leg.p,times(leg.z,depth)),times(d,max(g,.3))),x,y,z:cross(x,y)}
}
function blendFrame(a,b,w){
  const y=unit(plus(times(a.y,1-w),times(b.y,w)))
  const t=plus(times(a.x,1-w),times(b.x,w))
  const x=unit(sub(t,times(y,dot(t,y))))
  return {p:plus(times(a.p,1-w),times(b.p,w)),x,y,z:cross(x,y)}
}
function suspendedLoads({body,angle,wave,swing,slope,haul}){
  // Rest the pole just outboard of the collar. Pitch it into the slope
  // independently of the torso, so both ends clear the rising treads.
  const pole=basis(at(body,[.131,haul?.474:.468,-.006]),-.023*swing,
    (haul?.023:.041)*sin(2*angle-.28)-.215*slope)
  const lag=haul?.62:.42
  function suspended(sign){
    const hook=at(pole,polePoint(hookDistance*sign))
    return basis(hook,.054*wave,-.057*cos(2*angle+lag*sign),-.055*sin(angle-lag))
  }
  return {pole,basket0:suspended(-1),basket1:suspended(1)}
}
// Reserve space for the actual swing of the cartons on the outside of a
// turn. These coordinates are local to the walker, prior to side-stepping.
function loadOffsets(person,pose){
  const {basket0,basket1}=suspendedLoads(posture(person,pose))
  return [at(basket0,[0,person.porter?-.51:-.549,0]),at(basket1,[0,person.porter?-.494:-.549,0])]
}
function frameFor(person,pose) {
  const {age,scale,build,gear,variant=.5}=person
  const {phase,heading,center,foot,footYaw}=pose
  const trunk=posture(person,pose)
  const {hip,body,angle,wave,swing,porter,haul,old,up,down,stairs,spinePitch,twist}=trunk
  const paceTime=pose.seconds??phase
  const shoulder=(person.feminine?.16:.18)*(.58+build*.42)
  const layers=person.coat?1:person.jacket?.48:0
  const stepWidth=(person.feminine?.064:.076)*(.84+.16*build)
  const hips=.089*(.73+.27*build)
  const neckForward=.035*age+.015+(haul?.011:0)
  const bones={hip,body}
  const turn=basis(center,heading)
  const ankles=[]
  let hipY=hipPath(person,pose)
  // Foot trajectory is in scene units. Resolve the stride in the individual's
  // local units first, so differently sized walkers all touch the same tread.
  for(const side of [0,1]){
    const sign=side*2-1
    const local=times(sub(foot[side],center),1/scale)
    const base=[dot(turn.x,local),local[1],dot(turn.z,local)]
    const yaw=(footYaw?.[side]??heading)-heading
    const offset=rotate(basis([0,0,0],yaw),[sign*stepWidth,0,-(pose.shoeBack?.[side]||0)/scale])
    const pitch=pose.footPitch?.[side]??0
    const angle=yaw+sign*(.044+.022*old)
    const pivot=rotate(basis([0,0,0],angle),footRoll(person,pitch))
    const shoe=bones['shoe'+side]=basis(plus(plus(base,offset),pivot),angle,pitch)
    const ankle=ankles[side]=at(shoe,[0,.075,-.036])
    const joint=at(hip,[sign*hips,0,-.007])
    const delta=(ankle[0]-joint[0])**2+(ankle[2]-joint[2])**2
    const reach=ankle[1]-joint[1]+sqrt(max(.01,(thigh+shin-.0025)**2-delta))
    // Ease into the support leg limit. Hard clamping the pelvis would
    // make the knee snap back sharply just before the leading foot lands.
    hipY=min(hipY,reach)-.005*max(0,1-abs(hipY-reach)/.02)**2
  }
  // Contralateral shoulder swing and a restrained lateral weight transfer.
  hip.p[1]=hipY
  const glance=.116*sin(variant*67+paceTime*(.69+.34*variant))+.038*sin(1.73*paceTime)
    +(pose.rest||0)*.47*sin(paceTime*.964+variant*2.73)
  const chin=.051+.123*up+.292*down-.45*spinePitch+.021*sin(1.24*paceTime+variant*31)
  bones.head=compose(body,basis([.003,.609,neckForward],twist*swing*.64+glance,chin,.023*wave))
  const cycle=(paceTime+variant*12.96)%(3.31+1.843*variant)
  const blink=smooth(0,.074,cycle)*(1-smooth(.093,.192,cycle))
  if(porter)Object.assign(bones,suspendedLoads(trunk))
  for(const side of [0,1]){
    const sign=side*2-1
    const top=at(hip,[sign*hips,0,-.007]),ankle=ankles[side]
    const knee=solve(top,ankle,thigh,shin,[sign*.093,0,1])
    bones['thigh'+side]=bone(top,knee,thigh)
    if(person.role==='clerk'){
      bones['apron'+side]=bones['thigh'+side]
      bones['waist'+side]={...hip,p:top}
    }
    bones['shin'+side]=bone(knee,ankle,shin,thigh)

    const shoulderJoint=at(body,[shoulder*sign,.382,-.003])
    const lift=(porter?.113:.172-.052*stairs+.021*(person.stance??0))*(.959-.091*old)*cos(angle-.17)*sign
    const wrist=at(body,[sign*(shoulder+.054+.018*stairs+.006*old+.025*layers+(person.feminine?.007+.008*layers:0)),
      -.132+.036*swing*swing+.017*swing*sign+.012*stairs+.012*layers,
      .051+lift+.072*up+.025*down])
    let bend=[sign*(.256+.114*stairs+.437*layers+(person.feminine?.115:0)),-.35,-1]
    // A warm evening pause at a gate. Keep the other hand free for a
    // shopping bag and never release a pole, canopy or shoulder strap.
    if(side&&person.fanning&&pose.rest&&gear<2){
      const wave=sin(paceTime*7.9+variant*4.75)
      const fan=at(body,[shoulder+.079,.353+.037*wave,.25+.036*wave])
      for(let j=0;j<3;j++)wrist[j]=mix(wrist[j],fan[j],pose.rest)
      bend=[.66,-.94,-.25]
    }
    let hand
    const grasp=grip(person,side)
    if(gear===1&&!side){
      wrist[0]=shoulderJoint[0]-.11
      wrist[1]=shoulderJoint[1]-.513+.008*layers
      wrist[2]=max(top[2],shoulderJoint[2]-.04)+.044+lift*(person.role==='repair'?.166:.32)
      if(person.packing&&pose.rest){
        const draw=pose.rest*(.75+.25*sin(paceTime*2.9))
        wrist[1]+=.125*draw
        wrist[2]+=.168*draw
      }
      bend=[-.51-.32*layers,-.36,-1]
      hand=basis(wrist,-.067,-.075*swing)
      bones.shopping=basis(at(hand,grasp.center),-.067,-.075*swing)
    }
    if(gear===3&&!side){
      wrist.splice(0,3,...at(body,[-.176,.205,.166]))
      bend=[-.79,-1,-.25]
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
      bend=[.476*sign,-1,.026]
    }
    if(porter&&side){
      hand=compose(bones.pole,basis(polePoint(haul?.416:.332),0,Math.PI,.139))
      hand.p=sub(hand.p,rotate(hand,grasp.center))
      wrist.splice(0,3,...hand.p)
      bend=[.289,-1,0]
    }
    let palm=null,press=0
    if(trunk.press>0&&trunk.hands>>side&1){
      // From the late swing of that leg until it has nearly straightened.
      const lead=((phase-side+.5)%2+2)%2-.5
      palm=thighPalm(bones['thigh'+side],shoulderJoint,sign,.083*build+.034)
      press=trunk.press*smooth(-.42,-.1,lead)*(1-smooth(.48,.8,lead))*smooth(.36,.5,palm.g)
      for(let j=0;j<3;j++){
        wrist[j]=mix(wrist[j],palm.p[j],press)
        bend[j]=mix(bend[j],[sign*.83,.12,-1][j],press)
      }
    }
    const elbow=solve(shoulderJoint,wrist,humerus,forearm,bend)
    bones['upper'+side]=bone(shoulderJoint,elbow,humerus)
    bones['lower'+side]=bone(elbow,wrist,forearm,humerus)
    const pitch=-.745*Math.atan2(wrist[2]-elbow[2],elbow[1]-wrist[1])
    bones['hand'+side]=hand||basis(wrist,.093*sign,pitch,.035*wave)
    if(press>0)bones['hand'+side]=blendFrame(bones['hand'+side],{...palm,p:wrist},press)
    // Use the forearm's frame at the wrist for the root of an open palm.
    // This keeps the moving seam under the skin as the elbow swings past.
    if(!grasp||gear===1||gear===4)bones['wrist'+side]={...bones['lower'+side],p:wrist}
  }
  for(const k in bones)bones[k]=compose(turn,{
    p:times(bones[k].p,scale),
    x:times(bones[k].x,scale), y:times(bones[k].y,scale), z:times(bones[k].z,scale)
  })
  bones.head.keys=expression(person,pose)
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

// Offsets and weights of the keys that move a face this frame.
let lane=new Int32Array(16),gain=new Float64Array(16)
// Keys move the skin within the head's own frame, so their weighted sum
// holds while every weight stays within `steady` of those it was made
// with. Moods drift over seconds and most frames can reuse it.
const steady=.002
function keyOffsets(keyed,span,live){
  const memo=keyed.memo??={weights:new Float64Array(span/6),next:new Float64Array(span/6),offset:null}
  const now=memo.next
  now.fill(0)
  for(let j=0;j<live;j++)now[lane[j]/6]=gain[j]
  let same=!!memo.offset
  for(let j=0;same&&j<now.length;j++)same=abs(now[j]-memo.weights[j])<steady
  if(same)return memo.offset
  const delta=keyed.delta,records=delta.length/span
  const out=memo.offset??=new Float32Array(records*6)
  for(let r=0,b=0,q=0;r<records;r++,b+=span,q+=6){
    let a0=0,a1=0,a2=0,a3=0,a4=0,a5=0
    for(let j=0;j<live;j++){
      const w=gain[j],o=b+lane[j]
      a0+=w*delta[o];a1+=w*delta[o+1];a2+=w*delta[o+2]
      a3+=w*delta[o+3];a4+=w*delta[o+4];a5+=w*delta[o+5]
    }
    out[q]=a0;out[q+1]=a1;out[q+2]=a2;out[q+3]=a3;out[q+4]=a4;out[q+5]=a5
  }
  memo.weights.set(now)
  return out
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
  animate(person,pose,lamps,weights){
    const bones=pose.bones??frameFor(person,pose),group=this.group
    // Facial shape keys add their weighted deltas before skinning.
    const keys=this.keys?weights??bones.head?.keys??null:null
    const src=this.rest,d=group.buffer
    const [x,y,z]=pose.center,scale=person.scale
    group.x=x;group.z=z
    group.soles=[[...bones.shoe0.p,scale],[...bones.shoe1.p,scale]]
    group.minY=y-.24;group.maxY=y+2.3
    const nearby=lamps.filter(l=>abs(l.p[0]-x)<l.r+1&&abs(l.p[2]-z)<l.r+1)
    const shade=person.gear===3?.76:1
    const waist=this.waist,hip=bones.hip,invScale=1/(scale*scale)
    for(const {name,second,from,to,target,keys:shape} of this.parts){
      const a=bones[name],b=second?bones[second]:null
      // With keys attached, the closing lids are one more stored delta.
      // A blink takes over from the squinting lids instead of adding to
      // them, so the upper lid never travels past the lower one.
      const keyed=shape??null,shut=keyed?.blink?a.blink||0:0,open=1-clamp(shut)
      const span=keyed?(keyed.keys+(keyed.blink?1:0))*6:0
      // Only keys with a visible weight take part, so a resting face costs
      // no more than one without keys.
      let live=0
      if(keyed){
        if(lane.length<=keyed.keys){lane=new Int32Array(keyed.keys+1);gain=new Float64Array(keyed.keys+1)}
        if(keys)for(let j=0;j<keyed.keys;j++){
          const w=visible(keys[j]??0)*open
          if(w){lane[live]=j*6;gain[live++]=w}
        }
        if(shut){lane[live]=keyed.keys*6;gain[live++]=shut}
      }
      const slot=keyed?.slot,count=keyed?.count??0
      const offset=live?keyOffsets(keyed,span,live):null
      const morph=target&&!keyed?.blink?a.blink||0:0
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
        if(morph){
          const t=k-from,m=morph
          px=mix(px,target[t],m);py=mix(py,target[t+1],m);pz=mix(pz,target[t+2],m)
          nx=mix(nx,target[t+3],m);ny=mix(ny,target[t+4],m);nz=mix(nz,target[t+5],m)
        }
        if(offset){
          const v=(k-from)/stride,s=v<count?slot[v]:-1
          if(s>=0){
            const o=s*6
            px+=offset[o];py+=offset[o+1];pz+=offset[o+2]
            nx+=offset[o+3];ny+=offset[o+4];nz+=offset[o+5]
          }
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
export { Rig, frameFor, loadOffsets, basis, compose, at, solve, bone }
