import {M, sin, cos, TAU, tint, mix} from '../math.js'
import {printFragment} from './litterPrint.js'

// A loop of tape removed from a bunch of greens. The folds retain two
// sharp kinks where the knot was pulled. Wet strands flatten first.
export function tie(f,r,site,p){
  const phase=r(0,TAU),span=r(32,54),stretch=r(15,31),fibre=r(2.9,5.7)
  const faded=tint([0xae3126,0xb3634d,0xc5ac78,0x987a53,0x3f7872,0xbdaa8f][Math.floor(r(0,6))],1-.19*site.moisture)
  let prev
  const n=22,curl=1.8+phase*.47
  for(let i=0;i<=n;i++){
    const u=i/n,a=TAU*u
    const x=-span*cos(a)+u*19+14*sin(a*2.3)
    const z=stretch*sin(a)*(1+.22*cos(3*a+phase))+4*sin(6*a-phase)
    const k=(u-.32)*(u-.32)*56,s=(u-.71)*(u-.71)*180
    const tilt=.91*sin(a*2+phase)*Math.max(.2,1-.48*site.moisture)
    const y=.42+curl*(4.6*Math.exp(-k)+1.8*Math.exp(-s))+.44*sin(a*3)**2
    const point=t=>p(x+fibre*t*cos(a),z-fibre*t*sin(a),y+fibre*(tilt*t+Math.abs(tilt)))
    const row=[point(-1),point(.75),point(1)]
    if(prev)for(let j=0;j<2;j++){
      f.face(prev[j],row[j],row[j+1],prev[j+1],M.plain,tint(faded,j===1?1.26:1),[.78,.96,.92,.87])
    }
    prev=row
  }
  const start=prev[0]
  for(let k=0;k<4;k++){
    const v=r(-3.2,2.1),x=r(-76,-53)
    const tip=p(x,v-24,.48),mid=p(x+19,v-14,r(2.8,4.7))
    f.face(start,mid,tip,p(x+13,v-12,2),M.cloth,tint(faded,r(.82,1.09)))
  }
}

// A short, stripped telephone cable. The insulation has its own bent
// profile and a tarnished copper end showing past the cut sheath.
export function wire(f,r,site,p){
  const col=[0x32302b,0x857457,0x994326,0x285347][Math.floor(r(0,4))]
  const curve=r(16,26),length=r(44,64),twist=r(0,TAU)
  let prev
  for(let i=0;i<=14;i++){
    const t=i/14,a=-2.84+5.7*t
    const x=length*sin(a)+15*t,z=curve*cos(a)+6*sin(2*a+twist)
    const radius=i>12?.77:2.1
    const row=[]
    for(let k=0;k<4;k++){
      const b=k*TAU/4
      const side=radius*cos(b)
      row.push(p(x+side*sin(a),z+side*cos(a),.44+radius*(1+sin(b))+1.86*(1+cos(t*17))))
    }
    if(prev)for(let j=0;j<4;j++){
      const k=(j+1)%4
      f.face(prev[j],row[j],row[k],prev[k],i>12?M.metal:M.plain,i>12?0xa76739:col,[.82,.91,1.04,.89])
    }
    prev=row
  }
  const a=p(-40,44,.71),b=p(-29,29,.64)
  const c=p(-16,27,5),d=p(3,32,1.7)
  f.face(a,b,c,d,M.cloth,0x2d2c29,.7)
  f.face(c,d,p(11,25,.6),p(4,19,1.15),M.plain,0x49453a,.76)
}

// Crescent of fabric from a cut armhole. Two rows of stitches remain
// sewn into the old dark binding. One broken end trails across the stone.
export function thread(f,r,site,p){
  const size=r(29,45),colour=[0x884736,0x423e4d,0x334655,0x6b6761,0x6b5138][Math.floor(r(0,5))]
  const damp=1-.32*site.moisture,phase=r(0,TAU)
  let prev
  for(let i=0;i<=12;i++){
    const u=i/12,x=(2*u-1)*size
    const z=24*(2*u-1)**2+3*cos(7*u)
    const wave=2+3.1*sin(u*15+phase)
    const d=Math.max(0,1-Math.abs(u-.37)*8)
    const row=[p(x,z-15+r(-3,3),.56+d*11+r(0,2)),p(x,z-4,1.73+d*8),
      p(x,z,2.7+d*5),p(x,z+5,.5+Math.max(0,wave)*damp)]
    if(prev){
      for(let j=0;j<3;j++){
        f.face(prev[j],row[j],row[j+1],prev[j+1],M.cloth,tint(colour,[.99,.78,.64][j]*damp))
      }
      const start=prev[2],end=row[2],pt=(t,w)=>start.map((s,j)=>mix(s,end[j],t)+(j===1?.00028:j===2?w:0))
      f.face(pt(.09,0),pt(.73,0),pt(.77,.00071),pt(.13,.00071),M.cloth,0xb3a489)
    }
    prev=row
  }
  const g=[prev[2],p(size+6,19,2),p(size,10,.72),p(size+4,3,.61),p(size+18,4,.69),
    p(size+19,-14,.66),p(size-3,-27,.91),p(-24,-31,.54)]
  const edge=q=>[q[0],q[1]+.000097,q[2]-.00077]
  for(let j=1;j<g.length;j++)f.face(g[j-1],g[j],edge(g[j]),edge(g[j-1]),M.cloth,0x96765c)
}

