import {M,rng,sin,cos,tint} from '../math.js'
import {bindPrint} from '../brands/print.js'
import {stove,coalPile} from './salvageCoal.js'
import {folded,crate} from './salvagePaper.js'
import {basket,bin,dustpan,basin} from './salvageYard.js'

// The ordinal is per kind, assigned only to sites which actually fit. No
// two bottle labels or activity groups are reused across the eight corners.
const groups=[folded,stove,basket,bin,dustpan,basin,coalPile,crate]
// Offcuts of raffia beside the broom, bits of twine beside the newspapers,
// splinters by the return crate. The damp end sticks to the paving first.
function loose(f,site,id,r,season){
  const damp=(site.moisture??.5)*[.74,.84,1,.57][season]
  const [x,z,count,size,base]=({
    0:[-.092,-.128,2,.04,0x87744e],
    2:[.157,-.064,6,.048,0xb28b4c],
    3:[.221,-.063,3,.041,0x88603a],
    7:[-.203,.002,4,.056,0x8e734f]
  })[id]??[]
  if(!count)return
  for(let j=0;j<count;j++){
    const a=(id===0?.04:r(-1.02,1.28)),u=x+r(-.024,.016),v=z+r(-.01,.01)
    const len=size*r(.58,1.16),width=r(.0008,.0023),curl=r(.0018,.0069)*(1-damp*.65)
    const pt=(d,e,h)=>site.project(u+d*cos(a)-e*sin(a),v+d*sin(a)+e*cos(a),h)
    const col=tint(base,r(.83,1.2)*(1-.22*damp))
    let left=pt(-len*.5,0,.00039),right=pt(-len*.48,width,.00047)
    // Thin fibre conforms to the stone up to the last lifted tip. Avoid
    // stretching the whole strand diagonally through a worn stone edge.
    for(let k=1;k<=6;k++){
      const t=k/6,d=len*(t-.5),h=.00049+curl*t*t*t
      const offset=-width*sin(t*5.1),size=width*(1.07+.71*sin(t*4.2))
      const a=pt(d,offset,h),b=pt(d+.0008,offset+size,h+.00019)
      f.face(left,a,b,right,M.wood,col,[.71+.19*t,.82+.18*t,1.03,.89])
      left=a;right=b
    }
  }
}
export default function salvage(f,seed,c,site){
  const r=rng(Math.imul(seed,0x85ebca6b)^13099)
  const id=(site.ordinal??(seed>>>0))%groups.length
  const season=c?.season??0
  if(site.signs)bindPrint(f,site.signs)
  f.w.detail(2,()=>groups[id](f,site,r,season))
  f.w.detail(3,()=>loose(f,site,id,r,season))
}
