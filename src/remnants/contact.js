import {abs,blend} from '../math.js'

// A long straight heel can bridge a chipped joint even when both ends sit
// on stone. Follow the lower edge locally, leaving the upper rim rigid.
// Flat paving costs the original single face.
export function heelFace(f,a,b,c,d,ground,m,col,shade,sink=.00038,depth=0){
  // A rolled heel rests across the lip of a narrow joint. Do not let
  // the last millimetre turn vertically down the face of a broken edge.
  if(!depth){
    const stone=ground
    ground=(x,z)=>Math.max(stone(x,z),
      stone(x-.0012,z)-.00028,stone(x+.0012,z)-.00028,
      stone(x,z-.0012)-.00028,stone(x,z+.0012)-.00028)
    const seat=([x,y,z])=>[x,Math.max(y,ground(x,z)-sink),z]
    a=seat(a)
    b=seat(b)
  }
  const length=(a[0]-b[0])**2+(a[2]-b[2])**2
  if(depth<8&&length>.0012**2){
    const p=blend(a,b,.5),y=ground(p[0],p[2])-sink
    let split=abs(y-p[1])>.00047||length>.063**2
    if(!split&&length>.006**2){
      for(const pt of [a,b]){
        const h=ground((p[0]+pt[0])*.5,(p[2]+pt[2])*.5)
        if(abs(h-sink-(p[1]+pt[1])*.5)>.00061){split=true;break}
      }
    }
    if(split){
      p[1]=y
      const top=blend(c,d,.5)
      let left=shade,right=shade
      if(typeof shade!=='number'){
        const [s,t,u,v]=shade,lo=(s+t)*.5,hi=(u+v)*.5
        left=[s,lo,hi,v];right=[lo,t,u,hi]
      }
      heelFace(f,a,p,top,d,ground,m,col,left,sink,depth+1)
      heelFace(f,p,b,c,top,ground,m,col,right,sink,depth+1)
      return
    }
  }
  f.face(a,b,c,d,m,col,shade)
}
