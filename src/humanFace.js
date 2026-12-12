import { facialTraits } from './portraitTraits.js'
import { abs, clamp, cos, exp, floor, max, min, mix, rng, sin, smooth, sqrt, TAU, PI, tint, unit, M } from './math.js'
import { grid, filament, colorMix, rgb } from './humanMesh.js'

// Eye line is zero. All construction measurements are in millimetres.
// The cross sections run from the underside of the chin to the vertex.
// [height, centre, half breadth, half depth, local occlusion]
const skull=[
  [-109,55,.5,.5,.45],[-107,51,15,21,.53],[-104,43,24,34,.7],
  [-99,34,33,46,.8],[-93,22,41,60,.91],[-86,14,47,69,.97],
  [-78,6,53.5,75,.96],[-71,2,57,79,.95],[-64,-1,60,84,.99],
  [-56,-2,63,86,1],[-46,-2,66,86,.99],[-36,-3,69.5,87,1],
  [-24,-4,72.4,88,1],[-13,-4.5,73.5,88,.99],[0,-5,73.6,87,1],
  [14,-5,74.8,89.5,1],[26,-5,76,91,1],[45,-6,75,90,.99],
  [63,-8,72,88,.99],[78,-10,67,83,.98],[90,-11,58,74,.95],
  [101,-12,43,57,.92],[108,-13,26,35,.88],[111,-13,.6,.6,.84]
]
const bridge=[
  [-49,0],[-44,1.38],[-42,2.04],[-40.8,4.16],[-39.4,7.67],
  [-38,11.08],[-36.8,14.87],[-35,18.27],[-32,20.86],[-29,21.06],
  [-24,19.21],[-17,15.3],[-9,11.2],[-2,8.03],[5,5.6],[13,3.4],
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
    asymmetry,foldDepth,follicle,faceV}=traits
  const r0=skin>>16,g0=(skin>>8)&255,b0=skin&255
  function sectionMM(y){
    const t=y<0?y/height:y
    const vertical=smooth(-96,-13,t)
    const muscle=gonion*g(t+77,0,13.73,1)+cheekWidth*g(t+24,0,17.46,1)
      +temporal*g(t-29,0,22.51,1)+jawFat*2.74*g(t+57,0,17.36,1)
    const w=cubic(skull,t,2)*wide*mix(jaw,1,vertical)*(1+chinWidth*smooth(-74,-104,t))
      +muscle*smooth(-108,-91,t)
    const center=cubic(skull,t,1)+chinDepth*g(t+90,0,18,1)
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
    const innerOrbit=g(dx+12,orbitY,6.88,10.12)
    const browRidge=g(dx+2,y-brow*.9-.72*side,22.1,7.69)
    const browOuter=g(dx-14,y-brow,13.9,8.26)
    const glabella=g(d,y-14,10.3,14.1)
    const zygoma=g(dx-10,y+23-cheekHeight+1.36*side,23.8,17.6)
    const cheek=g(dx+1.6,y+32-cheekHeight,19.57,18.37)
    const hollow=g(dx-17,y+52+side*.85,15.5,20.7)
    const temple=g(dx-36,y-5,11.9,23.4)
    const bag=g(dx+.9,orbitY+8.74-.017*dx*dx,14.21,4.43)
    const bagShadow=g(dx+2.8,orbitY+14.38-.014*dx*dx,15.83,2.89)
    const tear=g(dx+9,orbitY+9.51+.57*(dx+9),7.93,2.81)

    const ny=y/noseHeight,nx=abs(x-skew*g(0,ny+33,1,17))/nose
    const alar=g(nx-13.39,ny+33.34-.24*(nx-13.39),5.86+.52*flare,6.93+.64*flare)
    const crease=g(nx-18.84+.082*(ny+33)**2,ny+33.4,1.84,6.78)
    const nostril=g(nx-9.08,ny+37.68+.36*tipDrop-.226*(nx-9.08),4.92,2.23*nostrilHeight)
    const tip=g(nx-2.92,ny+31.36+tipDrop,6.79+tipShape,6.21+.61*tipShape)
    const cusp=g(nx,ny+30.19,13.2,7.45)
    const nasalRoot=g(nx-6.6,ny+9.1,6.21,19.1)
    const width=8.42+rootWidth*(1-cusp)+(2.66+2.01*tipShape)*cusp+1.57*glabella
    const ridge=ridgeHeight*projection*exp(-nx*nx/(width*width))
    const septum=g(nx,ny+39.25+.57*tipDrop,3.17,3.8)
    const sill=g(nx-10,ny+39.93+.37*tipDrop-.15*(nx-10),5.96,2.67)
    const lateral=g(nx-12.8,ny+11.53,4.91,12.48)

    const foldX=18.76*nose-(ny+36)*(.389+.043*jawFat)-.00421*(ny+36)**2+.63*side
    const fold=g(d-foldX,ny+48,2.68+.51*foldDepth,13.8+1.54*jawFat)
    const foldOuter=g(d-foldX-4.9,ny+46,8.93,15.2)
    const muzzle=g(d,y-mouth,32.3,15.6)
    const upperLip=g(d,y-mouth-4.18*lipHeight*upperVolume,lipWidth*.79,4.81)
    const lowerLip=g(d,y-mouth+3.57*lipHeight,lipWidth*.67,4.04)
    const philtrum=g(d,y-mouth-11,2.61,6.03)
    const tubercle=g(d-3.68+.092*(y-mouth-11),y-mouth-10,2.49,6.18)
    const lipDip=g(d,y-mouth+11.7,16.39,3.61)
    const corner=g(d-lipWidth,y-mouth+.36-smile,4.47,3.92)
    const chin=g(d,y+89.6*height,19.7,11.61)
    const jowl=g(dx-10,y+65,17.21,16.7)
    const downturn=g(d-lipWidth+.27*(y-mouth),y-mouth+7.3,3.74,9.03)
    const glabellar=g(d-6-.2*(y-16),y-16,2.53,8.61)
    const crow=g(dx-18,orbitY+3.71+.43*(dx-18),8.1,1.84)
    const eyeTurn=g(dx-14,orbitY+1.98+.412*(dx-14),7.41,2.19)
    const furrow=g(dx-13,orbitY+6.72+.707*(dx-13),6.83,2.1)
    const mobile=g(dx-6,y+56.1+.32*(dx-6),9.21,12.3)
    const bulge=(4.72*cheekSize*zygoma+(1.59+2.39*mass)*cheek
      -(.42+3.49*lean)*hollow-(1.35+1.71*lean)*temple
      -6.13*socket-1.13*innerOrbit+((feminine?2.27:3.93)+browDepth)*browRidge
      +1.46*browOuter+1.09*glabella+(.821+2.74*mature)*bag
      -(.281+.911*mature)*bagShadow-(.281+.84*mature)*tear
      +ridge+(10.82+2.11*flare)*alar+(1.59+1.49*tipShape)*tip+1.69*nasalRoot-2.43*nostril-1.39*lateral
      +2.61*septum+1.55*sill-1.68*crease
      -(1.06+2.21*mature+foldDepth)*fold+(1.68+3.84*mature)*foldOuter
      +4.23*muzzle+2.69*upperLip+2.53*lowerLip-.81*philtrum+.86*tubercle
      -1.39*lipDip-1.66*corner
      +1.63*chin+(1.34+3.16*jawFat)*mature*jowl-1.34*mature*downturn
      +mature*(-1.13*glabellar-1.36*crow-1.89*mobile+.976*eyeTurn-.93*furrow))
    const depth=z+radius*k**mix(plane,.725,smooth(0,34,y))+bulge*k
    if(!pigment)return depth

    // Scattered warm and cool regions under the skin follow fat pads and
    // the vascular areas around the alae, cheek bones and eye sockets.
    const moustache=g(d,y-mouth-9.97,18.86,6.74)
    const jawHair=smooth(-52,-89,y)*(.73+.21*abs(sin(x*.32)))
    const beard=follicle*(.15*moustache+.157*jawHair)*(traits.whiskers>.72?1.54:1)
    const weathered=.52*mature+.48*variant
    const cheeks=zygoma*.775+alar*.69+cusp*.55+bag*.39+.19*jawFat*jowl
    const bronze=.035*weathered*(temple+smooth(12,34,y))
    const rough=.0071*sin(x*8.6+y*9.2)*cos(y*3.9-x*12.7)
      +.012*sin(.18*x+.21*y)*sin(.29*x-.19*y+variant*31)
    const r=r0*(1+.076*cheeks-.058*socket-.023*bagShadow-beard-bronze+rough)
    const gr=g0*(1-.034*cheeks-.124*socket-.063*bagShadow-.74*beard-.72*bronze+rough)
    const b=b0*(1-.029*cheeks-.09*socket-.015*bagShadow-.28*beard-.5*bronze+rough)
    const shade=base*(1-.234*socket-.072*innerOrbit-(.081+.084*mature)*bagShadow-.096*tear
      -.062*temple-.066*hollow-.237*g(nx,ny+39.48,16,4.81)
      -.294*nostril-.271*crease-.144*lateral-.157*lipDip-.281*corner-.143*mature*downturn-.092*mature*glabellar-.165*mature*crow-.163*mature*furrow
      -(.072+.223*mature)*fold-.073*philtrum-.061*jawHair)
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
  const rows=planes[lod].map(y=>h.sectionMM(y<0?y*h.height:y)),slices=[84,32,16,10][lod]
  grid(f,slices,rows.length-1,M.skin,p.skin,(u,v,i,j)=>{
    const a=TAU*u-.5*PI,t=a+[.61,.4,.186,.077][lod]*cos(a)
    const row=rows[j],x=row[2]*cos(t),y=row[0]
    const [z,shade,c]=h.tissue(x,row,sin(t),true)
    const side=x<0?-1:1
    const uv=.5+x*.005+side*.48*max(0,-sin(t))
    return [metric(x),metric(y),metric(z),shade,c,null,uv,h.faceV+y*.004]
  },true)
}

