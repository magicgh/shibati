import { M, PI, TAU, cos, sin, unit, rng, tint, blend } from '../math.js'
import { cylinder } from '../interiorProps.js'

// The flattened stockpot and its long narrow spout are a working tea
// kettle. The outlet and its steam source share the same end ring.
const shell=[
  // height, radius, light
  [0,.123,.36],[.004,.135,.48],[.009,.141,.78],[.014,.141,.47],
  [.024,.145,.59],[.069,.147,.88],[.151,.144,1],[.175,.137,1],
  [.199,.121,1.08],[.213,.094,1.05],[.214,.087,.72],[.218,.085,.53]
]
const tin=0xbeb9a7

function spunTin(p){
  // Dents are displaced along the local radius. Blend the soot line across
  // the lower courses rather than painting a black stripe around the pot.
  let prev
  for(let j=0;j<shell.length;j++){
    const [h,r,base]=shell[j]
    const ring=[],n=28
    const l=shell[Math.max(0,j-1)],u=shell[Math.min(j+1,shell.length-1)]
    for(let i=0;i<n;i++){
      const a=TAU*i/n,c=cos(a),s=sin(a)
      const bruise=Math.exp(-((c-.194)**2+(s+.98)**2)*24-((h-.112)**2)*440)
      const soot=.65+.12*sin(a*3+.41)+.09*cos(a*6)+.1*cos(2*a)
      const bleach=Math.min(1,h/(.137+.042*sin(2*a-.57)))
      const rr=r+.00062*cos(4*a+h*11)-.0038*bruise
      const point=p.at(rr*c,h,rr*s)
      const normal=p.dir(unit([c,(l[1]-u[1])/(u[0]-l[0])-.081*bruise,s]))
      const light=base*(.91+.06*cos(3*a)+.045*cos(4*a-.33)+.34*Math.max(0,cos(a*6-.75))**5)
        *(soot+(1-soot)*bleach)
      ring.push({point,normal,light})
    }
    if(prev)for(let i=0;i<n;i++){
      const k=(i+1)%n
      const q=[prev[i],prev[k],ring[k],ring[i]]
      p.w.emit(...q.map(v=>v.point),M.glass,j===2||j===11?0x887c64:tin,q.map(v=>v.light),
        [i/n,l[0],1/n,h-l[0]],q.map(v=>v.normal))
    }
    if(j===5||j===6)p.w.detail(3,()=>burnish(p,prev,ring,j))
    prev=ring
  }
}

// A continuous bent tube with round shoulders, a heavy soldered collar,
// rolled lip and a recessed mouth. Its lower edge stays above the counter.
const outlet=[.756,.352,0]
const spout=[
  [.123,.073,.037,0x706350],[.151,.081,.033,0x827456],[.161,.084,.033,0x473b29],
  [.166,.085,.030,0xbdac81],[.169,.086,.028,0x76644c],[.184,.092,.021,0x8a826d],
  [.208,.100,.017,0xaa9f89],[.214,.102,.018,0x685437],[.221,.104,.016,0xa69879],
  [.245,.114,.014,0xaba896],[.475,.217,.0105,0xaea794],
  [.701,.321,.0074,0xc8bda1],[.746,.345,.0074,0xa58a60],
  [.752,.349,.0082,0xc7bfa5],[outlet[0],outlet[1],.008,0xd2c5a3],
  [outlet[0],outlet[1],.006,0x483829],[.746,.345,.0057,0x2a2115],
]
function pourer(p){
  let last
  for(let i=0;i<spout.length;i++){
    const [x,y,r,colour]=spout[i],lo=spout[Math.max(0,i-1)],hi=spout[Math.min(14,i+1)]
    const angle=i>=13?.602:Math.atan2(hi[1]-lo[1],hi[0]-lo[0])
    const ring=[]
    for(let k=0;k<10;k++){
      const a=k*TAU/10
      const n=[-sin(angle)*cos(a),cos(angle)*cos(a),sin(a)]
      const point=p.at(x+n[0]*r,y+n[1]*r,n[2]*r)
      const light=.82+.27*n[1]+.2*Math.max(0,cos(a*3+.34))**3
      ring.push({point,n:p.dir(n),light})
    }
    if(last)for(let j=0;j<10;j++){
      const k=(j+1)%10,q=[last[j],ring[j],ring[k],last[k]]
      p.w.emit(...q.map(v=>v.point),i===16?M.plain:M.glass,colour,q.map(v=>v.light),
        [j*.018,x,.018,.028],i===15?undefined:q.map(v=>v.n))
    }
    last=ring
  }
  const dark=p.at(.746,.345,0)
  for(let i=0;i<10;i++){
    const a=last[i].point,b=last[(i+1)%10].point
    p.w.emit(dark,a,b,b,M.plain,0x1e1811)
  }
}

