import { facialTraits } from './portraitTraits.js'
import { hairPlan } from './portraitLocks.js'
import { folds } from './portraitFolds.js'
import { abs, clamp, cos, exp, floor, max, min, mix, rng, sin, smooth, sqrt, TAU, PI, tint, unit, M } from './math.js'
import { grid, filament, colorMix, rgb } from './humanMesh.js'

// Eye line is zero. All construction measurements are in millimetres.
// The cross sections run from the underside of the chin to the vertex.
// [height, centre, half breadth, half depth, local occlusion]
const skull=[
  [-109,55,.5,.5,.45],[-107,50,16,21,.53],[-104,42,25,34,.7],
  [-99,31,34,49,.8],[-93,20,42,62,.91],[-86,12,49,71,.97],
  [-78,5,54.5,76,.96],[-71,1,58,80,.95],[-64,-1,60,84,.99],
  [-56,-2,62.5,86,1],[-46,-2,65,86,.99],[-36,-3,68.5,87,1],
  [-24,-4,72.4,88,1],[-13,-4.5,73.5,88,.99],[0,-5,73.6,87,1],
  [14,-5,74.8,89.5,1],[26,-5,76,91,1],[45,-6,75,90,.99],
  [63,-8,72,88,.99],[78,-10,67,83,.98],[90,-11,58,74,.95],
  [101,-12,43,57,.92],[108,-13,26,35,.88],[111,-13,.6,.6,.84]
]
const bridge=[
  [-49,0],[-44,.75],[-42,1.64],[-40.8,3.22],[-39.4,7.14],
  [-38,10.98],[-36.8,14.6],[-35,18.31],[-32,21.11],[-29,21.44],
  [-24,18.63],[-17,14.41],[-9,9.76],[-2,6.98],[5,5.1],[13,3.91],
  [22,1.1],[34,0]
]
const planes=[
  [-109,-107,-104,-101,-97,-93,-88,-83,-79,-76,-73,-71,-69,-67,-65,
    -63,-61,-59,-57,-55,-53,-51,-49,-47,-45,-43,-41.5,-40.3,-39,-37.8,
    -36.6,-35.4,-34.2,-33,-31.6,-30,-28,-26,-24,-22,-20,-18,-16,-14,-12,
    -10,-8,-6,-4,-2,0,2,4,6,8,10,12,14,16,19,22,26,30,35,41,49,58,67,76,
    84,91,97,102,106,109,111],
  [-109,-105,-98,-90,-80,-73,-67,-60,-55,-48,-43,-39,-36,-33,-30,-25,-17,-12,
    -7,0,6,12,18,26,37,48,63,78,90,101,108,111],
  [-109,-99,-87,-74,-60,-45,-37,-30,-17,-2,12,28,48,70,89,105,111],
  [-109,-96,-80,-57,-34,-4,25,58,88,111]
]

function cubic(table,y,k){
  if(y<=table[0][0])return table[0][k]
  if(y>=table.at(-1)[0])return table.at(-1)[k]
  let i=1
  while(table[i][0]<y)i++
  const a=table[max(0,i-2)],b=table[i-1],c=table[i],d=table[min(i+1,table.length-1)]
  const h=c[0]-b[0],t=(y-b[0])/h
  const s0=h*(c[k]-a[k])/(c[0]-a[0]),s1=h*(d[k]-b[k])/(d[0]-b[0])
  return b[k]+t*(s0+t*(3*(c[k]-b[k])-2*s0-s1+t*(s0+s1-2*(c[k]-b[k]))))
}
function g(x,y,w,h){return exp(-x*x/(w*w)-y*y/(h*h))}
const metric=v=>v*.001
const front=[0,0,1]
const hump=t=>max(0,sin(t*PI))