// A common corneal surface for the visible globe and both moving lids.
// The medial and lateral canthi stay fixed during a blink.
function orbital(h,side){
  const {eye,halfEye,tilt,variant,lid,canthus,hood}=h
  const centre=side*eye+.31
  const irisX=centre-.246*side+2.12*sin(variant*11)
  const irisY=-.87+.903*cos(variant*14)
  const opening=lid*(1+.038*side*sin(28*variant))
  function at(u){
    const a=2*u-1,x=centre+side*a*halfEye
    const line=-.49+tilt*a-.31*a*a+side*.47*cos(12.1*variant)
    const k=max(0,1-a*a)**(.792+.137*canthus)
    const medial=hood*(1-smooth(.18,.81,u))
    const fold=medial*g(u-.167,0,.206,1)
    const top=line+opening*k*(4.33-(.726+.623*canthus)*a-.17*a*a-.369*hood-.63*medial)
      -(1.45+.71*canthus)*g(u-.076,0,.14,1)*k-.472*fold*k
    const bottom=line-opening*k*(2.97+(.929-.314*canthus)*a+.191*a*a)-.553*k*(1-u)+.435*h.mature*k*k
    const close=line-1.27*k-.44*k*a
    const radial=1-a*a
    function dome(y){
      const dy=y-line,dx=x-irisX
      return max(0,radial*(4.42-.078*dy*dy))+.39*g(dx,y-irisY,6.24,5.6)
    }
    return {x,line,k,top,bottom,close,dome}
  }
  return {at,irisX,irisY}
}
function eyeSurface(f,p,lod,h,side){
  const {at,irisX,irisY}=orbital(h,side)
  const w=[26,12,8][lod],j=[9,5,3][lod]
  const radius=5.84-.207*h.mature
  const sclera=colorMix(0xcfc4b9,0xad9a87,.727*h.mature)
  grid(f,w,j,M.plain,sclera,(u,v)=>{
    const {x,line,k,top,bottom,dome}=at(u)
    const y=mix(bottom,top,v)
    const dx=x-irisX,dy=y-irisY
    // Keep the white continuous beneath the iris. Its small saccades
    // are evaluated at draw time in the same corneal coordinate system.
    const color=colorMix(0x995143,sclera,smooth(.03,.58,k)*(.95+.05*k))
    const normal=unit([.074*dx+.093*side,.081*(y-line),1])
    const shade=(.469+.429*hump(v)**.61)*(.522+.478*k)*(1-.413*v**2)
    const q=h.point(x,y,.21+dome(y),shade,color,normal)
    // Eye-specific UVs store the offset from the pupil in iris radii.
    q[6]=-64+dx/radius
    q[7]=dy/radius+8*(1+floor(h.variant*32))
    return q
  },false,front)
  if(lod===0){
    // The small pink lacrimal caruncle at the inner canthus.
    grid(f,5,3,M.skin,0x95594d,(u,v)=>{
      const q=at(.138*u)
      const y=mix(q.bottom,q.top,(.11+.757*(1-u))*v)
      return h.point(q.x,y,q.dome(y)+.41+.23*hump(u)*hump(v),.69,0x995c50,front)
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
        return {...q,y:mix(open,q.close,closed)}
      }
      grid(f,n,lod===0?9:4,M.skin,p.skin,(u,v)=>{
        const q=edge(u)
        const extent=upper?7.73+h.creaseHeight+1.82*h.mature:6.41
        const end=(upper?q.top:q.bottom)+sign*extent*(.53+.47*q.k)
        const y=mix(q.y,end,v)
        const k=smooth(.015,.643,q.k)
        // Some folds run across the full eyelid, others emerge only
        // near the outer canthus. The outer edge droops with age.
        const lateral=smooth(.071,.868,u)
        const hood=smooth(.21,.808,h.hood)
        const visible=mix(1,.124+.626*lateral,hood)
        const arc=.369+.063*sin(3.12*u)-.164*hood*(1-lateral)-.061*h.mature*lateral
        const crease=g(v-(upper?arc:.47+.067*lateral),0,upper?.086:.156,1)
        const roll=g(v-(upper?arc+.198:.236),0,upper?.235:.213,1)
        const margin=q.dome(q.y)+(upper?1.087:.792)
        const relief=upper?(.263+.679*h.hood)*roll-.297*visible*crease:.349*roll-.197*crease
        // The two speed curves meet at the same margin. Keep the inner
        // surface outside the cornea through the entire blink, including
        // the thin triangular areas next to the tear ducts.
        const outside=sign*(y-(upper?q.top:q.bottom))
        const shell=(q.dome(y)+.83+.51*closed)*smooth(2.31,.48,outside)
        const extra=max(shell,k*(margin*(1-smooth(.04,.986,v)**.849)+relief))-.071*v
        const shade=1+k*(upper?.043-.262*visible*crease+.037*roll:.044+.064*roll-.073*crease)*(1-v)
        const tone=upper?0x9b5e4d:0xaf7063
        return h.patch(q.x,y,extra,shade,tone,(upper?.27:.175)*(1-v)*k)
      },false,front)
      const lash=upper?colorMix(p.hair,0x291a16,.73):colorMix(p.skin,0x934d41,.516)
      grid(f,n,lod===0?2:1,M.plain,lash,(u,v)=>{
        const q=edge(u)
        const y=q.y+sign*(v-.21)*(upper?1.087:.614)*q.k
        const thick=(upper?1.42:1.15)*smooth(0,.33,q.k)
        const col=colorMix(lash,p.skin,.63*v**2+.49*(1-q.k))
        return h.point(q.x,y,q.dome(y)+thick+.17,.76+.14*q.k,col,front)
      })
      if(lod===0&&!upper){
        // The wet lower rim follows the blink and recedes towards either
        // corner. Use a varying width so it reads as moisture, not a line.
        const pink=colorMix(p.skin,0xe1af95,.447)
        grid(f,n,1,M.plain,pink,(u,v)=>{
          const q=edge(.134+.803*u)
          const y=q.y+(.147+v*.313)*q.k
          const gleam=hump(u)*(.81+.19*cos(u*22))
          return h.point(q.x,y,q.dome(y)+1.37,.611+.296*gleam,pink,front)
        })
      }
      if(lod===0&&upper){
        const random=rng(side*941+h.variant*17831)
        for(let i=0;i<24;i++){
          const u=.167+.812*(i+random())/24
          const q=edge(u),y=q.y
          const x=q.x,z=.001*(h.depth(x,y)+q.dome(y)+1.56)
          const rise=(p.feminine?1.38:.86)*q.k*random(.41,1.21)
          const reach=random(.28,1.87)*side
          const thickness=random(.000047,.000098)
          filament(f,[
            [x*.001,y*.001,z,thickness,.72],
            [(x+.47*reach)*.001,(y-.05)*.001,z+.00097,thickness*.83,.84],
            [(x+reach)*.001,(y+rise)*.001,z+.00171,.000019,.87]
          ],front,M.hair,lash)
        }
      }
    }
  }
}
function brows(f,p,lod,h,side){
  const {hair,feminine}=p
  const width=(feminine?4.93:6.14)*h.browWidth*(1-.094*h.mature)
  const root=colorMix(hair,0x523827,.55)
  function shape(t){
    const x=side*(h.eye-17.87+42.33*t)
    const y=h.brow-2.89+sin(t*.89*PI)*h.arch-3.82*t**4+h.browSlant*(2*t-1)
      +side*(.64*cos(h.variant*21)+.27*t)-.59*h.mature*t
    const r=(.31+.98*hump(t)**.58)*(.75-.437*t)*width
    return {x,y,r}
  }
  grid(f,lod===0?18:8,lod===0?5:2,M.skin,root,(u,v)=>{
    const {x,y,r}=shape(u),d=2*v-1
    const broken=.913+.104*cos(11.21*u+43*h.variant)+.063*sin(u*39.71)
    const density=(.875-.145*h.mature)*(1-abs(d)**1.67)*hump(u)**.24*broken
    return h.patch(x,y+d*r,.281+.29*(1-d*d),1-.163*density,root,density)
  },false,front)
  if(lod>0)return
  const r=rng(923391*side+h.variant*214871)
  for(let i=0;i<72;i++){
    const t=(i+r(.03,.97))/72
    const {x,y,r:w}=shape(t),base=y+r(-1.01,.65)*w
    const length=r(1.8,4.7),dy=(1.27-2.37*t)*w+r(-.81,.37)
    const curve=[],width=r(.000066,.000137)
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
  const t=h.variant,metal=p.age>.66
  const material=metal?0x705c45:0x302d2a
  const x0=h.eye+.53,rx=22.6+3.13*t,ry=13.37+4.3*sin(7*t)**2
  const n=lod===0?28:12
  const wire=metal?.00087:.00154
  const drop=metal?-3.61:-1.36
  function curve(u){
    const a=TAU*u,x=x0+rx*Math.sign(cos(a))*abs(cos(a))**(metal?.81:.684)
    const y=drop+ry*Math.sign(sin(a))*abs(sin(a))**(metal?.89:.77)+.019*(x-x0)
    return [.001*x*side,.001*y,.001*(100.87-x*.112+.099*y)]
  }
  for(let i=0;i<n;i++){
    const edge=sin(TAU*(i+.5)/n)
    const color=tint(material,1+.213*edge+.079*sin(7.71*i))
    f.bar(curve(i/n),curve((i+1)/n),wire,M.plain,color,lod===0?5:3)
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
  const base=colorMix(skin,feminine?0xb75255:0x9a4f42,(feminine?.636:.527)-.07*mature)
  const upper=tint(base,.935),lower=tint(base,1.16)
  const line=colorMix(base,0x32140f,.661)
  const n=[32,14,8][lod]
  function shape(u){
    const a=2*u-1,x=a*lipWidth,d=abs(a)
    const k=max(0,1-a*a)**.781
    const y=mouth+.52*bow*g(d-.39,0,.263,1)-.49*bow*g(d,0,.149,1)
      +smile*d**2.31+1.47*a*sin(variant*17)-.11*a+.379*sin(a*4.62+variant*31)
    const gap=parted*k*k*.819
    const top=y+gap*.31+lipHeight*upperVolume*k*(4.36+1.12*bow*g(d-.284,0,.224,1)-1.93*d)
    const bottom=y-gap*.69-lipHeight*k*(6.46+.66*g(d,0,.43,1)-.57*d)
    return {x,y,k,top,bottom,a,gap}
  }
  const height=lod===0?7:lod===1?3:1
  for(const sign of [-1,1]){
    const up=sign===1
    grid(f,n,height,M.skin,base,(u,v)=>{
      const {x,y,k,top,bottom,a,gap}=shape(u)
      const b=mix(y+gap*(up?.31:-.69),up?top:bottom,v)
      const roll=up?.35+.31*g(a,0,.29,1):.89+.32*g(abs(a)-.269,0,.28,1)
      const d=(.54+roll*hump(v)**.97)*(1-v**2)*k
      const edge=1-smooth(.38,1,v)
      const fold=1-(up?.231:.227)*(1-smooth(0,.41,v))-(up?.114:0)*hump(v)
      const ridge=.21*sin(34*a-v*.83)*hump(v)*k
      const tone=tint(up?upper:lower,1+.069*ridge)
      const q=h.patch(x,b,.09+d+.19*ridge,fold,tone,edge*(.63+.37*k))
      q[6]+=up?4:2
      return q
    },false,front)
  }
  grid(f,n,lod===0?2:1,M.plain,line,(u,v)=>{
    const {x,y,k,gap}=shape(u)
    const pigment=colorMix(tint(line,1-.17*gap),base,(1-k)*.09+.18*abs(2*v-1))
    return h.point(x,y+(.5-v)*(.438+.598*k)+(.31-v)*gap,.23+.94*k,.78+.15*k,pigment,front)
  })
}
function nose(f,p,lod,h,side){
  // The rim runs around a recessed aperture on the underside of each ala.
  // Raise the margin above the underlying mesh only at the outer sill.
  const shade=colorMix(p.skin,0x382019,.91)
  grid(f,lod===0?14:5,lod===0?5:2,M.plain,shade,(u,v)=>{
    const a=2*u-1,t=hump(u)**.612
    const nx=9.02+a*(4.38+.48*h.flare)
    const ny=-37.72-.36*h.tipDrop+(.96+.34*h.flare)*a+t*h.nostrilHeight*mix(-1.64,1.96-.31*a,v)
    const x=h.skew+side*nx*h.nose,y=ny*h.noseHeight
    const fovea=t*hump(v)**.61
    const color=colorMix(shade,tint(p.skin,.77),.55*(1-fovea))
    return h.point(x,y,.39+.59*fovea,.76-.29*fovea,color,front)
  })
}
// The pinna is a folded shell. The upper rim sweeps back, the lobule hangs
// forward and the concha sits behind the small projecting tragus.
const helix=[
  [11,0],[10,5],[9,10],[8,17],[6,23],[2,27],[-4,29],[-10,28],
  [-16,24],[-19,17],[-19.5,9],[-18,1],[-15,-7],[-11,-15],[-8,-23],
  [-4,-30],[1,-33],[6,-32],[9,-29],[10,-25],[10,-20],[9,-16],[8,-12],[11,-6]
]
function ear(f,p,lod,h,side){
  const {earScale:scale,earOut,earLobe}=h
  const cheek=71.4*h.wide
  const earColor=colorMix(p.skin,0xb95540,.196)
  const rows=lod===0?[.018,.136,.252,.361,.456,.537,.614,.688,.758,.823,.895,.962,1,1.01,.93,.68,.33]
    :[.02,.33,.584,.707,.89,1,.94,.35]
  function shape(u,r,back){
    const v=u*helix.length,i=floor(v)
    const a=helix[i%helix.length],b=helix[(i+1)%helix.length]
    const y0=mix(a[1],b[1],v-i)*r
    const lobeWeight=smooth(-15,-33,y0)
    const z=mix(a[0],b[0],v-i)*r*(1+.086*earOut)+earLobe*lobeWeight*2.43
    const y=y0-earLobe*lobeWeight*2.91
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
    const relief=4.76*rim+3.94*fold+3.13*fork+3.53*root+5.51*tragus+3.32*antitragus
      +4.37*lobe-2.45*concha-1.39*channel-2.3*notch
    const outer=8.26-z*(.451+earOut*.191)+y*.162+relief-1.78*smooth(.91,1,r)+earLobe*lobeWeight*1.31
    const lateral=cheek+scale*(outer-back*(7.2+4.21*(1-r)))
    const shade=.84+.127*rim+.12*fold+.092*fork+.13*tragus-.239*concha-.236*channel
      -.14*notch+.129*lobe-.13*back
    return [side*lateral*.001,(-11.31+scale*y)*.001,(-3.77+scale*z)*.001,shade]
  }
  grid(f,lod===0?28:12,rows.length-1,M.skin,earColor,(u,v,i,j)=>{
    const r=rows[j]
    const back=smooth(rows.length-5,rows.length-2,j)
    return [...shape(u,r,back),colorMix(earColor,p.skin,.56*r)]
  },true)
  if(lod===0&&p.feminine&&p.style===5){
    const stud=shape(.661,.827,0)
    f.bar(stud,[stud[0]+side*.0038,stud[1],stud[2]],.0026,M.plain,0xd6bf89,7,.0021,true)
  }
}
// Follicles follow the philtrum and the curve beneath the chin. Keep a
// few coarse silver whiskers among the finer, darker stubble.
function facialHair(f,p,h,side){
  const {mouth,lipWidth,whiskers,mature,variant}=h
  const random=rng(449813*variant+2759*side)
  const full=whiskers>.909
  const base=colorMix(colorMix(0x433027,p.hair,.24+.51*mature),p.skin,.197)
  const width=lipWidth*.966
  function contour(u){
    const x=.61+(width-.61)*u
    const edge=mouth+9.03-5.31*u*u+.37*sin(u*6.1+side)
    return {x,y:edge+.67*sin(PI*u),r:(1.03+2.01*hump(u)**.52)}
  }
  if(full){
    grid(f,17,4,M.skin,base,(u,v)=>{
      const {x,y,r}=contour(u)
      const density=hump(v)**.83*hump(u)**.19
      return h.patch(x*side,y+r*(v*2-1),.23+.47*density,1-.161*density,base,.564*density)
    },false,front)
  }
  const n=full?93:47
  for(let i=0;i<n;i++){
    const u=(i+random())/n
    const {x,y,r}=contour(u)
    const root=y+random(.14,1.22)*r
    const dy=full?random(.78,1.62)*r:random(.63,1.42)
    const dx=(full?1.31:.72)*random(-.17,1.61)
    const size=random(.000062,.000129)
    const light=random()<mature*mature*.34
    const path=[]
    for(let j=0;j<=2;j++){
      const t=j*.5
      const q=h.point(side*(x+dx*t),root-dy*t,.81+.64*t+.53*sin(t*PI))
      path.push([q[0],q[1],q[2],size*(1-.73*t),.95])
    }
    filament(f,path,front,M.hair,tint(light?0x988a77:base,random(.743,1.4)))
  }
  const chin=full?75:36
  for(let i=0;i<chin;i++){
    const x=side*random(.24,24.8)
    const y=mouth-random(14.46,31.6)
    const len=random(.41,full?2.03:1.27)
    const start=h.point(x,y,.48),end=h.point(x+random(-.74,.73),y-len,1.061)
    const light=random()<mature*.231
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
  if(lod===0)marks(f,p,h)
  if(lod<=2){
    for(const side of [-1,1]){
      if(lod===0&&h.whiskers>.72)facialHair(f,p,h,side)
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
