import {abs,min,max} from '../math.js'

// The leaf shader reads V as its wind lever. At the strongest gust allowed
// by breeze.js, 0.56 sky exposure on the verge gives 79.4 mm of movement
// per unit V along either horizontal axis. Reserve the full swept volume,
// including the hidden corners of an alpha-tested blade.
export function flex(v,dx,dz,points,margin=.001){
  let gap=Infinity
  for(const p of points)gap=min(gap,dx-abs(p[0]),dz-abs(p[2]))
  const limit=max(0,gap-margin)/.0802
  if(v<=limit*.76||!limit)return min(v,limit)
  const room=limit*.24
  return limit-room*room/(v-limit*.76+room)
}

// Curl leaves toward the free side long before the blade hits masonry.
// A smooth shoulder keeps the last few millimetres from flattening into
// a straight line along the edge of a tile.
export function fold(x,edge){
  const band=min(.026,edge*.29)
  const start=edge-band
  const past=abs(x)-start
  return past<=0?x:Math.sign(x)*(edge-band*band/(band+past))
}
