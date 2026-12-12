import { TAU, cos, sin, tint, M, floor, blend, rng, clamp, PI, mix, smooth, plus, unit, times, sub } from "./math.js"

function vine(f,x,y,z,size,density=8){
  const w=f.w,r=w.random
  const green=w.pick([0x425730,0x4a6c2b,0x6d793c,0x737e46,0x41693d,0x617a2b])
  for(let i=0;i<density;i++){
    const a=TAU*i/density+r(-.23,.23)
    let dx=cos(a),dz=sin(a),k=size*r(.4,1.1),len=k*r(.64,1.21)
    let p=[x,y,z],q=[x+dx*k*.3,y+len*.65,z+dz*k*.3],s=[x+dx*k*.84,y+len*r(.37,1.02),z+dz*k*.84]
    let d=r(.07,.24)*k
    const strip=(point,t)=>[point[0]-dz*d*t,point[1],point[2]+dx*d*t]
    const c=tint(green,r(.67,1.3))
    f.face(strip(p,-.86),strip(p,.86),strip(q,1),strip(q,-1),M.leaf,c,[.42,.42,.81,.81],[0,0,1,.5])
    f.face(strip(q,-1),strip(q,1),strip(s,1),strip(s,-1),M.leaf,c,[.81,.81,1,1],[0,.5,1,.5])
  }
}
function pot(f,x,y,z,size=.24,obstacle=false){
  const w=f.w,r=w.random,c=w.pick([0xa76547,0x955238,0x8c4934,0x6c7266,0x637873,0x77604f])
  const h=size*r(1.31,1.88)
  ;(w.pots??=[]).push({p:f.at(x,y,z),radius:size*.69,base:f.y,angle:f.a,local:[x,y,z]})
  f.bar([x,y,z],[x,y+h,z],size*.69,M.concrete,c,9,size)
  f.bar([x,y+h*.87,z],[x,y+h*1.03,z],size*1.04,M.concrete,tint(c,1.15),9)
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
    const tag = w.branchTree
    const list=w.sprays??=[]
    const seed=rng(0x14fa0+list.length*95683)
    const yaw=TAU*k/count+angle*.55
    const tilt0=seed(-.79,1.17)
    const sc=clamp(radius*.71*seed(.69,1.21),.66,1.39)
    const root=f.at(...pos)
    const shift=tag?.offset??seed(-12,14)
    list.push({root, yaw, tilt:tilt0, scale:sc, offset:shift, variant:floor(seed(0,4)), tone:seed(.76,1.13)})
    f.face(pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),M.ivy,c,[.59,.59,1.11,1.11],[0,0,1,1])
  }
}
function fig(f,height=7,broad=1){
  const w=f.w,r=w.random,wood=w.pick([0x655749,0x6a6254,0x6b6259,0x82715b]),R=height*.049
  const groves=w.trees??=[]
  const tree={x:f.x,y:f.y,z:f.z,height,offset:Math.round(rng(1888+7304*groves.length)(-12,12))}
  groves.push(tree)
  w.branchTree=tree
  let base=[0,-.25,0],fork=[r(-.36,.36),height*.36,r(-.44,.07)]
  f.bar(base,fork,R*1.57,M.bark,wood,14,R*.92)
  w.detail(1,()=>fluting(f,base,fork,R,wood))
  for(let i=0;i<9;i++){
    const t=TAU*i/9,p=[cos(t)*R*1.8,.01,sin(t)*R*1.8]
    f.bar(p,[fork[0]+p[0]*.33,fork[1],fork[2]+p[2]*.31],R*r(.33,.67),M.bark,tint(wood,r(.73,1.1)),5,R*.24)
  }
  function split(a,b,r0,level){
    f.bar(a,b,r0,M.bark,tint(wood,.91+level*.038),level?6:4,r0*.59)
    if(!level){
      bough(f,b,height*.25,5)
      if(r()<.23){
        const p=blend(a,b,.71)
        w.detail(1,()=>{for(let i=0;i<4;i++){
          const k=r(-.06,.06)
          f.bar([p[0]+k,p[1],p[2]+k],[p[0]+k*.74,p[1]-r(.65,1.64),p[2]+k],r(.003,.011),M.bark,0x493d2b,3,.002)
        }})
      }
      return
    }
    const count=level===2?3:2
    for(let i=0;i<count;i++){
      let t=r(0,TAU),reach=height*broad*r(.12,.27)
      let p=[b[0]+reach*cos(t),b[1]+height*r(.031,.23),b[2]+reach*sin(t)]
      split(b,p,r0*r(.36,.62),level-1)
    }
  }
  for(let i=0;i<6;i++){
    let t=TAU*i/6,radius=height*broad*r(.12,.29)
    split(fork,[fork[0]+cos(t)*radius,height*r(.48,.75),fork[2]+sin(t)*radius],R*r(.42,.69),2)
  }
  w.branchTree=null
}