// Ice lolly stick with a smoothly rounded end and a darker, softened tip.
export function stick(f,r,site,p){
  const a=r(39,58),b=r(4,6),soak=r(0,1),s=r(-2.1,2.4)
  const brown=[0xad6442,0x885734,0xb38b51,0x7b622d][Math.floor(soak*4)]
  const outer=0xcab48a
  const sections=[[-a,.13],[-a+1,.58],[-a+3,.91],[-a+5,1],[-a*.24,1],[a*.13,1],
    [a*.51,1],[a-4,.98],[a-1,.6],[a,.13]]
  let prev
  for(const [j,[x,w]] of sections.entries()){
    const z=s*(x/a)**2,base=.46+1.6*Math.max(0,x/a-.53)
    const row=[p(x,z-b*w,base),p(x,z-b*w,base+1.93),p(x,z+b*w,base+1.9),p(x,z+b*w,base)]
    if(prev)for(let i=0;i<3;i++){
      const c=j<6?outer:brown
      f.face(prev[i],row[i],row[i+1],prev[i+1],M.wood,tint(c,i===1?r(.97,1.08):.73))
    }
    if(j===0||j===9)f.face(...row,M.wood,0x9e8056,.83)
    prev=row
  }
  const edge=p(a*.21,3,2.85)
  f.face(p(a*.06,-b*.89,2.68),p(a*.22,-b*.73,2.66),edge,p(-a*.09,2,2.63),M.wood,tint(brown,.92))
  const u=p(-a-7,-1,.77)
  f.face(u,p(-a+7,-3,2.6),p(-a+8,-2.2,2.54),p(-a-6,-.9,.81),M.wood,0x9b7741)
}

// A folded sweet wrapper. The sides of the neck are pinched and twisted
// away from each other. Its original shape is lost, the print is still legible.
export function twist(f,r,site,p){
  const damp=1-.4*site.moisture,phase=r(0,TAU),a=r(31,44),b=r(16,23)
  const columns=[0,.13,.22,.31,.45,.6,.73,.79,.88,1],n=6
  let prev
  for(const [i,u] of columns.entries()){
    const pinch=Math.max(0,1-Math.abs(Math.abs(u-.5)-.283)*9)
    const row=[]
    for(let j=0;j<=n;j++){
      const v=j/n,t=2*v-1
      const x=(u-.5)*2*a+t*3+(i===0||i===9?r(-2,1):0)
      const z=t*b*(1-.82*pinch)+sin(7*u+phase)*3.1
      const pleat=Math.max(0,cos(v*17+u*3+phase))
      const twist=pinch*(6+6*t*(u>.5?1:-1))
      const y=.46+(1-t*t)*(2.2+4.7*sin(u*7)**2)+damp*(pleat*5.7+twist)
      row.push(p(x,z,y))
      if(i&&j)printFragment(f,site,5,[prev[j-1],row[j-1],row[j],prev[j]],
        .87+.19*pleat,columns[i-1],(j-1)/n,u,v)
    }
    prev=row
  }
}

// A chipped blue-rimmed tea bowl. Both breaks expose the clay underneath
// the glaze. Their curves derive from different places on the same bowl.
export function china(f,r,site,p){
  for(const [x,z,w,turn] of [[-16,0,22,1],[26,-19,12,-1]]){
    const b=r(5,13),lip=r(2,7)
    let prev
    const n=6
    for(let i=0;i<=n;i++){
      const t=i/n*2-1,dx=t*w
      const h=.41+t*t*lip,u=x+dx,v=z+turn*t*t*4.7
      const row=[p(u,v-turn*(b+r(-4,3)),h),p(u,v+turn*1,h+1),
        p(u,v+turn*(b-2),h+4.1),p(u,v+turn*b,h+6),p(u,v+turn*(b+1),h+2.9),
        p(u,v-turn*b,h+.9)]
      if(prev)for(let j=0;j<5;j++){
        f.face(prev[j],row[j],row[j+1],prev[j+1],M.tile,
          [0xc6bda3,0xd7d5be,0x325789,0x667497,0xa5a090][j],.89)
      }
      if(!i||i===n)f.face(row[0],row[2],row[3],row[5],M.concrete,0x988365,.77)
      prev=row
    }
  }
}
