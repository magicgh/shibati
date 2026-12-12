// Rooting along an existing open joint is preferable to cutting a fresh
// line in intact flagstone. Sample two crossed transects in site space.
import { M, TAU, abs, sin, cos, clamp, min, max, mix, floor, rng, tint } from '../math.js'

function fissure(site,r){
  const x=r(-.046,.046),z=r(.013,.046)
  let gap
  if(site.joint){
    const scan=(across,lo,hi,origin)=>{
      // The ground generator leaves 2–10 mm joints on flat landings.
      const open=t=>across?site.joint(t,z):site.joint(x,t)
      for(let t=lo;t<=hi;t+=.002){
        if(!open(t))continue
        const near=t
        while(t<=hi&&open(t))t+=.002
        const centre=(near+t-.002)*.5,cost=abs(centre-origin)
        if(t-near<.022&&(!gap||cost<gap.cost))
          gap={across,cost,centre,span:t-near}
      }
    }
    scan(true,-.157,.157,x)
    scan(false,-.044,.078,z)
  }
  const across=gap?.across===true
  const d=gap?.centre??z,centre=across?z:x
  const back=across?-.094:-.186,front=across?.092:.186
  const span=across?r(.058,.114):r(.094,.204)
  const a=max(back,centre-span*r(.68,1.17)),b=min(front,centre+span*r(.68,1.12))
  const phase=r(-3,3),slope=r(-.176,.128)
  const line=(t,w=0)=>{
    const u=mix(centre,t<0?a:b,abs(t))
    const v=d+w+(gap?0:(u-centre)*slope+.0043*sin(8*t+phase)+.0023*sin(21*t-phase))
    return across?[v,u]:[u,v]
  }
  return {line,span:gap?.span,across}
}

function seam(f,site,line,r,span){
  // Joint sampling returns the surface of an adjacent slab while standing
  // over a void. Bank the two rims in old silt so a new plant can emerge
  // from the actual opening and has a visible footing from a grazing angle.
  if(span){
    const n=10
    let prev
    for(let i=0;i<=n;i++){
      const t=i===0?-1:i===n?1:2*(i+r(-.28,.28))/n-1
      const breadth=(span*.5+.0041)*(.99+.16*sin(i*2.3))
      const edge=d=>site.project(...line(t,d*breadth),-.0017)
      const l=edge(-1),u=edge(1)
      const crest=site.project(...line(t,r(-.0018,.0017)),.00046-(t**6)*.009)
      if(prev){
        const moss=r()<.31
        const soil=moss?0x536037:0x54422b
        f.face(prev.l,l,crest,prev.crest,M.bark,soil,[.52,.75,1.08,.97],[i*.06,0,.06,.064])
        f.face(prev.crest,crest,u,prev.u,M.detail,soil,[.86,.71,.45,.56],[i*.13,.55,.11,.07])
      }
      prev={l,u,crest}
    }
    return
  }
  const n=11
  const width=r(.0021,.0053)
  let prev
  const ground=(t,s,h)=>site.project(...line(t,s),h)
  for(let i=0;i<=n;i++){
    const t=i===0?-1:i===n?1:2*(i+r(-.32,.32))/n-1
    const w=width*(1.03-t*t)
    // Damp earth varies more along the break than along a blade.
    const left=ground(t,-w*r(.59,1.4),.00074)
    const right=ground(t,w*r(.67,1.48),.00082)
    if(prev){
      f.face(prev.left,left,right,prev.right,M.detail,0x564a32,[.83,1.03,.62,.75],[r(),r(),.18,.057])
      if(r()<.53){
        const corner=ground(t,r(1.82,2.43)*w,.00062)
        f.face(prev.right,right,corner,corner,M.detail,0x7e7458,[.65,.84,1.24,1.15],[r(),r(),.12,.021])
      }
    }
    prev={left,right}
  }
}

