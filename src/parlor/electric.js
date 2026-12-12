import { M, PI, TAU, sin, cos, rng, tint } from '../math.js'
import { anchor, pipe, ceilingFan } from '../interiorProps.js'
import { tables } from './tables.js'

const tin=0x928e7e,iron=0x5b5141,bakelite=0x3b3029
const age=.163
const axis=(x,y,z)=>[x,y*cos(age)+z*sin(age),z*cos(age)-y*sin(age)]
const radial=(a,r,z)=>axis(r*cos(a),r*sin(a),z)

// The wall fan is aimed down at the bamboo seats. The guard, hub and
// moving paddles all share this one pitched spindle, in its own frame.
export function blades(f,angle){
  for(let j=0;j<3;j++){
    const a=4*angle+TAU*j/3
    const point=(i,t)=>{
      const w=i/7
      const x=.026+.164*w
      const radius=x-.006*t+.013*sin(PI*w)
      const edge=(.21+.21*sin(PI*w))*(i===7?.54:1)
      return radial(a+.41*w+t*edge,radius,t*(.009+.012*w))
    }
    for(let i=0;i<7;i++)for(let t=-1;t<=0;t++){
      f.face(point(i,t),point(i+1,t),point(i+1,t+1),point(i,t+1),
        M.plain,0x628c7e,[.62+.05*i,.67+.05*i,.72+.05*i,.67+.05*i])
    }
  }
}

function cage(f){
  const green=0x486759,wire=0x988d76
  const axle=(a,b,r,s,m,c,n=14)=>f.bar(axis(0,0,a),axis(0,0,b),r,m,c,n,s,1)
  axle(.204,.17,.046,.083,M.plain,green)
  axle(.17,.051,.083,.087,M.plain,green)
  axle(.052,.037,.093,.086,M.metal,tin)
  axle(.037,-.036,.039,.042,M.plain,0x416754)
  axle(-.036,-.044,.042,.023,M.plain,0x698677)
  // Steel hoops with front and rear stays. Each spoke bends in towards
  // the centre, well clear of the swept volume at the tip of a blade.
  const hoop=(radius,z,width,n,col)=>{
    for(let i=0;i<n;i++){
      f.bar(radial(TAU*i/n,radius,z),radial(TAU*(i+1)/n,radius,z),width,M.metal,col,4)
    }
  }
  hoop(.227,0,.006,32,green)
  hoop(.228,-.009,.0022,32,tin)
  f.w.detail(2,()=>{
    hoop(.203,-.054,.0023,32,wire)
    hoop(.119,-.087,.002,28,wire)
    hoop(.05,-.098,.003,18,wire)
    for(let i=0;i<32;i++){
      const a=i*TAU/32
      const p=(r,d)=>radial(a,r,d)
      pipe(f,[p(.044,-.098),p(.119,-.087),p(.203,-.054),p(.229,-.015),p(.227,0)],.00176,wire,M.metal,3)
      if(i%2===0)pipe(f,[p(.227,.001),p(.201,.045),p(.08,.058)],.0023,0x786f5d,M.metal,3)
      if(i%4===0)f.bar(p(.223,-.022),p(.224,.015),.0057,M.metal,iron,5,.0052,true)
    }
    for(let i=0;i<16;i++){
      const a=i*TAU/16
      f.bar(radial(a,.083,.074),radial(a,.079,.148),.005,M.plain,0x1c3329,4)
    }
  })
  axle(-.093,-.102,.05,.049,M.metal,0xb69861)
  axle(-.102,-.109,.046,.036,M.plain,0x34574c)
  for(let j=0;j<6;j++){
    const a=j*PI/3
    f.face(radial(a,.004,-.11),radial(a-.4,.018,-.11),radial(a+.04,.032,-.11),
      radial(a+.49,.022,-.11),M.plain,0xd8bb80)
  }
  axle(-.11,-.112,.007,.007,M.metal,0xcb995e,8)
  anchor(f,'parlor','fan',0,0,0,{radius:.203,caged:true})
}

