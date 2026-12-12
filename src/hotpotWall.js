import { M, PI, TAU, cos, sin, rng, tint } from './math.js'
import { drape, pipe } from './interiorProps.js'
import { ticket } from './hotpotNotes.js'
import { repairedTiles } from './interiorWear.js'
import { drinksPoster } from './hotpotPrint.js'

const cable=0x352f24

function wallFan(f){
  f.box(0,-.07,-.04,.134,.259,.065,M.plain,0x444133)
  f.bar([0,-.148,-.073],[0,-.096,-.221],.035,M.metal,0x3b3a33,8)
  const g=f.child(0,.031,-.245,-.214)
  const t=.341
  // The wall bracket pitches the cage toward the seats. The unplugged fan
  // keeps its blades still while the pendant fan above the tables turns.
  const p=(a,r,z)=>[r*cos(a),r*sin(a)*cos(t)+sin(t)*z,cos(t)*z-r*sin(a)*sin(t)]
  g.bar(p(0,0,.141),p(0,0,.013),.064,M.glass,0x3d4640,13,.078,1)
  for(let i=0;i<3;i++){
    const blade=(a,r,z)=>p(TAU*i/3+a-.22,r,z)
    const u=blade(0,.046,.004),v=blade(.44,.03,-.024)
    const a=blade(-.116,.137,.009),b=blade(1.024,.125,-.026)
    const c=blade(-.018,.19,.002),d=blade(.929,.179,-.024)
    g.face(u,a,b,v,M.glass,0x485d55,[.67,1.01,.86,.79])
    g.face(a,c,d,b,M.glass,0x597467,[1.07,1.24,.68,.71])
    g.face(c,blade(.179,.206,-.003),blade(.691,.204,-.013),d,M.glass,0x587267)
  }
  g.w.detail(2,()=>{
    const ring=(r,z,w,c,n=28)=>{
      for(let i=0;i<n;i++){
        const a=TAU*i/n,b=TAU*(i+1)/n
        g.face(p(a,r-w,z),p(a,r+w,z),p(b,r+w,z),p(b,r-w,z),M.glass,c,[.67,1.24,1.09,.74])
      }
    }
    ring(.227,0,.006,0x56342b)
    ring(.224,-.023,.003,0x746a53)
    for(let i=0;i<5;i++)ring(.199-.032*i,-.064-.008*i,.0016,0x766d58)
    for(let i=0;i<32;i++){
      const a=TAU*i/32
      const u=p(a,.226,0),v=p(a,.203,-.061),w=p(a,.051,-.099)
      g.bar(u,v,.0018,M.metal,0x7a795e,3)
      g.bar(v,w,.0017,M.metal,0x80785d,3)
      if(i%4===0)g.bar(u,p(a,.061,.074),.0038,M.metal,0x4a4434,4)
    }
    g.bar(p(0,0,-.044),p(0,0,-.101),.046,M.glass,0x652d20,14,.056)
    g.bar(p(0,0,-.101),p(0,0,-.114),.056,M.plain,0x993a21,16,.04,1)
    g.bar(p(0,0,-.114),p(0,0,-.119),.016,M.glass,0xb6834f,10,.015,1)
    for(const s of [-1,1]){
      const h=s===1?-.601:-.496
      f.bar([s*.035,-.153,-.113],[s*.043,h,-.138],.0027,M.cloth,0x9f8967,3)
      f.bar([s*.043,h,-.138],[s*.043,h-.027,-.138],.008,M.wood,0x68442a,6,.012,1)
    }
    f.wire([.013,-.12,-.094],[.302,-.316,-.076],.201,.006,cable,11)
    f.box(.303,-.326,-.069,.032,.065,.036,M.plain,0xa68e66)
    for(const t of [-1,1]){
      f.box(.303+t*.011,-.278,-.069,.004,.032,.007,M.metal,0x8d7448)
    }
  })
}

function shelfRadio(f){
  f.box(0,0,-.092,.632,.036,.171,M.wood,0x835839)
  for(let s of [-1,1]){
    f.bar([s*.218,-.127,-.022],[s*.218,-.016,-.127],.013,M.metal,0x544537,4)
  }
  const p=f.child(-.012,.024,-.083,.031)
  p.box(0,.118,0,.429,.234,.133,M.plain,0x433528)
  p.box(0,.126,-.062,.412,.192,.025,M.wood,0x8a5a31)
  p.panel(0,.126,-.077,.395,.171,M.plain,0xb89162)
  p.panel(-.086,.123,-.078,.211,.149,M.mesh,0x645443)
  p.panel(.102,.172,-.079,.166,.068,M.glass,0x35493e)
  p.box(.105,.105,-.078,.152,.037,.023,M.plain,0x967854)
  p.w.detail(2,()=>{
    for(let i=-6;i<=6;i++){
      p.panel(-.085+i*.016,.123,-.081,.006,.147,M.plain,0x876c4d)
    }
    for(let j=-7;j<=7;j++){
      p.panel(.102+j*.01,.172,-.081,.002,j%3?.007:.014,M.plain,0xe5c994)
    }
    for(const y of [.154,.188]){
      p.panel(.103,y,-.081,.158,.002,M.plain,0xe5c994)
    }
    p.panel(.128,.171,-.082,.004,.052,M.plain,0xb94127)
    for(const x of [.056,.159]){
      p.bar([x,.092,-.077],[x,.092,-.114],.033,M.plain,0x302c22,12,.027)
      p.bar([x,.092,-.113],[x,.092,-.118],.022,M.glass,0x918673,12,.017,1)
    }
    pipe(p,[[-.162,.231,0],[-.159,.281,0],[.14,.281,0],[.153,.23,0]],.012,cable,M.plain,5)
    p.bar([-.182,.195,.038],[-.274,.516,.022],.004,M.glass,0xaba795,5,.0023)
    f.wire([.222,.117,-.062],[.351,-.228,-.042],.082,.004,cable,9)
    f.box(.358,-.209,-.026,.109,.082,.052,M.plain,0x9b916f)
    f.box(.357,-.221,-.051,.053,.047,.036,M.plain,cable)
    f.bar([.359,-.172,-.021],[.359,.795,-.021],.006,M.plain,cable,4)
  })
}

