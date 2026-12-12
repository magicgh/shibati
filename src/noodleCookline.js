import { M, TAU, PI, sin, cos, min, max, tint, rng, ink, mix, unit } from './math.js'
import { cylinder, pipe, drape, anchor, trim } from './interiorProps.js'
import { bowlStack, chopsticks, oilDrops, steelCan } from './noodlePottery.js'

const pewter=0xa6a5a0, brass=0x947144

// The cauldron's drawn steel has long, low-contrast vertical reflections and
// narrow specular bands on the two rolled edges. Keep the old oxide at its foot.
function spunSteel(f,profile,n=56,base=0x949688){
  const rand=rng(27352)
  const shine=[]
  for(let j=0;j<n;j++){
    const a=j*TAU/n
    const pulse=.697+.139*sin(6*a+.45)+.157*cos(3*a+.1)+.137*sin(10*a+1.2)
    const key=.514*max(0,cos(7*a+1.07))**6+.24*max(0,cos(4*a+2.3))**7
    shine.push(max(.314,pulse+key+rand(-.036,.061)))
  }
  for(let i=1;i<profile.length;i++){
    const [lo,r0,l0=1]=profile[i-1],[hi,r1,l1=1]=profile[i]
    const normals=[]
    for(let j=0;j<n;j++){
      const a=j*TAU/n
      normals.push(f.dir(unit([cos(a)*(hi-lo),r0-r1,sin(a)*(hi-lo)])))
    }
    for(let j=0;j<n;j++){
      const a=j*TAU/n,b=(j+1)*TAU/n
      const pt=(t,h,r)=>f.at(cos(t)*r,h,sin(t)*r)
      const l=shine[j],r=shine[(j+1)%n],N=normals[j],Q=normals[(j+1)%n]
      const c=lo<.18?0x6a6459:base
      f.w.emit(pt(a,lo,r0),pt(b,lo,r0),pt(b,hi,r1),pt(a,hi,r1),
        M.glass,c,[l0*l,l0*r,l1*r,l1*l],[j/n,lo,1/n,hi-lo],[N,Q,Q,N])
    }
  }
}

function faucet(f){
  const p=f.child(0,.243,-.259)
  p.bar([0,0,0],[0,0,-.073],.029,M.metal,brass,10,.029,true)
  p.bar([0,0,-.07],[0,0,-.105],.021,M.glass,0xab9652,8,.022)
  p.bar([0,.011,-.107],[0,-.052,-.106],.019,M.metal,brass,9,.017,1)
  p.bar([0,-.052,-.107],[0,-.053,-.106],.012,M.plain,ink,9,.012,1)
  cylinder(p,0,0,-.071,.013,.049,brass,M.glass,6)
  p.bar([-.019,.049,-.071],[.061,.053,-.071],.009,M.plain,0x942318,6,.012,true)
}

function boiler(f){
  // Four chords closely follow the cylindrical footprint at knee height.
  for(const [z,w] of [[.036,.616],[.103,.605],[.184,.557],[.259,.385]])for(const side of [-1,1])
    f.barrier(0,z*side,w,.101)
  f.barrier(.015,-.319,.14,.115)
  cylinder(f,0,.012,0,.315,.076,0x302e2b,M.metal,36,.315)
  cylinder(f,0,.087,0,.314,.088,0x52463a,M.metal,36,.309)
  spunSteel(f,[
    [.149,.284,.48],[.164,.302,.56],[.172,.302,.88],[.178,.292,.72],
    [.331,.291,.872],[.337,.291,1.19],[.343,.297,.89],[.354,.291,.781],
    [.748,.294,.99],[.755,.298,1.162],[.763,.298,.674],[.771,.295,.846],
    [.879,.296,.931],[.89,.304,.716],[.904,.309,1.143],[.94,.306,.751],
    [.951,.311,1.27],[.959,.311,1.37],[.964,.298,1.22],[.962,.292,.731],[.941,.29,.865]
  ])
  cylinder(f,0,.817,0,.286,.132,0x676761,M.glass,42,.292,false)
  cylinder(f,0,.812,0,.283,.009,0x4e4740,M.plain,42,.286)
  f.box(0,.889,0,.012,.137,.583,M.glass,0x94958c)
  f.box(0,.959,0,.016,.009,.588,M.glass,0xd3d1bf)
  // Front and back folding side handles, bolted through a second steel backing.
  for(let angle of [.168,PI-.168]){
    const p=f.child(0,.747,0,angle)
    p.box(0,0,-.295,.112,.061,.008,M.metal,0x706f64)
    for(const t of [-1,1]){
      p.bar([t*.046,.005,-.293],[t*.046,.005,-.305],.007,M.glass,pewter,6,.007,1)
      p.bar([t*.031,.016,-.313],[t*.031,-.012,-.313],.012,M.glass,pewter,7,.012,1)
    }
    pipe(p,[[-.034,.006,-.315],[-.059,-.009,-.33],[-.064,-.058,-.335],
      [-.054,-.069,-.333],[.054,-.069,-.333],[.064,-.058,-.335],[.059,-.009,-.33],[.034,.006,-.315]],
      .0053,pewter,M.glass,6)
  }
  faucet(f.child(0,0,0,-.073))
  for(let i=0;i<12;i++){
    const p=f.child(0,.128,0,(i-5.5)*.124)
    p.panel(0,0,-.315,.014,.042,M.plain,0x272323)
  }
  f.w.detail(3,()=>{
    const r=rng(352058)
    for(let i=0;i<36;i++){
      const a=r(0,TAU),h=r(.422,.739),fall=r(.012,.206),w=r(.0009,.006)
      const p=f.child(0,h,0,a)
      p.face([-w,0,-.294],[w,.006,-.294],[w*.6,-fall*.81,-.294],[-w*.25,-fall,-.294],
        M.glass,i%2===0?0x8f6b44:0x685c47,.56+.36*sin(i))
    }
    const plate=f.child(0,.598,0,-.711)
    plate.box(0,0,-.298,.134,.087,.011,M.glass,0x79776a)
    plate.panel(0,-.012,-.305,.117,.042,M.plain,0x554b40)
    plate.panel(-.024,.026,-.305,.073,.011,M.plain,0x983b27)
    for(let i=0;i<4;i++)plate.panel(0,.003-i*.009,-.306,.1-.018*(i%2),.002,M.plain,0xbdb294)
  })
}

