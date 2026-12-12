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
    0:[-.092,-.128,2,.05,0x87744e],
    2:[.157,-.064,6,.065,0xb28b4c],
    3:[.221,-.063,3,.041,0x88603a],
    7:[-.203,.002,4,.056,0x8e734f]
  })[id]??[]
  if(!count)return
  for(let j=0;j<count;j++){
    const a=(id===0?.04:r(-1.02,1.28)),u=x+r(-.024,.016),v=z+r(-.01,.01)
    const len=size*r(.58,1.16),width=r(.001,.0036),curl=r(.002,.009)*(1-damp*.65)
    const pt=(d,e,h)=>site.project(u+d*cos(a)-e*sin(a),v+d*sin(a)+e*cos(a),h)
    const l=pt(-len*.5,0,.0008),b=pt(-len*.42,width,.0009)
    const m=pt(.008,-width,.0014),n=pt(.007,width*.73,.0019)
    const far=pt(len*.5,width*.49,curl),tip=pt(len*.54,width*.71,curl+.00062)
    const col=tint(base,r(.83,1.2)*(1-.22*damp))
    f.face(l,m,n,b,M.wood,col,[.75,.94,1,.87])
    f.face(m,far,tip,n,M.wood,col,[.91,1.1,1.09,.93])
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
