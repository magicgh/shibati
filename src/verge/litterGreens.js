import { M, sin, cos, tint, mix, TAU } from '../math.js'

// A vegetable knife takes long irregular ribbons of skin off a daikon.
// The rolled end shows both the green shoulder and the pale cut face.
export function peel(f,r,site,p,season){
  const phase=r(0,TAU),curl=r(.3,.76),n=15
  const outer=[0x849550,0x94a25e,0x9b944e,0x829663][season]
  const damp=1-.22*site.moisture
  const length=r(33,53),width=r(6,14)
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n
    const bend=Math.max(0,t-.67)*15
    const x=sin(phase+4*t)*12+cos(6*t)*5
    const z=length*(Math.min(t,.67)*2.43-.87)+8*sin(bend)
    const h=.49+8*(1-cos(bend))*damp
    const w=width*(.48+.53*sin(3.42*t))
    const fold=1.72+2*sin(t*15)
    const row=[p(x-w+r(-2,2),z,h+.29+Math.max(fold,0)),p(x,z,h),
      p(x+w*.73,z,h+1.4),p(x+w+r(-1,2),z,h+2.8)]
    if(prev)for(let j=0;j<3;j++){
      const c=j===2?outer:i>12?0xb7af77:0xdad4a7
      f.face(prev[j],row[j],row[j+1],prev[j+1],M.cloth,tint(c,damp*r(.91,1.15)))
    }
    prev=row
  }
  // Little pieces of bruised stalk beside the cut edge.
  for(const [x,z,side] of [[-23,-37,-1],[20,21,1],[24,46,1]]){
    const w=r(4,9),s=r(7,16)
    const a=p(x,z,.49),b=p(x+side*5,z-s,1.4),c=p(x+side*w,z,6.1)
    const d=p(x+side*3,z+s*.78,.7)
    f.face(a,b,c,d,M.cloth,0xc1b577)
    f.face(b,p(x+side*(w+5),z-5,.52),p(x+side*(w+2),z+s,.51),c,M.cloth,outer,.91)
  }
}

// Discarded outer cabbage leaves. A pale snapped rib runs down to the
// broken stalk. Seasonal wilting collapses the wavy hem against the slab.
export function greens(f,r,site,p,season){
  const size=r(.81,1.04),length=r(51,68)*size
  const dry=[.33,.26,.77,.63][season]*(1-.58*site.moisture)
  const base=[0x728c3e,0x698b42,0x788548,0x8b8143][season]
  const mid=[0xbeb571,0xb6bb78,0xadab6e,0xbfa76c][season]
  const wilt=1-.39*dry,phase=r(0,TAU)
  const ratios=[-1,-.56,-.104,.061,.57,1]
  let prev
  for(let i=0;i<=11;i++){
    const t=i/11,fold=sin(phase+8*t),rib=2*t-1
    const shape=(.17+Math.max(0,sin(2.83*t))**.77)*size
    const row=[]
    for(let j=0;j<ratios.length;j++){
      const v=ratios[j],lip=Math.abs(v)>.9,root=Math.abs(v)<.2
      const bite=lip&&i>2?r(-7.8,3.2):0
      const x=rib*length+(i===11?r(-13,6):lip?r(-3.5,2):0)
      const z=v*(29*shape+bite)+fold*6
      const edge=lip?Math.max(0,cos(19*t+v*1.69+phase))*12:0
      const y=.42+(root?1.1+3.2*(1-t):r(0,.8))+wilt*(v*v*(2+edge)+Math.max(0,fold)*3)
      row.push(p(x,z,y))
      if(i&&j){
        const c=j===3?mid:i===1&&j!==1?0x9a9b5d:base
        const faded=lip&&r()<dry*.73?0x8b773f:c
        f.face(prev[j-1],row[j-1],row[j],prev[j],M.cloth,tint(faded,r(.87,1.12)),
          [.81,.96,.97+.066*fold,.87])
      }
    }
    if(i&&i%2===0)for(const side of [-1,1]){
      // Each vein branches from the midrib and dies into the leaf margin.
      const k=side<0?2:3
      const point=(s,t)=>prev[k].map((x,j)=>mix(mix(x,row[k][j],t),row[k+side][j],s)+(j===1?.00034:0))
      f.face(point(.04,.01),point(.04,.27),point(.94,.98),point(.94,.87),M.cloth,mid,.88)
    }
    prev=row
  }
  // Shredded trimmings accumulate on the downhill side of the leaf.
  const n=season===1?6:4
  for(let j=0;j<n;j++){
    const x=r(-64,63),z=(j%2?1:-1)*r(45,54)
    const tip=p(x+13,z+3,.54)
    const a=p(x+3,z-6,.66),b=p(x+5,z+1,4.61),c=p(x+4,z+5,.57)
    f.face(p(x-7,z+2,.68),a,b,c,M.cloth,tint(base,r(.78,1.18)))
    f.face(a,tip,c,b,M.cloth,tint(mid,r(.73,.88)))
  }
}

