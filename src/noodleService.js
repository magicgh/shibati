import { cardUV } from './inkAtlas.js'
import { art, pen } from './noodleInk.js'
import { M, TAU, PI, sin, cos, max, rng, tint, ink, floor } from './math.js'
import { cylinder, pipe, turned } from './interiorProps.js'
import { bowl, bowlStack, chiliOil, contact, garnish, seasoning, spoon } from './noodlePottery.js'

const steel=0xacaba0
function wireBasket(p){
  const g=p.child(-.137,.973,.013,-.17)
  // Brass mesh basket, bowl sag and rolled lip, with a long bamboo handle.
  const point=(a,r)=>[.149*r*cos(a),-.093*(1-r**1.68)+.004*r*sin(a),.149*r*sin(a)]
  g.w.detail(2,()=>{
    for(let i=0;i<24;i++){
      const t=TAU*i/24
      for(let k=0;k<4;k++){
        const a=point(t,k/4),b=point(t+.027,(k+1)/4)
        g.bar(a,b,.0009,M.glass,0x9b906f,3)
      }
      for(let k=1;k<=7;k++){
        const r=k/7
        g.bar(point(t,r),point(t+TAU/24,r),k===7?.0038:.0011,M.glass,k===7?0xb2ab91:0x91836a,3)
      }
    }
  })
  for(let t of [-1,1]){
    pipe(g,[[t*.047,.005,.141],[t*.009,.036,.198],[t*.007,.062,.254]],.004,steel,M.glass,5)
  }
  g.bar([0,.049,.212],[0,.163,.494],.0127,M.wood,0x885232,9,.017,true)
  g.bar([0,.048,.209],[0,.064,.248],.015,M.glass,steel,9,.016)
  g.bar([0,.136,.423],[0,.14,.435],.017,M.plain,0x664129,9,.0175)
  g.bar([0,.16,.486],[0,.163,.495],.0173,M.plain,0x724426,9,.016,1)
  g.bar([0,.155,.496],[.003,.168,.495],.003,M.plain,ink,6,.0029,1)
}

function broth(p,c){
  // A round pot with a welded baffle separates blanching water from stock.
  const r=rng(1011+c.index)
  for(let side of [-1,1]){
    const y=side<0?.925:.903
    for(let i=0;i<24;i++){
      const a=i*PI/24-PI/2,b=a+PI/24
      const x=.288*max(.0001,cos(a)),u=.288*max(.0001,cos(b))
      const z=.288*sin(a),v=.288*sin(b)
      const l=side<0?-x:0,h=side<0?-u:0
      const shade=side<0?[.784,.971,.973,.782]:[.989,.739,.753,.972]
      p.face([l,y,z],[l+x,y,z],[h+u,y,v],[h,y,v],M.glass,
        side<0?0xc2b99a:0x93643c,shade,[(l+h)*.5,z,(x+u)*.5,v-z])
    }
    for(let k=0;k<46;k++){
      const a=r(-1.33,1.33),d=r(.092,.276)
      const x=side*d*cos(a),z=d*sin(a),s=r(.001,.008)
      cylinder(p,x,y+.0006,z,s,.0008,r()>.41?0xd1c084:0xe8d5a3,M.glass,5,s*.89,k%3===1?1:false)
    }
  }
  wireBasket(p)
  // Long picking chopsticks lean on the rim with their tips submerged.
  for(let i of [-1,1]){
    p.bar([.054+i*.009,.403,-.029],[.21+i*.011,1.173,.356],.0047,M.wood,0x5c3824,6,.0073,true)
    p.bar([.193+i*.01,1.091,.315],[.197+i*.01,1.108,.324],.0074,M.plain,0xb58244,6,.0075)
  }
}

