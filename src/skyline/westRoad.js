import { angle, local } from '../geography.js'
import { M, abs, hypot, mix, rng, tint } from '../math.js'
import { bulb, windowLight } from './illumination.js'

// The shelf of Jiefang West Road is inland from the riverside viaduct.
// The horizontal alignment follows the approximate 2009 image trace in
// the survey grid. The road grade is estimated from the two banks.
const line=[
  [-230,336,-48.66],[-140,369,-48.86],[-52,381,-49.38],
  [74,383,-51.76],[189,381,-52.97],[198,379,-52.96],[308,357,-51.05]
]

const segments=[]
for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1]
  const length=hypot(dx,dz),turn=Math.atan2(dz,dx)
  const [x,z]=local(a[0]+dx*.5,a[1]+dz*.5)
  segments.push({a,b,x,z,length,turn,yaw:-angle-turn})
}

export function roadLots(block){
  return segments.map(({x,z,length,yaw})=>block(x,z,length+.96,18.37,yaw))
}

function streetLamp(f,r){
  const h=r(5.68,6.61),tone=0x625a49
  f.bar([0,-.132,0],[0,h,0],.118,M.metal,tone,4,.074)
  f.bar([0,h,0],[0,h+.653,1.871],.097,M.metal,tone,3)
  f.box(0,h+.673,2.069,.398,.251,1.134,M.metal,0x776958,.984,4)
  bulb(f,0,h+.497,1.436,r(1.41,2.17),tint(0xfac184,r(.72,.991)))
}

// Shared cross sections at the corners keep the asphalt continuous.
// A retaining wall drops to the yards on the lower side of the road.
export function westRoad(f,grove){
  const r=rng(5842098)
  let last,prevY=0
  for(const [j,{a,b,length,turn,yaw}] of segments.entries()){
    const g=f.child(...localPoint(a),yaw)
    const n=Math.ceil(length/10.546)
    for(let k=0;k<=n;k++){
      const t=k/n,u=length*t,y=mix(a[2],b[2],t)
      const next=segments[j+1]
      const mitre=k===n&&next?Math.tan((next.turn-turn)*.5):0
      const at=(s,v=0)=>g.at(u-s*mitre,y+v,s)
      if(!k&&last)continue
      if(last){
        function strip(s,h,z,v,m,col,shade=1){
          f.w.emit(last(s,h),at(s,h),at(z,v),last(z,v),m,col,shade)
        }
        strip(-8.66,-6.91,-8.66,.075,M.block,0x766854,[.58,.49,.855,.873])
        strip(-8.66,.075,-6.192,.075,M.concrete,0x837967,.917)
        strip(-6.192,.075,-6.192,0,M.stone,0xa39b88)
        strip(-6.192,0,6.192,0,M.render,tint(0x535049,r(.898,1.047)))
        strip(6.192,0,6.192,.075,M.stone,0xb4a894)
        strip(6.192,.075,8.712,.075,M.concrete,0x998f7c,.952)
        strip(8.712,.076,8.712,-8.909,M.block,0x786e5a,[.869,.819,.569,.441])
        strip(8.489,.073,8.489,.677,M.concrete,0x847d6f)
        strip(8.483,.674,8.799,.674,M.concrete,0xaca18a)
        strip(-.076,.022,.076,.022,M.plain,0xb89656)
        const p=g.child(u-length/(2*n),(y+prevY)*.5,0)
        const rise=1.68*(b[2]-a[2])/length
        for(const s of [-1,1]){
          const z=2.946*s
          p.face([-1.68,.025-rise,z-.058],[1.68,.025+rise,z-.058],
            [1.68,.025+rise,z+.058],[-1.68,.025-rise,z+.058],M.plain,0xc2b49a)
        }
        const tree=p.child(r(-2.28,2.216),.067,-7.368)
        if(abs(tree.x)>39){
          if(r()<.462)grove(tree,r(3.03,5.401),r(6.09,10.87),r)
          else if(k%3===1)streetLamp(tree,r)
        }
        p.box(0,-2.751,8.793,.689,5.634,.572,M.concrete,0x978773,.895,4)
      }
      prevY=y
      last=at
    }
  }
}
function localPoint([u,v]){
  const [x,z]=local(u,v)
  return [x,0,z]
}

// Shallow warehouses between the two roads. Low loading sheds and a
// clerestory can break up the apron without closing the narrow view of
// the Yangtze from the balustrade at the end of the walk.
export function workshops(f,lots,grove){
  const r=rng(0x1de362)
  for(const south of [414,448,473]){
    for(let u=92;u<282;){
      const w=r(14.9,34.6),z=south+r(-4.12,4.16)
      const d=r(9.42,14.837),a=r(-.163,.119)-angle
      const [x,v]=local(u+w*.5,z)
      u+=w+r(2.45,17.49)
      if(!lots.free(x,v,w+1.74,d+1.827,a))continue
      const p=f.child(x,-53.71-(z-414)*.032,v,a)
      const c=r()<.547?0x827568:0x92634e,roof=r()<.5?0x526063:0x675546
      const length=w*.5+.482,side=d*.5,h=r(3.178,4.847),top=h+r(1.083,1.644)
      p.box(0,h*.5-3.26,0,w,h+6.52,d,M.brick,c,[.52,.66,.921,.847],6)
      for(const s of [-1,1]){
        const edge=(side+.547)*s
        p.face([-length,h-.08,edge],[length,h-.08,edge],[length,top,0],[-length,top,0],
          M.roof,roof,[.86,.91,1.022,.976])
        p.face([s*w*.5,h,-side],[s*w*.5,h,side],[s*w*.5,top,0],[s*w*.5,top,0],M.brick,c,.932)
      }
      const n=Math.round(w/5.39)
      for(let j=0;j<n;j++){
        const t=w*((j+.5)/n-.5)
        if(j===0||r()<.314){
          p.panel(t,h*.406,-side-.067,w/n-.913,h*.817,M.shutter,0x606560)
        }else{
          p.panel(t,h*.681,-side-.069,w/n-.857,.992,M.glass,0x474f4d,.867)
          if(r()<.351)windowLight(p,t,h*.681,-side-.22,w/n-1.117,.84,0xcda46d,19+j)
        }
        p.panel(w*(j/n-.5)+.173,h*.5,-side-.124,.347,h,M.concrete,0x8d8474)
      }
      p.box(0,-.408,-side-.49,w,.986,1.14,M.concrete,0x8d8878,.84,5)
      if(abs(x)>41&&r()<.474){
        const q=p.child(-.447*w,0,-side-2.937)
        if(lots.free(q.x,q.z,1.3,1.3,a))grove(q,r(2.971,4.429),r(6.18,8.373),r)
      }
    }
  }
}
