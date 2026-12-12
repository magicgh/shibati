// The ends are places to stop, rather than the individual boundaries
// between patches. A trip through a junction can cross several flights.
import { road, upperPlan } from './upper/plan.js'
import { cos, sin, mix, PI, hypot, max, min } from './math.js'

const trips=[
  'north northIn u1 u2','yard35 u2 u3','u1 u2 u3 u4',
  'u3 u4 u5 upper','u5 upper shop moon',
  'middle middleIn b1 b2','b1 b2 b3 b4','b3 b4 shop','b4 shop moon',
  'south southIn c1 c2','c1 c2 c3','c2 c3 c4','c3 c4 bend',
  'b4 c3','shop moon bend','moon bend stone','bend stone foot',
  'moon yard44 oak','yard44 oak ne','oak ne se',
  'ne se sw','se sw arch','sw arch foot','shop moon yard44',
  'yard44 nw sw','sw nw stone','stone nw ne','nw ne se'
]
const memo=new WeakMap()
const point=q=>[q.x,q.y,q.z]
const distance=(p,q)=>hypot(p[0]-q[0],p[2]-q[2])
function direction(p,q){return Math.atan2(q[0]-p[0],q[2]-p[2])}
function shift(p,a,u,v=0){
  return [p[0]+u*cos(a)+v*sin(a),p[1],p[2]-u*sin(a)+v*cos(a)]
}

// Preserve all the tread centres, including the half-tread on the lower
// landing. Only the gaps on level ground are filled in with normal strides.
function steps(p,angle,length,count,drop){
  const at=[]
  for(let i=0;i<=count;i++){
    const q=shift(p,angle,0,length*(i+.5)/count)
    q[1]-=i*drop/count
    at.push(q)
  }
  return at
}
function route(nodes,width=.372){
  const line=[]
  for(const q of nodes){
    if(line.length){
      const p=line.at(-1),d=distance(p,q)
      if(d<.035)continue
      const n=Math.round(d/.521)
      for(let k=1;k<n;k++)line.push([mix(p[0],q[0],k/n),p[1],mix(p[2],q[2],k/n)])
    }
    line.push(q)
  }
  const path=[]
  for(let i=0;i<2;i++){
    if(i)line.reverse()
    for(let j=0;j<line.length;j++){
      const q=line[j],angle=direction(line[max(0,j-1)],line[min(line.length-1,j+1)])
      const foot=shift(q,angle,-width)
      const prior=path.at(-1)
      if(prior&&distance(prior,foot)>.66)path.push([(foot[0]+prior[0])*.5,q[1],(foot[2]+prior[2])*.5])
      path.push(foot)
      if(j===line.length-1){
        for(let k=1;k<4;k++){
          const a=k*PI/4
          path.push(shift(q,angle,-width*cos(a),width*sin(a)))
        }
      }
    }
  }
  // A longer outer corner sometimes needs a single intermediate
  // footfall. Keep left/right parity through the join after a full lap.
  if(path.length%2){
    const j=path.findIndex((p,i)=>i&&p[1]===path[i-1][1]&&distance(p,path[i-1])>.48)
    if(j>0)path.splice(j,0,path[j].map((v,k)=>(v+path[j-1][k])*.5))
  }
  return path
}

export function errands(w){
  if(memo.has(w))return memo.get(w)
  const routes=[],{stations,links}=w.east
  function add(id,nodes,roads=[],width,freight=false){
    const path=route(nodes,width)
    routes.push({id,path,roads,freight})
  }
  for(const trip of trips){
    const ids=trip.split(' '),roads=[],nodes=[point(stations[ids[0]])]
    for(let i=1;i<ids.length;i++){
      const a=ids[i-1],b=ids[i]
      const link=links.find(l=>l.from===a&&l.to===b||l.from===b&&l.to===a)
      const {angle,x,y,z,sections}=link
      const flight=[]
      for(const [k,q] of sections.entries()){
        if(!q.steps)continue
        const top=shift([x,y+q.top,z],angle,0,q.lo)
        const drop=q.top-sections[k+1].top
        flight.push(...steps(top,angle,q.hi-q.lo,q.steps,drop))
      }
      nodes.push(...(link.from===a?flight:flight.reverse()),point(stations[b]))
      roads.push(link.id)
    }
    // A laden pole can project into the next flight while turning. Reserve
    // wide, nearly straight traverses and leave the zigzags to neighbours.
    const freight=roads.every((r,j)=>{
      const here=links[r],last=links[roads[j-1]]
      return here.width>=2.53&&(!last||Math.abs(cos(here.angle-last.angle))>.74)
    })&&!ids.includes('yard35')
    add(trip,nodes,roads,.352,freight)
  }

  const {main,branch,gate,runs}=upperPlan(w)
  const flight=q=>steps([(q.x1+q.x2)*.5,q.y,q.z1],0,q.z2-q.z1,q.count,q.drop)
  const avenue=x=>[x,road.y,-12.49]
  add('books',[avenue(-21),avenue(1.4)],[],.412)
  add('street',[avenue(-2),avenue(19.4)],[],.406)
  add('stairs',[avenue(3.57),...flight(main),[2.85,0,-4.91]],[],.39)
  add('east',[avenue(-18.51),...flight(branch),[-18.51,0,-1.2]])
  add('west',[avenue(18.19),...runs.flatMap(flight),[16.9,runs.at(-1).y-runs.at(-1).drop,runs.at(-1).z2+1.38]])
  const z=(gate.z1+gate.z2)*.5
  add('gate',[[gate.x1+.74,gate.y,z],[gate.x2-.74,gate.y,z]])
  memo.set(w,routes)
  return routes
}
