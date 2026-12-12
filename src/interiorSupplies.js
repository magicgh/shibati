import { M, PI, sin, cos, ink, tint } from './math.js'
import { anchor, cylinder, turned, drape, fluorescent, shelves, thermos, bottle, basin, mug } from './interiorProps.js'
import { receipt } from './interiorWear.js'

const packs=[0x993127,0xccab5a,0x216355,0x883a1d,0xd49231,0x36617b,0xe0c488]
const labels=['豆干','饼','陈记','果干','茶','小面','烧饼']

function stamp(f,x,y,z,w,h,id){
  const name=labels[id%labels.length]
  f.sign(x,y,z,name.length>1?w:h,h,name,0xe8c086,0x853022,'number')
}

function carton(f,x,y,z,w,h,d,c,label){
  const t=sin(x*31+y*47+z*123)
  const q=f.child(x,y,z-.021*t,.069*t)
  h*=.973+.051*t
  q.box(0,h/2,0,w,h,d,M.cloth,tint(c,.968+.091*t),1,4)
  q.panel(0,h*.62,-d/2-.002,w*.841,h*.248,M.plain,0xe8c086)
  q.panel(0,h*.201,-d/2-.003,w*.753,h*.047,M.plain,tint(c,.58))
  f.w.detail(2,()=>{
    stamp(q,0,h*.62,-d/2-.003,w*.712,h*.223,label)
    if(t>.073)q.panel(0,h*.134,-d/2-.002,w*.859,h*.028,M.plain,0xe9bf84)
    else q.panel(0,h*.368,-d/2-.002,w*.401,h*.063,M.plain,0xe1b584)
  })
}

function tins(f,x,y,z,w,n){
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),col=packs[(j*3+2)%packs.length]
    const r=.425*w/n,h=r*(2.165+.32*sin(j*3.1))
    cylinder(f,u,y,z,r,h,col,M.plain,8)
    cylinder(f,u,y+h-.011,z,r+.003,.015,0xddc07f,M.plain,8)
    f.panel(u,y+h*.54,z-r-.002,1.22*r,h*.32,M.plain,0xe3cda1)
    stamp(f,u,y+h*.54,z-r-.003,1.144*r,h*.24,j)
  }
}

function shippingBox(f,x,y,z,w,h,d){
  const t=sin(7*x+13*y)
  const q=f.child(x,y,z,.047*t)
  const u=.151*w*t
  q.box(0,h/2,0,w,h,d,M.cloth,tint(0xac8559,.92+.114*t),1,4)
  q.panel(u/2,h/2,-d/2-.003,.054,h,M.plain,0xb99969)
  q.floor(u/2,h+.002,0,.054,d,M.plain,0xb99969)
  const v=t<0?w*.241:-w*.241
  q.panel(v,h*.647,-d/2-.003,w*.263,h*.235,M.plain,0xd5c3a3)
  q.panel(v,h*.687,-d/2-.005,w*.156,h*.036,M.plain,0x76533e)
  q.panel(v,h*.628,-d/2-.005,w*.219,h*.023,M.plain,0x7e684f)
  for(let j=0;j<3;j++)q.panel(-v+(j-1)*.031,h*.216,-d/2-.003,.023,.021,M.plain,0x645442)
}

function bolt(f,x,y,z,w,d,c){
  f.box(x,y+.044,z,w,.085,d-.054,M.cloth,c,1,5)
  f.bar([x-w/2,y+.044,z-d/2+.027],[x+w/2,y+.044,z-d/2+.027],.044,M.cloth,c,7,.044,true)
  for(let t of [-1,1])f.panel(x+t*w*.391,y+.044,z-d/2-.018,.023,.063,M.cloth,0xd3b894)
}

function hangingGoods(f,x,z){
  const q=f.child(x,2.237,z)
  q.bar([-.553,0,0],[.55,0,0],.011,M.metal,ink,5)
  for(let t of [-1,1])q.bar([t*.461,.004,0],[t*.461,.681,.012],.004,M.plain,ink,4)
  for(let i=0;i<5;i++){
    const u=-.42+.212*i
    const c=packs[(i+3)%7]
    const n=2+i%3
    q.bar([u,.054,.014],[u,-n*.15,0],.005,M.plain,0xd5c8ab,4)
    for(let j=0;j<n;j++){
      const p=q.child(u+.006*sin(j),-j*.163,-.009*sin(i),.18*sin(i+j))
      const edge=(h,w,z)=>[[-w,h,z],[w,h,z]]
      const top=edge(.001,.078,.002),waist=edge(-.069,.071,-.03),end=edge(-.157,.079,.001)
      p.face(...waist,top[1],top[0],M.cloth,tint(c,1.14))
      p.face(...end,waist[1],waist[0],M.cloth,c)
      p.face(...end,top[1],top[0],M.cloth,tint(c,.81))
      p.panel(0,-.013,-.008,.152,.009,M.plain,tint(c,.715))
      stamp(p,0,-.064,-.033,.108,.049,i)
      p.panel(0,-.114,-.017,.059,.007,M.plain,0xe7b770)
    }
  }
}

