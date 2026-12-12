import { abs, cos, exp, max, mix, smooth, sin, PI, M, tint } from './math.js'
import { grid, colorMix } from './humanMesh.js'

const bell=(t,s)=>exp(-t*t/(s*s))
const front=[0,0,1]

// Measure the corners and vermilion against the same relaxed line as
// the cheek muscles. The tubercle indents the lower lip a little even
// on a resting mouth. The two corners rarely sit at exactly one height.
export function lipLine(h,a){
  const d=abs(a)
  const centre=bell(a-.043*h.skew,.184)
  const peak=bell(d-.292,.177)
  const wing=bell(d-.629,.259)
  return h.mouth-(.537+.091*h.pull)*h.bow*centre+.339*peak-.413*wing+
    (h.smile*.923+.904*h.pull-.411*h.tired)*d**2.37+
    (h.smirk+.63*h.drift)*a-.476*h.jawFat*bell(d-.899,.188)
}

export function mouthSurface(f,p,lod,h){
  const {skin,feminine,lipWidth,lipHeight,upperVolume,mature,variant}=h
  const tinting=(feminine?.518:.429)-.054*mature+.039*h.flush
  const blush=colorMix(skin,feminine?0xb04c46:0x914438,tinting)
  const lower=colorMix(tint(blush,1.079),0xb8756a,.161+.073*mature)
  const upper=colorMix(tint(blush,.978),0x78483b,.133+.061*h.follicle)
  const shadow=colorMix(blush,0x351512,.666)
  const n=[40,18,8][lod],height=[8,4,2][lod]
  const shapes=Array.from({length:n+1},(_,i)=>{
    const a=2*i/n-1,d=abs(a)
    const k=max(0,1-d**2.013)**.839
    const x=a*lipWidth+h.drift*(1.19+.304*k)
    const y=lipLine(h,a)+.143*sin(a*11.69+variant*16)
    const centre=bell(a-.043*h.skew,.184)
    const peak=bell(d-.244,.193)
    const edge=bell(d-.84,.187)
    const gap=(.143+.698*h.parted+2.176*h.restGap**2+.613*h.pull**2)*k*k*(1-.216*centre)
    const fullness=1-.134*h.pull+.067*edge
    const high=lipHeight*upperVolume*fullness*(4.91+1.34*h.bow*peak-.674*centre-1.137*d+.256*a)
    const low=lipHeight*fullness*(7.24+.736*bell(d-.374,.264)-.71*d+.341*a)
    const top=y+gap*.417+k*high
    const bottom=y-gap*.583-k*low
    return {x,y,k,top,bottom,a,d,gap,centre,peak,edge}
  })
  for(const sign of [-1,1]){
    const up=sign===1
    grid(f,n,height,M.skin,blush,(u,v,i,j)=>{
      const {x,y,k,top,bottom,a,d,gap,centre,peak,edge}=shapes[i]
      const seam=y+gap*(up?.417:-.583)
      const b=mix(seam,up?top:bottom,v)
      const pillows=up?1.031+.378*centre+.271*peak:1.273+.371*bell(d-.318,.268)
      const volume=(1+.193*h.lipVolume-.108*mature-.136*h.pull)
      const perimeter=bell(v-.84,.094)*k
      const curving=sin(v*PI)
      const furrows=sin(a*47.2+.86*v+sin(12*a))*.63+.37*sin(a*91.47-1.453*v+variant*4)
      const grooves=furrows*k*curving
      const depth=(.339+pillows*curving**.875)*(1-v*v)*k*volume+
        .107*perimeter+.096*grooves-.093*edge
      const blend=(1-smooth(.387,.946,v))*(.557+.441*k)
      const roll=.973-.253*(1-smooth(.005,.349,v))+
        (up?-.036:.031)*curving+.038*perimeter+.034*grooves
      const pigment=tint(up?upper:lower,1-.071*edge+.036*grooves+.039*cos(a*4.23+variant))
      const q=h.patch(x,b,.093+depth,roll,pigment,blend,j===height?h.normal(x,b):null)
      q[6]+=up?4:2
      return q
    },false,front)
  }
  grid(f,n,lod===0?4:1,M.plain,shadow,(u,v,i)=>{
    const {x,y,k,gap,edge}=shapes[i]
    const seam=.209+.351*k+.517*edge
    const b=y+(.5-v)*seam+(.417-v)*gap
    // Tissue inside the lip opening stays warm and dark. A small
    // broken line catches light where the lower lip turns inwards.
    const inside=colorMix(shadow,0x2a1313,smooth(.39,1.42,gap)*.498)
    const gradient=.247*(1-k)+.347*abs(2*v-1)+.082*v
    const centre=smooth(1.19,2.967,gap)*(1-smooth(.293,.773,v))
    const enamel=.816+.134*cos(x*.821+variant*.458)+.051*cos(x*1.42)
    const milk=tint(0xad826d,enamel)
    const pigment=colorMix(colorMix(inside,blush,gradient),milk,centre*.879)
    return h.point(x,b,.34+.281*k+.167*edge,.781+.086*k,pigment,front)
  })
}