function lid(p,y,r){
  turned(p,0,y,0,[[0,r,.68],[.006,r*1.021,1.07],[.011,r*.977,.79],[.025,r*.851,.99],[.038,.039,.81]],steel,M.glass,24)
  cylinder(p,0,y+.035,0,.045,.004,0x938e7a,M.metal,12)
  pipe(p,[[-.039,y+.038,0],[-.036,y+.064,0],[.034,y+.064,0],[.038,y+.038,0]],.007,ink,M.plain,6)
}

function toppings(f,c){
  const choose=c.index%3
  const items=[
    [-.104,-.269,.086,'soy',1.49,true],
    [.062,-.254,.071,'pepper',.48,false],
    [-.303,-.051,.101,'garlic',.72,false],
    [-.095,-.044,.097,'peanuts',1.64,true],
    [.111,-.046,.097,'paste',2.04,false],
    [.316,-.042,.096,'yaCai',2.76,true],
    [-.298,.19,.113,'scallions',3.11,false],
    [-.076,.205,.097,'peas',5.431,true],
    [.132,.208,.103,choose===2?'scallions':'garlic',4.11,true],
    [.322,.216,.08,'oil',4.732,false],
  ]
  for(const [x,z,r,k,phase,metal] of items)seasoning(f,x,.812,z,r,k,phase,metal)
}

function noodleStrands(p,y,phase){
  const random=rng(phase)
  const palette=[0xf6bc57,0xebae4f,0xf4c877,0xf7d089,0xebaf58]
  // Several tight folds of the same handful emerge together. Narrow ribbons
  // use a shadowed edge and a light ridge; their ends dip into the broth.
  for(let j=0;j<7;j++){
    const a=j*2.53
    const g=p.child(.014*cos(a),y,.013*sin(a),a+random(-.36,.36))
    const offset=random(-.93,.93)
    const width=random(.04,.064),depth=random(.019,.039)
    for(let k=0;k<3;k++){
      const dr=(k-1)*.004
      const point=(u,edge)=>{
        const t=u*TAU*.922+offset-.19*k
        const r=dr+edge*.0019
        const x=(width+r)*cos(t)+.008*sin(t*3.11+j*.79)+.004*cos(k*4.6+u*6)
        const z=(depth+r)*sin(t)+.01*sin(2*t+a)+.006*cos(7*u+k*.81)
        const h=-.004+.012*sin(PI*u)+.0035*sin(t*3.48+k*.89+a)+.0017*j-.0018*Math.abs(edge)
        return [x,h,z]
      }
      let row=[-1,0,1].map(e=>point(0,e))
      for(let i=1;i<=23;i++){
        const next=[-1,0,1].map(e=>point(i/23,e))
        const c=palette[(k+j)%5]
        g.face(row[0],next[0],next[1],row[1],M.plain,c,[.63,.69,1.19,1.13])
        g.face(row[1],next[1],next[2],row[2],M.plain,c,[1.13,1.19,.83,.781])
        row=next
      }
    }
  }
}

function vegetable(p,x,y,z){
  for(let j=0;j<4;j++){
    const g=p.child(x,y+.0021*j,z,-.63-j*.411)
    const w=.014+.004*sin(j*27),len=.054+.011*cos(j*2.11)
    const c=[0x668933,0x58792a,0x457024,0x6f943b][j]
    const at=(u,v)=>{
      const broad=sin(PI*(v*.961+.021))**.65
      const edge=.87+.129*sin(9.8*v+j*4.9)
      const height=.019*sin(PI*v)+.006*(1-v)+.006*u*u*sin(11*v+j)
      return [u*w*broad*edge+.009*sin(v*5+j),height,v*len-.024]
    }
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      for(let side of [-1,1]){
        g.face(at(0,a),at(side,a),at(side,b),at(0,b),M.plain,tint(c,side===1?.846:1),
          [.932,.682,.876,1.125])
      }
      g.bar(at(0,a),at(0,b),.0023-i*.0003,M.plain,0xabb34a,3,.002-i*.0003)
    }
  }
}