function telephone(f,x,y,z){
  const p=f.child(x,y,z,-.238),c=0xab271b,dark=0x6e1b14
  p.box(0,.041,0,.252,.082,.224,M.plain,c)
  p.box(0,.085,.023,.238,.029,.152,M.plain,0x922117)
  p.bar([-.106,.136,.069],[.106,.136,.069],.027,M.plain,c,8)
  for(let t of [-1,1]){
    cylinder(p,t*.109,.085,.069,.044,.054,c,M.plain,9,.034)
    cylinder(p,t*.109,.138,.069,.034,.022,c,M.plain,9,.022)
  }
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
    p.box(.029*j,.102,.016-.023*i,.024,.013,.017,M.plain,0xe3ccb0)
  }
  p.wire([-.135,.107,.069],[-.14,.044,-.064],.053,.009,dark,6)
  p.wire([-.121,.047,.061],[-.351,.006,.223],.021,.004,ink,5)
}

function register(f,x,z){
  const q=f.child(x,0,z)
  q.barrier(0,0,1.527,.727)
  q.box(0,.116,0,1.481,.208,.666,M.plank,0x624231)
  q.box(0,.583,.305,1.452,.684,.051,M.wood,0x674933)
  q.box(0,.939,0,1.558,.057,.739,M.plain,0x959c82)
  for(let t of [-1,1]){
    q.box(t*.737,.568,0,.049,.696,.706,M.wood,0x836041)
    q.box(t*.395,.561,-.344,.021,.707,.022,M.plain,0xb3a988)
  }
  for(let y of [.237,.453,.674]){
    q.box(0,y-.016,-.009,1.481,.034,.689,M.wood,0x896944)
  }
  f.w.detail(2,()=>{
    for(let j=0;j<2;j++)for(let i=0;i<10;i++){
      if(j===1&&i===7)continue
      carton(q,(i-4.5)*.132,.242+.215*j,-.19,.119,.154,.156,packs[(j+i)%7],j+i)
    }
    tins(q,0,.675,-.166,1.372,10)
  })
  telephone(q,-.406,.971,-.067)
  const pad=q.child(-.511,.974,-.266,.092)
  pad.box(0,.009,0,.194,.017,.093,M.cloth,0xd6bd91)
  for(let j=0;j<4;j++)pad.floor(-.012,.018,-.027+.016*j,.108+.023*cos(j),.004,M.plain,0x756649)
  pad.bar([.073,.026,-.054],[.101,.026,.057],.006,M.plain,0x2c4355,5,.005,1)
  anchor(q,'supplies','goods',.238,.971,0,{width:.812,depth:.576})
}

function beverageCrate(f,x,z,c){
  const q=f.child(x,0,z)
  q.barrier(0,0,.563,.411)
  q.box(0,.124,0,.551,.232,.408,M.plain,c)
  for(let h of [.042,.208,.237])q.box(0,h,0,.562,.018,.416,M.plain,tint(c,1.18))
  q.panel(0,.165,-.208,.148,.044,M.plain,0x322e22)
  for(let i=-2;i<=2;i++)q.box(i*.105,.131,-.205,.011,.159,.011,M.plain,tint(c,.81))
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const u=(i-1.5)*.119,v=(j-1)*.116
    cylinder(q,u,.237,v,.049,.064,0x365334,M.glass,7,.021,false)
    cylinder(q,u,.301,v,.021,.064,0x385d3e,M.glass,7,.019)
    cylinder(q,u,.363,v,.021,.012,0xcba955,M.plain,7)
  }
}

function crock(f,x,y,z,c){
  const q=f.child(x,y,z)
  turned(q,0,0,0,[[0,.084,.63],[.052,.114],[.174,.139],[.237,.107],[.251,.076]],c,M.glass,12)
  cylinder(q,0,.248,0,.089,.027,0xb04b2a,M.plain,12,.107)
  cylinder(q,0,.274,0,.107,.009,0xb43518,M.cloth,12,.082)
  q.panel(0,.153,-.139,.097,.108,M.cloth,0xdfbf8f)
  stamp(q,0,.154,-.141,.088,.047,2)
}

