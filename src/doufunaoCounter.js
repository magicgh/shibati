import { M, PI, TAU, cos, sin, tint } from './math.js'
import { aluminium, cylinder, turned } from './interiorProps.js'
import { bowl, contact, steelCan } from './noodlePottery.js'
import { fillDressing } from './doufunaoFood.js'

const cream=0xe1dbbc,glaze=0xeadfc6,blue=0x2e3d50
const steel=0xb3b1a8

function wrap(f,ink,name,y,h,r0,r1,span,n=12){
  if(!ink)return
  const point=(u,r,y)=>{
    const t=(u-.5)*span
    return [r*sin(t),y,-r*cos(t)]
  }
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    f.face(point(u,r0,y),point(v,r0,y),point(v,r1,y+h),point(u,r1,y+h),
      M.sticker,cream,[.843,.881,.991,.982],ink(name,u,0,v-u,1))
  }
}

function bottle(f,ink,name){
  const vinegar=name==='vinegar'
  const r=vinegar?.045:.039,h=vinegar?.249:.274
  const glass=M.bottle??M.glass,col=vinegar?0x341a0c:0x322312
  const seal=vinegar?0xa4321e:0x222e28
  const profile=[[0,.8,.47],[.007,.983,.83],[.014,1,.65],[.028,1,.92],
    [h*.561,1,.91],[h*.606,.979,1.04],[h*.635,.882,1.08],
    [h*.686,.588,1.06],[h*.713,.45,.95],[h*.761,.414,.9],[h-.031,.312,.95],
    [h-.026,.373,1.14],[h-.021,.374,.94]]
  contact(f,0,.00078,0,r*1.036,0x897f6a)
  const n=20
  for(let j=1;j<profile.length;j++){
    const [ay,a,shade]=profile[j-1],[by,b,light]=profile[j]
    const at=(i,d,y)=>[r*d*sin(TAU*i/n),y,-r*d*cos(TAU*i/n)]
    for(let i=0;i<n;i++){
      f.face(at(i,a,ay),at(i+1,a,ay),at(i+1,b,by),at(i,b,by),glass,j>8?0x5c4e38:col,
        [shade,shade,light,light],[i/n,ay/h,1/n,(by-ay)/h])
    }
  }
  wrap(f,ink,name,.061,.049,r+.00054,r+.00054,.8*PI,8)
  cylinder(f,0,h-.023,0,.017,.023,seal,M.plain,16,.016)
  cylinder(f,0,h-.027,0,.016,.003,tint(seal,.77),M.plain,14,.017,false)
  cylinder(f,0,h,0,.011,.003,0x765a2e,M.plain,14,.009)
  cylinder(f,0,h+.003,0,.004,.001,0x231b0e,M.plain,9)
  f.w.detail(3,()=>{
    for(let i=0;i<17;i++){
      const x=.0166*cos(i*TAU/17),z=.0166*sin(i*TAU/17)
      f.bar([x,h-.021,z],[x,h-.002,z],.00084,M.plain,tint(seal,1.21),3)
    }
    f.bar([-.01,h-.023,-.012],[-.008,h-.048,-.012],.0028,M.plain,0x312009,4,.0018,1)
  })
}

function shaker(f,ink,name){
  const pepper=name==='pepper',r=pepper?.032:.035,h=pepper?.109:.101
  const color=pepper?0xcabfa5:0xd8d5bf
  contact(f,0,.00072,0,.031,0x8c826d)
  turned(f,0,0,0,[[0,.027,.55],[.009,r,.93],[h-.02,r,.94],[h-.005,r*.825,1.03],[h,.024,.89]],color,M.plain,16)
  wrap(f,ink,name,.029,.034,r+.0005,r+.0005,.75*PI,6)
  const cap=pepper?0x956649:steel
  cylinder(f,0,h-.003,0,.026,.017,cap,M.metal,14,.025)
  cylinder(f,0,h+.014,0,.025,.002,cap,M.plain,16,.023)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    cylinder(f,.011*cos(a),h+.016,.011*sin(a),.002,.0006,0x40352a,M.plain,5)
  }
}

function basin(f,ink,r,kind){
  const q=kind==='oil',height=r*.792
  const profile=[[0,.527*r,.53],[.006,.552*r,.65],[.024,.797*r,.85],
    [height*.91,r,.959],[height,.993*r,1.045],[height,.95*r,.95],
    [.017,.65*r,.57],[.017,.01,.48]]
  if(!q)aluminium(f,profile,steel,20)
  else{
    turned(f,0,0,0,profile,0xe7e3ce,M.plain,24)
    for(let j=0;j<4;j++){
      const g=f.child(0,0,0,PI*j/2)
      wrap(g,ink,'bowl',.024,height*.91-.024,.801*r,1.005*r,PI/2,6)
    }
    turned(f,0,0,0,[[height-.004,1.004*r,.92],[height,.997*r,1.02],[height+.001,.947*r,1]],blue,M.plain,24)
  }
  return height
}

