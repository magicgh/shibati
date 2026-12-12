import { M, PI, TAU, cos, sin, tint, rng, sqrt, smooth } from './math.js'
import { aluminium, cylinder } from './interiorProps.js'

const R=.276
const surface=.056
const red=[0x801d09,0x9e2009,0x9e1807,0xa6230a,0x771907,0x9a210e]
const iron=0x543629,gridYaw=.071

// The oil meets the iron in a circle. UVs stay continuous from one row
// to the next, including at the curved edges where the bowl narrows.
function oil(f){
  const rows=34,columns=6,span=R*2
  const depth=j=>R*sin(PI*(j/rows-.5))
  const point=(x,z)=>.81+.22*smooth(.213,.044,Math.hypot(x,z))+.044*sin(x*27+z*13)
  const row=j=>{
    const z=depth(j),d=sqrt(Math.max(0,R*R-z*z))
    return Array.from({length:columns+1},(_,i)=>[d*(i*2/columns-1),surface,z])
  }
  let prev=row(0)
  for(let j=1;j<=rows;j++){
    const next=row(j)
    for(let i=0;i<columns;i++){
      // At each pole put the nondegenerate edge first. Both triangles
      // otherwise share their UVs, so the moving film remains continuous.
      const quad=j===1?[next[i+1],next[i],prev[i],prev[i+1]]:
        [prev[i],prev[i+1],next[i+1],next[i]]
      f.face(...quad,M.broth,0x9d2407,quad.map(([x,,z])=>point(x,z)),
        quad.flatMap(([x,,z])=>[(x+R)/span,(z+R)/span]))
    }
    prev=next
  }
}

function skimmer(f){
  // The head sits in the doorway-side corner of the nine-cell divider.
  // A dog-leg in the shank bears on the rolled lip, rather than cutting
  // through it. Both the bowl and the perforations touch the broth.
  const q=f.child(.159,surface+.005,-.152,.196)
  const silver=0xb6afa0
  aluminium(q,[[-.009,.031,.47],[-.006,.042,.76],[.011,.052,.83],[.016,.052,.98],
    [.019,.05,1.18],[.018,.048,.94],[.003,.041,.89],[-.003,.036,1],[-.004,.001,.82]],silver,22)
  // Small punched holes have a bright lip and a dark, slightly oily bore.
  for(const [n,r] of [[1,0],[7,.013],[13,.028]])for(let j=0;j<n;j++){
    const a=TAU*j/n,x=r*cos(a),z=r*sin(a)
    const bore=(j,d,h)=>[x+d*cos(j*TAU/6),h,z+d*sin(j*TAU/6)]
    const y=-.0039+.001*Math.max(0,(r-.001)/.035)
    for(let t=0;t<6;t++){
      q.face(bore(t,.0036,y),bore(t+1,.0036,y),bore(t+1,.0028,y+.00046),
        bore(t,.0028,y+.00046),M.glass,0xb3ab95,[1.08,.69,.92,1.22])
      if(t%2===0)q.face([x,y+.00026,z],bore(t,.0028,y+.00046),bore(t+1,.0028,y+.00046),
        bore(t+2,.0028,y+.00046),M.plain,0x381d0b)
    }
  }
  q.bar([0,.007,-.044],[0,.0435,-.097],.0115,M.glass,silver,7,.0105)
  q.bar([0,.0435,-.097],[.016,.074,-.198],.0105,M.glass,silver,7,.009)
  q.bar([.016,.074,-.198],[.021,.118,-.351],.013,M.wood,0x653b22,8,.016,true)
  q.bar([.021,.115,-.349],[.021,.122,-.357],.016,M.glass,silver,7,.014,1)
  const top=y=>[.021+.004*sin(y),.122+.007*cos(y),-.3635+.007*sin(y)]
  for(let i=0;i<8;i++)q.bar(top(TAU*i/8),top(TAU*(i+1)/8),.0016,M.glass,silver,3)
}

function divider(f){
  const q=f.child(0,surface+.011,0,gridYaw)
  for(const angle of [0,PI*.5])for(const s of [-1,1]){
    const g=q.child(0,0,0,angle)
    const v=.083*s,w=sqrt(R*R-v*v)
    const h=angle?.0355:.0365
    g.box(v,.004,0,.005,h,2*w-.002,M.plain,iron)
    g.box(v,.004+h*.5,0,.006,.002,2*w-.004,M.glass,0x917057)
    for(const j of [-1,1]){
      g.box(v+.0028*j,-.004,0,.001,.011,2*w-.004,M.plain,0x921f09)
      g.box(v,.008,j*(w-.007),.013,.029,.012,M.metal,0x523a28)
    }
  }
}

