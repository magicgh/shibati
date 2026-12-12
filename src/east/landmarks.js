import { clearSite } from '../live/sites.js'
import { wildflowers } from '../quarters/courtyard/planting.js'
import { houseCourses, plinth } from './footing.js'
import { M, PI, TAU, sin, cos, tint, rng, stride } from '../math.js'
import { register } from '../lots.js'
import { shanguo35 } from '../blocks/shanguoSurvey.js'
import { measuredHouse } from '../blocks/clinic.js'
import courtyard from '../quarters/courtyard.js'
import yuetai from '../quarters/yuetai.js'
import { fig, growTrees } from '../figTree.js'
import cover from '../verge/drainCover.js'

function parcel(w,lot,build,levels,seed,depthBelow){
  const {x,y,z,angle,width,depth}=lot
  const f=w.root.child(x,y,z,angle)
  if(clearSite(f,width,depth))return null
  register(f,width,depth,levels)
  if(seed===35){
    const {lip,nose,footprint}=shanguo35
    const record=w.mapBlocks.at(-1)
    record.perimeter=footprint.map(([u,v])=>{
      const [x,,z]=f.at(u,0,v)
      return [x,z]
    })
    f.barrier(0,(depth+lip)/2,width,depth-lip)
    f.barrier(0,lip/2,2*nose,lip)
  }else f.barrier(0,depth/2,width,depth)
  w.seeded(seed,()=>build(f,width,depth,seed))
  // Continue the masonry under the lowest exposed storey to the solid hill.
  const lower=-8.5
  const inset=seed===35?shanguo35.lip:0
  f.box(0,(lower-depthBelow)*.5,(depth+inset)*.5,width-.21,-lower-depthBelow+.022,
    depth-.29-inset,M.block,0x625a4e,.72,4)
  if(seed===441){
    const half=.079
    for(const k of [-1,1]){
      const u=k*(width/2-half)
      const head=2.438
      f.box(u,(head-6)*.5,.13,2*half+.013,head+6,.363,M.block,0x63604f,.77,4)
      f.box(u,head,.121,2*half+.047,.118,.396,M.stone,0x827461,.92,4)
    }
  }
  return f
}

export function landmarks(w,net){
  const {stations:s,house24}=net
  net.courses=houseCourses(net)
  const h=parcel(w,house24,yuetai,4,24,3.57)
  if(h)plinth(h,net)
  parcel(w,s.yard35.lot,measuredHouse,4,35,.018)
  parcel(w,s.yard44.lot,courtyard,2,441,2.38)
}

function surround(f,size,seed,flowers){
  const r=rng(seed),n=13
  const wet=tint(0x635f50,r(.82,1.02))
  const edge=(u,t,d)=>[d*sin(u),t,d*cos(u)]
  f.bar([0,-.062,0],[0,.028,0],size,M.block,0x4e4933,13,size,true)
  for(let i=0;i<n;i++){
    const a=(i+.014)/n*TAU,b=(i+.985)/n*TAU
    const h=r(.081,.142),m=size+r(.02,.069),d=size-.111
    const l=edge(a,h,m),q=edge(b,h,m),u=edge(a,h-.014,d),v=edge(b,h-.01,d)
    f.face(edge(a,-.071,m),edge(b,-.071,m),q,l,M.block,wet,.86)
    f.face(l,q,v,u,M.concrete,tint(wet,r(.91,1.26)))
    f.face(u,v,edge(b,0,d),edge(a,0,d),M.brick,wet,.65)
    if(!flowers&&i%3===0){
      const g=f.child(...edge(a,.016,d-.05),a)
      for(let k=0;k<7;k++){
        const x=r(-.12,.13),w=r(.016,.045),t=r(.063,.244)
        g.face([x-w,0,-.023],[x+w,0,.015],[x+.073,t,r(.013,.1)],[x-.031,t+.018,.021],
          M.leaf,0x778044,[.42,.47,.98,.91],[0,0,1,1])
      }
    }
  }
  if(flowers)wildflowers(f,size,seed)
  f.barrier(0,0,(size+.031)*2,(size+.031)*2)
}

export function oldFigs(w,net){
  const {yard44, yard35}=net.stations
  const trees=[
    [yard44,-3.49,-3.13,10.38,1.08,.817],
    [yard44,3.97,-2.57,8.97,.92,.732],
    [yard44,1.02,4.04,11.74,1.17,.86],
    [yard35,-5.73,1.01,8.3,.96,.712],
    [yard35,5.86,2.27,7.71,.82,.651]
  ]
  net.figs=[]
  for(const [i,[q,x,z,h,b,rad]] of trees.entries()){
    const g=w.root.child(q.x+x,q.y,q.z+z,(i%2?.5:-.5)*PI)
    // The occupant described three almost arm-span trunks amid wild
    // flowers. Preserve soil around each flare instead of filling the
    // whole border with the bottom of a canopy-scaled cone.
    const planted=q===yard44
    surround(g,rad,73047+624*i,planted)
    w.seeded(9215+i*1388,()=>fig(g.child(0,.021,0),h,b,planted?rad*.328:Infinity))
    net.figs.push([g.x,g.y,g.z])
  }
  growTrees(w)
}

// Sample the worn surfaces on the builder, before static buffers are
// packed. An iron lid is rigid. Its mortar fillet follows each stone below.
function ironBed(f){
  const w=f.w,triangles=[]
  for(const g of w.cells.values()){
    if(g.lod!==0||Math.abs(g.x-f.x)>7.3||Math.abs(g.z-f.z)>7.3)continue
    const v=g.buffer
    for(let k=0;k<g.n;k+=4*stride){
      if(v[k+8]!==M.stone||Math.abs(v[k]-f.x)>2.76||Math.abs(v[k+2]-f.z)>2.76)continue
      for(const n of [1,2]){
        const i=k+n*stride,j=i+stride
        const x=v[k],z=v[k+2],y=v[k+1]
        const dx=v[i]-x,dz=v[i+2]-z,ex=v[j]-x,ez=v[j+2]-z
        const area=dx*ez-dz*ex
        if(Math.abs(area)<.00001||Math.abs(y-f.y)>.08)continue
        triangles.push([x,z,y,ez/area,-ex/area,-dz/area,dx/area,v[i+1]-y,v[j+1]-y])
      }
    }
  }
  return (u,v)=>{
    const [x,,z]=f.at(u,0,v)
    let level=-.032
    for(const [a,b,y,q,t,h,k,m,n] of triangles){
      const j=(x-a)*q+(z-b)*t,i=(x-a)*h+(z-b)*k
      if(i<-.00001||j<-.00001||i+j>1.00001)continue
      level=Math.max(level,y+j*m+i*n-f.y)
    }
    return level
  }
}
export function grates(w,net){
  net.covers=[]
  for(const [i,[name,x,z,a]] of [
    ['u1',.56,-.32,.179],['yard35',2.46,-.94,.34],['b3',.59,.52,.28],
    ['c3',-.85,-.46,.8],['yard44',3.49,1.57,.21],['bend',-.65,.31,.16],
    ['nw',1.23,.28,.39],['se',-.61,-.13,.72],['foot',.92,.43,.28]
  ].entries()){
    const q=net.stations[name]
    const f=w.root.child(q.x+x,q.y,q.z+z,a)
    const site={ordinal:i,ground:ironBed(f),moisture:.65}
    cover(f,rng(42119+78863*i),site)
    net.covers.push([f.x,f.y,f.z])
  }
}