// Slotted, hammered steel handles for the sauce pots. The neck of each
// spoon rests on the rim of its own bowl, even on the last serving.
function dipper(f,rise,r,red){
  const z=red?r*.36+.024:r*.42,start=red?.009:0
  const at=(u,v)=>[u*(.005+.0045*v**5),
    v<.58?start+(rise+.003-start)*v/.58:rise+.003+(v-.58)*.168,
    z+(r-z)*v/.58]
  for(let j=0;j<5;j++){
    const a=j/5,b=(j+1)/5
    f.face(at(-1,a),at(1,a),at(1,b),at(-1,b),M.glass,steel,[.72,1.05,1.11,.911])
    f.bar(at(-1,a),at(-1,b),.0014,M.glass,0xe1e1d3,4)
  }
  const tip=at(0,.91)
  f.bar([tip[0],tip[1],tip[2]-.001],[tip[0],tip[1],tip[2]+.001],.0035,M.plain,0x423828,7,.003,true)
  if(red){
    const at=(t,v)=>[.0195*v*cos(t),-.0028+.0071*v*v+.0049*v*sin(t),r*.36+.026*v*sin(t)]
    for(let i=0;i<18;i++){
      const a=TAU*i/18,b=TAU*(i+1)/18
      f.face(at(a,0),at(a,1),at(b,1),at(b,1),M.glass,0x96471d)
      f.bar(at(a,1),at(b,1),.00135,M.glass,0xd7c8ac,4)
      if(i<9)f.bar(at(a,.83),at(b,.83),.00063,M.plain,0x91451e,3)
    }
  }
}

export function dressing(f,ink,remaining,seed){
  bottle(f.child(.01,0,.283,-.146),ink,'vinegar')
  bottle(f.child(.134,0,.292,.206),ink,'soy')
  shaker(f.child(.236,0,-.106,.286),ink,'pepper')
  shaker(f.child(.329,0,-.122,-.084),ink,'salt')
  const bowls=[
    ['oil',.067,.011,.116,.31],['pickle',.303,.052,.085,-.664],
    ['garlic',.302,.248,.078,.54],['beans',.526,.073,.107,-.266],
    ['onion',.534,-.144,.092,.833]
  ]
  for(const [i,[kind,x,z,r,angle]] of bowls.entries()){
    const g=f.child(x,0,z,angle),china=kind==='garlic'||kind==='pickle'
    contact(g,0,.00063,0,r*(china?.468:.602),0x918677)
    const h=china?bowl(g,0,0,0,r,'blue',.19,i*.21,20):basin(g,ink,r,kind)
    const level=.64+remaining*.211+.021*sin(seed+i),y=h*level
    // Intersect each bowl profile at the actual liquid line. The enamel
    // basin flares continuously. Porcelain changes slope at 60 percent.
    const shoulder=.6*r*.737
    const radius=china?r*(.78036+.18164*(y-shoulder)/(h-shoulder)):
      r*(.65+.3*(y-.017)/(h-.017))
    const c=g.child(0,y,0)
    fillDressing(c,radius,kind,ink,seed+61*i)
    if(i<3)dipper(c,h-y,r,kind==='oil')
  }
}

export function paperCup(f,ink){
  contact(f,0,.00078,0,.0524,0xaca084)
  cylinder(f,0,0,0,.05,.006,cream,M.plain,20,.052,false)
  cylinder(f,0,.006,0,.052,.058,glaze,M.plain,20,.074,false)
  for(let i=0;i<4;i++)wrap(f.child(0,0,0,i*PI/2),ink,'bowl',.012,.045,.0549,.07196,PI/2,5)
  turned(f,0,0,0,[[.064,.074,.82],[.066,.076,1],[.068,.074,1.08],
    [.067,.071,1],[.014,.05,.71]],glaze,M.plain,20)
  cylinder(f,0,.013,0,.05,.002,cream,M.plain,16)
}

export function bowlStack(f,n,ink){
  const g=f.child(.523,0,.285,-.233)
  paperCup(g,ink)
  for(let i=1;i<n;i++){
    const p=g.child(.0016*sin(i),.0078*i,.0012*cos(i*.7))
    turned(p,0,0,0,[[.057,.0718,.63],[.064,.074,.91],[.065,.076,1.08],[.067,.075,.87]],cream,M.plain,14)
    if(i===n-1){
      turned(p,0,0,0,[[.067,.075,.91],[.067,.071,.96],[.013,.05,.55]],glaze,M.plain,16)
      cylinder(p,0,.011,0,.05,.002,tint(glaze,.75),M.plain,16)
    }
  }
}

export function spoonCup(f){
  const g=f.child(.535,0,-.313)
  contact(g,0,.00078,0,.051,0x93856d)
  steelCan(g,0,0,0,.053,.089,0x8f9391,16)
  const spoon=[[0,.006,0],[.089,.005,0],[.098,.009,.002],
    [.112,.016,.008],[.128,.018,.011],[.142,.014,.007],[.149,.007,.002],[.15,.001,0]]
  for(let i=0;i<8;i++){
    const p=g.child(0,0,0,TAU*i/8+.147*sin(i*2.8))
    const offset=.023+.009*cos(i*2),slope=.181+.124*cos(i*4.26)
    function at(k,j){
      const [dy,width,belly]=spoon[j],u=k*.5-1
      return [u*width,.04+dy*(1+.031*sin(i*1.56)),offset+dy*slope+belly*(1-u*u)]
    }
    for(let j=0;j<spoon.length-1;j++){
      for(let k=0;k<4;k++)p.face(at(k,j),at(k+1,j),at(k+1,j+1),at(k,j+1),
        M.plain,k%2?0xe0dfca:0xeae1cd,[.84,.96,.99,.927])
      if(j>1)for(const k of [0,4])p.bar(at(k,j),at(k,j+1),.001,M.plain,0xf2eddb,3)
    }
  }
}
