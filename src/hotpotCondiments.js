import { M, TAU, cos, sin, tint, rng, mix, smooth } from './math.js'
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
function mince(f,size,r,stained=false){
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
  if(size>.0035)f.face(k,v,[.2*w,h*.91+.00018,.05*d],[0,h+.00012,-.14*d],M.glass,0xfff4cf)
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

function filling(f,id,r){
  const n=22,h=[.061,.058,.065][id]
  const uv=scatter(f,id)
  const color=hues[id],scoop=[-.033,.015,.021][id],phase=r(0,TAU)
  const level=(x,z)=>{
    const dist=Math.hypot(x,z)
    const rise=.75*sin(x*104+phase)+.45*sin(z*119+x*64)+.28*cos(176*z+phase)
    const hollow=smooth(.035,.004,Math.hypot(x-scoop,z-.036))
    return mix(h,.039,smooth(.003,.074,dist))+.0026*rise-hollow*.009
  }
  let last
  for(let i=0;i<=5;i++){
    const row=[]
    for(let j=0;j<n;j++){
      const a=TAU*j/n
      const d=i===5?.075:i===0?0:(i+r(-.24,.24))*.0148
      const x=d*cos(a),z=d*sin(a)
      row.push([x,level(x,z)+(!i||i===5?0:r(-.001,.0015)),z])
    }
    if(i)for(let j=0;j<n;j++){
      const k=(j+1)%n,a=last[j],b=row[j],c=row[k],d=last[k]
      const tone=r(.93,1.12)
      const tail=i===1?c:d
      f.face(a,b,c,tail,M.sign,0xffffff,[tone,i===5?.63:1.04,i===5?.64:.927,1.078],
        [...uv(a),...uv(b),...uv(c),...uv(tail)])
      // Sample the same diagonal as the renderer. A flake has a buried
      // edge at the sample and never hangs above an arbitrary plane.
      if(i===5&&j%2===0)continue
      const repetitions=i===1||j%2===1?1:2
      for(let k=0;k<repetitions;k++){
        const v=(i===1||k%2===0)?b:d
        const A=r(.16,.49),B=r(.24,.49),C=1-A-B
        const [x,y,z]=a.map((q,l)=>q*A+v[l]*B+c[l]*C)
        const g=f.child(x,y,z,r(0,TAU))
        if(id===0)flake(g,r(.0016,.0048),r,j%6===1||i===3&&k===1&&j%2===0)
        if(id===1)mince(g,r(.0034,.0068),r)
        if(id===2){
          if((i+j+k)%3)scallion(g,r(.0033,.0057),r)
          else{
            const s=r(.004,.007),w=r(.0019,.0038)
            const a=[-s,-.0011,-w],b=[s*.67,-.001,-w]
            const p=[-s*.78,.003,.00026],q=[s,.003,0]
            const c=[s*.81,-.0011,w],d=[-s*.61,-.0013,w]
            g.face(a,b,q,p,M.plain,j%3?0x8baf43:0x517528,[.51,.73,1.16,.87])
            g.face(p,q,c,d,M.plain,i%2?0x84a131:0x315a20,[1.1,1.03,.76,.82])
          }
        }
      }
    }
    last=row
  }
  // Tight contact to the inside of the steel, even behind the scoop.
  for(let j=0;j<n;j++){
    const a=last[j],b=last[(j+1)%n]
    const down=p=>[p[0],.031,p[2]]
    f.face(down(a),down(b),b,a,M.plain,color,[.54,.56,.88,.82])
  }
}

function scoop(f){
  // A small stainless spoon lies in the condiment. The blade rises just
  // enough to rest on the returned rim, then bends upward at the thumb grip.
  const point=(j,t)=>{
    const a=j*TAU/14
    return [.019*cos(a)*t,.041+.01*t*t+.005*sin(a)*t,.036+.025*sin(a)*t]
  }
  for(let i=0;i<14;i++){
    const p=point(i,1),q=point(i+1,1)
    f.face(point(i,.49),point(i+1,.49),q,p,M.glass,0xb3aa91,[.53,.59,.98,1.26])
    if(!(i%2))f.face([0,.041,.036],point(i,.49),point(i+1,.49),point(i+2,.49),M.glass,0x847b60)
  }
  const profile=[[.055,.053,.005],[.073,.056,.004],[.083,lip+.0011,.0044],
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
    aluminium(p,[[0,.059,.41],[.002,.065,.66],[.009,.074,.87],[.045,.081,.98],
      [.05,.082,.77],[.052,.086,1.21],[.055,.086,1.26],[lip,.083,1.06],
      [lip-.001,.079,.66],[.028,.073,.61]],0xa09f91,22)
    filling(p,i,r)
    scoop(p.child(0,0,0,[-.52,.284,.378][i]))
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
