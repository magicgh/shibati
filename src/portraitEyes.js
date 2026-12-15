// Local measurements in millimetres. The orbital rim is the anchor for
// both lid margins and for the cornea beneath them. In particular, the
// cornea must not dip into the socket at its centre.
import { M, PI, clamp, cos, exp, floor, max, mix, rng, sin, smooth, sqrt, tint, unit } from './math.js'
import { colorMix, filament, grid } from './humanMesh.js'

const front=[0,0,1]
const bell=(d,w)=>exp(-d*d/(w*w))
const arc=t=>max(0,sin(PI*t))
const fine=28

export function orbital(h,side){
  const {eye,halfEye,tilt,variant,lid,canthus,hood,asymmetry,droop,mature}=h
  const centre=side*eye+.32
  const lift=side*(asymmetry+.22*h.sideTilt)
  const irisX=centre-.276*side+.947*sin(variant*11+.17)+.549*h.gaze
  const irisY=lift+.113+.417*cos(variant*14)-.224*mature-.34*h.tired+.346*h.alert
  // A resting adult fissure is 8-11 mm high, narrower in old age. Shape
  // keys scale it through the relaxed term, from a squint to wide open.
  const rest=clamp(lid*(.984+.053*side*sin(28*variant)),.8,1.25)
  const opening=clamp(rest*h.relaxed,.3,1.45)
  const line=a=>lift+(tilt*.813+.292*side*h.sideTilt)*a-1.121*a*a-.769*droop*((a+1)*.5)**3
  const near=h.depth(centre-side*halfEye,line(-1))
  const far=h.depth(centre+side*halfEye,line(1))
  const raise=6.013-.609*h.orbDepth+.369*h.canthus
  const cornealApex=mix((near+far)*.5,h.depth(centre,lift),.47)+raise
  const cache=new Map()
  function at(u){
    if(cache.has(u))return cache.get(u)
    const a=2*u-1,x=centre+side*a*halfEye
    const axis=line(a)+(.349*h.innerAngle-.397)*bell(u-.101,.183)+.38*h.pull*bell(u-.73,.286)
    const radial=max(0,1-a*a)
    const k=radial**(.937-.176*h.roundEye+.048*canthus)
    const inner=bell(u-.139,.143),outer=bell(u-.844,.233)
    const hooded=hood*(1-smooth(.142,.744,u))
    // The inner fold covers the medial canthus. The far end of the
    // lower margin turns upwards just before it meets the upper one.
    const peak=bell(u-.442+.083*h.lift,.213)
    const tail=bell(u-.822,.163)
    const top=axis+opening*k*(4.166-1.08*a+.076*a*a-.463*hood
      -.54*hooded-(.715+.54*canthus+1.049*hood)*inner-1.081*droop*outer
      -.653*h.tired*outer+.156*h.roundEye-.45*h.knit*(1-u)+.362*peak+.41*tail)
    const bottom=axis-opening*k*(4.498+1.074*a+.121*a*a-.643*inner-.573*outer
      -.89*h.pull-.136*h.tired+.128*h.roundEye+.247*bell(u-.588,.226)-.067*peak)
      +.227*mature*k*k
    const close=axis-k*(1.84+.669*a)
    const dx=x-irisX
    const corners=mix(near,far,u)
    const bellZ=cornealApex-.034*dx*dx
    const sclera=mix(corners+.379, bellZ,smooth(.02,.81,radial))
    const innerZ=h.depth(x,axis)
    // Behind the small medial and lateral folds the sclera turns into
    // the socket. Elsewhere give the posterior edge of the lid a seat.
    const z0=max(innerZ+.372+2.06*k,sclera)
    const cap=.729*bell(dx,5.73)
    function globe(y){
      const dy=y-irisY
      return z0-.0315*dy*dy*k+cap*bell(dy,5.619)
    }
    const item={x,axis,k,top,bottom,close,globe,inner,outer,hooded}
    cache.set(u,item)
    return item
  }
  return {at,irisX,irisY}
}

