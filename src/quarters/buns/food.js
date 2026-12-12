import { M, TAU, cos, sin, tint, unit } from '../../math.js'

function join(g,c,a,b){
  const n=a.length
  for(let i=0;i<n;i++){
    const k=(i+1)%n
    const same=a[i].v.every((q,j)=>q===a[k].v[j])
    const P=same?[a[i],b[k],b[i],b[i]]:[a[i],a[k],b[k],b[i]]
    g.w.emit(...P.map(o=>o.v),M.plain,c,P.map(o=>o.s),
      [.104+i/n*.27,.122,.27/n,.116],P.map(o=>o.n))
  }
}

function shadow(g,a,b,round){
  g.w.detail(3,()=>{
    const point=i=>{
      const t=TAU*i/10
      const expand=x=>round?x:Math.sign(x)*Math.abs(x)**.5
      return [a*expand(cos(t)),.0006,b*expand(sin(t))]
    }
    for(let i=0;i<10;i++)
      g.face([0,.0006,0],point(i),point(i+1),point(i+1),M.plain,round?0x8e582e:0x928771,[.33,.76,.72,.73])
  })
}

// The shoulder is smooth up to the fold. Only the upper third gathers
// into a rosette. Each maker's last pinch is slightly off centre.
export function bao(g,r,large){
  const n=r()<.44?20:24
  const radius=r(.056,.064)*(large?1.036:1),height=r(.072,.089)*(large?1.049:1)
  const flour=tint(large?0xffeed0:0xfff4d6,r(.958,1.027))
  const lean=r(-.18,.19),twist=r(.28,.48),phase=r(0,TAU),width=r(.957,1.043)
  const folds=[]
  for(let k=0;k<n;k++){
    folds.push({a:k*TAU/n+r(-.041,.049),r:r(-.019,.022),h:r(-.018,.018),depth:r(.74,1.07)})
  }
  let previous
  // height, radius, normal inclination, occlusion, pinch, crease depth
  for(const [y,a,slope,b,p,crease] of [
    [0,.644,-.86,.62,0,0],[.17,.927,-.43,.934,0,0],[.428,1,.11,1.064,0,0],
    [.703,.876,.821,1.102,.032,.013],[.878,.584,1.68,1.14,.13,.059],
    [.991,.256,2.91,1.105,.2,.057],[1,.116,5.31,1.016,.174,.026],[.944,0,1,.737,0,0]
  ]){
    const ring=[]
    for(let i=0;i<n;i++){
      const fold=folds[i],inner=i%2
      const t=fold.a+twist*y*y+phase
      const inset=inner*fold.depth
      const rad=radius*a*(1+fold.r-p*inset)
      const h=y*height*(1+(a?fold.h:0)-crease*inset)
      const pinch=a<.3?.103*radius*lean/.18:0
      const x=rad*cos(t)*width+radius*lean*y*y+pinch,z=rad*sin(t)+pinch*.23
      const turn=t+(inner?-.062:.077)*p*4
      const normal=a?unit([cos(turn)/width,slope-crease*inset,sin(turn)]):[0,1,0]
      ring.push({v:g.at(x,h,z),n:g.dir(normal),s:b*(1-inset*p*1.65)})
    }
    if(previous)join(g,flour,previous,ring)
    previous=ring
  }
  shadow(g,radius*.77*width,radius*.77,true)
}

const soft=t=>Math.sign(t)*Math.abs(t)**.72
// Hand-cut mantou have a nearly rectangular foot and two floury end
// faces. Shape the cross-sections along the cut, rather than around a pole.
export function mantou(g,r,brown){
  const width=r(.056,.063),depth=r(.053,.059),height=r(.087,.101)
  const color=tint(brown?0xeac692:0xfff2d3,r(.96,1.018))
  const shift=r(-.063,.07),n=12
  let previous
  for(const [x,a,b,side,oc] of [
    [-.958,0,0,-1,.90],[-1,.85,.892,-.881,1.02],[-.746,1,.998,-.172,1.1],
    [.665,1,1,.124,1.11],[.991,.866,.928,.87,1.016],[.961,0,0,1,.93]
  ]){
    const ring=[]
    for(let i=0;i<n;i++){
      const t=TAU*i/n,dy=soft(cos(t)),dz=soft(sin(t))
      const y=Math.max(0,.44+.56*dy*b),z=dz*a*(1+.041*x)
      const k=a?r(-.01,.01):0
      const nx=a?side:Math.sign(side),ny=a?dy*(1-.54*Math.abs(side)):0,nz=a?dz*(1-.54*Math.abs(side)):0
      ring.push({v:g.at(width*(x+shift*y+k),height*y,depth*(z+k)),n:g.dir(unit([nx,ny,nz])),s:oc*(.749+.255*Math.min(y*2.1,1))})
    }
    if(previous)join(g,color,previous,ring)
    previous=ring
  }
  shadow(g,width*.956,depth*.724,false)
}
