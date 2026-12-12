import {patch as news} from '../verge/salvageInk.js'
import {heelFace} from './contact.js'
import {M, TAU, blend, cos, sin, tint, hypot, floor} from '../math.js'
import {carrier, scrap, rubble, polar, loop, pick} from './scraps.js'

// A cracked, spent honeycomb briquette. The dark holes have a lip, a
// recessed core and a jagged edge where a bite is missing from the block.
function briquette(f,s,r){
  const y=s.ground(0,0),h=r(.052,.069),R=r(.051,.063)
  const ash=s.kind==='cinders'?0x5b4b43:s.kind==='ash'?0x867262:0x955e43
  const phase=r(0,TAU),top=[],bottom=[],n=20
  for(let i=0;i<n;i++){
    const a=phase+i*TAU/n,bite=i===0||i===1
    const d=bite?r(.43,.57):i===2?.82:1
    const p=polar(a,y+h,R*d*r(.967,1.012))
    const q=polar(a,y,R*d*r(.955,1.047))
    q[1]=s.ground(q[0],q[2])-.00041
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
      const a=i*2.399,q=coal?r(.055,.099):r(.016,.068)
      const x=q*cos(a),z=q*sin(a)
      if(coal)rubble(f,r,ground,x,z,r(.005,.018),r(.006,.024),pick(r,ember))
      else scrap(f,r,ground,x,z,r(.023,.077),a+1.37,i%2?'paper':'stick')
    }
    return
  }
  const bags={
    sack:[0x8a7459,0x7d382e,.219],bundle:[0xa79572,0x4b5652,.187],
    paper:[0xb09f86,0x817467,.158],rubbish:[0x343b3e,0x57453c,.246]
  }
  const [primary,secondary,H]=bags[kind]
  const tied=kind==='paper'||kind==='bundle'
  carrier(f,r,ground,(tied?-.397:-.306)*R,(tied?.18:-.077)*R,(tied?.512:.603)*R,H,primary)
  carrier(f,r,ground,(tied?.46:.595)*R,(tied?.364:.185)*R,(tied?.328:.342)*R,H*.61,secondary)
  if(tied){
    // A palm-sized bundle of old shop slips. Bottom corners follow the stone,
    // only the upper leaves curl. A tight string depresses the middle.
    const x=R*.386,z=-R*.395,l=.347*R,w=.239*R,h=kind==='paper'?.024:.037
    const corner=(u,v,t)=>{
      const X=x+u*l+.0023*t*sin(t*19+v), Z=z+v*w+.0019*t*sin(u+13*t)
      const twist=.0021*u*v+.0016*u*u+.00083*sin(33*t+v*4)
      return [X,ground(X,Z)-.00034+(h+twist)*t,Z]
    }
    const sheet=t=>{
      const a=[]
      for(let j=0;j<=4;j++)a.push(corner(j/2-1,-1,t))
      for(let j=4;j>=0;j--)a.push(corner(j/2-1,1,t))
      return a
    }
    let prev=sheet(0)
    const cord=[]
    for(let j=0;j<=8;j++){
      const ends=[-1,1].map(v=>{
        const p=corner(0,v,j/8)
        p[2]+=.00119*v
        if(j===8)p[1]+=.00093
        return p
      })
      cord.push(ends)
      if(!j)continue
      const col=pick(r,[0xc5b794,0xaea790,0xb3a997])
      const row=sheet(j/8)
      const tone=tint(col,j%2?.92:.74)
      if(j>1)loop(f,prev,row,M.cloth,tone)
      else for(let i=0;i<row.length;i++){
        const k=(i+1)%row.length
        heelFace(f,prev[i],prev[k],row[k],row[i],ground,M.cloth,tone,1,.00034)
      }
      prev=row
    }
    // An old newsprint sheet protects the records. The ink follows the
    // compressed ridge in the same places as the top edge of the stack.
    for(let j=0;j<4;j++){
      const field=kind==='paper'?[.15+j*.173,.16,.173,.55]:[.032+j*.22,.074,.22,.736]
      const [m,c,uv]=news(f,7,...field)
      f.face(prev[j],prev[j+1],prev[8-j],prev[9-j],m,c,
        j===1?[.88,.76,.78,.95]:[.79,.92,.86,.84],uv)
    }
    f.bar(...cord[8],.0013,M.cloth,0x725432,4)
    for(let j=1;j<=8;j++)for(let k=0;k<2;k++)
      f.bar(cord[j-1][k],cord[j][k],.0013,M.cloth,0x695330,4)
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
  const count=floor(r(12,20)),drift=r()>.48?1:-1
  const colors=s.kind==='bowl'?[0x787c7a,0xb2aa98,0x3b565c]:[0x795640,0x846049,0x594537]
  const clear=(x,z,d)=>{
    if(!s.clear(x,z,d))return false
    const floor=s.ground(x,z)
    for(let k=0;k<6;k++){
      const a=k*TAU/6,u=d*cos(a),v=d*sin(a)
      if(!s.clear(x+u,z+v,.005))return false
      const far=s.ground(x+u,z+v)
      if(Math.abs(far-floor)>.0035||Math.abs(s.ground(x+u*.5,z+v*.5)-(far+floor)*.5)>.0014)return false
    }
    return true
  }
  for(let j=0;j<count*7&&all.length<count;j++){
    const type=pick(r,types)
    const a=r(0,TAU)
    // Most pieces are fingertip-sized torn ends. A few intact leaf ribs
    // and splinters survive sweeping. Pair some with nearby smaller chips.
    const size=r()
    const len=type==='coal'?.006+.034*size*size:type==='shard'?.013+.036*size:
      type==='peel'?.019+.052*size*size:type==='paper'?.018+.071*size*size:
      type==='stick'?.022+.093*size*size:.028+.082*size*size
    const d=.63*len
    let x,z
    if(all.length&&r()<.52){
      const neighbor=pick(r,all),a=r(0,TAU)
      const gap=neighbor.d+d+r(.004,.089)
      x=neighbor.x+cos(a)*gap
      z=neighbor.z+sin(a)*gap
    }else{
      x=r(-.62,.68)*(r()<.65?.72:1)
      z=r(-.151,.393)*(r()<.8?drift:-drift)
    }
    if(Math.abs(x)>.727||Math.abs(z)>.435)continue
    if(hypot(x,z)<s.radius+d||!clear(x,z,d))continue
    if(all.some(p=>hypot(p.x-x,p.z-z)<(p.d+d)*.86))continue
    all.push({x,z,d})
    if(type==='coal')rubble(f,r,s.ground,x,z,.48*len,len*r(.29,.74),pick(r,ember))
    else if(type==='shard')rubble(f,r,s.ground,x,z,.53*len,len*r(.08,.24),pick(r,colors),M.tile)
    else scrap(f,r,s.ground,x,z,len,a,type)
  }
  return all.length
}
