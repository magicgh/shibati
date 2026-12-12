import {World} from './world.js'
import {stride, smooth, max, abs} from './math.js'
import {perches} from './sparrow/perches.js'
import {plumage,claws} from './sparrow/feathers.js'
import {track,pose} from './sparrow/motion.js'

// Keep the folded bird and the unfolded wing tips in a single rest buffer.
// The colour stream, topology and UVs persist across frames. Only positions,
// normals and light response change. No billboards, pathfinding or NPC slots.
function rig(id,lod,initial,orientation){
  const w=new World(272+id),cell=w.cell(0,0)
  w.cell=()=>cell
  const parts=[]
  function part(name,build,hinge=false){
    const start=cell.n
    build(w.root,false)
    const end=cell.n
    let open=null
    if(hinge){
      build(w.root,true)
      if(cell.n-end!==end-start)throw Error('Unmatched wing geometry')
      open=cell.buffer.slice(end,cell.n)
      cell.n=end
    }
    parts.push({start,end,name,open})
  }
  plumage(part,id,lod)
  // Only the toes need a second rest pose when the bird grips the return
  // cable. Share the much larger set of feathers across all of its stops.
  const grips=new Map(),offset=cell.n
  part('feet',f=>claws(f,lod,initial.shape,orientation))
  const rest=cell.buffer.slice(0,cell.n)
  const group={bird:true,lod:0,n:cell.n,buffer:rest.slice()}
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

function render(model,center,frames,lamps,id){
  const {parts,group,rest}=model,v=group.buffer
  const [x,y,z]=center
  group.x=x;group.z=z;group.minY=y-.143;group.maxY=y+.199
  // The eaves mask a larger part of the sky on the lateral service run.
  const sky=id<2?.745:.535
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

const flocks=new WeakMap()
export function birds(state,t,eye) {
  const {world,sky}=state
  const c=sky.climate
  const lane=world.landings?.[2]
  if(!lane||sky.dayMix<.14||abs(eye.z-lane.z1)>26||abs(eye.x-lane.x2)>25)return
  let flock=flocks.get(world)
  if(!flock){
    flock={wires:perches(world),models:new Map()}
    flocks.set(world,flock)
  }
  const {wires,models}=flock
  const dusk=smooth(.74,.14,sky.dayMix),storm=smooth(.34,.86,c.rain)
  const rest=max(dusk,.73*storm)
  // Spare places are shared with the pedestrians, pets and the cart keeper.
  const reserved=(state.people?.length??0)+(world.animals?.length??0)
    +(state.extra?.animals?.length??0)+(state.stock?.cartOpen&&state.people?.length?1:0)
  let available=20-reserved
  for(let id=0;id<4&&available>0;id++){
    if(sky.dayMix<.16+id*.087||storm>.95&&id<2)continue
    const scene=track(wires,id,t,rest)
    if(!scene)continue
    const center=scene.p??scene.wire.at
    const d=(eye.x-center[0])**2+(eye.y-center[1])**2+(eye.z-center[2])**2
    if(d>21**2)continue
    const lod=d<2.32**2?0:d<6.4**2?1:2
    const key=id*3+lod
    let model=models.get(key)
    if(!model){
      model=rig(id,lod,scene.wire,scene.sign)
      models.set(key,model)
    }
    model.grip(scene.wire,scene.sign)
    const frames=pose(scene,id,t,c,rest)
    world.groups.push(render(model,center,frames,world.lamps,id))
    available--
  }
}
