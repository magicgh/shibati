// A silvered mirror with parallax. The opening is smaller than the rebate in
// the wall. The chair and basin are drawn a second time at the exact reflected
// depth. Behind these is a reduced view down the lane, inside the closed lot.
// No second camera, texture readback or shadow-casting light is required.
import { M, TAU, sin, cos, rng } from '../math.js'

const plane=.865
const amber=0xa57e4e, frame=0x604634, foil=0x8e9786

// Old silver glass is cool and loses local contrast. Apply the same cast
// to the near and distant images, independent of the scene's sun or lamps.
function silver(c){
  const r=c>>16,g=(c>>8)&255,b=c&255
  const v=.14*r+.22*g+.04*b
  return (v+.466*r+17)<<16|(v+.473*g+32)<<8|(v+.458*b+35)
}

export function silverFrame(f,reflection=true){
  const s=reflection?-1:1
  const point=([x,y,z])=>[x,y,z*s]
  function image(g){
    return {
      w:g.w,
      at:(x,y,z)=>g.at(x,y,z*s),
      dir:v=>g.dir(point(v)),
      child:(x,y,z,a=0)=>image(g.child(x,y,z*s,a*s)),
      box:(x,y,z,w,h,d,m,c,v)=>g.box(x,y,z*s,w,h,d,m,silver(c),v),
      panel:(x,y,z,w,h,m,c,v)=>g.panel(x,y,z*s,w,h,m,silver(c),v),
      floor:(x,y,z,w,h,m,c,v)=>g.floor(x,y,z*s,w,h,m,silver(c),v),
      face:(a,b,c,d,m,col,...rest)=>g.face(point(a),point(b),point(c),point(d),m,silver(col),...rest),
      bar:(a,b,r,m,c,...rest)=>g.bar(point(a),point(b),r,m,silver(c),...rest),
      wire:(a,b,drop,r,c,n)=>g.wire(point(a),point(b),drop,r,silver(c),n),
    }
  }
  return image(reflection?f.child(0,0,2*plane):f)
}

// A cutout, preserving UV scale and avoiding a filled-in rectangle in the
// middle of the bevel. Leave room for a viewer looking along the glass.
export function recess(f,y,z,width,height,m,c,shade){
  const a=width*.5,b=y-height*.5,t=y+height*.5
  const l=-1.034,r=.304,lo=1.034,hi=2.241
  // Interpolate the same coat of plaster across the cut. Repeating the
  // original four corner values on each strip left dark vertical seams.
  const value=(x,y)=>{
    const u=(x+a)/width,v=(y-b)/height
    return (1-v)*((1-u)*shade[0]+u*shade[1])+v*((1-u)*shade[3]+u*shade[2])
  }
  const panel=(x0,x1,y0,y1)=>f.panel((x0+x1)*.5,(y0+y1)*.5,z,x1-x0,y1-y0,m,c,
    typeof shade==='number'?shade:[value(x0,y0),value(x1,y0),value(x1,y1),value(x0,y1)])
  panel(-a,l,b,t)
  panel(r,a,b,t)
  if(b<lo)panel(l,r,b,lo)
  if(t>hi)panel(l,r,hi,t)
}

