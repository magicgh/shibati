import { counterDrinks } from './provisionService.js'
import { M, TAU, PI, clamp, sin, cos, floor, tint, rust, mix, rng, unit, sub } from './math.js'
import { fruitLoad } from './fruitTree.js'
import { greensLoad } from './fruitGreens.js'
import { woodenCrate, lining } from './fruitBasket.js'
import { grid } from './fruitSurface.js'
import { colorMix } from './humanMesh.js'
import { cylinder, turned } from './interiorProps.js'

export function assortment({month,day,hour,temp,index}) {
  const spring=month===3||month===4
  const summer=month>=5&&month<8
  const fruit=month===3?'cherry':month===4?'loquat':summer?(month===5?'plum':'melon'):month===8?'pear':'orange'
  const second=summer?(month===7?'pear':'peach'):spring?(month===3?'orange':'plum'):month===8||month===9?'plum':'pear'
  const vegetables=temp<14?['shoots','chili']:index%2?['aubergine','cucumber']:['tomato','chili']
  const breakfast=hour<10
  const snack=breakfast?'buns':temp>=22?'jelly':(hour<17&&temp>=14?'noodles':'potato')
  const meal=breakfast?'buns':temp>25&&hour>=14&&hour<18?'jelly':'noodles'
  const remaining=clamp(1.1-(hour-7)*.049+(day%4)*.044,.35,1)
  return {fruit,second,vegetables,snack,meal,remaining,cane:month>=9||month<4}
}

function tray(f,width,depth,tall=.1){
  const c=0xb88754
  f.box(0,.015,0,width,.029,depth,M.wood,0x714935,.77,4)
  for(const t of [-1,1]){
    f.box(t*width*.5,tall*.5,0,.018,tall,depth+.012,M.wood,c)
    f.box(0,tall*.45,t*depth*.5,width,.87*tall,.017,M.wood,0xac7b4c)
    for(let side of [-1,1]){
      f.box(t*(width*.5-.028),tall*.55,side*(depth*.5-.026),.036,tall+.028,.036,M.wood,0xbe935b)
      f.box(t*(width*.5-.028),tall*.65,side*(depth*.5+.009),.009,.01,.004,M.metal,rust)
    }
  }
}

function crate(f,kind,width,depth,fill){
  const seed=floor(f.w.random(1,2147483647))
  woodenCrate(f,width,depth,kind==='melon'?.126:.091,seed)
  // Keep the box and large melons in the street silhouette. Small produce
  // needs its own detailed mesh only within the market's immediate block.
  f.w.detail(kind==='melon'?0:1,()=>{
    if(['chili','aubergine','cucumber','shoots'].includes(kind))
      greensLoad(f,kind,width,depth,fill,seed+1393)
    else fruitLoad(f,kind,width,depth,fill,seed+1393)
  })
}

function cane(f) {
  const r=f.w.random
  for(let i=0;i<14;i++){
    const a=i*2.4,x=cos(a)*.035*Math.sqrt(i),z=sin(a)*.035*Math.sqrt(i)
    const top=r(.67,1.01),dx=x*.44,dz=z*.52
    const p=t=>[x+dx*t,mix(.263,top,t),z+dz*t]
    const peeled=i%4!==0
    f.bar(p(0),p(1),.024,M.wood,peeled?0xd9c675:0x735143,7)
    for(let k=1;k<4;k++)f.bar(p(k*.24),p(k*.24+.016),.0248,M.plain,peeled?0x9f8c4a:0x5b4235,7)
    f.bar(p(.992),p(1),.024,M.plain,0xfce0a4,7,.023,1)
  }
}

