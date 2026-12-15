import { plantClearance } from './plantClearance.js'
import { M, PI, TAU, cos, sin, min, max, abs, floor, rng, clamp, blend, tint, mix, plus, times, unit, cross, stride } from './math.js'
import { outside, region, surfaceHeight } from './terrain.js'

// Draw the branching pattern at planting time, in the district's original
// random sequence. Cross streets and their corner buildings are built later.
const nursery=new WeakMap()
export function fig(f,height=7,broad=1,boleLimit=Infinity){
  const w=f.w,r=w.random
  const wood=w.pick([0x655749,0x6a6254,0x6b6259,0x82715b])
  const lean=r(-.36,.36),bend=r(-.44,.07)
  const roots=Array.from({length:9},()=>[r(.33,.67),r(.73,1.1)])
  function branch(level){
    if(!level){
      const fans=Array.from({length:5},()=>({
        turn:r(-.47,.47),tilt:r(-.58,.89),scale:r(.73,1.22),at:r(),offset:r(-3,3),tone:r(.82,1.16),color:r()
      }))
      const roots=r()<.23?Array.from({length:4},()=>[r(-.06,.06),r(.65,1.64),r(.003,.011)]):[]
      return {fans,roots}
    }
    return {forks:Array.from({length:level===2?3:2},()=>({
      turn:r(-PI,PI),reach:r(.12,.27),lift:r(.031,.23),ratio:r(.36,.62),...branch(level-1)
    }))}
  }
  const limbs=Array.from({length:6},(_,i)=>({
    turn:i*TAU/6,reach:r(.12,.29),lift:r(.48,.75),ratio:r(.42,.69),...branch(2)
  }))
  let queue=nursery.get(w)
  if(!queue)nursery.set(w,queue=[])
  queue.push({x:f.x,y:f.y,z:f.z,side:Math.round(f.s),height,broad,wood,lean,bend,roots,limbs,boleLimit})
  // The two freestanding foot-of-hill planters follow the last crossing.
  // They also finish pending terrace trees in callers using only fig().
  if(!w.runs?.length||Math.abs(f.s)<.001)growTrees(w)
}

// A stair planter is sometimes enclosed by a crossing built later in the
// same pass. Keep its original detail level while waiting for that wall.
export function afterCrossings(w,draw){
  const queue=nursery.get(w)
  if(!queue){draw();return}
  const lod=w.lod
  ;(queue.foliage??=[]).push(()=>w.detail(lod,draw))
}

// A standalone terrace generator can explicitly finish a partial district.
export function growTrees(w){
  const queue=nursery.get(w)
  if(!queue)return
  nursery.delete(w)
  for(const draw of queue.foliage??[])draw()
  const stairs=[...(w.runs??[]),...(w.loops||[]).flatMap(l=>l.stairs)]
  const first=w.trees?.length??0
  for(const [i,seed] of queue.entries())grow(w,stairs,seed,first+i)
}

