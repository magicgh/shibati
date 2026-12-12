import {M,abs,cos,min,max,sin,rng,tint} from '../math.js'

// No. 24 has four different street levels. The west stair touches the
// house itself. The other three sides have a shoulder between kerb and
// brickwork. Compute the windows and the masonry from the same tread data.
const roles={'nw-ne':'north','ne-se':'east','sw-se':'south','nw-sw':'west'}

function local(q,x,z){
  const c=cos(q.angle),s=sin(q.angle)
  return [(x-q.x)*c-(z-q.z)*s,(x-q.x)*s+(z-q.z)*c]
}

export function atFooting(net,frame,ref,side){
  if(side){
    const l=net.links[ref],tag=roles[l.from+'-'+l.to]
    return tag!==undefined&&side===(tag==='west'||tag==='south'?-1:1)
  }
  if(!['ne','nw','sw','se'].includes(ref))return false
  const [u,v]=local(net.house24,frame.x,frame.z)
  return abs(u)<9.22&&v>-.42&&v<21.9
}

export function houseCourses(net){
  const q=net.house24,bays={}
  for(const l of net.links){
    const side=roles[l.from+'-'+l.to]
    if(!side)continue
    const course=bays[side]=[]
    const k=side==='east'||side==='west'?0:1
    const start=local(q,l.x,l.z)[k]
    const push=(lo,hi,h)=>course.push({lo:lo+start,hi:hi+start,y:l.y+h-q.y})
    for(const s of l.sections){
      const n=max(1,s.steps),len=(s.hi-s.lo)/n
      for(let j=0;j<n;j++)push(s.lo+len*j,s.lo+len*(j+1),s.top-.163*j)
    }
    const p=net.stations[l.from]
    const curb=local(q,p.x,p.z)[1-k]+(side==='north'||side==='west'?1:-1)*l.half
    bays[side+'Line']=curb
  }
  return bays
}

// The lower-storey opening keeps its lintel. A high pavement shortens it
// into an air-light or replaces it with brick where there is no clearance.
export function basementSill(f,x,width,name,sill){
  const n=f.w.east
  if(!n?.courses)return sill
  const front=name==='southWest',side=front?'west':name==='south'?'south':'east'
  const axis=side==='south'?1:0
  const c=f.at(x,0,0),u=local(n.house24,c[0],c[2])[axis]
  const pad=width/2+.135
  const ground=n.courses[side].filter(row=>row.hi>=u-pad&&row.lo<=u+pad)
  const raised=max(sill,...ground.map(row=>row.y+(front?.348:.536)))
  return raised
}

export function plinth(f,net){
  const {north:N,east:E,south:S,northLine:n,eastLine:e,southLine:s}=net.courses
  const half=net.house24.width/2-.60,deep=net.house24.depth-.62,notch=deep-1.95
  const r=rng(111949)
  const kerb=.164
  const to3=([x,z],h)=>[x,h,z]
  function block(poly,y){
    const top=y+kerb,under=top-.086
    const cap=tint(0x868477,r(.82,1.08)),colour=tint(0x6a604f,r(.88,1.07))
    let area=0
    for(let j=0;j<poly.length;j++){
      const [x,z]=poly[j],[u,v]=poly[(j+1)%poly.length]
      area+=x*v-u*z
    }
    if(area<0)poly.reverse()
    const point=p=>to3(p,top)
    const p=poly.map(point)
    const uv=t=>t.flatMap(([x,,z])=>[x/1.62,z/1.62])
    for(let j=1;j<poly.length-1;j+=2){
      const v=[p[0],p[j],p[j+1],p[min(j+2,p.length-1)]]
      f.face(...v,M.stone,cap,[.94,.98,1,.85],uv(v))
    }
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length]
      const A=to3(a,under),B=to3(b,under)
      f.face(to3(a,-8.12),to3(b,-8.12),B,A,M.block,colour,[.39,.4,.78,.85])
      f.face(A,B,point(b),point(a),M.stone,cap,[.66,.72,.99,.95])
    }
  }
  function course(rows,xMin,xMax,split,build){
    for(const row of rows){
      const low=max(xMin,row.lo),high=min(xMax,row.hi)
      if(high-low<.0001)continue
      const n=Math.ceil((high-low)/1.02)
      const cuts=Array.from({length:n+1},(_,i)=>low+i*(high-low)/n)
      if(split&&low<split&&split<high)cuts.push(split)
      cuts.sort((a,b)=>a-b)
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],b=cuts[j]
        if(b-a>.0001)block(build(a,b),row.y)
      }
    }
  }
  // Each corner has one cap shared by the two adjoining courses. In
  // particular, the return at the north-east notch is not a sloping ramp.
  const z0=N[0].lo,z1=N.at(-1).hi,x0=E[0].lo,x1=E.at(-1).hi
  const t0=S[0].lo,t1=S.at(-1).hi,w0=net.courses.west[0].lo,w1=net.courses.west.at(-1).hi
  block([[w0,0],[n,z0],[-half,z0],[-half,0]],N[0].y)
  course(N,z0,notch,null,(a,b)=>[[n,a],[-half,a],[-half,b],[n,b]])
  block([[n,notch],[x0,notch],[x0,e],[n,z1]],N.at(-1).y)
  course(E,x0,half,.43,(a,b)=>{
    const z=b<=.43?notch:deep
    return [[a,z],[b,z],[b,e],[a,e]]
  })
  block([[half,deep],[s,deep],[s,t1],[x1,e],[half,e]],E.at(-1).y)
  course(S,t0,deep,null,(a,b)=>[[half,a],[s,a],[s,b],[half,b]])
  block([[half,0],[w1,0],[s,t0],[half,t0]],S[0].y)
  f.box(0,-3.566,10.09,16.003,.141,20.19,M.block,0x5c5546,.77,4)
}
