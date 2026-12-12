// The non-leap simulation uses 2011 as its representative lunar year.
// The input is the local clock on the street, irrespective of browser DST.
// Low precision elements and largest perturbations from Paul Schlyter
// https://stjarnhimlen.se/comp/ppcomp.html . Distances use Earth radii.
import { toward } from './geography.js'

const {sin,cos,asin,atan2,hypot,sqrt}=Math
const rad=Math.PI/180,latitude=29.552*rad,longitude=106.576
const cl=cos(latitude),sl=sin(latitude)

export function lunarPosition(index,hour){
  const d=4019+index+(hour-8)/24 // days from 1999-12-31 00 UTC
  const node=(125.1228-.0529538083*d)*rad,tilt=5.1454*rad
  const peri=(318.0634+.1643573223*d)*rad,M=(115.3654+13.0649929509*d)*rad
  const solarPeri=(282.9404+.0000470935*d)*rad,Ms=(356.047+.9856002585*d)*rad
  const F=M+peri,D=F+node-solarPeri-Ms
  const e=.0549,a=60.2666
  let E=M+e*sin(M)*(1+e*cos(M))
  for(let i=0;i<2;i++) E-=(E-e*sin(E)-M)/(1-e*cos(E))
  const px=a*(cos(E)-e),py=a*sqrt(1-e*e)*sin(E)
  const u=atan2(py,px)+peri
  const r=hypot(px,py)-.58*cos(M-2*D)-.46*cos(2*D)
  const lon=node+atan2(sin(u)*cos(tilt),cos(u))+rad*(
    -1.274*sin(M-2*D)+.658*sin(2*D)-.186*sin(Ms)-.059*sin(2*M-2*D)
    -.057*sin(M-2*D+Ms)+.053*sin(M+2*D)+.046*sin(2*D-Ms)+.041*sin(M-Ms)
    -.035*sin(D)-.031*sin(M+Ms)-.015*sin(2*F-2*D)+.011*sin(M-4*D))
  const lat=asin(sin(u)*sin(tilt))+rad*(
    -.173*sin(F-2*D)-.055*sin(M-F-2*D)-.046*sin(M+F-2*D)
    +.033*sin(F+2*D)+.017*sin(2*M+F))

  // Rotate into terrestrial equatorial coordinates. Subtract the observer
  // before normalizing. Near moonrise this parallax approaches one degree.
  const eps=(23.4393-.0000003563*d)*rad
  const x=r*cos(lat)*cos(lon)
  const y=r*(cos(lat)*sin(lon)*cos(eps)-sin(lat)*sin(eps))
  const z=r*(cos(lat)*sin(lon)*sin(eps)+sin(lat)*cos(eps))
  const sidereal=(280.46061837+360.98564736629*(d-1.5)+longitude)*rad
  const meridian=x*cos(sidereal)+y*sin(sidereal)
  const west=x*sin(sidereal)-y*cos(sidereal)
  const south=sl*meridian-cl*z,up=cl*meridian+sl*z-1
  const dist=hypot(west,south,up),[across,down]=toward(west/dist,south/dist)
  const solarLon=solarPeri+Ms+rad*(1.9148*sin(Ms)+.02*sin(2*Ms))
  return {
    direction:[across,up/dist,down],
    radius:asin(.2725076/dist),
    solarRadius:.26656*rad/(1-.01671*cos(Ms)),
    illuminated:(1-cos(lat)*cos(lon-solarLon))*.5
  }
}
