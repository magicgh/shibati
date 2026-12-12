import { clamp, floor, mix, rng, smooth } from './math.js'

// A visitor's scalar seed is shared by the mesh worker, idle poses, eyelid
// morph targets and every level of detail. All measurements are millimetres.
export function facialTraits(p){
  const {age,feminine,variant=.5,skin,build=1}=p
  const random=rng(floor(variant*0x7fffffff)^0x52a7c0)
  const shape=()=>random(-1,1)
  // Draw the finer proportions from a separate, avalanched seed. The
  // visitor seed itself comes from the street's linear generator.
  let source=floor(variant*0xffffffff)
  source=Math.imul(source^source>>>16,0x7feb352d)
  source=Math.imul(source^source>>>15,0x846ca68b)
  const feature=rng(source^source>>>16)
  const cartilage=feature(-1,1)
  const aperture=feature(-1,1)
  const pinched=feature(-1,1)
  const expression=feature(-1,1)
  const jawline=feature(-1,1)
  const chinPad=feature(-1,1)
  const cheekFall=feature(-1,1)
  const whiskerStyle=feature()
  const mature=smooth(.24,.951,age)
  const mass=clamp((build-(p.coat?.061:0)-.879)*4.23)
  const lean=clamp(.86-.79*mass+.183*shape())

  // Vary the length of the lower face separately from the brain case.
  // A broad jaw can accompany either a long or a short face. Full cheeks
  // soften a sharp jaw angle without moving the underlying landmarks.
  const length=shape()
  const breadth=.794*shape()-.394*length
  const mandible=shape()
  const height=(feminine?.95:1.007)+.086*length+.011*mature
  const wide=clamp((feminine?.954:1.003)*(1+.069*breadth+.051*(mass-.5)-.008*mature),.902,1.077)
  const jaw=clamp((feminine?.998:1.045)+.038*mature-.032*lean+.106*mandible,.941,1.139)
  const chinDepth=shape()*4.27-(feminine?2.1:.46)+1.44*mandible+2.54*chinPad
  const chinWidth=.101*shape()+.066*mandible-(feminine?.031:0)+.087*jawline+.058*mature
  const gonion=1.96*mandible+2.61*(mass-.5)+1.61*jawline
  const temporal=3.14*shape()
  const cheekWidth=.21+2.89*shape()+2.82*(mass-.5)
  const cheekSize=.89+.55*shape()+.436*(mass-.5)-.073*mature
  const cheekHeight=shape()*4.63-5.1*mature+3.54*cheekFall
  const jawFat=clamp(.67*mass+.47*mature+.18*shape())
  const plane=.767+.182*shape()

  // Dorsum length, bulb width, alar flaring and the position of the tip
  // all vary. Lowering the tip also lowers the visible nostril margin.
  const nose=(feminine?.948:1.026)*(1+.109*shape()+.105*cartilage)+.07*mature
  const noseHeight=height+.092*shape()+.043*mature
  const projection=(feminine?.947:1.02)+.164*shape()+.064*mature-.068*cartilage
  const skew=shape()*1.94
  const tipShape=.73*shape()+.56*cartilage
  const tipDrop=1.16*mature+2.19*shape()-1.48*aperture
  const rootWidth=1.73*shape()
  const nostrilHeight=clamp(1.17+.193*shape()-.068*tipDrop+.122*aperture,.857,1.59)
  const flare=.756*shape()+.523*cartilage

  const mouth=-60.46*height-2.07*mature+2.92*shape()-9.84*(noseHeight-height)
  const lipWidth=(feminine?23.68:25.41)*(1+.103*shape()+.026*breadth-.086*pinched)+1.37*mature
  const lipHeight=(feminine?1.106:1.01)*(1.213+.243*shape()-.246*mature-.096*pinched)
  const upperVolume=.928+.201*shape()
  const bow=.87+.47*shape()
  const smile=3.59*shape()+.69-1.51*mature+2.63*expression
  const parted=random()<.282?random(.54,1.59)+.44*mature:0

  const eye=(feminine?30.2:31.47)+2.34*shape()+1.21*breadth-.21*mature
  const halfEye=(feminine?13.62:14.18)+1.22*shape()-.68*mature
  const tilt=(feminine?1.52:.986)+1.67*shape()-1.34*mature+.537*expression
  const lid=(feminine?1.066:.986)*(1.037+.154*shape()-.222*mature-.083*expression)
  const canthus=shape()
  const hood=clamp(.46+.47*shape()+.242*mature)
  const creaseHeight=shape()*1.76+.09
  const brow=13.74+(feminine?2.8:.31)+2.91*shape()-.45*mature+1.471*expression
  const arch=(feminine?4.31:3.46)+2.69*shape()+.27*mature
  const browDepth=shape()*1.64
  const browWidth=1.06+.333*shape()
  const browSlant=shape()*1.83
  const asymmetry=.29+.75*shape()

  const earScale=(feminine?.933:1.002)*(.962+.099*mature+.088*shape())
  const earOut=shape()
  const earLobe=shape()
  const foldDepth=.683*shape()+.164*jawFat
  const follicle=feminine?0:.29+.44*mature+.27*shape()
  const whiskers=!feminine&&age>.29?random():0
  const jawAngle=clamp(.53+.42*mandible+.239*shape()-.169*jawFat+.209*jawline)
  const jawLevel=6.94*shape()
  const chinCleft=clamp(.79*shape()+(feminine?0:.219))
  const pad=clamp(.12+.709*mass+.27*shape()-.083*mature)
  const hollow=clamp(.053+.689*lean+.29*shape()+.18*mature)
  const browBone=(feminine?.823:1.131)+.296*shape()
  const vault=3.34*shape()
  const drift=shape()
  const bridgeShape=shape()
  const roots=shape()
  const baseTilt=shape()
  const lipVolume=shape()
  const pout=2.26*shape()-.53*lean-1.28*mature
  const iris=5.846+.409*shape()-.13*mature
  const orbDepth=(feminine?-.263:.547)+1.628*shape()
  const eyeBag=clamp(.29+.38*shape()+.476*mature)
  const upperFold=clamp(.95-.749*hood+.49*shape())
  const droop=clamp(.16+.37*shape()+.44*mature)
  const sideTilt=shape()
  const archApex=clamp(.64+.148*shape()+.07*arch/5,.409,.82)
  const browDensity=clamp(.72+.287*shape()-.143*mature,.244,1)
  const earLevel=shape()*3.83
  const earTurn=mix(.14,.37,random())
  const tone=shape()
  const flush=clamp(.48+.437*shape()+.14*mass)
  // Integral shifts preserve texture wrapping and pack the profile into
  // existing skin coordinates. No new attributes are needed for skinning.
  const faceV=4.5+floor(mature*15+.5)+(feminine?0:16)+32*floor(variant*13)
  return {age,feminine,variant,skin,mature,lean,mass,height,wide,jaw,chinDepth,chinWidth,
    gonion,temporal,cheekWidth,cheekSize,cheekHeight,jawFat,plane,
    nose,noseHeight,projection,skew,tipShape,tipDrop,rootWidth,nostrilHeight,flare,
    mouth,lipWidth,lipHeight,upperVolume,bow,smile,parted,
    eye,halfEye,tilt,lid,canthus,hood,creaseHeight,brow,arch,browDepth,browWidth,browSlant,
    asymmetry,earScale,earOut,earLobe,foldDepth,follicle,whiskers,faceV,
    jawAngle,jawLevel,chinCleft,pad,hollow,browBone,vault,drift,bridgeShape,roots,baseTilt,
    lipVolume,pout,iris,orbDepth,eyeBag,upperFold,droop,sideTilt,archApex,browDensity,
    earLevel,earTurn,tone,flush,cartilage,aperture,expression,chinPad,cheekFall,whiskerStyle}
}
