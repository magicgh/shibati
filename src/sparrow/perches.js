import {M, stride, plus, sub, times, blend, dot, unit, cross, min, max, abs, hypot} from '../math.js'

// Find the service wires as built, including their exact sag, thickness and
// angular cross-section. The selected cable segments are straight spans of
// the polygonal cable, not points on an idealised parabola. This is run once
// for the district. It also works on the normalised colour stream after bake.
export function perches(w) {
  const lane=w.landings?.[2]
  if(!lane)return []
  const x=lane.x2,y=lane.y,z=lane.z1
  const sites=[
    [x-4.62,y+3.679,z+.501], [x-3.73,y+3.744,z+.655],
    [x-3.90,y+3.754,lane.z2+.163],
    [x+2.955,y+2.408,z+.324], [x+3.273,y+2.403,z+.324]
  ]
  // A slight rearrangement of the poles or a different sag still yields
  // usable targets. Keep the low pair inside the gap between two awnings.
  const best=sites.map((_,i)=>(i<3?.43:.16)**2)
  const selected=[]
  const count=w.staticCount??w.groups.length
  for(let j=0;j<count;j++){
    const g=w.groups[j]
    if(g.lod!==0||abs(g.x-x)>19||abs(g.z-z)>18)continue
    const b=g.packed,v=b?.xyzuv??g.buffer,c=b?.colors
    if(!v)continue
    const step=b?6:stride,face=step*4
    for(let i=0,j=0;i<=v.length-4*face;i+=face,j+=16){
      if((v[i+(b?5:8)]|0)!==M.plain)continue
      // Aged or re-coloured insulation can be anywhere between tar and ash.
      if(c?(c[j]>99||c[j+1]>99||c[j+2]>99):
        (v[i+9]>.39||v[i+10]>.39||v[i+11]>.39))continue
      if(abs(v[i+2]-z)>5.5||v[i+1]-y<2.1||v[i+1]-y>4.3)continue
      let ring=true
      for(let k=0;k<4&&ring;k++)for(let u=0;u<3;u++){
        if(v[i+k*face+step+u]!==v[i+(k+1)%4*face+u])ring=false
      }
      if(!ring)continue
      const read=k=>[v[k],v[k+1],v[k+2]]
      const a=times(plus(read(i),read(i+2*face)),.5)
      const far=i+3*step
      const d=times(plus(read(far),read(far+2*face)),.5)
      const t=sub(d,a),length=dot(t,t)
      if(length<.04||abs(t[0])<abs(t[2])||t[1]*t[1]>.1296*length)continue
      const edge=.045/Math.sqrt(length)
      for(const [slot,wanted] of sites.entries()){
        const u=max(edge,min(1-edge,dot(sub(wanted,a),t)/length))
        const at=blend(a,d,u),error=sub(wanted,at),r=dot(error,error)
        if(r>=best[slot])continue
        if(slot>=3&&abs(error[0])>.062)continue
        const X=times(unit(t),Math.sign(t[0]))
        const Z=unit(cross(X,[0,1,0])),Y=cross(Z,X)
        const shape=[]
        for(let k=0;k<4;k++){
          const base=i+k*face
          const q=sub(blend(read(base),read(base+step*3),u),at)
          shape.push([dot(q,Y)*1000,dot(q,Z)*1000])
        }
        const radius=hypot(...shape[0])
        if(radius<5||radius>16)continue
        best[slot]=r
        const room=(t[0]>0?1-u:u)*Math.sqrt(length)
        selected[slot]={slot,at,shape,X,Y,Z,room,heading:Math.atan2(Z[0],Z[2])}
      }
      i+=face*3
      j+=16*3
    }
  }
  return selected
}

// The claws follow the faces of the actual cable. A circular section at the
// nominal radius would visibly hover over its flat sides at close range.
export function wireSurface(shape,angle,sign) {
  const y=Math.cos(angle),z=sign*Math.sin(angle)
  let distance=1000
  for(let i=0;i<4;i++){
    const [a,b]=shape[i],[c,d]=shape[(i+1)%4]
    const div=y*(d-b)-z*(c-a)
    const scale=(a*d-b*c)/div
    if(scale>0)distance=min(distance,scale)
  }
  return [y*distance,z*distance*sign]
}
