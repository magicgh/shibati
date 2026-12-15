import {M, TAU, abs, cos, sin, max, smooth, rng, tint, unit, blend, cross, plus, sub, times} from '../math.js'
import {grid, oval, section, sweep, bell, spot, tone, tuft, both} from '../animalMesh.js'
import {wireSurface} from './perches.js'

// Millimetres. A tree sparrow has a blunt crown, small spot set well behind
// the eye and a very short conical bill. The contour narrows into the tail
// continuously, independently of the two overlying folded wings.
const mantle=[
  [-45,-9,.4,.5],[-42,-8,6,4],[-37,-6,10,7],[-30,-4,14,10],
  [-20,-2,17,14],[-9,0,19,18],[2,1,20,21],[11,1,19,21.4],
  [19,2,16.8,19.7],[25,3,13,14],[29,5,7,8],[30,5,.45,.4]
]
const skull=[
  [-16,-4,1,1],[-15,-4,8,8],[-12,-3.6,13.3,12.9],[-7,-2.1,15.2,15.3],
  [-1,.1,15.35,15.7],[5,1,13.9,14.1],[10,2,11.6,11.8],[14,2,7.5,7.1],[15.5,2,.46,.5]
]
const dark=0x262121
const pale=0xe4dbcb

function breast(f,lod,id){
  const r=rng(9582+5731*id)
  const coat=[0xa17953,0xa6764c,0x825436,0x996342][id]
  const belly=[0xd0c5ab,0xc3b39a,0xd7c6ac,0xdac7ae][id]
  const widths=[26,14,8][lod],height=[21,13,8][lod]
  const rows=Array.from({length:height+1},(_,i)=>section(mantle,i/height))
  function at([z,y,w,h],u){
    const a=TAU*u
    return [w*sin(a),y+h*cos(a),z]
  }
  grid(f,widths,height,M.hair,coat,(u,v,i,j)=>{
    const p=at(rows[j],u),[x,y,z]=p
    const light=r(.93,1.075)
    const vane=bell(abs(x)-8+.18*z+1.8*sin(.123*z),2.7)+.55*bell(x-1.1,3)
    const bib=spot(x,z-23,7,10)*smooth(-1,13,y)
    const rust=tone(coat,0x4a3529,vane*.97)
    const buff=tone(belly,0x9b8066,.65*smooth(8,19,abs(x))*smooth(21,-8,z))
    const down=tone(buff,rust,smooth(-9,11,y)*smooth(25,9,z))
    return [...p,light*(.85+.15*smooth(-19,-4,y)),tone(down,dark,smooth(.44,.73,bib)),null,u,v]
  },true)
  if(!lod){
    // Short half-loose scapulars and a fringe around the white underparts.
    for(let k=0;k<139;k++){
      const u=r(),v=r(.13,.91),p=at(section(mantle,v),u)
      const n=[sin(u*TAU),cos(u*TAU),0]
      const tip=plus(at(section(mantle,v-.085),u+r(-.009,.009)),times(n,r(.6,1.2)))
      const shade=p[1]>6?coat:p[1]<-4?belly:0x947356
      tuft(f,sub(p,times(n,.48)),tip,r(.44,1.28),tint(shade,r(.74,1.15)),n,.96)
    }
  }
}

function crown(f,lod,id){
  const r=rng(382+id*573)
  const brown=[0x854833,0x81513a,0x743f2b,0x834f34][id]
  const height=[19,11,7][lod],width=[28,18,12][lod]
  const rows=Array.from({length:height+1},(_,i)=>section(skull,i/height))
  grid(f,width,height,M.hair,brown,(u,v,i,j)=>{
    const [y,z0,w,d]=rows[j],x=-w*sin(u*TAU),z=z0+d*cos(u*TAU)
    const mantle=smooth(-12,-16,y)*smooth(-4,-13,z)
    const cap=smooth(.3,1.95,y-2-.28*z+3*bell(z+13,4))
    const lore=max(smooth(6,12,z)*smooth(5.6,2.9,abs(y-.84)),smooth(-8,-13,y)*smooth(3,9,z))
    const throat=smooth(4.3,10,z)*smooth(-1,-6,y)*smooth(8.7,6.1,abs(x))
    const cheek=spot(z+3.9,y+2.4,4.03,4.4)
    let c=tone(pale,0xbfa584,max(mantle,.41*smooth(-6,-13,y)))
    c=tone(c,brown,cap)
    c=tone(c,dark,max(lore,throat,smooth(.22,.58,cheek)))
    return [x,y,z,r(.94,1.04),c,null,u,v]
  },true)
  for(const s of both){
    // A slightly raised patch of black auricular feathers. Its back edge
    // breaks up into the white nape instead of a printed circle.
    const cheek=f.child(14.68*s,-2.76,-4,-.14*s)
    oval(cheek,[0,0,0],[.82,4.51,4.45],0x262125,lod?6:11,M.hair)
    if(!lod){
      for(let j=0;j<13;j++){
        const y=r(-3,2.77)
        tuft(cheek,[s*.48,y,-1.3],[s*.047,y-.7,-r(3.3,5.37)],r(.21,.64),0x251e1e,[s,0,0])
      }
      for(let j=0;j<33;j++){
        const z=r(-9,8),y=r(6,13.68),row=section(skull,.542+(y-1)*.028)
        const dist=(z-row[1])/row[3]
        if(abs(dist)>.76)continue
        const x=s*row[2]*Math.sqrt(1-dist*dist)
        const n=unit([x,y,z])
        tuft(f,[x-.5*s,y,z],[x+.82*s,y-.94,z-2.3],.59,tint(brown,r(.76,1.13)),n)
      }
    }
  }
}

