import {M, PI, sin, cos, mix, rng, tint} from '../../math.js'
import {polygon} from '../../terrain.js'
import {printUV} from './ink.js'

const frame=0x5f493c
// The old sign hangs at a slight forward pitch and pitches down to the
// right. Angle the return, fasteners and lettering in the same plane.
function board(f,w,front){
  const p=(u,v,z=0)=>[w*(u-.5),v*.631-.095*u,-v*.112+z]
  const skin=(z,m,col,uv,shade)=>f.face(p(0,0,z),p(1,0,z),p(1,1,z),p(0,1,z),m,col,shade,uv)
  if(front)skin(0,M.sign,0xffffff,printUV(f.w,'name'),[.98,1,.9,.82])
  else skin(0,M.metal,0xa26946,undefined,.8)
  skin(.073,M.metal,0x654232,undefined,.74)
  for(const q of [0,1]){
    f.face(p(q,0),p(q,0,.073),p(q,1,.073),p(q,1),M.metal,0x712d20)
    f.face(p(0,q),p(1,q),p(1,q,.073),p(0,q,.073),M.metal,0x6f3424,.84)
  }
  // Carry the signs into the concrete lintel even in the far silhouette.
  for(const a of [.057,.947])
    f.bar(p(a,.98,.045),[(a-.5)*w,.775,.181],.014,M.metal,frame,3)
  f.w.detail(1,()=>{
    for(const a of [.057,.947]){
      f.bar(p(a,.14,.061),[(a-.5)*w,.48,.181],.012,M.metal,frame,4)
    }
    if(front){
      for(const u of [.464,.519]){
        const foot=p(u-.004,-.043,-.009)
        f.bar(p(u,1.135,-.015),foot,.005,M.plain,0x392e23,3)
        f.wire(foot,p(u,.13,.091),.083,.005,0x433329,4)
      }
    }else{
      // Faded paint and bolt holes on the short return. The photograph
      // does not resolve surviving letters, so leave this face illegible.
      const r=rng(838)
      for(const t of [.043,.953])
        f.face(p(.018,t,-.002),p(.982,t,-.002),p(.982,t+.016,-.002),p(.018,t+.016,-.002),M.wood,0x955736,.86)
      for(const t of [.037,.965])for(const v of [.086,.919])
        f.bar(p(t,v,.001),p(t,v,-.009),.011,M.metal,0x75533d,6,.009,'end')
      for(let i=0;i<51;i++){
        const x=r(.019,.957),y=r(.021,.832),w=r(.005,.021),k=-.00183-.000016*i
        f.face(p(x,y,k),p(x+w,y+.007,k),p(x+w*.7,y+r(.015,.136),k),p(x,y+.033,k),M.peel,
          i%5?0xa16d50:0xb78966,.84)
      }
    }
  })
}

function strip(f,l,b,reach,high,low,cloth,seed){
  const r=rng(seed)
  const length=b-l,beam=.023
  const count=Math.round(length/.918)
  // Every purlin lifts a short rib. Bias the loose edge down where it
  // catches runoff. Keep the load-bearing member inside the fabric.
  const warp=u=>.013*sin(7.1*u)+.008*cos(17*u)
  const drape=u=>-.027*sin(PI*u*count)**2
  const at=(u,v,dy=0,dz=0)=>{
    const sag=v*drape(u)+.82*drape(u)*sin(v*PI)
    const y=mix(high,low,v)+sag+v*warp(u)-.022*sin(v*PI)
    return [mix(l,b,u),y+dy,-reach*v+.011*sin(u*42)*v+dz]
  }
  const n=count*4
  // Match the interpolated roof edge exactly, even where the scalloped hem
  // has more subdivisions than the main cloth.
  const lip=(u,dy,dz)=>{
    const j=Math.min(n-1,Math.floor(u*n))
    const a=at(j/n,1,dy,dz),b=at((j+1)/n,1,dy,dz)
    return a.map((v,i)=>mix(v,b[i],u*n-j))
  }
  const cover=polygon(f.footprint((l+b)/2,-reach/2,length,reach))
  const roofs=f.w.shelters??=[]
  roofs.push({...cover,y:f.y+high,edge:[f.at(...lip(.011,-.149,-.01)),f.at(...lip(.989,-.149,-.01))]})
  for(let i=0;i<n;i++){
    const a=i/n,c=(i+1)/n
    f.face(at(a,1),at(c,1),at(c,0),at(a,0),M.cloth,tint(cloth,r(.966,1.04)),[.95,.9,.7,.76],[length*a,.01,length/n,reach])
    f.face(at(a,1,-.094),at(c,1,-.094),at(c,1),at(a,1),M.cloth,0x405365,[.72,.75,.92,.86])
  }
  f.w.detail(1,()=>{
    const fringe=Math.round(length/.127)
    for(let i=0;i<fringe;i++){
      const h=r(.052,.098),a=i/fringe,c=(i+1)/fringe
      const y=k=>-.094-h*sin(PI*k)**.76
      for(let j=0;j<4;j++){
        const u=j/4,v=(j+1)/4
        const one=(t,h)=>lip(mix(a,c,t),h,.006*sin(t*PI))
        f.face(one(u,y(u)),one(v,y(v)),one(v,-.092),one(u,-.092),M.cloth,0x41546a,.91)
      }
    }
    for(let i=0;i<=count;i++){
      const u=mix(.007,.993,i/count)
      const end=at(u,1,-.044,.027)
      f.bar(at(u,0,-.049,.009),end,beam,M.metal,frame,4)
      f.bar(at(u,0,-.279,.012),end,.017,M.metal,0x524439,4)
      f.bar(at(u,0,-.31,.01),at(u,0,-.021,.01),.021,M.metal,frame,4)
    }
    for(let i=0;i<n;i++)
      f.bar(at(i/n,1,-.054,.016),at((i+1)/n,1,-.054,.016),.014,M.metal,frame,3)
  })
  f.w.detail(2,()=>{
    for(let i=1;i<count;i++){
      const t=i/count
      f.face(at(t,1,.003),at(t+.009,1,.003),at(t+.009,0,.003),at(t,0,.003),M.cloth,tint(cloth,.89))
    }
    for(let i=0;i<n;i++){
      const a=i/n,c=(i+1)/n
      f.face(at(a,1,-.098,-.0021),at(c,1,-.098,-.0021),at(c,1,-.08,-.0021),at(a,1,-.08,-.0021),M.cloth,0x778283)
    }
  })
}

