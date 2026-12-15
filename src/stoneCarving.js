import { M, min, max, mix, clamp, tint, sin, cos, PI, TAU, sub, blend, cross, unit } from './math.js'

// A pocket is cut into a single warped paving face. The four original
// corners are its entire boundary. No T joints are left along the stone.
export function carve(f,points,col,shades,tex,r,fault,vertical=false,repair=false) {
  const [a,b,c,d]=points, [u,v,w,h]=tex
  const axis=vertical?2:1,along=vertical?1:2
  const length=(b[0]-a[0]+c[0]-d[0])*.5
  const depth=(c[along]-b[along]+d[along]-a[along])*.5
  const ds0=sub(b,a),ds1=sub(c,d),dt0=sub(d,a),dt1=sub(c,b)

  // Derivatives of the parent surface plus the slopes of the eroded
  // profile. The same point, normal, grain and light are shared by all
  // adjacent quads, including the paired triangles on the floor.
  function pt(s,t,cut=0,light=1,dx=0,dy=0){
    const p=blend(blend(a,b,s),blend(d,c,s),t)
    const ds=blend(ds0,ds1,t),dt=blend(dt0,dt1,s)
    p[axis]-=cut
    ds[axis]+=dx
    dt[axis]+=dy
    const shade=mix(mix(shades[0],shades[1],s),mix(shades[3],shades[2],s),t)
    return [f.at(...p),shade*light,u+w*s,v+h*t,f.dir(unit(cross(dt,ds))),p[0],p[along]]
  }
  function quad(p,q,t,k,color=col,material=M.stone){
    f.w.emit(p[0],q[0],t[0],k[0],material,color,[p[1],q[1],t[1],k[1]],
      [p[2],p[3],q[2],q[3],t[2],t[3],k[2],k[3]],[p[4],q[4],t[4],k[4]])
  }
  // At an off-centre pocket a side quad can become concave. Choose its
  // diagonal in the actual stone plane to avoid inverted or sliver triangles.
  const area=(a,b,c)=>(b[5]-a[5])*(c[6]-a[6])-(c[5]-a[5])*(b[6]-a[6])
  function shoulder(p,q,t,k){
    const first=min(area(p,q,t),area(p,t,k))
    const second=min(area(q,t,k),area(q,k,p))
    if(first>=second)quad(p,q,t,k)
    else quad(q,t,k,p)
  }
  if(fault){
    // Water opens one end of a seam. Its other end fills with fine grit
    // and narrows into a hairline. Keep the sides below the old arris.
    const x0=r(.21,.79),slant=r(-.31,.29),n=vertical?3:4
    const open=r(.003,.017),cut=r(.65,1.44)
    let last
    for(let i=0;i<=n;i++){
      const y=i/n
      const x=clamp(x0+slant*(y-.5)+r(-.056,.056)+(i%2?-.023:.018),.123,.877)
      const wear=vertical?1:r(.85,1.08)
      const width=open*r(.64,1.28)*wear*(.21+.9*(x0<.5?y:1-y))
      const s=min(.087,width/length)
      const join=i===0||i===n
      const rise=r(.0002,.0016)*(join?0:1)
      const fall=min(vertical?.022:.015,width*cut*r(.66,1.19))*(join?0:1)
      const row=[
        pt(0,y),pt(x-s,y,-rise,1.056,-.23*fall/s),
        pt(x-s*.09,y,fall,join?.64:.32+.19*(1-wear),.08*fall/s),
        pt(x+s*.78,y,fall*r(.05,.31),.85,.36*fall/s),pt(1,y)]
      if(last)for(let j=0;j<4;j++)quad(last[j],last[j+1],row[j+1],row[j],j===2?tint(col,.92):col)
      last=row
    }
    return
  }

  // Elongate the heel hollow down the tread. A chipped riser, in contrast,
  // is wider across the grain. On larger flags keep a mix of both shapes.
  const sx=r(.28,.72),sy=r(.27,.73),broad=r()<.47
  const walk=!vertical&&!repair&&depth<.4
  const rx=min(.742*min(sx,1-sx),r(.037,broad?(walk?.107:.17):.09)/length)
  const ry=min(.752*min(sy,1-sy),r(walk?.061:.032,broad?(walk?.168:.132):.096)/depth)
  const phase=r(0,TAU),abraded=r()
  const radius=min(rx*length,ry*depth)
  const loss=repair?.003:min(vertical?.043:walk?.036:.04,
    radius*(vertical?.47+.34*abraded:.218+.424*abraded**1.47))
  // Eight correlated samples describe rounded lobes, small landslips and
  // the exposed, pale layer. The random stream is independent of tessellation.
  const knots=[]
  for(let i=0;i<8;i++){
    knots.push({
      edge:r(-.102,.105),shelf:r(.38,.55),rim:r(-.0011,.0012),
      fleck:r(-.044,.056),floor:r(.72,.9),silt:repair?.93:r(.607,.812),
      polish:r(-.018,.055),shale:r(-.14,.14)
    })
  }
  // Generations of soles and drips round a hollow in a tread into a
  // shallow saucer: an even, polished lip, gently falling sides and most
  // of the depth near the middle, where a film of silt stays damp.
  const worn=!vertical&&!repair
  if(worn)for(const k of knots){
    k.edge*=.52
    k.shelf=mix(k.shelf,.58,.62)
    k.floor=.55+.67*(k.floor-.72)
    k.silt=.72+.8*(k.silt-.607)
    k.polish+=.034
  }
  const cast=r(.913,1.032)
  const material=repair?M.concrete:M.stone
  const fill=repair?tint(col,.95+abraded*.23):col
  const outside=[pt(0,0),pt(1,0),pt(1,1),pt(0,1)]
  const shell=[],inner=[]
  const bed=pt(sx,sy,loss,repair?1.01:cast*(worn?.6+.15*(1-abraded):.432+.167*(1-abraded)))
  const n=repair?4:8
  for(let i=0;i<12;i++){
    const k=i*8/12
    const h=Math.floor(k),p=knots[h],q=knots[(h+1)%8]
    const t=k-h
    const angle=TAU*(i/12-.375)
    // A slight side drift avoids a centred bullseye while keeping the
    // radial ordering. The outer four quads always return to the corners.
    const ca=cos(angle),sa=sin(angle)
    const lobe=sin(angle*3+phase)
    const scale=1+mix(p.edge,q.edge,t)+.041*lobe+.052*sin(2*angle-phase)
    const x=ca+.084*sa*cos(phase),y=sa+.05*ca*sin(phase)
    const slope=loss*(.26+.124*abraded+.06*lobe)*(worn?.62:1)
    const edge=mix(p.rim,q.rim,t)
    const flake=clamp(.37+.68*sin(angle+phase)+.29*lobe)
    const light=1+mix(p.fleck,q.fleck,t)+mix(p.polish,q.polish,t)+.114*flake
    shell.push(pt(sx+rx*x*scale,sy+ry*y*scale,edge,light,ca*slope/rx,sa*slope/ry))
  }
  for(let i=0;i<n;i++){
    const p=knots[i*8/n],angle=TAU*(i/n-.375)
    const ca=cos(angle),sa=sin(angle)
    const s=p.shelf+.038*sin(angle+phase)
    const slope=loss*(1.32+p.shale+.17*cos(3*angle-phase))
    inner.push(pt(sx+rx*ca*s,sy+ry*sa*s,p.floor*loss,p.silt*cast,ca*slope/rx,sa*slope/ry))
  }

  // Pair adjacent triangles across the 4 -> 12 -> 8 -> centre transition.
  // A small flush mortar repair only needs four samples inside the rim.
  const E=i=>shell[(i+12)%12],I=i=>inner[i%n]
  for(let j=0;j<4;j++){
    const p=outside[j],q=outside[(j+1)%4],i=j*3
    quad(p,E(i+1),E(i),E(i-1))
    shoulder(p,q,E(i+2),E(i+1))
    if(repair){
      quad(I(j),E(i-1),E(i),E(i+1),fill,material)
      quad(E(i+1),E(i+2),I(j+1),I(j),fill,material)
    }
  }
  if(!repair)for(const i of [0,6]){
    const j=i*2/3
    quad(E(i+1),I(j+1),I(j),E(i))
    quad(E(i+2),I(j+2),I(j+1),E(i+1))
    quad(I(j+2),E(i+2),E(i+3),E(i+4))
    quad(E(i+4),E(i+5),I(j+3),I(j+2))
    quad(E(i+5),E(i+6),I(j+4),I(j+3))
  }
  for(let i=0;i<n;i+=2)quad(bed,I(i),I(i+1),I(i+2),fill,material)
}

