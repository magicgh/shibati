import { board, bunches, slices } from './marketCut.js'
import { teaStock } from './marketTea.js'
import { roastStock } from './marketRoast.js'
import { yokeStock } from './marketYoke.js'
import { pickleStock } from './marketPickles.js'
import { counterDrinks } from './provisionService.js'
import { M, TAU, PI, clamp, sin, cos, floor, tint, rust, mix, rng, unit, sub, abs, sqrt } from './math.js'
import { fruitLoad } from './fruitTree.js'
import { greensLoad } from './fruitGreens.js'
import { woodenCrate, lining } from './fruitBasket.js'
import { grid } from './fruitSurface.js'
import { colorMix } from './humanMesh.js'
import { cylinder, turned } from './interiorProps.js'

// Fruit by month on Chongqing stalls: navel oranges and cane through the
// winter, cherries and loquats in spring, plums then watermelon in the
// heat, pears, persimmons and mandarins through the autumn.
const crops=['orange','orange','orange','cherry','loquat','plum','melon','melon','pear','persimmon','mandarin','orange']
// Two alternating pairs of greens a month. Winter brings cabbage, radish
// and pea shoots, spring stem lettuce; fresh chillies run June to October.
const greens=[
  [['cabbage','radish'],['shoots','radish']],[['shoots','radish'],['cabbage','lettuce']],
  [['shoots','lettuce'],['lettuce','radish']],[['shoots','lettuce'],['cucumber','lettuce']],
  [['cucumber','lettuce'],['tomato','cucumber']],[['aubergine','cucumber'],['tomato','chili']],
  [['aubergine','cucumber'],['tomato','chili']],[['aubergine','chili'],['tomato','cucumber']],
  [['aubergine','chili'],['tomato','chili']],[['chili','radish'],['aubergine','chili']],
  [['cabbage','radish'],['shoots','radish']],[['cabbage','radish'],['shoots','cabbage']]
]

export function assortment({month,day,hour,temp,index}) {
  const fruit=crops[month]
  const vegetables=greens[month][index%2]
  const breakfast=hour<10
  const snack=month>=5&&month<=8?'maize':'tubers'
  const meal=breakfast?'buns':temp>25&&hour>=14&&hour<18?'jelly':'noodles'
  const remaining=clamp(1.1-(hour-7)*.049+(day%4)*.044,.35,1)
  return {fruit,vegetables,snack,meal,remaining,cane:month>=9||month<4,slot:floor(hour*2)}
}

function tray(f,width,depth,tall=.1){
  const c=0xb88754
  f.box(0,.015,0,width,.029,depth,M.wood,0x714935,.77,4)
  for(const t of [-1,1]){
    f.box(t*width*.5,tall*.5,0,.018,tall,depth+.012,M.wood,c)
    f.box(0,tall*.45,t*depth*.5,width,.87*tall,.017,M.wood,0xac7b4c)
    for(let side of [-1,1]){
      f.box(t*(width*.5-.028),tall*.5+.009,side*(depth*.5-.026),.036,tall+.018,.036,M.wood,0xbe935b)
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
    if(['chili','aubergine','cucumber','shoots','radish','cabbage','lettuce'].includes(kind))
      greensLoad(f,kind,width,depth,fill,seed+1393)
    else fruitLoad(f,kind,width,depth,fill,seed+1393)
  })
}

// Cut lengths of the purple-black chewing cane stand in the bucket. Every
// node carries a darker ring, a bud and a pale band of wax beneath it. The
// peeled lengths are cream, with the harder node fibre left tan.
function cane(f) {
  const r=f.w.random
  for(let i=0;i<14;i++){
    const a=i*2.4,x=cos(a)*.035*Math.sqrt(i),z=sin(a)*.035*Math.sqrt(i)
    // The rear canes lean away from the telescopic parasol tube.
    const top=r(.67,1.01),dx=x*.44,dz=z*.397-.026
    const p=t=>[x+dx*t,mix(.263,top,t),z+dz*t]
    const peeled=i%3===1,radius=peeled?.017:r(.019,.022)
    const skin=tint(i%4===2?0x4a2c33:0x3a2230,r(.85,1.15))
    const body=peeled?0xe9dcae:skin
    const nodes=[],step=r(.13,.17)/(top-.263)
    for(let t=r(.05,.15);t<.97;t+=step*r(.85,1.15))nodes.push(t)
    let t0=0
    for(const t of [...nodes,1]){
      f.bar(p(t0),p(t),radius,M.wood,body,7)
      t0=t
    }
    for(const t of nodes){
      f.bar(p(t-.006),p(t+.006),radius*1.07,M.plain,peeled?0xc7ad72:0x5b3b2c,7)
      if(!peeled)f.bar(p(t-.05),p(t-.008),radius*1.012,M.plain,tint(0x8f8c88,r(.85,1.1)),7)
      const bud=p(t+.012),turn=r(0,TAU)
      f.bar(bud,[bud[0]+radius*1.3*cos(turn),bud[1]+.01,bud[2]+radius*1.3*sin(turn)],radius*.22,M.plain,
        peeled?0xb89a5c:0x6a4a36,4,radius*.1,1)
    }
    f.bar(p(.994),p(1),radius,M.plain,peeled?0xf6efcf:0xd9cfa6,7,radius*.97,1)
  }
}

