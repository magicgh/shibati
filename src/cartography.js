import { corners } from './terrain.js'
import { mix } from './math.js'

const rounded=n=>+n.toFixed(3)
const pair=a=>rounded(a[0])+' '+rounded(a[1])
const point=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const ring=pts=>'M'+pts.map(pair).join('L')+'Z'

// Draw one path per type of surface. A path uses the same corners as the
// collision mesh, including the little oblique courts between staircases.
export function cartography(world,project){
  let minX=1e3,maxX=-1e3,minZ=1e3,maxZ=-1e3
  let roads='',treads='',rooms='',low='',high='',shops='',trees=''
  const outline=patch=>corners(patch).map(p=>project(p[0],p[1]))
  const frame=pts=>{
    for(const [x,z] of pts){
      minX=Math.min(minX,x);maxX=Math.max(maxX,x)
      minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
    }
  }
  for(const p of world.patches){
    const pts=outline(p)
    frame(pts)
    roads+=ring(pts)
    if(p.steps&&pts.length===4){
      const [a,b,c,d]=pts
      for(let i=1;i<p.steps;i++){
        const u=point(a,d,i/p.steps),v=point(b,c,i/p.steps)
        treads+='M'+pair(point(u,v,.04))+'L'+pair(point(v,u,.04))
      }
    }
  }
  for(const p of world.mapBlocks??[]){
    const pts=outline(p)
    if(p.levels>2)high+=ring(pts)
    else low+=ring(pts)
    if(p.door&&(p.trade>=0||typeof p.form==='number'&&p.form>=6)){
      const [x,,z,a]=p.door
      const dx=.94*Math.cos(a),dz=-.94*Math.sin(a)
      shops+='M'+pair(project(x-dx,z-dz))+'L'+pair(project(x+dx,z+dz))
    }
  }
  for(const room of world.interiors){
    const pts=outline(room)
    rooms+=ring(pts)
  }
  for(const tree of world.trees??[]){
    const [x,z]=project(tree.x,tree.z)
    if(!Number.isFinite(x+z))continue
    const r=rounded(Math.min(2.2,(tree.height??7)*.28))
    trees+='M'+pair([x-r,z])+'a'+r+' '+r+' 0 1 0 '+r*2+' 0a'+r+' '+r+' 0 1 0 '+(-r*2)+' 0'
  }
  return {minX,maxX,minZ,maxZ,roads,treads,rooms,low,high,shops,trees}
}
