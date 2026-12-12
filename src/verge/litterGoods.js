import { M, TAU, sin, cos, mix, tint } from '../math.js'
import { printFragment } from './litterPrint.js'
import { crease } from './litterShade.js'

// A thin waxed cup lying on its side. The rim has been stepped on, leaving
// the opening oval and an indentation near the middle of the printed band.
export function cup(f,r,site,p){
  const L=r(37,46),taper=r(.51,.68),heel=r(14,19),seam=r(.2,.75)
  const phase=r(0,TAU),wet=.93-.23*site.moisture,steps=12
  const get=(u,i,out=0)=>{
    const a=TAU*i/steps,bend=sin(a),pinch=Math.max(0,1-Math.abs(u-seam)*4)
    const w=27+11*u+out
    const dent=pinch*4*(.47+sin(phase+3*a))
    const radius=mix(heel,w*taper,u)+out
    const x=L*(2*u-1)+u*sin(a*4+phase)*1.7+dent
    const z=cos(a)*(w-dent)+sin(u*4)*1.44
    const h=.53+(1+bend)*(radius-.81*dent)+u*2.3*(1+bend)*cos(a)
    return p(x,z,h)
  }
  crease(f,p,1,2,L,15)
  const rings=[0,.052,.16,seam,.83,.96,1]
  // On an open cup the paper liner is visible. Pull it in from the
  // printed side around the same creases so the outer ink cannot show.
  const inner=(u,i)=>{
    const [x,y,z]=get(u,i,-.74)
    return [x,y+.00068,z]
  }
  for(let i=0;i<steps;i++){
    const bottom=[get(0,i),get(0,i+1)],light=.91+.14*sin(TAU*(i+.5)/steps)
    const center=p(-L,0,heel)
    f.face(center,...bottom,bottom[1],M.cloth,0xb4a98f,light*.77)
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j],verts=[get(a,i),get(a,i+1),get(b,i+1),get(b,i)]
      printFragment(f,site,6,verts,light*wet,i/steps,a,(i+1)/steps,b)
      const from=j===1?.032:a
      f.face(inner(from,i),inner(b,i),inner(b,i+1),inner(from,i+1),
        M.cloth,i===8&&b<.82?0xae8152:0xe2d2ae,[.55+.32*a,.55+.32*b,.59+.31*b,.59+.31*a])
    }
    const rim=(i,u,k)=>get(u,i,k)
    const a=get(1,i),b=get(1,i+1),e=rim(i+1,.99,1.1),d=rim(i,.99,1.1)
    f.face(a,b,inner(1,i+1),inner(1,i),M.cloth,0xe1d6bd,light)
    f.face(a,b,e,d,M.plain,0xe8dfc8,light)
    f.face(d,e,get(.963,i+1),get(.963,i),M.cloth,0xbcb6a0,light)
    // Tea residue inside the heel, following the slope of the crushed cup.
    const q0=inner(.032,i),q1=inner(.032,i+1)
    const mid=p(-L*.936,0,heel)
    f.face(mid,q0,q1,q1,M.cloth,i>=7&&i<=10?0x78472a:0xa19880,.54)
  }
}

// Discarded tickets and lost counterfoils. The ticket has already been
// torn off a roll. The last row of fibres buckles against a shoe crease.
export function ticket(f,r,site,p){
  const id=site.trade==='cinema'?9:['repair','wash','tailor','shine','phone'].includes(site.trade)?10:7
  const w=r(49,69),d=r(26,40),curl=r(4.2,12)*(1-site.moisture*.64)
  const n=8,bend=r(.23,.79),skew=r(-3,4)
  const rows=[0,.18,.42,.69,.94,1]
  let previous
  for(const [j,v] of rows.entries()){
    const row=[]
    for(let i=0;i<=n;i++){
      const u=i/n
      const crimp=Math.max(0,1-Math.abs(u-bend+v*.26)*5.2)
      const peel=Math.max(0,1-u*1.5-v*1.7)
      const x=w*(u-.5)+v*skew+(i===0?r(-2,1):0)+peel*peel*5
      const z=d*(v-.5)+(v===1?r(-2.7,.79):0)
      row.push(p(x,z,.49+peel*peel*curl+crimp*3.6+r(0,.6)))
      if(i&&j)printFragment(f,site,id,[previous[i-1],previous[i],row[i],row[i-1]],
        .85+.12*crimp,(i-1)/n,rows[j-1],u,v)
    }
    previous=row
  }
}

