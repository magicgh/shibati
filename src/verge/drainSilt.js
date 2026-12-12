import { M, PI, TAU, mix, sin, cos, tint, rng, blend } from '../math.js'

// Rain carries light debris to the downhill end of a tread. Its leading
// edge catches on a narrow bank of grit while a softer tail trails uphill.
// The middle of the channel remains open for the existing wet-stone pass.
export function drift(f,seed,c,site){
  const r=rng(seed^0x78c19bf)
  const down=site.side>0?-1:1
  const damp=site.moisture??.44
  const front=r(.047,.073)
  const at=(s,z,h=0)=>site.project(down*s,z,h)
  const color=damp>.65?0x637039:0x8b7248
  let prev
  for(let i=0;i<=11;i++){
    const t=i/11,x=mix(front-.019,.108,t)
    const z=r(-.004,.004),crest=sin(PI*t)
    const h=crest*r(.005,.013)
    const q=[at(x,-r(.012,.017)),at(x,z,h+.00038),at(x,r(.013,.017))]
    if(prev){
      const k=tint(color,r(.86,1.27))
      f.face(prev[0],q[0],q[1],prev[1],M.stone,k,[.61,.68,1.33,1.24],[t,0,.12,.14])
      f.face(prev[1],q[1],q[2],prev[2],M.bark,k,[1.03,1.28,.6,.65],[t,.16,.12,.12])
    }
    prev=q
  }
  const trapped=rng(seed^0x7817)()
  if(trapped>.75)fallenLeaf(f,c,r,at,down,front,damp)
  else if(trapped>.36)wash(f,r,at,front)
  else {
    // A few thin fibrous strands from an old broom. The bound end
    // disappears into the packed sediment and the tips drag on the bed.
    const n=Math.floor(r(4,8))
    const head=at(front+.006,0,.002)
    for(let j=0;j<n;j++){
      const z=r(-.015,.015),h=r(.002,.008)
      const a=at(front-r(.038,.062),z*.54,h),b=at(r(-.102,-.061),z)
      const straw=j%3?0xc5a569:0x625635
      f.bar(head,a,.0012,M.bark,straw,3,.00087)
      f.bar(a,b,.00087,M.bark,straw,3,.00037)
    }
  }
  // A few pale flecks are caught in the downstream silt, others sit right
  // against the wall-side bank. The bases extend below the bank to stone.
  f.w.detail(3,()=>{
    for(let i=0;i<13;i++){
      const x=r(front,.102),z=r(-.011,.011)
      const h=r(.005,.016),radius=r(.0012,.0048)
      const tip=at(x,z,h)
      const pigment=r()<.36?0xccac7c:0x736444
      const q=[]
      for(let j=0;j<6;j++){
        const t=TAU*(j+r(-.17,.17))/6
        q.push(at(x+radius*sin(t),z+.84*radius*cos(t)))
      }
      for(let j=0;j<6;j+=2)
        f.face(tip,q[j],q[j+1],q[(j+2)%6],M.concrete,pigment,[1.36,.7,.76,.61])
    }
  })
}

function wash(f,r,at,front){
  const count=Math.floor(r(3,6))
  for(let k=0;k<count;k++){
    const end=r(-.082,-.013),z=r(-.011,.011)
    const width=r(.002,.0046),phase=r(0,TAU)
    const color=k===1?0xbd8f4c:0x897744
    let prev
    for(let j=0;j<=5;j++){
      const t=j*.2,x=mix(front+.009,end,t)
      const centre=t*z+.0024*sin(phase+t*4)
      const w=width*(1.06-t)
      const h=sin(PI*t)*r(.002,.012)
      const pair=[at(x,centre-w,h),at(x,centre+w,Math.max(0,h+w*(.15+sin(phase+t*3))))]
      if(prev)f.face(prev[0],prev[1],pair[1],pair[0],M.ficus,color,[.62,.91,1.15,1.33],[.29,t-.2,.43,.2])
      prev=pair
    }
  }
}

function fallenLeaf(f,c,r,at,down,front,damp){
  // A soaked leaf hugs the ground at its narrow rib. The mottled margins
  // fold upwards in the channel. Leave some of the outer arcs eaten away.
  const phase=r(0,TAU),tears=r(.16,.61)
  const span=r(.069,.106),width=r(.009,.0146)
  const fall=c.season===3||c.season===1
  const pale=fall?0xc78a39:damp>.61?0x96753c:0xb07943
  const hot=fall?0xf1b561:0xc5924b
  const offset=front-.022
  const curl=r(.0047,.011)
  const pigment=tint(pale,r(.8,1.21))
  let prev
  const lost=r()<.34
  for(let i=0;i<=10;i++){
    const t=i*.1,x=offset-span*(1-t),shape=.018+.98*sin(PI*t)**.81
    const z=.0023*sin(phase+t*3)
    const h=i>=4&&i<=6?0:curl*(.57*(1-t)**5+t**7*.66)
    const rib=at(x,z,h)
    const row=[rib]
    for(const side of [1,-1]){
      const angle=phase+t*5+side,folded=.61+.36*cos(angle)
      const w=shape*width*r(.86,1.08)
      const k=r()<tears?r(.36,.86):1
      const extent=w*side
      row.push(at(x+w*.18,z+extent*.38,h+.32*w*folded))
      row.push(at(x+extent*.17,z+extent*.88*k,h+w*folded*k))
    }
    if(prev){
      for(const j of [1,3]){
        const m=tint(pigment,r(.78,1.25))
        f.face(prev[0],row[0],row[j],prev[j],M.ficus,m,[1.33,1.31,.93,1.1],[.49,t-.1,j===1?.14:-.14,.1])
        if(lost&&r()<.43)continue
        f.face(prev[j],row[j],row[j+1],prev[j+1],M.ficus,m,[1.12,1.03,.72,.89],[.46,t-.1,.41,.1])
        if(i>1&&i<10&&r()<.36)f.w.detail(3,()=>{
          const a=blend(prev[0],prev[j],.1),b=blend(row[j],row[j+1],.96)
          a[1]+=.0002;b[1]+=.0002
          f.face(a,[a[0]+.00068*down,a[1],a[2]],b,b,M.plain,hot,.98)
        })
      }
      const a=prev[0],b=rib
      f.face(a,[a[0],a[1]+.0003,a[2]+.00072],[b[0],b[1]+.0003,b[2]+.00072],b,M.ficus,hot,1.18)
    }
    prev=row
  }
}
