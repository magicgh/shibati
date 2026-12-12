import { haircut } from "./humanHair.js"
import { buildFace, blinkLayer } from "./humanFace.js"
import { max, min, TAU, cos, sin, unit, sqrt, PI, sub, cross, abs, uphill, dot, blend, plus, times, M, tint, mix } from "./math.js"

// Elliptic sections with blended normals for bodies, footwear and soft goods.
function rings(f,sections,m,color,n=12,pattern=false){
  const w=f.w
  let prev,ns
  for(let j=0;j<sections.length;j++){
    const [x,y,z,a,b,oc=1]=sections[j]
    let before=sections[max(0,j-1)],after=sections[min(sections.length-1,j+1)]
    const points=[],norms=[]
    for(let i=0;i<=n;i++){
      let u=TAU*i/n,dx=cos(u),dz=sin(u)
      let fold=pattern?.019*cos(7*u+.57*j)+.011*sin(4*u-1.8*j):0
      points.push(f.at(x+dx*a*(1+fold),y+fold*.083,z+dz*b*(1+fold)))
      const slope=-(dx*(after[0]-before[0])+dz*(after[2]-before[2])+dx*dx*(after[3]-before[3])+dz*dz*(after[4]-before[4]))/max(.003,after[1]-before[1])
      norms.push(f.dir(unit([dx*sqrt(b/a),slope,dz*sqrt(a/b)])))
      if(j&&i){
        w.emit(prev[i-1],prev[i],points[i],points[i-1],m,color,
          [before[5]??1,before[5]??1,oc,oc],[(i-1)/n,(before[1]-sections[0][1])*1.46,1/n,(y-before[1])*1.46],
          [ns[i-1],ns[i],norms[i],norms[i-1]])
      }
    }
    prev=points;ns=norms
  }
}
function oval(f,x,y,z,a,b,c,m,col,n=8){
  const sections=[]
  const slices=Math.ceil(n*.5)
  for(let i=0;i<=slices;i++){
    let angle=PI*(i/slices-.5),radius=max(.002,cos(angle))
    sections.push([x,y+b*sin(angle),z,a*radius,c*radius,.82+.18*radius])
  }
  rings(f,sections,m,col,n)
}
function limb(f,from,to,profile,c,seg=7){
  const dir=unit(sub(from,to)),x=unit(cross(dir,abs(dir[2])>.88?uphill:[0,0,1])),z=cross(x,dir)
  const len=sqrt(dot(sub(from,to),sub(from,to)))
  let prev,ns
  for(let i=0;i<profile.length;i++){
    const [pos,r,s,ao=1]=profile[i],p=blend(from,to,pos),sec=[],nm=[]
    for(let k=0;k<=seg;k++){
      let a=TAU*k/seg,d=plus(times(x,cos(a)),times(z,sin(a)))
      const pt=plus(p,plus(times(x,r*cos(a)),times(z,s*sin(a))))
      sec.push(f.at(...pt));nm.push(f.dir(d))
      if(k&&i){
        let pr=profile[i-1],q=pr[3]??1
        f.w.emit(prev[k-1],prev[k],sec[k],sec[k-1],M.cloth,c,[q,q,ao,ao],[(k-1)/seg,pr[0]*len,1/seg,(pos-pr[0])*len],[ns[k-1],ns[k],nm[k],nm[k-1]])
      }
    }
    prev=sec;ns=nm
  }
}
// A continuous surface with a wrapped seam. Each point may have its own
// occlusion value. Compute normals from the actual contours at each section.
function surface(f,rows,n,point,material,color){
  const points=[],normals=[]
  for(let j=0;j<rows;j++){
    const row=[]
    for(let i=0;i<n;i++)row.push(point(j,TAU*i/n))
    points.push(row)
  }
  for(let j=0;j<rows;j++){
    const row=[]
    for(let i=0;i<n;i++){
      const u=sub(points[j][(i+1)%n],points[j][(i+n-1)%n])
      const v=sub(points[min(rows-1,j+1)][i],points[max(0,j-1)][i])
      row.push(f.dir(unit(cross(v,u))))
    }
    normals.push(row)
  }
  for(let j=1;j<rows;j++)for(let i=0;i<n;i++){
    const next=(i+1)%n
    const corners=[points[j-1][i],points[j-1][next],points[j][next],points[j][i]]
    const pigment=typeof color==='function'?color(corners[0],corners[2]):color
    f.w.emit(...corners.map(p=>f.at(...p)),material,pigment,corners.map(p=>p[3]??1),
      [i/n,(j-1)/(rows-1),1/n,1/(rows-1)],
      [normals[j-1][i],normals[j-1][next],normals[j][next],normals[j][i]])
  }
}
function line(f,points,r,material,color,n=4,width=r){
  for(let i=1;i<points.length;i++)
    f.bar(points[i-1],points[i],mix(r,width,(i-1)/(points.length-1)),material,color,n,mix(r,width,i/(points.length-1)))
}
function eyelids(f,p,closed=0){
  blinkLayer(f,p,closed)
}
function portrait(f,person,close,lod=close?0:1){
  const head=buildFace(f,person,lod)
  haircut(f,person,lod,head)
}
function carryBag(f,x,y,z,c,detail=1){
  rings(f,[[x,y-.219,z,.01,.035,.68],[x,y-.208,z,.062,.108,.82],
    [x,y-.144,z,.084,.134,.96],[x,y-.06,z,.076,.134],
    [x,y+.011,z,.059,.124],[x,y+.019,z,.061,.123,.86],
    [x,y+.0195,z,.038,.104,.43],[x,y+.02,z,.002,.003,.29]],
    M.cloth,c,detail===0?12:8,true)
  for(const sign of [-1,1]){
    line(f,[[x+sign*.052,y,z-.089],[x+sign*.011,y+.151,z-.043],
      [x+sign*.011,y+.153,z+.044],[x+sign*.052,y,z+.089]],.008,M.cloth,tint(c,.86),4)
  }
}
export { rings, oval, limb, portrait, carryBag, surface, line, eyelids }
