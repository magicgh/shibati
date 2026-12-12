import { M, TAU, PI, cos, sin, smooth, rng, tint } from '../math.js'
import { motion, surface, turn } from './parts.js'

function silk(f,radius,col,seed){
  const r=rng(seed),k=radius,gold=0xb7863e
  const profile=(u,v)=>{
    const a=u*TAU
    const b=PI*(.103+v*.794)
    const rad=k*Math.sin(b)**.77*(1+.021*cos(16*a)+.007*cos(a*8+v*5))
    const pleat=.994-.011*sin(32*PI*v)
    return [sin(a)*rad*pleat,-.252-.88*k*cos(b),cos(a)*rad*pleat,
      (.86+.064*cos(a*16)+.066*cos(16*TAU*v))*(.76+.27*sin(v*PI))]
  }
  surface(f,48,24,profile,M.cloth,(u,v)=>tint(col,.91+.1*sin(TAU*16*v+.16)+.034*cos(4*TAU*u)),true)
  for(let i=0;i<8;i++)for(let j=0;j<9;j++){
    const a=profile(i/8,j/9).slice(0,3),b=profile(i/8,(j+1)/9).slice(0,3)
    f.bar(a,b,.0021,M.cloth,0xca6637,3)
  }
  const end=k*.85
  for(const s of [-1,1]){
    const y=-.252+s*end
    turn(f,[[y-.026,.06],[y-.023,.087],[y-.017,.088],[y-.013,.08],[y+.012,.08],
      [y+.017,.084],[y+.021,.077],[y+.024,.013]],M.metal,(u,v)=>v>.45?gold:0x826027,20)
    for(let i=0;i<12;i++){
      const a=TAU*i/12
      const g=f.child(.081*sin(a),y,.081*cos(a),a)
      g.bar([-.009,-.004,0],[0,.006,.002],.0018,M.metal,0xe5bf75,3)
      g.bar([.009,-.004,0],[0,.006,.002],.0018,M.metal,0xe5bf75,3)
    }
  }
  f.bar([0,0,0],[0,-.251+end,0],.0037,M.metal,0x443426,6)
  f.bar([0,-.252-end,0],[0,-.319-end,0],.014,M.cloth,col,9,.009,true)
  for(let j=0;j<22;j++){
    const a=r(0,TAU),x=r(.004,.021)*cos(a),z=r(.005,.021)*sin(a)
    f.bar([x*.32,-.312-end,z*.32],[x,-.39-end-r(.018,.044),z],.003,M.cloth,
      tint(j%8?col:gold,r(.66,1.09)),3,.0012)
  }
}

export function lanterns(w,span,count,color,speed=1){
  if(!span)throw Error('position')
  const {width,y,z,x,yaw}=span
  const f=w.root.child(x,y,z,yaw)
  const r=rng(28174),drop=.174+.029*width
  const rail=u=>[(u-.5)*width,.094*u-4*drop*u*(1-u),0]
  f.wire(rail(0),rail(1),drop,.0064,0x463227,32)
  for(const sign of [-1,1]){
    const dx=sign*width*.5,h=sign===1?.094:0
    f.bar([dx,h,0],[dx+sign*.4,h+.08,0],.015,M.metal,0x695545,8)
    f.bar([dx,h,0],[dx+sign*.25,h-.27,0],.009,M.metal,0x4f4334,6)
    if(Number.isFinite(span.feet)){
      const floor=span.feet-y
      f.barrier(dx,0,.086,.086)
      f.bar([dx,floor,0],[dx,h+.058,0],.028,M.metal,0x65533f,10,.018,true)
      f.bar([dx,floor-.015,0],[dx,floor+.13,0],.064,M.metal,0x584136,10,.037,true)
    }
  }
  count=Math.min(count,Math.max(1,Math.floor(width/.516)))
  for(let i=0;i<count;i++){
    const u=(i+.5)/count,offset=r(.0,.026)
    const root=rail(u),pin=[root[0],root[1]-.018-offset,root[2]]
    f.bar(root,pin,.004,M.metal,0x453930,5)
    const phase=r(0,TAU),frequency=r(1.84,2.31)*speed
    const k=r(.175,.205),tone=tint(color,r(.887,1.04))
    motion(f,pin,g=>silk(g,k,tone,17001+i),({t,wind,daylight})=>{
      const a=t*frequency+phase
      return {yaw:.12*sin(.52*a)+phase,roll:wind*(.077*sin(a)+.013*cos(2*a)),
        pitch:wind*(.051*cos(.93*a)+.028),light:1-smooth(.21,.78,daylight)}
    })
    const p=f.at(pin[0],pin[1]-.26,0)
    ;(w.festoon??=[]).push(p)
  }
}
