import { M, PI, TAU, cos, sin, tint, rng, smooth, scales } from '../math.js'

// Old six-sided mortise joints and raised shoulders are easier to read in
// silhouette than a grain texture alone. Table height and the swept outline
// stay identical to the shared dining-room layout.
function corner(w,d,r){
  const path=[]
  for(const [x,z] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
    const a=path.length*TAU/12
    for(let i=0;i<3;i++)
      path.push([(w-r)*x+r*cos(a+i*TAU/8),(d-r)*z+r*sin(a+i*TAU/8)])
  }
  return path
}

const k=scales[M.wood]
function rim(p,a,b,y,t,c,light){
  const l=(v,y)=>[v[0],y,v[1]]
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,pts=[l(a[i],y),l(a[j],y),l(b[j],t),l(b[i],t)]
    const uv=pts.flatMap(([x,h,z])=>[(z+x*.31)/k,(x+h)/k])
    p.face(...pts,M.wood,c,light,uv)
  }
}

function chip(q,x,r,large){
  const length=large?r(.032,.077):r(.008,.025),h=r(.001,.007),seed=r()
  const front=t=>[x+t*length,-.005-t*t*.003,-.0004]
  const back=t=>[x+t*length,-.005-h*(1-t*t),-.00042]
  q.face(front(-1),front(.36),back(.08),back(-.79),M.wood,seed<.6?0x99704b:0xbc956e)
  q.face(front(.36),front(1),back(.53),back(.08),M.wood,0x956947)
  q.face(back(-.79),back(.08),[x+length*.34,-.006-h,-.00043],[x-length*.77,-.007-.36*h,-.00043],M.wood,0x4c3523)
}

// Patchy deposits left by the heel of a cup. The dark tea residue breaks
// up where the vessel was slid across the timber and the varnish came off.
function teaMarks(p,w,d,c,r,cx,cz){
  const stamp=(points,ink,light)=>p.face(...points,M.wood,ink,light,
    points.flatMap(([x,,z])=>[(z+cz)/k,(x+cx)/k]))
  for(let j=0;j<(w>.65?7:4);j++){
    const x=r(.086-w,w-.086),z=r(.084-d,d-.084),a=r(0,TAU)
    const rad=j===0?.063:r(.032,.046),pale=r()<.36
    const mark=(i,side)=>{
      const t=a+TAU*i/19
      const width=.0026+.0019*cos(t*3.7+j)+.0015*sin(t*5.51)
      const u=rad+.0009*sin(9*t)+side*Math.max(.0004,width)
      return [x+cos(t)*u,.00046+j*.000019,z+sin(t)*u]
    }
    for(let i=0;i<19;i++){
      if(cos(1.7*i+j)+.82*sin(i*.32+a)<-.56)continue
      const b=pale?1.26:.67
      stamp([mark(i,0),mark(i,1),mark(i+1,1),mark(i+1,0)],c,[.99,b,b+.07,1.01])
    }
  }
  for(let i=0;i<43;i++){
    const u=r(.103-w,w-.108),v=r(.024-d,d-.024),l=r(.009,.096)
    const y=.00058,t=r(.00052,.0028),dz=r(-.014,.014)
    const a=[u,y,v],b=[u+l*.54,y,v+dz*.4-t]
    const edge=[u+l,y,v+dz],d0=[u+l*.46,y,v+dz*.52+t*.51]
    stamp([a,b,edge,d0],c,i%4?[.91,1.36,.85,1.05]:[.83,.45,.86,.67])
  }
}

function board(p,w,d,c,r,bench,cx,cz){
  const half=w-.007,side=d-.007
  const planks=bench?4:5
  const cuts=Array.from({length:planks+1},(_,i)=>
    (i/planks*2-1)*(side-.042)+(i===0||i===planks?0:r(-.021,.023)))
  // Where forearms, hot bowls and a wiping cloth rub over the joints the
  // finish is paler. The wide rear table retains more of the old stain.
  const stain=(x,z)=>{
    const hands=Math.exp(-(((Math.abs(z)-d+.063)/.117)**2+((x-.022)/(.47*w))**2))
    const plant=bench?1-.45*(1-smooth(.097,.184,Math.hypot(x+.648,z-.045))):1
    return (1+.19*hands+.039*sin(13*z+x*5)-.04*cos(18*x+11*z))*plant
  }
  function panel(x1,x2,z1,z2,colour,shadow=1){
    const u=[x1,x2,x2,x1],v=[z1,z1,z2,z2]
    const pts=u.map((x,i)=>[x,0,v[i]])
    const lights=u.map((x,i)=>shadow*stain(x,v[i]))
    p.face(...pts,M.wood,colour,lights,pts.flatMap(([x,,z])=>[(z+cz)/k,(x+cx)/k]))
  }
  const inner=half-.041
  // Each inset plank shares its seams with the adjacent board. Sink the
  // centre of each joint into a shallow bevel between varnished shoulders.
  for(let i=0;i<planks;i++){
    const z1=cuts[i],z2=cuts[i+1],colour=tint(c,r(.92,1.07))
    const n=bench?16:9
    for(let j=0;j<n;j++){
      const x1=(j/n*2-1)*inner,x2=((j+1)/n*2-1)*inner
      const z0=z1+(z2-z1)*.45
      for(const [lo,hi] of [[z1+.0013,z0],[z0,z2-.0013]])panel(x1,x2,lo,hi,colour)
    }
    for(const end of [0,1]){
      const z=end?z2:z1,inside=z+(end?-1:1)*.0013
      p.face([-inner,0,inside],[inner,0,inside],[inner,-.0013,z],[-inner,-.0013,z],
        M.wood,0x472c1d,[.95,.93,.54,.49])
    }
  }
  for(const s of [-1,1]){
    panel(-inner,inner,Math.min(s*side,s*(side-.042)),Math.max(s*side,s*(side-.042)),tint(c,.9))
    panel(Math.min(s*half,s*inner),Math.max(s*half,s*inner),-side,side,tint(c,1.08))
  }
  const outer=corner(w,d,.012),innerRim=corner(half,side,.004)
  rim(p,outer,outer,-.056,-.005,tint(c,.86),[.67,.64,.98,.94])
  rim(p,outer,innerRim,-.005,0,tint(c,1.24),[.89,.96,1.06,1.09])
  p.floor(0,-.056,0,2*w-.007,2*d-.007,M.wood,tint(c,.52))
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*(w-.031),z=t*(d-.031)
    p.bar([x,-.002,z],[x,.0005,z],.008,M.wood,tint(c,.61),7,.008,1)
    p.child(x,.00065,z,r(-.46,.51)).floor(0,0,0,.002,.011,M.wood,0x3d2519)
  }
  p.w.detail(3,()=>{
    teaMarks(p,w,d,c,r,cx,cz)
    for(let j=0;j<4;j++){
      const [l,b]=j%2?[d,w]:[w,d]
      const q=p.child(0,0,0,j*TAU/4).child(0,0,-b)
      const n=bench?14:9
      for(let i=0;i<n;i++)chip(q,r(.049-l,l-.049),r,i%5===0&&l>.4)
      for(let i=0;i<5;i++){
        const u=r(.085-l,l-.1),s=r(.017,.088)
        q.face([u,0,.008],[u+s*.51,-.0023,.0035],[u+s,0,.007],
          [u+s*.31,.0004,.01],M.wood,i%3?0xba9165:0x715233)
      }
    }
  })
}

