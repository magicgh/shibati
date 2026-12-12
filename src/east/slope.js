import { M, min, max, rng, tint } from '../math.js'
import { near, outside, surfaceHeight } from '../terrain.js'

// A street raised on rubble still has ground on the other side of its
// wall. A single inclined plane under the whole city is several metres
// lower here. Bridge that space with an uneven shoulder on every run.
// Measure adjacent roads too, so a lower alley can never be buried.
function bank(w,net,e,r){
  const f=w.root.child(e.x,e.y,e.z,e.angle)
  const {width,fall}=e
  const q=e.corner?net.stations[e.ref]:null
  const offset=q?Math.sqrt(q.r*q.r-.25*width*width):0
  const n=Math.max(1,Math.ceil(width/1.59))
  const colour=tint(0x58583e,r(.73,1.21))
  const depths=[-.012,.413,1.709,3.677]
  let last
  for(let k=0;k<=n;k++){
    const u=k/n-.5
    const line=depths.map((v,j)=>{
      const spread=q?width*max(1,1+v/offset):width
      const x=spread*u
      const t=f.at(x,0,v)
      let h=-fall*u-(j===0?.061:.104+v*r(.064,.156))
      if(j)for(const p of near(w.patches,t[0],t[2])){
        if(outside(p,t[0],t[2])<=.52){
          h=min(h,surfaceHeight(p,t[0],t[2],true)-e.y-.43)
        }
      }
      return [x,h,v]
    })
    if(last){
      for(let j=1;j<line.length;j++){
        const s=j===1?.69:j===2?.91:.83
        const c=tint(colour,r(.87,1.132))
        f.face(last[j-1],line[j-1],line[j],last[j],M.render,c,[s*.78,s*.74,s,.91*s])
      }
      const a=last.at(-1),b=line.at(-1)
      f.face([a[0],-9,a[2]],[b[0],-9,b[2]],b,a,M.block,0x5a584c,[.49,.5,.67,.75])
    }
    if(k===0||k===n)for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j]
      f.face([a[0],-8.11,a[2]],[b[0],-8.11,b[2]],b,a,M.block,0x5e5947,.62)
    }
    last=line
  }
}

export function slope(w,net){
  const r=rng(157796)
  for(const e of net.edges){
    if(e.plinth||e.flush||e.mouth||e.width<.01)continue
    bank(w,net,e,r)
  }
}
