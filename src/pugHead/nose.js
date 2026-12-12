import { M, sin, cos, abs, mix, smooth, max, sqrt, rng, tint } from '../math.js'
import { grid, thread, front, spot, bell, tone } from '../animalMesh.js'
import { faceAt } from './skin.js'

// A broad leather nose with recessed comma-shaped nostrils, raised wings
// and a central seam. The surface tapers into the wet philtrum below.
function point(x,y){
  const d=abs(x),v=y+13.73
  const r=x/15.44,t=v/8.38
  const cap=sqrt(max(.001,1-r*r-t*t))
  const h=v-.31*(d-8.58)
  const pit=spot(d-8.1,h+1.1,3.48,2.81)
  const wing=spot(d-10.85,h-1.52,3.2,2.9)
  const seam=bell(x,1.18)
  const leather=98.17+10.28*cap+2.314*wing-6.1*pit-1.536*seam-1.518*r*r
  const z=mix(faceAt(x,y,-1.23)[2],leather,smooth(.03,.572,cap))
  let col=tone(0x292932,0x0c0b0e,pit*1.37+seam*.73)
  col=tone(col,0x72757d,.429*wing+.26*max(t,0)+.251*spot(d-3,v-3.8,3.491,1.622)-.27*seam)
  return [x,y,z,1.12-.46*pit+.093*wing,col]
}

export function nose(f,lod){
  const n=[41,19,12][lod],m=[21,12,7][lod]
  grid(f,n,m,M.plain,0x292525,(u,v)=>{
    const y=(2*v-1)*8.38
    const x=(2*u-1)*15.44*sqrt(max(.003,1-(y/8.38)**2))
    return point(x,y-13.73)
  },false,front)
  for(let s of [-1,1]){
    const rim=(u,v)=>{
      const a=(u-.5)*6.08
      const x=s*(7.83+3.65*sin(a)*v)
      const y=-14.72+2.26*cos(a)*v+1.36*sin(a)*v
      const p=point(x,y)
      return [x,y,p[2]+.85]
    }
    grid(f,[16,9,7][lod],3,M.plain,0x0e0c0d,(u,v)=>{
      const p=rim(u,v)
      return [...p,.57+.51*v,0x0b0a0b]
    },false,front)
    const line=Array.from({length:13},(_,k)=>rim(.21+k*.048,1.18))
    thread(f,line,.486,.242,0x535153)
    if(!lod){
      const light=Array.from({length:9},(_,k)=>rim(.411+k*.018,1.362))
      thread(f,light,.216,.083,0x828791)
      const fold=Array.from({length:9},(_,k)=>rim(.015+k*.022,1.261))
      thread(f,fold,.368,.219,0x3f383b)
    }
    const tail=Array.from({length:9},(_,k)=>{
      const t=k/8,x=s*(10.34+4.56*t),y=-14.06-1.2*sin(2.53*t)
      const p=point(x,y)
      return [x,y,p[2]+.46]
    })
    thread(f,tail,.759,.134,0x110e12)
  }
  const groove=Array.from({length:17},(_,j)=>{
    const y=mix(-19,-42.71,j/16)
    return faceAt(.49*sin(y*.28),y,1.05)
  })
  thread(f,groove,1.039,.557,0x130f12)
  if(lod)return
  const r=rng(1954)
  for(let i=0;i<93;i++){
    const x=r(-11.5,11.5),y=r(-19,-8.6)
    if((x/13.87)**2+((y+13.73)/7.61)**2>.82)continue
    if(spot(abs(x)-8,y+14.28,3.6,2.69)>.39)continue
    const [,,z]=point(x,y),w=r(.12,.344)
    const v=(a,b)=>[x+a*w,y+b*w,z+.32]
    f.face(v(-1,0),v(.4,-.61),v(1,0),v(0,.84),M.plain,tint(0x585454,r(.5,1.67)))
  }
}
