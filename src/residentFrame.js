import { cos, sin } from './math.js'

// The old central flights use x across the lane and z down it. Project
// only the passing calculation on other streets into that same frame.
// Actual footsteps, deck contacts and obstruction tests stay in the world.
export function streetFrame(a,agents,walker,eye,gait){
  const angle=a.person.streetAngle
  const c=cos(angle),s=sin(angle)
  const local=(x,z)=>({x:x*c-z*s,z:x*s+z*c})
  const own=(x,z)=>[x*c+z*s,z*c-x*s]
  function pose(p){
    const [x,y,z]=p.center
    return {center:[x*c-z*s,y,x*s+z*c],heading:p.heading-angle,strideB:p.strideB,loads:p.loads}
  }
  function agent(b){
    const disk=b.disks[0]
    return {person:b.person,base:pose(b.base),disks:[{...local(disk.x,disk.z),r:disk.r}],
      side:b.side,offset:b.offset,clock:b.clock,speed:b.speed}
  }
  const subject=agent(a)
  const others=agents.map(q=>q===a?subject:agent(q))
  const v=local(walker.speedX||0,walker.speedZ||0)
  const pavement={w:walker.w,speedX:v.x,speedZ:v.z,own,
    valid:(x,z,r)=>walker.valid(...own(x,z),r),
    region:(x,z)=>walker.region(...own(x,z))}
  return {subject,others,pavement,view:local(eye.x,eye.z),predict:(p,t)=>pose(gait(p,t))}
}