export function fruitStand(f,a,stock){
  const w=a.width
  if(stock.cane)cane(f.child(-w*.29,0,.075))
  else {
    // Ice and glass bottles in the same bucket in warm weather.
    for(let i=0;i<6;i++){
      const x=cos(i*1.047)*.111-w*.29,z=sin(i*1.047)*.111+.075
      cylinder(f,x,.24,z,.036,.151,0x356453,M.glass,9,.036,false)
      cylinder(f,x,.39,z,.036,.039,0x26483b,M.glass,9,.015,false)
      cylinder(f,x,.427,z,.015,.047,0x517965,M.glass,9,.015,false)
      cylinder(f,x,.472,z,.018,.011,0xb64a23,M.metal,9)
    }
  }
  const small=stock.fruit==='melon'
  const main=small?.61:.443
  crate(f.child((.486-main/2)*w,0,-.019,-.029),stock.fruit,w*main-.034,.624,stock.remaining)
  if(!small)crate(f.child(-.055*w,0,-.011,.023),stock.second,w*.216-.026,.642,stock.remaining*.94)
}

export function vegetables(f,a,stock){
  for(let i=0;i<2;i++){
    const g=f.child((i-.5)*a.width*.49,0,0,i?.019:-.014)
    crate(g,stock.vegetables[i],a.width*.46,a.depth*.937,stock.remaining)
  }
}

const folds=[[0,.61],[.21,.91],[.66,1],[1.13,.866],[1.456,.553],[1.59,.17],[1.33,.006]]
export function baozi(f,x,y,z,r=.055){
  const g=f.child(x,y,z),phase=sin(g.x*21+g.z*19)
  grid(g,12,6,M.skin,0xffe7c0,(u,v,i,j)=>{
    const [h,w]=folds[j],k=j<3?0:j===3?.42:1
    const crease=(i%2)*k
    const a=TAU*u+phase+.49*k+.086*sin(3*i+phase)
    const radius=r*w*(1-.193*crease+.032*sin(a*3+phase))
    const height=r*h*(1+.037*phase+k*(.045*cos(3*a)-.063*crease))
    return [radius*cos(a),height,radius*sin(a),
      j===6?.33:(.53+v*.85)*(1-.38*crease),j<2?0xdbbe91:0xf7e6c9]
  },true)
}

// A short steamed tuber, with a dry wrinkled skin and a little exposed
// yellow flesh at the broken tip. The widest ring rests on the bamboo.
function tuber(g,phase){
  const skin=phase<0?0xa84e36:0x803239
  const radius=.037+.002*phase
  const center=radius*(1+.072*sin(PI*1.5+2+phase))-.0018*sin(20)
  grid(g,8,4,M.skin,skin,(u,v,i,j)=>{
    const a=TAU*u,dx=cos(a),dy=-sin(a)
    const ring=[.002,.86,1,.778,.002][j]*(1+.072*sin(a*3+j+phase))
    const x=radius*ring*dx+.006*sin(PI*v+phase)
    const y=center+radius*ring*dy+.009*(2*v-1)**2+(j>0&&j<4?.0018*sin(j*3+i*7):0)
    const blemish=clamp(.26+.25*sin(a*2+phase+j*3)+.18*cos(i*11-j))
    const c=j===0&&phase>.25?0xf6ae54:colorMix(skin,0x48211c,blemish)
    return [x,y,(v-.5)*(.129+.011*phase),.78+.33*dy,c]
  },true)
}

function steamer(g){
  const n=16
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    const point=(t,y,r)=>[r*cos(t),y,r*sin(t)]
    for(let j=0;j<3;j++){
      const y=.096*j
      const c=tint(0xc79862,.94+.08*cos(j*2.3+i*.23))
      // Split bamboo follows the circumference, held by a darker hoop.
      g.face(point(a,y,.178),point(a,y+.082,.18),point(b,y+.082,.18),point(b,y,.178),
        M.wood,c,[.64,.97,.97,.64],[.16*j,.063*i,.068,.063])
      g.face(point(a,y+.082,.18),point(a,y+.096,.178),point(b,y+.096,.178),point(b,y+.082,.18),
        M.wood,0x8b5330,[1.1,.72,.72,1.1],[.063*j,.063*i,.012,.063])
    }
    g.face(point(a,.288,.178),point(b,.288,.178),point(b,.288,.169),point(a,.288,.169),
      M.plain,0xd1ae78)
    g.face(point(a,.261,.169),point(b,.261,.169),point(b,.288,.169),point(a,.288,.169),
      M.wood,0xb88753,[.44,.44,.93,.93])
    g.face([0,.261,0],point(a,.261,.169),point(b,.261,.169),point(b,.261,.169),
      M.cloth,0x876340,[.8,.48,.48,.48])
  }
}