export function mirror(f){
  f.mirror(0,0,-.036,1.039,.977)
  const r=rng(86413)
  // The broad backing overlaps the four pieces of the tiled wall.
  for(const s of [-1,1]){
    f.box(s*.606,0,.041,.154,1.263,.052,M.wood,frame,.79)
    f.box(0,s*.559,.041,1.071,.128,.052,M.wood,frame,.79)
    f.box(s*.554,0,-.001,.053,1.078,.057,M.wood,0x795939)
    f.box(0,s*.515,-.001,1.064,.047,.057,M.wood,0x795939)
    f.box(s*.531,0,-.031,.023,1.015,.017,M.metal,amber)
    f.box(0,s*.496,-.031,1.073,.02,.017,M.metal,amber)
    f.panel(s*.522,0,-.042,.006,.98,M.glass,foil)
    f.panel(0,s*.486,-.042,1.045,.006,M.glass,foil)
    for(const y of [-.322,.32]){
      f.box(s*.524,y,-.044,.043,.038,.011,M.metal,0x9e9179)
      f.panel(s*.532,y,-.052,.01,.01,M.metal,0x64543a)
    }
  }
  f.w.detail(2,()=>{
    // Pinholes in the backing, corrosion from moisture along the bottom edge.
    for(let i=0;i<62;i++){
      const side=i%3===1?1:-1
      const x=r(-.504,.508),y=side*.485,u=r(.002,.018),v=-side*r(.002,.019)
      f.face([x-u,y,-.043],[x-.77*u,y+.6*v,-.043],[x+u*.55,y+v,-.043],[x+u,y,-.043],
        M.metal,i%2?0x594531:0xa59373)
    }
    for(const x of [-.462,-.451,.473]){
      const w=x===-.451?.004:.002
      f.face([x,.167,-.041],[x+w,.17,-.041],[x+w+.058,.483,-.041],[x+.056,.483,-.041],M.glass,0x95aaa2)
    }
    for(let i=0;i<41;i++){
      const s=i%2?1:-1,x=s*r(.359,.515),y=r(-.466,-.26),a=r(.0009,.0031)
      f.panel(x,y,-.041,a,1.6*a,M.glass,i%3?0x93a299:0x687366)
    }
  })
}

