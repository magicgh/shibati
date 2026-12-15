import { rng, TAU, PI, sin, cos, plus, times, unit, sub, cross, blend, tint, clamp } from './math.js'

// Local geometry of a fig spray. The branch frame is instanced at the end of
// each bough. Root and midrib positions survive into the vertex shader so that
// growth, wind and gravity deform real leaves from the petiole outwards.
// Ficus virens carries its leaves in loose spirals crowded at the ends of
// short shoots, with bare grey twig between them. The newest leaf stands
// pale and upright beside the stipule sheath; older ones spread and droop.
// habit: leaf age (0 newest), kind (0 wood, 1 leaf, 2 stipule), shoot seed.
const young=[0x9aa64c,0x92a24a,0xa1a058,0x8d9c45]
const mature=[0x3f672c,0x47692f,0x365a28,0x4f7136,0x3c5f2f,0x557538]
const old=[0x4c5f2b,0x56612e,0x485a2c]
export function figModel(variant,lean=false) {
  const rand=rng(849712+variant*72141)
  const p=[],n=[],uv=[],roots=[],colors=[],habit=[],indices=[]
  let count=0,leaves=0
  function point(q,normal,c,u,v,root,mark,age=0,kind=0,shoot=0){
    p.push(...q)
    n.push(...normal)
    roots.push(...root)
    uv.push(u,v,mark)
    habit.push(age,kind,shoot)
    colors.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
    return count++
  }
  function basis(axis){
    const I=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0]))
    return [I,cross(axis,I)]
  }
  function stick(a,b,r0,r1,c,shoot=0){
    const axis=unit(sub(b,a)),[I,J]=basis(axis)
    const base=count
    for(let i=0;i<3;i++){
      const t=i*TAU/3
      const N=plus(times(I,cos(t)),times(J,sin(t)))
      point(plus(a,times(N,r0)),N,c,0,0,a,-1,0,0,shoot)
      point(plus(b,times(N,r1)),N,c,1,0,b,-1,0,0,shoot)
      const u=base+2*i,v=base+2*((i+1)%3)
      indices.push(u,v,v+1,u,v+1,u+1)
    }
  }
  // The pale sheath over the growing point. It swells and splits in the
  // spring flush, then falls; the shader decides how large it shows.
  function sheath(tip,axis,shoot){
    const [I,J]=basis(axis),len=rand(.013,.024),r=len*.2
    if(lean)return
    const c=tint([0xd8b49c,0xcfa58f,0xe0c9ab][Math.floor(rand(0,3))],rand(.9,1.06))
    const end=plus(tip,times(unit(plus(axis,[0,.35,0])),len))
    const mark=rand(.001,.999),base=count
    for(let i=0;i<3;i++){
      const t=i*TAU/3+rand(-.2,.2),N=plus(times(I,cos(t)),times(J,sin(t)))
      point(plus(tip,times(N,r)),N,c,.5,0,tip,mark,0,2,shoot)
    }
    const top=point(end,unit(plus(axis,[0,.4,0])),tint(c,1.08),.5,1,tip,mark,0,2,shoot)
    for(let i=0;i<3;i++)indices.push(base+i,base+(i+1)%3,top)
  }
  function blade(node,dir,petiole,len,width,age,c,shoot){
    const mark=rand(.001,.999)
    const twist=rand(-.55,.55),droop=len*(rand(.06,.2)+.22*age)
    const fold=rand(-.06,.24)*(1.2-age*.6),curve=rand(-.07,.07)*len
    const wave=rand(0,TAU),ripple=rand(.01,.045)
    // The petiole is a single ribbon. The blade starts at its far end.
    const D0=unit(dir)
    const side=unit(cross([0,1,0],D0).every(x=>Math.abs(x)<1e-6)?[0,0,1]:cross([0,1,0],D0))
    const start=plus(node,times(unit(plus(D0,[0,.18-.3*age,0])),petiole))
    const pw=.0014+.0009*age
    if(!lean){
    const ribbon=[plus(node,times(side,-pw)),plus(node,times(side,pw)),plus(start,times(side,pw*.8)),plus(start,times(side,-pw*.8))]
    const up=unit(cross(side,D0)),stem=tint(0x87884a,.9+.2*age),base=count
    ribbon.forEach((q,i)=>point(q,up,stem,.5,.01,node,mark,age,1,shoot))
    indices.push(base,base+1,base+2,base,base+2,base+3)
    }
    const D=unit(plus(D0,[0,-.12-.22*age,0]))
    const right=unit(cross(D,[0,1,0]).every(x=>Math.abs(x)<1e-6)?[1,0,0]:cross([0,1,0],D))
    const upward=cross(right,D)
    const I=unit(plus(right,times(upward,twist))),N=cross(I,D)
    // Small young blades need one row less for the same outline.
    const small=lean||len<.085
    const rows=small?[0,.16,.48,.8,1]:[0,.1,.34,.62,.86,1]
    const span=small?[.24,.88,.95,.5,.012]:[.2,.8,1,.81,.36,.012]
    let last
    for(let k=0;k<rows.length;k++) {
      const t=rows[k]
      const R=plus(plus(start,times(D,len*t)),[0,-droop*t*t,0])
      const mid=plus(R,times(I,sin(t*PI)*curve))
      const w=span[k]*width,j=count
      for(let s=-1;s<=1;s++){
        // An undulate margin and a shallow fold along the midrib.
        const lift=s?fold*w+ripple*w*sin(wave+k*2.3+s*1.7):0
        const v=plus(mid,plus(times(I,s*w),times(N,lift)))
        const normal=unit(plus(N,plus(times(I,s*(.3+fold)-t*.12),times(D,t*droop*1.9/len))))
        const shade=.8+.22*t-.03*s+(s?ripple:0)
        point(v,normal,tint(c,shade),.5+.491*s,.012+t*.973,node,mark,age,1,shoot)
      }
      if(k)for(let i=0;i<2;i++){
        const a=last+i,b=j+i
        indices.push(a,a+1,b+1)
        if(k<rows.length-1)indices.push(a,b+1,b)
      }
      last=j
    }
    leaves++
  }
  // Leaves spiral at 137.5 degrees along the last few centimetres of a
  // shoot. The oldest sit lowest, spread widest and hang furthest.
  function cluster(tip,axis,number,shoot,vigour){
    const [U,V]=basis(axis)
    const reach=rand(.035,.075),phase=rand(0,TAU)
    const size=rand(.88,1.1)*vigour
    // Phones keep the outer, older leaves of each cluster.
    const skip=lean?Math.floor(number*.25):0
    for(let k=0;k<number-skip;k++){
      const age=number>1?1-k/(number-1):.5
      const node=plus(tip,times(axis,-reach*age**.8))
      const phi=phase+k*2.39996+rand(-.2,.2)
      const radial=plus(times(U,cos(phi)),times(V,sin(phi)))
      const theta=.32+1.05*age+rand(-.16,.16)
      const dir=unit(plus(plus(times(axis,cos(theta)),times(radial,sin(theta))),[0,.14,0]))
      const grown=clamp(.5+2.2*age)*rand(.88,1.08)
      const len=rand(.088,.15)*size*grown
      const width=len*rand(.21,.29)
      const pick=list=>list[Math.floor(rand(0,list.length))]
      let c=age<.18?pick(young):age<.42?tint(pick(mature),1.18):age>.86?pick(old):pick(mature)
      if(age>.7&&rand()<.06)c=tint(0x9c8a32,rand(.85,1.1))
      blade(node,dir,(.018+.028*age)*rand(.8,1.2),len,width,age,tint(c,rand(.9,1.08)),shoot)
    }
  }

  const wood=0x5f5442,green=0x6f6a3d
  const length=rand(1.02,1.22),bow=rand(.05,.16),sway=rand(-.09,.09),phase=rand(0,TAU)
  const axis=t=>[length*t,bow*sin(t*PI)-.07*t*t,sway*sin(phase+t*4.1)*t]
  let prev=axis(0)
  for(let i=1;i<=6;i++){
    const t=i/6,next=axis(t)
    stick(prev,next,.021-.014*(i-1)/6,.021-.014*t,tint(wood,1+.12*t))
    prev=next
  }
  const shoots=7+Math.floor(rand(0,2.6))
  for(let i=0;i<shoots;i++){
    const t=.1+.84*(i+rand(.1,.85))/shoots
    const start=axis(t),ahead=unit(sub(axis(t+.02),start))
    const [U,V]=basis(ahead)
    // A flattened spiral: most shoots spread sideways towards the light.
    const phi=(i%2?PI:0)+rand(-.75,.75)+(i%3===2?PI*.5:0)
    const out=unit(plus(times(U,cos(phi)),times(V,sin(phi))))
    const spread=rand(.62,1.2)
    const dir=unit(plus(plus(times(ahead,cos(spread)),times(out,sin(spread))),[0,rand(.06,.36),0]))
    const len=rand(.24,.52)*(1.16-.52*t)
    const shoot=rand()
    let a=start,d=dir,fork=null
    for(let j=1;j<=3;j++){
      d=unit(plus(d,[0,.08,0]))
      const b=plus(a,times(d,len/3))
      stick(a,b,.0105-.0018*j,.0105-.0018*(j+1),tint(blend3(wood,green,j/3),1.04),shoot)
      if(j===2&&len>.26)fork={at:b,dir:unit(plus(times(d,.55),times(cross(d,[0,1,0]),rand()<.5?-.8:.8)))}
      a=b
    }
    const weak=rand()<.16
    cluster(a,d,weak?4+Math.floor(rand(0,3)):6+Math.floor(rand(0,6)),shoot,weak?.84:1)
    sheath(a,d,shoot)
    if(fork){
      const twig=rand(),tip=plus(fork.at,times(unit(plus(fork.dir,[0,.25,0])),rand(.09,.17)))
      stick(fork.at,tip,.006,.0035,green,twig)
      cluster(tip,unit(sub(tip,fork.at)),4+Math.floor(rand(0,4)),twig,.94)
      sheath(tip,unit(sub(tip,fork.at)),twig)
    }
    // A short spur with a few leaves breaks the run of bare twig.
    if(rand()<.45){
      const base=axis(Math.min(.97,t+.06))
      const spur=unit(plus(times(out,-.8),[.1+t*.2,.5,0]))
      const tip=plus(base,times(spur,rand(.025,.05)))
      stick(base,tip,.006,.004,green,shoot)
      cluster(tip,spur,2+Math.floor(rand(0,3)),rand(),.88)
    }
  }
  const end=axis(1),toward=unit(sub(end,axis(.97)))
  const crown=rand()
  cluster(end,toward,9+Math.floor(rand(0,5)),crown,1.04)
  sheath(end,toward,crown)
  return {positions:new Float32Array(p), normals:new Float32Array(n),
    uv:new Float32Array(uv),roots:new Float32Array(roots),colors:new Float32Array(colors),
    habit:new Float32Array(habit),index:new Uint16Array(indices),leaves}
}
const blend3=(a,b,t)=>{
  const ch=s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t)
  return (ch(16)<<16)|(ch(8)<<8)|ch(0)
}
