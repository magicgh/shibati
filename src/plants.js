import { TAU, cos, sin, tint, M, floor, blend } from "./math.js"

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
    f.face(pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),M.ivy,c,[.59,.59,1.11,1.11],[0,0,1,1])
  }
}
function fig(f,height=7,broad=1){
  const w=f.w,r=w.random,wood=w.pick([0x655749,0x6a6254,0x6b6259,0x82715b]),R=height*.049
  let base=[0,-.25,0],fork=[r(-.36,.36),height*.36,r(-.44,.07)]
  f.bar(base,fork,R*1.57,M.bark,wood,10,R*.92)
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
}
function creeper(f,x,y,z,len=1.55){
  const w=f.w,r=w.random
  for(let k=0;k<6;k++){
    const s=x+r(-.53,.53)
    const end=[s+r(-.17,.17),y-len*r(.28,1.32),z-r(0,.058)]
    const start=[s,y,z]
    f.bar(start,end,.004,M.wood,0x463b27,3)
    for(let j=0;j<5;j++){
      let p=blend(start,end,j*.224),c=w.pick([0x5f762d,0x566e2c,0x425126])
      const size=r(.11,.24),m=j%2?-1:1
      f.face([p[0],p[1],p[2]],[p[0]+.8*size*m,p[1]+size*.3,p[2]],[p[0]+size*m,p[1]-.44*size,p[2]-.062],[p[0]+.55*size*m,p[1]-size,p[2]-.13],M.leaf,c,1,[0,0,1,1])
    }
  }
}

export { vine, pot, bough, fig, creeper }
