import { M, cos, sin, TAU, tint } from '../math.js'
import { ink } from '../brands/print.js'
import { cap as enamel } from '../brands/sodaPrint.js'
import { planarInk } from './drainCover.js'

// Small compressed deposits under loose objects. Sample the real channel
// floor rather than the higher, smoothed walking plane.
function foot(f,site,x,z,w,d){
  const at=(s,t)=>site.project(x+w*s,z+d*t,.00037)
  f.face(at(-.97,-.49),at(.84,-.88),at(1,.58),at(-.58,.91),M.stone,0x2f2d24,[.77,.98,.84,.69])
}

const rubble=[0x987759,0x9a9685,0xa6a796,0x9b5635,0x7b613c,0x755a4d]
export function chip(f,r,site,x,z,scale=1){
  const c=rubble[Math.floor(r(0,rubble.length))]
  const china=r()<.14
  const w=r(.007,.015)*scale,d=r(.005,.01)*scale
  const h=r(.004,china?.007:.015)*scale
  const lower=[],upper=[]
  const n=r()<.44?4:6
  const phase=r(0,TAU),tilt=r(-.27,.37)
  for(let i=0;i<n;i++){
    const a=(i+r(-.107,.107))*TAU/n+phase,b=r(.68,1)
    const dx=w*b*cos(a),dz=d*b*sin(a),s=china?.95:r(.41,.81)
    lower.push(site.project(x+dx,z+dz))
    upper.push(site.project(x+dx*s,z+dz*s,h*(.82+tilt*sin(a)+r(-.08,.13))))
  }
  foot(f,site,x,z,w*1.16,d*1.11)
  const middle=site.project(x,z,h*(china?.92:1.16))
  for(let i=0;i<n;i++){
    const k=(i+1)%n
    f.face(lower[i],lower[k],upper[k],upper[i],M.concrete,china?0xa3906f:tint(c,r(.94,1.18)),[.6,.55,1.18,1.26])
    if(i%2===0)f.face(middle,upper[i],upper[k],upper[(i+2)%n],china?M.tile:M.stone,
      china?0xd6cbb1:tint(c,1.16),[1.24,.96,1.06,1.22])
  }
}

// A curved green or amber bottle wall fractured along one edge. Three
// points sit on the bed. The two remaining edges turn upwards, catching
// the window and sky as a narrow clear bevel.
export function glass(f,r,site,x,z,scale=1){
  const green=r()<.74
  const c=green?0x326c57:0x896130
  const w=r(.011,.019)*scale,d=r(.006,.011)*scale
  const slope=r(.002,.007)*scale
  const l=[],u=[],bevel=[]
  const hull=[[-1,r(-.37,.13)],[r(-.69,-.19),-.91],[r(.16,.61),r(-.76,-.38)],[1,r(.11,.58)],[r(-.31,.39),.95]]
  const side=r()<.5?1:-1,axis=r()<.5?1:-1
  for(const [i,[a,b]] of hull.entries()){
    const h=[0,0,.53,1,0][i]*slope
    const px=x+side*a*w,pz=z+axis*b*d
    const top=h+r(.0016,.0029)
    l.push(site.project(px,pz,h))
    u.push(site.project(px-w*.027*side,pz-d*.05*axis,top-.00041))
    bevel.push(site.project(x+(px-x)*.88,z+(pz-z)*.86,top))
  }
  foot(f,site,x,z,w,d)
  for(let i=0;i<hull.length;i++){
    const k=(i+1)%hull.length
    f.face(l[i],l[k],u[k],u[i],M.glass,i===1?0x9aaf89:c,[.54,.76,1.62,1.14])
    f.face(u[i],u[k],bevel[k],bevel[i],M.glass,i===3?0xdcebe4:green?0x71a98c:0xbe995e,
      [.76,1.29,i===3?1.79:1.21,.85])
  }
  f.face(bevel[0],bevel[1],bevel[2],bevel[4],M.glass,c,[.72,1.3,1.23,.81])
  f.face(bevel[2],bevel[3],bevel[4],bevel[4],M.glass,tint(c,1.18),[1.2,1.57,.83,.83])
  f.face(l[0],l[1],l[2],l[4],M.glass,c,.56)
  f.face(l[2],l[3],l[4],l[4],M.glass,c,.71)
}

export function crown(f,r,site,x,z){
  const y=site.support(x,z,.015,.015),q=f.child(x,y,z,r(0,TAU))
  const inverted=r()<.42
  const colour=inverted?0xa88a58:0x6b8265
  const n=42,rise=r(.0054,.0075),phase=r(0,TAU)
  const top=[],lobes=[],disk=[]
  // Twenty-one crimped teeth. The side flattened by the opener catches
  // fine rust and sometimes folds inward, exposing the dirty sealing disk.
  const art=ink(q,enamel)
  for(let i=0;i<n;i++){
    const t=TAU*i/n,dx=cos(t),dz=sin(t)
    const dent=Math.max(0,cos(t-phase))**12
    const roll=rise*(.97+.06*sin(2*t)-.32*dent)
    const p=(s,h)=>[dx*s,h,dz*s]
    const rad=(i%2?.0139:.0152)-.0017*dent
    top.push(p(.0122,inverted?.00047:roll))
    lobes.push(p(rad,inverted?roll:(i%2?.00052:0)))
    disk.push(p(.0105,inverted?.00109:.006))
  }
  foot(f,site,x,z,.016,.016)
  for(let i=0;i<n;i++){
    const k=(i+1)%n
    q.face(lobes[i],lobes[k],top[k],top[i],M.metal,r()<.137?0x88532f:colour,
      inverted?[1.48,1.64,.68,.77]:[.64,.75,1.33,1.11])
    if(inverted)q.face(top[i],top[k],disk[k],disk[i],M.metal,0xb7946b,[.61,.66,1.19,1.31])
    if(i%2)continue
    const edge=inverted?disk:top
    const pts=[[0,inverted?.0011:rise,0],edge[i],edge[k],edge[(i+2)%n]]
    if(inverted)q.face(...pts,M.plain,0xd5c4a2,[1.02,.75,.79,.75])
    else planarInk(q,pts,art,.0122,[1.26,.92,.98,1.15])
  }
  if(inverted){
    // The unseen exterior of the cap is the point of contact with the bed.
    q.bar([0,.00046,0],[0,0,0],.0121,M.metal,0x344335,12,.0116,1,.69)
    for(let k=0;k<7;k++){
      const a=r(0,TAU),d=r(.001,.0074),w=r(.00036,.0015)
      const u=d*cos(a),v=d*sin(a)
      q.face([u-w,.00135,v],[u,.00135,v-w],[u+w,.00135,v+w*.45],[u-w*.38,.00135,v+w*.54],
        M.concrete,k%2?0x8b6340:0xb9976d,.93)
    }
  }
}