function chillies(f){
  const r=rng(65837)
  f.bar([0,0,0],[0,0,-.063],.012,M.metal,0x514737,5,.008)
  f.bar([0,.003,-.049],[0,-.513,-.089],.006,M.cloth,0x827247,4)
  for(let i=0;i<39;i++){
    const angle=r(-1.21,1.23)+PI
    const q=f.child(.017*sin(i),-.058-.012*i,-.061,angle)
    const h=r(.085,.143),reach=r(.029,.107),width=r(.008,.02)
    const col=tint([0x992617,0x782519,0xb1331b,0xbb4019][i%4],r(.79,1.073))
    const point=(t,j)=>{
      const rad=width*(1.19-t*t)
      const a=TAU*j/5
      return [rad*cos(a)+.011*sin(t*4+i),-h*t,reach*(1.06*t-.31*t*t)+rad*sin(a)]
    }
    q.bar([0,.025,-.006],point(.09,0),.0045,M.plain,0x5e5928,4,.007)
    for(let k=0;k<3;k++){
      const a=k/3,b=(k+1)/3
      for(let j=0;j<5;j++){
        q.face(point(a,j),point(a,j+1),point(b,j+1),point(b,j),M.plain,
          tint(col,.89+.136*sin(j+i)),[.631+.224*k,.759+.16*k,1.03,1.089])
      }
    }
  }
}

function coatRack(f){
  const wood=0x71472e
  f.box(0,0,-.025,1.124,.075,.035,M.wood,wood)
  for(let i=-2;i<=2;i++){
    const x=i*.217
    f.bar([x,0,-.033],[x,.005,-.084],.008,M.glass,0x84735a,6)
    f.bar([x,.005,-.084],[x,.036,-.089],.008,M.glass,0x958562,6,.013,1)
  }
  const q=f.child(-.216,-.017,-.089),red=0x8c3424
  for(const t of [-1,1]){
    q.bar([0,.043,0],[t*.114,-.195,.001],.011,M.cloth,red,4)
    q.wire([t*.164,-.418,.002],[t*.221,-.827,-.013],.035,.007,red,6)
  }
  // A vertical crease running into the ties, a stitched waist and a pocket.
  for(let i=0;i<12;i++){
    const point=(j,t,z=0)=>{
      const width=t<.32?.109+.034*t:.159+.072*t
      return [(j/12-.5)*2*width,-.191-.672*t+.008*cos(j*2.28),.021*sin(j*1.84+.89*t)+z]
    }
    for(let [a,b,c] of [[0,.32,red],[.32,.349,0x672317],[.349,.947,red],[.947,.962,0xba8c57],[.962,1,red]]){
      q.face(point(i,a),point(i+1,a),point(i+1,b),point(i,b),M.cloth,c,.84+.166*sin(2.21*i))
    }
    if(i>2&&i<9){
      q.face(point(i,.501,-.009),point(i+1,.501,-.009),point(i+1,.722,-.003),point(i,.722,-.003),
        M.cloth,0x913f27,.84+.169*sin(2.21*i))
    }
  }
  drape(f,.399,.011,-.08,.206,.416,0x99744b,8)
}

function agedWall(f,side,d){
  const r=rng(530+side)
  repairedTiles(f,d,1.046,0xa3a98e)
  // Amber drips caught below the old timber bead and grout. Small holes
  // and cleaner patches mark the positions of earlier notices.
  for(let i=0;i<47;i++){
    const x=r(-1.47,1.43),width=r(.002,.012),h=r(.027,.243)
    const y=r(.993,1.026),z=-.017
    f.face([x,y,z],[x+width,y,z],[x+width*.901,y-h,z],[x+.0017,y-h*.89,z],
      M.render,i%3?0x8a7952:0x877a5e,[.869,.66,1.09,.994])
  }
  for(let i=0;i<13;i++){
    const x=r(-1.326,1.326),y=r(1.208,2.13)
    const dx=r(.004,.012)
    f.face([x,y-dx,-.004],[x+dx,y,-.004],[x,y+dx,-.004],[x-dx,y+.001,-.004],M.plain,0x706451)
  }
}

export function sideWalls(f,a,d){
  const left=f.child(-a,0,d/2,-PI/2)
  const right=f.child(a,0,d/2,PI/2)
  f.w.detail(2,()=>{
    agedWall(left,-1,d)
    agedWall(right,1,d)
    drinksPoster(left.child(-.411,1.639,0))
    for(let i=0;i<2;i++)ticket(left.child(.125+.176*i,1.5+i*.063,-.014),1+i,.148,.227)
    coatRack(right.child(.463,1.855,0))
    chillies(right.child(-.315,1.931,-.026))
  })
  wallFan(left.child(.536,2.314,0))
  shelfRadio(right.child(-.819,1.753,0))
}
