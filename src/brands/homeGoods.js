// Each local frame starts on a supporting surface. Nothing here changes
// the household's lights, movement limits or clock and calendar anchors.
import { M, TAU, abs, cos, sin, rng, unit, uphill } from '../math.js'
import { cupRing } from '../interiorWear.js'
import { ink } from './print.js'
import fava from './fava.js'
import tianyou from './tianyou.js'
import huanghuayuan from './huanghuayuan.js'

export function soyOnShelf(f){
  // Brought forward from the ring where the bottle used to stand.
  huanghuayuan(f.child(.481,0,-.264,.042),{w:.071,h:.248,fill:.62,seed:22})
  f.w.detail(3,()=>{
    cupRing(f,.498,.0008,-.118,.031,0x70442b)
    cupRing(f,.481,.0007,-.264,.03,0x603621)
  })
}

const sx=-.127,sz=-.221,angle=1.141
const c=cos(angle),s=sin(angle)
const sealX=-.334,sealZ=-.239,sealAngle=.847
const sealC=cos(sealAngle),sealS=sin(sealAngle)

// Distance in the packet's own axes. The cloth gets softer contact shading
// at the lifted crimp than under the bulge of the remaining beans.
export function snackDistance(x,z){
  const dx=x-sx,dz=z-sz
  const u=dx*c-dz*s,v=dx*s+dz*c
  const packet=Math.hypot(Math.max(0,abs(u)-.046),Math.max(0,abs(v+.013)-.061))
  const a=x-sealX,b=z-sealZ
  const seam=Math.hypot(Math.max(0,abs(a*sealC-b*sealS)-.039),a*sealS+b*sealC)
  return Math.min(packet,.043+.72*seam)
}

function brokenBean(p){
  // A single split cotyledon. Make a ridged, toasted sugar shell around
  // a lighter broken face. Only the bottom ring lies on the table.
  const r=rng(633),n=13
  const rim=Array.from({length:n},(_,i)=>{
    const angle=TAU*i/n
    const a=cos(angle)*r(.89,1.09),b=sin(angle)*r(.91,1.1)
    const section=(k,h)=>[a*k*.0089,h,(b*k+.25*a*a-.14)*.0062]
    return [section(.72,0),section(1,r(.0023,.0033)),section(r(.79,.93),r(.0047,.0059)),section(.68,r(.0049,.0056))]
  })
  const middle=[-.0011,.0046,.0007]
  for(let i=0;i<n;i++){
    const a=rim[i],b=rim[(i+1)%n]
    p.face(a[0],b[0],b[1],a[1],M.plain,0x894320,[.57,.57,.89,.84])
    p.face(a[1],b[1],b[2],a[2],M.bark,i%3?0xb6692b:0xcf9046)
    p.face(a[2],b[2],b[3],a[3],M.bark,i%4?0x9c541c:0xd58d3c)
    p.face(middle,a[3],b[3],b[3],M.plain,i%4?0xe7c17e:0xc99c5e,[.83,1,.98,.98])
    if(i%3){
      // Amber sugar crumbs on the crack, attached to the exposed half.
      const spot=(u,v)=>middle.map((k,j)=>k+u*(a[3][j]-k)+v*(b[3][j]-k)+(j===1?.0001:0))
      const u=r(.23,.34),v=r(.19,.37)
      const h=spot(u,v+.19)
      p.face(spot(u,v),spot(u+.13,v),h,h,M.plain,i%2?0xa35c2a:0xfae4b4)
    }
  }
}

function tornSeam(p){
  // Use the missing part of this very packet's print. The middle of the
  // laminate lies flat, with one end curled from the pull and a punched eye.
  const r=rng(7572),cols=[0,.082,.193,.288,.391,.478,.5,.522,.628,.711,.788,.852,.937,1]
  const rows=[.865,.922,.937,.952,1]
  const grid=cols.map((u,i)=>{
    const tear=r(-.006,.005),end=r(-.0011,0)
    return rows.map((v,j)=>{
      const corner=Math.abs(i-6)===1&&Math.abs(j-2)===1
      const a=corner?.5+.707*(u-.5):u,b=corner?.937+.707*(v-.937):v
      const z=.196*(b-.933+(j===0?tear:j===4?end:0))
      const curl=Math.max(0,(a-.711)/.289),lip=Math.max(0,(.288-a)/.288)
      const ridge=Math.max(0,(a-.288)*(.711-a))*.026
      const h=(.006-.25*z)*lip*lip+(.017+.52*z)*curl*curl+ridge*(1-26*z)
      const x=.136*(a-.5)-.0085*curl**3+.0017*lip
      return [x,h+.0004,z]
    })
  })
  const hem=(a,b)=>p.face([a[0],a[1]-.0004,a[2]],[b[0],b[1]-.0004,b[2]],b,a,M.metal,0xb6a184)
  const light=[.83,.74,1.1,.9,.84,.91,.89,.91,1,.84,.96,1.14,.89,.65]
  for(let i=1;i<cols.length;i++){
    const a=grid[i-1],b=grid[i]
    for(let j=1;j<rows.length;j++){
      if((i===6||i===7)&&(j===2||j===3))continue
      const [m,col,uv]=ink(p,'fava/front',cols[i-1],rows[j-1],cols[i]-cols[i-1],rows[j]-rows[j-1])
      p.face(a[j-1],b[j-1],b[j],a[j],m,col,[.91*light[i-1],.91*light[i],light[i],light[i-1]],uv)
    }
    hem(a[0],b[0])
    hem(b[4],a[4])
  }
}

