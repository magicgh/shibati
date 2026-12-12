import { abs, floor, max, min, rng, tint } from '../math.js'
import { bulb, tube, wash, windowLight } from './illumination.js'

// Metres along the south embankment, positive upstream. Busy restaurants
// occur in clusters with stretches of unlit retaining wall between them.
export const waterfront=[
  [-362,0x599bdf,.55,17],[-268,0xf68b54,.7,14],[-154,0xd36caa,.43,21],
  [-63,0x66c9cc,.59,14],[29,0xffb463,.61,24],[123,0x7395f8,.49,18],
  [214,0xf06972,.62,17],[297,0x50cedd,.77,26],[354,0xf5a761,.77,21],
  [399,0xbd7df5,.47,16]
]
const windows=[0xe4ac68,0xc78d5e,0xe9be75,0x8ea6af,0xcabd96,0x94ada7]
const amber=0xffb35c
export function southBankLights(f,plots){
  const r=rng(41472)
  for(let i=0;i<44;i++){
    const x=i*20-430
    if(i%2===0){
      const w=r(6.31,8.1)
      bulb(f,x,14.11,616.21,w,tint(amber,r(.849,1.06)))
      if(r()<.45)bulb(f,x+1.46,14.11,616.2,w*.61,0xc4af86)
    }
    // Sodium light strikes the road's outward beam. Keep the joints
    // and gaps between groups of lamps on the original concrete.
    if(r()<.66){
      const w=r(7.2,18.88)
      tube(f,x,13.34,616.32,w,2.11,tint(amber,r(.57,.93)))
    }
  }
  const used=new Set()
  for(const [x,color,intensity,width] of waterfront){
    // A short second strip is occasionally set back from the first,
    // as around the corner of a restaurant's fascia.
    tube(f,x,12.77,616.094,width,2.73,tint(color,.734+intensity*.53))
    if(r()<.47)tube(f,x+width*.37,13.81,616.141,width*.36,.734,tint(color,.897))
    // Mount the main lights on the actual block nearest this stretch
    // of embankment, preserving its yaw, setback and parapet height.
    const rank=p=>abs(p.x-x)+p.row*6.2+(used.has(p)?100:0)
    let best=plots[0]
    for(const plot of plots)if(rank(plot)<rank(best))best=plot
    used.add(best)
    const {p,w,h}=best
    const c=tint(color,.912+intensity*.22)
    const length=min(width,w*.982)
    const side=r()<.5?-1:1
    tube(p,0,h+.49,-6.369,w*.957,3.39,c)
    const floors=floor(h/3.2)
    const low=h-3.2*min(floors-1,floor(r(2,6)))
    tube(p,-w*.461*side,(low+h)*.5,-6.131,2.84,h-low,c)
    if(r()<.56){
      const q=p.child(w*side*.5,0,0,-side*Math.PI*.5)
      tube(q,0,h+.49,-.374,11.92,1.61,c)
    }
    const top=r()<.5?h-3.92:low-.84
    if(top>1.4)tube(p,0,top,-6.16,length,1.19,tint(c,.749))
    for(const sign of [-1,1]){
      wash(p,sign*w*.356,h-2.36,-6.111,w*.204,5.72,tint(color,.807))
    }
    bulb(p,w*.442*side,h+.49,-6.433,4.12,c)
  }
  for(const plot of plots){
    const {p,w,h,row}=plot
    const n=max(3,Math.round(w/3.19))
    const count=max(3,Math.round((h-2.8)/3.17))
    const pitch=(h-2.8)/count
    const occupancy=r(.21,.67)
    for(let j=0;j<count;j++){
      if(r()<.113)continue
      for(let i=0;i<n;i++){
        if(r()>occupancy)continue
        const x=w*((i+.5)/n-.5)
        const y=h-pitch*(j+.517)
        const c=tint(windows[floor(r(0,windows.length))],r(.654,1.067))
        windowLight(p,x,y,-6.123,w/n*r(.451,.803),pitch*r(.436,.698),c)
      }
    }
    if(!row&&!used.has(plot)&&r()<.43){
      tube(p,0,h+.41,-6.364,w*.937,1.32,r()<.6?0xca8e56:0x7990b9)
    }
  }
}
