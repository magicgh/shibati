import { abs, cos, M, rng, sin, smooth, stride, TAU, tint } from './math.js'
import { both, oval, profile, section, spot, sweep, tone, tuft } from './animalMesh.js'

const ivory=0xf3e2c6
const ginger=0xe29a51,saddle=0xbc7743

// Interrupted mackerel stripes branch from the spine and taper around the
// flanks. The bib is continuous over the throat, forechest and chin.
function tabby(x,y,z,k) {
  const wave=y*.242+z*.042+.6*sin(z*.117+x*.062)+.64*cos(.051*y-.77*k)
  const stripe=smooth(.56,.94,sin(wave))*smooth(.81,-.13,k)
  const flank=.5+.39*sin(2.2+z*.044+y*.026)*sin(.072*y)
  const blaze=smooth(.32,.89,k-.29*sin(x*.049+y*.036)+.15*cos(.135*y))
  const whiten=blaze*smooth(117,212,y)
  let color=tone(ginger,0xffbf75,flank*.55)
  color=tone(color,0x9a5225,.15+.73*stripe-.18*k)
  return tone(color,ivory,whiten)
}
function dogCoat(x,y,z){
  const underside=smooth(142,64,y)
  const arch=.16*cos(.021*z)+.13*sin(.041*z+.079*y)
  const saddleTint=smooth(134,257,y+9*sin(.033*x))
  let color=tone(0xd69c5d,saddle,.65*saddleTint+arch)
  color=tone(color,0x885231,.52*spot(x,y-239,72,44))
  return tone(color,0xefcd95,.93*underside+.71*smooth(206,283,z))
}

function paw(f,p,sign,cat,lod,back=false){
  const [x,y,z]=p
  const w=cat?20:34,h=cat?14:24,len=cat?28:43,material=M.hair
  const pigment=cat?ivory:0xefd1a3,step=[14,9,6][lod]
  oval(f,[x,y+h,z],[w,h,len],pigment,step,material,.94)
  if(lod===2)return
  for(let k=-1.5;k<=1.5;k++){
    const tx=x+k*w*.44,tz=z+len*(.98-.22*abs(k))
    const width=w*(.32-.039*abs(k))
    const toe=cat?0xf9e9d3:0xefd4a5
    oval(f,[tx,y+h*.72,tz],[width,h*.709,len*.448],toe,lod?6:10,material,.915)
    if(lod===0&&!cat&&!back){
      sweep(f,[[tx,y+14,tz+9,3.6],[tx+sign*.88,y+11,tz+19,2.9],[tx+sign*1.73,y+6,tz+23,.33]],6,4,0x544438,M.plain)
    }
  }
}

const spine=[
  [1,-52,28,54,.43],[6,-48,62,75,.58],[18,-43,76,84,.73],[39,-41,81,89,.85],
  [79,-37,79,92,.92],[131,-30,74,88,.94],[183,-17,67,82,.96],[223,1,66,82,1],
  [251,17,67,77,1],[273,29,62,70,.97],[299,45,53,57,.89],
  [329,55,38,42,.78],[341,59,22,28,.7],[345,62,.2,.2,.6]
]