function eye(f,lod,s){
  const n=unit([s,.035,.62])
  const center=[s*12.34,1.38,8.4]
  const radial=unit([n[2],0,-n[0]])
  const up=cross(n,radial)
  const segments=lod===0?15:8
  const pole=plus(center,times(n,1.46))
  // Slightly recessed bronze iris, the dark limbal ring and pale orbital skin.
  const bands=[[.034,1.48,0x100e0d],[1.17,1.32,0x120f0f],[1.46,1.19,0x493024],
    [1.93,.89,0x533427],[2.21,.69,0x221c1a],[2.47,.48,0xb49a80],[2.78,-.22,0x574334]]
  grid(f,segments,bands.length-1,M.plain,dark,(u,v,i,j)=>{
    const [r,d,c]=bands[j]
    const ray=plus(times(radial,cos(u*TAU)),times(up,sin(u*TAU)))
    const normal=unit(plus(n,times(ray,r*.32)))
    return [...plus(plus(center,times(n,d)),times(ray,r)),1,c,normal,u,v]
  },true)
  if(lod!==2){
    oval(f,plus(pole,[0,.59,.34]),[.41,.36,.34],0xfff0d1,lod?4:6,M.plain,1.38)
    if(!lod)oval(f,plus(pole,[-.28*s,.187,.98]),[.16,.16,.16],0xc5d8d2,5,M.plain)
  }
}

function bill(f,lod,lower){
  const path=lower?
    [[0,-1.94,12,4.33,2.3],[0,-2.68,16.3,3.88,1.82],[0,-3.24,21,2.42,1.14],[0,-3.73,25.8,.97,.64],[0,-4.05,27,.12,.1]]:
    [[0,.7,11.4,4.5,4.4],[0,.797,15.8,4.16,3.42],[0,-.21,20.1,3.11,2.38],[0,-1.98,24.5,1.78,1.28],[0,-3.37,27.3,.87,.74],[0,-4.15,28,.11,.11]]
  sweep(f,path,lod?6:12,lod?5:11,(_x,y,z)=>tone(lower?0x654e3d:0x271f1b,0x181718,smooth(14,23,z)*.92),M.plain)
  if(lower||lod)return
  for(const s of both){
    oval(f,[s*3.42,1.78,17.72],[.43,.49,1.14],0x181615,7,M.plain)
    f.bar([s*4.15,-1.76,14.88],[s*2.52,-2.5,21],.44,M.plain,0x130d0b,5,.22)
  }
}

// Each primary has a cambered vane and an offset lighter shaft. Most of its
// width disappears under the adjacent feather in the closed wing.
function vane(f,a,b,w,n,colour,lod,bar=0) {
  const span=sub(b,a),side=times(unit(cross(span,n)),w)
  const nx=unit(cross(side,span))
  const rows=lod===0?6:lod===1?4:2
  grid(f,lod?2:4,rows,M.hair,colour,(u,v)=>{
    const arc=Math.sin(Math.PI*v)
    const breadth=(.63+.53*arc)*Math.sqrt(max(.009,1-v**7))
    const edge=(u-.5)*2
    const rise=(1-edge*edge)*(.25+.59*arc)+.42*arc
    const p=plus(plus(blend(a,b,v),times(side,edge*breadth)),times(nx,rise))
    const rim=max(smooth(.65,1,abs(edge)),smooth(.84,.98,v))
    let c=tone(colour,0xccaa7c,.562*rim)
    if(bar)c=tone(c,0xe0ccaf,smooth(.53,.86,v)*bar)
    return [...p,.81+.18*v,c,unit(plus(nx,times(side,edge*.115))),u*.15,v*.8]
  })
}