export function eyeSurface(f,p,lod,h,side){
  const {at,irisX,irisY}=orbital(h,side)
  const w=[fine,14,8][lod],j=[10,5,3][lod]
  const sclera=colorMix(0xd8cdbd,0xc4b09a,.67*h.mature)
  const index=1+floor(h.variant*32)+32*floor(h.mature*3.97)
  grid(f,w,j,M.plain,sclera,(u,v)=>{
    const {x,axis,k,top,bottom,globe,inner,outer}=at(u)
    const y=mix(bottom-.147*k,top+.14*k,v)
    const dx=x-irisX,dy=y-irisY
    const r=sqrt(dx*dx+dy*dy)/h.iris
    const white=colorMix(0xad655c,sclera,smooth(.07,.48,k)*(.98-.257*inner-.064*outer))
    // Keep a real iris and pupil in the vertex colours as well. The
    // software rasterizer uses these directly at its smaller resolution.
    const iris=colorMix(0x241813,0x5d3722,.67*(1-smooth(.49,.95,r)))
    const color=colorMix(white,colorMix(0x171410,iris,smooth(.197,.411,r)),1-smooth(.864,1.082,r))
    const curvature=.067+.029*bell(r,.886)
    const normal=unit([curvature*dx+.014*side,curvature*dy,1])
    const topShade=1-.621*smooth(.423,1,v)
    const lower=.517+.483*smooth(0,.291,v)
    const shade=(.416+.561*k**.713)*topShade*lower*(1-.073*outer-.116*inner)
    return [x*.001,y*.001,(globe(y)+(lod===2?.91:lod===1?.146:0))*.001,shade,color,normal,
      -64+dx/h.iris,dy/h.iris+8*index]
  },false,front)
  if(lod===0){
    grid(f,7,4,M.skin,0xa25b50,(u,v)=>{
      const q=at(.146*u)
      const t=.044+.773*(1-u)
      const y=mix(q.bottom,q.top,t*v)
      const ridge=arc(u)*arc(v)
      return [q.x*.001,y*.001,(q.globe(y)+.13+.379*ridge)*.001,
        .749+.192*ridge,tint(0xbc7d71,.911+.117*ridge),front]
    })
  }
}