function anatomy(p){
  const traits=facialTraits(p)
  const {feminine,variant,skin,mature,lean,mass,height,wide,jaw,chinDepth,chinWidth,
    gonion,temporal,cheekWidth,cheekSize,cheekHeight,jawFat,plane,
    nose,noseHeight,projection,skew,tipShape,tipDrop,rootWidth,nostrilHeight,flare,
    mouth,lipWidth,lipHeight,upperVolume,smile,eye,halfEye,tilt,brow,browDepth,
    asymmetry,foldDepth,follicle,faceV,jawAngle,jawLevel,chinCleft,pad,hollow:sunken,
    browBone,vault,drift,bridgeShape,roots,baseTilt,lipVolume,pout,orbDepth,eyeBag,
    tone,flush,cartilage,aperture,expression,chinPad,cheekFall}=traits
  const r0=skin>>16,g0=(skin>>8)&255,b0=skin&255
  function sectionMM(y){
    const t=y<0?y/height:y
    const vertical=smooth(-89,-21,t)
    const ramus=g(t+69-jawLevel,0,24.7-5.1*jawAngle,1)
    const muscle=(gonion+1.71*jawAngle)*ramus+cheekWidth*g(t+22,0,17.71,1)
      +temporal*g(t-29,0,22.51,1)+jawFat*3.21*g(t+61,0,24.36,1)
      -1.65*sunken*g(t+49,0,14.7,1)
    const limit=smooth(1.032,1.155,jaw+.017*gonion)
    const w=cubic(skull,t,2)*wide*mix(jaw-.043*limit,1,vertical)*(1+chinWidth*smooth(-74,-104,t))
      +muscle*smooth(-108,-91,t)-2.79*limit*ramus
    const center=cubic(skull,t,1)+chinDepth*g(t+90,0,18,1)+vault*g(t-52,0,31,1)
    const radius=cubic(skull,t,3)
    return [y,center,w,radius,cubic(skull,t,4),cubic(bridge,y/noseHeight+tipDrop*g(y+35,0,13,1),1)]
  }
  function tissue(x,row,k,pigment){
    const [y,z,,radius,base,ridgeHeight]=row
    if(k<=0)return pigment?[z+k*radius,base*.83,tint(skin,.95)]:z+k*radius
    const d=abs(x),side=x>0?1:-1
    const dx=d-eye-side*.36
    const orbitY=y-asymmetry*side-tilt*dx/halfEye
    const socket=g(dx,orbitY,19.3,12.47)
    const orbitPlane=.309*dx*g(dx,orbitY,22.1,11.2)
    const innerOrbit=g(dx+12,orbitY,6.88,10.12)
    const browRidge=g(dx+2,y-brow*.9-.72*side,22.1,7.69)
    const browOuter=g(dx-14,y-brow,13.9,8.26)
    const glabella=g(d,y-14,10.3,14.1)
    const zygoma=g(dx-12,y+21-cheekHeight*.46+1.36*side,20.8,14.6)
    const cheek=g(dx+.6,y+32-cheekHeight,19.57,18.37)
    const hollow=g(dx-17,y+49+side*1.62+.326*(dx-17),15.1,16.9)
    const temple=g(dx-36,y-5,11.9,23.4)
    const bag=g(dx+.9,orbitY+8.94-.013*dx*dx,14.21,4.43+eyeBag)
    const bagShadow=g(dx+2.8,orbitY+13.28+2.03*eyeBag-.017*dx*dx,15.83,2.89)
    const tear=g(dx+9,orbitY+9.51+.57*(dx+9),7.93,2.81)

    const ny=y/noseHeight,nx=abs(x-skew*g(0,ny+33,1,17))/nose
    const wing=13.22+.91*flare
    const alar=g(nx-wing,ny+33.19-.38*(nx-wing)+.71*baseTilt,5.23+.81*flare,6.43+.64*flare)
    const crease=g(nx-wing-5.47+.084*(ny+33)**2,ny+33.4,1.69,6.47)
    const nostril=g(nx-9.37,ny+37.48+.39*tipDrop-.226*(nx-9.08),4.82,2.18*nostrilHeight)
    const tip=g(nx-3.02,ny+31.36+tipDrop,5.61+1.02*tipShape,5.43+.61*tipShape)
    const cusp=g(nx,ny+30.19,13.2,7.45)
    const nasalRoot=g(nx-6.6,ny+9.1,6.21,19.1)
    const width=8.47+rootWidth*(1-cusp)+(1.75+1.97*tipShape)*cusp+1.57*glabella
    const ridge=(ridgeHeight*projection+2.76*bridgeShape*g(ny+18,0,8.51,1)
      +2.23*roots*g(ny-1,0,8.11,1))*exp(-nx*nx/(width*width))
    const septum=g(nx,ny+39.25+.63*tipDrop,3.16+.47*cartilage,4.06)
    const sill=g(nx-10,ny+39.93+.37*tipDrop-.15*(nx-10),5.96,2.67)
    const lateral=g(nx-12.8,ny+11.53,4.91,12.48)

    const foldX=(wing+5.44)*nose-(ny+36)*(.481+.083*jawFat)-.00579*(ny+36)**2+.83*side
    const fold=g(d-foldX,ny+49,2.67+.38*foldDepth,14.8+1.54*jawFat)
    const foldOuter=g(d-foldX-5.6,ny+48,8.93,15.2)
    const muzzle=g(d,y-mouth,32.3,15.6)
    const upperLip=g(d,y-mouth-4.18*lipHeight*upperVolume,lipWidth*.79,4.81)
    const lowerLip=g(d,y-mouth+3.57*lipHeight,lipWidth*.67,4.04)
    const philtrum=g(d,y-mouth-11,2.81,6.63)
    const tubercle=g(d-3.68+.143*(y-mouth-11),y-mouth-10,2.49,6.18)
    const lipDip=g(d,y-mouth+11.7,16.39,3.61)
    const corner=g(d-lipWidth,y-mouth+.36-smile,4.47,3.92)
    const chin=g(d,y+89.6*height+2.36*chinPad,18.7+chinWidth*18,11.61)
    const cleft=g(x-.79*side,y+90.68*height,3.31,6.53)
    const jowl=g(dx-10,y+68*height-2.53*cheekFall,16.3,15.7)
    const smilePad=g(d-lipWidth-6,y-mouth-6.8-.29*smile,6.22,7.87)
    const depressor=g(d-24.1+.24*(y-mouth+15.61),y-mouth+17.1,5.31,8.69)
    const downturn=g(d-lipWidth+.27*(y-mouth),y-mouth+7.3,3.74,9.03)
    const glabellar=g(d-6-.2*(y-16),y-16,2.53,8.61)
    const crow=g(dx-18,orbitY+3.71+.43*(dx-18),8.1,1.84)
    const eyeTurn=g(dx-14,orbitY+1.98+.412*(dx-14),7.41,2.19)
    const furrow=g(dx-13,orbitY+6.72+.707*(dx-13),6.83,2.1)
    const mobile=g(dx-6,y+56.1+.32*(dx-6),9.21,12.3)
    const bulge=(4.62*cheekSize*zygoma+(1.33+4.46*pad)*cheek
      -(.42+4.63*sunken)*hollow-(1.21+2.78*lean)*temple
      +orbitPlane-(6.54+orbDepth)*socket-1.27*innerOrbit+(3.87*browBone+browDepth)*browRidge
      +2.16*browOuter+1.36*glabella+(.63+2.24*eyeBag+1.19*mature)*bag
      -(.24+.71*eyeBag+.67*mature)*bagShadow-(.36+1.03*mature)*tear
      +ridge+(10.81+2.37*flare)*alar+(2.39+1.57*tipShape)*tip+1.71*nasalRoot-3.49*nostril-1.16*lateral
      +(2.52+.73*aperture)*septum+1.54*sill-2.01*crease
      -(.86+2.08*mature+foldDepth)*fold+(1.14+2.97*mature+1.17*pad)*foldOuter
      +(4.07+pout)*muzzle+(2.56+lipVolume)*upperLip+(2.17+.96*lipVolume)*lowerLip
      -1.19*philtrum+1.29*tubercle-1.43*lipDip-1.79*corner
      +(1.83+jawAngle+.92*chinPad)*chin-2.21*chinCleft*cleft+(1.43+3.46*jawFat)*jowl
      +1.64*expression*smilePad
      +mature*(-1.65*downturn-1.97*depressor-1.19*glabellar-1.29*crow-1.93*mobile+1.18*eyeTurn-.94*furrow))
    const shape=mix(plane,.725,smooth(0,34,y))-.16*jawAngle*smooth(-34,-78,y)
    const depth=z+radius*k**shape+bulge*k+drift*side*k*(1.18*zygoma-.87*chin+.81*jowl)
    if(!pigment)return depth

    // Scattered warm and cool regions under the skin follow fat pads and
    // the vascular areas around the alae, cheek bones and eye sockets.
    const moustache=g(d,y-mouth-9.97,18.86,6.74)
    const jawHair=smooth(-52,-89,y)*(.73+.21*abs(sin(x*.32)))
    const beard=follicle*(.15*moustache+.157*jawHair)*(traits.whiskers>.72?1.54:1)
    const weathered=.52*mature+.48*variant
    const cheeks=(zygoma*.617+cheek*.46+alar*.76+cusp*.69+bag*.37+.19*jawFat*jowl)*(.52+.97*flush)
    const bronze=.035*weathered*(temple+smooth(12,34,y))
    const rough=.0071*sin(x*8.6+y*9.2)*cos(y*3.9-x*12.7)
      +.012*sin(.18*x+.21*y)*sin(.29*x-.19*y+variant*31)
    const r=r0*(1+.067*cheeks-.043*socket-.017*bagShadow-beard-bronze+rough+.019*tone)
    const gr=g0*(1.045-.046*cheeks-.131*socket-.063*bagShadow-.74*beard-.72*bronze+rough-.011*tone)
    const b=b0*(1.069-.027*cheeks-.089*socket-.019*bagShadow-.28*beard-.5*bronze+rough+.054*tone)
    const shade=base*(1-.216*socket-.082*innerOrbit-(.067+.106*eyeBag)*bagShadow-.096*tear
      -.062*temple-.066*hollow-.237*g(nx,ny+39.48,16,4.81)
      -.294*nostril-.271*crease-.144*lateral-.157*lipDip-.281*corner-.143*mature*downturn-.092*mature*glabellar-.165*mature*crow-.163*mature*furrow
      -(.064+.204*mature)*fold-.084*philtrum-.061*jawHair-.119*chinCleft*cleft-.069*mature*depressor)
    return [depth,shade,rgb(r,gr,b)]
  }
  function sample(x,y,color){
    const row=sectionMM(y),k=sqrt(max(.0001,1-(x/row[2])**2))
    return tissue(x,row,k,color)
  }
  const depth=(x,y)=>sample(x,y,false)
  function normal(x,y){
    const dx=depth(x+.55,y)-depth(x-.55,y),dy=depth(x,y+.55)-depth(x,y-.55)
    return unit([-dx,-dy,1.1])
  }
  function point(x,y,raise=0,shade=1,col=skin,n=null){
    return [metric(x),metric(y),metric(depth(x,y)+raise),shade,col,n,.5+x*.005,faceV+y*.004]
  }
  function patch(x,y,raise,shade,col,blend,n=null){
    const [z,base,pigment]=sample(x,y,true)
    return [metric(x),metric(y),metric(z+raise),base*shade,colorMix(pigment,col,blend),n,.5+x*.005,faceV+y*.004]
  }
  function section(y){
    const [h,z,w,r,oc]=sectionMM(y*1000)
    return [metric(h),metric(z),metric(w),metric(r),oc]
  }
  return {...traits,section,sectionMM,depth,normal,tissue,point,patch}
}