function chili(f,x,z,len,angle,r){
  const q=f.child(x,surface+.00036,z,angle),c=red[Math.floor(r(0,red.length))]
  const bend=r(-.015,.017),radius=r(.0036,.0071),cut=r()<.31
  const phase=r(0,TAU)
  // A curled chilli may cross the rails even when its centre is clear.
  // Test its actual envelope in the frame of the stamped iron grid.
  const track=i=>{
    const u=i/4
    const x0=len*(u-.44),z0=bend*(sin(PI*u)-.449)
    return [x+x0*cos(angle)+z0*sin(angle),z-x0*sin(angle)+z0*cos(angle)]
  }
  for(let i=0;i<=4;i++){
    const [u,v]=track(i)
    const slack=radius*1.36+.0041
    if(Math.hypot(u,v)>.269-slack||
      Math.abs(Math.abs(u)-.083)<slack||Math.abs(Math.abs(v)-.083)<slack||
      Math.hypot(u-.1694,v+.1403)<.052+slack)return
  }
  const node=(i,j)=>{
    const u=i/4
    const a=j*PI/3
    const size=radius*(1+.109*sin(i*5+phase))*(cut?.81+.19*u:1.23-.198*u-.97*u**3)
    return [len*(u-.44)+.0007*cos(2*a+i),size*sin(a)-.002+.002*sin(4*u+phase),
      bend*(sin(PI*u)-.449)+size*cos(a)]
  }
  for(let i=0;i<4;i++){
    for(let j=0;j<3;j++){
      const shade=(j===1?1.23:.88)*(.91+.13*sin(i*3+phase))
      q.face(node(i,j),node(i+1,j),node(i+1,j+1),node(i,j+1),M.plain,tint(c,shade),
        j===0?[.63,.71,1.04,1.14]:j===1?[1.04,1.16,1.09,.99]:[1.03,1.12,.54,.56])
    }
    if(i===1&&r()>.43){
      const mark=(k,h)=>{const v=node(k,h);v[1]+=.00025;return v}
      q.face(mark(i,1.1),mark(i+.911,1.2),mark(i+.648,1.53),mark(i,1.23),M.glass,0xdd8445)
    }
  }
  q.face(node(0,0),node(0,1),node(0,2),node(0,3),M.plain,0x48170c)
}

function spices(f,r){
  const side=()=>r(-.256,.256)
  for(let i=0;i<348;i++){
    const x=side(),z=side(),v=Math.hypot(x,z)
    if(v>.254||Math.hypot(x-.1694,z+.1403)<.056||Math.abs(Math.abs(x)-.083)<.011||Math.abs(Math.abs(z)-.083)<.011)continue
    if(i<159&&v>.061)chili(f,x,z,r(.016,.054),r(0,TAU),r)
    else{
      const size=r(.0016,.005),a=r(0,TAU)
      const c=i%5===0?0xf2ba4e:i%7===0?0x726325:0x481707
      const seed=(t,y)=>[x+size*cos(a+t),surface+y,z+.763*size*sin(a+t)]
      const top=[x,surface+.0043,z]
      f.face(top,seed(0,0),seed(1.572,.0009),seed(3.14,.0007),M.plain,c)
      f.face(top,seed(3.14,.0007),seed(4.714,.001),seed(0,0),M.plain,tint(c,.64))
    }
  }
  for(let k=0;k<3;k++){
    const p=f.child([.017,-.161,.147][k],surface+.00095,[-.181,.046,.141][k],r(-1,1))
    for(let i=0;i<8;i++){
      const q=p.child(0,0,0,TAU*i/8)
      q.face([-.004,0,.006],[0,-.002,-.002],[.004,0,.008],[.002,.005,.018],M.plain,0x603015)
      q.face([-.003,.002,.01],[0,.002,.004],[.002,.002,.011],[.001,.006,.016],M.plain,0x9a481b)
    }
  }
}

export function stockpot(f,seed){
  const r=rng(seed)
  oil(f)
  divider(f)
  spices(f.child(0,0,0,gridYaw),r)
  skimmer(f)
}

export function lid(f){
  const q=f.child(0,.089,0,.14)
  aluminium(q,[[-.004,.302,.57],[.002,.31,.94],[.009,.305,.86],[.012,.295,.83],
    [.042,.264,.86],[.056,.152,.87],[.063,.067,.96],[.064,.001,.74]],0x938d79,28)
  cylinder(q,0,.062,0,.044,.009,0x5f574b,M.plain,12,.04)
  for(const side of [-1,1]){
    q.bar([side*.073,.056,0],[side*.062,.101,0],.009,M.metal,0x5d574d,6)
  }
  q.bar([-.076,.098,0],[.076,.098,0],.017,M.wood,0x62402c,8,.017,true)
}
