import { M, min, max, floor, abs, sin, cos, rng, tint } from '../math.js'
import { streetEnamel } from '../streetEnamel.js'
import { wearCard } from '../wallMasks.js'
import { billWall } from '../handbills.js'
import { littleStore } from './kiosk.js'
import { creeper, vine } from '../plants.js'
import { joins, stairFork } from './corners.js'

const materials=[
  [M.block,0x756950],[M.brick,0x796250],[M.peel,0x928369],[M.brick,0x70665b],
  [M.render,0x9b9586],[M.peel,0x827861],[M.brick,0x754638]
]
const choose=(r,list)=>list[floor(r(0,list.length))]
const iron=[0x42554c,0x534238,0x554c3a,0x475650,0x763d30]
const coping=[0x908775,0x817762,0x716755,0x7a7b6f,0x7d6c5d]

function grating(f,width,r,paint){
  const n=Math.max(1,Math.floor(width/2.63))
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*width
    const w=min(.64*width/n,r(.87,1.42)),h=r(.49,.71)
    const g=f.child(u,1.83,-.016)
    g.panel(0,0,.006,w+.041,h+.062,M.plain,0x181714)
    g.panel(0,0,-.001,w-.045,h-.038,M.glass,r()<.6?0x4d4e40:0x334343,.74)
    for(const side of [-1,1]){
      g.box(0,h*side*.5,-.041,w+.17,.092,.185,M.concrete,paint,.89,1)
      g.panel(side*w*.5,0,-.039,.054,h,M.wood,0x4f3725,.94)
    }
    const bars=Math.ceil(w/.124)
    for(let i=1;i<bars;i++)g.panel(w*(i/bars-.5),0,-.052,.02,h,M.metal,0x524332)
    g.panel(0,h*.01,-.058,w+.03,.023,M.metal,0x432c21)
    g.w.detail(1,()=>wearCard(g,-.013,-h*.5-.385,.012,w+.106,.741,M.wallLeak,0x665b3f,.73))
  }
}

function railing(g,width,r,base){
  const tone=choose(r,iron),n=Math.max(1,Math.round(width/r(1.19,1.73)))
  const h=base+r(.436,.72),depth=.114
  g.box(0,h,depth,width+.075,.057,.061,M.metal,tone)
  g.box(0,base+.086,depth,width+.004,.041,.038,M.metal,tone,.85,1)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(width-.079)
    g.box(x,(h+base)*.5,depth,.054,h-base+.019,.058,M.metal,tone,1,6)
  }
  g.w.detail(1,()=>{
    const n=Math.round(width/.154)
    for(let i=1;i<n;i++){
      const x=(i/n-.5)*(width-.079)
      g.panel(x,(h+base+.105)*.5,depth-.009,.021,h-base-.084,M.metal,tint(tone,.83))
    }
  })
}

function runs(f,width,bottom,top,r,mat,c,coping){
  const w=width-.064,h=top-bottom
  const n=max(1,Math.round(w/r(1.52,2.84)))
  // Run one damp course along the full wall. The stain has a single
  // wicking line at each joint, including where its height changes.
  const damp=rng(floor(f.x*13213)^floor(f.z*17871))
  const hue=damp()<.48?0x737452:0x796a55
  const factor=damp(1.49,2.64),offset=damp()
  let left=min(h*.74,damp(.56,1.17))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    const a=w/n,b=min(h*.751,r(.57,1.61))
    const l=i===0?-width*.5+.003:u-a*.5,edge=i===n-1?width*.5-.003:u+a*.5
    const right=left*.33+b*.67
    f.face([l,bottom,-.0029],[edge,bottom,-.0029],[edge,bottom+right,-.0029],[l,bottom+left,-.0029],
      M.wallSkirt,hue,[.6,.63,.91,.88],[offset+l/factor,.036,(edge-l)/factor,.934])
    left=right
    // Hairline tufts from the open bed joint under a coping stone.
    if(r()<.21&&a>1.13&&top<2.42){
      f.w.seeded(floor(3716*f.x-13*f.z)+i,()=>vine(f,u,coping,damp(.051,.155),damp(.109,.228),6))
    }
    if(r()<.67){
      const t=a*r(.21,.46),v=r(.59,.87)*h
      wearCard(f,u+r(-.22,.22)*a,top-v*.5,-.0033,t,v,M.wallLeak,tint(c,.725),.78)
    }
    if(h<1.52||r()<.39)continue
    const x=u+r(-.18,.18)*a,y=bottom+r(.31,.67)*h
    const m=mat===M.brick?M.wallLime:r()<.61?M.wallBrick:M.wallFlake
    const t=min(r(.61,1.37),a*.61)
    wearCard(f,x,y,-.0043,t,t*r(.63,1.16),m,m===M.wallBrick?0x864b36:0xaca48c,.8,r(-.04,.05))
  }
}

// The thin grey cap and the thicker rubble underneath were laid separately.
// The gutters have their own outer face, allowing the old masonry to start
// inside it without stray blue slivers along the stepped edge.
function section(g,size,top,base,depth,r,mat,c,cap,tall){
  const z=depth/2
  const foundation=base-7.92
  g.box(0,(base+foundation)*.5,z,size+.002,base-foundation,depth,M.block,0x514d3f,.71,6)
  g.box(0,(base+top)*.5,z,size+.005,top-base+.007,depth,mat,c,[.59,.62,.92,.82],6)
  const head=r(.085,.144)
  g.box(0,top+.018,z-.003,size+.018,head,depth+.079,M.concrete,cap,.92,4)
  if(size<.4)return
  g.w.detail(1,()=>{
    runs(g,size,base+.124,top-.043,r,mat,c,top+.018+head*.5)
    const n=Math.ceil(size/r(.73,1.61))
    for(let i=0;i<n;i++){
      const u=size*((i+.5)/n-.5)
      g.floor(u,top+.018+head*.5+.003,z-.003,size/n-.008,depth+.067,
        tall?M.roof:M.stone,tint(cap,r(.85,1.17)))
    }
  })
}

