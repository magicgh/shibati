import {World} from './world.js'
import {stride, smooth, max, abs} from './math.js'
import {bake, jumped} from './animalBake.js'
import {perches} from './sparrow/perches.js'
import {claws} from './sparrow/feathers.js'
import {feathers} from './sparrow/mesh.js'
import {track,pose} from './sparrow/motion.js'
import {forage,hatch,step,scene} from './sparrow/ground.js'

// The colour stream, topology and UVs persist across frames. Only positions,
// normals and light response change. No billboards, pathfinding or NPC slots.
function rig({rest,parts,offset},lod,initial,orientation){
  // Only the toes need a second rest pose when the bird grips the return
  // cable. Share the much larger set of feathers across all of its stops.
  const grips=new Map()
  const group={bird:true,lod:0,n:rest.length,buffer:rest.slice()}
  let current=2*initial.slot+(orientation===1?0:1)
  grips.set(current,rest.slice(offset))
  function grip(wire,sign){
    const key=2*wire.slot+(sign===1?0:1)
    if(key===current)return
    let feet=grips.get(key)
    if(!feet){
      const w=new World(),g=w.cell(0,0)
      w.cell=()=>g
      claws(w.root,lod,wire.shape,sign)
      feet=g.buffer.slice(0,g.n)
      grips.set(key,feet)
    }
    rest.set(feet,offset)
    group.buffer.set(feet,offset)
    current=key
  }
  return {rest,parts,group,grip}
}

function render(model,center,frames,lamps,sky){
  const {parts,group,rest}=model,v=group.buffer
  const [x,y,z]=center
  group.x=x;group.z=z;group.minY=y-.143;group.maxY=y+.199
  let warm=0,cool=0
  for(const lamp of lamps){
    const [a,b,c]=lamp.p
    if(abs(a-x)>lamp.r||abs(c-z)>lamp.r)continue
    const d=(x-a)**2+(y-b)**2+(z-c)**2
    if(d>=lamp.r**2)continue
    const intensity=.75*lamp.strength*(1-d/(lamp.r**2))**2/(.54+d)
    warm+=lamp.warm*intensity
    cool+=(1-lamp.warm)*intensity
  }
  for(const {name,start,end,open} of parts){
    const {p,x:X,y:Y,z:Z}=frames[name]
    const a=x+p[0]*.001,b=y+p[1]*.001,c=z+p[2]*.001
    const t=open?frames.spread:0
    for(let i=start;i<end;i+=stride){
      let x0=rest[i],y0=rest[i+1],z0=rest[i+2]
      let u=rest[i+3],q=rest[i+4],r=rest[i+5]
      if(t>0){
        const k=i-start
        x0+=t*(open[k]-x0);y0+=t*(open[k+1]-y0);z0+=t*(open[k+2]-z0)
        u+=t*(open[k+3]-u);q+=t*(open[k+4]-q);r+=t*(open[k+5]-r)
      }
      v[i]=a+.001*(x0*X[0]+y0*Y[0]+z0*Z[0])
      v[i+1]=b+.001*(x0*X[1]+y0*Y[1]+z0*Z[1])
      v[i+2]=c+.001*(x0*X[2]+y0*Y[2]+z0*Z[2])
      const nx=X[0]*u+Y[0]*q+Z[0]*r
      const ny=X[1]*u+Y[1]*q+Z[1]*r
      const nz=X[2]*u+Y[2]*q+Z[2]*r
      const length=1/Math.sqrt(nx*nx+ny*ny+nz*nz+.00000001)
      v[i+3]=nx*length;v[i+4]=ny*length;v[i+5]=nz*length
      v[i+13]=sky;v[i+14]=warm;v[i+15]=cool
    }
  }
  return group
}