function skullSurface(f,p,lod,h){
  const rows=planes[lod].map(y=>h.sectionMM(y<0?y*h.height:y)),slices=[96,36,16,10][lod]
  const hair=hairPlan(p)
  grid(f,slices,rows.length-1,M.skin,p.skin,(u,v,i,j)=>{
    const a=TAU*u-.5*PI,t=a+[.671,.411,.186,.077][lod]*cos(a)
    const row=rows[j],x=row[2]*cos(t),y=row[0]
    const [z,shade,c]=h.tissue(x,row,sin(t),true)
    const side=x<0?-1:1
    const uv=.5+x*.005+side*.48*max(0,-sin(t))
    return [metric(x),metric(y),metric(z),shade*hair.shade(t,metric(y)),c,null,uv,h.faceV+y*.004]
  },true)
}

// A common corneal surface for the visible globe and both moving lids.
// The medial and lateral canthi stay fixed during a blink.
function orbital(h,side){
  const {eye,halfEye,tilt,variant,lid,canthus,hood,asymmetry,droop}=h
  const centre=side*eye+.32
  const lift=side*(asymmetry+.22*h.sideTilt)
  const irisX=centre-.187*side+1.643*sin(variant*11)
  const irisY=lift-.102+.577*cos(variant*14)
  const opening=lid*(1+.042*side*sin(28*variant))
  const cache=new Map()
  function at(u){
    if(cache.has(u))return cache.get(u)
    const a=2*u-1,x=centre+side*a*halfEye
    const line=-.16+lift+(tilt+.37*side*h.sideTilt)*a-.64*a*a-.83*droop*u**3
    const radial=max(0,1-a*a)
    const k=radial**(.857+.129*canthus)
    const medial=hood*(1-smooth(.159,.74,u))
    const inner=g(u-.112,0,.173,1)
    const outer=g(u-.832,0,.256,1)
    // The upper arch peaks on the nose side. The lower arc has a
    // shallower centre with its low point nearer the temple.
    const top=line+opening*k*(4.19-(.889+.61*canthus)*a+.24*a*a-.221*hood
      -.58*medial-(1.08+.52*canthus+.96*hood)*inner-1.14*droop*outer)
    const bottom=line-opening*k*(3.67+(.937-.26*canthus)*a+.41*a*a-.187*inner)
      +.317*h.mature*k*k
    const close=line-1.55*k-.46*k*a
    const z0=h.depth(x,line)
    const sclera=3.86+.39*h.orbDepth
    const dx=x-irisX
    function globe(y){
      const dy=y-line
      // Follow a common horizontal section, not the contour of the
      // cheek. Otherwise the eye cups inwards at the moving margins.
      return z0+radial*(sclera-.037*dy*dy)+.456*g(dx,y-irisY,6.67,6.08)
    }
    const q={x,line,k,top,bottom,close,globe,inner,outer}
    cache.set(u,q)
    return q
  }
  return {at,irisX,irisY}
}
function eyeSurface(f,p,lod,h,side){
  const {at,irisX,irisY}=orbital(h,side)
  const w=[26,12,8][lod],j=[9,5,3][lod]
  const radius=h.iris
  const sclera=colorMix(0xc7bbb2,0xab9681,.58*h.mature)
  grid(f,w,j,M.plain,sclera,(u,v)=>{
    const {x,line,k,top,bottom,globe,inner}=at(u)
    const y=mix(bottom,top,v)
    const dx=x-irisX,dy=y-irisY
    const color=colorMix(0x9d5a4a,sclera,smooth(.047,.49,k)*(.98-.264*inner))
    const normal=unit([.076*dx+.045*side,.082*(y-line),1])
    const shade=(.514+.383*hump(v)**.59)*(.409+.591*k)*(1-.423*v**2)
    // Eye-specific UVs store the offset from the pupil in iris radii.
    return [metric(x),metric(y),metric(globe(y)),shade,color,normal,
      -64+dx/radius,dy/radius+8*(1+floor(h.variant*32))]
  },false,front)
  if(lod===0){
    grid(f,6,3,M.skin,0x99594d,(u,v)=>{
      const q=at(.142*u)
      const y=mix(q.bottom,q.top,(.083+.777*(1-u))*v)
      return [metric(q.x),metric(y),metric(q.globe(y)+.12+.26*hump(u)*hump(v)),.69,0xa46053,front]
    })
  }
}

