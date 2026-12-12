import {M, TAU, cos, sin, tint, hypot, floor} from '../math.js'
import {carrier, scrap, rubble, polar, loop, pick} from './scraps.js'

// A cracked, spent honeycomb briquette. The dark holes have a lip, a
// recessed core and a jagged edge where a bite is missing from the block.
function briquette(f,s,r){
  const y=s.ground(0,0),h=r(.055,.073),R=r(.063,.077)
  const ash=s.kind==='cinders'?0x5b4b43:s.kind==='ash'?0x867262:0x955e43
  const phase=r(0,TAU),top=[],bottom=[],n=20
  for(let i=0;i<n;i++){
    const a=phase+i*TAU/n,bite=i===0||i===1
    const d=bite?r(.43,.57):i===2?.82:1
    const p=polar(a,y+h,R*d*r(.967,1.012))
    const q=polar(a,y,R*d*r(.955,1.047))
    q[1]=s.ground(q[0],q[2])-.001
    top.push(p);bottom.push(q)
  }
  loop(f,bottom,top,M.concrete,ash,[.53,.54,.96,.91])
  const tip=[0,y+h,0]
  for(let i=0;i<n;i++){
    const a=top[i],b=top[(i+1)%n]
    f.face(a,b,tip,tip,M.concrete,tint(ash,r(.9,1.08)))
  }
  for(const [count,rho] of [[3,.242],[9,.685]])for(let i=0;i<count;i++){
    const angle=phase+i*TAU/count
    if(count===9&&i===0)continue
    const [x,,z]=polar(angle,0,R*rho)
    const rim=[],inner=[]
    for(let j=0;j<6;j++){
      const a=j*TAU/6,d=R*r(.113,.146)
      rim.push([x+d*cos(a),y+h+.002,z+d*sin(a)])
      inner.push([x+d*.76*cos(a),y+h+.0006,z+d*.76*sin(a)])
    }
    loop(f,rim,inner,M.concrete,tint(ash,.57))
    f.face(inner[0],inner[1],inner[2],inner[3],M.concrete,0x221d1c)
    f.face(inner[3],inner[4],inner[5],inner[0],M.concrete,0x231f1d)
  }
}

const ember=[0x392f2d,0x49413c,0x6b5546,0x8b5c45,0x373231,0x654e3f,0x866954]
export function heap(f,s,r){
  const {kind,ground,radius:R}=s
  const coal=kind==='ash'||kind==='cinders'||kind==='stove'
  if(coal)briquette(f,s,r)
  if(s.flat){
    for(let i=0;i<(coal?15:8);i++){
      const a=i*2.399,q=coal?r(.071,.111):r(.016,.068)
      const x=q*cos(a),z=q*sin(a)
      if(coal)rubble(f,r,ground,x,z,r(.008,.024),r(.008,.036),pick(r,ember))
      else scrap(f,r,ground,x,z,r(.052,.114),a+1.37,i%2?'paper':'stick')
    }
    return
  }
  const bags={
    sack:[0x8a7459,0x7d382e,.27],bundle:[0xa79572,0x4b5652,.245],
    paper:[0xb09f86,0x817467,.192],rubbish:[0x343b3e,0x57453c,.307]
  }
  const [primary,secondary,H]=bags[kind]
  carrier(f,r,ground,-.238*R,-.131*R,.669*R,H,primary)
  carrier(f,r,ground,.456*R,.28*R,.422*R,H*.61,secondary)
  // A short bundle of discarded newspapers, corners bent and secured with cord.
  if(kind==='paper'||kind==='bundle'){
    const x=R*.35,z=-R*.49
    const l=.042,w=.042
    const corner=(u,v,t)=>[x+u*l,ground(x+u*l,z+v*w)+t+.004*u*v,z+v*w]
    for(let j=0;j<8;j++){
      const t=j*.008
      const p=(u,v)=>corner(u,v,t+.008)
      const a=p(-1,-1),b=p(1,-1),c=p(1,1),d=p(-1,1)
      const col=pick(r,[0xc5b794,0xaea790,0xb3a997])
      f.face(a,b,c,d,M.cloth,col)
      loop(f,[corner(-1,-1,t-.002),corner(1,-1,t-.002),corner(1,1,t-.002),corner(-1,1,t-.002)],[a,b,c,d],M.cloth,tint(col,.77))
    }
    f.bar(corner(0,-1,.064),corner(0,1,.064),.002,M.cloth,0x74563a,4)
  }
}

const recipes={
  citrus:['peel','leaf','peel','paper'],stove:['coal','coal','stick','coal'],
  scraps:['leaf','paper','peel','stick'],cabbage:['leaf','leaf','paper','leaf'],
  cinders:['coal','coal','coal','paper'],ash:['coal','coal','coal','stick'],
  stalks:['stick','leaf','stick','leaf'],peel:['peel','peel','leaf','paper'],
  bowl:['shard','leaf','shard','stick'],pot:['shard','shard','paper','stick'],
  offcuts:['stick','stick','paper','leaf'],drum:['paper','coal','paper','stick']
}

// Only occupy contiguous floor near this site. Sampling candidate extremes
// keeps the refuse out of stall legs and prevents it spilling over a riser.
export function scatter(f,s,r){
  const all=[],types=recipes[s.kind]??['paper','stick','leaf','paper']
  const count=floor(r(11,20)),drift=r()>.48?1:-1
  const colors=s.kind==='bowl'?[0x787c7a,0xb2aa98,0x3b565c]:[0x795640,0x846049,0x594537]
  const clear=(x,z,d)=>{
    if(!s.clear(x,z,d))return false
    for(let k=0;k<5;k++){
      const a=k*TAU/5
      if(!s.clear(x+d*cos(a),z+d*sin(a),.005))return false
    }
    return true
  }
  for(let j=0;j<count*7&&all.length<count;j++){
    const type=pick(r,types)
    const a=r(0,TAU)
    const len=type==='coal'?r(.014,.055):type==='shard'?r(.022,.064):r(.045,.152)
    const d=.59*len
    const x=r(-.75,.83)*(r()<.65?.61:1)
    const z=r(-.164,.43)*(r()<.8?drift:-drift)
    if(hypot(x,z)<s.radius+d||!clear(x,z,d))continue
    if(all.some(p=>hypot(p.x-x,p.z-z)<(p.d+d)*.86))continue
    all.push({x,z,d})
    if(type==='coal')rubble(f,r,s.ground,x,z,.48*len,len*r(.29,.74),pick(r,ember))
    else if(type==='shard')rubble(f,r,s.ground,x,z,.53*len,len*r(.08,.24),pick(r,colors),M.tile)
    else scrap(f,r,s.ground,x,z,len,a,type)
  }
  return all.length
}
