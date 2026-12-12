import { M, tint, steel, abs, PI, cos, sin } from "./math.js"
import { pot, creeper } from "./plants.js"
import { railing } from "./props.js"

const walls=[
  [M.peel,0xb0a78e],[M.brick,0x9a6951],[M.render,0xaaa389],[M.plank,0x6b503c],
  [M.tile,0xa3a798],[M.peel,0xa19679],[M.concrete,0x999388],[M.brick,0x837c6c],
  [M.render,0x8f9e91],[M.peel,0xc4bba5],[M.brick,0x995c43],[M.plank,0x89684c]
]
const trades=[
  ['重庆小面',0xa5301c,0xffddb0],['五金日杂',0x255974,0xdcd5a8],['国营理发',0xe6dcc0,0x8e2316],
  ['梯坎茶馆',0x4f291b,0xe9c287],['公用电话',0x236454,0xe5d793],['老张裁缝',0x4f747e,0xefddb2],
  ['山城啤酒',0x126040,0xece5c6],['副食店',0x982e20,0xf3daa5],['修理电器',0x25344d,0xefdfbc],
  ['豆花饭',0x912616,0xf8e4a9],['百货',0x39535a,0xe4d4b3],['陈记烧饼',0xb53e28,0xffce64],
  ['开锁配匙',0xc9b951,0x8e211b],['中草药',0x323222,0xce9b56],['照相馆',0x692424,0xe3ceaa],
  ['钟表修理',0xb5aa91,0x3f2519],['面庄',0x8b2c20,0xffffcf],['干洗店',0x286277,0xe9d9b6]
]
function windowBay(f,x,y,z,width,h,type='wood',guard=false){
  const w=f.w,r=w.random
  const old=type==='wood'
  const c=old?w.pick([0x443830,0x35291e,0x6b4732,0x394c44]):w.pick([0xb4b1a6,0x676d64,0x686f70,0x786f5f])
  const trim=old?M.wood:M.metal,n=old?4:3,s=width/n
  const lit=r()<.085,glass=lit?M.night:M.glass
  f.box(x,y,z-.035,width+.158,h+.15,.109,trim,tint(c,.71),.86,1)
  const tone=lit?w.pick([0xf2c58a,0xd39d61,0xb69e6f]):w.pick([0x425055,0x454c48,0x4b5151,0x3e4e56,0x283737,0x3f3b31])
  f.panel(x,y,z-.096,width,h,glass,tone,[.73,.8,.96,1])
  for(let i=0;i<n;i++){
    const k=x-width/2+s*(i+.5)
    if(r()<.3){
      let t=lit?0xd6bc8a:w.pick([0x596668,0x272a26,0x635a49,0x2c3436,0x2e3433])
      f.panel(k,y,z-.102,s-.024,h-.025,i===0?M.cloth:glass,t)
    }
  }
  for(let i=0;i<=n;i++)
    f.box(x-width/2+s*i,y,z-.119,old?.052:.035,h+.08,.055,trim,c,.87,7)
  for(let k of [-.5,old?.036:.23,.5])f.box(x,y+k*h,z-.126,width+.092,.048,.062,trim,c,.95,1)
  if(old)f.panel(x,y+h*.273,z-.141,width,.026,trim,c)
  const sill=y-h*.5-.092
  if(sill<1.8&&!guard)f.barrier(x,z-.084,width+.33,.32)
  f.box(x,sill,z-.084,width+.33,.094,.32,M.concrete,0x827e6d)
  if(guard){
    const h1=h*1.13,d=.24
    if(y-h1/2<1.8)f.barrier(x,z-d,width+.23,d*2+.03)
    for(let v of [-1,1])f.box(x,y+v*h1/2,z-d,width+.22,.03,d*2,M.metal,0x51483c)
    f.box(x,y-.02,z-d*2,width+.23,.029,.029,M.metal,steel)
    w.detail(1,()=>{
      const count=Math.ceil((width+.18)/.12)
      for(let i=0;i<=count;i++){
        let a=x-(width+.2)/2+i*(width+.2)/count
        f.box(a,y,z-.47,.014,h1,.014,M.metal,steel,.91,7)
        if(i===0||i===count)f.box(a,y,z-.245,.018,h1,.018,M.metal,steel,.91,7)
      }
    })
  }
}
function gate(f,x,y,width,h,roller=false){
  const w=f.w,r=w.random
  const c=w.pick(roller?[0x587774,0x667673,0x786d5e,0x557485,0x898576,0x75443c,0x34585e]:[0x624632,0x66432e,0x30594f,0x532d24,0x735241])
  f.box(x,y+h/2,-.072,width+.18,h+.19,.16,M.wood,0x413327,.9,1)
  if(roller){
    f.panel(x,y+h/2,-.166,width,h,M.shutter,c,[.57,.61,.9,.94])
    f.box(x,y+h,-.21,width+.21,.17,.265,M.metal,tint(c,.88))
    f.box(x,y+.075,-.18,width,.09,.052,M.metal,0x524839)
    f.box(x,y+.124,-.22,.134,.085,.075,M.metal,0x43392b)
    for(let side of [-1,1])f.box(x+side*(width*.5+.026),y+h/2,-.18,.072,h,.09,M.metal,0x6f695d,1,1)
  }else{
    f.panel(x,y+h/2,-.164,width,h,M.plank,c,[.7,.66,.91,.87])
    for(let side of [-1,1]){
      for(let o of [-.45,-.09,.39])
        f.box(x+side*width*.25,y+h*(.5+o),-.18,width*.47,.075,.067,M.wood,tint(c,.81),1,1)
      f.box(x+side*.027,y+h/2,-.181,.051,h,.079,M.wood,tint(c,.74))
      f.box(x+side*.11,y+.97,-.204,.064,.151,.046,M.metal,0x886a4c)
      f.bar([x+side*.107,y+.98,-.245],[x+side*.107,y+.89,-.252],.017,M.metal,0x655740,5)
      if(width>1.05&&r()<.67)f.sign(x+side*width*.25,y+1.48,-.226,.29,.32,'福',0xa01e11,0xe5b45b,'seal')
    }
    f.box(x,y+.844,-.225,.225,.036,.049,M.metal,0x433934)
    f.box(x+.032,y+.802,-.267,.063,.083,.034,M.metal,0xb29467)
  }
  // A closed gate's stone sill can be at head height alongside a flight.
  f.barrier(x,-.146,width+.34,.48)
  f.box(x,y,-.146,width+.34,.13,.48,M.stone,0x7b7970)
}
function roof(f,width,depth,y,flat=false){
  const w=f.w,r=w.random,wd=width+.27
  if(flat){
    f.box(0,y,depth/2-.12,wd,.225,depth+.55,M.concrete,0x918876)
    f.box(0,y+.26,-.28,wd,.36,.12,M.peel,0x948573)
    for(let t of [-1,1])f.box(t*width/2,y+.3,depth/2,.109,.4,depth,M.render,0x9f9681)
    return
  }
  const peak=y+depth*r(.215,.342),mid=depth*.5
  const edge=-r(.53,.91),c=w.pick([0x63625b,0x514f48,0x4a4c46,0x525555,0x5d594b])
  for(let z of [edge,depth+.32]){
    const a=[-wd*.5,y,z],b=[wd*.5,y,z],p=[wd*.5,peak,mid],q=[-wd*.5,peak,mid]
    f.face(a,b,p,q,M.roof,c,1,[0,0,wd/1.36,abs(mid-z)/1.45])
    f.box(0,y-.107,z,wd,.185,.117,M.wood,0x45372b)
    for(let t of [-1,1]){
      let k=t*(width/2-.025)
      f.face([k,y-.03,z],[k,y-.03,mid],[k,peak,mid],[k,peak,mid],M.plank,0x45382b)
      f.bar([k,y,z],[k,peak,mid],.06,M.roof,c,5)
    }
    if(z>0)continue
    w.detail(1,()=>{
      let n=Math.ceil(wd/.155)
      for(let j=0;j<n;j++){
        let x=(j+.5)*wd/n-wd/2
        f.bar([x,y-.01,z-r(.028,.105)],[x,peak+.003,mid],.043,M.roof,c,4,.041)
        if(j%3===0)f.box(x,y-.202,z+.33,.065,.087,.77,M.wood,0x514233,1,3)
      }
    })
  }
  f.bar([-wd/2-.09,peak+.04,mid],[wd/2+.09,peak+.04,mid],.116,M.roof,0x555048,7)
}
function balcony(f,x,y,width){
  const w=f.w,r=w.random
  f.box(x,y,-.447,width,.151,.985,M.concrete,0x8a8174)
  let col=w.pick([0x49504e,0x695240,0x52635f,0x3c4741])
  railing(f,x,y+.09,-.893,width,.91,col)
  for(let t of [-1,1])railing(f.child(x+t*width/2,y+.09,-.45,PI/2),0,0,0,.86,.91,col)
  w.detail(1,()=>{
    if(r()<.56)pot(f,x-width*.5+.27,y+.086,-.61,.161)
    if(r()<.45)creeper(f,x+.16,y+.74,-.985,1.18)
  })
  if(r()<.63){
    let cx=x+r(-.25,.22),b=width*.42
    f.bar([cx-b,y+1.83,-.95],[cx+b,y+1.83,-.95],.015,M.metal,col,4)
    f.wire([cx-b,y+1.83,-.95],[cx-b,y+2.3,-.03],.08,.01)
    f.wire([cx+b,y+1.83,-.95],[cx+b,y+2.3,-.03],.08,.01)
    for(let j=0;j<3;j++){
      let c=w.pick([0xc9c2a1,0xcdbaac,0x7a7976,0x466980,0x7a3432]),len=r(.54,1.14)
      let left=cx-b+j*b*.645,wd=b*r(.43,.59)
      for(let k=0;k<7;k++){
        let q=t=>[left+t*wd,y+1.82-len+.036*cos(27*t),-.968+.034*sin(25*t)]
        f.face(q(k/7),q((k+1)/7),[left+(k+1)*wd/7,y+1.85,-.972],[left+k*wd/7,y+1.85,-.972],M.cloth,c)
      }
    }
  }
}

export { walls, trades, windowBay, gate, roof, balcony }