// A battered, re-used stainless tea trolley doubles as the condiment station.
// The street side has a loosely riveted red fascia like the smaller pavement stalls.
function cart(f){
  const w=.866,d=.811,h=.809
  f.barrier(0,0,w,d)
  for(let side of [-1,1]){
    for(let back of [-1,1]){
      const x=side*.399,z=back*.37
      cylinder(f,x,.012,z,.028,.052,0x352b22,M.metal,8)
      f.box(x,.433,z,.033,.762,.031,M.metal,0x716c59)
    }
    const p=f.child(side*.405,0,0,side*PI*.5)
    p.panel(0,.403,0,d-.052,.667,M.metal,0x817f73,[.54,.58,.95,.86])
    p.box(0,.734,0,d-.059,.039,.027,M.glass,0x71695c)
  }
  f.box(0,.394,-.376,w-.047,.655,.018,M.metal,0x5f5645,.81)
  f.box(0,.079,0,w-.027,.042,d-.041,M.metal,0x443b31)
  f.box(0,.343,0,w-.051,.032,d-.039,M.metal,0x544b3e)
  f.box(0,.775,0,w,.064,d,M.glass,0x60594b)
  f.floor(0,h,0,w,d,M.metal,0x5d5345,.816)
  for(let t of [-1,1]){
    f.box(0,h-.004,t*.403,w,.021,.012,M.glass,0xae9e88)
    f.box(t*.431,h-.005,0,.011,.023,d,M.glass,0x8c8274)
  }
  // Evidence of the old red sign is retained on the folded lower corner.
  const p=f.child(-.007,.413,-.402,.016)
  p.box(0,0,0,.789,.596,.024,M.wood,0x573525)
  p.panel(0,0,-.013,.769,.579,M.cloth,0x96271b)
  p.sign(0,.011,-.016,.632,.285,'豌杂面',0x9d2f1e,0xf6be5a,'chalk')
  for(let t of [-1,1]){
    p.panel(.356*t,0,-.016,.007,.521,M.plain,0xc6924b)
    p.panel(0,.263*t,-.016,.721,.008,M.plain,0xcaa052)
    for(let side of [-1,1])p.bar([.366*t,.277*side,-.012],[.366*t,.277*side,-.021],.008,M.metal,0x847254,6,.008,1)
  }
  p.face([.257,-.28,-.016],[.368,-.28,-.016],[.368,-.159,-.016],[.368,-.159,-.016],M.metal,0x74624a)
  p.face([.257,-.28,-.018],[.368,-.159,-.018],[.284,-.179,-.059],[.284,-.179,-.059],M.cloth,0xaea183,.771)
  const r=rng(3866)
  for(let i=0;i<51;i++){
    const x=r(-.386,.378),y=(i%2?1:-1)*r(.246,.288),w=r(.002,.024)
    p.face([x-w,y,-.018],[x,y+w*.5,-.018],[x+w*.28,y,-.018],[x-w*.45,y-w*.21,-.018],
      M.plain,i%3?0x713923:0xd4af82)
  }
  // Storage sits on open shelves behind the apron.
  const inside=f.child(0,.361,0,PI)
  bowlStack(inside,-.232,.001,-.221,5,.111,'blue',.34)
  bowlStack(inside,-.002,.001,-.209,6,.102,'enamel',.68)
  steelCan(inside,.234,0,-.177,.116,.245)
  steelCan(inside,-.148,-.261,-.187,.164,.229,0x827866)
  steelCan(inside,.171,-.261,-.197,.134,.208,0x948571)
  inside.w.detail(2,()=>{
    inside.bar([.073,.347,-.397],[.367,.349,-.397],.013,M.glass,0x777c76,6)
    for(let t of [.083,.359])inside.bar([t,.347,-.397],[t,.347,-.34],.011,M.metal,pewter,6)
    drape(inside,.186,.355,-.409,.189,.335,0xb0a481,10)
  })
  // A few oil specks between the containers.
  for(let i=0;i<4;i++)oilDrops(f,-.303+.19*i,h+.001,i%2?.14:-.198,.09,i+4)
}

export function cookline(f,a){
  const bar=f.child(-a+.489,0,.858)
  const pot=f.child(-a+1.311,0,.846)
  cart(bar)
  boiler(pot)
  const g=bar.child(-.298,.811,-.276)
  chopsticks(g,0,0,0,'steel',.69)
  bowlStack(bar,.259,.811,-.258,4,.107,'enamel',.63)
  // A steel bridge with dried mineral deposits links the two working surfaces.
  const tray=f.child(-a+.952,0,.877)
  tray.box(0,.783,0,.105,.041,.42,M.metal,0x69635a)
  tray.barrier(0,0,.107,.431)
  anchor(pot,'noodles','steam',-.108,.969,-.05,{radius:.146})
  anchor(pot,'noodles','steam',.14,.966,.071,{radius:.107})
}