function stock(f,d){
  const p=f.child(0,0,d-.289)
  const w=3.322
  shelves(p,0,0,w,.515,[.101,.578,.995,1.406,1.813,2.188],0x846041)
  for(let j=-1;j<=1;j++)p.box(j*.807,1.113,-.076,.028,2.183,.363,M.wood,0x5b432e)
  for(let i=0;i<4;i++){
    const x=.808*(i-1.5)
    shippingBox(p,x,.102,0,.686,.358,.414)
    if(i===2){
      for(let j of [-1,1])crock(p,x+j*.157,2.189,.018,0x553729)
    }else shippingBox(p,x,2.189,.033,.588,.28+.092*sin(i),.367)
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*.173
      if(i!==2)carton(p,u,.579,-.036,.154,.263+.039*cos(i),.245,packs[i+1],i)
      if(i!==1||j!==2)carton(p,u,1.814,-.076,.151,.21+.022*cos(2*i),.194,packs[(i+j)%7],i+j)
    }
    if(i===2)for(let j of [-1,1])crock(p,x+j*.157,.58,-.013,0x6b3922)
    f.w.detail(2,()=>{
      for(let j=0;j<6;j++){
        if((i===1&&j===0)||(i===3&&j===4))continue
        const u=x+(j-2.5)*.117
        const z=-.097+.026*sin(j*1.74)
        bottle(p,u,.996,z,.047,i%2?.229:.284,i%2?0x744626:0x416944,i%2?0xd35133:0xdbc783)
        p.sign(u,i%2?1.076:1.093,z-.053,.058,.032,i%2?'果':'山城',0xe8c086,0x853022,'number')
      }
      if(i===1||i===3)tins(p,x,1.408,-.088,.716,4)
      else for(let j of [-1,1])carton(p,x+j*.18,1.409,-.031,.296,.292,.289,packs[i+3],i+3)
    })
    p.sign(x,1.375,-.264,.079,.048,['2','3','2','4'][i],0xe0c993,0x7f2315,'number')
  }
}

function supplies(f,a,d){
  const x=-a+.846
  register(f,x,.79)
  hangingGoods(f,x,.564)
  f.barrier(-a+.241,-.101,.251,.233)
  f.sign(-a+.241,1.501,-.191,.216,.824,'公用电话',0x34675a,0xffdfaa,'vertical')
  stock(f,d)
  const left=f.child(-a+.255,0,2.463,-PI/2)
  shelves(left,0,0,2.187,.446,[.147,.687,1.127,1.59,2.09])
  for(let i=0;i<3;i++){
    const u=(i-1)*.66
    shippingBox(left,u,.148,0,.563,.416,.389)
    for(let j=0;j<3;j++){
      if(i!==1||j!==2)bolt(left,u+.013*sin(j),.693+j*.091,0,.536,.375,packs[(i+j+3)%7])
      bolt(left,u+.016*cos(i+j),1.133+j*.091,0,.537,.369,packs[(i+j+1)%7])
    }
    basin(left,u,1.591,-.021,.186,i%2?0x9b4529:0x3d7473)
    basin(left,u,1.659,-.021,.189,i%2?0x468087:0xa54128)
  }
  receipt(left,-.764,1.373,-.238,.145,.194)
  const right=f.child(a-.249,0,2.149,PI/2)
  shelves(right,0,0,2.742,.433,[.132,.639,1.081,1.612,2.037],0x7a5b37)
  const colors=[0x864c34,0x326563,0xad3a27]
  for(let i=0;i<5;i++){
    const u=(i-2)*.499
    shippingBox(right,u,.134,0,.453,.34,.351)
    for(let j=0;j<3+i%4;j++){
      const book=right.child(u,.642+j*.047,-.028,.083*sin(i+j))
      book.box(0,.023,0,.305,.045,.245,M.plain,0xd3c6a8)
      book.box(0,.044,0,.313,.007,.253,M.plain,packs[i])
    }
    if(i!==2)thermos(right,u,1.082,.047,colors[i%3])
    else for(let j=0;j<3;j++)mug(right,u-.075,1.082+.082*j,.013)
    mug(right,u+.168,1.082,.029)
    for(let j=0;j<3;j++){
      carton(right,u+(j-1)*.149,1.615,-.028,.139,.24+.035*sin(i),.152,packs[i+1],i+1)
    }
  }
  beverageCrate(f,a-.852,.596,0x2b6157)
  beverageCrate(f,a-.856,1.041,0x963624)
  const rail=f.child(a-.502,0,.796)
  rail.bar([-.736,2.117,0],[.326,2.117,0],.014,M.metal,0x897853,5)
  for(let t of [-.684,.267])rail.bar([t,2.117,0],[t,2.928,0],.006,M.metal,ink,4)
  for(let j=0;j<3;j++)drape(rail,-.51+j*.301,2.125,-.016,.266,.634+.077*cos(j),[0x398589,0xe0b798,0xc1b99a][j])
  fluorescent(f,0,2.58,2.662,1.464,.235,3.572)
  fluorescent(f,-.521,2.574,1.076,1.335,.503,2.161)
}

export { supplies }
