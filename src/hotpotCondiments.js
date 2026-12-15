import { M, TAU, cos, sin, tint, rng, mix, smooth, clamp, hypot, min, max, abs, exp, floor, dot, cross, unit, sub, times } from './math.js'
import { aluminium } from './interiorProps.js'
import { scatter } from './hotpotGrains.js'

// All dimensions are measured from the bottom of the metal cups. The lip
// rolls over the recessed liner. The small reliefs below are rooted in the
// actual triangles of the mince, including along the scoop marks.
const lip=.057
const hues=[0x9c3011,0xe3ca8b,0x435f2a]

function flake(f,size,r,seed=false){
  const w=size*r(.47,.94),d=size*r(.67,1.28),h=r(.00053,.00139)
  const p=[-w,-.00048,.21*d],q=[.24*w,-.00038,d]
  const a=[-.42*w,h*.9,-d],b=[w,h*.29,-.35*d]
  const fold=[.11*w,h,.09*d]
  const tone=seed?0xe1b965:r()<.44?0xb82e0c:0x6d1709
  f.face(p,a,fold,q,M.plain,tone,[.64,1.27,1.13,.79])
  f.face(a,b,q,fold,M.plain,tone,[1.12,.81,.72,.9])
  if(!seed&&size>.003)f.face(a,b,[w,-.0007,-d*.3],[-w*.47,-.0006,-d],M.plain,0x641a08)
}

// Blunt facets of crushed, wet garlic. The upper cuts do not share the
// silhouette of the flattened base, so the same chip reads at a low angle.
function mince(f,size,r,stained=false,glint=size>.0035){
  const w=size*1.08,d=size*r(.56,1.06),h=size*r(.43,.98)
  const p=[-w,-.0011,.25*d],q=[-.17*w,-.00091,-d]
  const a=[w,-.00081,-.4*d],b=[.37*w,-.001,d]
  const c=[-.6*w,.66*h,.22*d],k=[-.13*w,h,-.39*d],v=[.44*w,h*.84,-.22*d],l=[.28*w,h*.77,.6*d]
  const tone=tint(stained?0xdab16b:0xf3dca4,r(.81,1.061))
  f.face(p,q,k,c,M.plain,tone,[.64,.74,1.07,1.01])
  f.face(q,a,v,k,M.plain,tone,[.73,.63,.9,1.16])
  f.face(a,b,l,v,M.plain,tone,[.75,.7,1.05,.98])
  f.face(b,p,c,l,M.plain,tone,[.6,.72,.97,1.11])
  f.face(c,k,v,l,M.plain,tone,[1.06,1.19,1.11,.91])
  if(glint)f.face(k,v,[.2*w,h*.91+.00018,.05*d],[0,h+.00012,-.14*d],M.glass,0xfff4cf)
}

// Hollow, biased cross cuts with a thin paler wall inside. The cut end
// rolls in on itself where the outer leaf has been flattened by the knife.
function scallion(f,size,r){
  const h=size*r(.63,1.1),w=size*r(.5,1.17),tilt=r(-.54,.51),n=6
  const pale=r()<.19
  const outer=pale?0xa7b954:0x3b6d28,inner=pale?0xe8e2ac:0x8eaf48
  const at=(i,shrink,y)=>{
    const a=TAU*i/n
    const z=w*sin(a)*shrink
    return [size*cos(a)*shrink,y?h+z*tilt:-.00081,z]
  }
  let low=at(0,1),edge=at(0,1,1),inside=at(0,.57,1)
  for(let i=1;i<=n;i++){
    const a=at(i,1),b=at(i,1,1),c=at(i,.57,1)
    f.face(low,a,b,edge,M.plain,outer,[.5,.53,.97,1.12])
    f.face(edge,b,c,inside,M.plain,inner,[1.26,1.05,.7,.79])
    if(i%2===0)f.face([0,h*.46,0],at(i-2,.57,1),inside,c,M.plain,pale?0x888b3b:0x1f451d)
    low=a;edge=b;inside=c
  }
}

// Crumbs on the block fall away from the cutting edge in two loose trails.
export function cuttingScraps(f,r){
  for(let i=0;i<19;i++){
    const x=r(-.082,.046),z=-.057-.016*sin(x*44)-r(.008,.045)
    const q=f.child(x,0,z,r(0,TAU))
    if(i%6===1)scallion(q,r(.0027,.0035),r)
    else if(i%3===0)mince(q,r(.0019,.0039),r,true)
    else flake(q,r(.0018,.005),r,i%4===0)
  }
}

