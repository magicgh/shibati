import { M, rust, ink, sin, cos, steel, PI, plus, tint } from "./math.js"

function railing(f,x,y,z,width,h=.93,c=0x555c50){
  const n=Math.ceil(width/1.23)
  for(let i=0;i<=n;i++)f.box(x+width*i/n-width/2,y+h*.5,z,.048,h,.053,M.metal,c)
  for(let ty of [.13,h])f.box(x,y+ty,z,width+.05,.045,.05,M.metal,c)
  f.w.detail(1,()=>{
    let m=Math.ceil(width/.153)
    for(let i=1;i<m;i++)f.box(x+width*i/m-width/2,y+h*.57,z,.013,h-.12,.019,M.metal,c,1,6)
  })
}
function air(f,x,y,z=0){
  const w=f.w,r=w.random,c=w.pick([0xc2bda3,0xa5997f,0xd0c9ad,0xaca388])
  f.box(x,y,z-.21,.85,.56,.38,M.metal,c)
  w.detail(1,()=>{
    for(const t of [-.31,.31]){
      f.box(x+t,y-.305,z-.27,.042,.052,.59,M.metal,rust)
      f.bar([x+t,y-.74,z-.02],[x+t,y-.32,z-.43],.026,M.metal,rust,4)
    }
    f.bar([x-.109,y,z-.402],[x-.109,y,z-.424],.233,M.plain,0x322f2e,16,.233,1)
    f.panel(x-.11,y,z-.429,.49,.48,M.grate,0xb4b3a2,.9,[0,0,1,2])
    f.panel(x+.277,y+.15,z-.414,.154,.07,M.metal,0x345675)
    f.panel(x+.24,y,z-.412,.009,.53,M.plain,0x695646)
    f.wire([x+.4,y-.05,z-.22],[x+.69,y-.04,z],r(.18,.47),.029,0xb6ad8f,7)
    f.wire([x+.39,y-.12,z-.05],[x+.71,y-.78,z],.28,.009,ink,5)
    f.bar([x+.64,y-.68,z-.047],[x+.6,y-r(1.42,3.1),z-.095],.014,M.metal,0xafa483,4)
  })
}
function stool(f,x,y,z,s=.3,plastic=false){
  const c=plastic?0xb52f1c:0x825636,h=s*1.21,a=s*.36
  f.box(x,y+h,z,s,.042,s*.96,plastic?M.metal:M.wood,c)
  for(let i of [-1,1])for(let j of [-1,1])
    f.bar([x+i*a*1.18,y,z+j*a*1.18],[x+i*a,y+h,z+j*a],s*.088,M.wood,c,4,s*.106)
  for(let j of [-1,1]){
    f.box(x,y+h*.33,z+j*a,s*.81,.035,.029,M.wood,c,1,6)
    f.box(x+j*a,y+h*.46,z,.038,.032,s*.8,M.wood,c,1,6)
  }
}
function table(f,x,y,z,width=.92,depth=.72){
  const c=0x69442e
  f.box(x,y+.731,z,width,.055,depth,M.wood,0x986c48)
  for(let i of [-1,1]){
    for(let j of [-1,1])f.box(x+i*(width*.5-.064),y+.346,z+j*(depth*.5-.053),.063,.704,.065,M.wood,c,1,6)
    f.box(x,y+.678,z+i*(depth*.5-.053),width-.068,.097,.052,M.wood,c)
  }
  for(let i of [-1,1]){
    let z1=z+depth*i*.234
    f.bar([x+.16,y+.76,z1],[x+.16,y+.832,z1],.039,M.tile,0xd8d5bc,8,.096)
    f.bar([x+.16,y+.808,z1],[x+.16,y+.825,z1],.082,M.concrete,0x908d79,8,.09,1)
    f.bar([x+.16,y+.814,z1],[x+.16,y+.821,z1],.092,M.plain,0x305686,8)
  }
  f.bar([x-.265,y+.76,z],[x-.265,y+.95,z],.056,M.metal,0x963d21,8,.067)
  for(let k=0;k<8;k++){
    let q=.048*sin(k*2.4)
    f.bar([x-.265+q*.5,y+.84,z+.04*cos(k*2.4)],[x-.265+q*1.26,y+1.054+.02*sin(k),z+.059*cos(k*2.4)],.005,M.wood,0xc4935e,3)
  }
}
function tub(f,x,y,z,radius=.174){
  f.barrier(x,z,2*radius,2*radius)
  const c=f.w.pick([0xa0291f,0xb33d27,0x407b7c,0x8e4433,0xbd4935])
  let h=radius*1.58
  f.bar([x,y,z],[x,y+h,z],radius*.79,M.metal,c,11,radius)
  f.bar([x,y+h-.019,z],[x,y+h,z],radius*1.034,M.metal,c,11)
  f.bar([x,y+h-.035,z],[x,y+h-.034,z],radius*.976,M.glass,0x211913,11,radius*.98,1)
  f.wire([x-radius,y+h*.9,z],[x+radius,y+h*.9,z],-h*.76,.006,steel,8)
}
function utility(f,x,y,z,width=.36){
  const h=width*1.32
  f.barrier(x,z-.11,width,.22)
  f.box(x,y,z-.095,width,h,.17,M.metal,0xcba248)
  f.panel(x,y,z-.184,width*.87,h*.84,M.metal,0xc78b33)
  f.panel(x,y+.083,z-.188,width*.62,.075,M.mesh,0x372e29)
  for(let t of [-1,1])f.bar([x+t*.11,y-h*.5,z-.084],[x+t*.11,0,z-.084],.024,M.metal,0x9d7f43,5)
  f.box(x-.11,y-.082,z-.201,.026,.069,.032,M.metal,steel)
}
function awning(f,width,drop=1.14,choice=0,h=2.94){
  const w=f.w,r=w.random,cols=[[0x9c3725,0x932615],[0x6d9297,0xb0ada2],[0x315b56,0x345c57],[0x77716a,0x7b736a],[0x4f7585,0x3f768b],[0xb17140,0x98572d]][choice]
  // Save the footprint and actual lip of the canopy for shelter and runoff.
  const lip=h-drop*.31
  const a=f.at(-width*.5,0,-drop),b=f.at(width*.5,0,0)
  const roofs=w.shelters??=[]
  roofs.push({x1:Math.min(a[0],b[0]),x2:Math.max(a[0],b[0]),
    z1:Math.min(a[2],b[2]),z2:Math.max(a[2],b[2]),y:f.y+h,
    edge:[f.at(-width*.49,lip-.17,-drop-.023),f.at(width*.49,lip-.17,-drop-.023)]})
  const n=Math.ceil(width/.19)
  const p=(i,t)=>[width*(i/n-.5),h-t*drop*.31-.066*sin(PI*t)-t*.03*sin(i/n*PI)-.014*sin(i*2.42),-drop*t-.015*cos(i)]
  for(let i=0;i<n;i++){
    let c=cols[i%2]
    f.face(p(i,1),p(i+1,1),p(i+1,.48),p(i,.48),M.cloth,c)
    f.face(p(i,.48),p(i+1,.48),p(i+1,0),p(i,0),M.cloth,c)
    let a=p(i,1),b=p(i+1,1),v=[0,r(-.196,-.124),-.012]
    f.face(plus(a,v),plus(b,v),b,a,M.cloth,tint(c,.87))
  }
  f.bar(p(0,1),p(n,1),.024,M.metal,rust,5)
  for(let t of [-1,1]){
    let x=t*(width/2-.082)
    f.bar([x,h-.8,-.018],[x,h-.32*drop,-drop],.019,M.metal,steel,5)
    f.bar([x,h,-.037],[x,h-.34*drop,-drop],.017,M.metal,rust,5)
  }
}
function pole(f,height=7.1){
  const w=f.w
  f.bar([0,-.28,0],[0,height,0],.123,M.concrete,0x918d77,10,.075,1)
  f.bar([0,-.14,0],[0,.53,0],.151,M.block,0x585750,8,.125)
  f.barrier(0,0,.28,.28)
  for(let h of [height-.34,height-1.16]){
    f.box(0,h,0,1.22,.078,.081,M.metal,0x4a4238)
    for(let i of [-.52,-.24,.22,.5]){
      f.bar([i,h,0],[i,h+.21,0],.032,M.metal,ink,5)
      f.bar([i,h+.08,0],[i,h+.155,0],.062,M.tile,0x867858,6,.044,1)
    }
  }
  f.box(.11,3.25,0,.34,.51,.22,M.metal,0x524b3f)
  f.wire([.22,3.27,.06],[.41,height-.31,0],.61,.014,ink,7)
  for(let y of [1.07,1.68,2.8,4.08,height-1.16])f.bar([0,y,0],[0,y+.058,0],.126,M.metal,ink,8)
  w.detail(2,()=>{
    for(let i=0;i<3;i++){
      let a=f.child(0,.82+i*.36,0,.06+i*1.78)
      a.sign(0,0,-.123,.146,.25,w.pick(['疏通','搬家','开锁']),0xc7bea2,0x433d35,'paper')
    }
  })
}
function lamp(f,x,y,z,drop=.32,warm=1){
  const c=warm?0xffbf71:0xcff4e4
  f.bar([x,y,z],[x,y-drop,z],.012,M.metal,ink,4)
  f.bar([x,y-drop,z],[x,y-drop-.076,z],.046,M.metal,0x473e2e,7)
  f.bar([x,y-drop-.06,z],[x,y-drop-.116,z],.05,M.metal,0x626451,9,.133)
  f.bar([x,y-drop-.12,z],[x,y-drop-.194,z],.043,M.light,c,8,.035,1,1.84)
  f.lamp(x,y-drop-.23,z,warm,1.6)
}

export { railing, air, stool, table, tub, utility, awning, pole, lamp }
