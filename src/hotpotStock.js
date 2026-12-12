import { M, PI, TAU, cos, sin, tint, rng, sqrt, max, smooth } from './math.js'
import { aluminium, cylinder } from './interiorProps.js'

const R=.276
const surface=.056
const red=[0x801d09,0x9e2009,0x9e1807,0xa6230a,0x771907,0x9a210e]
const iron=0x543629

// Each row runs a few millimetres under the iron lip. Rectangular UVs are
// continuous from one row to the next so a moving bubble never shears across
// a seam. Spacing tightens at the ends, where the bowl narrows quickly.
function oil(f){
  const rows=36,columns=10,span=R*2
  const depth=j=>R*sin(PI*(j/rows-.5))
  for(let j=0;j<rows;j++){
    const z=depth(j),z1=depth(j+1)
    const edge=sqrt(R*R-Math.min(z*z,z1*z1))
    const step=2*edge/columns
    for(let i=0;i<columns;i++){
      const x=-edge+i*step
      const point=(u,v)=>{
        const centre=smooth(.213,.044,Math.hypot(u,v))
        return (.81+.22*centre+.044*sin(u*27+v*13))
      }
      f.floor(x+step*.5,surface,(z+z1)*.5,step,z1-z,M.broth,0x9d2407,
        [point(x,z),point(x+step,z),point(x+step,z1),point(x,z1)],
        [(x+R)/span,(z+R)/span,step/span,(z1-z)/span])
    }
  }
}

function skimmer(f){
  const q=f.child(.179,surface+.015,-.143,.196)
  const silver=0xb6afa0
  aluminium(q,[[-.009,.031,.47],[-.006,.042,.76],[.011,.052,.83],[.016,.052,.98],
    [.019,.05,1.18],[.018,.048,.94],[.003,.041,.89],[-.003,.036,1],[-.004,.001,.82]],silver,22)
  // Small punched holes have a bright lip and a dark, slightly oily bore.
  for(const [n,r] of [[1,0],[7,.013],[13,.028]])for(let j=0;j<n;j++){
    const a=TAU*j/n,x=r*cos(a),z=r*sin(a)
    cylinder(q,x,-.003,z,.0038,.0005,0xc2b491,M.glass,5)
    cylinder(q,x,-.0025,z,.0034,.0006,0x351d11,M.plain,5)
  }
  q.bar([0,.007,-.044],[.016,.059,-.198],.013,M.glass,silver,6,.009)
  q.bar([.016,.059,-.198],[.021,.118,-.351],.013,M.wood,0x653b22,8,.016,true)
  q.bar([.021,.115,-.349],[.021,.122,-.357],.016,M.glass,silver,7,.014,1)
  const top=y=>[.021+.004*sin(y),.122+.007*cos(y),-.369+.007*sin(y)]
  for(let i=0;i<8;i++)q.bar(top(TAU*i/8),top(TAU*(i+1)/8),.0016,M.glass,silver,3)
}

function divider(f){
  const q=f.child(0,surface+.011,0,.071)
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
  const q=f.child(x,surface+.001,z,angle),c=red[Math.floor(r(0,red.length))]
  const bend=r(-.015,.017),radius=r(.0036,.0071),cut=r()<.31
  const phase=r(0,TAU)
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
  for(let i=0;i<305;i++){
    const x=side(),z=side(),v=Math.hypot(x,z)
    if(v>.254||Math.abs(Math.abs(x)-.083)<.011||Math.abs(Math.abs(z)-.083)<.011)continue
    if(i<99&&v>.061)chili(f,x,z,r(.016,.054),r(0,TAU),r)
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
    const p=f.child([.017,-.161,.147][k],surface+.004,[-.181,.046,.141][k],r(-1,1))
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
  spices(f,r)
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
