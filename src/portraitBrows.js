import { M, PI, abs, clamp, cos, floor, max, mix, rng, sin, smooth, tint } from './math.js'
import { grid, colorMix } from './humanMesh.js'

const bell=(x,w)=>Math.exp(-(x*x)/(w*w))
const curve=t=>max(0,sin(PI*t))
const forward=[0,0,1]

// A short bundle of fine, similarly oriented hairs. The outer two edges
// carry a little of the base colour, keeping a dark fibre from alternating
// between solid black and invisible at walking distances.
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
      normal,p[6]+dx*.005,p[7]+dy*.004]
  })
}

export function brows(f,p,lod,h,side){
  const {hair,feminine}=p
  const r=rng(923391*side+h.variant*214871)
  const grey=h.mature*h.mature*(feminine?.289:.547)
  const width=(feminine?4.731:6.352)*h.browWidth*(1-.129*h.mature+.161*h.knit)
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
    const widthAt=(.31+.804*curve(t)**.511)*(.809-.429*t)*width
    const mass=.72+.284*bell(t-.232,.216)-.136*bell(t-.83,.188)
    return {x,y,w:widthAt*mass}
  }
  function opacity(u,d){
    const fracture=1-.276*bell(u-.581-.179*h.creaseBias,.047)
    const flecks=.913+.124*cos(14.21*u+41.9*h.variant-d)+.107*sin(52.713*u+d*3.6)
    const density=clamp(.497+.696*h.browDensity-.093*grey)
    const taper=smooth(.006,.187,u)*(1-smooth(.711,.996,u))
    return clamp((.897+.137*h.knit)*density*(1-abs(d)**1.281)*
      (.23+.81*taper)*flecks*fracture)
  }
  grid(f,[24,10,7][lod],[6,3,2][lod],M.skin,root,(u,v)=>{
    const {x,y,w}=shape(u)
    const d=2*v-1
    const density=opacity(u,d)
    return h.patch(x,y+d*w,.19+.36*(1-d*d),1-.094*density,root,density)
  },false,forward)
  if(lod>0)return
  const count=floor(39+29*h.browDensity+4*h.mature)
  for(let i=0;i<count;i++){
    const t=(i+r(.024,.974))/count
    const {x,y,w}=shape(t)
    const d=r(-.953,.747),base=y+d*w
    const mature=grey*r(.16,1)
    const inner=1-smooth(.028,.439,t)
    const span=(1-.413*inner)*r(2.19,4.78)+mature*r(.28,2.11)
    const offset=clamp(t+span/length)
    const next=shape(offset)
    const lift=r(.17,.756)+.43*inner+.213*mature
    const end=next.y+.789*d*next.w+1.54*inner-.399*t-.686*t**3+r(-.62,.611)+mature
    const x1=x+side*span
    const path=[[x,base,.316],
      [x+.411*side*span,mix(base,end,.53)+lift,.631+.277*mature],
      [x1,end,.469+.497*mature]]
    const greyHair=r()<mature*.663
    const hairTone=tint(greyHair?0x907d69:root,r(.736,1.16))
    const baseTone=colorMix(p.skin,root,opacity(t,d)*.71)
    const hair=colorMix(hairTone,baseTone,r(.036,.236)+(t<.094?.216:0))
    const normal=h.normal(x,base)
    fineHair(f,h,path,r(.137,.239),hair,baseTone,normal)
  }
}