// Heaped condiment over the cup. Dry chilli is piled into a low cone, wet
// garlic slumps nearly level and loose scallion stays lumpy. The spoon has
// been pushed in, leaving a crater under its blade and a channel under the
// handle. Loose pieces rest on the rendered triangles, tilted to the slope.
const heaps=[
  {peak:.0668,edge:.0452,power:1.35,lump:.0034,grain:.0012,lumps:5,color:0x7a1a0a},
  {peak:.0606,edge:.0506,power:2.3,lump:.0017,grain:.0007,lumps:4,color:0xd9c78f},
  {peak:.0684,edge:.0462,power:1.55,lump:.0044,grain:.0018,lumps:7,color:0x3b6d28}
]
const spoons=[-.52,.284,.378],blade=.048
const smin=(a,b,k)=>{
  const t=clamp(.5+.5*(b-a)/k)
  return mix(b,a,t)-k*t*(1-t)
}

// Height under the spoon in its own frame: the tilted blade, then the
// underside of the handle as it climbs to the lip.
function spoonCap(sx,sz){
  const e=hypot(sx/.019,(sz-.036)/.025)
  const bowl=blade-.0012+.01*min(e,1)**2+.2*clamp(sz-.036,-.025,.025)+max(0,e-1)*.02
  const t=clamp((sz-.055)/.028)
  const handle=sz<.045||sz>.095?1:mix(.0577,.0558,t)+max(0,abs(sx)-.0055)*1.1+max(0,.05-sz)*1.1
  return min(bowl,handle)
}

function onSlope(f,p,n,yaw){
  const ref=[cos(yaw),0,sin(yaw)],k=dot(ref,n)
  const t=unit([ref[0]-n[0]*k,ref[1]-n[1]*k,ref[2]-n[2]*k]),b=cross(t,n)
  const map=q=>[0,1,2].map(l=>p[l]+t[l]*q[0]+n[l]*q[1]+b[l]*q[2])
  return {w:f.w,face:(a,c,d,e,...rest)=>f.face(map(a),map(c),map(d),map(e),...rest)}
}