function catRest(f,lod,marks=[]){
  const r=rng(19023),g=f.w.cell(0,0)
  const mark=(kind,s,fn)=>{
    const start=g.n
    fn()
    marks.push({kind,s,start,end:g.n})
  }
  mark('spine',0,()=>profile(f,spine,[40,24,12][lod],[38,19,10][lod],tabby,(p,k,v)=>{
    p[0]*=1+.018*sin(v*39)*cos(k*9)
    p[2]+=2.6*cos(p[0]*.123)*smooth(.64,1,k)
  }))
  for(const s of both){
    // Bent hind knees flank the rib cage. The hocks and rear feet lie flat.
    const haunch=[
      [1,-18,12,44,.46,62*s],[11,-24,31,69,.72,63*s],[42,-26,41,79,.95,60*s],
      [74,-20,42,78,.97,58*s],[109,-14,38,67,.95,54*s],[134,-6,28,48,.89,49*s],
      [151,-8,17,28,.8,45*s],[158,-19,.1,.1,.78,43*s],
    ]
    mark('haunch',s,()=>profile(f,haunch,[26,13,8][lod],[17,9,7][lod],tabby))
    mark('hind',s,()=>paw(f,[s*68,.4,49],s,true,lod,true))
    const p=s>0?3:-3,zfoot=85+p
    const front=[
      [12,zfoot,12,14,.63,s*33],[27,82+p,17,20,.82,s*33],[45,78+p,14,17,.9,s*34],
      [89,68,15,18,.94,s*37],[132,55,17,20,.92,s*40],
      [178,35,21,27,.85,s*44],[198,30,25,35,.95,s*43],
      [222,30,28,42,.97,s*42],[248,26,28,40,.97,s*38],
      [267,20,22,28,.98,s*38],[282,15,.2,.2,.93,s*37]
    ]
    mark('fore',s,()=>profile(f,front,[18,12,8][lod],[19,10,7][lod],(x,y,z,k)=>{
      const tiger=smooth(.09,.91,sin(y*.198+x*.045-z*.057))*smooth(13,66,abs(x))
      const white=smooth(124+9*s,74+7*s,y)+smooth(48,22,abs(x))
      return tone(tone(0xebaa64,0x9c5225,tiger),ivory,white)
    }))
    mark('fore',s,()=>paw(f,[s*33,.28,zfoot+8],s,true,lod))
    if(lod>0)continue
    // Long chest fur, with a few wiry tufts on the silhouette of the spine.
    mark('spine',s,()=>{
      for(let j=0;j<95;j++){
        const t=r(.532,.91),[y,z,w,d]=section(spine,t),a=r(.13,1.296)
        const x=sin(a)*w*s,p=[x,y,z+d*cos(a)]
        const q=[x+s*r(1,6),y-r(6,23),p[2]+r(-1,5)]
        const color=tint(tabby(...p,cos(a)),r(.85,1.05))
        tuft(f,p,q,r(.21,.92),color,[s*sin(a),0,cos(a)])
      }
    })
  }
}