function wall(g,s,u,width,posts,party,joints){
  const r=rng(s.seed^floor(28113*(u+.197)))
  const dawn=s.id===0||s.mouths
  const parapet=s.id==='yard35'||s.id==='yard44'
  // An old house meets the return immediately at these four corners.
  // Its brick toe is visible instead of a second wall hiding the windows.
  const near24=s.id==='nw'||s.id==='sw'||s.id==='ne'||s.id==='se'
  const q=g.w.east.house24,dx=g.x-q.x,dz=g.z-q.z
  const along=dx*cos(q.angle)-dz*sin(q.angle),across=dx*sin(q.angle)+dz*cos(q.angle)
  const shoulder=near24&&abs(along)<9.22&&across>-.42&&across<21.9
  if(shoulder)return
  const plate=s.id==='moon'&&s.angle< -2?'月台坝':s.id==='oak'&&s.angle< -1.44&&s.angle> -2.26?'大巷子':''
  if(s.id==='moon'&&s.angle>.71&&s.angle<1.26)return littleStore(g,width)
  const notices=s.id==='northIn'&&s.angle< -2||s.id==='c1'&&s.angle>1.62&&s.angle<2.41||
    s.id==='b3'&&s.angle<-.051&&s.angle>-.67||s.id==='bend'&&s.angle>1.38||
    s.id==='sw'&&s.angle>.041&&s.angle<.54
  const small=width<1.16
  const tall=dawn||plate||notices||s.alleyEnd||(!parapet&&!shoulder&&r()<.41)
  const railingTop=!shoulder&&!tall&&!small&&(parapet?r()<.77:r()<.32)
  const height=shoulder?.284:tall?r(2.83,3.68):railingTop?
    r(.571,.784):small?r(.56,1.56):r(1.06,2.13)
  const depth=party?.943:small?.247:tall?r(.276,.435):r(.239,.319)
  const [mat,tone]=choose(r,materials),c=tint(tone,r(.92,1.08)),cap=choose(r,coping)
  const h=x=>s.level(x+u)-s.y
  const a=h(-width/2),b=h(width/2),fall=abs(b-a)
  const n=fall>.28?Math.ceil(fall/.52):1
  for(let i=0;i<n;i++){
    const x=width*((i+.5)/n-.5),size=width/n
    const v=h(x-size/2),t=h(x+size/2)
    const top=max(v,t)+height,base=min(v,t)-.13
    const f=g.child(x,0,0)
    section(f,size,top,base,depth,r,mat,c,cap,tall)
    if(i===0&&u-width/2<.001-s.width/2)joints.put(s,-1,top+(railingTop?.731:.105))
    if(i===n-1&&u+width/2>s.width/2-.001)joints.put(s,1,top+(railingTop?.731:.105))
    if(tall&&size>1.024&&s.side&&height>2.81){
      const end=i===n-1?1:-1
      const x=end*(size*.5-.146)
      posts.push({id:s.id,side:s.side,f:f.child(x,top-.317,0),depth:.249})
      if(size>6&&i===0)posts.push({id:s.id,side:s.side,f:f.child(-x,top-.355,0),depth:.249})
    }
    if(railingTop&&size>.57)railing(f,size,r,top+.049)
    if(tall&&width>1.14&&!small){
      const thick=.225
      const px=size/2-.118
      const pier=px=>{
        f.box(px,(top+base)*.5,.105,thick,top-base+.139,.314,
          mat===M.brick?M.brick:M.concrete,tint(c,.94),.92,4)
        f.box(px,top+.103,.109,thick+.074,.107,.391,M.stone,cap,.98,4)
      }
      if(i===0)pier(-px)
      if(i===n-1)pier(px)
    }
  }
  const front=g.child(0,h(0),0)
  if(plate){
    streetEnamel(front,plate,'wall')
  }else if(notices){
    billWall(front,width-.53,2.02,s.seed^43937)
  }else if(tall&&width>2.09&&fall<.21&&r()<.56){
    grating(front,width-.27,r,cap)
  }else if(!shoulder&&!small&&n===1&&width>1.41&&r()<.133){
    const y=max(a,b)+height
    g.w.detail(1,()=>creeper(g.child(0,0,.038),r(-.28,.28)*(width-1.18),y+.003,0,min(.88,height*.73)))
  }
}

// A frontage ends at the last supported point on a tread. Close the
// uncovered intervals, including setbacks at the three old street mouths.
export function enclosures(w,screens,houses){
  const posts=[],joints=joins(screens),forks=[]
  for(const [i,s] of screens.entries()){
    const f=w.root.child(s.x,s.y,s.z,s.angle)
    if(joints.pier(s)){
      forks.push([f,s])
      continue
    }
    const lots=houses.filter(h=>h.front===i).sort((a,b)=>a.u-b.u)
    let end=-s.width*.5
    const fill=x=>{
      if(x-end<.016)return
      const u=(x+end)*.5
      const party=x-end<1.16&&end>-.5*s.width+.02&&x<.5*s.width-.02
      const g=f.child(u,0,party?.184:.039)
      wall(g,s,u,x-end,posts,party,joints)
    }
    for(const h of lots){
      fill(h.u-h.width*.5)
      end=h.u+h.width*.5
    }
    fill(s.width*.5)
  }
  for(const [f,s] of forks)stairFork(f,s,joints.height(s))
  return posts
}
