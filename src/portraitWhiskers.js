import { M, PI, abs, clamp, cos, floor, max, min, mix, rng, sin, smooth, tint } from './math.js'
import { grid, colorMix } from './humanMesh.js'
import { fineHair } from './portraitBrows.js'
import { lipLine } from './portraitMouth.js'

const hump=u=>max(0,sin(PI*u))
const face=[0,0,1]

// The central philtrum remains less densely haired. Rather than distant
// solid lines, the reduction meshes keep the shadow at the roots.
export function whiskers(f,p,h,side,lod){
  const {mouth,lipWidth,mature,variant,whiskerStyle:style}=h
  const random=rng(floor(variant*0x7fffffff)^0x3715^side)
  const full=h.whiskers>.843||style>.899
  const upper=full||h.whiskers>.68
  const lower=style<.37||style>.813
  const silver=clamp(mature*mature*(.17+.892*style))
  const root=colorMix(colorMix(0x3e2a22,p.hair,.42+.189*mature),0x827971,silver*.614)
  const shade=colorMix(root,p.skin,full?.066:.174)
  const width=lipWidth*(.854+.224*style+.027*side*h.smirk)
  const greying=colorMix(0xb2a798,p.hair,.187)
  function contour(u){
    const x=.017+(width-.017)*u
    const k=hump(u)**.699
    const cap=lipLine(h,side*u)+h.lipHeight*h.upperVolume*(5.64+.95*sin(6.712*u))*(1-u**2)**.795
    const lower=cap-.183-1.187*u*u+.469*cos(9.37*u+side)+.23*cos(5.71*u+side*5.21)
    const top=mix(-43.29*h.noseHeight,lower+1.676,u**1.964)+.319*sin(u*8.86+side*1.346)
    const upper=max(lower+.147,min(top,lower+4.72+4.18*k))
    const y=mix(lower,upper,.465)
    const r=(upper-lower)*.561
    const density=clamp(.37+.664*hump(u)**.51-.107*(1-smooth(0,.163,u)))
    return {x,y,r,density,lower}
  }
  if(upper){
    grid(f,lod===0?18:8,lod===0?5:3,M.skin,shade,(u,v)=>{
      const {x,y,r,density}=contour(u)
      const alpha=density*hump(v)**.73*(full?.719:.383)
      return h.patch(x*side,y+r*(v*2-1),.133+.364*alpha,1-.086*alpha,shade,alpha)
    },false,face)
  }
  if(lod>0)return
  const count=full?87:43
  for(let i=0;upper&&i<count;i++){
    const u=(i+random(.011,.98))/count
    const {x,y,r,density,lower}=contour(u)
    if(random()>density+.124)continue
    const rootY=y+r*random(-.294,1.097)
    const reach=full?random(.149,1.467)*r+.671:random(.591,1.979)
    const endY=max(lower-random(.221,2.496),rootY-reach)
    const dx=full?random(.092,2.221)*(1.12-.37*u):random(-.32,1.22)
    const bend=random(.27,.94)
    const endX=x+dx
    const light=random()<silver*(.529+.321*u)
    const bg=colorMix(p.skin,shade,density*(full?.733:.46))
    const pigment=colorMix(tint(light?greying:root,random(.81,1.38)),bg,random(.091,.25))
    const path=[[side*x,rootY,.388],
      [side*(x+dx*.32+bend),mix(rootY,endY,.492),1.146+.318*bend],
      [side*endX,endY,.616+.591*bend]]
    fineHair(f,h,path,random(.14,.224),pigment,bg,h.normal(side*x,rootY))
  }
  const chin=lower?(full?88:46):22
  for(let i=0;i<chin;i++){
    const x=side*random(.22,24.579)
    const bottom=-99*h.height+abs(x)*.219
    const y=random(bottom,mouth-11.91-.19*abs(x))
    const length=random(.521,lower&&full?2.691+3.926*silver:1.839)
    const dx=random(-1.17,.936)+.491*side
    const light=random()<.167*mature+.663*silver
    const pigment=tint(light?greying:root,random(.866,1.39))
    const tone=colorMix(pigment,p.skin,lower?.216:.379)
    const bg=colorMix(p.skin,shade,lower?.219:.11)
    const path=[[x,y,.197],[x+.44*dx,y-.497*length,.512+.253*length],
      [x+dx,y-length,.631+.284*length]]
    fineHair(f,h,path,random(.132,.189),tone,bg,h.normal(x,y))
  }
}