// The sleeping cat lies on its right side in a ring on the seat, back
// outermost, belly and folded legs inside, chin tucked against the hind
// feet. Every vertex of the sitting coat is carried to that pose along the
// spine, so the morph keeps the topology, the guard hairs and the stripes.
const ring=(()=>{
  const n=120,rows=[],run=[0]
  for(let i=0;i<=n;i++)rows.push(section(spine,i/n))
  for(let i=1;i<=n;i++)run.push(run[i-1]+Math.hypot(rows[i][0]-rows[i-1][0],rows[i][1]-rows[i-1][1]))
  return {n,rows,run,length:run[n],radius:96,end:.5,center:[0,16]}
})()
function along(y){
  const {rows,n}=ring
  if(y<=rows[0][0])return 0
  if(y>=rows[n][0])return 1
  let a=0,b=n
  while(b-a>1){const m=(a+b)>>1;if(rows[m][0]<=y)a=m;else b=m}
  return (a+(y-rows[a][0])/(rows[b][0]-rows[a][0]))/n
}
// Position, outward radial and tangent of the coiled spine at parameter v.
function coil(v){
  const {n,rows,run,length,radius,end,center}=ring
  const t=Math.max(0,Math.min(1,v)),i=Math.min(n-1,Math.floor(t*n)),u=t*n-i
  const s=run[i]+u*(run[i+1]-run[i])+(v-t)*length
  const row=rows[i].map((a,j)=>a+u*(rows[i+1][j]-a))
  const angle=end+(s-length)/radius
  const out=[sin(angle),0,cos(angle)],tangent=[cos(angle),0,-sin(angle)]
  // The section lies on its side, so its half-width becomes its height.
  const lift=.9*row[2]+3
  return {row,out,tangent,p:[center[0]+radius*out[0],lift,center[1]+radius*out[2]]}
}
function place(c,x,y,z){
  const {row,out,tangent,p}=c,dz=z-row[1],dy=y-row[0]
  return [p[0]+dy*tangent[0]-dz*out[0],p[1]+x,p[2]+dy*tangent[2]-dz*out[2]]
}
function turn(c,[nx,ny,nz]){
  const {out,tangent}=c
  return [ny*tangent[0]-nz*out[0],nx,ny*tangent[2]-nz*out[2]]
}
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const norm3=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function frame(axis,side){
  const a=norm3(axis),b=norm3(side.map((v,i)=>v-dot3(side,a)*a[i]))
  return [a,b,cross3(a,b)]
}
// Rotate a limb about its proximal joint from the sitting direction to the
// tucked one and fold it to the given fraction of its length.
function limb(joint,paw,s,aim,fold){
  const at=coil(along(joint[1]))
  const pivot=place(at,joint[0]*.88,joint[1],joint[2])
  const from=frame(paw.map((v,i)=>v-joint[i]),[1,0,0])
  const to=frame(aim(at),[0,1,0])
  const rotate=q=>{
    const a=from.map(e=>dot3(q,e))
    return [0,1,2].map(i=>a[0]*to[0][i]+a[1]*to[1][i]+a[2]*to[2][i])
  }
  return {
    point(p){
      const q=p.map((v,i)=>v-joint[i]),reach=dot3(q,from[0])
      if(reach>0)for(let i=0;i<3;i++)q[i]-=(1-fold)*reach*from[0][i]
      const r=rotate(q)
      return r.map((v,i)=>v+pivot[i])
    },
    normal:rotate
  }
}
// The head rests beyond the neck on its right cheek, crown outward and nose
// turned in towards the hind feet.
export function curledHead(){
  const c=coil(1+58/ring.length),t=c.tangent,o=c.out,a=.6
  const face=norm3([t[0]*cos(a)-o[0]*sin(a),-.36,t[2]*cos(a)-o[2]*sin(a)])
  const up=norm3([-face[0]*face[1],1-face[1]*face[1],-face[2]*face[1]])
  const side=cross3(up,face),roll=.38
  return {p:[c.p[0]-18*o[0],76,c.p[2]-18*o[2]],
    x:side.map((v,i)=>v*cos(roll)+up[i]*sin(roll)),
    y:up.map((v,i)=>v*cos(roll)-side[i]*sin(roll)),z:face}
}
function curledCat(rest,marks,offset=0){
  const target=rest.slice()
  // The upper arm stays inside the chest. Only the forearm folds, about the
  // elbow, inwards along the belly towards the hind feet.
  const tuck=s=>limb([s*40,155,45],[s*33,0,92],s,c=>[
    -.45*c.tangent[0]-.89*c.out[0],-.28-.22*s,-.45*c.tangent[2]-.89*c.out[2]],.78)
  const fore={'-1':tuck(-1),'1':tuck(1)}
  const trunk=(x,y,z,n,kind,s)=>{
    const c=coil(along(y))
    if(kind==='spine'||kind==='fore'){
      // Round off the open seat contact into the rump.
      const close=kind==='spine'?smooth(-4,44,y)**.5:1,mid=c.row[1]
      x*=.88*close;z=mid+(z-mid)*close
    }else{
      // Lying on one side, the folded hind legs press flat to the belly.
      const close=kind==='haunch'?smooth(-6,26,y)**.5:1
      const x0=s*62
      x=.6*x0+(x-x0)*.78*close
      z=-21+(z+21)*close+9
    }
    const p=place(c,x,y,z),m=turn(c,n)
    if(kind==='hind'&&s>0)p[1]-=34
    return [p,m]
  }
  for(const {kind,s,start,end} of marks)for(let k=start-offset;k<end-offset;k+=stride){
    const x=rest[k],y=rest[k+1],z=rest[k+2]
    const n=[rest[k+3],rest[k+4],rest[k+5]]
    let [p,m]=trunk(x,y,z,n,kind,s)
    if(kind==='fore'){
      const w=smooth(170,128,y)
      if(w>0){
        const q=fore[s].point([x,y,z]),u=fore[s].normal(n)
        p=p.map((v,i)=>v+(q[i]-v)*w)
        m=norm3(m.map((v,i)=>v+(u[i]-v)*w))
      }
    }
    // The underside presses flat against the seat instead of sinking in.
    if(p[1]<9)p[1]=9*Math.exp((p[1]-9)/9)
    target[k]=p[0];target[k+1]=p[1];target[k+2]=p[2]
    target[k+3]=m[0];target[k+4]=m[1];target[k+5]=m[2]
  }
  return target
}

