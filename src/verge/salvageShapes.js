import {heelFace} from '../remnants/contact.js'
import {M, TAU, sin, cos, tint} from '../math.js'
import {patch} from './salvageInk.js'

// Support round articles on their heel, never on the corners of an
// enclosing square. The dark underside follows the individual paving slabs.
export function foot(f,site,x,z,rad,angle=0,n=10){
  let high=site.ground(x,z)
  const edge=[]
  for(let i=0;i<n;i++){
    const a=TAU*i/n-angle,u=x+sin(a)*rad,v=z-cos(a)*rad
    const y=site.ground(u,v)
    high=Math.max(high,y)
    edge.push([u,y-.0003,v])
  }
  // A chipped paving joint sometimes runs through one facet of the base.
  // Keep the lowest face on the slab instead of filling it with a flat disc.
  const top=([u,,v])=>[u,high+.0008,v]
  for(let i=0;i<n;i++){
    const a=edge[i],b=edge[(i+1)%n]
    heelFace(f,a,b,top(b),top(a),site.ground,M.plain,0x211c15,[.49,.47,.78,.81],.0003)
  }
  return f.child(x,high,z,angle)
}

// Bands are defined by the meridian of a dented bucket or blown vessel.
// Each new row specifies the material for the band ending at that row.
export function body(f,n,profile,baseColor,baseMat=M.metal,dent=0){
  let last
  for(let k=0;k<profile.length;k++){
    const [y,rad,shade=1,mat=baseMat,col=baseColor,tile=-1,repeat=1]=profile[k]
    const row=[],prior=profile[k-1]
    const rise=prior?Math.atan2(prior[1]-rad,y-prior[0]):0
    const smooth=baseMat===M.bottle&&k<5
    const from=profile[Math.max(0,k-1)],to=profile[Math.min(profile.length-1,k+1)]
    const slope=smooth?Math.atan2(from[1]-to[1],to[0]-from[0]):rise
    for(let i=0;i<=n;i++){
      const a=TAU*i/n,u=sin(a),v=-cos(a)
      const d=rad+dent*(sin(3*a+.31)+.26*cos(7*a-1.32))
      const h=y+(y>0?dent*.7*sin(a*5+1.27):0)
      row.push({p:f.at(u*d,h,v*d),s:shade*(.95+.08*cos(a*9+.44)),n:f.dir([u*cos(slope),sin(slope),v*cos(slope)])})
      if(!i||!last)continue
      const A=last[i-1],B=last[i],C=row[i],D=row[i-1]
      const u0=(i-1)*repeat/n,w=repeat/n
      const [m,c,uv]=tile<0?[mat,col,[(i-1)/n,prior[0]/.25,1/n,(y-prior[0])/.25]]:patch(f,tile,u0%1,0,w,1)
      f.w.emit(A.p,B.p,C.p,D.p,m,c,[A.s,B.s,C.s,D.s],uv,[smooth?A.n:D.n,smooth?B.n:C.n,C.n,D.n])
    }
    last=row
  }
}

export function roundTop(f,n,y,rad,m,col,shade=1,tile=-1,spin=0,dent=0){
  const [mat,color,[u,v,w,h]]=tile<0?[m,col,[0,0,1,1]]:patch(f,tile)
  const loc=a=>{
    const r=rad+dent*(sin(3*a+.31)+.26*cos(7*a-1.32))
    return [r*sin(a),y+dent*.7*sin(a*5+1.27),-r*cos(a)]
  }
  for(let i=0;i<n;i+=2){
    const p=[[0,y,0],loc(TAU*i/n),loc(TAU*(i+1)/n),loc(TAU*(i+2)/n)]
    const uv=p.flatMap(([x,,z])=>[u+w*(.5+.49*(cos(spin)*x+sin(spin)*z)/rad),
      v+h*(.5+.49*(cos(spin)*z-sin(spin)*x)/rad)])
    f.face(...p,mat,color,[shade*.98,shade,shade*1.04,shade],uv)
  }
}

