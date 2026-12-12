import { clamp, floor, rng, smooth } from './math.js'

// A visitor's scalar seed is shared by the mesh worker, idle poses, eyelid
// morph targets and every level of detail. All measurements are millimetres.
export function facialTraits(p){
  const {age,feminine,variant=.5,skin,build=1}=p
  const random=rng(floor(variant*0x7fffffff)^0x52a7c0)
  const shape=()=>random(-1,1)
  const mature=smooth(.26,.953,age)
  const mass=clamp((build-(p.coat?.061:0)-.879)*4.23)
  const lean=clamp(.86-.79*mass+.183*shape())

  // Breadth and height are weakly linked. The lateral jaw, chin, temples
  // and malar prominence vary independently within each adult head shape.
  const length=shape()
  const breadth=.76*shape()-.46*length
  const mandible=shape()
  const height=(feminine?.94:.989)+.063*length+.008*mature
  const wide=(feminine?.969:1.012)*(1+.059*breadth+.061*(mass-.5)-.008*mature)
  const jaw=clamp((feminine?.968:1.006)+.042*mature-.024*lean+.099*mandible,.938,1.101)
  const chinDepth=shape()*3.63-(feminine?1.66:0)
  const chinWidth=.131*shape()+.066*mandible-(feminine?.048:0)
  const gonion=2.58*mandible+2.11*(mass-.5)
  const temporal=2.61*shape()
  const cheekWidth=1.29+2.91*shape()+2.43*(mass-.5)
  const cheekSize=1.13+.451*shape()+.413*(mass-.5)-.043*mature
  const cheekHeight=shape()*4.43-4.6*mature
  const jawFat=clamp(.54*mass+.46*mature+.17*shape())
  const plane=.707+.121*shape()

  // The nasal root, dorsum, tip, column and paired alae have separate
  // controls. A change of tip angle also moves the visible nostril margin.
  const nose=(feminine?.934:1.007)*(1+.105*shape())+.092*mature
  const noseHeight=height+.067*shape()+.019*mature
  const projection=(feminine?.931:1.047)+.164*shape()+.043*mature
  const skew=shape()*1.48
  const tipShape=shape()
  const tipDrop=.86*mature+1.65*shape()
  const rootWidth=1.18*shape()
  const nostrilHeight=.983+.221*shape()-.11*tipDrop
  const flare=shape()

  const mouth=-59.66*height-3.61*mature+2.18*shape()
  const lipWidth=(feminine?23.48:25.46)*(1+.102*shape())+2.84*mature
  const lipHeight=(feminine?1.113:1.01)*(1.18+.225*shape()-.267*mature)
  const upperVolume=.94+.18*shape()
  const bow=.99+.47*shape()
  const smile=3.46*shape()+1.11-2.59*mature
  const parted=random()<.238?random(.54,1.87)+.64*mature:0

  const eye=(feminine?30.36:31.72)+1.98*shape()+.78*breadth-.46*mature
  const halfEye=(feminine?13.41:13.94)+1.14*shape()-.856*mature
  const tilt=(feminine?1.23:.866)+1.21*shape()-1.67*mature
  const lid=(feminine?1.013:.947)*(.979+.152*shape()-.263*mature)
  const canthus=shape()
  const hood=clamp(.46+.41*shape()+.26*mature)
  const creaseHeight=shape()*1.41+.09
  const brow=13.2+(feminine?2.87:.47)+2.63*shape()-.73*mature
  const arch=(feminine?4.44:3.68)+2.46*shape()+.736*mature
  const browDepth=shape()*1.11
  const browWidth=.98+.24*shape()
  const browSlant=shape()*1.45
  const asymmetry=.29+.62*shape()

  const earScale=(feminine?.937:1.006)*(.98+.071*mature+.067*shape())
  const earOut=shape()
  const earLobe=shape()
  const foldDepth=.56*shape()+.16*jawFat
  const follicle=feminine?0:.33+.39*mature+.26*shape()
  const whiskers=!feminine&&age>.29?random():0
  // Integral shifts leave wrapping unchanged while packing profile data
  // for the portrait shader into the existing skin texture coordinates.
  const faceV=4.5+floor(mature*15+.5)+(feminine?0:16)+32*floor(variant*9)
  return {age,feminine,variant,skin,mature,lean,mass,height,wide,jaw,chinDepth,chinWidth,
    gonion,temporal,cheekWidth,cheekSize,cheekHeight,jawFat,plane,
    nose,noseHeight,projection,skew,tipShape,tipDrop,rootWidth,nostrilHeight,flare,
    mouth,lipWidth,lipHeight,upperVolume,bow,smile,parted,
    eye,halfEye,tilt,lid,canthus,hood,creaseHeight,brow,arch,browDepth,browWidth,browSlant,
    asymmetry,earScale,earOut,earLobe,foldDepth,follicle,whiskers,faceV}
}