function dogRest(f,lod) {
  const body=[
    [0,112,-324,1,1,.68],[0,118,-304,72,72,.81],[-3,115,-260,99,94,.89],
    [-8,114,-177,102,99,.91],[-7,108,-102,107,103,.94],[-4,111,-32,121,116,.99],
    [1,131,59,118,128,1],[0,154,136,115,135,.97],
    [0,165,187,96,120,.9],[0,163,214,67,89,.88],[0,157,230,1,1,.81]
  ]
  profile(f,[
    [83,174,50,39,.8],[129,174,73,76,.89],[176,159,82,102,.96],[231,156,85,93,.97],
    [272,171,76,82,.96],[295,193,66,67,.84],[318,211,51,49,.76],[339,212,.4,.4,.63]
  ],[28,14,8][lod],[18,10,7][lod],(x,y,z,k)=>tone(dogCoat(x,y,z),0xefe1c9,smooth(.43,.92,k)))
  sweep(f,body,[36,20,10][lod],[28,15,10][lod],dogCoat)
  for(const s of both){
    const offset=s>0?0:-14
    const flank=[
      [68*s,130,-250,29,49,.8],[71*s,128,-215,69,88,.94],[79*s,102,-153,75,88,.86],
      [111*s,74,-99,61,69,.91],[123*s,58,-82,47,48,.94],[124*s,48,-61,17,16,.82],[124*s,49,-56,.1,.1,.89]
    ]
    sweep(f,flank,[22,12,8][lod],[12,8,5][lod],dogCoat)
    sweep(f,[[145*s,48,-82,29,27,.89],[138*s,43,-131,35,36,.96],
      [137*s,51,-232,37,43,.81],[130*s,39,-275,29,32,.9],
      [120*s,26,-232,23,21,.7],[113*s,23,-171,21,18,.7]],[15,9,6][lod],[13,8,5][lod],0xca8c4a)
    const foreleg=[
      [58*s,252,123,.1,.1,.95],[65*s,247,123,13,22,.9],[74*s,230,123,36,49,.93],[91*s,173,121,41,55,.97],
      [95*s,98,105,37,41,.88],[89*s,61,94,35,39,.84],[82*s,47,133,33,36,.96],
      [81*s,44,204,31,29,.95],[75*s,43,281,24,26,.98],
      [71*s,43,326+offset,24,25,.92],[69*s,34,358+offset,28,22,.91],[69*s,32,379+offset,22,19,.88]
    ]
    sweep(f,foreleg,[17,12,7][lod],[20,11,8][lod],(x,y,z)=>tone(
      0xc98c54,0xf2d7a8,.4*smooth(128,49,y)+smooth(247,368,z)
    ))
    paw(f,[69*s,8,380+offset],s,false,lod)
    if(lod>0)continue
    const r=rng(s*19581)
    for(let j=0;j<105;j++){
      const t=r(.42,.84),[x,y,z,w,h]=section(body,t),a=r(.026,1.73)
      const p=[x+s*w*sin(a),y+h*cos(a),z],color=tint(dogCoat(...p),r(.82,1.2))
      tuft(f,p,[p[0]+s*r(.5,6),p[1]+r(-4,6),z-r(9,22)],r(.42,1.93),color,[s*sin(a),cos(a),0])
    }
  }
}

// The cat's tail rests hanging over the edge of its seat. Three joints bend
// it: a swish at the root, the bend over the edge and the flick of the tip.
const catTail=[
  [-17,43,-109,18],[-60,28,-108,19],[-105,22,-89,18],[-133,21,-55,18],
  [-160,16,-31,18],[-174,-19,-19,18],[-180,-82,-21,18],
  [-184,-142,-39,17],[-202,-169,-59,15],[-223,-173,-71,11],[-231,-171,-76,1]
]
function tail(f,lod,cat,curl){
  if(cat){
    sweep(f,catTail,[17,11,6][lod],[43,21,11][lod],(x,y,z,u,v)=>{
      const band=smooth(.06,.9,sin(TAU*(v*7+.04*sin(u*TAU))))
      return tone(tone(0xe5a767,0xa85a25,band),ivory,smooth(.78,.94,v))
    })
  }else{
    const path=[
      [0,158,-263,29],[23,129,-298,35],[43,83,-340,39],
      [23,50,-382,42],[6+curl*14,44,-413,37],
      [-52+curl*39,46+curl*5,-425,34],[-109+curl*44,41+curl*10,-408,30],
      [-127+curl*42,39+curl*17,-375,21],[-116+curl*36,42+curl*15,-353,2]
    ]
    sweep(f,path,[21,14,8][lod],[22,14,9][lod],(x,y,z,u,v)=>
      tone(tone(0xa46c3b,0xd79551,smooth(105,42,y)),0xedd09c,smooth(.32,.93,v)))
  }
}

// Split the swept tail into two batches with the joint weights of a three
// bone chain. Rows run from root to tip, so each batch is one contiguous run.
export function bindCatTail(parts,rest,lod){
  const out=[]
  for(const p of parts){
    if(p.name!=='tail'){out.push(p);continue}
    const segments=[17,11,6][lod],slices=[43,21,11][lod],quad=4*stride
    const mid=p.start+Math.round(slices*.5)*segments*quad
    for(let k=p.start;k<p.end;k+=stride){
      const q=Math.floor((k-p.start)/quad),j=Math.floor(q/segments)+1
      const v=((k-p.start)%quad<2*stride?j-1:j)/slices
      rest[k+13]=k<mid?smooth(.36,.5,v):smooth(.64,.8,v)
    }
    out.push({...p,end:mid,target:null,second:'tailMid'},{name:'tailMid',start:mid,end:p.end,target:null,second:'tailTip'})
  }
  return out
}