export function fruitStand(f,a,stock,c,open=true){
  if(a.landing===9)return yokeStock(f,c,stock.remaining,open)
  const w=a.width
  const bucket=f.child(-w*.29,0,.075)
  if(stock.cane)cane(bucket)
  else slices(bucket,stock.remaining,c.index)
  const small=stock.fruit==='melon'
  const main=small?.61:.443
  crate(f.child((.486-main/2)*w,0,-.019,-.029),stock.fruit,w*main-.034,.624,stock.remaining)
  if(!small)board(f.child(-.104,0,-.021,.018),stock.cane,c.index)
}

export function vegetables(f,a,stock,c,open=true){
  if(a.landing===16)return pickleStock(f,c,stock.remaining,open)
  crate(f.child(-.515,0,.003,-.02),stock.vegetables[0],.638,.669,stock.remaining)
  crate(f.child(.144,0,-.003,.017),stock.vegetables[1],.602,.673,stock.remaining)
  bunches(f,stock.remaining,c.index)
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

export function snackCart(f,a,stock,c,steam,open){
  const display=a.landing===18?roastStock:teaStock
  display(f,c,stock.remaining,open,steam)
}

// A blistered crust with a paler folded edge. The upper rings are also
// the actual triangles to which the sesame is attached.
const crust=[
  [.81,0,.48,0x97552a],[.99,.006,.74,0xb57541],[1,.019,.93,0xf3c475],
  [.92,.028,.97,0xd68633],[.69,.033,1,0xf2bb61],
  [.374,.036,1,0xe9a543],[.001,.035,1,0xe5a045]
]
function shaobing(f,r,covered){
  const n=18,points=[],base=0xe4a249
  const radius=r(.065,.075),phase=r(0,TAU),heat=r(.127,.61)
  const oval=r(.923,1.149),salted=phase>3.234
  grid(f,n,6,M.skin,base,(u,v,i,j)=>{
    const [fraction,level,light,c]=crust[j]
    const a=u*TAU,t=fraction*radius
    const size=t*(1+.037*cos(a*3+phase)+.025*sin(a*5-phase))
    const x=size*cos(a),z=size*sin(a)*oval
    const bubble=.43*sin(4*a+j+phase)+r(-.44,.57)
    const y=level+(j===0||j===6?0:bubble*.0046)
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
    for(let k=0;k<(salted?67:43);k++){
      const j=r()<.51?3:r()<.7?4:5
      const i=floor(r(0,n)),m=(i+1)%n
      const a=points[j*n+i],b=points[j*n+m],c=points[(j+1)*n+m]
      const along=unit(sub(b,a)),across=unit(sub(c,b))
      const h=r(.12,.58),t=r(.14,.83-h)
      const p=[0,1,2].map(axis=>a[axis]+h*(b[axis]-a[axis])+t*(c[axis]-a[axis]))
      const angle=r(0,PI),x=cos(angle),z=sin(angle)
      const seed=(u,v)=>[0,1,2].map(axis=>p[axis]+(axis===1?.00108:0)+
        along[axis]*(x*u+z*v)+across[axis]*(z*u-x*v))
      const char=r()<(salted?.41:.08),length=char?r(.002,.004):r(.0018,.0036)
      const width=length*r(.34,.62)
      f.face(seed(-length,0),seed(-.24*length,-width),seed(length,0),seed(0,.92*width),
        M.plain,char?0x392711:0xffe7b1,[.72,1.03,.95,1.17])
    }
  })
}

// In a cylindrical oven, the pale rounds cling to the inside wall above
// a bed of embers. Their charring follows the current half-hour batch.
function oven(g,slot){
  const r=rng(74123+slot)
  cylinder(g,0,.155,0,.134,.008,0x963314,M.night,21)
  g.w.detail(1,()=>{
    for(let i=0;i<26;i++){
      const a=i*2.4,d=.025*sqrt(i)
      const f=g.child(d*cos(a),.164,d*sin(a),a)
      f.box(0,.009,0,r(.022,.045),r(.011,.039),r(.021,.042),M.stone,
        i%4===3?0x77452f:0x39251b,.826)
    }
    for(let j=0;j<5;j++){
      const a=TAU*j/5+.067*sin(j*4.971)
      const q=g.child(.173*sin(a),.261+r(-.007,.014),.173*cos(a),a)
      const phase=r(0,TAU)
      grid(q,18,5,M.skin,0xf7c181,(u,v,i,k)=>{
        const t=TAU*u,rad=.062*[.904,1,.976,.875,.484,.007][k]
        const d=rad*(1+.039*sin(3*t+phase)+.042*cos(6*t))
        const x=d*cos(t),y=d*sin(t)*1.04
        const z=[.005,-.009,-.021,-.028,-.031,-.032][k]-.008*abs(x/.064)+(k===5?0:r(-.002,.002))
        const brown=j===(slot%5)?0xd49044:0xefc680
        return [x,y,z,.622+.214*v,k===5?brown:tint(k<3?0xb26535:brown,r(.614,1.119)),k===5?[0,0,-1]:null]
      },true)
    }
  })
}

export function flatbread(f,stock) {
  oven(f.child(.655,0,.044),stock.slot)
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
