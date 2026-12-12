import { M, TAU, PI, clamp, sin, cos, floor, tint, rust, ink, mix, max } from './math.js'
import { fruitLoad } from './fruitTree.js'
import { greensLoad } from './fruitGreens.js'
import { woodenCrate } from './fruitBasket.js'
import { counterDrinks } from './provisionService.js'
import { oval } from './model.js'
import { cylinder, turned, bottle } from './interiorProps.js'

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

function crate(f,kind,width,depth,fill){
  const seed=floor(f.w.random(1,2147483647))
  woodenCrate(f,width,depth,kind==='melon'?.126:.091,seed)
  if(['chili','aubergine','cucumber','shoots'].includes(kind))
    greensLoad(f,kind,width,depth,fill,seed+1393)
  else fruitLoad(f,kind,width,depth,fill,seed+1393)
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
