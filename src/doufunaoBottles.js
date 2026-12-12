import { M, TAU, cos, sin, hypot, tint } from './math.js'
import { cylinder, turned } from './interiorProps.js'
import { contact } from './noodlePottery.js'

// These bottles are already open and used as dispensers. Keep the worn
// parts of the label and the fill line attached to the same glass profile.
// Heights in mm, measured from the bottom of each returnable bottle.
const bottles={
  vinegar:{
    n:20,lid:0xb52f17,glass:0x374831,full:0x2f1c11,
    profile:[[0,27,.51],[3,31,.72],[9,32,.97],[13,32.7,.76],
      [16,32.4,.96],[26,32.4],[119,32.4,1,'paper'],[133,32.4],
      [141,31.7],[150,29.4],[159,24.8],[166,19],[173,14.8],
      [185,13.4],[214,12.1],[218,13.3],[221,13.3],[223,12.6]],
    fill:[116,157],cap:222
  },
  soy:{
    n:20,lid:0xe3ae19,glass:0x71501f,full:0x261910,
    profile:[[0,29,.56],[4,34,.84],[10,35.2,.8],[12,34.8,.64],
      [16,35.5],[127,35.5,1,'paper'],[137,35.3],[146,33.2],[153,29.4],
      [164,23.8],[172,20.5],[182,18.65],[191,18.3],
      [222,15.1,.96,'sleeve'],[225,16.3],[228,16]],
    fill:[122,168],cap:226
  }
}

export function cruet(f,ink,name,remaining){
  const {n,lid,glass,full,profile,fill,cap}=bottles[name],red=name==='vinegar'
  contact(f,0,.00075,0,.039,0x79684d)
  const level=fill[0]+(fill[1]-fill[0])*remaining
  let rows=profile
  const below=profile.findIndex(p=>p[0]>level)-1
  const [ya,ra]=profile[below],[yb,rb,_,coat]=profile[below+1]
  if(!coat&&level-ya>1&&yb-level>1){
    const r=ra+(rb-ra)*(level-ya)/(yb-ya)
    rows=profile.slice()
    rows.splice(below+1,0,[level-.59,r,.76],[level+.43,r,1.33])
  }
  let last
  for(let j=0;j<rows.length;j++){
    const [h,r,shade=1,belt]=rows[j]
    const low=rows[Math.max(0,j-1)],high=rows[Math.min(rows.length-1,j+1)]
    const dh=high[0]-low[0],dr=high[1]-low[1],unit=1/hypot(dh,dr)
    const points=[]
    for(let i=0;i<=n;i++){
      const t=TAU*(i/n-.5),s=sin(t),c=cos(t)
      const ripple=belt==='paper'?.48*sin(t*4+.83):belt==='sleeve'?-1.2-1.38*cos(t*2-.36):0
      const y=(h+ripple)*.001
      points.push({p:f.at(.001*r*s,y,-.001*r*c),normal:f.dir([s*dh*unit,-dr*unit,-c*dh*unit]),
        light:shade*(.937+.096*c+.061*cos(3*t-.2))})
    }
    if(last)for(let i=0;i<n;i++){
      const q=[last[i],last[i+1],points[i+1],points[i]],k=i-n/4
      const front=k>=0&&k<n/2
      let m=M.bottle,col=h>level+.5?glass:full
      let uv=[i/n,low[0]/cap,1/n,(h-low[0])/cap]
      if(belt==='paper'){
        if(front&&ink){
          m=M.sticker;col=0xffffff
          uv=ink(name,k*2/n,0,2/n,1)
        }else{
          m=M.plain;col=red?0x973320:0xd69832
        }
      }else if(belt==='sleeve'){
        m=M.plain;col=i===7||i===12?0xa23522:0xe0ab12
      }
      f.w.emit(...q.map(v=>v.p),m,col,q.map(v=>v.light),uv,q.map(v=>v.normal))
    }
    last=points
  }
  // Two different screw closures. The soft red ring below the vinegar
  // spout is separated from the cap by a narrow dark break.
  const p=f.child(0,cap*.001,0),r=red?.0143:.0167,h=red?.017:.020
  const worn=tint(lid,.7)
  cylinder(p,0,-.0038,0,r,.0035,worn,M.plain,16,r,false)
  turned(p,0,0,0,[[-.001,.93*r,.69],[.001,1.05*r,.96],
    [h-.003,r,.98],[h,r*.929,1.09],[h,.006,.96]],lid,M.plain,16)
  cylinder(p,0,h-.001,0,.007,.005,tint(lid,1.16),M.plain,10,.0053)
  cylinder(p,0,h+.004,0,.0034,.00037,0x2a170c,M.plain,8)
  f.w.detail(3,()=>{
    for(let i=0;i<16;i++){
      const t=i*TAU/16,x=r*cos(t),z=r*sin(t)
      p.bar([x*1.05,.001,z*1.05],[x,h-.003,z],.00072,M.plain,tint(lid,1.21),3)
    }
    // A partially dried trail follows the slope of each spout.
    const g=p.child(0,0,0,red?-.35:.42)
    const trail=[[h+.004,.00545],[h+.00033,.0071],[h+.00035,r*.93],[h-.003,r+.00031],[.003,r*1.057]]
    for(let i=1;i<trail.length;i++){
      const at=(i,s)=>[s*(.00154-i*.000219)-.00032*i,trail[i][0],-trail[i][1]]
      g.face(at(i,-1),at(i,1),at(i-1,1),at(i-1,-1),M.plain,0x55331c)
    }
  })
}