const steps=[0,.04,.089,.149,.22,.302,.38,.446,.522,.614,.73,.861,1]
const coarse=[0,.13,.37,.67,1]
export function makeLids(f,p,h,closed,lod){
  const n=lod===0?fine:14
  const rows=lod===0?steps:coarse
  for(const side of [-1,1]){
    const {at}=orbital(h,side)
    for(const sign of [-1,1]){
      const upper=sign===1
      const cached=new Map()
      function edge(u){
        if(cached.has(u))return cached.get(u)
        const q=at(u)
        const open=upper?q.top:q.bottom
        const y=mix(open,q.close,closed)
        const k=smooth(.013,.703,q.k)
        const z=q.globe(y)+(.61+.438*k)*(upper?1:.96)+closed*.246
        const tilt=smooth(.101,.936,u)
        const width=upper?10.68+.91*h.creaseHeight+1.64*q.outer*h.droop:8.31+1.38*h.eyeBag
        const end=open+sign*width*(.533+.467*q.k)
        const q1={...q,y,z,tilt,k,end}
        cached.set(u,q1)
        return q1
      }
      grid(f,n,rows.length-1,M.skin,p.skin,(u,t,i,j)=>{
        const v=rows[j],q=edge(u)
        const x=q.x+side*(2*u-1)*v*v*2.81*(1-q.k)
        const foldPos=.314+.056*sin(3.12*u)+.071*h.creaseHeight-.093*q.hooded+.097*h.upperFold
          -.043*h.droop*q.tilt+.107*closed
        const crest=bell(v-foldPos,.094)
        const lateral=.266+.734*q.tilt
        const visible=(.099+.901*h.upperFold)*mix(1,lateral,h.hood)*(1-.73*closed)
        const lowerCrease=bell(v-.481-.067*q.tilt,.153)
        const lowerLip=bell(v-.236,.183)
        const fat=bell(v-foldPos-.174,.167)
        const roll=bell(v-.158,.154)
        const epicanthus=bell(v-.141-1.094*u,.169)*q.inner*h.hood
        const overhang=(.36+.94*h.fullness+.87*h.droop*q.outer+.68*h.mature)*(1-.437*closed)
        const y=mix(q.y,q.end,v)-q.k*(upper?.514*overhang*fat:.157*lowerLip)
        const relief=upper?.203*roll+overhang*.856*fat-.601*visible*crest+1.216*epicanthus:
          .286*lowerLip-.247*lowerCrease+.274*h.eyeBag*bell(v-.692,.196)
        const shade=1+q.k*(upper?-.176*roll-.539*visible*crest+.071*fat-.179*epicanthus:
          .009+.084*lowerLip-.191*lowerCrease)*(1-v)
        const tone=upper?0x915344:0xbc725f
        const vert=h.patch(x,y,0,shade,tone,(upper?.267:.193)*(1-v)*q.k)
        const skin=vert[2]*1000
        const shell=q.globe(y)+(q.z-q.globe(q.y))
        const mask=(1-smooth(.033,.929,v))*(.41+.59*q.k)
        const clearance=shell-skin
        const radius=(1-v)*q.k
        const seat=.5*(clearance+Math.hypot(clearance,1.984*radius))
        const out=skin+seat*mask+q.k*relief+.113-.177*v
        // The same globe supports the whole path of the eyelid as it
        // closes. Leave overlap beyond the narrow edge of the white.
        const outside=sign*(y-(upper?q.top:q.bottom))
        const limit=(q.globe(y)+.559+.226*closed-skin)*smooth(1.81,.207,outside)
        const margin=.373*(1-smooth(.524,.948,v))-.149*smooth(.778,1,v)
        vert[2]=.001*max(out,skin+limit-.126*v,skin+margin*(.59+.41*q.k))
        // A thin lid carries both the spherical normal of the eye and
        // the softer plane of the orbit. Blend across the full roll. A
        // finite-difference normal alone makes a hard rim in noon sun.
        const k0=smooth(upper?.329:.232,.697,v)
        const blendBone=1-(1-k0)*smooth(0,.234,q.k)
        const bony=blendBone>0?h.normal(x,y):front
        const horizontal=x*.0091+(x-h.eye*side)*.0187
        const rise=upper?-.144+.493*roll-.417*crest*visible+.174*fat:
          .149-.611*lowerLip-.174*lowerCrease
        const soft=unit([horizontal,rise,1])
        vert[5]=unit([mix(soft[0],bony[0],blendBone),mix(soft[1],bony[1],blendBone),
          mix(soft[2],bony[2],blendBone)])
        return vert
      },false,front)

      // Seen from the front the upper lashes and their shadow make a dark
      // line one to two millimetres deep, heaviest at the outer third.
      const lashes=upper?colorMix(p.hair,0x251612,.62):colorMix(p.skin,0xbe6559,.358)
      grid(f,n,lod===0?3:1,M.plain,lashes,(u,v)=>{
        const q=edge(u)
        const thickness=upper?(1.02+.5*h.browDensity)*(1+.28*q.outer-.34*q.inner):.431
        const y=q.y+sign*(v-(upper?.3:.226))*thickness*q.k
        const col=colorMix(lashes,p.skin,(upper?.5:.612)*v**2+(upper?.4:.486)*(1-q.k))
        const z=q.z+.256+.169*arc(v)
        return [q.x*.001,y*.001,z*.001,.863+.127*q.k,col,upper?front:[0,.047,.999]]
      })
      if(lod>0)continue
      // A narrow wet lid edge catches broken light. Its dark posterior
      // edge joins the eyeball instead of leaving a seam in profile.
      const pink=colorMix(p.skin,upper?0x8d4942:0xd88d7f,upper?.61:.432)
      grid(f,n,2,M.plain,pink,(u,v)=>{
        const q=edge(.091+.884*u)
        const y=q.y-sign*(.089+v*(upper?.159:.346))*q.k
        const gleam=arc(u)*(.76+.24*cos(u*16+2.1*side))
        const oc=upper?.361:.653+.254*gleam*(1-v*v)
        const z=mix(q.z+.322,q.globe(y)-.043,v*v)
        return [q.x*.001,y*.001,z*.001,oc,pink,upper?front:[0,.096,.995]]
      })
      if(!upper)continue
      const random=rng(side*941+h.variant*17831)
      const count=p.feminine?25:17
      for(let i=0;i<count;i++){
        const u=.206+.763*(i+random())/count
        const q=edge(u)
        const x=q.x,y=q.y,z=q.z*.001+.00022
        const rise=(p.feminine?1.329:.94)*q.k*random(.446,1.207)-.792*closed
        const reach=random(.576,1.724)*side
        const thickness=random(.000079,.000128)
        filament(f,[
          [x*.001,y*.001,z,thickness,.747],
          [(x+.387*reach)*.001,(y+.223*rise)*.001,z+.00141,thickness*.819,.816],
          [(x+reach)*.001,(y+rise)*.001,z+.00237,.000023,.817]
        ],front,M.plain,colorMix(lashes,p.skin,random(.213,.411)))
      }
    }
  }
}
