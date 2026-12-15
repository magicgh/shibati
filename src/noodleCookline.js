import { M, TAU, PI, sin, cos, max, rng, ink, unit, clamp, mix, smooth } from './math.js'
import { cylinder, pipe, drape, anchor } from './interiorProps.js'
import { counterLettering, boilerLabel } from './noodleLabels.js'
import { bowlStack, chopsticks, oilDrops, steelCan, lathe } from './noodlePottery.js'

const pewter=0xa6a5a0, brass=0x947144

// The stockpot is dull, scoured stainless steel, as its nameplate says, with
// long soft reflections running up the wall. The ring burner has sooted the
// foot black, and above the soot the heat has browned the steel to bronze
// and straw in tongues where the flames lick up the side. Two knocks have
// dented the wall on the customers' side.
const wall=[
  [.149,.284,.48],[.164,.302,.56],[.172,.302,.88],[.178,.292,.72],
  [.331,.291,.872],[.337,.291,1.19],[.343,.297,.89],[.354,.291,.781],
  [.748,.294,.99],[.755,.298,1.162],[.763,.298,.674],[.771,.295,.846],
  [.879,.296,.931],[.89,.304,.716],[.904,.309,1.143],[.94,.306,.751],
  [.951,.311,1.27],[.959,.311,1.37],[.964,.298,1.22],[.962,.292,.731],[.941,.29,.865]
]
const knocks=[[-1.02,.52,.0055,.03],[-2.2,.655,.0042,.024]]
function knock(t,y){
  let d=0,dt=0,dy=0
  for(const [a,h,depth,s] of knocks){
    const arc=.293*(((t-a)%TAU+3*PI)%TAU-PI),k=depth*Math.exp(-(arc*arc+(y-h)**2)/(2*s*s))
    d+=k;dt-=k*arc*.293/(s*s);dy-=k*(y-h)/(s*s)
  }
  return [d,dt,dy]
}
function radiusAt(t,y){
  let i=1
  while(i<16&&wall[i][0]<y)i++
  const [lo,r0]=wall[i-1],[hi,r1]=wall[i]
  return r0+(r1-r0)*clamp((y-lo)/(hi-lo))-knock(t,y)[0]
}
const hex=(a,b,t)=>{
  let c=0
  for(const s of [16,8,0])c|=Math.round(mix(a>>s&255,b>>s&255,clamp(t)))<<s
  return c
}
const metal=0x828f96
const tints=[[0,0x2a2725],[.45,0x5c4d3d],[.75,0x7a7060],[1,metal]]
function potWall(f){
  const n=f.w.compact?48:64,rand=rng(27352)
  const shine=[]
  for(let j=0;j<n;j++){
    const a=j*TAU/n
    const pulse=.697+.139*sin(6*a+.45)+.157*cos(3*a+.1)+.137*sin(10*a+1.2)
    const key=.514*max(0,cos(7*a+1.07))**6+.24*max(0,cos(4*a+2.3))**7
    shine.push(max(.314,pulse+key+rand(-.036,.061)))
  }
  shine.push(shine[0])
  // The colour only changes with height, so no face steps against the next
  // one. The ragged tongues of soot are drawn in the vertex shade instead.
  const edge=t=>.215+.03*sin(3*t+1)+.018*sin(7*t+2.3)+.07*max(0,cos(5*t+.4))**3
  const paint=y=>{
    const k=smooth(.17,.34,y)
    let i=1
    while(tints[i][0]<k)i++
    const [a,c]=tints[i-1],[b,d]=tints[i]
    return hex(c,d,(k-a)/(b-a))
  }
  for(let i=1;i<wall.length;i++){
    const [lo,r0,l0]=wall[i-1],[hi,r1,l1]=wall[i]
    const rows=Math.ceil(Math.abs(hi-lo)/(f.w.compact?.04:hi<=.3431?.0125:.025))
    for(let m=0;m<rows;m++){
      const vertex=(j,s)=>{
        const t=j*TAU/n,y=lo+(hi-lo)*s,[d,dt,dy]=knock(t,y)
        const R=r0+(r1-r0)*s-d,Rs=r1-r0-dy*(hi-lo),c=cos(t),z=sin(t),k=smooth(edge(t)-.03,edge(t)+.09,y)
        return {
          p:f.at(c*R,y,z*R),
          n:f.dir(unit([(hi-lo)*(R*c-dt*z),-Rs*R,(hi-lo)*(R*z+dt*c)])),
          s:(l0+(l1-l0)*s)*(.5+.5*k)*mix(1,shine[j],.3+.7*k),
          uv:[j/n,y]
        }
      }
      // Below the lower rib soot and burnt grease leave the metal matte.
      const y=lo+(hi-lo)*(m+.5)/rows,mat=Math.max(lo,hi)<=.3431?M.metal:M.glass
      for(let j=0;j<n;j++){
        const q=[vertex(j,m/rows),vertex(j+1,m/rows),vertex(j+1,(m+1)/rows),vertex(j,(m+1)/rows)]
        f.w.emit(...q.map(v=>v.p),mat,paint(y),q.map(v=>v.s),q.flatMap(v=>v.uv),q.map(v=>v.n))
      }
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
  potWall(f)
  cylinder(f,0,.817,0,.286,.132,0x676761,M.glass,42,.292,false)
  // Hard water dries in a chalky line where the blanching side is topped
  // up, over a fainter haze down to where it is drawn before the tap runs.
  // Both follow the facets of the inner wall, just inside it.
  const scale=(y0,y1,col,s,ragged)=>{
    const at=(k,y,v=0)=>{
      const t=TAU*k/42,r=.286+.006*(y-.817)/.132-.0006
      return f.at(cos(t)*r,y+v*(.0011*sin(k*2.3)+.0007*sin(k*5.1)),sin(t)*r)
    }
    for(let k=11;k<31;k++)f.w.emit(at(k,y0),at(k+1,y0),at(k+1,y1,ragged),at(k,y1,ragged),M.plain,col,
      [s*.82,s*.82,s*(1+.08*sin(k*1.7)),s*(1+.08*sin(k*1.7+1.7))])
  }
  scale(.9335,.9395,0xe0ddd0,1.04,1)
  scale(.905,.9335,0xb1b0a6,.9,0)
  cylinder(f,0,.812,0,.283,.009,0x4e4740,M.plain,42,.286)
  f.box(0,.889,0,.012,.137,.583,M.glass,0x94958c)
  f.box(0,.959,0,.016,.009,.588,M.glass,0xd3d1bf)
  // Front and back folding side handles, bolted through a second steel backing.
  for(let angle of [.168,PI-.168]){
    const p=f.child(0,.747,0,angle)
    p.box(0,0,-.295,.112,.061,.008,M.metal,0x706f64)
    for(const t of [-1,1]){
      for(const v of [-.017,.017])lathe({w:p.w,at:(a,b,c)=>p.at(t*.046+a,v+c,-.299-b),dir:([a,b,c])=>p.dir([a,c,-b])},
        [[0,.0062,.82],[.0016,.0054,.98],[.003,.0033,1.12],[.0038,0,1.2]],0xa3a7a5,f.w.compact?6:8,M.glass)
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
    // Boil-overs dry white below the blanching side, brown below the stock.
    const r=rng(352058)
    for(let i=0;i<36;i++){
      const a=r(0,TAU),h=r(.422,.739),fall=r(.012,.206),w=r(.0009,.006)
      const t=Math.atan2(-cos(a),-sin(a)),water=cos(t)<0
      const at=(x,y)=>{
        const u=t+x/.294,R=radiusAt(u,h+y)+.0006
        return f.at(cos(u)*R,h+y,sin(u)*R)
      }
      f.w.emit(at(-w,0),at(w,.006),at(w*.6,-fall*.81),at(-w*.25,-fall),M.glass,
        water?(i%2===0?0xd0cdc0:0xb6b3a7):i%2===0?0x8f6b44:0x685c47,.56+.36*sin(i))
    }
    const plate=f.child(0,.598,0,-.711)
    plate.box(0,0,-.298,.134,.087,.011,M.glass,0x79776a)
    boilerLabel(plate)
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
      cylinder(f,x,.009,z,.028,.055,0x352b22,M.metal,8)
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
  counterLettering(p)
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
  const inside=f.child(0,.36,0,PI)
  bowlStack(inside,-.232,0,-.221,5,.111,'blue',.34)
  bowlStack(inside,-.002,0,-.209,6,.102,'enamel',.68)
  steelCan(inside,.234,0,-.177,.116,.245)
  steelCan(inside,-.148,-.26,-.187,.164,.229,0x827866)
  steelCan(inside,.171,-.26,-.197,.134,.208,0x948571)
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
  const g=bar.child(-.298,.81,-.276)
  chopsticks(g,0,0,0,'steel',.69)
  bowlStack(bar,.259,.81,-.258,4,.107,'enamel',.63)
  // A steel bridge with dried mineral deposits links the two working surfaces.
  const tray=f.child(-a+.952,0,.877)
  tray.box(0,.783,0,.105,.041,.42,M.metal,0x69635a)
  tray.barrier(0,0,.107,.431)
  anchor(pot,'noodles','steam',-.108,.969,-.05,{radius:.146})
  anchor(pot,'noodles','steam',.14,.966,.071,{radius:.107})
}
