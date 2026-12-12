import { region, surfaceHeight, inside } from './terrain.js'
import { gust } from './breeze.js'
import { clamp, smooth, rng, sin, cos, TAU, floor, min, max, tint, M } from './math.js'

// The old leaves of Chongqing's Ficus virens persist through winter. Individual
// crowns drop them in different weeks of spring, alongside coppery new leaves.
export function figSeason(c, offset=0){
  const day=c.index+c.hour/24-offset
  const turn=smooth(67,100,day)*(1-smooth(102,124,day))
  const fall=smooth(78,100,day)*(1-smooth(105,127,day))
  const flush=smooth(92,115,day)*(1-smooth(122,168,day))
  const density=clamp(.92-.46*fall+.08*smooth(120,168,day)*(1-smooth(264,320,day)))
  const litter=.048+.86*fall+.08*smooth(285,331,day)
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
  const {litter}=figSeason(c)
  const leaves=rng(92144)
  const crowns=world.trees??[]
  for(const a of world.patches){
    if(a.indoor||!a.meta||!crowns.some(t=>Math.abs(t.x-(a.x1+a.x2)*.5)<9&&Math.abs(t.z-(a.z1+a.z2)*.5)<10))continue
    const width=a.x2-a.x1,length=a.z2-a.z1
    if(width<.75||length<.56)continue
    const n=Math.ceil(width*length*1.9)
    for(let k=0;k<n;k++){
      const accept=leaves(),side=leaves()<.5
      const s=.039+.44*leaves()**3.8
      const x=a.x1+width*(side?s:1-s)
      let z=a.z1+length*leaves(.02,.98)
      const a0=leaves(0,TAU),size=leaves(.083,.183),b=leaves(.57,1.05)
      if(accept>litter)continue
      if(!inside(a,x,z))continue
      let y=surfaceHeight(a,x,z,true)
      if(a.steps&&!a.grade){
        const h=length/a.steps,step=floor((z-a.z1)/h)
        z=clamp(z,a.z1+step*h+.055,a.z1+(step+1)*h-.115)
        y=a.y-a.dy*step/a.steps
      }
      if(world.interiors.some(r=>x>=r.x1-.11&&x<=r.x2+.11&&z>=r.z1-.11&&z<=r.z2+.11))continue
      const color=tint(k%4===0?0xab7134:k%3===0?0x8a8338:0xe3ab43,b)
      const g=shelf.root.child(x,y+.012,z,a0)
      const blade=size*.4
      g.face([-blade,.002,-size*.46],[blade,.002,-size*.46],[blade,.005,0],[-blade,.014,0],
        M.leaf,color,.94,[0,0,1,.5])
      g.face([-blade,.014,0],[blade,.005,0],[blade,.023,size*.54],[-blade,.013,size*.54],
        M.leaf,color,1,[0,.5,1,.5])
    }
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
    const count=1+floor(fall*9)
    const r=rng(j*8813+1496)
    for(let k=0;k<count;k++){
      const w=r(.058,.115),u=(r()+t*w)%1
      const phase=r(0,TAU),speed=r(3.8,5.5)
      const x0=tree.x+r(-3.8,3.8),z0=tree.z+r(-3.4,3.4)
      const sz=r(.075,.162),col=tint(r()>.48?0xdabd51:0xbe823b,r(.69,1.1))
      if(u>.59||r()>fall+.16)continue
      const f=u/.59
      const drift=f*.92*gust(c,t,x0,z0)
      const x=x0+.26*sin(phase+t*speed)+drift*c.direction[0]
      const z=z0+.22*cos(phase+t*speed*.78)+drift*c.direction[1]
      const y=tree.y+tree.height*(.85-f*.97)+.156*cos(phase+13*f)
      if(world.interiors.some(p=>x>p.x1-.3&&x<p.x2+.3&&z>p.z1-.3&&z<p.z2+.3))continue
      if(world.shelters.some(p=>y<p.y+.02&&x>p.x1-.12&&x<p.x2+.12&&z>p.z1-.12&&z<p.z2+.12))continue
      const a=region(world,x,z)
      if(!a)continue
      const ground=surfaceHeight(a,x,z,true)
      if(y-ground<.045)continue
      const h=sz*.56,w0=sz*.32,lean=.93*sin(phase+t*3.6)
      const p=moving.root.child(x,y,z,phase+t*speed*.67)
      p.face([-w0,-h*lean,-h],[w0,-h*lean,-h],[w0,h*lean,h],[-w0,h*lean,h],M.leaf,col,1,[0,0,1,1])
    }
  }
}