function filling(f,id,r){
  const heap=heaps[id],{peak,edge}=heap
  const uv=scatter(f,id)
  const fine=!f.w.compact
  const rings=fine?10:6,n=fine?32:20
  const lumps=Array.from({length:heap.lumps},(_,i)=>{
    const a=r(0,TAU),d=r(0,.052)
    return [d*cos(a),d*sin(a),r(.01,.022),heap.lump*(i===1?-.8:r(.3,1))]
  })
  const waves=Array.from({length:3},()=>{
    const a=r(0,TAU),k=TAU/r(.012,.03)
    return [k*cos(a),k*sin(a),r(0,TAU),heap.grain*r(.5,1)]
  })
  const c=cos(spoons[id]),s=sin(spoons[id])
  const natural=(x,z)=>{
    const d=min(1,hypot(x,z)/.075)
    let bump=0
    for(const [cx,cz,q,amp] of lumps)bump+=amp*exp(-((x-cx)**2+(z-cz)**2)/(q*q))
    for(const [kx,kz,ph,amp] of waves)bump+=amp*sin(kx*x+kz*z+ph)
    return peak-(peak-edge)*d**heap.power+bump*(1-smooth(.78,1,d))
  }
  // Phones drop the spoon, so they do not get its dent either.
  const cap=fine?(x,z)=>spoonCap(x*c-z*s,x*s+z*c):()=>1
  const level=(x,z)=>clamp(smin(natural(x,z),cap(x,z),.0025),.033,.0702)
  const normal=(x,z)=>{
    const e=.0012
    return unit([level(x-e,z)-level(x+e,z),2*e,level(x,z-e)-level(x,z+e)])
  }
  const vertex=(x,z)=>{
    const y=level(x,z),d=hypot(x,z)/.075
    let around=0
    for(let k=0;k<4;k++)around+=level(x+.005*cos(k*TAU/4),z+.005*sin(k*TAU/4))*.25
    const dug=clamp((natural(x,z)-y)/.006)
    const light=clamp(1+(y-around)*150,.8,1.1)*(1-.22*smooth(.86,1,d))*(1-.1*dug)*r(.96,1.04)
    return {p:[x,y,z],n:normal(x,z),light}
  }
  const rows=[]
  for(let i=0;i<=rings;i++){
    const row=[]
    for(let j=0;j<(i?n:1);j++){
      const step=i&&i<rings?r(-.18,.18):0
      const d=.075*((i+step)/rings)**.92,a=TAU*(j+(i&&i<rings?r(-.22,.22):0))/n
      row.push(vertex(d*cos(a),d*sin(a)))
    }
    rows.push(row)
  }
  const cells=[]
  for(let i=1;i<=rings;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,a=rows[i-1][i>1?j:0],b=rows[i][j],q=rows[i][k],d=rows[i-1][i>1?k:0]
    f.w.emit(...[a,b,q,d].map(v=>f.at(...v.p)),M.sign,0xffffff,[a,b,q,d].map(v=>v.light),
      [a,b,q,d].flatMap(v=>uv(v.p)),[a,b,q,d].map(v=>f.dir(v.n)))
    cells.push([i,a,b,q,d])
  }
  // Tight contact to the inside of the steel, even behind the scoop, and a
  // thin margin of red oil, garlic juice or crushed leaf climbing the wall.
  const outer=rows[rings]
  for(let j=0;j<n;j++){
    const a=outer[j].p,b=outer[(j+1)%n].p
    const down=p=>[p[0],.031,p[2]]
    f.face(down(a),down(b),b,a,M.plain,heap.color,[.54,.56,.88,.82])
    const wall=(p,k,lift)=>{
      const y=p[1]+lift,reach=(.073+.214*(y-.028)-.0004)/.075
      return [p[0]*mix(.953,reach,k),y,p[2]*mix(.953,reach,k)]
    }
    const film=[wall(a,0,.0004),wall(a,1,.0019),wall(b,1,.0019),wall(b,0,.0004)]
    if(id===0)f.face(...film,M.chiliOil,0x7e1606,[.9,1.1,1.1,.9])
    else if(id===1)f.face(...film,M.glass,0xc9b67c,[.95,1.1,1.1,.95])
    else f.face(...film,M.plain,0x2f5f22,[.8,.9,.9,.8])
  }
  // Loose pieces collect on the upper heap, away from the spoon. Phones
  // drop faces this small, so they are not generated there.
  const count=fine?[78,64,36][id]:0
  for(let m=0,tries=0;m<count&&tries<count*6;tries++){
    const cell=cells[floor(r(0,cells.length))]
    const [i,a,b,q,d]=cell
    if(i>rings*.8||r()<i/rings*.7)continue
    const v=i>1&&r()<.5?d:b
    const A=r(.16,.49),B=r(.24,.49),Cw=1-A-B
    const p=[0,1,2].map(l=>a.p[l]*A+v.p[l]*B+q.p[l]*Cw)
    const sx=p[0]*c-p[2]*s,sz=p[0]*s+p[2]*c
    if(hypot(sx/.019,(sz-.036)/.025)<1.35||sz>.04&&sz<.1&&abs(sx)<.012)continue
    let nrm=unit(cross(sub(q.p,a.p),sub(v.p,a.p)))
    if(nrm[1]<0)nrm=times(nrm,-1)
    const g=onSlope(f,p,nrm,r(0,TAU))
    m++
    if(id===0)flake(g,m%5===1?r(.0011,.0016):r(.0014,.0034),r,m%5===1)
    else if(id===1)mince(g,r(.0011,.0022),r,false,m%2===0)
    else if(m%3)scallion(g,r(.0022,.0034),r)
    else{
      const s=r(.003,.006),w=r(.0015,.003)
      const a=[-s,-.0011,-w],b=[s*.67,-.001,-w]
      const p=[-s*.78,.0024,.00026],q=[s,.0024,0]
      const c=[s*.81,-.0011,w],d=[-s*.61,-.0013,w]
      g.face(a,b,q,p,M.plain,m%2?0x8baf43:0x517528,[.51,.73,1.16,.87])
      g.face(p,q,c,d,M.plain,m%4?0x84a131:0x315a20,[1.1,1.03,.76,.82])
    }
  }
}

