import { ear } from './portraitEar.js'
import { whiskers } from './portraitWhiskers.js'
import { lipLine, mouthSurface, opening } from './portraitMouth.js'
import { alarFrame, nostrils } from './portraitNose.js'
import { brows } from './portraitBrows.js'
import { eyeSurface, makeLids } from './portraitEyes.js'
import { facialTraits } from './portraitTraits.js'
import { hairPlan } from './portraitLocks.js'
import { folds } from './portraitFolds.js'
import { abs, clamp, cos, exp, floor, max, min, mix, rng, sin, smooth, sqrt, TAU, PI, tint, unit, M } from './math.js'
import { grid, colorMix, rgb } from './humanMesh.js'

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
  [-49,0],[-45,.69],[-43,1.48],[-41.6,3.14],[-40.1,5.19],[-38.6,8.73],
  [-37.2,12.42],[-35.5,15.44],[-33.1,17.11],[-30.2,17.29],[-27,16.08],
  [-23,13.72],[-17,10.21],[-9,6.76],[-2,4.31],[5,2.97],[13,3.17],
  [22,1.14],[34,0]
]
const planes=[
  [-109,-107,-104,-101,-97,-93,-88,-83,-79,-76,-73,-71,-69,-67,-65,
    -63,-61,-59,-57,-55,-53,-51,-49,-47,-45,-43,-41.8,-40.7,-39.8,-39,-38.2,-37.4,
    -36.6,-35.8,-35,-34.2,-33.2,-32.1,-31,-30,-28,-26,-24,-22,-20,-18,-16,-14,-12,
    -10,-8,-6,-4,-2,0,2,4,6,8,10,12,14,16,19,22,26,30,35,41,49,53.5,58,62.5,67,76,
    84,91,97,102,106,109,111],
  [-109,-105,-98,-90,-80,-73,-67,-63,-59,-55,-49,-44,-40,-38,-35,-32,-29,-25,-18,-13,
    -8,-4,0,4,8,13,19,26,37,48,63,78,90,101,108,111],
  [-109,-99,-87,-74,-64,-57,-45,-38,-31,-19,-10,0,8,16,28,48,70,89,105,111],
  [-109,-96,-81,-66,-60,-48,-36,-26,-12,0,13,24,51,79,99,111]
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

function anatomy(p){
  const traits=facialTraits(p)
  const {feminine,variant,skin,mature,lean,mass,height,wide,jaw,chinDepth,chinWidth,
    gonion,temporal,cheekWidth,cheekSize,cheekHeight,jawFat,plane,
    nose,noseHeight,projection,skew,tipShape,tipDrop,rootWidth,nostrilHeight,flare,
    mouth,lipWidth,lipHeight,upperVolume,smile,eye,halfEye,tilt,brow,browDepth,
    asymmetry,foldDepth,follicle,faceV,jawAngle,jawLevel,chinCleft,pad,hollow:sunken,
    browBone,vault,drift,bridgeShape,roots,baseTilt,lipVolume,pout,orbDepth,eyeBag,
    tone,flush,cartilage,aperture,expression,chinPad,cheekFall,pull,knit,restGap,smirk,tired}=traits
  const r0=skin>>16,g0=(skin>>8)&255,b0=skin&255
  const ala=[alarFrame(traits,-1),alarFrame(traits,1)]
  function sectionMM(y){
    const t=y<0?y/height:y
    const vertical=smooth(-89,-21,t)
    const ramus=g(t+67.96-jawLevel,0,25.1-5.1*jawAngle,1)
    const muscle=(gonion+1.71*jawAngle)*ramus+cheekWidth*g(t+22,0,17.71,1)
      +temporal*g(t-29,0,22.51,1)+jawFat*3.49*g(t+64,0,23.49,1)
      -1.23*sunken*g(t+46,0,17.3,1)+.98*mass*g(t+72,0,18.9,1)
    const limit=smooth(1.032,1.155,jaw+.017*gonion)
    const w=cubic(skull,t,2)*wide*mix(jaw-.043*limit,1,vertical)*(1+chinWidth*smooth(-74,-104,t))
      +muscle*smooth(-108,-91,t)-2.79*limit*ramus
    const center=cubic(skull,t,1)+chinDepth*g(t+90,0,17.71,1)+vault*g(t-52,0,29.13,1)
      -.86*mature*g(t+63,0,15,1)-1.079*restGap*g(t+83,0,21.61,1)
    const radius=cubic(skull,t,3)
    return [y,center,w,radius,cubic(skull,t,4),cubic(bridge,y/noseHeight+tipDrop*g(y+35,0,13,1),1)]
  }
  function tissue(x,row,k,pigment){
    const [y,z,,radius,base,ridgeHeight]=row
    if(k<=0)return pigment?[z+k*radius,base*.83,tint(skin,.95)]:z+k*radius
    // A smooth sign keeps each left/right asymmetry from stepping the
    // surface where it crosses the midline of the brow, lips and chin.
    const d=abs(x),side=x>0?1:-1,sx=x/sqrt(x*x+30)
    const dx=d-eye-sx*.36
    const orbitY=y-asymmetry*sx-tilt*dx/halfEye
    const socket=g(dx,orbitY,19.3,12.47)
    const upperPad=g(dx-2,orbitY-8.43+.006*dx*dx,16.3,5.427)
    const orbitPlane=.309*dx*g(dx,orbitY,22.1,11.2)
    const innerOrbit=g(dx+12,orbitY,6.88,10.12)
    const browRidge=g(dx+2,y-brow*.9-.72*sx,22.1,7.69)
    const browOuter=g(dx-14,y-brow,13.9,8.26)
    const glabella=g(d,y-14,10.3,14.1)
    const zygoma=g(dx-12.73,y+18.71-cheekHeight*.34+1.33*sx,17.4,12.6)
    const arch=g(dx-29.3,y+18.62-.34*dx,11.3,11.7)
    const parotid=g(dx-22.6,y+58.93-.46*dx,12.6,18.93)
    const masseter=g(dx-27.6,y+68.92-jawLevel,9.317,16.19)
    const cheek=g(dx+.6,y+31.69-cheekHeight-3.43*pull+.29*smirk*sx,19.37,17.9)
    const hollow=g(dx-16.6,y+49.3+sx*1.62+.326*(dx-17)-2.68*pull,14.6,16.3)
    const temple=g(dx-36,y-5,11.9,23.4)
    const bag=g(dx+.9,orbitY+9.41-.013*dx*dx+1.37*tired,14.09,4.12+eyeBag)
    const bagShadow=g(dx+2.8,orbitY+13.74+2.31*eyeBag+1.22*tired-.017*dx*dx,15.83,3.62)
    const tear=g(dx+9,orbitY+9.51+.57*(dx+9),7.93,2.81)
    // The brow ridge hides the lid sulcus from the sky overhead.
    const underBrow=g(dx-2.5,orbitY-6.2+.005*dx*dx,15.8,3.3)

    const ny=y/noseHeight,nx=abs(x-skew*g(0,ny+33,1,17))/nose
    const {wing,sill:floorOfNose,arc,center:apertureX,width:apertureWidth}=ala[side>0?1:0]
    const u=(nx-apertureX)/apertureWidth
    const v=(ny-floorOfNose(u))/max(.47,arc(u))
    const nasalRim=exp(-((u*u+v*v-1.093)**2)/.383)
    const alar=g(nx-wing,ny+33.71-.24*(nx-wing)+.61*baseTilt,4.75+.62*flare,6.28+.33*flare)
    const crease=g(nx-wing-5.05+.052*(ny+33.9)**2,ny+34.3,1.4,5.6)
    // The alar-facial groove ends in a small, deep pocket where the ala
    // meets the lip, usually the darkest point of the face in shade.
    const alarBase=g(nx-wing-3.2,ny+38.4-.2*baseTilt,2.3,1.9)
    const groove=g(nx-10.03+.266*(ny+30),ny+28.9,2.08,5.62)
    const sulcus=g(nx-13.4,ny+39.44+.196*(nx-13.4),4.47,1.35)
    const nostril=exp(-(u*u+v*v)*1.29)
    // Two domes of the alar cartilages make the tip, with a slight break
    // in the dorsum above them.
    const tip=g(nx-3.3,ny+32.41+tipDrop,4.75+.7*tipShape,4.8+.6*tipShape)
    const supratip=g(nx,ny+25.9+.8*tipDrop,5.4,2.5)
    const cusp=g(nx,ny+30.19,13.2,7.45)
    const nasalRoot=g(nx-6.6,ny+9.1,6.21,19.1)
    const width=8.83+rootWidth*(1-cusp)+(1.546+1.49*tipShape)*cusp+1.81*glabella
    // The bony and cartilaginous dorsum: a narrow crest between the dorsal
    // lines on a broader pyramid, higher in adults and in men.
    const bridgeAge=(.8+.2*smooth(.08,.36,traits.age))*(feminine?1:1.06)
    const ridge=(ridgeHeight*projection+1.78*bridgeShape*g(ny+18,0,8.31,1)
      +1.53*roots*g(ny-1,0,7.71,1))*bridgeAge*(.62*exp(-nx*nx/(width*width))+.38*exp(-nx*nx/(.42*width)**2))
    const septum=g(nx,ny+39.85+.51*tipDrop,3.23+.48*cartilage,4.36)
    const sill=g(nx-9.21,ny+40.45+.37*tipDrop-.19*(nx-10),4.94,2.43)
    const lateral=g(nx-12.8,ny+11.53,4.91,12.48)

    const cornerHeight=mouth+smile*.923-.411*tired+side*(.63*drift+smirk)+.904*pull
    const foldT=clamp((-35.3*noseHeight-y)/max(13,-34*noseHeight-cornerHeight))
    const foldX=mix((wing+5.71)*nose+skew*side,lipWidth+3.28+2.38*pull,foldT)
      +(1.41+foldDepth+.79*mature)*sin(foldT*PI)+.37*side
    // A smile deepens the fold and also widens it, which keeps the crease
    // smooth on the skull grid where it runs across the quad diagonals.
    const fold=g(d-foldX,y+.55*36*noseHeight-.45*cornerHeight,3.641+.44*foldDepth+1.3*pull,13.17+2.663*jawFat+1.86*pull)
    const foldOuter=g(d-foldX-6.08,y+.59*36*noseHeight-.41*cornerHeight,9.12,15.96)
    const localMouth=lipLine(traits,clamp(x/lipWidth,-1,1))
    const muzzle=g(d,y-localMouth,31.3,16.41)
    const upperLip=g(d,y-localMouth-4.3*lipHeight*upperVolume,lipWidth*.737,4.6)
    const lowerLip=g(d,y-localMouth+3.95*lipHeight,lipWidth*.698,4.3)
    // The lips roll in along the stomion and meet in a shallow groove
    // that continues a little way into each commissure.
    const stomion=g(d,y-localMouth,lipWidth*.97,1.6)
    const philtrum=g(d,y-mouth-11,2.613+.47*traits.philtrum,6.71)
    const tubercle=g(d-3.93+.184*(y-mouth-11),y-mouth-10.31,2.29,6.31)
    const lipDip=g(d,y-mouth+11.6,14.79,3.4)
    const corner=g(d-lipWidth,y-cornerHeight+.31,4.03,3.07)
    const dimple=g(d-lipWidth-3.77,y-cornerHeight-1.13-.51*side,2.81,4.92)
    const chin=g(d,y+89.6*height+2.36*chinPad,18.7+chinWidth*18,11.61)
    const cleft=g(x,y+91.2*height,2.7,3.7)
    const jowl=g(dx-10,y+68*height-2.53*cheekFall,16.3,15.7)
    // The lower border of the mandible, from the chin to the gonial angle:
    // a firm edge over which the skin turns under towards the throat.
    const border=(-104+24*smooth(4,50,d))*height
    const jawEdge=g(0,y-border-4.6,1,4.2)*smooth(9,22,d)*(1-smooth(44,60,d))
    const smilePad=g(d-lipWidth-6,y-cornerHeight-7.14,7.23,9.61)
    const depressor=g(d-24.1+.24*(y-mouth+15.61),y-mouth+17.1,5.31,8.69)
    const downturn=g(d-lipWidth+.29*(y-cornerHeight),y-cornerHeight+7.38,3.61,8.07)
    const glabellar=g(d-6-.2*(y-16),y-16,2.53,8.61)
    const crow=g(dx-18,orbitY+3.71+.43*(dx-18),8.1,1.84)
    const eyeTurn=g(dx-14,orbitY+1.98+.412*(dx-14),7.41,2.19)
    const furrow=g(dx-13,orbitY+6.72+.707*(dx-13),6.83,2.1)
    const mobile=g(dx-6,y+56.1+.32*(dx-6),9.21,12.3)
    const bulge=((4.6*cheekSize+.6+1.26*pull)*zygoma+(2.16+4.78*pad+1.27*pull)*cheek
      +(1.42+1.63*lean)*arch+1.16*mass*parotid+(2.9*jawAngle+.6)*masseter
      -max(0,.75+3.6*sunken+.9*mature+.8*lean-.9*jawFat)*hollow-max(0,1.25+2.31*lean+1.5*mature-.5*jawFat)*temple
      +max(0,.8+.9*jawAngle+.6*lean-.7*jawFat)*jawEdge
      +orbitPlane+(1.59+traits.hood*2.769+.57*mature)*upperPad-(5.88+orbDepth)*socket-1.27*innerOrbit+(3.11*browBone+browDepth+.671*knit)*browRidge
      +1.91*browOuter+.83*glabella+(.51+1.86*eyeBag+1.09*mature+.77*tired)*bag
      -(.213+.59*eyeBag+.51*mature+.244*tired)*bagShadow-(.36+1.03*mature)*tear
      +ridge+(8.68+1.67*flare)*alar+(2.3+1.02*tipShape)*tip-.42*supratip+1.57*nasalRoot-2.6*nostril-1.11*lateral
      +(2.81+.68*aperture)*septum+1.08*sill-2.7*crease-1.85*groove-1.43*sulcus+.54*nasalRim-1.9*alarBase
      -(.53+1.37*mature+.666*foldDepth+1.11*pull)*fold+(.851+2.407*mature+1.29*pad+1.741*pull)*foldOuter
      +(4.19+pout-.927*pull)*muzzle+(2.41+lipVolume)*upperLip+(2.54+.87*lipVolume)*lowerLip
      -1.25*philtrum+1.38*tubercle-1.7*lipDip-1.677*corner-(.693+1.64*pull)*dimple-1.25*stomion
      +(2.05+jawAngle+.92*chinPad+(feminine?0:.35))*chin-1.6*chinCleft*cleft+(1.43+3.46*jawFat)*jowl
      +(.61*expression+1.42*pull)*smilePad-.793*knit*glabellar
      +mature*(-1.65*downturn-1.97*depressor-1.19*glabellar-1.29*crow-1.93*mobile+1.18*eyeTurn-.94*furrow))
    // Horizontal sections. The brow and cheekbones make a broad front, the
    // lateral orbit turns back behind the eye, and below the cheekbones the
    // face narrows around the dental arch: the mouth corners sit about
    // 10 mm and the buccal cheek 25-30 mm behind the lips.
    const curve=plane+.17+.47*g(y+63,0,25,1)+.24*g(y+1,0,12,1)-.12*jawAngle*g(y+84,0,13,1)
    const shape=mix(curve,.725,smooth(0,34,y))
    const depth=z+radius*k**shape+bulge*k+drift*sx*k*(1.18*zygoma-.87*chin+.81*jowl)
    if(!pigment)return depth

    // Scattered warm and cool regions under the skin follow fat pads and
    // the vascular areas around the alae, cheek bones and eye sockets.
    const moustache=g(d,y-mouth-9.97,18.86,6.74)
    const jawHair=smooth(-52,-89,y)*(.781+.056*sin(x*.241+variant*18.7))
    const chinHair=!feminine&&traits.whiskers>.69&&
      (traits.whiskerStyle<.37||traits.whiskerStyle>.813)?g(x,y+87.41*height,18.6,13.24):0
    const beard=follicle*(.161*moustache+.157*jawHair)*(traits.whiskers>.72?1.54:1)+.067*chinHair
    const weathered=.52*mature+.48*variant
    const cheeks=(zygoma*.617+cheek*.46+alar*.76+cusp*.69+bag*.37+.19*jawFat*jowl)*(.52+.97*flush)
    const bronze=.035*weathered*(temple+smooth(12,34,y))
    const rough=.0071*sin(x*8.6+y*9.2)*cos(y*3.9-x*12.7)
      +.012*sin(.18*x+.21*y)*sin(.29*x-.19*y+variant*31)
    // The face shares the neck's base colour. Cheeks, nose and ears are
    // redder, the sockets browner and the shaved beard area bluish grey.
    const r=r0*(1+.08*cheeks-.06*socket-.017*bagShadow-beard-bronze+rough+.019*tone)
    const gr=g0*(1.005-.053*cheeks-.115*socket-.063*bagShadow-.74*beard-.72*bronze+rough-.011*tone)
    const b=b0*(1.012-.04*cheeks-.12*socket-.03*bagShadow-.28*beard-.5*bronze+rough+.054*tone)
    // Cavities see less of the sky: the sockets and inner canthi, the lid
    // sulcus, the alar base and subnasale, the mouth corners, the sulcus
    // above the chin and the underside of the jaw over the throat.
    const underJaw=smooth(-86,-106,y/height)*smooth(-.35,.25,k)
    const shade=base*(1-.23*socket-.093*upperPad-.07*underBrow-.15*innerOrbit-(.067+.106*eyeBag)*bagShadow-.12*tear
      -.09*temple-.08*hollow-.25*g(nx,ny+39.11,16,4.63)-.17*groove-.142*sulcus-.4*alarBase-.15*underJaw
      -.3*nostril-.26*crease-.16*lateral-.22*lipDip-.26*corner-.12*stomion-.13*pull*dimple-.122*mature*downturn-.092*mature*glabellar-.165*mature*crow-.163*mature*furrow
      -(.042+.121*mature+.084*pull)*fold-.084*philtrum-.061*jawHair-.07*chinCleft*cleft-.069*mature*depressor)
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
  const slices=[96,40,20,12][lod]
  const rows=planes[lod].map(y=>{
    const anchor=smooth(-56,-43,y)*smooth(-18,-31,y)
    const scale=mix(h.height,h.noseHeight,anchor)
    return h.sectionMM(y<0?y*scale:y)
  })
  const hair=hairPlan(p)
  // A soft hairline. Fine hairs thin out over a few millimetres onto the
  // forehead and temples, in uneven tufts, and the scalp under the hair
  // takes its colour, so no bare band shows between the strands.
  const covered=!p.cap&&!hair.bald
  function fringe(t,y){
    if(!covered||sin(t)<-.25)return 0
    const below=hair.hairline(t)-y
    const tuft=.5+.5*sin(t*143+p.variant*40)*cos(t*67-1.3)
    const reach=.0032+.0065*tuft*(1-.5*hair.mature)
    return clamp(.4*(1-smooth(0,reach,below))*(.55+.45*tuft)+.26*smooth(-.001,.007,-below))
  }
  grid(f,slices,rows.length-1,M.skin,p.skin,(u,v,i,j)=>{
    const a=TAU*u-.5*PI,t=a+[.671,.411,.186,.077][lod]*cos(a)
    const row=rows[j],x=row[2]*cos(t),y=row[0]
    const [surface,flesh,skinTone]=h.tissue(x,row,sin(t),true)
    // Between parted lips the skin falls away into the mouth, leaving room
    // for the teeth and the tongue in front of it.
    const lips=sin(t)>.5?opening(h,x):null
    const z=lips?surface-min(2.5,.8*(lips[0]-lips[1]))*smooth(lips[1]-1.5,lips[1]-.2,y)*smooth(lips[0]+1.5,lips[0]+.2,y):surface
    const c=colorMix(skinTone,p.hair,fringe(t,metric(y)))
    // The auricle shelters the groove behind its root from the sky.
    const behindEar=g(z+17,y+10.29-h.earLevel,9.5,24)*smooth(.5,.8,abs(cos(t)))
    const shade=flesh*(1-.28*behindEar)
    const side=x<0?-1:1
    const uv=.5+x*.005+side*.48*max(0,-sin(t))
    // At distances where an eye only spans two pixels the corneal dome
    // and lid folds collapse to the tone of the socket. This also keeps the
    // mouth line from disappearing at the farthest detail transition.
    if(lod===3&&sin(t)>.41){
      const eyes=g(abs(x)-h.eye,y,14.18,6.26)
      const lip=g(x,y-h.mouth,h.lipWidth,4.77)
      const tone=colorMix(c,0x482f25,.699*eyes+.474*lip)
      return [metric(x),metric(y),metric(z),shade*hair.shade(t,metric(y)),tone,null,uv,h.faceV+y*.004]
    }
    return [metric(x),metric(y),metric(z),shade*hair.shade(t,metric(y)),c,null,uv,h.faceV+y*.004]
  },true)
  // Baby hairs: short, fine and sparse, lying on the skin just below the
  // hairline of the forehead and temples. They point down and, towards
  // the temples, back to the ears, and fade towards their tips.
  if(lod>0||!covered)return
  const r=rng(floor(p.variant*0x7fffffff)^0x2c1b3a)
  const fine=colorMix(p.hair,p.skin,.45)
  const count=floor(40+26*(1-hair.mature))
  for(let i=0;i<count;i++){
    const t=PI/2+r(-.95,.95)
    const y=hair.hairline(t)*1000-r(-.4,1.8)
    const width=h.sectionMM(y)[2],x=width*cos(t)
    const side=x<0?-1:1,lateral=abs(cos(t))
    const length=r(1.8,4.6)*(1-.35*hair.mature)
    const dx=side*(.12+.7*lateral)+r(-.25,.25),l=Math.hypot(dx,1),ux=dx/l,uy=-1/l
    // Wider and paler than a single hair, so that it reads as a wisp
    // instead of breaking into dashes at a pixel or less.
    const curl=r(-.3,.3),thick=r(.16,.26),n=h.normal(x,y)
    grid(f,1,2,M.skin,fine,(u,v,i,j)=>{
      const s=j/2,along=length*s,bend=curl*along*s
      const w=(i-.5)*thick*(1-.6*s)
      const px=x+ux*along-uy*(bend+w),py=y+uy*along+ux*(bend+w)
      const q=h.point(px,py,.12+.1*s,1,colorMix(fine,p.skin,.2+.6*s),n)
      // Tagged apart from brow hairs, so the skin shader can drop them
      // sooner where they shrink below a pixel.
      q[6]+=8
      return q
    })
  }
}

function blinkLayer(f,p,closed=0,lod=0){
  makeLids(f,p,anatomy(p),closed,lod)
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
      if(lod<=1&&!h.feminine&&(h.whiskers>.648||h.age>.473&&h.whiskerStyle>.902))whiskers(f,p,h,side,lod)
      ear(f,p,lod,h,side)
      eyeSurface(f,p,lod,h,side)
      brows(f,p,lod,h,side)
      if(lod<=1)nostrils(f,p,lod,h,side)
      if(p.glasses&&lod<=1)glasses(f,p,h,side,lod)
    }
    mouthSurface(f,p,lod,h)
    if(lod===1)blinkLayer(f,p,0,1)
  }
  return h
}
export { anatomy, buildFace, blinkLayer }