// A loose dun tarpaulin draped around the blue canvas at the corner.
// Six changes in direction trace the weighted hem. A diagonal
// tension fold runs from the high point over the pole to the low tie.
function corner(f){
  const anchors=[
    [[-.224,3.034,.857],[-.411,2.824,.798]],
    [[-.201,3.12,.278],[-.407,2.76,-.092]],
    [[-.155,3.194,-.041],[-.342,2.54,-.667]],
    [[.077,3.166,-.173],[-.077,2.417,-.9]],
    [[.208,3.084,-.403],[.161,2.535,-.919]],
    [[.415,3.003,-.626],[.408,2.825,-.867]]
  ]
  function at(i,t,h,hem=0){
    const [a,b]=anchors[i],[c,d]=anchors[i+1]
    const k=sin(PI*t),relax=k*h
    const p=a.map((x,j)=>mix(mix(x,c[j],t),mix(b[j],d[j],t),h))
    // Rotate the fold with the cloth, keeping both sides of every seam together.
    const angle=(i+t)*PI/(2*(anchors.length-1))
    const pinch=sin(PI*h)*(.015+.067*cos(2*PI*(t+i)+3.4*h))
    return [p[0]+pinch*(.15+.6*cos(angle)),p[1]-.014*relax-.119*sin(PI*h)*k+hem,
      p[2]+pinch*(.17+.81*sin(angle))]
  }
  for(let i=0;i<anchors.length-1;i++){
    for(let j=0;j<4;j++){
      const a=j/4,b=(j+1)/4
      for(let v=0;v<3;v++){
        const u=v/3,w=(v+1)/3
        f.face(at(i,a,w),at(i,b,w),at(i,b,u),at(i,a,u),M.cloth,0x777267,
          [.77+.115*cos(2*j),.89,.97,.81+.143*sin(j*4)])
      }
      f.face(at(i,a,1,-.047),at(i,b,1,-.047),at(i,b,1),at(i,a,1),M.cloth,0x4c5960,.82)
    }
  }
  f.w.detail(1,()=>{
    for(const j of [0,2,3,5]){
      const end=anchors[j][1]
      f.bar([.078,2.638,.078],end,.014,M.metal,frame,4)
      f.bar(end,[end[0]+.035,end[1]-.076,end[2]+.014],.011,M.wood,0x937652,4)
    }
  })
}

export function awning(f,l,b,seed){
  board(f.child(l+1.558,2.246,-.16),2.499,true)
  board(f.child(l-.128,2.196,1.243,PI/2),1.862,false)
  strip(f,l+.145,.808,.88,3.145,2.938,0x8c8777,seed)
  strip(f,.806,b+.034,.783,3.107,2.937,0x536475,seed^81)
  strip(f.child(l,0,0,PI/2),-2.766,-.043,.388,3.077,2.961,0x55616a,seed^417)
  strip(f.child(l,0,0,PI/2),-4.619,-2.743,.369,2.964,2.771,0x6a6b64,seed^991)
  f.w.detail(1,()=>corner(f.child(l,0,0)))
}
