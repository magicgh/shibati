import { plantClearance } from './plantClearance.js'
import { M, PI, TAU, cos, sin, min, max, abs, floor, rng, clamp, blend, tint } from './math.js'
import { outside } from './terrain.js'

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
  let space=1.02
  if(run){
    const target=height*.111
    let best=-100
    // Fit the entire buttress on the terrace, behind its stone curb.
    for(let d=.48;d<3.8;d+=.069){
      const tx=edge(run)+side*d
      for(let tz=run.z1+.095;tz<run.z2-.06;tz+=.067){
        const radius=min(target,d-.425,4.34-d,tz-run.z1-.032,run.z2-tz-.032,free(tx,y,tz)-.048)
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
  const tree={x,y,z,height,offset:Math.round(rng(1888+7304*id)(-12,12)),tips:[]}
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
        ;(w.sprays??=[]).push({root,yaw,tilt,scale,offset,tree:treeIndex,variant:floor(r(0,4)),tone})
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
      f.bar(a,blend(a,m,1.04),radius,M.bark,shade,6,radius*.82)
      f.bar(blend(b,m,1.04),b,radius*.84,M.bark,shade,6,radius*.6)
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