const angles=[0,.47,-.47,.93,-.93,1.53,-1.53,2.2,-2.2,PI]
const greens=[0x597031,0x6c803c,0x465d2c,0x75873e,0x849044,0x3e512a,0x738438]
function grow(w,stairs,seed,id){
  const f=w.root,r=rng(0x6719+id*6371),{side,wood,broad}=seed
  let {x,y,z,height}=seed
  const buildings=(w.mapBlocks??[]).filter(b=>outside(b,x,z)<11).map(b=>({
    x1:b.x1,x2:b.x2,z1:b.z1,z2:b.z2,
    bottom:b.door[1]-2.5,top:b.door[1]+b.levels*3+1.2
  }))
  // Include the eave and leave room for wind displacement near masonry.
  function free(x,y,z){
    let d=20
    for(const b of buildings){
      if(y<b.bottom||y>b.top)continue
      d=min(d,max(b.x1-x,x-b.x2,b.z1-z,z-b.z2))
    }
    return d
  }
  const edge=a=>side===1?a.x2:a.x1
  const run=side&&stairs.find(a=>z>a.z1&&z<a.z2&&abs((x-edge(a))*side-1.072)<.01)
  // A trunk and its root flare stand beside a terrace door, never on the
  // 1.8 m path straight out of it.
  const doors=(w.doorways??[]).filter(d=>abs(d.p[0]-x)<9&&abs(d.p[2]-z)<9&&abs(d.p[1]-y)<1.6)
  function approach(x,z){
    let d=20
    for(const {p,out,width} of doors){
      const fwd=(x-p[0])*out[0]+(z-p[2])*out[2],across=abs((x-p[0])*out[2]-(z-p[2])*out[0])
      d=min(d,max(-.1-fwd,fwd-1.8,across-width/2-.25))
    }
    return d
  }
  let space=1.02
  if(run){
    const target=height*.111
    let best=-100
    // Fit the entire buttress on the terrace, behind its stone curb.
    for(let d=.48;d<3.8;d+=.069){
      const tx=edge(run)+side*d
      for(let tz=run.z1+.095;tz<run.z2-.06;tz+=.067){
        const radius=min(target,d-.425,4.34-d,tz-run.z1-.032,run.z2-tz-.032,free(tx,y,tz)-.048,approach(tx,tz)-.03)
        const score=radius-.035*Math.hypot(tx-seed.x,tz-seed.z)
        if(score>best){
          x=tx;z=tz;best=score;space=radius
        }
      }
    }
    y+=.008
  }
  if(space<.102)return
  // A narrow masonry fissure can support a sapling, not an old trunk.
  height=min(height,3.46+space*9.7)
  if(space<.27)height=3.6+space*4
  const clear=plantClearance(w,x,y,z,height+2.8,1.21,height*1.38+2.6)
  function room(a,b,r){
    // The two foot-of-hill planters are followed by the service line
    // over the lower street. Keep the outer corners below its crossarms.
    if(!side&&max(a[2],b[2])+r>z+1.84&&
      max(outward*a[0],outward*b[0])+r>abs(x)+.28)return false
    return clear(a,b,r)
  }
  const R=min(height*.046,space*.389,seed.boleLimit)
  const list=w.trees??=[]
  // Neighbouring crowns change their leaves weeks apart along the same steps.
  const tree={x,y,z,height,offset:Math.round(rng(Math.imul(id+7,0x2c1b3c6d)^0x297a2d39)(-20,20)),tips:[]}
  const treeIndex=list.push(tree)-1
  const outward=side||Math.sign(x)
  const base=[x,y-.127,z]
  const fork=[x-outward*clamp(.27+seed.lean,.06,.59),y+height*.375,z+seed.bend*min(.45,space*.64)]
  // A shallow S-shaped trunk and alternating thin longitudinal flutes.
  function spine(t){
    const p=blend(base,fork,t)
    p[0]+=outward*R*.35*sin(4.1*t)
    p[2]+=R*.47*sin(TAU*t)
    return p
  }
  for(let k=0;k<5;k++){
    const a=spine(k/5),b=spine((k+1)/5)
    f.bar(blend(b,a,1.04),blend(a,b,1.06),R*[1.59,1.26,1.05,.97,.9][k],
      M.bark,wood,13,R*[1.25,1.04,.95,.89,.81][k])
  }
  w.detail(1,()=>{
    for(const [i,[width,tone]] of seed.roots.entries()){
      const angle=TAU*(i+r(-.26,.26))/9
      const reach=R*r(1.88,2.47)
      let a=[x+reach*cos(angle),y-.032,z+reach*sin(angle)],radius=R*.19
      const scale=r(.77,1.04)
      for(const u of [.093,.18,.33,.55,.79,1]){
        const b=spine(u*scale),v=angle+r(-.12,.12)+.51*u
        const off=R*(.59+.72*(1-u)+1.25*(1-u)**9)
        b[0]+=off*cos(v);b[2]+=off*sin(v)
        const next=width*R*(.95-.72*u)
        f.bar(blend(b,a,1.05),blend(a,b,1.045),radius,M.bark,tint(wood,tone),5,next)
        radius=next;a=b
      }
    }
    for(let j=0;j<3;j++){
      const t=r(.29,.79),u=r(0,TAU),p=spine(t),h=R*r(1.05,1.61)
      const q=[p[0]+h*cos(u),p[1]+R*r(.04,.76),p[2]+h*sin(u)]
      f.bar(p,q,R*.37,M.bark,wood,8,R*.23,true)
      f.bar(q,[q[0]+.005*cos(u),q[1]+.002,q[2]+.005*sin(u)],R*.19,M.wood,0x473826,8,R*.18,1)
    }
  })
  // Later additions draw from their own sequence so the branching above,
  // and therefore every crown outline, stays exactly as planted.
  const q=rng(0x3b1f+id*7919)
  const old=clamp((R-.05)/.17)
  // Grey fig bark, paler where lichen grows on the upper side of old wood.
  const lichen=(c,k)=>q()<.3+.35*old?hexMix(c,0x8d8f78,q(.1,.34)*k):tint(c,q(.92,1.06))
  const bole=t=>{
    const k=min(4,floor(t*5)),u=t*5-k
    return R*mix([1.59,1.26,1.05,.97,.9][k],[1.25,1.04,.95,.89,.81][k],u)
  }
  // Aerial roots that reached the soil fuse into the bole and spiral down
  // it, thickening towards the ground, as on any old Chongqing fig.
  w.detail(2,()=>{
    const strands=old>.15?Math.round(1+6*old*q(.55,1)):0
    for(let i=0;i<strands;i++){
      const theta=q(0,TAU),top=q(.5,.93),spiral=q(-.95,.95),r0=R*q(.045,.1)
      const col=lichen(tint(wood,q(.84,1)),.6)
      let prev,radius
      for(let j=0;j<=7;j++){
        const rr=r0*(1+.85*j/7),t=mix(top,.035,j/7)
        const c=spine(t),out=bole(t)+rr*.28,a=theta+spiral*j/7
        const p=[c[0]+out*cos(a),c[1],c[2]+out*sin(a)]
        if(prev)f.bar(prev,p,radius,M.bark,col,5,rr)
        prev=p;radius=rr
      }
    }
  })
  // Limbs taper and wander a little between forks rather than running as
  // straight prisms. Phones keep the single straight piece.
  function limb(a,b,r0,r1,col,sides){
    const wobble=[q(-.026,.026),q(-.01,.024),q(-.026,.026),q(-.01,.024),q(.95,1.05),q(.95,1.05),q(.95,1.05)]
    const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const pieces=w.compact||len<.5?1:len<1.2?2:3
    const d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]])
    const across=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),lift=cross(across,d)
    const round=w.compact?sides:r0>.075?10:sides
    let prev=a
    for(let i=1;i<=pieces;i++){
      const t=i/pieces
      const p=i===pieces?b:plus(blend(a,b,t),plus(times(across,len*wobble[2*i-2]),times(lift,len*wobble[2*i-1])))
      f.bar(i>1?blend(p,prev,1.03):prev,i<pieces?blend(prev,p,1.035):p,mix(r0,r1,(i-1)/pieces),M.bark,
        tint(col,wobble[3+i]),round,mix(r0,r1,t))
      prev=p
    }
  }
  // Bundles of fine aerial roots hang from old limbs. They stay clear of
  // walls and stop well above the heads of people on the steps below.
  function beard(p,radius,level){
    const chance=old*(level===2?.5:.2)
    const roll=q(),n=1+floor(q(0,1+3.6*old)),spread=radius*1.2+.03
    const col=[0x7a5b42,0x8b6a4a,0x6e5a49][floor(q(0,3))]
    const strands=Array.from({length:n},()=>[q(-1,1),q(-1,1),q(.22,.45+1.7*old*q(.3,1)),
      q(.003,.006+.006*old),q(0,TAU),q(.025,.07),q(2.5,6)])
    if(roll>chance||w.compact)return
    for(const [u,v,hang,r0,phase,sway,freq] of strands){
      const top=[p[0]+u*spread,p[1]-radius*.75,p[2]+v*spread]
      if(free(...top)<.12)continue
      const steps=max(3,Math.round(hang/.16))
      let a=top,ra=r0
      for(let j=1;j<=steps;j++){
        const t=j/steps
        // Fine roots kink where they once caught on bark or a neighbour.
        const wave=sway*t*(1-.35*t)
        const b=[top[0]+wave*sin(phase+t*freq),top[1]-hang*t,top[2]+wave*cos(phase*1.3+t*freq*.7)]
        const ground=region(w,b[0],b[2])
        const lowest=ground?surfaceHeight(ground,b[0],b[2],true)+2.3:y+1.25
        if(b[1]<lowest||free(...b)<.1||!room(a,b,.012))break
        const rb=r0*(1-.55*t)
        f.bar(a,b,ra,M.bark,tint(col,1+.28*t*t),3,rb)
        a=b;ra=rb
      }
    }
  }
  // On a stair terrace the roots find the joint under the coping and creep
  // down the face of the retaining wall towards the steps.
  w.detail(1,()=>{
    const count=old>.35?1+floor(q(0,1+3.2*old)):0
    const picks=Array.from({length:4},()=>[q(-.95,.95),q(.013,.02+.016*old),q(0,TAU),q(-.22,.22),q(),q(-1,1)])
    if(!run||!count)return
    const X=edge(run)+side*.042
    const wall=wallFace(w,X,side,z,y)
    if(!wall)return
    for(const [dz,r0,phase,lean,fork,turn] of picks.slice(0,count)){
      const zs=clamp(z+dz,wall.z1+.25,wall.z2-.25)
      const top=min(wall.y2,y-.026)-.06
      creep(wall,X,zs,top,r0,phase,lean,fork,turn)
    }
  })
  function creep(wall,X,zs,top,r0,phase,lean,fork,turn){
    const span=run.z2-run.z1
    const bottom=zq=>{
      // The sloping curb along the foot of the wall, or the tread itself.
      const station=clamp((zq-run.z1)/span)
      const g=region(w,X-side*.3,zq)
      const tread=g?surfaceHeight(g,X-side*.3,zq,true):-Infinity
      return max(tread+.06,run.y-(run.drop??0)*station+.22)
    }
    const col=hexMix(wood,0x7b6a55,.35)
    // A root pressed to masonry is flattened: most of its girth sits in
    // the joints, so only a low rounded ridge stands proud of the stone.
    const path=(from,z0,drift,length,r,seed)=>{
      const steps=max(4,Math.round(length/.11))
      const a1=.04+.05*seed,a2=.015+.02*(1-seed),f1=3+4*seed,f2=9+5*seed
      let prev=null
      for(let j=0;j<=steps;j++){
        const t=j/steps,rr=r*(1-.62*t)
        const zq=z0+drift*t+a1*sin(phase+t*f1)+a2*sin(phase*2.1+t*f2)-a1*sin(phase)-a2*sin(phase*2.1)
        const p=[X-side*rr*.3,from-length*t,zq]
        if(p[1]<bottom(zq)+rr||zq<wall.z1+.05||zq>wall.z2-.05)break
        if(prev&&wall.blocked(prev.p,p,rr*.7))break
        if(prev)f.bar(prev.p,p,prev.rr,M.bark,tint(col,1+.12*t),6,rr)
        prev={p,rr,t}
      }
      return prev
    }
    const length=top-bottom(zs+lean)
    if(length<.3)return
    path(top,zs,lean,length,r0,fork)
    // One or two thinner roots split off and wander across the courses.
    for(let k=0;k<(fork>.7?2:fork>.3?1:0);k++){
      const at=.2+.3*k+.12*fork
      const z0=zs+lean*at+.04*sin(phase+k)
      path(top-length*at,z0,turn*(k?-.5:.5)+lean*.4,length*(1-at)*(.8-.2*k),r0*(.62-.14*k),(fork*3.7+k*.41)%1)
    }
  }
  function tip(a,b,theta,fan,k){
    // Alternate along the twig. Keep the entire spray inside its free
    // envelope so both the close leaf geometry and far proxy fit.
    const root=blend(a,b,k===4?1:.46+.13*k+.11*fan.at)
    const [x0,y0,z0]=root
    const yaw0=-theta+(k%2===0?1:-1)*(4-k)*.47+fan.turn
    const tilt=max(fan.tilt,y0-y<3.35?.09:-.56)
    let scale=clamp(height*.163,.78,1.13)*fan.scale
    const ct=cos(tilt),st=sin(tilt)
    for(let pass=0;pass<4;pass++,scale*=.76){
      const margin=.86*scale+.185
      for(const angle of angles){
        const yaw=yaw0+angle,c=cos(yaw),s=sin(yaw)
        let valid=true
        for(let j=0;j<5;j++){
          const reach=j*.415*scale
          if(free(x0+c*reach*ct,y0+reach*st,z0-s*reach*ct)<margin){
            valid=false;break
          }
        }
        if(!valid)continue
        const end=[x0+c*1.57*scale*ct,y0+1.57*scale*st,z0-s*1.57*scale*ct]
        const windRoom=.76*scale+.21
        if(!room(root,end,windRoom))continue
        const offset=tree.offset+fan.offset
        const tone=fan.tone*clamp(.69+.34*(y0-y)/height,.77,1.07)
        ;(w.sprays??=[]).push({root,yaw,tilt,scale,offset,tree:treeIndex,variant:floor(r(0,6)),tone})
        const g=f.child(x0,y0,z0,yaw)
        const pt=(u,v)=>[scale*(u*ct-v*st),scale*(u*st+v*ct),scale*v*fan.turn]
        const col=tint(greens[floor(fan.color*greens.length)],tone)
        g.face(pt(-.07,-.56),pt(1.56,-.56),pt(1.56,.61),pt(-.07,.61),
          M.ivy,col,[.55,.75,1.16,1.02],[0,0,1,1])
        if(k===4)tree.tips.push([x0+c*scale*.82*ct,y0+scale*.82*st,z0-s*scale*.82*ct])
        return
      }
    }
  }
  function extend(a,radius,theta,lift,branch,level){
    const reach=height*branch.reach*broad
    let b,dir
    for(const shrink of [1,.63,.32]){
      for(const turn of angles){
        dir=theta+turn
        const dx=cos(dir)*reach*shrink,dz=sin(dir)*reach*shrink
        const tx=a[0]+dx,tz=a[2]+dz,ty=a[1]+lift
        if(free(tx,ty,tz)<(level===2?.48:.97)*shrink+.17)continue
        if([.2,.4,.6,.8].some(u=>free(a[0]+u*dx,a[1]+u*lift,a[2]+u*dz)<radius+min(.093,space*.47)))continue
        const candidate=[tx,ty,tz]
        if(!room(a,candidate,radius*(level?1.85:1.06)+.024))continue
        if(!room(candidate,candidate,[.91,.64,.37][level]*shrink))continue
        b=candidate;break
      }
      if(b)break
    }
    if(!b)return
    const shade=tint(wood,.91+level*.038)
    if(level){
      const m=blend(a,b,.46)
      m[0]-=sin(dir)*radius*.77;m[1]+=radius*.52;m[2]+=cos(dir)*radius*.77
      const bark=lichen(shade,level*.5)
      limb(a,blend(a,m,1.04),radius,radius*.82,bark,6)
      limb(blend(b,m,1.04),b,radius*.84,radius*.6,bark,6)
      w.detail(2,()=>beard(blend(a,m,q(.25,.95)),radius,level))
      for(const [i,child] of branch.forks.entries()){
        const angle=dir+(i-(branch.forks.length-1)*.5)*1.37+child.turn*.29
        const p=blend(m,b,i===0?.44:1)
        extend(p,radius*child.ratio,angle,child.lift*height,child,level-1)
      }
    }else{
      f.bar(a,b,radius,M.bark,shade,4,radius*.43)
      branch.fans.forEach((fan,k)=>tip(a,b,dir,fan,k))
      w.detail(1,()=>{
        for(const [u,length,width] of branch.roots){
          const p=blend(a,b,.73+u)
          const q=[p[0]+u,max(y+2.45,p[1]-length),p[2]+u*.6]
          if(q[1]<p[1]-.14&&free(...q)>.14&&clear(p,q,.036))f.bar(p,q,width,M.bark,0x493d2b,3,.0018)
        }
      })
    }
  }
  for(const [i,branch] of seed.limbs.entries()){
    const p=spine(i===5?1:r(.69,.97))
    const rise=max(height*branch.lift,2.46)+y-p[1]
    extend(p,R*branch.ratio,branch.turn+r(-.26,.26),rise,branch,2)
  }
}