// Rows run from the wet lid margin out to the cheek or brow. Both poses
// use the same topology. The upper lid slides much farther than the lower.
function blinkLayer(f,p,closed=0,lod=0){
  const h=anatomy(p),n=lod===0?26:12
  for(const side of [-1,1]){
    const {at}=orbital(h,side)
    for(const sign of [-1,1]){
      const upper=sign===1
      function edge(u){
        const q=at(u)
        const open=upper?q.top:q.bottom
        const y=mix(open,q.close,closed)
        const k=smooth(.003,.57,q.k)
        const z=q.globe(y)+(upper?.899:.729)*(.41+.59*k)+closed*.21
        return {...q,y,z}
      }
      grid(f,n,lod===0?11:4,M.skin,p.skin,(u,v)=>{
        const q=edge(u)
        const extent=upper?8.29+.71*h.creaseHeight+.89*h.mature:7.48+.67*h.eyeBag
        const end=(upper?q.top:q.bottom)+sign*extent*(.54+.46*q.k)
        const y=mix(q.y,end,v)
        const k=smooth(.016,.587,q.k)
        // A low, sometimes incomplete crease disappears into the inner
        // fold. A looser upper lid overhangs toward the outer canthus.
        const lateral=smooth(.054,.813,u)
        const visible=(.221+.779*h.upperFold)*mix(1,.12+.89*lateral,h.hood)*(1-.54*closed)
        const arc=.416+.069*sin(3.12*u)+.062*h.creaseHeight-.17*h.hood*(1-lateral)
          -.13*h.droop*lateral+.14*closed
        const crease=g(v-(upper?arc:.51+.064*lateral),0,upper?.094:.141,1)
        const roll=g(v-(upper?arc+.213:.23),0,upper?.211:.197,1)
        const fold=g(v-.207-1.91*u,0,.239,1)*q.inner*h.hood
        const relief=upper?(.342+.53*h.hood+.41*h.droop*q.outer)*roll
          -.48*visible*crease+.75*fold:.21*roll-.149*crease
        const shade=1+k*(upper?.047-.341*visible*crease+.073*roll-.094*fold
          :.049+.051*roll-.108*crease)*(1-v)
        const tone=upper?0x985647:0xb66757
        const vert=h.patch(q.x,y,0,shade,tone,(upper?.22:.146)*(1-v)*k)
        const skinZ=vert[2]*1000
        const shadow=1-smooth(.062,1,v)
        const join=mix(skinZ,q.z,shadow)+k*(relief+.143*shadow)-.077*v
        // Leave enough depth for the curved cornea under the entire
        // blink, including the short triangles next to the tear ducts.
        const outside=sign*(y-(upper?q.top:q.bottom))
        const shell=(q.globe(y)+.631+.35*closed-skinZ)*smooth(2.17,.41,outside)
        vert[2]=metric(max(skinZ+shell-.072*v,join,skinZ+(.097-.21*v)*k))
        // Smooth the tangent where the mobile fold joins the socket.
        if(v>.74)vert[5]=h.normal(q.x,y)
        return vert
      },false,front)
      const lash=upper?colorMix(p.hair,0x3c211b,.773):colorMix(p.skin,0x9d5146,.549)
      grid(f,n,lod===0?2:1,M.plain,lash,(u,v)=>{
        const q=edge(u)
        const thickness=upper?(.59+.211*h.browDensity)*(1+.26*q.outer-.39*q.inner):.457
        const y=q.y+sign*(v-.32)*thickness*q.k
        const col=colorMix(lash,p.skin,.573*v**2+.486*(1-q.k))
        return [metric(q.x),metric(y),metric(q.z+.218+.079*hump(v)),.747+.14*q.k,col,front]
      })
      if(lod===0&&!upper){
        const pink=colorMix(p.skin,0xe9b59e,.586)
        grid(f,n,1,M.plain,pink,(u,v)=>{
          const q=edge(.134+.803*u)
          const y=q.y+(.116+v*.281)*q.k
          const gleam=hump(u)*(.82+.18*cos(u*22))
          return [metric(q.x),metric(y),metric(q.z+.23),.674+.293*gleam,pink,front]
        })
      }
      if(lod===0&&upper){
        const random=rng(side*941+h.variant*17831)
        for(let i=0;i<29;i++){
          const u=.167+.812*(i+random())/29
          const q=edge(u),y=q.y
          const x=q.x,z=metric(q.z+.25)
          const rise=(p.feminine?1.36:.79)*q.k*random(.48,1.34)-.86*closed
          const reach=random(.17,1.73)*side
          const thickness=random(.000041,.000093)
          filament(f,[
            [x*.001,y*.001,z,thickness,.72],
            [(x+.47*reach)*.001,(y-.21)*.001,z+.00116,thickness*.83,.84],
            [(x+reach)*.001,(y+rise)*.001,z+.00227,.000019,.87]
          ],front,M.hair,lash)
        }
      }
    }
  }
}
function brows(f,p,lod,h,side){
  const {hair,feminine}=p
  const width=(feminine?4.93:6.14)*h.browWidth*(1-.094*h.mature)
  const root=colorMix(hair,0x523827,.438)
  function shape(t){
    const x=side*(h.eye-17.71+(42.33+2.37*h.sideTilt)*t)
    const crest=1-((t-h.archApex)/(t<h.archApex?h.archApex:1.21-h.archApex))**2
    const y=h.brow-2.59+crest*h.arch-3.82*t**4+h.browSlant*(2*t-1)
      +side*(.87*cos(h.variant*21)+.38*t)-1.09*h.mature*t
    const r=(.37+.84*hump(t)**.69)*(.74-.419*t)*width
    return {x,y,r}
  }
  grid(f,lod===0?18:8,lod===0?5:2,M.skin,root,(u,v)=>{
    const {x,y,r}=shape(u),d=2*v-1
    const broken=.913+.104*cos(11.21*u+43*h.variant)+.063*sin(u*39.71)
    const density=(.31+.73*h.browDensity)*(1-abs(d)**1.67)*hump(u)**.26*broken
    return h.patch(x,y+d*r,.281+.29*(1-d*d),1-.163*density,root,density)
  },false,front)
  if(lod>0)return
  const r=rng(923391*side+h.variant*214871)
  const n=floor(39+62*h.browDensity)
  for(let i=0;i<n;i++){
    const t=(i+r(.03,.97))/n
    const {x,y,r:w}=shape(t),base=y+r(-1.01,.65)*w
    const length=r(2.52,5.13),dy=(.91-1.81*t)*w+r(-.81,.37)
    const curve=[],width=r(.000051,.000116)
    for(let j=0;j<3;j++){
      const u=j*.5
      const q=h.point(x+side*length*u,base+dy*u+.49*hump(u),.71+.18*hump(u))
      curve.push([q[0],q[1],q[2],width*(1-.76*u),1])
    }
    const gray=h.mature>.71&&r()<.13*h.mature
    filament(f,curve,front,M.hair,tint(gray?0x968775:root,r(.81,1.47)))
  }
}
function glasses(f,p,h,side,lod){
  const t=h.variant,metal=p.age>.66||t<.239
  const round=metal&&h.earOut<.07
  const material=metal?(t<.483?0x847970:0x886940):(t>.626?0x452c22:0x272a2b)
  const x0=h.eye+.53,rx=(round?21.31:22.6)+3.13*t,ry=(round?15.93:12.36)+4.3*sin(7*t)**2
  const n=lod===0?28:12
  const wire=metal?.000783:.00129+.00017*cos(t*16)
  const drop=metal?-3.21-1.88*h.mature:-1.36
  function curve(u){
    const a=TAU*u,x=x0+rx*Math.sign(cos(a))*abs(cos(a))**(round?.964:metal?.743:.642)
    const y=drop+ry*Math.sign(sin(a))*abs(sin(a))**(round?.958:metal?.832:.729)+.026*(x-x0)
    return [.001*x*side,.001*y,.001*(100.87-x*.112+.099*y)]
  }
  for(let i=0;i<n;i++){
    const edge=sin(TAU*(i+.5)/n)
    const color=tint(material,1+.216*edge+.158*sin(7.71*i))
    const size=wire*(metal?1:.936+.231*edge)
    f.bar(curve(i/n),curve((i+1)/n),size,metal?M.metal:M.plain,color,lod===0?5:3)
  }
  const outer=curve(.044)
  const joint=[side*.069*h.wide,.0029,.078]
  const temple=[side*.078*h.wide,.009,.007]
  const hook=[side*.076*h.wide,.007,-.009]
  f.bar(outer,joint,wire*1.33,M.plain,material,5)
  f.bar(joint,temple,wire*1.53,M.plain,material,5,.00191)
  f.bar(temple,hook,.00196,M.plain,tint(material,.74),4,.00231)
  f.bar(hook,[side*.076*h.wide,-.014,-.017],.00231,M.plain,tint(material,.61),4,.0021)
  const inner=curve(.459)
  const bridge=[inner[0]*.48,inner[1]+.0025,.101]
  f.bar(inner,bridge,wire*1.13,M.plain,material,5)
  f.bar(bridge,[0,bridge[1]+.0007,.1013],wire*1.12,M.plain,material,5)
  if(lod===0){
    const pad=h.point(side*7.64,-8.34,1.06).slice(0,3)
    const bottom=h.point(side*8.91,-13.26,.67).slice(0,3)
    f.bar(curve(.539),pad,.00076,M.plain,0x917750,4)
    f.bar(pad,bottom,.00188,M.plain,0xb08e72,6,.00131,true)
    f.box(outer[0]+side*.00134,outer[1]+.00061,outer[2],.0031,.0043,.0027,M.plain,0x8e8067)
    // A broken glint on the upper bevel leaves the clear lens open.
    for(let i=2;i<12;i++){
      const a=curve(i/n),b=curve((i+1)/n)
      const shine=.61+.39*cos((i-6)*.48)
      a[2]+=wire;b[2]+=wire
      f.bar(a,b,.00034*shine,M.plain,tint(0xb7aa99,shine),3)
    }
  }
}
function lips(f,p,lod,h){
  const {lipWidth,mouth,lipHeight,upperVolume,bow,parted,smile,mature,variant,skin,feminine}=h
  // Flush fades towards the corners and the cutaneous lip. The two
  // peaks of the upper vermilion border sit either side of the philtrum.
  const base=colorMix(skin,feminine?0xb74c4a:0x9f4b41,(feminine?.539:.446)-.046*mature)
  const upper=tint(base,.988),lower=tint(base,1.121)
  const line=colorMix(base,0x431910,.698)
  const n=[36,14,8][lod]
  function shape(u){
    const a=2*u-1,d=abs(a)
    const k=max(0,1-a*a)**.83
    const x=a*lipWidth+h.drift*(1.41+.42*k)
    const tubercle=g(a-.032*h.skew,0,.194,1)
    const high=g(d-.31,0,.148,1)
    const tail=mix(.19,.67,h.jawFat)*g(d-.914,0,.198,1)
    const y=mouth-.49*bow*tubercle+.42*high-.34*g(d-.62,0,.227,1)
      +.811*smile*d**2.86+1.168*a*sin(variant*17)-tail+.22*sin(a*6.12+variant*31)
    const gap=.721*parted*k*k*(1-.34*tubercle)
    const top=y+gap*.31+lipHeight*upperVolume*k*(5.11+1.24*bow*high-1.62*d)
    const bottom=y-gap*.69-lipHeight*k*(6.55+.69*g(d-.19,0,.286,1)-.88*d+.33*a)
    return {x,y,k,top,bottom,a,gap,tubercle}
  }
  const height=lod===0?8:lod===1?3:1
  for(const sign of [-1,1]){
    const up=sign===1
    grid(f,n,height,M.skin,base,(u,v)=>{
      const {x,y,k,top,bottom,a,gap,tubercle}=shape(u)
      const b=mix(y+gap*(up?.31:-.69),up?top:bottom,v)
      const roll=up?.86+.4*tubercle:1.12+.45*g(abs(a)-.269,0,.28,1)
      const volume=(1+.17*h.lipVolume-.134*mature)
      const border=g(v-.774,0,.109,1)*k
      const d=(.56+roll*hump(v)**.918)*(1-v**2)*k*volume+.18*border
      const edge=1-smooth(.51,1,v)
      const fold=1-.259*(1-smooth(0,.34,v))-(up?.053:-.043)*hump(v)+.034*border
      const ridge=(.13*sin(42*a-v*.83)+.07*cos(74*a+v*1.39))*hump(v)*k
      const tone=tint(up?upper:lower,1+.09*ridge)
      const q=h.patch(x,b,.087+d+.22*ridge,fold,tone,edge*(.54+.46*k),v>.83?h.normal(x,b):null)
      q[6]+=up?4:2
      return q
    },false,front)
  }
  grid(f,n,lod===0?3:1,M.plain,line,(u,v)=>{
    const {x,y,k,gap}=shape(u)
    const pigment=colorMix(tint(line,1-.15*gap),base,(1-k)*.24+.23*abs(2*v-1))
    return h.point(x,y+(.5-v)*(.287+.451*k)+(.31-v)*gap,.229+.761*k,.763+.143*k,pigment,front)
  })
}
function nose(f,p,lod,h,side){
  // The nostril narrows towards the columella. The lateral wing
  // curls over a recessed opening, then blends back into the cheek.
  const shade=colorMix(p.skin,0x40201b,.816)
  const count=lod===0?22:10
  grid(f,count,lod===0?8:3,M.skin,shade,(u,v)=>{
    const r=.015+v*1.42,c=cos(u*TAU),s=sin(u*TAU)
    const a=r*c
    const t=r*s*(1-.214*c+.137*s)
    const nx=9.27+a*(4.73+.43*h.flare)+.57*h.flare
    const ny=-36.88-.414*h.tipDrop+(.97+.72*h.aperture)*a+.27*h.flare*a
      +2.07*h.nostrilHeight*t-.346*a*a+.149*h.baseTilt*side
    const y=ny*h.noseHeight,x=h.skew*g(0,ny+33,1,17)+side*nx*h.nose
    const cavity=1-smooth(.524,1.025,r)
    const rim=g(r-.988,0,.176,1)*(.698+.164*c+.187*s)
    const depth=.149+.342*cavity+.41*rim
    const normal=v>.79?h.normal(x,y):front
    return h.patch(x,y,depth,1-.445*cavity-.186*rim,shade,.831*cavity,normal)
  },false,front)
}
// The pinna is a folded shell. The upper rim sweeps back, the lobule hangs
// forward and the concha sits behind the small projecting tragus.
const helix=[
  [11,0],[10,5],[9,10],[8,17],[6,23],[2,27],[-4,29],[-10,28],
  [-16,24],[-19,17],[-19.5,9],[-18,1],[-15,-7],[-11,-15],[-8,-23],
  [-4,-30],[1,-33],[6,-32],[9,-29],[10,-25],[10,-20],[9,-16],[8,-12],[11,-6]
]
function ear(f,p,lod,h,side){
  const {earScale:scale,earOut,earLobe,earLevel,earTurn}=h
  const cheek=h.sectionMM(-13+earLevel)[2]-3.26
  const earColor=colorMix(p.skin,0xbb5540,.247)
  const rows=lod===0?[.018,.136,.252,.361,.456,.537,.614,.688,.758,.823,.895,.962,1,1.01,.93,.68,.33]
    :[.02,.33,.584,.707,.89,1,.94,.35]
  function shape(u,r,back){
    const v=u*helix.length,i=floor(v)
    const a=helix[i%helix.length],b=helix[(i+1)%helix.length]
    const y0=mix(a[1],b[1],v-i)*r
    const lobeWeight=smooth(-15,-33,y0)
    const z=mix(a[0],b[0],v-i)*r*(1+.107*earOut)+earLobe*lobeWeight*2.73
    const y=y0-earLobe*lobeWeight*3.43
    const rim=g(r-.888,0,.108,1)*smooth(-27,-13,y)*(1-.71*g(z-9,y+4,6.18,12.6))
    const fold=g(z+9.51-.027*y*y,y+2,3.54,15.6)
    const fork=g(y-10.8+.474*z,z+3.9,3.22,7.63)
    const root=g(y-3.31+.21*z,z-4.43,2.76,6.17)
    const concha=g(z+.87,y+4.26,6.18,7.53)
    const channel=g(z-3.21,y+6.49,3.54,3.19)
    const tragus=g(z-7.37,y+5.4,3.24,5.06)
    const notch=g(z-4.13,y+11.14,2.51,3.24)
    const antitragus=g(z-.65,y+13.78,4.45,3.55)
    const lobe=g(z-1.81,y+25.1,10.64,7.59)
    const relief=4.97*rim+4.09*fold+3.21*fork+3.73*root+5.81*tragus+3.32*antitragus
      +4.37*lobe-2.45*concha-1.39*channel-2.3*notch
    const outer=7.48+2.14*earOut-z*(.477+earOut*.168)+y*.137+relief-1.87*smooth(.91,1,r)
      +earLobe*lobeWeight*1.89
    const lateral=cheek+scale*(outer-back*(7.2+4.21*(1-r)))
    const shade=.831+.161*rim+.132*fold+.109*fork+.143*tragus-.303*concha-.273*channel
      -.14*notch+.129*lobe-.13*back
    return [side*lateral*.001,(-11.31+earLevel+scale*y)*.001,
      (-4.27+scale*(z-earTurn*y+relief*.251))*.001,shade]
  }
  grid(f,lod===0?28:12,rows.length-1,M.skin,earColor,(u,v,i,j)=>{
    const r=rows[j]
    const back=smooth(rows.length-5,rows.length-2,j)
    return [...shape(u,r,back),colorMix(earColor,p.skin,.56*r)]
  },true)
  if(lod===0&&p.feminine&&p.style===5){
    const stud=shape(.656,.804,0)
    f.bar(stud,[stud[0]+side*.0038,stud[1],stud[2]],.0026,M.plain,0xd6bf89,7,.0021,true)
  }
}
// Follicles follow the philtrum and the curve beneath the chin. Keep a
// few coarse silver whiskers among the finer, darker stubble.
function facialHair(f,p,h,side){
  const {mouth,lipWidth,whiskers,mature,variant}=h
  const random=rng(449813*variant+2759*side)
  const full=whiskers>.856||h.whiskerStyle>.902
  const silver=mature*h.whiskerStyle
  const base=colorMix(colorMix(0x433027,p.hair,.43+.46*mature),p.skin,.123)
  const width=lipWidth*(.876+.176*h.whiskerStyle)
  function contour(u){
    const x=.61+(width-.61)*u
    const edge=mouth+9.34-(5.31+3.64*h.whiskerStyle)*u*u+.49*sin(u*6.1+side)
    return {x,y:edge+.67*sin(PI*u),r:(1.24+2.51*hump(u)**.61)}
  }
  if(full){
    grid(f,17,4,M.skin,base,(u,v)=>{
      const {x,y,r}=contour(u)
      const density=hump(v)**.81*hump(u)**.21
      return h.patch(x*side,y+r*(v*2-1),.17+.47*density,1-.169*density,base,.648*density)
    },false,front)
  }
  const n=full?119:46
  for(let i=0;i<n;i++){
    const u=(i+random())/n
    const {x,y,r}=contour(u)
    const root=y+random(.14,1.22)*r
    const dy=full?random(.91,1.79)*r:random(.63,1.42)
    const dx=(full?1.86:.72)*random(-.17,1.61)
    const size=random(.000069,full?.000173:.00011)
    const light=random()<.157*mature+.423*silver
    const path=[]
    for(let j=0;j<=2;j++){
      const t=j*.5
      const q=h.point(side*(x+dx*t),root-dy*t,.81+.64*t+.53*sin(t*PI))
      path.push([q[0],q[1],q[2],size*(1-.73*t),.95])
    }
    filament(f,path,front,M.hair,tint(light?0xb0a394:base,random(.743,1.4)))
  }
  const chin=full?111:49
  for(let i=0;i<chin;i++){
    const x=side*random(.24,24.8)
    const y=max(-98*h.height,mouth-random(13.79,34.6))
    const len=random(.41,full?2.49+2.94*silver:1.27)
    const start=h.point(x,y,.48),end=h.point(x+random(-.74,.73),y-len,1.211+.36*len)
    const light=random()<mature*.231+.374*silver
    filament(f,[[...start.slice(0,3),.000087,.91],[...end.slice(0,3),.000031,.91]],
      front,M.hair,tint(light?0xaea590:base,random(1.03,1.56)))
  }
}

