import { leafBed, groundedLeaf } from "./leafBed.js"
import { region, surfaceHeight, inside, near } from './terrain.js'
import { gust } from './breeze.js'
import { clamp, smooth, rng, sin, cos, TAU, floor, tint, M } from './math.js'

// The old leaves of Chongqing's Ficus virens persist through winter. Each
// crown keeps its own calendar: its old leaves yellow, fall within about ten
// days and a week later the new ones break bud. The canopy shader follows
// the same per-leaf dates; this is the crown average for litter and proxies.
export function figSeason(c, offset=0){
  const day=((c.index+c.hour/24-offset)%365+365)%365
  const turn=smooth(66,84,day)*(1-smooth(88,97,day))
  const fall=smooth(80,86,day)*(1-smooth(93,100,day))
  const flush=smooth(89,101,day)*(1-smooth(108,150,day))
  const density=clamp(1-.86*smooth(84,94,day)*(1-smooth(93,108,day)))
  const winter=smooth(285,331,day)+1-smooth(14,65,day)
  // Leaves lie in the gutters for a couple of weeks after the drop.
  const strewn=smooth(82,90,day)*(1-smooth(100,118,day))
  const litter=.054+.861*Math.max(fall,strewn)+.083*winter
  // The rolling light cycle modulates the angle of thin leaves. Simulated
  // rain makes them weigh down slightly. Leaves never point at the camera.
  const droop=(1-smooth(5.7,8.8,c.hour)+smooth(17.5,20,c.hour))*.135+c.rain*.21
  return {turn,fall,flush,density,litter,droop}
}

export function balconySeason(c) {
  const t=c.index+c.hour/24
  const bloom=smooth(76,124,t)*(1-smooth(276,343,t))*(.74+.18*cos((t-134)*.054)+.08*sin(t*.41))
  const ivy=smooth(64,127,t)*(1-smooth(289,350,t))
  const russet=smooth(253,305,t)*(1-smooth(318,359,t))
  const drought=smooth(30,38,c.temp)*(1-c.wetness)
  return {bloom,ivy,russet,drought}
}

// Margins of streets collect more litter than the worn centre of each stone.
// Scatter only on outdoor surfaces, using local tread heights, never in rooms.
export function fallenLeaves(world,shelf,c) {
  const load=(world.trees??[]).map(tree=>figSeason(c,tree.offset).litter)
  for(const leaf of leafBed(world)){
    if(leaf.accept<load[leaf.index])groundedLeaf(shelf,leaf,c.wetness??0)
  }
}

// Intermittent individual leaves spiral down under real crowns. Do not spawn
// particles if a canopy or an interior catches the leaf before street level.
export function driftingLeaves(world,moving,c,t,eye){
  const all=world.trees
  if(!all)return
  for(let j=0;j<all.length;j++){
    const tree=all[j]
    if((tree.x-eye.x)**2+(tree.z-eye.z)**2>14**2)continue
    const {fall}=figSeason(c,tree.offset)
    const tips=tree.tips
    if(!tips?.length)continue
    const count=2+floor(fall*10)
    const r=rng(j*8813+1496)
    for(let k=0;k<count;k++){
      const [x0,y0,z0]=tips[floor(r(0,tips.length))]
      const frequency=r(.064,.112)*(1+c.rain*.24)
      const phase=r(0,TAU),speed=r(3.6,5.4),cycle=(r()+t*frequency)%1
      const sz=r(.084,.147),col=tint(r()>.48?0xcba44b:0xb47832,r(.69,1.1))
      const active=r(.51,.71)
      if(r()>fall+.22||cycle>=active)continue
      const f=cycle/active
      const drift=gust(c,t,x0,z0)*f*.57
      const x=x0+sin(phase+t*speed)*.26*f+drift*c.direction[0]
      const z=z0+cos(phase+t*speed*.78)*.22*f+drift*c.direction[1]
      const a=region(world,x,z)
      if(!a||a.indoor)continue
      const ground=surfaceHeight(a,x,z,true)
      const y=y0-(tree.height+2.7)*f+.093*sin(phase+21*f)*sin(f*Math.PI)
      if(y<ground+.036)continue
      if(world.interiors.some(p=>inside(p,x,z,.16)))continue
      if(near(world.shelters,x,z,.16).some(p=>y<p.y+.025&&inside(p,x,z,.16)))continue
      const w0=sz*.26,h=sz*.51,lean=.83*sin(phase+t*speed)
      const p=moving.root.child(x,y,z,phase+t*speed*.67)
      const root=[0,-h*lean,-h],tip=[w0*.22,h*lean,h]
      for(const side of [-1,1]){
        p.face(root,[w0*.73*side,.007-h*lean*.48,-h*.48],
          [w0*side,.009+h*lean*.07,h*.07],tip,M.ficus,col,[.89,.79,1,1.06],
          [.5,0,.5+.4*side,.26,.5+.5*side,.54,.5,1])
      }
    }
  }
}