// Ragged islands of moss. Each pair of edge segments shares a single
// raised centre; every rim vertex is projected onto the underlying stone.
function cushion(f,site,r,col,x,z,width,depth,h,n){
  const origin=site.project(x,z,h)
  const phase=r(0,TAU),incline=r(-.47,.47),cs=cos(incline),sn=sin(incline)
  const uv=a=>[a[0]*13+phase,a[2]*13]
  const edge=(i)=>{
    const t=phase+TAU*(i+r(-.21,.21))/(2*n)
    const u=cos(t)*width*r(.55,1.23),v=sin(t)*depth*r(.48,1.33)
    const point=site.project(clamp(x+u*cs-v*sn,-.198,.198),clamp(z+v*cs+u*sn,-.114,.114),r(-.00067,.00054))
    return {point,value:r(.44,.86)}
  }
  const start=edge(0),bright=r(.98,1.27)
  let side=start
  for(let k=0;k<n;k++){
    const lobe=edge(2*k+1),end=k+1===n?start:edge(2*k+2)
    f.face(origin,side.point,lobe.point,end.point,M.detail,col,
      [bright,side.value,lobe.value,end.value],[...uv(origin),...uv(side.point),...uv(lobe.point),...uv(end.point)])
    side=end
  }
}

// Occasional dark, hooked capsules above the carpet in the humid season.
// Setae are independent of blade animation and remain pinned to the stone.
function capsules(f,site,r,x,z){
  const n=floor(r(2,6)),drift=r(-.7,.7)
  for(let i=0;i<n;i++){
    const a=site.project(x+r(-.007,.007),z+r(-.004,.005),-.0008)
    const length=r(.013,.029),s=r(-.26,.28)+.57*drift
    const x1=a[0]+length*s,y1=a[1]+length,z1=a[2]-r(.001,.006)
    const b=[x1,y1,z1],c=[x1+.0006,y1,z1]
    const top=[x1+s*.004,y1+.0018,z1-.002]
    f.face(a,site.project(a[0]+.00072,a[2],-.0008),c,b,M.plain,0x95733e,[.49,.51,1.21,.95])
    f.face(b,[x1+.00167,y1-.00032,z1],top,[top[0]-.001,top[1],top[2]],M.plain,
      i%2?0xaa6e2c:0x73592a,[.78,.96,1.37,1.06])
  }
}

export default function bed(f,site,seed,green,damp,season,ferns){
  const r=rng(seed^0x61127f7)
  const {line,span,across}=fissure(site,r)
  seam(f,site,line,r,span)
  const count=floor((ferns?4:10)+r(3,8)*damp)
  const scale=.73+.31*damp
  for(let i=0;i<count;i++){
    const size=i<4?r(.017,.043):r(.004,.018)
    const t=i===0?0:r(-.97,.97)
    const off=i<2?r(-.004,.005):r(-.038,.022)
    let [x,z]=line(t,off)
    const width=scale*size*(across?.61:1),depth=scale*size*(across?.92:r(.5,.83))
    x=clamp(x,-.198+width*1.15,.198-width*1.15)
    z=clamp(z,-.113+depth*1.28,.113-depth*1.28)
    const col=tint(green,r(.83,1.27))
    const h=scale*min(.0096,size*r(.16,.42))
    const build=()=>cushion(f,site,r,col,x,z,width,depth,h,i<4?5:3)
    if(i<4)build()
    else f.w.detail(3,build)
  }
  // Individual gametophyte tips interrupt the harder edge of the cushions.
  const tuft=rng(seed^0x943ae6)
  f.w.detail(3,()=>{
    const [u,v]=line(tuft(-.43,.51),tuft(-.008,.012))
    for(let i=0;i<(ferns?4:6);i++){
      const x=u+tuft(-.013,.012),z=v+tuft(-.006,.008)
      const a=site.project(x,z,-.0004),b=site.project(x+tuft(.001,.0034),z+.00044,-.00051)
      const h=tuft(.0042,.0118),dx=tuft(-.0037,.0034)
      const tip=site.project(x+dx,z+tuft(-.0018,.0013),h)
      const bend=site.project(b[0]+dx,b[2],h*.68)
      f.face(a,b,bend,tip,M.ficus,tint(green,tuft(.9,1.34)),[.42,.57,1.15,1.33],[.17,.09,.59,.69])
    }
  })
  if((season===1||season===3)&&damp>.44&&r()<.82){
    f.w.detail(3,()=>capsules(f,site,r,...line(r(-.38,.52))))
  }
  return line
}
