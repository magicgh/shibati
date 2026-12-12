import { M, stride } from '../math.js'
import { region, surfaceHeight } from '../terrain.js'

// The old laundry hooks are consumed during the static build. Locate the
// exposed top quads of the actual shelves instead. Matching all three of
// finish, size and plane keeps the same method valid on oblique streets.
const cache=new WeakMap(),free=new WeakMap()
const step=stride*4
const flat=()=>0

// Both faces emitted by Frame.floor point upward. Compare the paired
// elevations to distinguish the solid top from the underside of the slab.
function underside(p,list){
  return list.some(q=>q.y>p.y+.003&&q.y<p.y+.189&&
    Math.abs(q.x-p.x)<.0002&&Math.abs(q.z-p.z)<.0002&&Math.abs(p.width-q.width)<.0002)
}

function vacant(world,p){
  const s=Math.sin(p.angle),c=Math.cos(p.angle)
  const wx=p.width*.5,wz=p.depth*.5
  // Inspect only the few nearby cells. Reject even a small intrusion by a
  // shelf fitting, a box placed by the window or a pipe at the corner.
  const count=world.staticCount??world.groups.length
  for(let idx=0;idx<count;idx++){
    const g=world.groups[idx]
    if(g.lod<0||g.maxY<=p.y+.0001||g.minY>=p.y+p.height||
      Math.abs(g.x-p.x)>8||Math.abs(g.z-p.z)>8)continue
    const v=g.buffer
    for(let i=0;i<v.length;i+=step){
      if(v[i+8]===M.light)continue
      let reject=63
      for(let k=i;k<i+step;k+=stride){
        const dx=v[k]-p.x,dz=v[k+2]-p.z
        const a=dx*c-dz*s,b=dx*s+dz*c,y=v[k+1]-p.y
        reject&=(y<.0001?1:y>p.height?2:0)|(a< -wx?4:a>wx?8:0)|(b< -wz?16:b>wz?32:0)
      }
      if(!reject)return false
    }
  }
  return true
}

function shelves(world){
  if(!world.groups)return []
  if(cache.has(world))return cache.get(world)
  const plates=[],grilles=[]
  const count=world.staticCount??world.groups.length
  for(let idx=0;idx<count;idx++){
    const {buffer:v,lod}=world.groups[idx]
    if(lod>1||lod<0)continue
    for(let i=0;i<v.length;i+=step){
      const m=v[i+8]
      if((m!==M.concrete&&m!==M.metal)||v[i+4]<.9999)continue
      const dz=v[i+3*stride+2]-v[i+2],dx=v[i+3*stride]-v[i]
      const depth2=dx*dx+dz*dz
      const grille=m===M.metal
      const rgb=(Math.round(v[i+9]*255)<<16)|(Math.round(v[i+10]*255)<<8)|Math.round(v[i+11]*255)
      const balcony=rgb===0x8a8174
      if(!grille&&!balcony&&rgb!==0x827e6d)continue
      const depth=grille?.48:balcony?.985:.31
      if(Math.abs(depth2-depth*depth)>.0001)continue
      const ux=v[i+stride]-v[i],uz=v[i+stride+2]-v[i+2]
      const width=Math.hypot(ux,uz)
      if(width<(balcony?3.15:1.24))continue
      const x=v[i]+(dx+ux)*.5,y=v[i+1],z=v[i+2]+(dz+uz)*.5
      const s=dx/depth,c=dz/depth
      const item={x,y,z,width,s,c,balcony}
      if(grille)grilles.push(item)
      else plates.push(item)
    }
  }
  const entries=[]
  const cages=grilles.filter(g=>!underside(g,grilles))
  for(const p of plates){
    if(underside(p,plates))continue
    const b=p.balcony
    const grate=!b&&cages.find(g=>Math.abs(g.width+.11-p.width)<.001&&
      Math.abs(g.y-p.y)<.17&&Math.hypot(g.x-p.x+p.s*.156,g.z-p.z+p.c*.156)<.001)
    // A tall balcony door also has a sill just above the slab. Do not
    // obstruct its threshold, nor put a second planter over the same slab.
    if(!b&&plates.some(g=>g.balcony&&Math.abs(g.y-p.y)<1.1&&
      Math.abs((p.x-g.x)*g.c-(p.z-g.z)*g.s)<g.width*.51&&
      Math.abs((p.x-g.x)*g.s+(p.z-g.z)*g.c)<.58))continue
    const width=b?.584:grate?.37:.224,depth=b?.296:grate?.184:.076
    const height=b?1.027:grate?.411:.22
    const y=grate?grate.y:p.y
    const seed=Math.round(p.x*8191)^Math.round(p.z*13573)^Math.round(y*719)
    // House() only puts the old clay pot at the left end. Stay clear of
    // that plant and the balcony posts, and leave the whole door to open.
    const offset=b?p.width*.5-.48:(p.width*.5-.464)*(seed&1?1:-1)
    const back=b?-.237:grate?-.263:-.114
    const x=p.x+offset*p.c+back*p.s,z=p.z-offset*p.s+back*p.c
    const angle=Math.atan2(p.s,p.c)
    const kind=b?'balcony':grate?'guard':'sill'
    // Local vertical distance distinguishes the first storey from a roof.
    const tx=x-1.2*p.s,tz=z-1.2*p.c
    const footing=y-surfaceHeight(region(world,tx,tz),tx,tz)
    if(!Number.isFinite(footing)||footing<.44||footing>(b?5.5:4.75))continue
    const score=footing+(grate?0:b?0:1.45)+Math.abs(Math.sin(seed*1.54))*.87
    entries.push({x,y,z,angle,seed,kind,width,depth,height,score})
  }
  entries.sort((a,b)=>a.score-b.score)
  cache.set(world,entries)
  return entries
}

export function potSites(world,limit=5){
  const picked=[]
  const candidates=shelves(world)
  for(const edge of ['balcony','window','balcony','window','balcony','window','either']){
    if(picked.length>=limit)break
    const found=candidates.find(a=>{
      if(edge!=='either'&&(a.kind==='balcony')!==(edge==='balcony'))return false
      if(!picked.every(b=>Math.hypot(a.x-b.x,a.z-b.z)>4))return false
      if(!free.has(a))free.set(a,vacant(world,a))
      return free.get(a)
    })
    if(found){
      // On sunny projecting slabs choose larger rosettes and a geranium.
      // The smaller ledges can carry a rooted onion or a cactus cutting.
      const projecting=found.kind==='balcony'
      const order=picked.filter(g=>(g.kind==='balcony')===projecting).length
      const species=projecting?[0,3,1][order%3]:[4,2][order%2]
      const lift=projecting?[.417,.277,.382][order%3]:0
      picked.push({...found,species,lift})
    }
  }
  return picked
}

export function onShelves(f,world,c,limit,build){
  const selected=potSites(world,limit)
  for(const p of selected){
    const {x,y,z,angle,seed}=p
    build(f.child(x,y,z,angle),seed,c,{...p,ground:flat,support:flat,shade:.35,moisture:.44})
  }
  return selected
}
