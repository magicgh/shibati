import { M, sin, PI, floor, mix, min, max, hypot, rng, clamp, tint } from '../math.js'
import { joint, seep } from './ivyWall.js'
import { blades } from './ivyLeaf.js'
import { wallFern } from './wallFern.js'

// Centre of a continuous vertical masonry panel, with y=0 at its lower edge.
// The root, shoots, suction discs and damp joints stay put as the seasons turn.
export default function ivy(f,seed,c,site){
  const H=site.height,A=site.width*.5
  if(!(A>.12&&H>.25))return
  const r=rng(seed^0x467c1ace)
  const shade=site.shade??.61,abundance=site.density??.64
  const water=.12+(site.moisture??.56)*.47+shade*.29+abundance*.12
  const type=r()
  const wood=(site.main&&site.segment<4)||(type>.846&&shade>.45)
  const mat=!wood&&type>.49&&type<.78
  const down=wood||r()<.39,sign=down?-1:1
  const x0=r(-.62,.62)*A
  const anchor=joint(H*(down?r(.81,.98):r(.04,.19)),H,site)
  const y0=clamp(anchor,.032,H-.032)
  const origin=[x0,y0,-.00248]
  const bark=wood?0x88734e:mat?0x917548:0x987049
  const buds=[]

  seep(f,seed,site,x0,y0,water,wood)
  wallFern(f,site,seed,c.season,x0,y0,water)

  // The paired faces of each stout root share both a raised ridge and side
  // vertices. A common tangent at the elbow keeps the join closed at a bend.
  function cord(points,width,tip,col){
    let last
    const n=points.length-1
    for(let i=0;i<=n;i++){
      const a=points[max(0,i-1)],b=points[min(n,i+1)],p=points[i]
      const dx=b[0]-a[0],dy=b[1]-a[1]
      const R=mix(width,tip,(i/n)**.826)
      const u=R/(hypot(dx,dy)||1)
      // Heavy roots flatten against the masonry. Never leave the back of
      // the first arch open a few millimetres in front of the seam.
      const depth=width>.00322&&p[2]>-.009?0:p[2]
      const row=[[p[0]-u*dy,p[1]+u*dx,depth],[p[0],p[1],p[2]-R*1.11],
        [p[0]+u*dy,p[1]-u*dx,depth]]
      if(last){
        if(width>.00322){
          f.face(last[0],last[1],row[1],row[0],M.bark,col,[.53,.99,1,.56])
          f.face(last[1],last[2],row[2],row[1],M.bark,col,[.99,.73,.72,1])
        }else f.face(last[0],last[2],row[2],row[0],M.bark,col,[.78,1.15,1.2,.76])
      }
      last=row
    }
  }

  // Lateral growth, with a distinct bend and a finer wobble at each node.
  function path(p,X,Y,z,count,radius,stem,arch=.15){
    const x=clamp(X,-A+.034,A-.034),y=clamp(Y,.027,H-.027)
    const dx=x-p[0],dy=y-p[1],len=hypot(dx,dy)
    if(len<.014)return [p]
    const n=max(2,min(count,floor(len/max(.012,radius*3.48))))
    const points=[p],phase=r(-2.9,2.9),bow=r(-arch,arch)
    for(let i=1;i<=n;i++){
      const t=i/n
      const drift=(bow+.054*sin(phase+5.42*t)+.018*sin(phase-12.39*t)+r(-.18,.18)/n)*sin(t*PI)
      const x2=clamp(p[0]+dx*t+dy*drift,-A+.017,A-.017)
      const y2=clamp(p[1]+dy*t-dx*drift,.017,H-.017)
      const z2=clamp(mix(p[2],z,t)+sin(PI*t)*r(-.005,.0013),-.046,-.00221)
      if(hypot(x2-points.at(-1)[0],y2-points.at(-1)[1])>.0032)points.push([x2,y2,z2])
    }
    if(points.length>1)cord(points,radius,.00103,stem)
    return points
  }

  function rootlets(p,j,heavy){
    const d=j%2===0?-1:1
    const span=heavy?r(.077,.23):r(.033,.089)
    const fray=path(p,p[0]+d*span,p[1]+sign*span*r(-.23,1.31),-.00213,heavy?5:3,
      heavy?r(.0032,.0072):r(.00082,.0021),tint(bark,r(.78,1.09)),.254)
    if(heavy&&fray.length>4){
      const b=fray[3]
      path(b,b[0]+d*.054,b[1]-sign*.038,-.0024,3,.00121,bark)
    }
  }

  function grasp(p,d){
    const dx=d*r(.019,.043),dy=r(-.026,.022)
    const joint=[clamp(p[0]+dx,-A+.018,A-.018),clamp(p[1]+dy,.019,H-.019),-.0071]
    if(hypot(p[0]-joint[0],p[1]-joint[1])<.004)return
    cord([p,joint],.00091,.00068,0x91603e)
    for(const t of [-1,1]){
      const x=joint[0]+d*r(.007,.013),y=joint[1]+t*r(.006,.014)
      const z=-.00214,a=r(.00151,.0031)
      cord([joint,[x,y,z]],.00065,.00037,0x84663a)
      f.face([x-a,y-a*.6,0],[x+a*.47,y-a,0],[x+a,y+a*.48,z],[x-a*.46,y+a,z],M.bark,0x51392b,.81)
    }
  }

  const target=down?r(.048,.245)*H:r(.68,.96)*H
  const drift=wood?r(-.146,.146)*A:r(-.64,.64)*A
  const stem=path(origin,mix(x0,0,.28)+drift,target,wood?-.004:-.013,
    clamp(Math.ceil(H/.061),7,19),wood?.0168:mat?.0073:.0061,bark,.113)
  const n=stem.length-1
  for(let j=0;j<(wood?3:2);j++)rootlets(origin,j,wood||!j)
  if(wood){
    const draw=stem[Math.min(2,n)]
    const strand=path(draw,stem[n][0]+r(-.15,.15),target+.05,-.0031,12,.0082,0x61503f)
    if(strand.length>=5)rootlets(strand[3],1,true)
  }
  for(let j=2;j<n;j+=wood?3:4){
    if(wood||mat)rootlets(stem[j],j,false)
    else grasp(stem[j],j%3?-1:1)
  }

  const sprays=clamp(floor((wood?1.85:2.91)+abundance*3.36+water*1.1),3,8)
  const flip=r()<.5?-1:1
  for(let i=0;i<sprays;i++){
    const k=clamp(floor(n*(i+r(.1,.89))/sprays),0,n)
    const p=stem[k]
    const fig=mat||wood
    const d=(i%2?-1:1)*flip
    const span=clamp(r(.156,.44)*(wood?.66:1),.104,A-.043)
    const free=A-d*p[0]
    const outward=free<.104?-d:d
    const rise=wood&&k<n*.46?1:sign
    const depth=mat&&i%3===0?-.006:r(-.041,-.019)
    const branch=path(p,p[0]+span*outward,p[1]+rise*r(-.097,.275),depth,
      mat?7:floor(r(5.7,8.2)),fig?r(.00183,.00312):r(.00253,.00312),tint(bark,r(.94,1.32)),.24)
    for(let j=1;j<branch.length;j++){
      const b=branch[j],dir=j%2?outward:-outward
      const t=j/(branch.length-1)
      const juvenile=mat&&(depth>-.01||j===1)
      buds.push({p:b,dir,t,fig,juvenile,compact:fig&&j%3!==1})
      if(mat&&j%3===1){
        const a=branch[j-1]
        const node=[mix(a[0],b[0],.5),mix(a[1],b[1],.5),mix(a[2],b[2],.5)]
        buds.push({p:node,dir:-dir,t,fig:true,juvenile:true})
      }
      if(!fig&&j===3&&i%2)grasp(b,-dir)
    }
  }
  // Small leaves persist through winter on the rooted evergreen mats.
  if(mat)for(let i=1;i<stem.length;i++)buds.push({p:stem[i],dir:i%2?1:-1,t:i/n,fig:true,juvenile:true})
  // Older rooted patches flush in clumps. Let a short thick bough fan out
  // into the lane and a separate pendant runner trail freely below it.
  if(wood||mat){
    function spray(source,side,n,reach,slump,scale){
      const limb=path(source,source[0]+side*reach,source[1]-slump,r(-.044,-.021),n,
        n>7?.0036:.00224,bark,.22)
      for(let i=1;i<limb.length;i++){
        const t=i/(limb.length-1),d=side*(i%2?1:-1)
        const a=d*r(.36,1.88)
        buds.push({p:limb[i],dir:d,t,fig:true,compact:true,size:scale*r(.88,1.31),angle:a})
        if(i%3!==1)buds.push({p:limb[i],dir:-d,t,fig:true,compact:true,
          size:scale*r(.71,1.07),angle:-d*r(.8,2.47)})
      }
    }
    const top=stem[down?0:n]
    const side=top[0]<0?1:-1
    const tall=H>1.11
    spray(top,side,7,A*.48,.122,1.48)
    spray(top,-side,5,A*.28,.114,1.23)
    if(tall||wood){
      const fork=stem[floor(n*(down?.39:.64))]
      spray(fork,side,6,A*.47,.094,1.29)
      spray(fork,-side,10,A*.264,min(.46,H*.41),.91)
    }
  }
  blades(f,buds,seed,c.season,A,H,shade)
}
