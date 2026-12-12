import { painted } from './teaGlaze.js'
import { TAU, M, rng, sin, cos, tint, scales, stride } from '../math.js'

// Half-hour service. Keep a visitor's setting for the length of their tea,
// including the cup's orientation and leaf variety through each refill.
export function teaDay(c,open){
  const slot=Math.floor(c.hour*2),day=c.index||0
  const seed=day*449+2903
  const games=slot<23?[14,23]:slot<34?[23,34]:[34,41]
  const playing=open&&slot>=games[0]&&slot<games[1]
  const nearClose=slot>=42
  const cold=slot>=43||!open
  const rain=c.rain>.28
  const serve=(id,start,end,extra=false)=>{
    if(!open||slot<start||slot>=end)return null
    const key=seed+id*88+start*7
    const r=rng(key)
    const age=slot-start,phase=age%4,last=slot===end-1
    const tea=(day+id+(c.month>=2&&c.month<5?0:1))%3
    const level=(last||nearClose?.063:[.98,.73,.45,.21][phase])*r(.89,1)
    const off=last||phase!==0||extra
    return {seed:key,tea,level,age,off,phase,yaw:r(-.41,.39),stale:last||nearClose,
      fresh:!cold&&phase===0&&!last&&off,glaze:id,drift:[r(-.005,.005),r(-.006,.006)]}
  }
  const left=playing?[serve(0,games[0],games[1],true),serve(1,games[0]+(games[0]===14?1:0),games[1])]:
    [slot<14?serve(0,12,14,true):serve(0,41,43),null]
  const right=[
    slot<16?serve(2,13,16):slot<21?serve(2,16,21,true):slot<34?serve(2,22,34):serve(2,36,44,true),
    slot<24?serve(3,16,24):slot<35?serve(3,24,35,true):serve(3,36,41)
  ]
  const bench=[slot<21?serve(4,15,21):serve(4,24,38,true),
    slot<21?serve(5,17,20):serve(5,rain?23:27,35)]
  const paper=open&&slot>=12&&slot<41
  return {
    slot,seed,cold,playing,left,right,bench,paper,
    read:slot>=16&&slot<19||slot>=23&&slot<26||slot>=28&&slot<33,
    start:games[0],mirror:(day+games[0])%2?-1:1,ply:playing?Math.min(26,(slot-games[0])*(games[0]===34?4:3)):0,
    boardTurn:-.101+.033*sin(games[0]+day*4),
    snack:open&&slot>=15&&slot<40,
    exposed:open&&slot>=13&&slot<41,
    kettle:open?-.246+.061*sin((slot>>2)*1.63+day):.327
  }
}

// Legal opening and exchanges in coordinates measured from the red baseline.
// Rebuild from the opening so time jumps in either direction give the same game.
const moves=[
  [3,2,0,2],[3,9,2,7],[3,0,2,2],[4,9,3,9],
  [4,0,3,0],[2,6,2,5],[-2,3,-2,4],[-3,9,-2,7],
  [-3,0,-2,2],[3,7,4,7],[3,0,3,6],[-2,9,0,7],
  [-3,2,-3,3],[1,9,0,8],[2,3,2,4],[2,5,2,4],
  [3,6,2,6],[4,7,4,3],[-3,3,4,3],[3,9,3,3],
  [4,3,4,5],[3,3,0,3],[1,0,0,1],[0,7,-2,5],[0,2,0,6],[0,3,0,6]
]
export function game(ply){
  const pieces=[]
  for(let k=0;k<2;k++){
    const rank=k?'车马象士将士象马车':'车马相仕帅仕相马车'
    for(let i=0;i<9;i++)pieces.push({x:i-4,z:k?9:0,text:rank[i],k})
    for(const x of [-3,3])pieces.push({x,z:k?7:2,text:'炮',k})
    for(const x of [-4,-2,0,2,4])pieces.push({x,z:k?6:3,text:k?'卒':'兵',k})
  }
  const taken=[0,0]
  for(let i=0;i<ply;i++){
    const [x,z,u,v]=moves[i],at=(u,v)=>pieces.find(p=>p.x===u&&p.z===v)
    const p=at(x,z),capture=at(u,v)
    if(capture){
      capture.x=null
      capture.pile=taken[capture.k]++
    }
    p.x=u;p.z=v
  }
  return pieces
}

