import {abs, min, max, stride, M, PI, TAU, sin, cos} from '../math.js'
import {blocked} from '../terrain.js'

// First choice of nook relative to the uphill end of each landing. In
// particular, the split basket belongs against the SHORT end of the fruit
// barrow, not on its serving side. A cross-alley uses its own local axes.
const sites=[
  // landing, x, distance down landing, yaw in quarter turns, type, seed
  [0,2.88,4.35,1,'citrus',712],
  [1,-1.91,3.81,-1,'stove',1289],
  [2,-1.04,3.61,-1,'pail',173],
  [3,.087,6.25,-1,'bowl',285],
  [4,2.01,1.17,-1,'sack',801],
  [5,6.52,5.49,1,'scraps',201],
  [6,1.38,4.13,-1,'cinders',364],
  [7,-.035,6.02,0,'cabbage',93],
  [8,-.51,.72,-1,'pot',205],
  [9,-3.21,9.81,-1,'peel',852],
  [10,1.56,3.94,1,'bundle',444],
  [11,0.21,6.76,0,'drum',197],
  [12,2.61,7.82,1,'sweep',270],
  [13,-1.86,1.12,-1,'ash',567],
  [14,.77,7.97,-1,'offcuts',76],
  [15,8.61,7.3,1,'paper',34],
  [16,1.06,4.45,0,'stalks',804],
  [17,-.7,5.04,-1,'enamel',325],
  [18,2.76,4.23,1,'rubbish',887]
]

const D=stride
function sample(v,i,x,z){
  const dx=x-v[i],dz=z-v[i+2]
  for(let j=i+D;j<=i+D*2;j+=D){
    const a=v[j]-v[i],b=v[j+2]-v[i+2],u=v[j+D]-v[i],t=v[j+D+2]-v[i+2]
    const det=a*t-b*u
    if(abs(det)<1e-9)continue
    const s=(dx*t-dz*u)/det,r=(dz*a-dx*b)/det
    if(s>=-.00001&&r>=-.00001&&s+r<=1.00001)
      return v[i+1]+s*(v[j+1]-v[i+1])+r*(v[j+D+1]-v[i+1])
  }
  return -Infinity
}

// Search only a small volume beside a stall or at the foot of a wall.
// Keep the hard floor triangles, not the smoothed camera elevation. Dispose
// of the samples before the lighting worker takes ownership of the vertices.
function patch(w,u,y,v){
  const rocks=[],clutter=[]
  const left=u-1,right=u+1,front=v-1.54,back=v+1.54
  for(const g of w.groups??w.cells.values()){
    if(g.lod<0||abs(g.x-u)>7.34||abs(g.z-v)>7.94||g.minY>y+.59||g.maxY<y-.07)continue
    const a=g.buffer
    for(let i=0;i<g.n;i+=D*4){
      const z1=min(a[i+2],a[i+D+2],a[i+D*2+2],a[i+D*3+2])
      if(z1>back)continue
      const z2=max(a[i+2],a[i+D+2],a[i+D*2+2],a[i+D*3+2])
      if(z2<front)continue
      const x1=min(a[i],a[i+D],a[i+D*2],a[i+D*3])
      if(x1>right)continue
      const x2=max(a[i],a[i+D],a[i+D*2],a[i+D*3])
      if(x2<left)continue
      const y1=min(a[i+1],a[i+D+1],a[i+D*2+1],a[i+D*3+1])
      if(y1>y+.59)continue
      const y2=max(a[i+1],a[i+D+1],a[i+D*2+1],a[i+D*3+1])
      if(y2<y-.05)continue
      if(a[i+8]===M.stone&&g.lod===0&&a[i+4]>.14&&y2<y+.024)rocks.push({x1,x2,z1,z2,a,i})
      else if(y2>y+.009)clutter.push({x1,x2,z1,z2,y1})
    }
  }
  function level(x,z){
    let top=-Infinity
    for(const r of rocks)if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)top=max(top,sample(r.a,r.i,x,z))
    return top-y
  }
  function vacant(x,z,r,h){
    if(blocked(w,x,z,r))return false
    for(const a of clutter)if(x-r<a.x2&&x+r>a.x1&&z-r<a.z2&&z+r>a.z1&&a.y1<y+h)return false
    return true
  }
  return {level,vacant}
}

const excludes={
  citrus:.259,pail:.205,bowl:.151,sack:.207,scraps:.236,cabbage:.264,
  pot:.14,peel:.184,bundle:.176,drum:.242,paper:.167,stalks:.25,
  enamel:.216,rubbish:.194
}
export function corners(world,draw){
  for(const [id,u,d,turn,kind,seed] of sites){
    const a=world.landings[id]
    if(!a)continue
    const y=a.y,v=a.z1+d,yaw=turn*PI/2
    const {level,vacant}=patch(world,u,y,v)
    const radius=excludes[kind]??.132,flat=!excludes[kind]
    let choice=null
    const side=turn<0?-1:1
    const heights=flat?.12:.58
    for(const dx of [0,.067,.133,-.061,.214,.318]){
      for(let i=0;i<17;i++){
        const x=u-side*dx,z=v+.116*(i%2?-1:1)*Math.ceil(i*.5)
        if(z<a.z1+.309||z>a.z2-.309)continue
        if((turn===1||turn===-1)&&abs(x-(a.x1+a.x2)*.5)<1.38)continue
        // A cracked flag can move a heavy basket away from its usual spot.
        // Reserve the connecting path through a landing in both directions.
        if(!flat&&a.links?.[Math.sign(x-(a.x1+a.x2)*.5)]&&abs(z-a.z)<radius+.39)continue
        if(abs(level(x,z))>.013||!vacant(x,z,radius+.012,heights))continue
        // Leave the noodle-shop cat and the bedding behind the tailor free.
        if(id===3&&x>a.x2-1.32&&abs(z-a.z+.79)<1.24)continue
        if(id===1&&x<a.x1+1.6&&abs(z-a.z+1.89)<.52)continue
        let fit=true
        for(let j=0;j<12;j++){
          const r=.84*radius, angle=j*TAU/12
          if(abs(level(x+r*cos(angle),z+r*sin(angle)))>.018){fit=false;break}
        }
        if(!fit)continue
        const score=dx*dx*4+(z-v)**2
        if(!choice||score<choice.score)choice={x,z,score}
      }
    }
    if(!choice)continue
    const {x,z}=choice
    const f=world.root.child(x,y,z,yaw)
    function ground(i,j){
      const [a,,b]=f.at(i,0,j)
      const t=level(a,b)
      if(abs(t)<.031)return t
      // A board or a leaf spanning a narrow joint rests on the two lips.
      let lo=0,n=0
      for(const k of [-.018,.018])for(const s of [level(a+k,b),level(a,b+k)]){
        if(abs(s)<.025){lo+=s;n++}
      }
      return n?lo/n:0
    }
    function clear(i,j,r){
      const [a,,b]=f.at(i,0,j)
      return abs(level(a,b))<.013&&vacant(a,b,r,.12)
    }
    draw(f,{id,kind,seed,x,y,z,angle:yaw,ground,clear,radius,flat})
  }
}
