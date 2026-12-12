import { M, PI, sin, cos, abs, sqrt, mix, smooth, max, unit } from '../math.js'
import { grid, thread, front, spot, tone, oval } from '../animalMesh.js'
import { faceAt, eyeX } from './skin.js'

function one(f,lod,s,closed,night){
  const center=s*eyeX,upper=s<0?9.33:8.67,lower=s<0?7.67:7.54
  const width=11.36
  const base=(u,v,extra=0)=>{
    const t=u*2-1,d=t*width,b=sin(PI*u)**.631
    const x=center+s*d
    const y0=.44-.94*t+s*.24
    const a=y0+b*mix(upper,-2.43,closed),z=y0-b*mix(lower,2.43,closed)
    const y=mix(z,a,v)
    const dx=d+.11,dy=y-.12
    const radius=sqrt(max(1,13.38**2-dx*dx-dy*dy))
    const h=68.24+radius-.42*d-.24*dy+extra
    return [x,y,max(h,faceAt(x,y,.83+extra)[2])]
  }
  const n=[25,14,8][lod]
  grid(f,n,[15,8,5][lod],M.plain,0x261d15,(u,v)=>{
    const p=base(u,v)
    const dx=p[0]-center-.13*s,dy=p[1]-.73
    const r=sqrt(dx*dx+dy*dy)
    const a=Math.atan2(dy,dx)
    const fibre=.11*sin(a*28.1+.24*sin(r))+.08*cos(a*37+r*.21)
    const radial=smooth(5.4,8.63,r)
    let color=tone(0x35231c,0x84543a,.64-.047*dy+fibre)
    color=tone(color,0x211c1c,radial)
    color=tone(color,0x100e12,smooth((night?7.15:5.9)+.15,night?6.43:5.11,r))
    // Diffuse cool skylight high on the cornea, dark reflections at the lid.
    const reflected=spot(dx+2.09,dy-3.24,7.47,2.46)*.41+
      spot(dx+3.32,dy-.1,4.94,2.9)*.127
    color=tone(color,0x758ca1,reflected)
    color=tone(color,0x37201c,smooth(8.13,11.11,r)*.42)
    color=tone(color,0x121011,.29*smooth(.23,.49,abs(v-.5))+.4*closed)
    const normal=unit([dx*.065+.31*s,dy*.069+.14,1])
    return [...p,1.07-.24*smooth(.36,1,v),color,normal]
  },false,front)
  for(let upper of [0,1]){
    const side=upper?1:-1
    // Fold the outer rim over the eye. The outer contour has a fixed anchor
    // during blinking while the inner rim follows the exposed corneal arc.
    const point=(u,v)=>{
      const lip=base(u,upper,.16)
      const t=2*u-1,b=sin(PI*u)**.702
      const x=lip[0]+v*t*4.22*s
      const y=mix(lip[1],.52-1.12*t+side*(13.9*b+1.33),v)
      const z=faceAt(x,y,-1.22)[2]
      return [x,y,mix(lip[2],z,v)+2.86*sin(PI*v)]
    }
    grid(f,n,lod?3:6,M.hair,0x382923,(u,v)=>{
      const a=point(u,v)
      const skin=tone(0x171316,0x514133,smooth(.14,.69,v))
      const c=tone(skin,0x262123,smooth(.41,.928,v))
      return [...a,.933+.27*sin(v*PI),c]
    },false,front)
    const edge=Array.from({length:n+1},(_,k)=>point(k/n,0))
    thread(f,edge,.59,upper?.953:.671,0x151114)
    if(!upper&&lod===0){
      const line=Array.from({length:13},(_,k)=>point(.27+k*.042,.136))
      thread(f,line,.176,.082,0x88756e)
    }
  }
  if(lod<2){
    const scale=mix(1,.001,closed)
    for(const [dx,v,w,h,c] of [[-2.6,.671,1.06,1.31,0xc9ced1],[1.16,.72,.57,.66,0xc1c4bb],[-4.52,.452,.33,.56,0x796d5d]]){
      const p=base(.5+dx*s/(width*2),v,.41)
      oval(f,p,[w*scale,h*scale,.31*scale],c,lod?5:7,M.night,1)
    }
  }
}

export function eyes(f,lod,closed,night){
  one(f,lod,-1,closed,night)
  one(f,lod,1,closed,night)
}
