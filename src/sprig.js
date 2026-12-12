import { rng, TAU, PI, sin, cos, plus, times, unit, sub, cross, blend, tint } from './math.js'

// Local geometry of a fig spray. The branch frame is instanced at the end of
// each bough. Root and midrib positions survive into the vertex shader so that
// growth, wind and gravity deform real leaves from the petiole outwards.
export function figModel(variant) {
  const rand=rng(849712+variant*72141)
  const p=[],n=[],uv=[],roots=[],colors=[],indices=[]
  let count=0
  function point(q,normal,c,u,v,root,mark){
    p.push(...q)
    n.push(...normal)
    roots.push(...root)
    uv.push(u,v,mark)
    colors.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
    return count++
  }
  function stick(a,b,r0,r1,c){
    const axis=unit(sub(b,a)),I=unit(cross(axis,[0,0,1])),J=cross(axis,I)
    const base=count
    for(let i=0;i<3;i++){
      const t=i*TAU/3
      const N=plus(times(I,cos(t)),times(J,sin(t)))
      point(plus(a,times(N,r0)),N,c,0,0,a,-1)
      point(plus(b,times(N,r1)),N,c,1,0,b,-1)
      const u=base+2*i,v=base+2*((i+1)%3)
      indices.push(u,v,v+1,u,v+1,u+1)
    }
  }
  let leaves=0
  function blade(root,yaw,rise) {
    const len=rand(.112,.194),width=rand(.195,.311)*len
    const twist=rand(-.62,.62),droop=len*rand(.115,.38)
    const c=tint([0x567233,0x466435,0x849044,0x657f43,0x3f652f,0x486132][leaves++%6],rand(.81,1.11))
    const D=unit([cos(yaw),rise,sin(yaw)])
    const right=[-sin(yaw),0,cos(yaw)]
    const up=cross(right,D)
    const I=unit(plus(right,times(up,twist))),N=cross(I,D)
    const mark=rand(.001,.999)
    let last
    for(let k=0;k<=4;k++) {
      const t=[0,.225,.49,.765,1][k]
      const span=[.017,.88,1,.68,.009][k]*width
      const R=plus(plus(root,times(D,len*t)),[0,-droop*t*t,0])
      const mid=plus(R,times(I,sin(t*PI)*len*.019))
      const j=count
      for(let s=-1;s<=1;s++){
        const v=plus(mid,plus(times(I,s*span),times(N,-Math.abs(s)*span*.215+s*span*t*.175)))
        const normal=unit(plus(N,plus(times(I,s*.35-t*.18),times(D,t*droop*1.8/len))))
        point(v,normal,tint(c,.78+.23*t-.026*s),.5+.491*s,.012+t*.973,root,mark)
      }
      if(k)for(let i=0;i<2;i++){
        const a=last+i,b=j+i
        if(k>1)indices.push(a,a+1,b+1)
        if(k<4)indices.push(a,b+1,b)
      }
      last=j
    }
  }

  const wood=0x574934
  let trunk=[0,0,0]
  const phase=rand(-1.6,1.6),direction=rand(.11,.29)
  for(let i=0;i<9;i++){
    const t=(i+1)/9
    const start=[1.167*t,sin(t*3.4)*direction-.096*t,sin(phase+t*4.7)*.134]
    stick(trunk,start,.026-.021*t,.024-.02*t,wood)
    trunk=start
    let last=start
    const yaw=(i%2?-1:1)*rand(.57,1.74)
    const spread=rand(.36,.76)*(.94-.42*t)
    const y=rand(-.36,.5)
    const r0=rand(.008,.012)
    for(let j=0;j<5;j++){
      const h=(j+1)/5
      const a=yaw+sin(h*3.32+phase)*.21
      const b=plus(start,[h*spread*cos(a),h*y+.068*sin(4*h),h*spread*sin(a)])
      stick(last,b,r0*(1.16-h*.88),r0*(1-h*.88),tint(wood,1+.27*h))
      last=b
      for(const sign of [-1,1]){
        const theta=a+sign*rand(.69,1.42)
        const tip=plus(b,[cos(theta)*.049,rand(-.057,.041),sin(theta)*.049])
        stick(b,tip,.0027,.0018,0x736a35)
        blade(tip,theta,rand(-.41,.75))
      }
      if(j===4)blade(b,a,rand(.25,.71))
    }
  }
  return {positions:new Float32Array(p), normals:new Float32Array(n),
    uv:new Float32Array(uv),roots:new Float32Array(roots),colors:new Float32Array(colors),
    index:new Uint16Array(indices),leaves}
}