function bowl(f,kind){
  const c=0xe0e0ca
  cylinder(f,0,0,0,.053,.015,c,M.plain,13)
  turned(f,0,0,0,[[.012,.048,.73],[.029,.071],[.085,.102],[.111,.11]],c,M.plain,19)
  cylinder(f,0,.102,0,.111,.006,0x304c77,M.plain,19,.111,false)
  cylinder(f,0,.087,0,.101,.023,0xb9b699,M.plain,19,.109,false)
  cylinder(f,0,.088,0,.101,.005,kind==='jelly'?0x85471e:0x7f2814,M.glass,18)
  const r=f.w.random
  if(kind==='jelly'){
    for(let j=0;j<20;j++){
      const g=f.child(.014*cos(j*2.4)*Math.sqrt(j),.094,.014*sin(j*2.4)*Math.sqrt(j),r(0,PI))
      g.box(0,0,0,.026,r(.009,.018),.02,M.plain,tint(0xe2cb9e,r(.78,1.12)),1,4)
    }
    f.bar([-.02,.093,-.017],[.03,.133,.18],.006,M.metal,0xb4b8a2,5)
  }else{
    for(let j=0;j<12;j++){
      const x=r(-.044,.043),z=r(-.026,.026)
      let prev
      for(let k=0;k<6;k++){
        let a=j+k*.96,q=[x+.027*cos(a),.095+j*.0006+.003*sin(1.2*a),z+.044*sin(a)]
        if(k)f.bar(prev,q,.0024,M.plain,0xf1c690,3)
        prev=q
      }
    }
    for(let j=0;j<27;j++){
      const x=.014*cos(j*2.4)*Math.sqrt(j),z=.014*sin(j*2.4)*Math.sqrt(j)
      f.child(x,.103,z,j*2.4).box(0,0,0,.008,.006,.011,M.plain,j%3?0x60953f:0xa53016,1,4)
    }
    for(let t of [-1,1])f.bar([.054+t*.007,.114,-.137],[.096+t*.009,.114,.123],.0036,M.wood,0x482d1d,5,.0047)
  }
}

export function meal(f,stock){
  if(stock.meal==='buns'){
    cylinder(f,0,0,0,.092,.025,0xd5d3b9,M.plain,16,.126)
    for(let x of [-.05,.05])baozi(f,x,.026,0,.05)
  }else bowl(f,stock.meal)
  cylinder(f,-.221,.001,.111,.036,.095,0xc9c7af,M.plain,10,.041)
  cylinder(f,-.221,.094,.111,.038,.004,0x965733,M.glass,10)
}

export function snackCart(f,stock){
  for(let i=0;i<3;i++) {
    const g=f.child((i-1)*.39,0,.042,(i-1)*.183)
    if(['buns','potato'].includes(stock.snack)){
      steamer(g)
      if(stock.snack==='buns'){
        for(let k=0;k<5;k++){
          const a=TAU*k/5+.49*i
          baozi(g,.099*cos(a),.261,.099*sin(a),.054+.002*sin(k*3+i*7))
        }
      }else for(let k=0;k<6;k++){
        const phase=sin(k*4+i*7)
        const x=(k%3-1)*.083,z=(floor(k/3)-.5)*.137+.006*phase
        tuber(g.child(x,.261,z,(k%2)*PI+.16*phase),phase)
      }
    }else bowl(g,stock.snack)
  }
}