// The cut edges of a broken carton expose the two paper liners and waves
// of corrugation. Its slick tape lifts away along the last crease.
export function carton(f,r,site,p){
  // A ripped flap, often only a small corner of the carton. The tape
  // resists folding. The wetted fibres on either side of it flatten.
  const a=r(46,76),b=r(21,39),tail=r(3,18)*(1-.48*site.moisture),fray=r(1,2.8)
  const seam=r(.28,.77),ink=.923-site.moisture*.24,n=10
  const print=site.trade==='supplies'||site.trade==='water'
  const tape=r(.13,.68),fleck=r(.14,.33)
  const rows=[0,.115,.35,.73,.92,1]
  let prev
  for(const [j,v] of rows.entries()){
    const row=[]
    for(let i=0;i<=n;i++){
      const u=i/n
      const lean=Math.max(0,(u-.73)*3.71-v*.28)
      const fold=Math.max(0,1-Math.abs(seam-u-.08*v)*7)
      const rip=(j===0||j===5)?r(-5.8,4.3):r(-1.5,1.8)
      const x=(u-.5)*2*a-(1-v)*lean*8+(i===0?r(-2,6):0)
      const z=b*(v-.5)*2+rip
      const h=.32+tail*lean*lean+fold*(6-2*site.moisture)+r(0,.78)
      const edge={top:p(x,z,h+fray+.89),base:p(x,z,h)}
      row.push(edge)
      if(!i)continue
      const left=row[i-1]
      if(j){
        const points=[prev[i-1].top,prev[i].top,edge.top,left.top]
        const shade=ink*(1-.24*fold)
        if(print)printFragment(f,site,11,points,shade,(i-1)/n,rows[j-1],u,v)
        else{
          const strip=Math.abs(tape-u)<.089
          f.face(...points,strip?M.plain:M.cloth,tint(strip?0xb18648:0xa98259,r(.91,1.064)),shade)
          if((strip&&j<4)||(j===4&&u<fleck)){
            // The blue shipping stripe or the free end of old packing tape
            // follows the warped face instead of hovering above a dent.
            const along=(l,h,t)=>points[l].map((v,k)=>mix(v,points[h][k],t)+(k===1?.00018:0))
            f.face(along(0,1,.13),along(0,1,.32),along(3,2,.32),along(3,2,.13),
              M.plain,j===4?0x435769:0xd8b57c,shade)
          }
        }
      }
      if(j===0||j===5){
        f.face(left.base,edge.base,edge.top,left.top,M.wood,0x684729,.67)
        for(let k=0;k<2;k++){
          const point=(u,h)=>left.base.map((v,l)=>mix(v,edge.base[l],u)+(l===1?h:l===2?(j?.00031:-.00031):0))
          const a=point(.5*k,.00011),b=point(.5*k+.21,fray*.001)
          f.face(a,b,point(.5*k+.32,fray*.001),point(.5*k+.19,.0001),M.cloth,0xb59259,.81)
        }
      }
    }
    if(j)for(const k of [0,n]){
      const a=prev[k],b=row[k]
      f.face(a.base,b.base,b.top,a.top,M.wood,0x856443,.81)
    }
    prev=row
  }
}

// A torn sanitary chopstick sleeve, with one used stick beside it. The
// character band runs lengthwise while the open paper seam turns upward.
export function sleeve(f,r,site,p){
  const a=r(68,95),w=r(8.1,11),stain=r(0,TAU),n=12,rows=[0,.22,.62,.87,1]
  const curve=t=>3*sin(t*4.3+stain)+1.3*cos(t*11)
  let last
  for(let j=0;j<rows.length;j++){
    const row=[],v=rows[j]
    for(let i=0;i<=n;i++){
      const u=i/n
      const x=2*a*(u-.5)+(i===n?r(-12,1):0)
      const z=w*(2*v-1)+curve(u)-13
      const ridge=Math.max(0,1-5*Math.abs(u-v*.12-.32))
      const h=.56+ridge*5.32+Math.max(0,v-.64)*5+r(0,.65)+(i===n?7*v:0)
      row.push(p(x,z,h))
      if(j&&i){
        // One new row every four columns keeps the letters in proportion.
        const col=(i-1)%4,base=(2-Math.floor((i-1)/4))/3
        printFragment(f,site,8,[last[i-1],last[i],row[i],row[i-1]],
          .983-.31*ridge,col/4,base+rows[j-1]/3,(col+1)/4,base+v/3)
      }
    }
    last=row
  }
  const dx=r(-7,7),skew=r(-9,9),length=r(85,103)
  let prev
  for(const t of [-1,-.96,-.79,-.61,-.43,-.26,-.09,.07,.24,.39,.51,.67,.84,.98,1]){
    const x=t*length+dx,z=22+skew*t,b=2.17-.73*t
    const side=[p(x,z-b,.49),p(x,z-b,1.6*b),p(x,z+b,1.6*b),p(x,z+b,.49)]
    const colour=t>.67?0x9f542e:t>.5?0xb08c50:0xcdb387
    if(prev)for(let i=0;i<3;i++){
      f.face(prev[i],side[i],side[i+1],prev[i+1],M.wood,tint(colour,i===1?1.05:.71))
    }
    if(t===-1||t===1)f.face(...side,M.wood,0xc29055,.76)
    prev=side
  }
}