const bones=[0,.43,.72,1],joints=bones.map(v=>section(catTail,v).slice(0,3))
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const scale3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
// Rotation taking direction a to b, rolling as little as possible about up.
function align(a,b){
  const from=frame(a,[0,1,0]),to=frame(b,[0,1,0])
  const image=e=>[0,1,2].map(i=>from[0][e]*to[0][i]+from[1][e]*to[1][i]+from[2][e]*to[2][i])
  return {x:image(0),y:image(1),z:image(2)}
}
const apply=(r,v)=>[0,1,2].map(i=>r.x[i]*v[0]+r.y[i]*v[1]+r.z[i]*v[2])
// In the coil the tail leaves the rump, lies along the seat through the open
// side of the ring and ends curled in under the nose.
const coiledTail=(()=>{
  const [r0]=joints,c=coil(along(r0[1])),mid=c.row[1],close=smooth(-4,44,r0[1])**.5
  const root=place(c,r0[0]*.88*close,r0[1],mid+(r0[2]-mid)*close)
  const [cx,cz]=ring.center,start=Math.hypot(root[0]-cx,root[2]-cz)
  let angle=Math.atan2(root[0]-cx,root[2]-cz)
  const trail=[[0,root]]
  for(let s=4;s<=420;s+=4){
    const radius=start+(126-start)*smooth(0,90,s)-26*smooth(250,340,s)
    angle-=4/radius
    trail.push([s,[cx+radius*sin(angle),root[1]+(25-root[1])*smooth(0,110,s),cz+radius*cos(angle)]])
  }
  const at=s=>trail[Math.min(trail.length-1,Math.round(s/4))][1]
  // Each joint goes to the point of the trail at its arc length along the tail.
  let walk=0,from=root
  const turns=[]
  for(let i=1;i<4;i++){
    const u=k=>bones[i-1]+(bones[i]-bones[i-1])*k/50
    for(let k=0;k<50;k++){
      const a=section(catTail,u(k)),b=section(catTail,u(k+1))
      walk+=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    }
    const rest=sub3(joints[i],joints[i-1]),length=Math.hypot(...rest)
    const aim=norm3(sub3(at(walk),from))
    turns.push(align(rest,aim))
    from=add3(from,scale3(aim,length))
  }
  return {root,turns}
})()

// Joint frames of the tail. Each joint keeps its parent's end point, so the
// chain stays connected while it swings, settles or flicks.
export function catTailFrames(swing,flick,settle,coiled,blend){
  const day=[]
  let r={x:[cos(swing),0,-sin(swing)],y:[0,1,0],z:[sin(swing),0,cos(swing)]}
  for(const bend of [.25*flick,flick]){
    day.push(r)
    const c=cos(bend),s=sin(bend),local={x:[1,0,0],y:[0,c,-s],z:[0,s,c]}
    r={x:apply(r,local.x),y:apply(r,local.y),z:apply(r,local.z)}
  }
  day.push(r)
  let at=add3(joints[0],scale3(sub3(coiledTail.root,joints[0]),coiled)),lift=null
  const frames=[]
  for(let i=0;i<3;i++){
    let q=blend({p:[0,0,0],...day[i]},{p:[0,0,0],...coiledTail.turns[i]},settle)
    // Carried over the paws, not dragged through them.
    if(!lift){
      const d=apply(q,sub3(joints[1],joints[0])),h=Math.hypot(d[0],d[2])||1
      const a=Math.atan2(d[1],h)+.5*sin(Math.PI*settle)
      lift=align(d,[d[0]/h*cos(a),sin(a),d[2]/h*cos(a)])
    }
    q={x:apply(lift,q.x),y:apply(lift,q.y),z:apply(lift,q.z)}
    const p=sub3(at,apply(q,joints[i]))
    frames.push({p,x:q.x,y:q.y,z:q.z})
    at=add3(p,apply(q,joints[i+1]))
  }
  return {tail:frames[0],tailMid:frames[1],tailTip:frames[2]}
}

export function buildAnimalBody(part,cat,lod) {
  const marks=[]
  if(cat){
    part('body',f=>catRest(f,lod,marks),(rest,start)=>curledCat(rest,marks,start))
    part('tail',f=>tail(f,lod,true))
  }else{
    part('body',f=>dogRest(f,lod))
    part('tail',(f,curl)=>tail(f,lod,false,curl),true)
  }
}