function wallFan(p){
  p.box(0,-.115,-.024,.146,.298,.05,M.wood,0x6a4e2e)
  p.box(0,-.125,-.076,.128,.219,.06,M.plain,0x476d60)
  p.bar([0,-.169,-.085],[0,.04,-.191],.028,M.metal,0x696955,9,.023,true)
  p.bar([-.043,-.042,-.153],[.043,-.042,-.153],.032,M.metal,iron,8,.033,true)
  const pulley=f=>f.bar([0,0,0],[0,-.052,0],.006,M.plain,0xd6c8a6,6,.012,true)
  for(let i of [-1,1]){
    const x=i*.037,y=i<0?-.641:-.552
    p.bar([x,-.222,-.078],[x,y,-.069],.0024,M.cloth,0xaa936d,4)
    pulley(p.child(x,y,-.069))
  }
  p.wire([0,-.192,-.05],[.441,-.443,-.038],.333,.006,0x634d31,11)
  p.box(.441,-.46,-.027,.093,.109,.055,M.plain,0xb3a77c)
  p.box(.441,-.44,-.057,.044,.037,.035,M.plain,bakelite)
  p.bar([.441,-.457,-.008],[.441,.504,-.008],.009,M.plain,0xb3a587,6)
  p.wire([.441,.504,-.011],[-1.412,.598,-.011],.074,.007,0xb7b198,10)
  cage(p.child(0,0,-.333))
}

const height=2.49,half=.603
function fixture(f){
  const r=rng(1104+Math.floor(f.z*8))
  const white=0xc1bca6
  f.box(0,.041,0,half*2,.052,.094,M.plain,white)
  f.box(0,.018,0,1.148,.012,.126,M.plain,0xaba58e)
  for(let j of [-1,1]){
    const x=j*(half-.071)
    f.bar([x,.064,0],[x,.486,0],.0046,M.metal,tin,5)
    f.bar([x,.456,0],[x,.48,0],.023,M.metal,iron,7,.019,true)
    f.box(x,.072,0,.027,.028,.031,M.metal,tin)
    const u=j*(half-.016)
    f.box(u,-.009,0,.036,.078,.072,M.plain,0xafaa92)
    f.bar([u,-.027,0],[u-j*.041,-.027,0],.025,M.metal,tin,9,.023,1)
    for(let z of [-.05,.05]){
      f.box(x,.048,z,.024,.041,.009,M.metal,iron)
      f.bar([x,.035,z],[x,.035,z*1.16],.0041,M.metal,0x8b7952,6,.0052,1)
    }
  }
  f.bar([.414,.028,-.052],[.414,.028,-.079],.0125,M.plain,0xbca66c,9,.012,1)
  f.panel(-.369,.044,-.048,.143,.022,M.plain,0x716d5e)
  f.panel(-.369,.044,-.049,.135,.015,M.plain,0xbbb59b)
  f.w.detail(3,()=>{
    for(let i=0;i<38;i++){
      const x=r(-.554,.546)
      f.panel(x,r(.02,.06),-.0485,r(.003,.017),r(.001,.004),M.metal,tint(iron,r(.76,1.51)))
    }
    for(let j=0;j<8;j++)f.panel(-.428+.008*j,.044,-.05,.004,.007,M.plain,0x534f44)
    f.bar([-.39,.0364,.013],[-.39,.048,.052],.005,M.plain,iron,5)
    f.wire([-.39,.049,.054],[-.391,.304,.118],.241,.0045,bakelite,8)
  })
  f.lamp(0,-.168,0,.275,1.84,4.26)
}

export function electric(f,a,d){
  const z=1.9
  ceilingFan(f,'parlor',.025,z,.555)
  const cut=f.child(.025,0,z)
  for(let i=0;i<15;i++){
    const px=.10*sin(i*TAU/15),pz=.10*cos(i*TAU/15)
    cut.bar([px,2.411,pz],[px*.86,2.457,pz*.86],.0045,M.plain,iron,4)
  }
  cut.bar([0,2.828,0],[0,2.798,0],.047,M.plain,iron,10,.063,1)
  cut.wire([.036,2.8,0],[.211,2.84,.051],.089,.006,bakelite,6)
  for(const t of tables(f,a,d)){
    const p=t.f.child(0,height,0)
    fixture(p)
    const sign=t.automatic?1:-1
    p.wire([sign*.521,.057,0],[sign*.521,.393,0],.276,.0055,iron,9)
    p.wire([sign*.521,.39,0],[sign*(a*.481),.345,.013],.083,.0065,0x554730,8)
  }
  wallFan(f.child(-a,2.145,1.596,-PI/2))
}

// The tube glass goes dull after closing, including the dark deposits next
// to each heater. Its lamp channel is switched separately by the district.
export function lights(f,a,d,c,open){
  for(const t of tables(f,a,d)){
    const p=t.f.child(0,height-.027,0)
    const material=open?M.light:M.plain
    const colour=open?c.hour<17&&c.rain<.29?0xd8e3cd:0xf5f0da:0x898978
    p.bar([-.517,0,0],[.517,0,0],.0187,material,colour,11)
    for(let i of [-1,1]){
      p.bar([i*.514,0,0],[i*.534,0,0],.0189,material,tint(colour,.84),10)
      p.bar([i*.534,0,0],[i*.55,0,0],.019,material,tint(colour,.45),10)
    }
  }
}