function beef(f,seed){
  const random=rng(821+seed)
  for(let i=0;i<5;i++){
    const theta=TAU*i/5
    const g=f.child(.017+.032*cos(theta),.074,.005+.021*sin(theta),random(0,TAU))
    const at=(k,h,r)=>{
      const a=k*TAU/6
      return [r*(.016+.003*cos(k))*cos(a),h+.0022*cos(k*7+i*3),r*(.012+.002*sin(k))*sin(a)]
    }
    for(let k=0;k<6;k++){
      const a=at(k,.022,.91),b=at(k+1,.022,.91)
      g.face(at(k,0,1),at(k+1,0,1),b,a,M.plain,0x683021,[.56,.62,1.09,.99])
      g.face([0,.024,0],a,b,b,M.metal,(k+i)%4===2?0x9f5830:0x873919)
    }
  }
}

function serve(f,kind,phase){
  const r=.115
  contact(f,0,.0002,0,.081,0xc9af84)
  bowl(f,0,0,0,r,phase%5?'blue':'enamel',.21,phase*.083,34)
  chiliOil(f,.071,.103)
  garnish(f,0,.071,0,.101,'oil',57+phase,112)
  noodleStrands(f,.071,phase*7+129)
  if(kind==='peas'){
    garnish(f,.012,.089,.023,.051,'peas',392,63)
    garnish(f,.032,.092,.019,.037,'paste',391,53)
  }else if(kind==='beef')beef(f,phase)
  vegetable(f,-.047,.077,-.026)
  garnish(f,.027,.092,-.022,.039,'scallions',phase+24,76)
  garnish(f,.052,.087,-.04,.022,'peanuts',phase+17,24)
  for(let side of [-1,1]){
    const dz=side*.006
    f.bar([-.135,.09,.055+dz],[.14,.09,.076+dz],.0032,M.wood,0x5b301b,6,.00435,true)
  }
}

function prepared(g,x,y,z,i){
  const r=.093
  contact(g,x,y-.0002,z,.063,0x756a5e)
  bowl(g,x,y,z,r,'enamel',.206,i*.52)
  chiliOil(g.child(x,y,z),.027,.057,0x79260e)
  garnish(g,x,y+.028,z,.054,'oil',i+120,21)
  garnish(g,x+.021,y+.029,z+.006,.021,'scallions',i+17,16)
}

const wrapper=art('fresh',106,136,'小面',0xd0ba81,
  '<rect width="106" height="136" fill="#ccb684"/><path d="M5 6h96v124H5Z" stroke="#823e28" fill="none" stroke-width="4"/>'+
  pen('小',53,35,52,0,'#953723',438,8)+pen('面',53,98,57,0,'#953723',354,8))

function noodleBundle(f,x,y,z,i,signs){
  const g=f.child(x,y,z,.16*sin(i))
  for(let j=0;j<13;j++){
    const theta=TAU*(j/13+i*.042)
    const px=.024*cos(theta),py=.019*sin(theta)
    const path=[]
    for(let k=0;k<=6;k++){
      const t=k/6
      path.push([-.131+.262*t,.018+py+.019*sin(PI*t),px+.013*sin(t*8+theta)])
    }
    pipe(g,path,.0043,j%2?0xe7ca85:0xf3dcaa,M.plain,3)
  }
  g.box(0,.037,0,.045,.048,.051,M.cloth,i%2?0xab9671:0x987551)
  const uv=cardUV(signs,wrapper.key)
  if(uv)g.panel(0,.037,-.0266,.036,.045,M.sign,0xffffff,1,uv)
}