function scoop(f){
  // A small stainless spoon rests in a dent in the heap. The handle lies on
  // the returned rim, then bends upward at the thumb grip.
  const point=(j,t)=>{
    const a=j*TAU/14
    return [.019*cos(a)*t,blade+.01*t*t+.005*sin(a)*t,.036+.025*sin(a)*t]
  }
  for(let i=0;i<14;i++){
    const p=point(i,1),q=point(i+1,1)
    f.face(point(i,.49),point(i+1,.49),q,p,M.glass,0xb3aa91,[.53,.59,.98,1.26])
    if(!(i%2))f.face([0,blade,.036],point(i,.49),point(i+1,.49),point(i+2,.49),M.glass,0x847b60)
  }
  const profile=[[.055,.06,.005],[.073,.0598,.004],[.083,lip+.0011,.0044],
    [.132,.083,.006],[.151,.092,.0085],[.157,.094,.0067],[.16,.095,.002]]
  const pt=([z,y,w],s,k=0)=>[w*s,y+k+.00076*s*s,z]
  for(let i=1;i<profile.length;i++){
    const a=profile[i-1],b=profile[i]
    for(const s of [-1,1]){
      f.face(pt(a,0),pt(a,s),pt(b,s),pt(b,0),M.glass,0xb5b2a0,[.83,s===1?1.44:1.03,1.25,.94])
      f.face(pt(a,s),pt(b,s),pt(b,s,-.0015),pt(a,s,-.0015),M.metal,0x776950,.74)
    }
    f.face(pt(a,1,-.0015),pt(a,-1,-.0015),pt(b,-1,-.0015),pt(b,1,-.0015),M.glass,0x888372)
  }
  const end=profile.at(-1)
  f.face(pt(end,-1),pt(end,1),pt(end,1,-.0015),pt(end,-1,-.0015),M.metal,0x817862)
}

export function seasonings(f){
  const top=.062
  f.box(0,top*.5,0,.641,top,.306,M.wood,0x754224)
  f.box(0,top-.004,-.152,.637,.009,.005,M.wood,0x9e683e)
  for(let i=0;i<3;i++){
    const x=.202*(i-1),p=f.child(x,top,-.028)
    const r=rng(9725+23*i)
    for(let j=0;j<18;j++){
      const pt=(k,d)=>[d*cos(k*TAU/18),.00023,d*sin(k*TAU/18)]
      p.face(pt(j,.055),pt(j+1,.055),pt(j+1,.073),pt(j,.073),M.wood,0x60371b,[.42,.41,1.18,1.15])
    }
    const cup=[[0,.059,.41],[.002,.065,.66],[.009,.074,.87],[.045,.081,.98],
      [.05,.082,.77],[.052,.086,1.21],[.055,.086,1.26],[lip,.083,1.06],
      [lip-.001,.079,.66],[.028,.073,.61]]
    // Phones keep a coarse cup so the heap does not float over the board.
    if(f.w.compact)f.w.intact(()=>aluminium(p,[0,3,6,7,9].map(k=>cup[k]),0xa09f91,12))
    else aluminium(p,cup,0xa09f91,22)
    filling(p,i,r)
    scoop(p.child(0,0,0,spoons[i]))
    const tag=f.child(x,.03,-.1538)
    tag.sign(0,0,0,.146,.042,['海椒面','蒜泥','葱花'][i],0xe2c891,0x4c2719,'chalk')
    for(const s of [-1,1]){
      const a=.068*s,b=.08*s
      tag.face([a,-.015,-.0004],[b,-.017,.00071],[b,.014,.00071],[a,.012,-.0004],M.cloth,0xc29b62,.89)
    }
    // Spilled flakes and bits of leaf remain on the wood after refilling.
    for(let j=0;j<(i===0?11:4);j++){
      const q=p.child(r(-.064,.064),.00026,r(-.117,-.09),r(0,TAU))
      if(i===0)flake(q,r(.0012,.0026),r,j%4===0)
      else if(i===1)mince(q,r(.0016,.0021),r)
      else scallion(q,r(.0027,.0031),r)
    }
  }
}

// Additional cut garnish on the visible surface of each oil dish. The
// measured fill planes are shared with the four service stages in hotpotWare.
export function finishDip(f,age,seed){
  const r=rng(seed)
  const y=.046*[.64,.54,.418,.288][age]
  const radius=(.623+(y/.046-.21)/.665*.288)*.067
  const start=r(0,TAU)
  for(let i=0;i<[11,8,5,2][age];i++){
    const a=start+i*2.4,b=radius*r(.53,.78)
    const p=f.child(b*cos(a),y,b*sin(a),r(0,TAU))
    if(i%4===2)scallion(p,r(.0029,.0041),r)
    else if(i%3===0||age>=2)flake(p,r(.0019,.0038),r,i%2===1)
    else mince(p,r(.0024,.0042),r,age>0)
  }
}