// Large shell-shaped spalls remove part of the nose itself. Closely spaced
// cut planes at either end keep a genuinely jagged silhouette from below.
export function scars(l,r,d,rand,step){
  const span=r-l,cuts=[]
  const breaks=step?1+Math.floor(rand()**1.9*2.91):Math.floor(rand(0,1.667))
  for(let i=0;i<breaks;i++){
    const x=i?rand(l,r):rand()<(step?.45:.68)?(rand()<.5?l:r):rand(l,r)
    const major=step&&rand()<.49
    const w=min(span*.44,major?rand(.082,.38):rand(.034,.142))
    const retreat=min(d*.49,major?rand(.061,.194):rand(.019,.087))
    const L=rand(.55,.99)*w,R=rand(.51,1.27)*w
    const from=x-L,to=x+R
    const points=[
      [from,0],[x-L*rand(.52,.84),rand(.17,.88)],[x-L*rand(.07,.37),rand(.61,1)],
      [x,rand(.68,1.14)],[x+R*rand(.21,.75),rand(.53,.96)],[to,0]]
    // The broken nose is scalloped between the six measured stations.
    // Keep some of the raw flake on the down-slope side, easing the
    // shoulders into the surviving edge. Deep chips cannot turn into
    // thin triangular spikes even when two stations nearly coincide.
    const peak=points[3][1]
    for(const p of points){
      const t=(p[0]-x)/(p[0]<x?L:R)
      p[1]=retreat*mix(peak*(.5+.5*cos(PI*t)),p[1],major?.31:.46)
    }
    const slope=(major?.89:1.14)+peak*.33
    for(let j=1;j<points.length;j++){
      const q=points[j-1],p=points[j]
      p[1]=min(p[1],q[1]+(p[0]-q[0])*slope)
    }
    for(let j=points.length-2;j>=0;j--){
      const q=points[j+1],p=points[j]
      p[1]=min(p[1],q[1]+(q[0]-p[0])*slope)
    }
    cuts.push({points,from,to})
  }
  const stations=[]
  for(const cut of cuts)for(const [x] of cut.points)if(x>l+.008&&x<r-.008)stations.push(x)
  function depth(x){
    let loss=0
    for(const cut of cuts){
      if(x<cut.from||x>cut.to)continue
      const path=cut.points
      for(let i=1;i<path.length;i++){
        if(x>path[i][0])continue
        const [l,a]=path[i-1],[r,b]=path[i]
        const t=(x-l)/(r-l)
        loss=max(loss,mix(a,b,mix(t,t*t*(3-2*t),.31)))
        break
      }
    }
    return loss
  }
  return {depth,stations}
}
