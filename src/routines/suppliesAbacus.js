// A small 13-rod suanpan, two upper beads and five lower beads. Only the
// beads against the central beam contribute to the amount being carried.
import { M, cos, sin, tint, rng } from '../math.js'

const pitch=.02255
// Most of the curvature is visible on the top and sides. The low heel
// immediately over the worktop can be closed with a single oblique facet.
const profile=[-.34,.42,1.32,2.52,-2.52,-1.29].map(a=>[sin(a),cos(a)])

function beads(q,amount,seed){
  const random=rng(seed*73+6181)
  // The turned beads share six normal directions around the rod. Rim
  // normals carry the curvature into the turned shoulder at either end.
  const bands=[-1,-.38,.38,1]
  const normals=bands.map(t=>profile.map(([x,y])=>{
    const s=Math.abs(t)===1?.22:.941
    return q.dir([x*s,y*s,Math.sign(t)*Math.sqrt(1-s*s)])
  }))
  const offsets=bands.map(t=>profile.map(([x,y])=>{
    const r=Math.abs(t)===1?.00184:.01035
    return [r*x,.0126+r*y,t*.00491]
  }))
  const bead=(x,z,col,shine)=>{
    const rings=offsets.map(level=>level.map(([dx,y,dz])=>q.at(x+dx,y,z+dz)))
    for(let i=0;i<6;i++){
      const j=(i+1)%6
      const u=i===0||i===5?shine*.89:i===1||i===4?.826:.54
      const v=i===5?shine*1.54:i===0?shine*1.74:i===1||i===4?.89:.62
      // The underside below the rods is hidden by the frame and lining.
      if(i===3)continue
      for(let k=0;k<3;k++){
        const a=rings[k],b=rings[k+1],f=normals[k],m=normals[k+1]
        const values=k===0?[u*.65,u*.62,u,v]:k===1?[v,u,u*.94,v*.84]:[v*.84,u*.94,u*.59,u*.61]
        q.w.emit(a[i],a[j],b[j],b[i],M.glass,col,values,[0,0,1,1],[f[i],f[j],m[j],m[i]])
      }
    }
  }
  for(let i=-6;i<=6;i++){
    const x=i*pitch
    const digit=i>4?0:Math.floor(amount/10**(4-i))%10
    const n=digit%5,t=digit>=5?1:0
    q.bar([x,.0126,-.0591],[x,.0126,.0591],.00144,M.wood,0x8e724c,4)
    for(let j=0;j<7;j++){
      const upper=j>4,k=upper?j-5:j
      const z=upper?(k<t?.02615+k*.01036:.05382-(1-k)*.01036):
        (k<n?.00767-k*.01036:-.05382+(4-k)*.01036)
      // Replacement beads are slightly paler, with one or two thumb-polished ridges.
      const old=i===-3&&j===2||i===3&&j===5
      const col=old?0x88522c:tint(0x4e2a1c,random(.74,1.19))
      bead(x,z+random(-.000115,.000114),col,random(.935,1.144))
    }
  }
}

export default function abacus(q,amount,seed){
  const elm=0x522d1c,light=0x99623d,brass=0xb2965b
  q.floor(0,.00031,0,.291,.118,M.cloth,0x80735a,[.66,.72,.83,.71])
  for(const s of [-1,1]){
    q.box(s*.151,.0125,0,.012,.025,.136,M.wood,elm,.98,4)
    q.box(0,.0125,.0635*s,.29,.025,.009,M.wood,elm,1,4)
    q.floor(s*.146,.02524,0,.00145,.116,M.plain,light)
    q.floor(0,.02523,.06*s,.285,.0011,M.plain,0x92654a)
    for(const k of [-1,1]){
      const x=s*.15,z=k*.063
      q.floor(x,.0254,k*.056,.013,.024,M.metal,brass,.86)
      q.floor(x-.017*s,.02536,z,.022,.008,M.metal,brass,.94)
      q.panel(x,.018,k*.06825,.012,.015,M.metal,0xab8a4a)
      q.floor(x,.02578,k*.05,.0022,.0025,M.metal,0x563921)
    }
  }
  q.box(0,.0125,.017,.291,.025,.008,M.wood,elm,1,4)
  q.floor(0,.02535,.014,.283,.00124,M.plain,light)
  for(let i=-6;i<=6;i+=3)q.floor(i*pitch,.0254,.017,.003,.003,M.plain,0xe2c779)
  q.w.detail(3,()=>beads(q,amount,seed))
}
