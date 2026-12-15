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

// Vermilion heights at the midline are about 8 mm above the stomion and
// 9-10 mm below it in Han Chinese adults (thinner with age). The upper
// border rises to the two peaks of the cupid's bow, about 5 mm either
// side of the philtrum, and dips between them.
function vermilion(h,a){
  const d=abs(a)
  const k=max(0,1-d**2.013)**.839
  const centre=bell(a-.043*h.skew,.184)
  const peak=bell(d-.27,.17)
  const edge=bell(d-.84,.187)
  const fullness=1-.134*h.pull+.067*edge
  const high=h.lipHeight*h.upperVolume*fullness*(6.05+1.5*h.bow*peak-.95*centre-1.55*d+.256*a)
  const low=h.lipHeight*fullness*(7.6+.74*bell(d-.374,.264)-.9*d+.341*a)
  return {k,centre,peak,edge,high,low}
}

// One column of the mouth at a (-1 and 1 are the corners): the stomion
// line and the inner edges of the two lips, held apart by the resting gap.
// A relaxed or parted mouth opens mostly downwards: the lower lip drops
// with the jaw while the upper lip stays on the incisors. Lips stretched in
// a smile part more evenly.
function column(h,a){
  const d=abs(a)
  const {k,centre,peak,edge,high,low}=vermilion(h,a)
  const x=a*h.lipWidth+h.drift*(1.19+.304*k)
  const y=lipLine(h,a)+.143*sin(a*11.69+h.variant*16)
  const scale=k*k*(1-.216*centre)
  const relaxed=.698*h.parted+2.176*h.restGap**2,stretch=.613*h.pull**2
  const above=(.06+.2*relaxed+.5*stretch)*scale
  const below=(.083+.8*relaxed+.5*stretch)*scale
  return {x,y,k,top:y+above+k*high,bottom:y-below-k*low,a,d,gap:above+below,above,below,centre,peak,edge}
}

// The inner edges of the lips over the skin at x, or nothing beyond the
// corners.
export function opening(h,x){
  const a=(x-1.3*h.drift)/h.lipWidth
  if(abs(a)>=1)return null
  const {y,above,below}=column(h,a)
  return [y+above,y-below]
}