export function laneReflection(booth){
  const f=silverFrame(booth,false),r=rng(197811)
  // The opposite view on this landing looks down a transverse lane. A red
  // awning and stone party wall are on the right of the reflected image.
  const smoke=0x566365,ash=0x75847e,stone=0x91968a
  for(const s of [-1,1]){
    f.child(s*1.449,0,1.333,s*Math.PI*.5).panel(0,1.388,0,.979,2.437,M.plank,0x654934,.78)
    f.child(s*2.529,0,2.854,s*Math.PI*.5).panel(0,1.38,0,2.86,2.52,M.brick,0x7c7161,.82)
  }
  f.floor(0,.172,2.63,4.93,3.59,M.stone,0x787b6e)
  f.floor(0,2.605,2.63,4.93,3.59,M.glass,0xacb6af)
  f.panel(0,1.386,4.116,5.043,2.53,M.glass,0xb3bfbc,[.74,.79,1.24,1.31])
  f.panel(-.083,1.672,4.086,1.76,1.98,M.brick,0x9c7060,.93)
  f.panel(-.13,.878,4.079,.311,.423,M.plank,smoke,.94)
  for(let j=-1;j<2;j++)for(let i=0;i<2;i++){
    const x=.012+j*.55,y=1.287+i*.713
    if(j<0&&i===0)continue
    f.panel(x,y,4.079,.391,.335,M.plank,0x544e41)
    f.panel(x,y,4.074,.347,.286,M.glass,ash)
    f.panel(x,y,4.069,.019,.29,M.wood,smoke)
    f.panel(x,y+.061,4.066,.354,.018,M.wood,smoke)
    f.panel(x,y-.172,4.059,.42,.015,M.stone,stone)
  }
  // A sloping floor compresses the far perspective inside the block. Its
  // seams converge on the brick return at the end of the alley.
  f.face([-2.52,.174,1.731],[2.52,.174,1.731],[2.52,.701,4.11],[-2.52,.701,4.11],
    M.stone,0x999987,[.36,.47,.92,.82],[0,0,3.45,2.5])
  for(let i=0;i<9;i++){
    const t=i/9,y=.179+.525*t,z=1.732+2.378*t
    f.floor(0,y,z,4.73,.012,M.glass,smoke,.6)
  }
  f.box(1.657,1.331,3.21,1.641,2.591,1.714,M.block,0x798279,.87)
  f.box(1.62,1.727,2.336,1.68,1.53,.123,M.wood,0x605846,.86)
  f.box(-1.661,1.343,3.32,1.636,2.59,1.44,M.plank,0x735747,.97)
  for(const s of [-1,1]){
    const g=f.child(s*.812,0,3.239,s*Math.PI*.5)
    for(let i=-1;i<2;i++){
      const x=i*.426
      g.panel(x,1.929,-.005,.376,.589,M.plank,0x4c463e)
      g.panel(x,1.94,-.011,.338,.51,M.glass,0x758588)
      g.panel(x,1.94,-.017,.023,.51,M.wood,0x5a5347)
      g.panel(x,2.057,-.019,.338,.025,M.wood,0x5a5347)
      g.panel(x,1.133,-.006,.387,.739,M.wood,0x725645)
      g.panel(x,1.157,-.013,.28,.511,M.glass,0x5b645f)
      g.panel(x,1.157,-.017,.015,.51,M.wood,0x5d513f)
    }
    g.box(0,1.58,-.02,1.411,.094,.16,M.plank,0x634b3d)
    g.box(0,.753,-.04,1.414,.186,.075,M.block,stone)
  }
  f.face([.433,1.46,2.793],[.769,1.59,2.793],[.769,1.59,3.841],[.433,1.46,3.841],M.cloth,0xae4735)
  f.box(.432,1.444,3.316,.019,.035,1.057,M.cloth,0x9f4c33)
  f.w.detail(1,()=>{
    // Counter canopy and the trunk of the fig tree on the near side.
    const p=(i,d,y)=>[-.621+d*cos(i*TAU/8),y,2.535+d*sin(i*TAU/8)]
    for(let i=0;i<8;i++)f.face(p(i,.451,1.518),p(i+1,.451,1.518),p(i+1,.082,1.669),p(i,.082,1.669),
      M.cloth,i%3?0xc68c51:0xc7b995)
    f.bar([-.621,.32,2.535],[-.621,1.672,2.535],.019,M.wood,0x937758,5)
    f.bar([-.621,1.648,2.535],[-.621,1.687,2.535],.102,M.cloth,0xc8ae81,8,.008,1)
    f.box(-.617,.526,2.458,.52,.282,.311,M.wood,0x654d3b)
    for(let i=0;i<5;i++)f.panel(-.834+i*.108,.526,2.301,.086,.263,M.plank,0x987451,.82)
    f.bar([-1.42,.191,2.229],[-1.163,1.644,2.244],.149,M.bark,0x574d43,8,.109)
    f.bar([-1.163,1.644,2.244],[-.747,2.615,2.179],.102,M.bark,0x574d43,6,.063)
    f.bar([-1.163,1.644,2.244],[-1.498,2.62,2.313],.091,M.bark,0x574d43,6,.058)
    for(let i=0;i<4;i++){
      const u=i/4,a=[-1.057+.306*u,1.89+.724*u,2.207],b=[r(-.58,-.02),r(2.14,2.46),2.468+.118*i]
      f.bar(a,b,.019-.002*i,M.bark,0x634d39,4,.005)
      for(let j=0;j<6;j++){
        const x=b[0]+r(-.21,.225),y=b[1]+r(-.161,.114),z=b[2]+r(-.08,.09)
        f.bar(b,[x,y,z],.004,M.bark,0x735946,3,.001)
        for(let k=0;k<6;k++){
          const a=r(0,TAU),v=r(.043,.11),d=v*r(.16,.29)
          const point=(s,u)=>[x+s*d*cos(a)+v*u*sin(a),y-s*d*sin(a)+v*u*cos(a),z+.027*u]
          f.face(point(-1,0),point(1,0),point(1,1),point(-1,1),M.creeper,
            k%3?0x799354:0x989766,[.71,.78,.97,.87],[0,0,1,1])
        }
      }
    }
    f.wire([-1.117,2.498,2.47],[1.131,2.29,2.73],.32,.005,0x484945,9)
    f.wire([-1.121,2.461,2.46],[1.15,2.18,2.82],.231,.003,0x424643,8)
  })
}
