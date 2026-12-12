import { M, TAU, PI, clamp, sin, cos, floor, tint, rust, ink, mix, max } from './math.js'
import { oval } from './model.js'
import { cylinder, turned, bottle } from './interiorProps.js'

const varieties={
  orange:[.051,.92,0xed8a18,0xd9a431],
  cherry:[.025,.98,0xad1f21,0xd13a2a],
  loquat:[.038,1.24,0xe4aa35,0xee8b25],
  peach:[.054,1.06,0xe18f63,0xdca56d],
  pear:[.057,1.21,0xb39d42,0xd5b651],
  plum:[.039,.98,0xa0ab45,0x7b9948],
  melon:[.134,1.1,0x708739,0x4e7631],
  chili:[.027,1.3,0xcb3619,0x4a8036],
  aubergine:[.04,1,0x422238,0x573153],
  cucumber:[.032,.91,0x416330,0x59733c],
  tomato:[.055,.84,0xcf3e1e,0xcf5225],
}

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
  f.box(0,.018,0,width,.035,depth,M.wood,0x714935,.77)
  for(const t of [-1,1]){
    f.box(t*width*.5,tall*.5,0,.018,tall,depth+.012,M.wood,c)
    f.box(0,tall*.45,t*depth*.5,width,.87*tall,.017,M.wood,0xac7b4c)
    for(let side of [-1,1]){
      f.box(t*(width*.5-.028),tall*.55,side*(depth*.5-.026),.036,tall+.028,.036,M.wood,0xbe935b)
      f.box(t*(width*.5-.028),tall*.65,side*(depth*.5+.009),.009,.01,.004,M.metal,rust)
    }
  }
}

function shoot(f,x,y,z,r) {
  const g=f.child(x,y,z,r(-.32,.33))
  for(let i=0;i<11;i++){
    let a=TAU*i/11
    const p=[r(-.015,.015),0,.095]
    const q=[.045*cos(a),.05+.015*sin(a),-.038]
    g.bar(p,q,.0035,M.plain,0xc9ce85,3,.003)
    const leaf=g.child(...q,a*.5)
    leaf.face([-.036,0,0],[.021,.015,.025],[.057,.041,-.06],[-.042,.029,-.094],M.leaf,
      f.w.pick([0x507636,0x789436,0x5c842e,0x96b342]),1.12,[0,0,1,1])
  }
  g.bar([0,.026,.035],[0,.029,.026],.026,M.plain,0xab3a26,8)
}

function oneFruit(f,kind,x,y,z,s,r) {
  const [radius,k,c,d]=varieties[kind]
  const color=tint(r()<.33?d:c,r(.83,1.14))
  const g=f.child(x,y,z,r(-.24,.24))
  if(['aubergine','cucumber','chili'].includes(kind)){
    const pointed=kind==='chili'
    const l=pointed?.077:.105
    g.bar([.013,0,-l],[0,s*.06,0],s*(pointed?.11:.7),M.plain,color,8,s,true)
    g.bar([0,s*.06,0],[0,0,l],s,M.plain,color,8,s*.61,true)
    g.bar([0,0,l-.014],[-.012,.006,l+.026],s*.76,M.plain,0x597028,6,.004,true)
    return
  }
  if(kind==='melon'){
    const count=22,point=(i,j)=>{
      let a=i*TAU/count+.046*sin(j*3.4+i),b=(j/8-.5)*PI
      return [cos(a)*cos(b)*s,sin(b)*s*1.1,sin(a)*cos(b)*s]
    }
    for(let i=0;i<count;i++)for(let j=0;j<8;j++){
      g.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.cloth,
        tint(i%2?0x2c5430:0x76934c,r(.94,1.06)),.85+.23*j/8)
    }
  }else{
    oval(g,0,0,0,s,k*s,s,M.plain,color,kind==='cherry'?6:8)
  }
  if(r()<.73){
    const a=g.child(0,k*s*.91,0,r(-PI,PI))
    a.bar([0,0,0],[.013,.014,0],.005,M.wood,0x5b532c,4,.002)
    if(r()<.18)a.face([0,0,0],[0,.015,.03],[.065,.02,.03],[.07,.012,.005],M.leaf,0x487236,1,[0,0,1,1])
  }
}

function crate(f,kind,width,depth,fill) {
  const r=f.w.random
  tray(f,width,depth,kind==='melon'?.128:.092)
  if(kind==='shoots'){
    for(let i=0;i<5;i++)for(let j=0;j<floor(1+fill*2);j++)shoot(f,(i-2)*.133,.048,(j-1)*.19,r)
    return
  }
  const [radius,k,c]=varieties[kind],p=radius*2.06
  const long=['aubergine','cucumber','chili'].includes(kind)
  const dx=p,dz=long?.218:p*.93
  const nx=floor((width-.01)/dx),nz=floor((depth-.01)/dz)
  const layers=kind==='melon'||kind==='cherry'?1:2
  const spread=kind==='cherry'?.068:.034
  if(kind==='cherry')f.box(0,.049,0,width-.04,.052,depth-.04,M.cloth,0x722019)
  for(let h=0;h<layers;h++)for(let i=0;i<nx-h;i++)for(let j=0;j<nz-h;j++){
    if(r()>(h?.7:1)*fill)continue
    const x=(i-(nx-h-1)*.5+r(-.056,.056))*dx
    const z=(j-(nz-h-1)*.5+r(-.062,.062))*dz
    const size=radius*r(.89,1.053)
    oneFruit(f,kind,x,spread+size*k*(1+h*1.41),z,size,r)
  }
}