function marks(f,p,h){
  const random=rng(1173937*h.variant+721)
  const count=random()<.37?1+(random()<.24):0
  for(let i=0;i<count;i++){
    const side=random()<.5?-1:1
    const cx=side*random(22,51)
    const cy=random(-50,-19)
    const radius=random(.46,1.39)
    const c=colorMix(p.skin,0x503224,random(.57,.83))
    grid(f,8,3,M.skin,c,(u,v)=>{
      const x=cx+radius*cos(u*TAU)*v
      const y=cy+radius*sin(u*TAU)*v*.85
      return h.patch(x,y,.13+.16*(1-v*v),.84+.16*v,c,1-smooth(.49,1,v))
    })
  }
}

function buildFace(f,p,lod){
  const h=anatomy(p)
  skullSurface(f,p,lod,h)
  if(lod===0){
    marks(f,p,h)
    folds(f,h)
  }
  if(lod<=2){
    for(const side of [-1,1]){
      if(lod===0&&!h.feminine&&(h.whiskers>.648||h.age>.473&&h.whiskerStyle>.902))facialHair(f,p,h,side)
      if(lod<=1)ear(f,p,lod,h,side)
      eyeSurface(f,p,lod,h,side)
      brows(f,p,lod,h,side)
      if(lod<=1)nose(f,p,lod,h,side)
      if(p.glasses&&lod<=1)glasses(f,p,h,side,lod)
    }
    lips(f,p,lod,h)
    if(lod===1)blinkLayer(f,p,0,1)
  }
  return h
}
export { anatomy, buildFace, blinkLayer }
