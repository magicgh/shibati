import { plantClearance } from "./plantClearance.js"
import { afterCrossings } from "./figTree.js"
import { outside } from "./terrain.js"
import { TAU, cos, sin, tint, M, floor, blend, rng, clamp, PI, max } from "./math.js"

function vine(f,x,y,z,size,density=8){
  const w=f.w,r=w.random
  const green=w.pick([0x425730,0x4a6c2b,0x6d793c,0x737e46,0x41693d,0x617a2b])
  const growth=rng(floor((f.x+x+31)*24571+(f.z+z+19)*51613))
  const narrow=growth()<.48
  const curb=z===.34
  if(curb){z=.533;y+=.007}
  const blades=[],rows=[0,.32,.69,1]
  for(let i=0;i<density;i++){
    const angle=TAU*i/density+r(-.23,.23),dx=cos(angle),dz=sin(angle)
    const k=size*r(.4,1.1),len=k*r(.64,1.21),lift=r(.37,1.02)
    const width=r(.07,.24)*k*(narrow?.56:.84)
    const c=tint(green,r(.67,1.3))
    // An arched strap leaf folds along its midrib. The outer rosette
    // droops and twists. Its inner leaves grow towards the light.
    const leaf=i/density,reach=k*(.42+.52*leaf)
    const twist=growth(-.63,.63),curve=growth(-.17,.17)
    const limits=z<0?max(.04,-z-.082):Infinity
    const factor=clamp(limits/max(.001,dz*reach+width+.18*k))
    const point=(t,s)=>{
      const u=t*t*.58+t*.42
      const span=width*(.24+.76*sin(PI*t)**.72)
      const offset=span*s+curve*k*sin(t*PI)
      const bend=len*(t*(1.63-.31*leaf)-t*t*(1.13+.26*leaf-lift*.55))
      const py=t?y+bend+span*(s*twist*t-.25*Math.abs(s)):y
      const pz=z+factor*(reach*u*dz+dx*offset)
      // The cap projects up to z=.365. Keep both ends of each chord on
      // the free side of an inclined plane through the coping.
      const front=curb?max(.515-.38*(py-y),pz):pz
      return [x+reach*u*dx-dz*offset,py,front]
    }
    const points=[]
    for(const t of rows)for(const s of [-1,0,1])points.push(point(t,s))
    blades.push({points,c})
  }
  afterCrossings(w,()=>{
    const [px,py,pz]=f.at(x,y,z)
    const blocks=(w.mapBlocks??[]).filter(b=>outside(b,px,pz)<size*1.6&&
      py>b.door[1]-2.48&&py<b.door[1]+b.levels*2.82+.27)
    if(blocks.some(b=>outside(b,px,pz)<.038))return
    const clear=plantClearance(w,px,py,pz,size*1.5,-.025,size*1.45)
    function hits(points){
      const path=points.map(p=>f.at(...p))
      for(let i=0;i<path.length;i++){
        const q=path[i]
        if(blocks.some(b=>outside(b,q[0],q[2])<.049))return true
        if(i>=3&&!clear(path[i-3],q,i<6?.003:i<9?.018:.032))return true
        if(i>=3&&i%3&&!clear(path[i-1],q,i<6?.016:.039))return true
      }
      return false
    }
    for(const {points,c} of blades){
      // Shorten a blade growing towards a corner instead of cutting off
      // its tip on the wall, which can show through in an adjacent room.
      let fit
      for(const scale of [1,.73,.48,.27]){
        const test=scale===1?points:points.map(([u,v,t])=>[x+(u-x)*scale,v,z+(t-z)*scale])
        if(!hits(test)){fit=test;break}
      }
      if(!fit)continue
      const light=[.43,.79,1.02,1.09]
      for(let j=0;j<3;j++)for(const sign of [-1,1]){
        const from=j*3+1,to=from+3
        const a=light[j],b=light[j+1]
        f.face(fit[from],fit[from+sign],fit[to+sign],fit[to],M.leaf,c,
          [a,a*.84,b*.88,b],[.5,rows[j],.5*sign,rows[j+1]-rows[j]])
      }
    }
  })
}
function pot(f,x,y,z,size=.24,obstacle=false){
  const w=f.w,r=w.random,c=w.pick([0xa76547,0x955238,0x8c4934,0x6c7266,0x637873,0x77604f])
  const h=size*r(1.31,1.88)
  ;(w.pots??=[]).push({p:f.at(x,y,z),radius:size*.69,base:f.y,angle:f.a,local:[x,y,z]})
  f.bar([x,y,z],[x,y+h,z],size*.69,M.concrete,c,9,size)
  f.bar([x,y+h*.87,z],[x,y+h*1.03,z],size*1.04,M.concrete,tint(c,1.15),9)
  // Thick fired lip, recessed soil and a dark inner edge.
  w.detail(2,()=>{
    const ring=(a,h0,r0)=>[x+size*r0*cos(a),y+h*h0,z+size*r0*sin(a)]
    for(let i=0;i<9;i++){
      const a=TAU*i/9,b=TAU*(i+1)/9
      const p=ring(a,1.03,1.04),q=ring(b,1.03,1.04)
      const u=ring(a,1.028,.896),v=ring(b,1.028,.896)
      f.face(p,q,v,u,M.concrete,tint(c,1.19+.1*cos(i+z)),[.91,.91,.74,.74])
      f.face(u,v,ring(b,.986,.889),ring(a,.986,.889),M.concrete,c,[.64,.64,.34,.34])
    }
  })
  f.bar([x,y+h*.97,z],[x,y+h,z],size*.97,M.stone,0x312921,9,size*.97,1)
  w.detail(1,()=>vine(f,x,y+h,z,size*r(2.2,4),floor(r(8,17))))
  if(obstacle)f.barrier(x,z,size*1.72,size*1.72)
}
function bough(f,pos,radius,count,small=false){
  const w=f.w,r=w.random
  for(let k=0;k<count;k++){
    let angle=r(0,TAU),tilt=r(-1.24,1.1),size=radius*r(.82,1.85)
    let x=pos[0]+r(-.55,.55)*radius,y=pos[1]+r(-.42,.5)*radius,z=pos[2]+r(-.65,.65)*radius
    let c=w.pick(small?[0x556b30,0x516c31,0x728241]:[0x597031,0x6c803c,0x465d2c,0x75873e,0x849044,0x3e512a,0x738438])
    const I=[cos(angle)*size,0,sin(angle)*size]
    const J=[-sin(angle)*sin(tilt)*size,size*cos(tilt),cos(angle)*sin(tilt)*size]
    let pt=(i,j)=>[x+I[0]*i+J[0]*j,y+J[1]*j,z+I[2]*i+J[2]*j]
    // The old distant leaf cluster is retained as an inexpensive proxy in the
    // skyline and for the hemispherical light bake. Near the camera the same
    // tip branches into true 3D sprays with curled individual leaves.
    const shrub=count===23
    const list=w.sprays??=[]
    const seed=rng(0x14fa0+list.length*95683)
    const yaw=TAU*k/count+angle*.55
    const tilt0=shrub?seed(.12,1.24):seed(-.79,1.17)
    const sc=shrub?seed(.49,.72):clamp(radius*.71*seed(.69,1.21),.66,1.39)
    const root=f.at(...pos)
    const shift=seed(-12,14)
    list.push({root, yaw, tilt:tilt0, scale:sc, offset:shift, variant:floor(seed(0,4)), tone:seed(.76,1.13)})
    if(shrub){
      const g=w.root.child(...root,yaw)
      const p=(x,y)=>[sc*(x*cos(tilt0)-y*sin(tilt0)),sc*(x*sin(tilt0)+y*cos(tilt0)),0]
      g.face(p(-.07,-.49),p(1.42,-.49),p(1.42,.51),p(-.07,.51),M.ivy,c,[.51,.76,1.03,.85],[0,0,1,1])
    }else f.face(pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),M.ivy,c,[.59,.59,1.11,1.11],[0,0,1,1])
  }
}
function creeper(f,x,y,z,len=1.55){
  const w=f.w,r=w.random
  const pr=rng(floor((f.x+20)*17391+(f.z+39)*52704+x*751))
  // Low runners follow the face of the retaining wall. Balcony vines
  // hang freely over the parapet, out of reach of passing pedestrians.
  const wall=z>-.2
  z=wall?-.144:z<-.75?-1.035:-.513
  const bunch=[]
  const flowers=pr()<.37
  const bract=pr()>.55?0xb73a54:0xb52450
  for(let k=0;k<6;k++){
    const s=x+r(-.53,.53)
    const end=[s+r(-.17,.17),y-len*r(.28,1.32),z-r(0,wall?.005:.058)]
    const start=[s,y,z]
    const phase=pr(0,TAU)
    const at=t=>{
      const p=blend(start,end,t)
      p[0]+=.057*sin(t*7+phase)
      p[2]-=wall?.001+.004*cos(t*6.63+phase):.026+.044*cos(t*6.63+phase)
      if(wall)p[2]+=.079*clamp((y-p[1]-.336)*6.2)
      return p
    }
    const joint=at(0),nodes=[]
    bunch.push({s,joint,nodes})
    for(let j=0;j<5;j++){
      const next=at((j+1)*.2)
      const p=blend(j?nodes[j-1].next:joint,next,pr(.1,.86)),c=w.pick([0x607e3c,0x657937,0x425735])
      const size=wall?r(.087,.162):r(.11,.24),sign=j%2?-1:1
      const sprout=f.child(...p,wall?pr(-.037,.037):pr(-.61,.55))
      const dx=pr(.32,.95)*size*sign,dz=-pr(.34,.95)*size*(wall?.114:1)
      const middle=[dx*.64,size*pr(-.11,.31),dz*.61],tip=[dx,-size*pr(.25,1.03),dz]
      const width=size*pr(.24,.49)
      const petals=[]
      nodes.push({next,draw(clear){
        const root=sprout.at(0,0,0)
        // The hinge sits on the stem. Only the blade and bracts yield
        // to a window sill beyond it.
        const edge=(p,side)=>[p[0]+side*width,p[1]-.18*width,p[2]+side*sign*width*(wall?.062:.44)]
        const end=sprout.at(...tip)
        if(!clear(root,end,.017))return
        for(const side of [-1,1]){
          const shoulder=sprout.at(...edge(middle,side))
          if(!clear(root,shoulder,.014)||!clear(shoulder,sprout.at(...edge(tip,side)),.019))return
        }
        for(let side of [-1,1]){
          const offset=p=>edge(p,side)
          const u=side<0?.5:-.5
          sprout.face([0,0,0],offset([0,0,0]),offset(middle),middle,M.creeper,c,[.43,.49,.85,1],[.5,0,u,.48])
          sprout.face(middle,offset(middle),offset(tip),tip,M.creeper,c,[1,.85,.98,1.06],[.5,.48,u,.52])
        }
        for(const show of petals)show()
      }})
      if(flowers&&pr()<.43){
        const q=sprout.child(...middle,pr(0,TAU))
        for(let j=0;j<3;j++){
          const d=q.child(0,0,0,j*TAU/3)
          const w=pr(.018,.036)*(wall?.43:1),h=pr(.025,.071)*(wall?.64:1),c=tint(bract,pr(.67,1.31))
          const k=wall?.21:1
          petals.push(()=>d.face([0,0,0],[-w,h*.6,.024*k],[.002,h,.069*k],[w,h*.51,.037*k],M.flower,c,[.44,.92,1.35,.86],[0,0,1,1]))
        }
        petals.push(()=>q.bar([0,0,0],[0,.039,0],.006,M.flower,0xe3c780,4,.0035))
      }
    }
  }
  // Delay placement until the adjacent wing and window frames exist, but
  // consume all procedural choices above in the original construction order.
  afterCrossings(w,()=>{
    const [a,b,d]=f.at(x,y,z)
    const clear=plantClearance(w,a,b,d,1.43,-1.36*len-.29,.32)
    for(const {s,joint,nodes} of bunch){
      const root=f.at(...joint)
      if(!clear(root,root,.012))continue
      // The vine folds back over its architectural support. Its first
      // hanging node connects to the rail, parapet or wall cap.
      const anchor=z<-.75?[s,y+.25,-.893]:[s,y+.034,-.31]
      if(wall){
        // The coping projects 10.5 cm beyond the retaining wall. Let the
        // stem hook over its outer edge and hang down the exposed face.
        const heel=[s,y-.069,.046],crest=[s-.032,y-.023,.022]
        const bend=[joint[0],y-.031,-.14]
        f.bar(heel,crest,.011,M.wood,0x5a522c,4,.009)
        f.bar(crest,bend,.009,M.wood,0x524325,4,.007)
        f.bar(bend,joint,.007,M.wood,0x564325,4,.005)
      }else f.bar(anchor,joint,.008,M.wood,0x534328,4,.005)
      let prev=joint
      for(const [j,{next,draw}] of nodes.entries()){
        if(!clear(f.at(...prev),f.at(...next),.014))break
        f.bar(prev,next,.005-.00054*j,M.wood,0x59492b,3,.005-.00054*(j+1))
        draw(clear)
        prev=next
      }
    }
  })
}

export { vine, pot, bough, creeper }
export { fig, growTrees } from "./figTree.js"
