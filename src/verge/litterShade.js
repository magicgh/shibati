import {M} from '../math.js'

// Narrow crevice under the object. Only the outermost millimetre or two
// shows below a resting edge. The darker centre never becomes a flat decal.
export function crease(f,p,x,z,rx,rz){
  const rim=[[-.98,-.31],[-.42,-.98],[.76,-.91],[1.04,.33],[.45,.94],[-.73,.85]]
  const points=rim.map(([a,b])=>p(x+a*rx,z+b*rz,.36))
  const mid=p(x,z,.34)
  for(let j=0;j<rim.length;j++){
    const a=points[j],b=points[(j+1)%points.length]
    f.face(mid,a,b,b,M.stone,0x615d54,[.23,.71,.69,.69])
  }
}