// Each label belongs to just one bottle in a set of eight verge sites.
// A patch of handwritten kitchen paper hides the earlier printed decal.
// Tall and short bottles use different shoulders, mouth ferrules and glass.
export const bottles=[
  [.036,.259,.64,.45,0x493628], [.033,.237,.52,.51,0x45603d],
  [.031,.194,.59,.43,0x779580], [.041,.274,.61,.46,0x7f784b],
  [.032,.224,.47,.61,0x88a099], [.039,.182,.615,.67,0x745739]
]
export function bottle(q,k,r){
  const [R,H,shoulder,neck,col]=bottles[k],mat=M.bottle??M.glass
  const N=10,style=k%2
  const low=H*(.091+.018*(k%3)),high=H*(shoulder-.06)
  const lip=(k===5?.022:k===4?.017:.0145)
  const rings=[
    [0,R*.879,.42],[.008,R,.88],[high,R,1],[H*shoulder,.945*R,1.21],
    [H*(shoulder+.131),R*neck,.95],[H-.026,lip*.827,1.05],
    [H-.019,lip,.72,M.metal,style?0x78432b:0x978c70],
    [H-.011,lip*.89,.9],[H-.008,lip,1.17],[H,lip*.96,.96],[H-.002,lip*.658,1.38],
    [H-.019,lip*.64,.33,mat,tint(col,.64)]
  ]
  body(q,N,rings,col,mat)
  roundTop(q,N,H-.019,lip*.65,M.plain,0x1d221d,.58)
  // Follow the actual glass facets. Paper corners lift by less than a
  // millimetre except at the one torn tab on the right-hand edge.
  const tilt=r(-.006,.005),height=[.054,.061,.041,.077,.046,.056][k]
  const edge=(i,j)=>{
    const angle=TAU*(i-2)/N
    const rad=R+.00048+(i===4&&j===0?.0022:0)
    const tear=i===0||i===4?.0048*sin(i+3*k+j):.00155*sin(i*13+k)
    const v=low+j*Math.min(height,high-low-.007)+tilt*(i-2)*.44+tear
    return [rad*sin(angle),v,-rad*cos(angle)]
  }
  for(let i=0;i<4;i++){
    const [m,c,uv]=patch(q,k,i/4,0,.25,1)
    q.face(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),m,c,[.77,.8,.94,1],uv)
  }
  const dark=tint(col,.53)
  for(let i=0;i<3;i++){
    const back=(j,y)=>[sin((j+4)*TAU/N)*(R+.0004),y,-cos((j+4)*TAU/N)*(R+.0004)]
    const top=i=>low+.033+.014*cos(i*1.18+k)
    q.face(back(i,low+.001),back(i+1,low+.001),back(i+1,top(i+1)),back(i,top(i)),
      M.cloth,i===2?0x867357:0xc2ac82,[.66,.62,.9,.84])
  }
  // A torn corner stays attached all the way up the folded edge.
  q.w.detail(3,()=>{
    const tab=edge(4,0),end=edge(4,1)
    q.face(tab,[tab[0]+.002,tab[1]+.006,tab[2]+.002],
      [end[0]+.001,end[1]-.014,end[2]+.004],end,M.cloth,0xae9069,[.68,.78,.9,.86])
    const x=R*sin(TAU/N),z=-R*cos(TAU/N)
    q.face([x,.01,z-.0006],[x+.001,.012,z+.0004],[x+.001,high,z+.0005],
      [x,high,z-.0006],mat,dark,.84)
    const pt=(t,u)=>[(1-t)*x,u,z-t*(R+z)-.00049]
    q.face(pt(.12,low-.006),pt(.18,low-.004),pt(.157,.011),pt(.13,.016),M.glass,0xc2d4ba,.88)
  })
}