export function teaTable(f,x,z,width,depth,y,c,seed,bench=false){
  const w=width*.5,d=depth*.5,p=f.child(x,y,z),r=rng(seed)
  f.barrier(x,z,width,depth)
  board(p,w,d,c,r,bench,x,z)
  const legs=tint(c,.64)
  for(const i of [-1,1]){
    p.box(0,-.109,i*(d-.066),width-.132,.107,.034,M.wood,tint(c,.75))
    p.box(i*(w-.066),-.109,0,.034,.107,depth-.132,M.wood,tint(c,.69))
    p.box(i*(w-.066),-.163,0,.04,.012,depth-.132,M.wood,tint(c,.9))
    p.box(0,-.163,i*(d-.066),width-.132,.012,.04,M.wood,tint(c,.96))
    for(const j of [-1,1]){
      const q=f.child(x+i*(w-.066),.009,z+j*(d-.066)),length=y-.065
      q.box(0,.5*length,0,.068,length,.068,M.wood,legs,[.53,.52,1.09,1.01],6)
      q.box(0,.037,0,.071,.074,.071,M.wood,tint(legs,.78),1,6)
      q.w.detail(2,()=>{
        const foot=0x624632
        for(const h of [.009,.067])q.box(0,h,0,.073,.009,.073,M.metal,foot)
        for(const h of [length-.04,length-.088]){
          q.bar([0,h,j*.032],[0,h,j*.0346],.007,M.wood,0x4a321f,7,.007,1)
          q.bar([i*.032,h,0],[i*.0346,h,0],.007,M.wood,0x6e4826,7,.007,1)
        }
        for(let t=0;t<6;t++){
          const a=r(.091,.46),b=a+r(.027,.109),dx=r(-.014,.017),k=i*.03445
          q.face([k,a,dx],[k,b-.016,dx+.001],[k,b,dx+.004],[k,a+.02,dx+.002],
            M.wood,t%2?0x805431:0x694328)
        }
      })
    }
  }
}

// Narrow plank stools were often pushed partway under a square table.
export function teaBench(f,x,z){
  const p=f.child(x,.009,z,-.027)
  p.barrier(0,0,.829,.257)
  const c=0x91603b
  p.box(0,.398,0,.817,.045,.233,M.wood,0x774527,1,2)
  p.floor(0,.4205,0,.817,.233,M.wood,c)
  p.box(0,.225,0,.662,.056,.035,M.wood,0x64412a)
  for(const s of [-1,1]){
    p.box(0,.364,.075*s,.654,.041,.029,M.wood,0x5c3723)
    p.box(s*.292,.356,0,.063,.048,.201,M.wood,0x6c4125)
    p.box(s*.322,.225,0,.048,.041,.184,M.wood,0x58361e)
    for(const t of [-1,1]){
      const leg=(a,b,v)=>[s*(.368-.079*v)+a*.028,v*.376,.096*t-.034*t*v+b*.024]
      for(let j=0;j<2;j++){
        const p0=i=>leg(i,-1,j),p1=i=>leg(i,1,j)
        p.face(p0(-1),p0(1),p1(1),p1(-1),M.wood,0x4a2b1a)
      }
      for(const i of [-1,1]){
        p.face(leg(i,-1,0),leg(i,1,0),leg(i,1,1),leg(i,-1,1),M.wood,0x673c21,[.51,.53,.88,.91])
        p.face(leg(-1,i,0),leg(1,i,0),leg(1,i,1),leg(-1,i,1),M.wood,0x734b30,[.53,.51,.91,.88])
      }
      p.floor(.29*s,.421,.061*t,.02,.024,M.wood,0x664125)
    }
    const q=p.child(0,.4205,0,s<0?0:PI).child(0,0,-.1165)
    const r=rng(s+487)
    for(let j=0;j<5;j++)chip(q,r(-.33,.33),r,j%3===0)
  }
}