// The finest feathers take over ten milliseconds to build, so a worker bakes
// every level. Until a model arrives the bird borrows one of another level,
// or stays out of sight for a frame or two. A jump builds it here.
const order=[[0,1,2],[1,0,2],[2,1,0]]
function pick(flock,key,args,wire,sign,jump){
  const {models,baking}=flock
  let model=models.get(key)
  if(model||!jump&&baking.has(key))return model??null
  if(!jump&&bake({bird:args},made=>{
    baking.delete(key)
    if(made&&!models.has(key))models.set(key,rig(made,args[1],wire,sign))
  })){
    baking.add(key)
    return null
  }
  model=rig(feathers(...args),args[1],wire,sign)
  models.set(key,model)
  return model
}

const flocks=new WeakMap()
// Birds are ambient fauna, not people. They take no pedestrian places and cast
// no foot shadows, so they have a small drawing budget of their own instead.
export function birds(state,t,eye) {
  const {world,sky}=state
  const c=sky.climate
  let flock=flocks.get(world)
  if(!flock){
    flock={wires:perches(world),models:new Map(),baking:new Set(),ground:hatch(forage(world))}
    flocks.set(world,flock)
  }
  const {wires,models,ground}=flock,jump=jumped(t,eye)
  const lane=world.landings?.[2]
  if(lane&&sky.dayMix>=.14&&abs(eye.z-lane.z1)<=26&&abs(eye.x-lane.x2)<=25){
    const dusk=smooth(.74,.14,sky.dayMix),storm=smooth(.34,.86,c.rain)
    const rest=max(dusk,.73*storm)
    for(let id=0;id<4;id++){
      if(sky.dayMix<.16+id*.087||storm>.95&&id<2)continue
      const scene=track(wires,id,t,rest)
      if(!scene)continue
      const center=scene.p??scene.wire.at
      const d=(eye.x-center[0])**2+(eye.y-center[1])**2+(eye.z-center[2])**2
      if(d>21**2)continue
      const lod=d<2.32**2?0:d<6.4**2?1:2
      let model=null
      for(const k of order[lod]){
        model=k===lod?pick(flock,id*3+k,[id,k,scene.wire.shape,scene.sign],scene.wire,scene.sign,jump):models.get(id*3+k)
        if(model)break
      }
      if(!model)continue
      model.grip(scene.wire,scene.sign)
      const frames=pose(scene,id,t,c,rest)
      // The eaves mask a larger part of the sky on the lateral service run.
      world.groups.push(render(model,center,frames,world.lamps,id<2?.745:.535))
    }
  }
  // Foraging flocks on the landings. People, pets and the viewer flush them.
  const threats=[[eye.x,eye.y-1.58,eye.z,1.3]]
  for(const f of state.feet??[])threats.push([f[0],f[1],f[2],1])
  const near=[]
  for(const f of ground){
    if(abs(f.site.x-eye.x)>30||abs(f.site.z-eye.z)>30)continue
    step(f,t,world,threats,c,sky.dayMix)
    for(const b of f.birds){
      if(b.mode==='away')continue
      const s=scene(b,t),d=(eye.x-s.p[0])**2+(eye.y-s.p[1])**2+(eye.z-s.p[2])**2
      if(d<21**2)near.push({d,b,s})
    }
  }
  // Meshes are pooled by plumage and distance, not kept for every bird on the
  // street, which bounds their memory on phones.
  near.sort((a,b)=>a.d-b.d)
  const used=new Map()
  for(const {d,b,s} of near.slice(0,8)){
    const lod=d<2.32**2?0:d<6.4**2?1:2
    let model=null
    for(const k of order[lod]){
      const kind=`${b.look}:${k}`,n=used.get(kind)??0,key=`g${kind}:${n}`
      model=k===lod?pick(flock,key,[40+b.look,k,s.wire.shape,1,b.look],s.wire,1,jump):models.get(key)
      if(model||k===lod)used.set(kind,n+1)
      if(model)break
    }
    if(!model)continue
    model.grip(s.wire,1)
    const frames=pose(s,b.id%4,t+b.phase,c,0)
    world.groups.push(render(model,s.p,frames,world.lamps,.7))
  }
}
