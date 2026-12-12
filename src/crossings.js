import { M, max, min } from './math.js'
import { railing } from './props.js'

// The alleys join the main flights across a steep open slope. Guard only
// exposed spans, leaving every adjoining shop, landing and flight clear.
export function guardCrossings(w,crossings){
  for(const {a,lane,xmin,xmax,dir,behind,front,capWidth,piers} of crossings){
    const stair=lane.stairs.find(r=>r.i===(dir<0?a.i-1:a.i))
    const [left,right]=lane.x<0?[stair,behind]:[behind,stair]
    // Each flight already has 4.4 m of masonry on either side.
    const start=left?max(xmin,left.x2+4.4):xmin
    const end=right?min(xmax,right.x1-4.4):xmax
    const occupied=[]
    const cover=(x,width)=>occupied.push([x-width/2,x+width/2])
    if(front)cover((xmin+xmax)/2,front)
    if(capWidth)cover((a.x1+a.x2)/2,capWidth)
    if(dir<0)for(const x of piers)cover(x,1.97)

    let cursor=start
    function gap(to){
      if(to<=cursor+.02)return
      const width=to-cursor,x=(cursor+to)/2,z=(dir<0?a.z1:a.z2)+dir*.098
      const solid=width<.61||dir<0
      const h=solid?.91:.339
      const g=w.root.child(x,a.y,z)
      g.box(0,h/2-.69,0,width,h+1.32,.18,solid?M.brick:M.block,solid?0x846556:0x777467,.89,4)
      g.box(0,h-.03,0,width+.018,.06,.216,M.concrete,0x888373)
      if(!solid)railing(g,0,h,0,width-.048,.916,a.i%2?0x5e5043:0x47584e)
    }
    for(const [lo,hi] of occupied.sort((a,b)=>a[0]-b[0])){
      gap(min(end,lo))
      cursor=max(cursor,hi)
    }
    gap(end)
  }
}
