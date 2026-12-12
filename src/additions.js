import { M } from './math.js'
import { place, pet } from './live/details.js'
import { motion, surface, turn } from './live/parts.js'

// For supported, complete requests replace the empty array below with a
// JSON array, e.g. [{"kind":"fan","spot":0,"color":"#456761","speed":0.8}].
// Available kinds: pug, dog, cat, plant, bench, fan, lanterns, person and escalator. For lanterns
// spot indexes view.spans and count sets how many lamps hang on the cable.
// For arbitrary new code use the comment below and the full project API.
// const p=view.spots[0], f=w.root.child(p.x,p.y,p.z,p.yaw)
// motion(f,[x,y,z], g=>{ /* build in pivot-local metres once */ },
//   ({t,wind,rain,hour,daylight})=>({roll:Math.sin(t*1.2)*wind*.07}))
// Pose keys: pitch, yaw, roll (radians), x, y, z (offsets), light (0..1).
// surface(f,24,16,(u,v)=>[x,y,z,shade],M.cloth,0xa86958,true) wraps u.
// turn(f,[[y0,r0],[y1,r1],...],M.metal,0x725446,32) lathes a profile.
// pet(w,p,"pug",.2) registers a real articulated animal with a turning bias.
export function additions(w, view) {
  place(w, view, [])
  // Place additional street details here.
}