function freshGreens(f,x,y,z,count){
  const q=f.child(x,y,z)
  for(let j=0;j<count;j++){
    const g=q.child(.02*cos(j*7),.009,.02*sin(j*9),j*2.533)
    const w=.034+.009*cos(j*7),run=.114+.016*sin(j*5),h=.091+.038*sin(j*4)
    const c=[0x396531,0x537632,0x6f8839,0x4c7927][j%4]
    const at=(i,v)=>{
      const width=w*sin(PI*(v*.98+.012))**.64
      const spread=width*i*(1+.167*cos(17*v+j))
      const elevation=h*(.96*v+.16*sin(PI*v))-.015*i*i+.011*sin(12*v+j)*i
      return [spread+.014*sin(4*v+j),elevation,.025+run*v]
    }
    g.bar([0,0,0],at(0,.4),.013,M.plain,0x98ac5b,4,.006)
    for(let k=0;k<6;k++){
      const a=k/6,b=(k+1)/6
      for(let side of [-1,1])g.face(at(0,a),at(side,a),at(side,b),at(0,b),M.plain,c,[.873,.7,.817,1])
      g.bar(at(0,a),at(0,b),.006-.0008*k,M.plain,0x8caa4e,3,.0052-.0008*k)
    }
  }
}

function prepFood(f,a,c){
  const q=f.child(-a.half+.817,.859,a.depth-.373)
  freshGreens(q,1.662,.024,-.054,c.hour<14?13:8)
  const p=q.child(1.128,.069,-.078,-.604)
  const r=rng(2763+c.index)
  for(let i=0;i<9;i++){
    const v=.0091*i-.06,h=.005+(i%3===1?.009:0),tip=r(.118,.158)
    p.bar([-.043,h,v],[.046,h+.002,v+.007],.005,M.plain,0xe0d39c,5,.0063,true)
    p.bar([.046,h+.002,v+.007],[tip,h+.002,v+r(-.024,.036)],.0063,M.plain,i%2?0x709438:0x9aad46,5,.0042,1)
  }
  garnish(p,-.086,.0002,.019,.066,'scallions',97+c.day,92)
  const dish=q.child(.588,.002,-.139)
  chiliOil(dish,.052,.076,0x80270f)
  spoon(dish,0,.05,-.003,.39,.184)
}

// Called on the same half-hour inventory changes as other street stalls.
// The kitchen remains explorable after closing, with the steam off, lids on,
// and the day's service bowls washed and stacked instead of exposed.
export function refreshNoodleShop(f,a,c,open,steam,signs){
  const {half,tableX,front,back,tableY}=a
  const pot=f.child(-half+1.311,0,.846)
  const cart=f.child(-half+.489,0,.858)
  const shelf=f.child(-half+.282,0,2.129,-PI/2)
  if(!open){
    lid(pot,.967,.311)
    bowlStack(cart,-.239,.811,.19,5,.108,'blue',.7)
    bowlStack(cart,.042,.811,.16,7,.109,'enamel',.4)
    return
  }
  prepFood(f,a,c)
  broth(pot,c)
  toppings(cart,c)
  const rush=c.period==='morning'||c.period==='lunch'
  const trays=rush?6:c.hour>18?2:4
  for(let i=0;i<trays;i++)prepared(shelf,-.566+i*.215,.86,-.067,i)
  const count=rush?4:2
  for(let i=0;i<count;i++)noodleBundle(shelf,-.401,1.24+floor(i*.5)*.047,-.029+i%2*.094,i,signs)
  const left=f.child(tableX-.078,tableY+.001,front+.027,.15)
  const right=f.child(tableX-.132,tableY+.001,back-.031,-.29)
  const seed=(c.index*19+floor(c.hour*2))%214
  const choice=c.cold?'beef':(seed+c.day)%3?'peas':'plain'
  serve(left,choice,seed)
  if(rush||seed%2)serve(right,choice==='plain'?'peas':'plain',seed+1)
  steam.push({pos:left.at(0,.114,0),radius:.07,weight:.36,heat:'bowl',offset:0})
  if(rush)steam.push({pos:right.at(0,.117,0),radius:.065,weight:.33,heat:'bowl',offset:8})
}
