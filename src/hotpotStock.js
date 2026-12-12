import { M, PI, TAU, cos, sin, tint, rng, sqrt, max, smooth } from './math.js'
import { aluminium, cylinder } from './interiorProps.js'

const R=.276
const surface=.056
const red=[0x801d09,0x9e2009,0x9e1807,0xa6230a,0x771907,0x9a210e]
const iron=0x543629

// Round liquid boundary in rectangular rows. Store UVs in pot coordinates so
// both sides of each strip carry the same flow through the material shader.
function oil(f){
  const n=25,span=R*2
  const edge=j=>{
    const z=R*sin(PI*(j/n-.5)),reach=sqrt(max(0,R*R-z*z))
    return [z,reach]
  }
  const local=(z,r,i)=>[
    r*(2*i/n-1),
    surface+.0015*sin(89*z+2.4*i)+.0008*cos(112*z+i),
    z
  ]
  for(let j=0;j<n;j++){
    const [z,a]=edge(j),[z1,b]=edge(j+1)
    for(let i=0;i<n;i++){
      const p=local(z,a,i),q=local(z,a,i+1),k=local(z1,b,i+1),l=local(z1,b,i)
      const midX=(p[0]+k[0])*.5,midZ=(z+z1)*.5
      const height=smooth(.159,.038,Math.hypot(midX,midZ))
      const col=Math.round(132+24*height)*65536+Math.round(26+19*height)*256+6
      const point=x=>.95+.21*height+.031*sin(x[0]*33+x[2]*17)
      // Arc interpolation in the outer row prevents the edges of the flow from
      // changing scale between strips.
      f.face(p,q,k,l,M.broth??M.glass,col,[p,q,k,l].map(point),
        [((p[0]+l[0])*.5+R)/span,(z+R)/span,(a+b)/n/span,(z1-z)/span])
    }
  }
}

function skimmer(f){
  const q=f.child(.179,surface+.006,-.143,.196)
  const silver=0xb6afa0
  aluminium(q,[[-.015,.017,.47],[.007,.049,.83],[.018,.051,.78],[.022,.048,1.1]],silver,15)
  for(let j=0;j<10;j++){
    const u=q.child(0,.007,0,TAU*j/10)
    u.bar([0,-.002,-.027],[0,.005,-.027],.004,M.plain,0x502311,5,.004,1)
  }
  q.bar([0,.007,-.044],[.016,.059,-.198],.013,M.glass,silver,6,.009)
  q.bar([.016,.059,-.198],[.021,.118,-.351],.013,M.metal,0x653b22,8,.016,true)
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

function chili(f,x,z,len,a,r){
  const q=f.child(x,surface+.003,z,a),c=red[Math.floor(r(0,red.length))]
  const bend=r(-.009,.012),radius=r(.0036,.0068)
  const node=u=>[len*(u-.42),.0025*sin(u*PI),bend*(sin(u*PI)-.5)]
  const width=t=>radius*(1.13-.76*t*t)
  const n=3
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    const p=node(u),b=node(v)
    const at=(a,sign,t)=>[a[0],a[1]-.0016,a[2]+sign*width(t)]
    for(const s of [-1,1]){
      const a=at(p,s,u),d=at(b,s,v)
      const k=[p[0],p[1]+width(u)*.73,p[2]],l=[b[0],b[1]+width(v)*.73,b[2]]
      const points=s===-1?[a,d,l,k]:[k,l,d,a]
      q.face(...points,M.plain,tint(c,s===1?.83:1.23),[.92,.9,1.11,1.14])
    }
    if(i===1&&r()>.57){
      const [x,y,z]=p
      q.face([x,y+.004,z],[x+.008,y+.004,z],[x+.006,y+.005,z+.0014],[x,y+.005,z+.0016],
        M.glass,0xe7984a)
    }
  }
}

function spices(f,r){
  const side=()=>r(-.25,.25)
  for(let i=0;i<165;i++){
    const x=side(),z=side(),v=Math.hypot(x,z)
    if(v>.254||Math.abs(Math.abs(x)-.083)<.013||Math.abs(Math.abs(z)-.083)<.013)continue
    if(i<64&&v>.061)chili(f,x,z,r(.017,.053),r(0,TAU),r)
    else{
      const size=r(.002,.006),color=i%5===0?0xe7ad53:i%6===0?0x445522:0x461906,y=surface+r(.001,.006)
      f.face([x-size,y-.001,z],[x+.001,y,z-size],[x+size,y+.001,z],[x,y+.002,z+size],M.plain,color)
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
