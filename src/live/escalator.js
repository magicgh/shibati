import {slope} from '../transport.js'
import {M,clamp,smooth,mix,cos,PI,abs,tint} from '../math.js'
import {motion} from './parts.js'

// All dimensions and velocities are in scene metres. A tread and anything
// standing on it must sample the same chain phase, even on a paused clock.
const wrap=(x,k)=>x-k*Math.floor(x/k)
const lift=.267

// Locate real flights under the sightline, including the near flight when
// the viewer is on the first tread. A side path is left alongside the rail.
export function visibleFlights(world,eye){
  const a=Math.sin(eye.yaw),b=cos(eye.yaw),out=[]
  const all=[world.runs,...(world.loops??[]).map(q=>q.stairs)]
  for(const run of all)for(const s of run??[]){
    const {x1,x2,z1,z2,y,drop,count}=s
    const x=(x1+x2)/2,z=(z1+z2)/2
    if(x2-x1<2.52||count<4||count>38)continue
    const dx=x-eye.x,dz=z-eye.z,f=a*dx+b*dz,side=abs(b*dx-a*dz)
    const here=eye.z>=z1-.54&&eye.z<=z2+.54&&abs(dx)<(x2-x1)*.5
    if(!here&&(f<.4||f>21||side>f*.73))continue
    const score=here?-1:Math.hypot(dx,dz)+side*1.24
    out.push({score,x,y,z,z1,z2,count,drop,width:x2-x1})
  }
  return out.sort((l,r)=>l.score-r.score).slice(0,4).map(({score,...o})=>o)
}
export function platform(run,direction,speed=1){
  if(!run||![run.x,run.y,run.z1,run.z2,run.count,run.drop,run.width].every(Number.isFinite)||
    !Number.isInteger(run.count)||run.count<4||run.count>38||run.width<2.52||run.width>10)throw Error('position')
  const pitch=(run.z2-run.z1)/run.count
  if(pitch<.26||pitch>.51||run.drop<=.02||run.drop/run.count>.18)throw Error('position')
  const sign=direction==='up'?-1:1
  const shift=run.width>3.2?.56:.475
  return {...run,pitch,sign,x:run.x-sign*shift,from:run.z1-.84*pitch,to:run.z2+.84*pitch,
    speed:sign*.487*clamp(speed,.45,1.5)}
}