export function mouthSurface(f,p,lod,h){
  const {skin,feminine,lipWidth,mature,variant}=h
  // The upper lip is darker and browner and faces the ground. The fuller
  // lower lip is pinker and catches the sky. Pigment ends at a distinct
  // border instead of fading into the skin.
  const tinting=(feminine?.6:.5)-.07*mature+.05*h.flush
  const blush=colorMix(skin,feminine?0xa4443e:0x8f4337,tinting)
  const lower=colorMix(tint(blush,1.05),0xb06a60,.14+.07*mature)
  const upper=colorMix(tint(blush,.9),0x6e3f35,.17+.07*h.follicle)
  const shadow=colorMix(blush,0x2a1210,.74)
  const n=[40,18,8][lod]
  // Rows across each lip, from the stomion to just outside the border.
  // Past 1 the grid is skin: the pale ridge of the white roll.
  const rows=[[0,.1,.24,.42,.6,.76,.87,.94,.985,1.04,1.11,1.2],[0,.3,.62,.88,.985,1.1,1.2],[0,.55,1,1.2]][lod]
  const shapes=Array.from({length:n+1},(_,i)=>column(h,2*i/n-1))
  // Height of a lip above the skin at row s of column i, from the stomion
  // (0) to the vermilion border (1) and the white roll past it.
  const volume=1+.193*h.lipVolume-.108*mature-.136*h.pull
  function relief(i,up,s){
    const {k,a,d,centre,peak,edge}=shapes[i]
    const lip=Math.min(s,1)
    // The lip swells forward from where it rolls in at the stomion and
    // falls back to the border, where the skin rises in a low ridge.
    const pillows=up?1.06+.36*centre+.3*peak:1.32+.36*bell(d-.318,.268)
    const swell=sin(PI*lip**.82)
    const furrows=sin(a*47.2+.86*lip+sin(12*a))*.63+.37*sin(a*91.47-1.453*lip+variant*4)
    const grooves=furrows*k*swell*(1-smooth(.85,1,s))
    const outside=smooth(1,1.2,s)
    const ridge=(up?.3:.17)*bell(s-1.045,.05)*(.45+.55*k)
    const depth=((.36*(1-lip)**2+pillows*swell**.9*(1-.2*lip))*k*volume+.09*grooves-.08*edge)*(1-outside)
      +ridge*(1-outside)
    // The last few millimetres before a corner dip under the skin, so
    // that a corner pulled wide in a smile never leaves a sliver of lip
    // lying on the cheek beyond it.
    const tip=smooth(0,.22,k)
    const lift=(.093-.035*outside)*tip-.3*(1-tip)
    return {height:lift+depth,swell,grooves,outside}
  }
  // How far the lips stand over a point of column i at rest, as the grid
  // draws them, or nothing where neither lip covers it. Whatever lies
  // behind the lips stays below this.
  function cover(i,b,margin){
    const {y,above,below,top,bottom}=shapes[i]
    const up=b>=y+above
    const s=up?(b-y-above)/(top-y-above):(y-below-b)/(y-below-bottom)
    if(!(s>=0&&s<=1))return Infinity
    let j=1
    while(rows[j]<s)j++
    const t=(s-rows[j-1])/(rows[j]-rows[j-1])
    return mix(relief(i,up,rows[j-1]).height,relief(i,up,rows[j]).height,t)-margin*smooth(0,.05,s)
  }
  for(const sign of [-1,1]){
    const up=sign===1
    const base=up?upper:lower
    grid(f,n,rows.length-1,M.skin,blush,(u,v,i,j)=>{
      const {x,y,k,top,bottom,a,above,below,edge}=shapes[i]
      const s=rows[j]
      const seam=up?y+above:y-below
      const b=seam+((up?top:bottom)-seam)*s
      const {height,swell,grooves,outside}=relief(i,up,s)
      const pigment=tint(base,(.86+.14*smooth(0,.35,s))*(1-.06*edge+.04*grooves+.035*cos(a*4.23+variant)))
      const border=1-smooth(.93,1.0,s)
      const blend=border*(.62+.38*k)
      const roll=(.9-.25*(1-smooth(0,.3,s))+(up?-.05:.035)*swell+.03*grooves)*(1-outside)+outside
        +(s>1?.05*bell(s-1.05,.06):0)
      const q=h.patch(x,b,height,roll,pigment,blend,j===rows.length-1?h.normal(x,b):null)
      q[6]+=up?4:2
      return q
    },false,front)
  }
  // Inside the lips. A dark strip lines the inner edge of each lip and the
  // two meet in the line of a closed mouth. Towards the corners, where the
  // lips thin out, it tucks in behind them.
  const tuck=k=>smooth(.05,.35,k)
  const cavity=colorMix(shadow,0x140908,.7)
  for(const up of [true,false]){
    grid(f,n,lod===0?2:1,M.plain,shadow,(u,v,i)=>{
      const {x,y,k,above,below,edge}=shapes[i]
      const taper=k**.55
      const seam=(.17+.42*k)*taper
      const inner=up?y+above:y-below
      const b=inner+(up?.5:-.5)*seam*(1-v)
      const pigment=colorMix(cavity,up?upper:lower,.32*(1-v)+.4*(1-k))
      const raise=Math.min((.3+.25*k+.15*edge)*tuck(k)-.25*(1-tuck(k)),cover(i,b,0)+.03)
      return h.point(x,b,raise,(.72+.1*k)*(1-.2*(1-taper)),pigment,front)
    })
  }
  // Behind the lips one strip runs from the upper lip down into the
  // lower one. Its first rows hang from the upper lip on the maxilla: the
  // incisors and the shadow under their edges. The rows below take a
  // growing share of the opening, so they spread through it as the jaw
  // drops: the dark of the mouth, the tongue lying low with its tip behind
  // the lower incisors, the edges of those incisors just above the lower
  // lip, which partly hides them, and the gum below. The last row travels
  // with the lower lip inside it. At rest every row lies behind the lips.
  const mucosa=colorMix(blush,0x4a1512,.62)
  const deep=colorMix(blush,0x170706,.86)
  const tongue=colorMix(0xc0605a,blush,.25)
  const gum=colorMix(0xb8615a,mucosa,.35)
  const enamel=colorMix(0xc2b49e,0x9c8664,.55*mature)
  // About 3 mm of the upper incisors show below a relaxed upper lip in
  // young adults and hardly any in old age.
  const e=3.1-1.5*mature
  // [share of the opening, depth below where that share falls in mm, part,
  // tooth or light]
  const inside=lod===0?[[0,0,'lining',0],[0,.6,'upper',.6],[0,e-.5,'upper',1],[0,e,'upper',.6],
    [0,e+.6,'shadow',0],[.085,e+.65,'deep',0],[.15,e+.7,'tongue',.6],[.27,e+.75,'tongue',1],[.4,e+.8,'tongue',.8],
    [.5,e+.85,'lower',.55],[.6,e+.9,'lower',.8],[.75,e+1.1,'gum',0],[1,5.3,'end',0]]:
    [[0,0,'lining',0],[0,e*.6,'upper',1],[0,e+.5,'shadow',0],[.25,e+.7,'tongue',.7],[1,5.3,'end',0]]
  // Rows showing between parted lips stay just behind their inner edges.
  const behind={lining:.08,upper:.08,shadow:.1,deep:.12,tongue:.12,lower:.1,gum:.12,end:.15}
  grid(f,n,inside.length-1,M.plain,cavity,(u,v,i,j)=>{
    const {x,y,k,top,bottom,above,below,edge}=shapes[i]
    const [share,offset,part,amount]=inside[j]
    const reach=k**.6
    const b=mix(y+above,y-below,share)-offset*reach
    const d=abs(x-.4*h.drift)
    let pigment,shade,level
    if(part==='upper'||part==='lower'){
      // Frontal widths of the incisors and canines, darker where they meet.
      const upperSet=part==='upper'
      const join=upperSet?max(bell(d,.5),bell(d-8.4,.55),bell(d-14.8,.55),bell(d-20.2,.6)):
        max(bell(d,.45),bell(d-5.4,.5),bell(d-11.1,.5),bell(d-17.3,.55))
      const show=amount*smooth(upperSet?.25:.3,upperSet?.62:.65,k)*(1-(upperSet?.45:.3)*join)
      const back=upperSet?colorMix(mucosa,deep,smooth(.2,e+.6,offset)):deep
      pigment=colorMix(back,tint(enamel,upperSet?.78+.22*cos(x*.37+variant*9):.7+.18*cos(x*.41+variant*5)),show)
      shade=upperSet?.42+.5*show:.36+.4*show
      level=upperSet?.1+.22*k+.03*edge:.1+.8*k
    }else if(part==='tongue'){
      // The tongue is a dome lying low in the mouth: narrow at its top,
      // wider further down, its tip in the shadow of the lower teeth.
      const spread=.42+.36*smooth(.1,.45,share)
      const width=smooth(spread+.22,spread-.12,abs(x-.4*h.drift)/lipWidth)
      pigment=colorMix(deep,tint(tongue,.85+.25*amount),width*amount)
      shade=.34+.36*amount*width
      level=.1+.8*k
    }else{
      pigment=part==='lining'?colorMix(mucosa,upper,.25):part==='end'?colorMix(mucosa,lower,.3):
        part==='shadow'?colorMix(mucosa,deep,.8):part==='gum'?colorMix(deep,gum,smooth(.3,.65,k)):deep
      shade=part==='lining'?.5:part==='end'?.45:part==='shadow'?.3:part==='gum'?.4:.2
      level=part==='lining'?.1+.15*k:part==='end'?.1+.6*k:part==='shadow'?.1+.35*k:.1+.8*k
    }
    const border=.6*smooth(bottom+1,bottom-.2,b)+.6*smooth(top-1,top+.2,b)
    const open=b<y+above&&b>y-below?Math.min(relief(i,true,0).height,relief(i,false,0).height)-behind[part]:Infinity
    const raise=Math.min((level-border)*tuck(k)-.25*(1-tuck(k)),cover(i,b,.12)-.03,open)
    return h.point(x,b,raise,shade,pigment,front)
  })
}
