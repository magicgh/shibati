import { M, PI, sin, cos, tint, blend, min, rng, clamp } from '../math.js'
import { joint } from './ivyWall.js'

// A small fan of damp-rock fronds, growing in a separate mortar course
// from the fig. Rachis, petioles and veins share wind weights at each node.
export function wallFern(f,site,seed,season,x,y,moisture){
  const r=rng(seed^0x126ac6)
  const W=site.width*.5,H=site.height
  if(W<.31||H<.67||moisture<.35||r()>.24+.68*moisture)return
  const side=x<0?1:-1
  const u=side*r(.53,.7)*W
  const v=joint((y>H*.5?.26:.65)*H,H,site)
  if(v<.047||v>H-.147)return
  const root=[u,v,0]
  const n=Math.floor(r(2.8,4.7))
  const vigor=[.72,.98,1,.88][season]
  const size=min(H-v-.024,.173,W*.48)
  const green=[0x69743d,0x87a941,0x6e9943,0x8b8e3a][season]
  const jaw=([a,b,z])=>min(.34,.93*(-z)/.0802,.93*(.095+z)/.0802,.93*(W-Math.abs(a))/.0802)
  const edge=([a,b,z],w)=>[[a-w,b,z],[a+w,b,z]]
  const segment=(a,b,r0,r1,j,k,col)=>{
    const [l,u]=edge(a,r0),[g,h]=edge(b,r1)
    f.face(l,u,h,g,M.leaf,col,[.73,.85,1.19,.93],[.492,j,.016,k-j])
  }
  for(let i=0;i<n;i++){
    const t=i/(n-1),a=(t-.5)*1.91-.4*side+r(-.153,.132)
    const pale=i===1&&season===1,dried=i===0&&season===0
    const col=tint(dried?0x926336:pale?0xb6c555:green,r(.81,1.16))
    const stalk=dried?0x8a6230:0x73633e
    const span=size*(.53+.43*sin(t*PI))*vigor*r(.79,1.13)
    const depth=r(.048,.075),lean=r(-.31,.32),angle=sin(a)
    const at=t=>[clamp(u+span*(angle*t+lean*t*t),-W+.032,W-.032),
      v+span*(t*cos(a)-.242*t*t),-depth*sin(t*1.8)]
    let last=root,weight=0
    for(let j=1;j<=6;j++){
      const unit=j/6
      const point=at(unit)
      const wind=clamp(jaw(point),0,.19*unit)
      segment(last,point,.00114-unit*.00057,.00104-unit*.00057,weight,wind,stalk)
      if(j>1)for(const s of [-1,1]){
        if(r()<.131)continue
        const origin=blend(last,point,s<0?.57:1)
        const amount=s<0?.43*weight+.57*wind:wind
        const lateral=span*(.25-.146*unit)*r(.79,1.2)
        const vecX=s*cos(a)+.71*angle,vecY=.51*cos(a)-s*angle*.59
        const width=lateral*r(.12,.26),bend=r(-.008,.007)
        const web=(step,off)=>{
          const slope=lateral*step,breadth=off*width
          return [clamp(origin[0]+slope*vecX-breadth*vecY,-W+.018,W-.018),
            clamp(origin[1]+slope*vecY+breadth*vecX,.021,H-.012),
            clamp(origin[2]+bend*step-Math.abs(breadth)*.37,-.079,-.014)]
        }
        const left=web(.48,-1),right=web(.39,1),tip=web(1,0)
        const flex=min(.19,jaw(tip),jaw(left),jaw(right))
        const c=tint(col,r(.78,1.29))
        f.face(origin,left,tip,right,M.leaf,c,[.63,1.25,1.34,.94],
          [.48,amount,.389,flex,.48,flex,.59,flex])
      }
      last=point;weight=wind
    }
  }
}