// Pick up the actual grain of the original table under each occupied seat.
// Clearing a table leaves only the old water rings and scratches.
export function contact(f,x,y,z,w,d=w,colour=0x825332,yaw){
  const round=yaw===undefined,n=round?12:4,k=scales[M.wood]
  const c=cos(yaw||0),s=sin(yaw||0),height=y+.00028
  const corner=(i,outer)=>{
    const angle=TAU*i/n
    const factor=outer?1:round?.56:.8
    const u=(round?cos(angle):i===0||i===3?-1:1)*w*factor
    const v=(round?sin(angle):i<2?-1:1)*d*factor
    return [x+c*u+s*v,height,z+c*v-s*u]
  }
  // Polar fades and the rotated chessboard follow the same absolute grain
  // as the original timber. Keep the winding upward for indoor lamp baking.
  const patch=(local,shade)=>{
    const points=local.map(p=>f.at(...p))
    const cell=f.w.cell((points[0][0]+points[2][0])/2,(points[0][2]+points[2][2])/2)
    const start=cell.n
    f.w.emit(...points,M.wood,colour,shade,[0,0,1,1])
    for(let j=0;j<4;j++){
      cell.buffer[start+j*stride+6]=local[j][2]/k
      cell.buffer[start+j*stride+7]=local[j][0]/k
    }
  }
  const inner=Array.from({length:n},(_,i)=>corner(i,false))
  const outer=Array.from({length:n},(_,i)=>corner(i,true))
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    patch([inner[i],outer[i],outer[j],inner[j]],[.39,1.13,1.13,.39])
    if(round&&i%2===0)patch([inner[i],inner[j],inner[(j+1)%n],[x,height,z]],.37)
  }
}

const teas=[
  [0xb58634,0x817125,0x57491d,0xdcb15e],
  [0x984c20,0x674224,0x442916,0xc47f36],
  [0xa97730,0x776126,0x5c3e17,0xe7ce90]
]

// Follow the inner wall of the bowl. The level drops to a shallow pool
// containing the swollen leaves at the end of the sitting.
export function infusion(q,cup,steam,signs){
  const {level,seed,tea,age,fresh,stale,phase}=cup
  const r=rng(seed+age*647)
  const colours=teas[tea]
  const h=.022+.048*level
  const radius=t=>t<.029?.026+(t-.022)*1.42:t<.047?.036+(t-.029)*.444:t<.068?.044+(t-.047)*.429:.053+(t-.068)*1.06
  const rad=radius(h)
  const brew=tint(colours[0],stale?.61:(age>3?1.11:.92))
  const value=stale?.64:age>3?1.08:.95
  painted(q,signs,'brew'+tea,[[h,rad,value],[h,0,value]],16,brew,-cup.yaw)
  for(let i=0;i<16;i++){
    const a=TAU*i/16,b=TAU*(i+1)/16
    const p=t=>[cos(t)*rad,h,sin(t)*rad]
    const g=t=>.83+.115*cos(t-1.5)
    const pt=t=>[cos(t)*(radius(h+.001)-.00012),h+.001,sin(t)*(radius(h+.001)-.00012)]
    q.face(p(a),pt(a),pt(b),p(b),M.glass,colours[3],g(a)+.044)
    if(level<.54&&i%5){
      const rim=(t,y)=>[cos(t)*(radius(y)-.00065),y,sin(t)*(radius(y)-.00065)]
      const y=.060+r(-.001,.001)
      q.face(rim(a,y),rim(b,y),rim(b,y+.00084),rim(a,y+.00118),M.plain,tint(0xc3ac81,r(.85,1.12)))
    }
  }
  if(fresh)steam.push({kind:'steam',interior:'tea',pos:q.at(0,h+.001,0),radius:rad*.91,weight:.34,heat:'bowl',offset:seed%7*.56})
  q.w.detail(3,()=>{
    const count=stale?17:phase===0?9:12
    for(let i=0;i<count;i++){
      const a=r(0,TAU),d=Math.sqrt(r())*(rad-.012)
      const p=q.child(d*cos(a),h,d*sin(a),r(0,TAU))
      const l=r(.005,.011),w=r(.0011,.0026)*(1+phase*.17)
      const curl=r(-.0024,.0024),m=stale?.0032:.0013
      const a0=[-.0001,-.00014,-l],b=[curl-w,m*.36,.001],tip=[curl*.61,m*.72,l*.79]
      const e=[curl+w,.00009,.001],v=[curl,m,.0004]
      const colour=colours[i%8===0&&tea===2?3:i%2+1]
      p.face(a0,b,tip,v,M.plain,colour,r(.82,1.13))
      p.face(a0,v,tip,e,M.plain,colour,r(1,1.43))
      if(i%3===1)p.face(a0,[curl-.00061,m+.00012,.001],tip,v,M.plain,tint(colour,1.53))
    }
  })
}
