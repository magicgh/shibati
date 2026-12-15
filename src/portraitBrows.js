import { M, PI, abs, clamp, cos, floor, max, mix, rng, sin, smooth, tint } from './math.js'
import { grid, colorMix } from './humanMesh.js'

const bell=(x,w)=>Math.exp(-(x*x)/(w*w))
const curve=t=>max(0,sin(PI*t))
const forward=[0,0,1]

// A short bundle of fine, similarly oriented hairs. The outer two edges
// carry a little of the base colour, keeping a dark fibre from alternating
// between solid black and invisible at walking distances. The first
// texture coordinate is shifted by 6 so the skin shader can tell a hair
// from the skin under it.
export function fineHair(f,h,path,width,color,skin,normal){
  const pts=path.map(([x,y,z])=>h.point(x,y,z,1,color,normal))
  const x=path[2][0]-path[0][0],y=path[2][1]-path[0][1]
  const half=width/Math.max(.01,Math.hypot(x,y))
  const ox=-y*half,oy=x*half
  const edge=colorMix(skin,color,.167)
  grid(f,2,2,M.skin,color,(s,t,i,j)=>{
    const w=(i-1)*(.721+.331*curve(t)-.507*t)
    const dx=w*ox,dy=w*oy,p=pts[j]
    const c=i===1?colorMix(color,skin,.086+.41*t*t):edge
    return [p[0]+dx*.001,p[1]+dy*.001,p[2]+(i===1?.000029:0),1,c,
      normal,p[6]+6+dx*.005,p[7]+dy*.004]
  })
}

// A brow is a soft band of short hairs: tallest and blunt at the head
// beside the nose, where the hairs stand nearly upright and fan out, then
// lower and darker along the body, where they lie laterally and converge
// from above and below, thinning to a narrow tail whose hairs point out
// and slightly down. Skin shows through everywhere except the body. Men
// have taller, denser brows. A few older women keep thin plucked ones.
export function brows(f,p,lod,h,side){
  const {hair,feminine}=p
  const r=rng(923391*side+h.variant*214871)
  const grey=h.mature*h.mature*(feminine?.289:.547)
  const plucked=feminine&&h.mature>.45&&((h.variant*13.7)%1)<.3
  const width=(feminine?3.4:4.3)*h.browWidth*(plucked?.5:1)*(1-.1*h.mature+.161*h.knit)
  const length=42.78+1.57*h.sideTilt-1.24*h.earOut+1.29*h.creaseBias
  const rootX=h.eye-17.14+.86*h.lift-1.11*h.knit
  const tone=colorMix(hair,0x583e34,.394)
  const root=colorMix(tone,0x89775f,.467*grey)
  function shape(t){
    const x=side*(rootX+length*t)
    const inner=1-smooth(.029,.431,t)
    const k=t<h.archApex?h.archApex:1.151-h.archApex
    const crest=1-((t-h.archApex)/k)**2
    const tilt=(h.browSlant-.47*h.tired)*(2*t-1)
    const y=h.brow-2.74+h.browRaise+crest*h.arch*(1-.212*h.knit)
      -4.45*t**4+tilt+side*(.69*cos(h.variant*21)+.49*h.smirk+.379*t)
      -.786*h.mature*t-2.735*h.knit*inner+1.12*h.alert*inner
      +.192*sin(t*19+4.52*h.variant)
    // Half the height of the band: blunt at the head, tapering to the tail.
    const profile=(.78+.22*smooth(0,.1,t))*(1-.74*smooth(.4,1,t)**1.15)
    const mass=.94+.1*bell(t-.232,.216)-.06*bell(t-.83,.188)
    return {x,y,w:width*profile*mass}
  }
  const strength=clamp(.42+.6*h.browDensity+(feminine?0:.12)-.093*grey)*(plucked?.78:1)
  function opacity(u,d){
    const fracture=1-.2*bell(u-.581-.179*h.creaseBias,.047)
    const flecks=.913+.124*cos(14.21*u+41.9*h.variant-d)+.107*sin(52.713*u+d*3.6)
    // Lighter at the head, densest along the body, thin at the very tip.
    const along=(.74+.26*smooth(.04,.26,u))*(1-.35*smooth(.8,1,u))*smooth(-.03,.05,u)
    // The lower margin is cleaner than the upper one.
    const across=1-abs(d)**(d<0?2.6:1.6)
    return clamp((.92+.137*h.knit)*strength*across*along*flecks*fracture)
  }
  grid(f,[24,10,7][lod],[6,3,2][lod],M.skin,root,(u,v)=>{
    const {x,y,w}=shape(u)
    const d=2*v-1
    const density=opacity(u,d)
    // Lie flat on the skin and share its normal: a raised band with its
    // own outline reads as felt rather than as hair.
    return h.patch(x,y+d*w,.06+.1*(1-d*d),1-.14*density,root,.9*density,h.normal(x,y+d*w))
  },false,forward)
  if(lod>0)return
  const count=floor(64+48*h.browDensity+6*h.mature+(feminine?0:10))*(plucked?.6:1)
  for(let i=0;i<count;i++){
    // More hairs along the body than at the head or the tail.
    const q=(i+r(.024,.974))/count
    const t=q+.12*sin(PI*q)*(q-.5)
    const {x,y,w}=shape(t)
    const d=r(-.93,.8),base=y+d*w
    const mature=grey*r(.16,1)
    // Growth direction in degrees above the lateral horizontal: upright
    // and slightly medial at the head, lateral along the body, outwards
    // and down at the tail, converging on the middle of the band.
    const angle=(mix(84,30,smooth(.02,.3,t))-38*smooth(.55,1,t)-14*d+r(-9,9))*PI/180
    const span=(mix(2.5,5.4,smooth(.05,.35,t))-1.6*smooth(.7,1,t))*r(.72,1.18)+mature*r(.28,2.11)
    const x1=x+side*span*cos(angle),end=base+span*sin(angle)
    const lift=r(.1,.45)+.213*mature
    const path=[[x,base,.316],
      [mix(x,x1,.5),mix(base,end,.5)+lift*cos(angle),.631+.277*mature],
      [x1,end,.469+.497*mature]]
    const greyHair=r()<mature*.663
    const hairTone=tint(greyHair?0x907d69:root,r(.736,1.16))
    const baseTone=colorMix(p.skin,root,opacity(t,d)*.71)
    const hair=colorMix(hairTone,baseTone,r(.036,.236)+.2*(1-smooth(.03,.16,t)))
    const normal=h.normal(x,base)
    fineHair(f,h,path,r(.12,.21),hair,baseTone,normal)
  }
}
