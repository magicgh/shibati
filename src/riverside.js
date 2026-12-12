import { M, TAU, cos, sin, tint, floor } from './math.js'
import { bough } from './plants.js'
import { bulb, tube } from './skyline/illumination.js'

// A distant stand of ficus trees. Silhouette branches and leaf clusters
// contribute to the normal depth buffer, including between the roof ridges.
function crown(f,h,w,r){
  const stem=0x564634
  const join=[r(-.54,.43),.47*h,r(-.41,.55)]
  f.bar([0,-.83,0],join,h*.048,M.bark,stem,7,h*.0271)
  if(f.z>274)f.w.sprays=[]
  for(let i=0;i<8;i++){
    const az=i*TAU/8+r(-.43,.42),width=w*r(.24,.86)
    const x=cos(az)*width,z=sin(az)*width
    const y=h*(.82+.23*sin(az*1.81)+r(-.05,.105))
    const a=[x*.83,y*.86,z*.83]
    f.bar(join,a,h*.022,M.bark,tint(stem,r(.77,1.26)),5,.066)
    for(let j=0;j<2;j++){
      const t=az+(j?-.76:.86),d=r(.28,.67)*w
      const b=[x+cos(t)*d,y+r(-.91,.65),z+sin(t)*d]
      f.bar(a,b,.072,M.bark,stem,4,.018)
      bough(f,b,r(.21,.37)*w+1,6,false)
    }
  }
}

// In the riverward sightline the road follows the foot of the slope rather
// than continuing the main staircase in an implausibly straight line.
export function riverside(f,r,tenement){
  const foliage=Object.create(f.w)
  foliage.random=r
  foliage.faces=0
  foliage.pick=a=>a[floor(r(0,a.length))]
  const tree=(x,y,z,h,w)=>{
    const q=f.child(x,y,z,r(0,TAU))
    q.w=foliage
    crown(q,h,w,r)
  }
  // A rambling two-storey row, below the balustrade. A side lane and an
  // overgrown cut lead the eye through a break in the taller blocks.
  for(const [x,y,z,bays,h,yaw] of [
    [-4.7,-46.7,278.3,3,7.51,.136],
    [4.9,-47.1,284.7,4,6.83,-.286],[-.1,-48.8,308.4,7,7.72,.21],
    [-7.1,-49.8,327,4,7.49,.36],[7.36,-50.7,339,7,7.21,.19],
    [-1.7,-52.2,366.4,8,6.59,.39],[15,-52,370.9,3,7.98,.42]
  ])tenement(f.child(x,y,z,yaw),r(5.73,9),h,bays,floor(r(1,1e6)))
  for(const a of [[2.8,-45.51,276.31,6.82,3.46],
    [-3.1,-47.75,297.71,7.68,4.38],[7.68,-46.2,295.5,6.8,3.8],
    [3.12,-49.1,321,7.39,4.59],[-12.2,-50.2,341,8.41,5.16]])tree(...a)
  for(let i=0;i<51;i++){
    tree(r(-120,125),r(-56,-54.1),r(379,397),r(6.7,10.7),r(3.26,6.44))
  }
  f.w.faces+=foliage.faces
}

// The edge of the embankment is glimpsed in the longest opening. The deck
// changes direction with the river. Keep the columns behind its outer beam.
export function riversideRoad(bank,r){
  const steel=0x666961
  for(let i=-12;i<12;i++){
    const x=i*32,dd=14.1*cos(x*.0082)
    const g=bank.child(x,15.13,-61+dd,.115*sin(.0082*x))
    g.box(0,-.73,0,32.64,1.39,17,M.concrete,0x8b8880,.95,5)
    g.floor(0,.01,0,32.39,16.92,M.concrete,0x4d4c46,.92)
    for(const z of [-8.26,8.26]){
      g.box(0,.472,z,32.72,.95,.39,M.concrete,0x9b9990,.92,5)
      g.bar([-16,.977,z],[16.1,.977,z],.146,M.metal,steel,5)
    }
    for(const z of [-4.12,4.12]){
      g.bar([0,-8,z],[0,-1.16,z],1.187,M.concrete,0x928f7e,8,1.76)
    }
    const p=[3.13,5.29,-7.61]
    g.bar([3.12,.63,-7.61],p,.118,M.metal,steel,4,.08)
    g.bar(p,[3.13,5.83,-5.74],.112,M.metal,steel,4)
    g.box(3.14,5.83,-5.36,.41,.203,.941,M.night,0xcca468)
    bulb(g,3.14,5.83,-5.876,i%5===0?1.46:1.97,i%4===0?0xe8ad67:0xf8ba68)
    if(i%4!==1)tube(g,3.14,.617,-8.477,9.9+.98*cos(x),.362,0xa67951)
  }
}