function tail(f,lod){
  const count=lod===0?10:lod===1?7:4
  for(let k=0;k<count;k++){
    const d=2*k/(count-1)-1
    const start=[3*d,-4,-28]
    const tip=[12*d,-18-3*d*d,-87-3*abs(d)+1.22*sin(7*d)]
    vane(f,start,tip,15.7/count,[0,1,0],k%2?0x584135:0x493a31,lod)
  }
}

function wing(f,lod,s,open){
  // The leading edge is continuous from shoulder through elbow and hand.
  // The same topology is run through both poses for a folding wrist.
  const row=(u,t)=>{
    const a=u*Math.PI
    const bend=sin(a)**.722
    const taper=1-u*u*.71
    if(open)return [s*(13+72*u),12+6*sin(a*1.3)-2*t-2.7*t*t+2*arc(u),
      15-7*sin(4*u)-6*u-(8+30*bend)*t]
    const flank=15+8.5*bend-6*u*u
    return [s*(flank+taper*3*sin(t*Math.PI)),11+4*bend-15*u-(7+23*bend)*t,
      16-54*u-12*t]
  }
  const arc=u=>sin(u*TAU)
  const outer=open?[0,1,0]:[s,.07,0]
  const wingInk=0x5b4434
  const n=lod===0?12:lod===1?8:5
  grid(f,n,lod===0?8:4,M.hair,wingInk,(u,t)=>{
    const streak=smooth(.37,.49,abs(sin(13*u+t)))
    const c=tone(0x804e33,0x4a3527,streak*.68)
    return [...row(u,t),.93,c,null,u,t*.61]
  },false,outer)
  for(let k=0;k<n;k++){
    const u=(k+.53)/n
    const root=row(.185+.67*u,.32)
    const tip=open?
      [s*(29.6+83*u),7.1-8.3*u**3+.24*k,-39.4+28*u**3+6.8*u**7]:
      [s*(19.7-10*u+.24*k),-11-8.4*u+.22*k,-30-35.4*u]
    const c=tone(0x75523c,0x352e2a,.48+.38*u)
    vane(f,root,tip,62.1/n,outer,c,lod)
    if(lod===2)continue
    for(const band of [0,1]){
      const offset=band?.013:.042
      const u0=Math.min(.996,u+offset)
      const a=plus(row(u0,band?.05:.24),times(outer,band?2.09:1.12))
      const b=plus(row(u0*.94,band?.416:.863),times(outer,band?1.34:.997))
      const shade=band?0x875632:0x56392c
      vane(f,a,b,35.7/n,outer,shade,lod,(band?.676:.86)*smooth(.09,.32,u))
    }
  }
}

export function claws(f,lod,shape,sign){
  // Three forward toes, one opposing hind toe. The first pad bears on the
  // top ridge. Each next phalanx follows the wire towards its underside.
  // Without a wire the toes splay flat on paving 7 mm above the root.
  for(const s of both){
    const x=s*9.42
    const at=(a,w=.61)=>{
      if(!shape)return [x,7+w,9.6*a]
      const [y,z]=wireSurface(shape,a,sign)
      return [x,y+cos(a)*w,z+sin(a)*w]
    }
    const hip=[s*8.39,36.5,1.8],ankle=[x,22.1,-6.4]
    f.bar(hip,ankle,1.99,M.plain,0x856148,5,1.26)
    f.bar(ankle,at(.02,1.47),1.23,M.plain,0x955e43,5,1.01)
    if(lod===2)continue
    const toes=lod===1?[0,2,3]:[0,1,2,3]
    for(const j of toes){
      const sweep=[.96,1.82,1.34,-1.37][j],fan=[-4.66,-.43,4.89,.9][j]
      let prev=at(.04,1.34)
      const pieces=lod?3:7
      for(let k=1;k<=pieces;k++){
        const t=k/pieces,last=k===pieces
        const p=at(sweep*t,last?.41:.74)
        p[0]+=fan*t
        f.bar(prev,p,last?.476:.741,M.plain,last?0x514034:0xab7750,lod?3:4,last?.166:.68,1)
        prev=p
      }
    }
  }
}

export function plumage(part,id,lod){
  part('body',f=>breast(f,lod,id))
  part('head',f=>{crown(f,lod,id);bill(f,lod,false)})
  part('jaw',f=>bill(f,lod,true))
  part('eyes',f=>{for(const s of both)eye(f,lod,s)})
  part('tail',f=>tail(f,lod))
  for(const s of both)part(s===1?'right':'left',(f,open)=>wing(f,lod,s,open),true)
}
