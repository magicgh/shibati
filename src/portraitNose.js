import { M, TAU, cos, exp, sin, smooth } from './math.js'
import { colorMix, grid } from './humanMesh.js'

// Common alar cartilage landmarks for the skin surface and its returning
// rim. Local coordinates follow the short, oblique axis of the nostril.
export function alarFrame(h,side){
  const wing=13.12+1.02*h.flare+.36*side*h.baseTilt
  const center=9.49+.59*h.flare+.23*side*h.drift
  const width=4.37+.41*h.flare+.24*h.aperture
  const height=1.901*h.nostrilHeight*(1+.17*side*h.baseTilt)
  const tilt=.696+.884*h.aperture+.273*h.flare+.092*side
  const y0=-37.59-.461*h.tipDrop+.177*side*h.baseTilt
  const sill=u=>y0+u*tilt-.382*u*u
  const arc=u=>height*(1-.212*u)
  return {wing,center,width,height,tilt,sill,arc}
}

export function nostrils(f,p,lod,h,side){
  const {center,width,sill,arc}=alarFrame(h,side)
  const shade=colorMix(p.skin,0x3b1b17,.892)
  const edge=colorMix(p.skin,0xac513d,.214)
  const rows=lod===0?[.001,.17,.36,.53,.669,.814,.913,1.009,1.116,1.27,1.43]:
    [.001,.573,.917,1.38]
  grid(f,lod===0?23:11,rows.length-1,M.skin,shade,(u,v,i,j)=>{
    const r=rows[j],c=cos(u*TAU),s=sin(u*TAU)
    const a=r*c,b=r*s
    const nx=center+a*width
    const ny=sill(a)+arc(a)*b
    const y=ny*h.noseHeight
    const x=h.skew*exp(-((ny+33)**2)/289)+side*nx*h.nose
    const cavity=1-smooth(.503,1.067,r)
    const ridge=exp(-((r-1.024)**2)/.034)*(.922+.227*c+.317*s)
    // The medial support is fleshy. Only the upper external margin
    // rolls outward, leaving a dark return along its underside.
    const raise=.117+.707*cavity+.526*ridge
    const normal=r>1.239?h.normal(x,y):null
    const tone=colorMix(edge,shade,cavity)
    return h.patch(x,y,raise,1-.544*cavity-.107*ridge,tone,
      .974*(1-smooth(.549,1.21,r)),normal)
  },true,[0,0,1])
}