// The thin outer skins of garlic are pink at the root and straw-coloured
// where they separate from the clove. Little sections curl back on themselves.
export function garlic(f,r,site,p,season){
  const pale=[0xd9caab,0xd2c2a3,0xbfa786,0xc5a98d][season]
  const damp=1-.31*site.moisture
  const n=3+Math.floor(r(0,3))
  for(let k=0;k<n;k++){
    const a=TAU*(k+r(-.13,.12))/n,dx=r(23,35)*cos(a),dz=r(21,31)*sin(a)
    const L=r(17,33),b=r(5.7,11)
    const turn=a+r(-1,1),c=cos(turn),s=sin(turn)
    const colour=k%3===1?0xb38978:pale
    let prev
    for(let i=0;i<=6;i++){
      const t=i/6,belly=Math.max(0,sin(t*3.06))**.66
      const row=[]
      for(const v of [-1,-.14,.21,1]){
        const x=L*(t-.49),z=b*(v*belly+.41*t*t)+r(-.83,.87)
        const y=.35+damp*(2.1*v*v+6.8*t**3+2.5*Math.max(0,cos(t*5+k)))*r(.54,1.26)
        row.push(p(dx+c*x+s*z,dz-s*x+c*z,y))
      }
      if(prev)for(let j=0;j<3;j++){
        const c=j===1?pale:colour
        f.face(prev[j],row[j],row[j+1],prev[j+1],M.cloth,tint(c,r(.89,1.13)),[.8,.96,1.08,.72])
      }
      prev=row
    }
  }
  for(let j=0;j<4;j++){
    const x=r(-53,31),z=r(35,42),a=p(x,z,.54),b=p(x+16,z+6,.66)
    const c=p(x+13,z-.6,2.83),d=p(x+8,z-1,.82)
    f.face(a,d,c,b,M.bark,tint(0xb99960,r(.78,1.12)))
  }
}

// A trimmed root tuft, fibres and a few bruised leaves from a noodle stall.
export function scallion(f,r,site,p,season){
  const green=[0x748446,0x56853b,0x50713c,0x798037][season]
  const n=r()<.56?2:3
  for(let k=0;k<n;k++){
    // The trimmed white root is shorter than the discarded leaf tips.
    const size=k===0?r(13,29):r(19,49),base=-36+k*11,cut=(k-1)*16+7
    const phase=r(0,TAU),tilt=r(-.24,.28)
    const bend=t=>cut+sin(phase+3.5*t)*4+t*tilt*size
    let prev
    for(let i=0;i<=7;i++){
      const t=i/7,x=base+2*size*t,z=bend(t),w=r(2.8,4.9)*(1-.23*t)
      const y=.39+Math.max(0,cos(6*t+phase))*2
      const row=[p(x,z-w,y),p(x,z-.61*w,y+w),p(x,z+.43*w,y+1.13*w),p(x,z+w,y+.12)]
      if(prev)for(let j=0;j<3;j++){
        const colour=k===0?i<3?0xcdbf8a:i<5?0x9c9d59:green:green
        f.face(prev[j],row[j],row[j+1],prev[j+1],M.cloth,tint(colour,j===1?1.13:r(.72,.91)))
      }
      prev=row
    }
    if(k)continue
    const stem=bend(0)
    for(let i=0;i<9;i++){
      const y=r(1.2,3),span=r(7,26),dw=r(-12,16),z=stem+r(-2,2)
      const tip=p(base-span,z+dw,.52)
      f.face(p(base,z,y),p(base,z+1.1,y+1),p(base-.46*span,z+.21*dw,3),tip,M.wood,0xc2a474)
    }
  }
}

// Loose wet tea thrown out with the last rinse. Dark steeped leaves and
// ochre stems pile tightly at one end, with a few caught on the paving.
export function tea(f,r,site,p,season){
  const n=[17,24,29,20][season]
  const shade=1-.27*site.moisture
  for(let k=0;k<n;k++){
    const a=r(0,TAU),spread=k%5===1?r(26,69):r(1,24)
    const x=spread*cos(a),z=spread*.6*sin(a),len=r(6,15),w=r(1.1,3.2)
    const b=a+r(-1,1.7),c=cos(b),s=sin(b)
    const at=(u,v,h)=>p(x+len*u*c+w*v*s,z-len*u*s+w*v*c,h)
    const mid=at(-.17,.12,r(2.7,6)),left=at(-.09,-1,.52),right=at(.14,1,.43)
    const tip=at(1,.3,.78)
    const col=k%4===1?0x876538:k%3?0x514719:0x544321
    f.face(at(-1,.36,.54),left,mid,right,M.bark,tint(col,shade))
    f.face(left,tip,right,mid,M.cloth,tint(col,shade*1.27))
  }
}