// A blistered crust with a paler folded edge. The upper rings are also
// the actual triangles to which the sesame is attached.
const crust=[
  [.81,0,.48,0x97552a],[.99,.006,.74,0xb57541],[1,.019,.93,0xf3c475],
  [.92,.028,.97,0xd68633],[.69,.033,1,0xf2bb61],
  [.374,.036,1,0xe9a543],[.001,.035,1,0xe5a045]
]
function shaobing(f,r,covered){
  const n=14,points=[],base=0xe4a249
  const radius=r(.067,.076),phase=r(0,TAU),heat=r(.091,.43)
  grid(f,n,6,M.skin,base,(u,v,i,j)=>{
    const [fraction,level,light,c]=crust[j]
    const a=u*TAU,t=fraction*radius
    const size=t*(1+.037*cos(a*3+phase)+.025*sin(a*5-phase))
    const x=size*cos(a),z=size*sin(a)*1.04
    const bubble=.43*sin(4*a+j+phase)+r(-.44,.57)
    const y=level+(j===0||j===6?0:bubble*.0032)
    const brown=j===6?heat:j>=3?clamp(heat+bubble*.56+(r()<.1?.41:0),0,.94):r(0,.11)
    const shade=light*(j===6?1:r(.91,1.065))*(covered&&j>=3?(j===3?.73:.26):1)
    const col=colorMix(c,0x783317,brown)
    const p=[x,y,z,shade,col,null,.52+x*4,.52+z*4]
    points.push(p)
    return p
  },true)
  if(covered)return
  // Each grain lies on a crust triangle. A thin diamond picks up the
  // light from either side, with no boxes floating above the bread.
  f.w.detail(2,()=>{
    for(let k=0;k<36;k++){
      const j=r()<.51?3:r()<.7?4:5
      const i=floor(r(0,n)),m=(i+1)%n
      const a=points[j*n+i],b=points[j*n+m],c=points[(j+1)*n+m]
      const along=unit(sub(b,a)),across=unit(sub(c,b))
      const h=r(.12,.58),t=r(.14,.83-h)
      const p=[0,1,2].map(axis=>a[axis]+h*(b[axis]-a[axis])+t*(c[axis]-a[axis]))
      const angle=r(0,PI),x=cos(angle),z=sin(angle)
      const seed=(u,v)=>[0,1,2].map(axis=>p[axis]+(axis===1?.00068:0)+
        along[axis]*(x*u+z*v)+across[axis]*(z*u-x*v))
      const char=r()<.18,length=char?r(.002,.004):r(.0018,.0028)
      const width=length*r(.34,.62)
      f.face(seed(-length,0),seed(-.24*length,-width),seed(length,0),seed(0,.92*width),
        M.plain,char?0x78411c:0xffe7b1,[.72,1.03,.95,1.17])
    }
  })
}

export function flatbread(f,stock) {
  const r=f.w.random,count=Math.ceil(stock.remaining*10),footprints=[]
  tray(f,.548,.509,.059)
  for(let k=0;k<count;k++){
    // Two draws from the stall generator, with a private seed per bread.
    const a=r(-.3,.3),bake=rng(floor(r(1,2147483647)))
    const anchor=footprints[k-6]
    const x=anchor?anchor.x+bake(-.013,.013):(k%3-1)*.166+bake(-.005,.005)
    const z=anchor?anchor.z+bake(-.02,.02):(floor(k/3)%2-.5)*.2+bake(-.019,.019)
    if(k<6)footprints.push({x,z,r:.076})
    shaobing(f.child(x,.033+floor(k/6)*.034,z,a),bake,k+6<count)
  }
  lining(f,.548,.509,footprints,.034,0xb59b6e)
}

export function groceries(f,a,stock,climate) {
  if(climate.hour<11){
    crate(f,stock.fruit,.713,.49,.91)
  }else if(climate.temp>19){
    counterDrinks(f,climate)
  }else{
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const g=f.child((i-1)*.218,j*.042,0,.067*sin(j*5+i*3))
      const c=[0xc7c8af,0xaa5758,0x669185,0x91a2b1][(j+i)%4]
      g.box(0,.021,0,.195,.041,.315,M.cloth,c)
      g.box(0,.021,-.143,.196,.044,.018,M.cloth,tint(c,.64))
      g.box(0,.021,-.117,.196,.044,.008,M.cloth,tint(c,.64))
    }
  }
}