const zinc=0x869395,black=0x262828,rib=0x6e7979,yellow=0xdaa531
function ramp(f,d,s){
  const z=s<0?d.from:d.to
  const h=slope(d,z)+.014
  const point=(x,v,k=0)=>[x,h-(lift+.014)*clamp((v-.2)/.57)+k,z+s*v]
  for(const [a,b] of [[0,.2],[.2,.77]]){
    f.face(point(-.515,a),point(.515,a),point(.515,b),point(-.515,b),M.metal,zinc)
    for(const side of [-1,1]){
      const x=.514*side
      f.face(point(x,a),point(x,b),[x,h-.296,z+s*b],[x,h-.296,z+s*a],M.metal,rib)
    }
    for(let i=-24;i<=24;i++){
      const x=i*.02
      f.face(point(x-.002,a,.001),point(x+.002,a,.001),point(x+.002,b,.001),point(x-.002,b,.001),M.plain,0x303634)
    }
  }
  for(let j=0;j<47;j++){
    const x=(j-23)*.021
    f.box(x,h-.004,z+s*.013,.015,.012,.075,M.plain,0xe3b03b)
  }
}
function tread(g,pitch,i){
  const color=tint(rib,.97+.03*cos(i*2.321))
  g.box(0,-.103,0,1.016,.189,pitch-.002,M.metal,0x444f50)
  g.box(0,-.008,0,1.013,.009,pitch-.003,M.metal,color)
  g.box(0,-.002,pitch*.5-.016,1.012,.004,.028,M.plain,yellow)
  for(const side of [-1,1])g.box(side*.479,-.002,-.01,.028,.004,pitch-.025,M.plain,yellow)
  // Fold the tread ribs over the nosing and down the riser.
  for(let j=-22;j<=22;j++){
    const x=j*.0206,u=pitch*.5
    g.face([x-.005,0,-u+.003],[x+.005,0,-u+.003],[x+.005,0,u-.032],[x-.005,0,u-.032],M.metal,0xabb4b0)
    g.face([x-.004,0,u],[x+.004,0,u],[x+.004,-.185,u],[x-.004,-.185,u],M.metal,0x798382)
  }
}
function balustrade(f,d,s,col){
  const x=s*.58
  f.barrier(x,(d.from+d.to)/2,.139,d.to-d.from+.395)
  const zs=[d.from-.192,d.from,d.z1]
  for(let i=1;i<d.count;i++)zs.push(d.z1+d.pitch*i)
  zs.push(d.z2,d.to,d.to+.192)
  const p=(z,h,du=0)=>[x+du*s,slope(d,z)+h,z]
  for(let j=0;j<zs.length-1;j++){
    const a=zs[j],b=zs[j+1]
    for(const [u,v,h,k,m,c] of [
      [-.069,-.069,-.38,.165,M.metal,0x535d5e],[.068,.068,-.38,.166,M.metal,zinc],
      [-.07,.07,.166,.166,M.metal,0x96a5a5],[-.069,-.069,.088,.119,M.light,col],
      [-.016,-.016,.166,.859,M.metal,j%3?0x556162:0x596869],
      [.018,.018,.166,.859,M.metal,0x697676],[-.019,-.019,.753,.803,M.plain,0x354244],
      [-.02,-.02,.785,.799,M.light,col],[.021,.021,.774,.792,M.light,col]]){
      const fix=c===col&&u===-.069?-.0015:0
      f.face(p(a,h,u+fix),p(b,h,u+fix),p(b,k,v+fix),p(a,k,v+fix),m,c,m===M.light?.53:1)
    }
    f.bar(p(a,.846),p(b,.846),.034,M.metal,zinc,8,.034,true)
    f.bar(p(a,.892),p(b,.892),.047,M.plain,black,10,.047,true)
    if(j%3===1){
      f.bar(p(a,.142),p(a,.86),.026,M.metal,zinc,7)
      f.bar(p(a,.23,-.021),p(a,.23,-.034),.013,M.metal,0xbfc7bf,7,.013,1)
    }
  }
  for(const side of [-1,1]){
    const z=side<0?zs[0]:zs.at(-1)
    f.box(x,slope(d,z)+.003,z,.14,.326,.056,M.metal,rib)
    f.box(x,slope(d,z)+.506,z,.05,.692,.048,M.metal,zinc)
    for(let j=0;j<12;j++){
      const q=k=>p(z+side*.139*Math.sin(k*PI/12),.753+.139*cos(k*PI/12))
      f.bar(q(j),q(j+1),.047,M.plain,black,10,.047,true)
    }
    f.bar(p(z,.614),p(z,.141),.044,M.plain,black,9)
    f.box(x,slope(d,z)+.16,z,.133,.146,.105,M.metal,0x657372)
    f.box(x,slope(d,z)+.166,z+side*.055,.061,.036,.007,M.light,side===d.sign?0xdd4931:0x34cca3)
  }
}

export function escalator(w,run,direction,speed,color){
  const d=platform(run,direction,speed)
  const list=w.platforms??=[]
  if(list.some(r=>abs(r.x-d.x)<1.34&&r.from<d.to&&r.to>d.from))throw Error('position')
  list.push(d)
  const f=w.root.child(d.x,0,0)
  const n=d.count+4,p=d.pitch
  // Each plate returns below a fixed comb. The exposed run has no seams
  // in its physical support, including the two flat entry treads.
  for(let i=0;i<n;i++){
    const plate=motion(f,[0,0,d.z1],g=>tread(g,p,i),({t})=>{
      const z=wrap((i+.5)*p+d.speed*t,p*n)-2*p
      const hidden=Math.max(0,abs(z-d.count*p/2)-(d.count/2+1.37)*p)
      return {z,y:slope(d,d.z1+z)-.43*smooth(0,.61*p,hidden)}
    })
    plate.tread=true
  }
  for(const s of [-1,1]){
    ramp(f,d,s)
    balustrade(f,d,s,color??0x5adadc)
  }
}