function teaTrace(p){
  // Dried tea has collected on one edge of the old enamel cup mark.
  const r=rng(312),n=23
  const at=(a,d)=>[d*cos(a),.00115,d*sin(a)]
  for(let i=0;i<n;i++){
    if(i===2||i===7||i===16||i>18)continue
    const a=i*TAU/n,b=a+r(.16,.273),d=r(.0369,.0379)
    const w=r(.0004,.00195)
    p.face(at(a,d),at(b,d),at(b,d+w*.56),at(a,d+w),M.cloth,i%3?0x80512e:0x78462d,r(.79,1.1))
  }
}

export function snackOnTable(f){
  const p=f.child(sx,0,sz,angle)
  fava(p,{w:.136,h:.196,d:.037,variant:'open',flat:true,seed:17})
  f.w.detail(3,()=>{
    tornSeam(f.child(sealX,0,sealZ,sealAngle))
    teaTrace(f.child(-.272,0,-.111))
    brokenBean(p.child(-.043,0,.143,.39))
    const r=rng(293)
    for(let i=0;i<10;i++){
      const x=r(-.059,-.016),z=r(.111,.151)
      if(Math.hypot(x+.043,z-.143)<.011)continue
      const w=r(.0009,.0023),h=r(.0004,.0017)
      const edge=[[x-w,0,z],[x+w,0,z-w*.61],[x,0,z+w]],top=[x+w*.19,h,z]
      const col=i%4===0?0xd7b371:i%2?0xba6925:0x8d411b
      for(let j=0;j<3;j++)p.face(edge[j],edge[(j+1)%3],top,top,M.bark,col,[.71,.68,1.14,1.14])
    }
  })
}

// Interpolate the normal across each shallow bead to keep the reflection
// of the doorway moving continuously while the player walks past it.
function bead(f,x,z,r){
  const p=f.child(x,.00015,z,.28)
  const n=r>.004?11:7,h=Math.min(.00155,.33*r)
  const top=p.at(-.13*r,h,.12*r)
  const rim=Array.from({length:n},(_,i)=>{
    const a=i*TAU/n,u=cos(a),v=sin(a),k=1+.11*sin(a*3)
    const lip=p.at(.85*r*k*u,0,r*k*v)
    const point=p.at(.56*r*k*u,h*.66,r*k*.69*v)
    const normal=p.dir(unit([u,.64*r/h,v*.85]))
    const light=.71+.57*Math.max(0,v)**3
    return {lip,point,normal,light}
  })
  for(let i=0;i<n;i++){
    const a=rim[i],b=rim[(i+1)%n]
    f.w.emit(a.lip,b.lip,b.point,a.point,M.plain,0x543321,[.46,.46,b.light,a.light])
    f.w.emit(a.point,b.point,top,top,M.glass,0x52331f,[a.light,b.light,.65,.65],undefined,[a.normal,b.normal,uphill,uphill])
    if(i===n-2){
      const spot=(u,v)=>a.point.map((k,j)=>k+u*(b.point[j]-k)+v*(top[j]-k)+(j===1?.00008:0))
      f.w.emit(spot(.13,.16),spot(.71,.13),spot(.53,.37),spot(.23,.39),M.glass,0xe8deb7)
    }
  }
}

// The short side of the creased milk carton faces the front window.
export const milkFootprint=[.286,-.183,.023,.033]
export function rinsedCarton(f){
  const [x,z]=milkFootprint
  tianyou(f.child(x,0,z,-1.538),{empty:true,seed:53})
  f.w.detail(3,()=>{
    // Small darkened patches of wet wood and a bead catching the window.
    const drops=[[.236,-.169,.0056],[.254,-.156,.003],[.267,-.126,.0036],
      [.276,-.104,.0046],[.299,-.089,.002],[.279,-.135,.0023]]
    for(const [u,v,k] of drops)bead(f,u,v,k)
  })
}