function bail(p){
  // A bent metal hoop, patched with overlapped strips of red cloth.
  const point=(t,r,a)=>[(.144+r*cos(a))*cos(t),.171+(.214+r*cos(a))*sin(t),r*sin(a)]
  const edge=PI*.256
  const angle=(i,a)=>i===0?0:i===1?.293:i===2?.605:i===3?edge:
    i<15?edge+(PI-2*edge)*(i-3)/12+.024*cos(a):PI-angle(18-i,a+PI)
  const radius=i=>i<=2||i>=16?.0056:i===3||i===15?.0115:.0152
  const stripe=(i,t,a)=>point(angle(i,a)+.015*t,radius(i)+t*.00065,a)
  for(let i=0;i<18;i++){
    const red=i>=3&&i<15
    const colour=red?tint(0xa32d1d,.93+.09*cos(i*7.35)):0x76694f
    for(let k=0;k<8;k++){
      const a=k*TAU/8,b=(k+1)*TAU/8
      p.face(stripe(i,0,a),stripe(i+1,0,a),stripe(i+1,0,b),stripe(i,0,b),
        red?M.cloth:M.metal,colour,1+.18*cos(a))
      if(red&&i>3)p.w.detail(3,()=>{
        p.face(stripe(i,0,a),stripe(i,1,a),stripe(i,1,b),stripe(i,0,b),M.cloth,0xbe4930,.95+.27*cos(a))
      })
    }
  }
  for(const s of [-1,1]){
    p.bar([s*.129,.169,0],[s*.15,.169,0],.018,M.metal,0x71604d,10,.016,1)
    p.bar([s*.149,.169,0],[s*.154,.169,0],.008,M.glass,0xc7b38f,8,.005,1)
    for(const k of [-1,1])p.bar([s*.135,.154,.014*k],[s*.147,.154,.014*k],.0036,M.glass,0xc0aa85,6,.003,1)
  }
}

// Scouring scratches sit on a single facet of the shell and follow its
// dents. The offset is normal to the surface, not a second cylinder.
function burnish(p,lo,hi,course){
  const r=rng(2471+course)
  for(let j=0;j<(course===5?15:9);j++){
    const i=Math.floor(r(0,lo.length)),k=(i+1)%lo.length
    const t=r(.06,.35),v=r(.05,.89),span=r(.29,.62),rise=r(-.039,.089)
    const spot=(a,h)=>{
      const x=t+a*span,y=v+h+rise*a
      const l=blend(lo[i].point,lo[k].point,x),u=blend(hi[i].point,hi[k].point,x)
      return blend(l,u,y).map((b,axis)=>b+.00028*lo[i].normal[axis])
    }
    p.w.emit(spot(0,0),spot(.61,-.005),spot(1,.004),spot(.28,r(.014,.039)),
      M.glass,j%3?0xbdb090:0x655542,.84)
  }
}

export function longKettle(f,y,angle){
  const p=f.child(0,y,0,angle)
  spunTin(p)
  pourer(p)
  bail(p)
  // A shallow, overlapping lid and scorched bakelite knob.
  cylinder(p,0,.215,0,.091,.005,0x6b5b42,M.glass,24,.094,false)
  cylinder(p,0,.220,0,.094,.004,0xc1b89e,M.glass,24,.092,false)
  cylinder(p,0,.224,0,.092,.009,0xb4ad9b,M.glass,24,.069)
  cylinder(p,0,.233,0,.026,.005,0x938466,M.metal,16,.024)
  cylinder(p,0,.238,0,.017,.015,0x312822,M.plain,12,.023,false)
  cylinder(p,0,.253,0,.025,.014,0x51382a,M.plain,12,.027)
  cylinder(p,0,.267,0,.027,.003,0x462a1c,M.plain,12,.021)
  p.w.detail(3,()=>{
    // A punched breather hole and heat-tarnished eyelet on the lid.
    cylinder(p,-.045,.2329,-.024,.0067,.0008,0x9b8869,M.glass,9,.0053)
    cylinder(p,-.045,.2336,-.024,.0039,.00026,0x30291d,M.plain,9,.0036)
  })
  return p.at(...outlet)
}
