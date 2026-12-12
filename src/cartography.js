import { shanguo35 } from './blocks/shanguoSurvey.js'
import { siteKey } from './live/sites.js'
import { corners } from './terrain.js'
import { degrees, northUp } from './geography.js'
import { mix } from './math.js'

const rounded=n=>+n.toFixed(3)
const pair=a=>rounded(a[0])+' '+rounded(a[1])
const point=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const ring=pts=>'M'+pts.map(pair).join('L')+'Z'

// A heading of zero looks down the main stair, toward the southwest.
export const bearing=yaw=>180+degrees+yaw*180/Math.PI

// Keep the actual step edges, thinning only the hatch marks that would fall
// within the same two screen pixels. The flight outline stays true to scale.
export function stepLines(flights,scale){
  let d=''
  for(const {pts:[a,b,c,e],steps} of flights){
    const length=scale*Math.hypot(a[0]-e[0],a[1]-e[1])
    const count=Math.min(steps-1,Math.round(length/2.4))
    for(let i=1;i<=count;i++){
      const f=Math.round(i*steps/(count+1))/steps,u=point(a,e,f),v=point(b,c,f)
      d+='M'+pair(point(u,v,.09))+'L'+pair(point(v,u,.09))
    }
  }
  return d
}

// Every polygon is drawn in the same north-up frame. The overview and the
// moving inset share these paths, including oblique courts and side stairs.
export function cartography(world,project=northUp){
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
  let roads='',main='',rooms='',low='',high='',shops='',trees=''
  const paving=[],flights=[]
  const outline=patch=>corners(patch).map(p=>project(p[0],p[1]))
  const frame=pts=>{
    for(const [x,z] of pts){
      minX=Math.min(minX,x);maxX=Math.max(maxX,x)
      minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
    }
  }
  for(const p of world.patches){
    const pts=outline(p),shape=ring(pts)
    frame(pts)
    roads+=shape
    paving.push(pts)
    if(p.meta==='十八梯')main+=shape
    if(p.steps&&pts.length===4)flights.push({pts,steps:p.steps})
  }
  function shop(x,z,a){
    const dx=.94*Math.cos(a),dz=-.94*Math.sin(a)
    shops+='M'+pair(project(x-dx,z-dz))+'L'+pair(project(x+dx,z+dz))
  }
  for(const p of world.mapBlocks??[]){
    const pts=p.perimeter?p.perimeter.map(([x,z])=>project(x,z)):outline(p)
    frame(pts)
    if(p.levels>2)high+=ring(pts)
    else low+=ring(pts)
    if(p.door&&(p.trade>=0||typeof p.form==='number'&&p.form>=6||p.form==='papers')){
      const [x,,z,a]=p.door
      shop(x,z,a)
    }
  }
  // The light wells of the two old blocks are enclosed roof openings,
  // not connected paving. Dimensions follow the two actual roof meshes.
  function court({x,z,angle},a,b,u,v){
    const c=Math.cos(angle),s=Math.sin(angle)
    return ring([[a,u],[b,u],[b,v],[a,v]].map(([i,j])=>project(x+i*c+j*s,z-i*s+j*c)))
  }
  let courts=''
  if(world.east){
    const house=world.east.house24,clinic=world.east.stations.yard35.lot
    if(!world.omitted?.has(siteKey(clinic.x,clinic.y,clinic.z)))courts+=court(clinic,...shanguo35.court)
    if(!world.omitted?.has(siteKey(house.x,house.y,house.z)))courts+=court(house,-.89,1.75,5.5,house.depth-.62-1.95-4.91)
  }
  const kiosk=world.east?.kiosk
  if(kiosk)shop(kiosk.pos[0],kiosk.pos[2],kiosk.angle)
  for(const room of world.interiors){
    const pts=outline(room)
    rooms+=ring(pts)
  }
  for(const tree of world.trees??[]){
    const [x,z]=project(tree.x,tree.z)
    if(!Number.isFinite(x+z))continue
    const r=rounded(Math.min(1.65,(tree.height??7)*.21))
    frame([[x-r,z-r],[x+r,z+r]])
    trees+='M'+pair([x-r,z])+'a'+r+' '+r+' 0 1 0 '+r*2+' 0a'+r+' '+r+' 0 1 0 '+(-r*2)+' 0'
  }
  return {minX,maxX,minZ,maxZ,roads,main,paving,flights,rooms,low,high,courts,shops,trees}
}