function cane(f) {
  const r=f.w.random
  for(let i=0;i<14;i++){
    const a=i*2.4,x=cos(a)*.035*Math.sqrt(i),z=sin(a)*.035*Math.sqrt(i)
    const top=r(.67,1.01),dx=x*.44,dz=z*.52
    const p=t=>[x+dx*t,mix(.263,top,t),z+dz*t]
    const peeled=i%4!==0
    f.bar(p(0),p(1),.024,M.wood,peeled?0xd9c675:0x735143,7,.024,1)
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
      cylinder(f,x,.24,z,.036,.163,0x356453,M.glass,9)
      cylinder(f,x,.39,z,.036,.039,0x26483b,M.glass,9,.015)
      cylinder(f,x,.427,z,.015,.047,0x517965,M.glass,9)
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

export function baozi(f,x,y,z,r=.055){
  oval(f,x,y+.8*r,z,r,r*.83,r,M.plain,0xf0dbb3,10)
  for(let j=0;j<7;j++){
    const g=f.child(x,y+r*1.26,z,TAU*j/7)
    g.bar([.69*r,0,0],[.085*r,.43*r,0],r*.117,M.plain,0xffe7c0,5,r*.153)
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
      g.box(0,0,0,.026,r(.009,.018),.02,M.plain,tint(0xe2cb9e,r(.78,1.12)))
    }
    f.bar([-.02,.093,-.017],[.03,.133,.18],.006,M.metal,0xb4b8a2,5)
  }else{
    for(let j=0;j<12;j++){
      const x=r(-.044,.043),z=r(-.026,.026)
      let prev
      for(let k=0;k<6;k++){
        let a=j+k*.96,q=[x+.027*cos(a),.095+j*.0006+.003*sin(1.2*a),z+.044*sin(a)]
        if(k)f.bar(prev,q,.0024,M.plain,0xf1c690,4)
        prev=q
      }
    }
    for(let j=0;j<27;j++){
      const x=.014*cos(j*2.4)*Math.sqrt(j),z=.014*sin(j*2.4)*Math.sqrt(j)
      f.box(x,.103,z,.008,.006,.011,M.plain,j%3?0x60953f:0xa53016)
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
      for(let k=0;k<3;k++)cylinder(g,0,.087*k,0,.178,.086,0xbe864f,M.wood,14,.18)
      cylinder(g,0,.249,0,.175,.044,0xc28c4c,M.wood,14,.179,false)
      for(let k=0;k<5;k++){
        const x=.097*cos(TAU*k/5),z=.097*sin(TAU*k/5)
        if(stock.snack==='buns')baozi(g,x,.261,z)
        else oval(g,x,.302,z,.084,.041,.053,M.wood,k%2?0x93422a:0xc4723a,8)
      }
    }else bowl(g,stock.snack)
  }
}

export function flatbread(f,stock) {
  const r=f.w.random
  tray(f,.548,.509,.059)
  for(let k=0;k<Math.ceil(stock.remaining*10);k++){
    const p=f.child((k%3-1)*.156,.039+floor(k/6)*.043,(floor(k/3)%2-.5)*.182,r(-.3,.3))
    oval(p,0,.022,0,.079,.025,.082,M.wood,tint(0xd89345,r(.88,1.1)),10)
    for(let i=0;i<16;i++){
      const x=.014*Math.sqrt(i)*cos(i*2.4),z=.014*Math.sqrt(i)*sin(i*2.4)
      p.box(x,.047-.00046*i,z,.006,.003,.003,M.plain,i%5?0xffdc86:0x64351f)
    }
  }
}

export function groceries(f,a,stock,climate) {
  if(climate.hour<11){
    crate(f,stock.fruit,.713,.49,.91)
  }else if(climate.temp>19){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++) {
      const x=(i-1.5)*.125,z=(j-1)*.137
      const g=f.child(x,0,z,0)
      cylinder(g,0,0,0,.042,.163,0x27644c,M.glass,11)
      cylinder(g,0,.163,0,.042,.049,0x275340,M.glass,11,.021)
      cylinder(g,0,.21,0,.019,.066,0x30523e,M.glass,11)
      cylinder(g,0,.274,0,.022,.013,0xbc4627,M.metal,11)
      cylinder(g,0,.044,0,.043,.079,i%2?0xb54329:0xe0d3ae,M.plain,11)
      g.panel(0,.085,-.044,.045,.023,M.plain,i%2?0xe0d3ae:0x2d5532)
    }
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