// Buttress roots taper back into a furrowed trunk, with overlapping ridges and
// hanging aerial roots at the fork. Separate seeds keep the street layout fixed.
function fluting(f,base,fork,R,wood){
  const r=rng(floor((f.x+25)*89171+(f.z+50)*6182))
  for(let i=0;i<11;i++){
    const t=TAU*(i+r(-.24,.24))/11
    let a=[R*2.48*cos(t),-.011,R*2.48*sin(t)]
    const h=r(.57,1.115),radius=r(.214,.43)*R
    const c=tint(wood,r(.79,1.18))
    for(let k=0;k<6;k++){
      const u=(k+1)/6
      const v=t+r(-.18,.18)+.49*u
      const b=blend(base,fork,.14+.86*u*h)
      const off=R*((1-u)*.59+.83+.5*(1-u)**4)
      b[0]+=cos(v)*off;b[2]+=sin(v)*off
      f.bar(a,b,radius*(1.1-.095*k),M.bark,c,5,radius*(.997-.095*k))
      a=b
    }
  }
  for(let k=0;k<4;k++){
    const t=r(0,TAU)
    const knot=[fork[0]*.78+cos(t)*R,fork[1]*r(.45,.94),fork[2]*.78+sin(t)*R]
    const end=plus(knot,[cos(t)*R*.49,R*r(.11,.56),sin(t)*R*.49])
    f.bar(knot,end,R*.38,M.bark,wood,9,.21*R,true)
    f.bar(end,plus(end,[cos(t)*.006,.006,sin(t)*.006]),.159*R,M.wood,0x53412d,9,.157*R,true)
  }
}

function creeper(f,x,y,z,len=1.55){
  const w=f.w,r=w.random
  const pr=rng(floor((f.x+20)*17391+(f.z+39)*52704+x*751))
  // Low runners follow the face of the retaining wall. Balcony vines
  // hang freely over the parapet, out of reach of passing pedestrians.
  const wall=z>-.2
  if(wall)z=-.053
  const flowers=pr()<.37
  const bract=pr()>.55?0xb73a54:0xb52450
  for(let k=0;k<6;k++){
    const s=x+r(-.53,.53)
    const end=[s+r(-.17,.17),y-len*r(.28,1.32),z-r(0,wall?.018:.058)]
    const start=[s,y,z]
    const phase=pr(0,TAU)
    const at=t=>{
      const p=blend(start,end,t)
      p[0]+=.057*sin(t*7+phase)
      p[2]-=wall?.007+.012*cos(t*6.63+phase):.026+.044*cos(t*6.63+phase)
      return p
    }
    let prev=at(0)
    for(let j=0;j<5;j++){
      const next=at((j+1)*.2)
      f.bar(prev,next,.005-.00054*j,M.wood,0x59492b,3,.005-.00054*(j+1))
      prev=next
      const p=at((j+pr(.1,.86))*.2),c=w.pick([0x607e3c,0x657937,0x425735])
      const size=wall?r(.087,.162):r(.11,.24),sign=j%2?-1:1
      const sprout=f.child(...p,wall?pr(-.081,.076):pr(-.61,.55))
      const dx=pr(.32,.95)*size*sign,dz=-pr(.34,.95)*size*(wall?.23:1)
      const middle=[dx*.64,size*pr(-.11,.31),dz*.61],tip=[dx,-size*pr(.25,1.03),dz]
      const width=size*pr(.24,.49)
      for(let side of [-1,1]){
        const offset=p=>[p[0]+side*width,p[1]-.18*width,p[2]+side*sign*width*(wall?.17:.44)]
        const u=side<0?.5:-.5
        sprout.face([0,0,0],offset([0,0,0]),offset(middle),middle,M.creeper,c,[.43,.49,.85,1],[.5,0,u,.48])
        sprout.face(middle,offset(middle),offset(tip),tip,M.creeper,c,[1,.85,.98,1.06],[.5,.48,u,.52])
      }
      if(flowers&&pr()<.43){
        const q=sprout.child(middle[0],middle[1]+.015,middle[2]-(wall?.006:.021),pr(0,TAU))
        for(let j=0;j<3;j++){
          const d=q.child(0,0,0,j*TAU/3)
          const w=pr(.018,.036),h=pr(.025,.071),c=tint(bract,pr(.67,1.31))
          const k=wall?.59:1
          d.face([0,0,0],[-w,h*.6,.024*k],[.002,h,.069*k],[w,h*.51,.037*k],M.flower,c,[.44,.92,1.35,.86],[0,0,1,1])
        }
        q.bar([0,0,0],[0,.039,0],.006,M.flower,0xe3c780,4,.0035)
      }
    }
  }
}

export { vine, pot, bough, fig, creeper }
