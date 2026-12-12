import { M, PI, TAU, sin, cos, tint, rng, stride } from '../math.js'
import { register } from '../lots.js'
import clinic from '../blocks/clinic.js'
import courtyard from '../quarters/courtyard.js'
import yuetai from '../quarters/yuetai.js'
import { fig, growTrees } from '../figTree.js'
import cover from '../verge/drainCover.js'

function parcel(w,lot,build,levels,seed,depthBelow){
  const {x,y,z,angle,width,depth}=lot
  const f=w.root.child(x,y,z,angle)
  register(f,width,depth,levels)
  f.barrier(0,depth/2,width,depth)
  w.seeded(seed,()=>build(f,width,depth,seed))
  // Continue the masonry under the lowest exposed storey to the solid hill.
  const lower=-8.5
  f.box(0,(lower-depthBelow)*.5,depth*.5,width-.21,-lower-depthBelow+.022,
    depth-.29,M.block,0x625a4e,.72,4)
  if(seed===35||seed===441){
    const half=seed===35?.061:.079
    for(const k of [-1,1]){
      const u=k*(width/2-half)
      const head=seed===441?2.438:.873
      f.box(u,(head-6)*.5,.13,2*half+.013,head+6,.363,M.block,0x63604f,.77,4)
      f.box(u,head,.121,2*half+.047,.118,.396,M.stone,0x827461,.92,4)
    }
  }
  return f
}

// A continuous shoulder meets the old brick basement. The west doorway
// is at the upper landing. The lower portion of the fifth storey is only
// exposed round the eastern and southern returns.
function plinth(f,net){
  const ring=['nw','ne','se','sw']
  for(let j=0;j<3;j++){
    const a=net.stations[ring[j]],b=net.stations[ring[j+1]]
    const s=net.links.find(l=>l.a===a.id&&l.b===b.id)
    const span=Math.hypot(b.x-a.x,b.z-a.z),turn=Math.atan2(a.z-b.z,b.x-a.x)
    const g=f.w.root.child(a.x,a.y,a.z,turn)
    const y=b.y-a.y,far=j===1?4.74:2.84
    // Looking along the alley the house is to the left in the district
    // survey frame. Front and back retaining ramps disappear into the wall.
    const cut0=Math.sqrt(a.r*a.r-s.half*s.half),cut1=Math.sqrt(b.r*b.r-s.half*s.half)
    const length=span-cut0-cut1,n=Math.ceil(length/1.71)
    const r=rng(j+788197)
    for(let i=0;i<n;i++){
      const span0=cut0+length*i/n,span1=cut0+length*(i+1)/n
      const left=y*i/n,right=y*(i+1)/n
      const side=-s.half-.008
      const back=-far
      const h=j===1?.089:.206
      const p=[span0,left+h,side],q=[span1,right+h,side]
      g.face([span0,left-7,side],[span1,right-7,side],q,p,
        M.block,0x6c6354,[.35,.4,.83,.77])
      g.face([span0,left+h-.047,back],[span1,right+h-.047,back],q,p,
        M.stone,tint(0x757664,r(.87,1.08)))
      if(i===0||i===n-1){
        const x=i===0?span0:span1,t=i===0?left:right
        g.face([x,t-7,back],[x,t-7,side],[x,t+h,side],[x,t+h-.047,back],M.block,0x71604a)
      }
    }
  }
  // The two short cheeks just outside the west wall sit on different
  // levels. Leave the lit doorway and all of the fifth storey exposed.
  for(const s of [-1,1]){
    const h=s<0?0:net.stations.sw.y-net.house24.y
    const x=s*8.402
    f.box(x,h-3.17,.662,.927,6.631,1.311,M.block,0x716a57,.79,4)
    f.box(x,h+.14,.637,.916,.086,1.342,M.stone,0x837762,.92,4)
  }
  f.box(0,-3.566,10.09,16.003,.141,20.19,M.block,0x5c5546,.77,4)
}
export function landmarks(w,net){
  const {stations:s,house24}=net
  const h=parcel(w,house24,yuetai,4,24,3.57)
  plinth(h,net)
  parcel(w,s.yard35.lot,clinic,4,35,.018)
  parcel(w,s.yard44.lot,courtyard,2,441,2.38)
}

function surround(f,size,seed){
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
    if(i%3===0){
      const g=f.child(...edge(a,.016,d-.05),a)
      for(let k=0;k<7;k++){
        const x=r(-.12,.13),w=r(.016,.045),t=r(.063,.244)
        g.face([x-w,0,-.023],[x+w,0,.015],[x+.073,t,r(.013,.1)],[x-.031,t+.018,.021],
          M.leaf,0x778044,[.42,.47,.98,.91],[0,0,1,1])
      }
    }
  }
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
    surround(g,rad,73047+624*i)
    w.seeded(9215+i*1388,()=>fig(g.child(0,.021,0),h,b))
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