function hexMix(a,b,t){
  const ch=k=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t)
  return (ch(16)<<16)|(ch(8)<<8)|ch(0)
}

// The retaining wall of a stair terrace faces the steps. Return its extent
// and a test against anything fixed to it, such as meter boxes and signs.
function wallFace(w,X,side,zc,yTop){
  let wall=null
  const near=[]
  for(const g of w.cells.values()){
    if(g.lod<0||abs(g.x-X)>8||abs(g.z-zc)>8)continue
    const v=g.buffer
    for(let i=0;i<g.n;i+=4*stride){
      let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity,z1=Infinity,z2=-Infinity
      for(let k=i;k<i+4*stride;k+=stride){
        x1=min(x1,v[k]);x2=max(x2,v[k]);y1=min(y1,v[k+1]);y2=max(y2,v[k+1]);z1=min(z1,v[k+2]);z2=max(z2,v[k+2])
      }
      if(z2<zc-1.6||z1>zc+1.6||y1>yTop+.1||y2<yTop-6)continue
      const m=v[i+8]|0
      if(m===M.block&&g.lod===0&&abs(v[i+3]+side)<.05&&abs(x1-X)<.012&&abs(x2-X)<.012&&
        z1<=zc&&z2>=zc&&y2>yTop-.15&&(!wall||y2-y1>wall.y2-wall.y1)){
        wall={y1,y2,z1,z2}
        continue
      }
      if(m===M.leaf||m===M.ivy||m===M.creeper||m===M.flower||m===M.ficus)continue
      // Ignore the wall plane itself, the long sloping curb at its foot and
      // anything more than a few centimetres out from the stone.
      if(x2-x1<.004&&abs(x1-X)<.008)continue
      if(y2-y1>.5&&z2-z1>1)continue
      const front=side>0?X-x1:x2-X,back=side>0?X-x2:x1-X
      if(front<-.002||back>.06)continue
      near.push([x1,x2,y1,y2,z1,z2])
    }
  }
  if(!wall)return null
  wall.blocked=(a,b,r)=>{
    const lo=[min(a[0],b[0])-r,min(a[1],b[1])-r,min(a[2],b[2])-r]
    const hi=[max(a[0],b[0])+r,max(a[1],b[1])+r,max(a[2],b[2])+r]
    return near.some(([x1,x2,y1,y2,z1,z2])=>x1<hi[0]&&x2>lo[0]&&y1<hi[1]&&y2>lo[1]&&z1<hi[2]&&z2>lo[2])
  }
  return wall
}
