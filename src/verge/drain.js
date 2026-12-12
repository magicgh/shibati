import { M, sin, cos, TAU, rng, tint, clamp } from '../math.js'
import { drift } from './drainSilt.js'
import cover from './drainCover.js'
import inlet from './drainGrate.js'
import { crown, chip, glass } from './drainDebris.js'

// Local +z is the retaining-wall side. The centre is the actual exposed
// channel bed, 37 mm below the nominal tread. Never reset the world RNG.
export function deposit(seed){
  const choice=rng(Math.imul(seed^0x207a81d,0x85ebca6b))()
  if(choice<.153)return 'inlet'
  if(choice<.279)return 'cap'
  if(choice<.487)return 'glass'
  if(choice<.803)return 'grit'
  return 'silt'
}

// Short fragments of a tide line. Its edges follow the stone, while tiny
// tufts grow on the damp, sheltered side. Weathering uses the existing wet
// stone material. Nothing in this module adds water or changes the runoff.
function fringe(f,r,site,season,a,b){
  const damp=.35*site.shade+.65*site.moisture
  const moss=r()<.26+.61*damp
  const n=Math.max(4,Math.round((b-a)/.012))
  const phase=r(0,6.28),side=r()<.75?1:-1
  const breadth=r(.007,.016)*(.95+.22*damp)
  const tintMoss=[0x76693b,0x7d923c,0x5e813b,0x818337][season]||0x68773c
  const silt=r()<.52?0x706247:0x686442
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n, x=a+(b-a)*t
    const edge=side*r(.009,.0162)
    const d=breadth*(.11+.89*sin(t*Math.PI))*(.77+.18*sin(i+phase)+r(-.12,.21))
    const z=edge-side*d
    const q=[site.project(x,z,.00039),site.project(x,edge,.00039)]
    if(prev){
      const c=tint(moss?tintMoss:silt,r(.77,1.21))
      const u=(q[0][0]+prev[0][0])*.5
      const bank=(prev[0][2]+z)*.5
      // A large UV frequency brings out individual grains in the wet sand.
      f.face(prev[0],q[0],q[1],prev[1],M.stone,moss?0x544f36:c,[.69,.77,.91,.85],[t,.13,.195,.147])
      if(moss&&r()<.86){
        // Separate cushions rather than a ribbon of moss. A low, six-sided
        // edge beds into the silt. The brighter tips vary independently.
        const x0=u+r(-.0013,.0013)
        const z0=clamp(bank+side*d*r(.13,.66),-.0108,.0108)
        const w=r(.0044,.0076),depth=r(.0032,.0061)
        const h=r(.0012,.0037)*(season===0?.77:1)
        const centre=site.project(x0,z0,h)
        const rim=[]
        for(let k=0;k<6;k++){
          const a=k*TAU/6+r(-.22,.22),scale=r(.61,1)
          rim.push(site.project(x0+w*cos(a)*scale,z0+depth*sin(a)*scale,.00041))
        }
        for(let k=0;k<6;k+=2){
          f.face(centre,rim[k],rim[k+1],rim[(k+2)%6],M.stone,c,[1.29,.92,.75,.85],
            [t,.13+k*.03,.091,.076])
        }
        f.w.detail(3,()=>{
          const count=Math.floor(r(2,7))
          for(let j=0;j<count;j++){
            const height=r(.003,.0083)*(season===0?.67:1)
            const a=r(0,TAU),span=r(.0008,.0039)
            const px=x0+sin(a)*span,pz=z0+cos(a)*span
            const dx=sin(a)*r(.0006,.003),dz=cos(a)*r(.0007,.0021)
            f.face(site.project(px-.00054,pz,.00023),site.project(px+.00049,pz,.00023),
              site.project(px+dx+.00034,pz+dz,height*.87),site.project(px+dx-.00016,pz+dz,height),M.plain,
              tint(c,r(1.18,1.53)),[.58,.68,1.29,1.56])
          }
        })
      }else if(r()<.52){
        // Thin calcareous streak next to the older dark tide mark.
        f.face(site.project(u-.003,bank,.001),q[0],site.project(x,z-side*.0013,.00074),
          site.project(u-.005,bank-side*.0009,.00086),M.concrete,0x9f977c,.79)
      }
    }
    prev=q
    if(i>0&&i<n&&r()<.6)f.w.detail(3,()=>{
      // Flakes of lime and grit just beyond the line where the silt dries.
      const u=x+r(-.002,.002),v=z-side*r(.0015,.0035)
      const w=r(.0007,.0021),d=r(.0006,.0014)
      const p=site.project(u,v,r(.00065,.0018))
      f.face(site.project(u-w,v-d),site.project(u+w,v-d*.43),p,p,M.stone,0xbaab87,1.05)
      f.face(site.project(u+w,v-d*.43),site.project(u,v+d),site.project(u-w,v-d),p,
        M.stone,r()<.62?0x88684c:0xa09b7a,.98)
    })
  }
}

export default function drain(f,seed,c,site){
  const r=rng(seed^98173)
  if(site.variant==='cover')return cover(f,r,site)
  const type=deposit(seed)
  if(type==='inlet')return inlet(f,r,site)
  const side=r()<.5?1:-1
  if(type==='silt'){
    const uphill=site.side>0?1:-1
    fringe(f,r,site,c.season,uphill>0?.065:-.107,uphill>0?.107:-.065)
    drift(f,seed,c,site)
    return
  }
  if(type==='cap'){
    crown(f,r,site,side*r(.004,.026),r(-.001,.001))
    chip(f,r,site,side*r(.061,.093),r(-.004,.003),.48)
  }else{
    // Pack into unequal gaps. Each piece uses its own maximum footprint
    // so even the largest broken edge cannot protrude into the next chip.
    const count=type==='grit'?Math.floor(r(2,5)):Math.floor(r(2,4))
    let left=r(-.032,-.018)
    for(let i=0;i<count;i++){
      const s=i===0?r(.78,.98):r(.33,.66)
      const shard=type==='glass'&&(i===0||r()<.62)
      const span=s*(shard?.0197:.0176)
      if(left+2*span>.109)break
      const z=r(-.006,.006)*(1.5-s)
      const x=side*(left+span)
      if(shard)glass(f,r,site,x,z,s)
      else chip(f,r,site,x,z,s)
      left+=2*span+r(.0014,.015)
    }
  }
  const start=r(.039,.054)
  fringe(f,r,site,c.season,side>0?-.107:start,side>0?-start:.107)
}
