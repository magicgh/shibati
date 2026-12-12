import { M, PI, sin, cos, abs, sqrt, mix, smooth, max, unit, rng } from '../math.js'
import { grid, thread, front, spot, tone, oval } from '../animalMesh.js'
import { faceAt, eyeX } from './skin.js'

function one(f,lod,s,closed,night){
  const center=s*eyeX,upper=s<0?10.18:9.62,lower=s<0?9.31:9.04
  const width=12.187
  const base=(u,v,extra=0)=>{
    const t=u*2-1,d=t*width,b=sin(PI*u)**.631
    const x=center+s*d
    const y0=.188-.818*t+s*.24-.64*b*t
    const a=y0+b*mix(upper,-2.43,closed),z=y0-b*mix(lower,2.43,closed)
    const y=mix(z,a,v)
    const dx=d+.11,dy=y-.12
    const radius=sqrt(max(1,14.25**2-dx*dx-dy*dy))
    const h=63.42+radius-.451*d-.174*dy+extra
    return [x,y,max(h,faceAt(x,y,.83+extra)[2])]
  }
  const n=[31,17,8][lod]
  grid(f,n,[22,11,6][lod],M.plain,0x261d15,(u,v)=>{
    const p=base(u,v)
    const dx=p[0]-center+.458*s,dy=p[1]-.23
    const r=sqrt(dx*dx+dy*dy)
    const a=Math.atan2(dy,dx)
    const fibre=.11*sin(a*28.1+.24*sin(r))+.08*cos(a*37+r*.21)
    const radial=smooth(8.08,10.02,r)
    let color=tone(0x201612,0x6e4d31,.429-.04*dy+fibre)
    color=tone(color,0x18191c,radial)
    color=tone(color,0x09090c,smooth(night?8.542:7.381,night?7.316:6.175,r))
    // Diffuse cool skylight high on the cornea, dark reflections at the lid.
    const streak=dy-.079*dx+.031*dx*dx
    const reflected=spot(dx+2.81,streak-3.08,6.219,2.041)*.609+
      spot(dx-1.52,dy+4.911,7.142,1.428)*.148
    color=tone(color,0x839aa7,reflected*(night?.44:1))
    color=tone(color,0x633935,smooth(9.76,12.3,r)*.443)
    color=tone(color,0x121011,.29*smooth(.23,.49,abs(v-.5))+.4*closed)
    const normal=unit([dx*.065+.28*s,dy*.069+.14,1])
    return [...p,1.07-.24*smooth(.36,1,v),color,normal]
  },false,front)
  for(let upper of [0,1]){
    const side=upper?1:-1
    // Fold the outer rim over the eye. The outer contour has a fixed anchor
    // during blinking while the inner rim follows the exposed corneal arc.
    const point=(u,v)=>{
      const lip=base(u,upper,.16)
      const t=2*u-1,b=sin(PI*u)**.702
      const x=lip[0]+v*t*4.202*s
      const y=mix(lip[1],.52-1.12*t+side*(13.9*b+1.33),v)
      const z=faceAt(x,y,-1.22)[2]
      return [x,y,mix(lip[2],z,v)+1.759*sin(PI*v)]
    }
    grid(f,n,lod?3:6,M.hair,0x382923,(u,v)=>{
      const a=point(u,v)
      const skin=tone(0x1c191b,0x4d4543,smooth(.07,.489,v))
      const c=tone(skin,0x261f20,smooth(.382,.861,v))
      return [...a,.933+.27*sin(v*PI),c]
    },false,front)
    const edge=Array.from({length:n+1},(_,k)=>point(k/n,0))
    thread(f,edge,.381,upper?.721:.487,0x181518)
    if(upper&&lod===0){
      const r=rng(s*1221+7954)
      for(let j=0;j<27;j++){
        const u=r(.316,.884),p=point(u,.091),d=r(.917,2.419)
        const q=[p[0]+s*.884,p[1]+d*.613,p[2]+d*.519]
        const t=[p[0]+s*1.511,p[1]+d,p[2]+d*.73]
        thread(f,[p,q,t],.134,.046,0x231f1d)
      }
    }
    if(!upper&&lod===0){
      const line=Array.from({length:13},(_,k)=>point(.27+k*.042,.136))
      thread(f,line,.176,.082,0x88756e)
    }
  }
  if(lod<2){
    const scale=mix(1,.001,closed)
    for(const [dx,v,w,h,c] of [[-3.17,.642,.973,1.232,0xe5f2f9],[-1.58,.667,.379,.956,0xc1c4bb],[1.06,.699,.431,.622,0xb4a793],[-4.512,.428,.21,.476,0x796d5d]]){
      const p=base(.5+dx*s/(width*2),v,.41)
      oval(f,p,[w*scale,h*scale,.31*scale],c,lod?5:7,M.night,1)
    }
  }
}

export function eyes(f,lod,closed,night){
  one(f,lod,-1,closed,night)
  one(f,lod,1,closed,night)
}
