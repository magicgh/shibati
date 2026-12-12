import { M, PI, TAU, rng, sin, cos, min, max, hypot, mix, tint, stride } from './math.js'

// A filled site, as described by Qian Guangyu in Chongqing Morning Post,
// 4 April 2010. The patch, utility tap and household pail are an interpretation.
// Existing wall at z=0. Coordinates and all clearances are local metres.
const iron=0x49453b, ferric=0x845132, zinc=0x8f9289, brass=0xad864d
const joint=0x34352c, verdigris=0x526e60
const sx=-.295, sz=-.771

// Local planar UVs keep the same stone grain across chipped polygons, including
// triangles in the infill fan. World surfaces carry four vertices per face.
function paving(f,points,m,col,shade,scale=.72){
  const [a,b,c,d]=points.map(p=>f.at(...p))
  const w=f.w,g=w.cell((a[0]+c[0])*.5,(a[2]+c[2])*.5),base=g.n
  w.emit(a,b,c,d,m,col,shade)
  for(let i=0;i<4;i++){
    g.buffer[base+i*stride+6]=points[i][0]/scale
    g.buffer[base+i*stride+7]=points[i][2]/scale
  }
}
function spot(f,x,y,z,a,b,color,k,shade=1){
  f.face([x-a,y,z-b*.57],[x+a*.54,y,z-b],[x+a,y,z+b*.71],[x-a*k,y,z+b],M.detail,color,shade)
}

function split(f,r,x,z,angle,length,n,thick){
  let y=.0156
  for(let i=0;i<n;i++){
    const a=angle+r(-.64,.64),w=thick*(1-.69*i/n)
    const t=length/n*r(.6,1.26),u=x+t*cos(a),v=z+t*sin(a)
    const X=w*sin(a),Z=-w*cos(a)
    const x0=x-w*cos(a),z0=z-w*sin(a)
    f.face([x0-X,y,z0-Z],[x0+X,y,z0+Z],[u+.6*X,y,v+.6*Z],[u-X,y,v-Z],M.stone,0x483f34,[.61,.87,.83,.62])
    if(i===3&&n>6)split(f,r,u,v,angle+.86,length*.26,4,w*.47)
    x=u;z=v
    y+=.000003
  }
}

// Low ashlar fragments around the damp edge of the landing. Arrises worn
// away by feet are scalloped and narrower on the back edges.
function flag(f,r,x,z,w,d,h,col){
  const v=r(.005,.034),u=r(.011,.029)
  const xy=[[v,u*.29],[w-.017,0],[w,u],[w-.003,d-.011],[w-v*.55,d],[0,d-.003],[0,v]]
  const pts=xy.map(([a,b])=>[x+a,h+r(-.0012,.0012),z+b])
  const cx=x+w*.5,cz=z+d*.5
  const cut=pts.map(([a,y,b])=>[mix(a,cx,r(.038,.104)),y+.006,mix(b,cz,r(.066,.16))])
  for(let j=0;j<pts.length;j++){
    const i=(j+1)%pts.length,p=pts[j],q=pts[i],a=cut[j],b=cut[i]
    const c=[cx,h+.007,cz]
    f.face([p[0],.001,p[2]],[q[0],.001,q[2]],q,p,M.stone,col,[.36,.38,.7,.65])
    paving(f,[p,q,b,a],M.stone,col,[.65,.71,.97,.88],1.3)
    paving(f,[a,b,c,c],M.stone,col,[.89,.95,1,1],1.3)
  }
}
function scar(f,r){
  const g=f.child(sx,0,sz)
  const core=[-.071,.014,.059], count=40
  const arc=[]
  for(let i=0;i<count;i++){
    const a=(i+r(-.22,.22))*TAU/count
    const size=.426+.019*cos(a*3)+.017*sin(a*6)+r(-.016,.023)
    const stone=.532+.027*sin(4*a)+.014*cos(11*a)+r(-.013,.021)
    const point=(k,y)=>[1.09*k*cos(a),y,k*sin(a)]
    arc.push([point(size-r(.004,.017),.014),point(size,.009),point(size+.011,.015),point(stone,.011),point(stone+.014,.003)])
  }
  for(let i=0;i<count;i++){
    const a=arc[i],b=arc[(i+1)%count]
    const c=i<5||i===19||i>24&&i<31?0x77746d:0x88785f
    paving(g,[a[0],b[0],core,core],M.concrete,0x908b7d,[r(.78,.95),r(.77,.95),.96,.96],1.11)
    paving(g,[a[1],b[1],b[0],a[0]],M.concrete,0x7c756b,[.64,.63,.89,.92])
    paving(g,[a[2],b[2],b[1],a[1]],M.stone,0x82785e,[.87,.92,.66,.69])
    paving(g,[a[3],b[3],b[2],a[2]],M.stone,tint(c,.95+.06*sin(.6*i)),[.8,.88,1,.93],1.39)
    paving(g,[a[4],b[4],b[3],a[3]],M.stone,c,[.48,.6,.81,.86],1.39)
  }
  g.w.detail(2,()=>{
    split(g,r,-.22,.157,-.53,.526,11,.0049)
    split(g,r,-.097,.08,-1.95,.286,8,.0026)
    split(g,r,-.203,.151,1.73,.177,4,.0032)
    split(g,r,.217,.321,-1.73,.127,4,.0037)
    for(let i=0;i<46;i++){
      const a=r(-PI,PI),v=.37*Math.sqrt(r()),u=r(.002,.012)
      spot(g,v*cos(a),.0146,v*sin(a),1.48*u,u,r()<.58?0x665f52:0xab9d82,r(.22,.9),r(.69,1.1))
    }
    // Damp joints catch moss along the wall side. A few short dark radial
    // joints are the last readable traces of the cut stones under the pour.
    for(let j of [1,5,9,12,17,20,24,30,34]){
      const [,,p,q]=arc[j],k=.0035
      const a=j*TAU/count,x=k*sin(a),z=-k*cos(a)
      g.face([p[0]-x,.0157,p[2]-z],[p[0]+x,.0157,p[2]+z],[q[0]+x,.0117,q[2]+z],[q[0]-x,.0117,q[2]-z],M.stone,0x574f3e,.77)
    }
  })
}

// The two old reminders left over the tap. The last coordinate of each
// control point is the changing broadside of the brush, in hundredths.
const turnOff=[
  [
    [[24,8,3],[32,13,9],[36,21,5],[36,23,1]],
    [[68,3,5],[69,9,8],[60,20,4],[57,23,1]],
    [[15,32,5],[22,33,8],[48,30,7],[77,27,5],[84,30,1]],
    [[6,57,4],[16,58,8],[47,54,7],[80,51,6],[93,54,3]],
    [[49,29,7],[48,46,8],[45,57,9],[40,68,8],[29,80,7],[11,91,1]],
    [[49,55,3],[63,70,7],[77,82,10],[85,86,11],[96,88,1]]
  ],
  [
    [[13,10,5],[14,16,7],[13,33,4]],
    [[30,4,6],[30,22,7],[29,39,3]],
    [[42,13,5],[47,14,7],[79,8,7],[82,11,6],[70,25,6],[58,33,5],[38,40,1]],
    [[50,17,2],[63,25,7],[77,31,8],[95,34,1]],
    [[49,36,7],[42,44,6],[31,52,6],[31,54,7],[56,51,3]],
    [[67,41,6],[57,51,7],[31,66,5],[23,68,8],[53,65,5],[76,62,3]],
    [[70,55,3],[79,61,7],[83,69,4]],
    [[52,65,6],[52,79,8],[51,93,6],[40,88,1]],
    [[31,74,6],[25,79,7],[10,88,1]],
    [[68,73,3],[80,80,8],[86,88,2]]
  ]
]
function reminder(f,r){
  for(let i=0;i<2;i++){
    const s=i?.00127:.00131,baseX=.63+i*.179,baseY=1.109+i*.006
    const ink=i?0x8d3928:0x913927
    for(const stroke of turnOff[i]){
      const col=tint(ink,r(.9,1.13))
      const z=-.0295+r(-.0004,0)
      const data=stroke.map(([x,y,w])=>[baseX+s*(x+.044*(50-y)),baseY-y*s,w*s*.54])
      const edge=(j,side)=>{
        const a=data[max(0,j-1)],b=data[min(data.length-1,j+1)]
        const [x,y,w]=data[j],dx=b[0]-a[0],dy=b[1]-a[1]
        const t=side*w/hypot(dx,dy)
        return [x-t*dy,y+t*dx,z]
      }
      for(let j=1;j<data.length;j++)
        f.face(edge(j-1,-1),edge(j-1,1),edge(j,1),edge(j,-1),M.concrete,col,.96)
    }
  }
}
function baseWall(f,r){
  // Taper the exposed brickwork at both ends, with a broken mortar edge.
  const spans=[[-1.27,.023],[-1.129,.115],[-.996,.091],[-.883,.158],[-.747,.145],
    [-.654,.223],[-.481,.249],[-.448,.298],[-.262,.279],[-.183,.235],
    [-.02,.314],[.077,.272],[.214,.386],[.384,.34],[.55,.492],
    [.713,.479],[.947,.421],[1.065,.311],[1.165,.273],[1.282,.049]]
  for(let j=1;j<spans.length;j++){
    const [x,h]=spans[j-1],[u,k]=spans[j]
    f.face([x,.001,-.003],[u,.001,-.003],[u,k,-.003],[x,h,-.003],
      M.brick,0x995d3f,[.51,.53,.92,.93],[x/2.35,.157,(u-x)/2.35,k/2.35])
    const a=h*r(.23,.75),b=k*r(.24,.88)
    f.face([x,0,-.006],[u,0,-.006],[u,b,-.006],[x,a,-.006],M.concrete,
      tint(0x827c67,r(.95,1.19)),[.45,.57,.82,.89])
  }
  const bed=[[.471,.275],[.513,1.062],[.539,1.127],[.625,1.15],
    [.794,1.148],[.832,1.158],[1.094,1.145],[1.114,.952],[1.096,.517],
    [1.131,.127],[.616,.154]]
  for(let i=0;i<bed.length;i++){
    const [x,y]=bed[i],[u,v]=bed[(i+1)%bed.length],p=[.803,.641,-.01]
    f.face([u,v,-.01],[x,y,-.01],p,p,M.concrete,0x928976,[.95,.92,.8,.8])
  }
  f.box(.808,.752,-.015,.544,.763,.012,M.concrete,0x827c6f,.96,1)
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const x=.627+i*.181,y=.469+j*.19
    const c=tint(j<2?0xb4b29b:0xccc8b2,r(.91,1.06))
    f.panel(x,y,-.023,.178,.187,M.concrete,c,[.82,.89,1,.94],[r(),r(),.133,.14])
    f.panel(x,y+.092,-.0235,.176,.002,M.glass,c,1.07)
  }
  f.w.detail(2,()=>{
    reminder(f,r)
    for(let i=0;i<21;i++){
      const x=r(.66,.866),h=r(.45,.854),w=r(.001,.008),k=max(.384,h-r(.03,.26))
      f.face([x,k,-.0259],[x+w*.44,k+.002,-.0259],[x+w,h,-.0259],[x,h-.006,-.0259],M.concrete,i%4?0x8e8267:0x6e7759,[1,.86,.7,.66])
    }
    for(let i=0;i<36;i++){
      const x=r(-1.09,1.214),y=r(.009,.069),a=r(.007,.043)
      f.face([x-a,.004,-.012],[x+a,.007,-.012],[x+a*.3,y,-.012],[x-a*.8,y*.81,-.012],M.stone,tint(0x687040,r(.63,1.18)))
    }
    // New pinnae in the dampest cracks. Offset the vein to avoid symmetry.
    for(const x of [-.809,-.767,.289,.343]){
      const h=r(.068,.116),lean=r(-.039,.036)
      const point=(t,d=0)=>[x+lean*t+d,.011+h*t,-.013-.009*t]
      f.face(point(0,-.0016),point(0,.0016),point(1,.0008),point(1,-.0008),M.detail,0x757737)
      for(let i=1;i<6;i++){
        const t=i/6,side=i%2?1:-1,w=side*h*r(.15,.4)
        const p=point(t),u=point(t+.08,w*.52),v=point(t+.24,w),a=point(t+.22,w*.55)
        u[2]-=.004;v[2]-=.006
        f.face(p,u,v,a,M.detail,tint(0x66733a,r(.79,1.29)),[.57,.68,1,1])
      }
    }
    // Chipped ends of the glaze and a fine crazing line.
    for(const [x,y,s] of [[.538,.56,1],[.719,.754,-1],[1.077,.94,-1],[.901,.943,1]]){
      f.face([x,y,-.026],[x+s*.026,y,-.026],[x+s*.01,y-.008,-.026],[x,y-.028,-.026],M.stone,0x766953)
      f.face([x,y-.028,-.0264],[x+s*.01,y-.008,-.0264],[x+s*.022,y-.022,-.0264],[x+s*.017,y-.019,-.0264],M.stone,0x746049)
    }
  })
}

function tap(f){
  const q=f.child(.767,0,0),rod=(from,to,r,c,n=8,end=r,cap=false,m=M.metal)=>q.bar(from,to,r,m,c,n,end,cap)
  const pipe=(a,b,d,c,m=M.metal)=>rod([0,a,-.067],[0,b,-.067],d,c,9,d,false,m)
  pipe(0,.802,.0205,0x615947)
  for(let y of [.063,.359,.731]){
    pipe(y,y+.047,.029,0x6f5640)
    pipe(y+.015,y+.022,.032,iron)
  }
  for(let y of [.225,.648]){
    q.box(0,y,-.04,.126,.034,.037,M.metal,ferric,.86,1)
    q.box(0,y,-.077,.073,.026,.048,M.metal,iron,.91,1)
    q.w.detail(2,()=>{
      for(let s of [-1,1])rod([s*.052,y,-.057],[s*.052,y,-.066],.008,zinc,6,.007,1)
    })
  }
  // Elbow, union nut, stopcock, shoulder and downturned spout.
  const line=(z,a,d,c,e=d,n=9)=>rod([0,.8,z],[0,.8,a],d,c,n,e)
  line(-.04,-.106,.031,iron)
  line(-.096,-.121,.023,verdigris)
  line(-.117,-.143,.032,0x89734c,.032,6)
  line(-.14,-.178,.021,brass,.029)
  line(-.175,-.214,.029,0x926e3c,.019)
  line(-.211,-.249,.018,0x9f8454,.017)
  rod([0,.8,-.246],[0,.789,-.269],.017,brass,8,.015)
  rod([0,.791,-.268],[0,.759,-.272],.014,verdigris,8,.014)
  rod([0,.771,-.27],[0,.75,-.272],.017,0xab9264,8,.018,1)
  rod([0,.751,-.272],[0,.748,-.272],.012,joint,8,.012,1)
  rod([0,.784,-.176],[0,.839,-.176],.026,0xa48954,8,.019)
  rod([0,.838,-.176],[0,.851,-.176],.023,brass,6,.023,1)
  rod([0,.851,-.176],[0,.875,-.176],.009,zinc,6)
  rod([-.053,.878,-.188],[.053,.878,-.164],.011,0x815e44,8,.011,true)
  for(const s of [-1,1])rod([s*.044,.874,-.176+s*.01],[s*.057,.885,-.176+s*.013],.013,brass,6,.009,1)
  q.w.detail(2,()=>{
    rod([0,.872,-.176],[0,.893,-.176],.012,iron,6,.008,1)
    q.panel(0,.893,-.182,.007,.003,M.glass,zinc)
    for(let j=0;j<3;j++)line(-.101-.005*j,-.102-.005*j,.024,j%2?0x665a47:0x8f977b,.024,7)
    rod([0,.75,-.273],[.001,.741,-.273],.0027,0xacb6a8,5,.004,1, M.glass)
  })
}

function bucket(f,r){
  const q=f.child(.75,.015,-.312,-.29),n=18
  const metal=0x7e8780
  const dents=Array.from({length:n},()=>r(-.004,.004))
  const ring=(i,x,h)=>{
    const a=i*TAU/n,d=x+dents[i%n]*h*3-.007*max(0,cos(a+.82))**20
    return [d*cos(a),h,d*sin(a)]
  }
  const skin=(a,b,h,k,col,t,u,mat=M.metal)=>{
    for(let i=0;i<n;i++){
      const p=ring(i,a,h),v=ring(i+1,a,h),s=ring(i+1,b,k),e=ring(i,b,k)
      q.face(p,v,s,e,mat,col,[t,t,u,u],[i/n,h*1.6,1/n,(k-h)*1.6])
    }
  }
  skin(.134,.135,0,.018,iron,.44,.75)
  skin(.132,.177,.011,.312,metal,.66,1)
  skin(.177,.176,.309,.321,zinc,.92,1.1)
  skin(.176,.169,.321,.322,0xbab6a3,1.11,1)
  skin(.169,.128,.322,.014,0x61675c,1,.31)
  q.bar([0,.151,0],[0,.154,0],.149,M.glass,0x65716a,n,.149,1)
  // The bent bail rests low on the near side. Two authentic rolled lugs
  // fasten it to the bucket, with an oiled wood sleeve on the wire handle.
  for(let s of [-1,1]){
    q.box(.176*s,.284,0,.015,.071,.039,M.metal,iron)
    q.bar([s*.172,.29,0],[s*.19,.29,0],.012,M.metal,zinc,7,.01,1)
  }
  const bail=t=>[.187*cos(t),.291-.057*sin(t),-.187*sin(t)]
  for(let j=0;j<12;j++){
    const t=j*PI/12,k=t+PI/12,mid=j===5||j===6
    q.bar(bail(t),bail(k),mid?.011:.0036,mid?M.wood:M.metal,mid?0x705136:iron,mid?7:4)
  }
  q.w.detail(2,()=>{
    for(let h of [.076,.229]){
      const a=.132+(h-.011)*.15
      skin(a-.001,a+.004,h-.005,h,0x9f9f8d,.77,1.13)
      skin(a+.004,a,h,h+.004,0x797767,1,.68)
    }
    // Shadow caught in a wet crescent around the foot. The old mineral
    // trace extends a little beyond the fresh spill on the street side.
    const edge=[]
    for(let i=0;i<n;i++){
      const a=i*TAU/n,t=r(.178,.231)-.026*sin(a)
      edge.push([[.12*cos(a),.0031,.12*sin(a)],
        [.16*cos(a),.0031,.16*sin(a)],[t*cos(a),.0031,t*sin(a)]])
    }
    for(let i=0;i<n;i++){
      const a=edge[i],b=edge[(i+1)%n]
      paving(q,[a[1],b[1],b[0],a[0]],M.stone,0x696554,[.82,.86,.38,.38],1.3)
      paving(q,[a[2],b[2],b[1],a[1]],M.stone,0x797465,[1,.95,.75,.78],1.3)
    }
    for(let i=0;i<16;i++){
      const a=r(-PI,.34),t=r(.222,.295),s=r(.003,.013)
      const dot=(x,z)=>[t*cos(a)+s*x,.0035,t*sin(a)+s*z]
      q.face(dot(-.81,-.29),dot(-.46,-.66),dot(.39,-.73),dot(.95,.18),M.stone,0x706552,.83)
      q.face(dot(-.81,-.29),dot(.95,.18),dot(.45,.62),dot(-.7,.48),M.stone,0x706552,.92)
    }
    // The vertical folded lap seam and a pair of dark, battered rivets.
    const seam=q.child(0,0,0,.97)
    seam.face([-.006,.018,-.134],[.004,.018,-.134],[.004,.311,-.179],[-.006,.311,-.179],M.metal,0x74786d,[.68,.73,1,.97])
    for(let y of [.046,.271]){
      const z=-.133-y*.153
      seam.bar([0,y,z],[0,y,z-.0034],.005,M.metal,iron,5,.004,1)
    }
    // The zinc fails first around the foot. Interpolate both creased
    // edges of each facet to keep every little flake on the dented skin.
    for(let i=0;i<19;i++){
      const k=Math.floor(r(0,n)),y=r(.026,.113),w=r(.12,.38),h=r(.003,.016),u=r(w,1-w)
      const speck=(a,b)=>{
        const z=y+b*h
        const edge=j=>{
          const p=ring(j,.132,.011),q=ring(j,.177,.312)
          return [0,2].map(m=>mix(p[m],q[m],(z-.011)/.301))
        }
        const x=edge(k),v=edge(k+1)
        const t=u+w*a
        return [1.006*mix(x[0],v[0],t),z,1.006*mix(x[1],v[1],t)]
      }
      const c=tint(ferric,r(.69,1.21))
      q.face(speck(-1,-.21),speck(.27,-.5),speck(.56,.15),speck(-.81,.28),M.metal,c,.84)
      q.face(speck(-.81,.28),speck(.56,.15),speck(.13,.76),speck(-.34,.89),M.metal,c,.93)
      if(i%2)q.face(speck(.76,.43),speck(.92,.51),speck(.96,.91),speck(.72,.75),M.metal,c,.74)
    }
  })
}

function landing(f,r){
  const colors=[0x847b6a,0x7e7c6e,0x736e5e,0x908570]
  f.floor(.065,.006,-.411,2.43,.807,M.concrete,0x817764,[1,.96,.82,.86])
  flag(f,r,-1.137,-.296,.523,.289,.011,colors[0])
  flag(f,r,-.609,-.293,.494,.289,.012,colors[1])
  flag(f,r,-.112,-.289,.452,.284,.011,colors[3])
  flag(f,r,.346,-.297,.741,.289,.009,colors[2])
  flag(f,r,1.092,-.296,.184,.289,.01,colors[1])
  flag(f,r,-1.145,-.796,.252,.49,.009,colors[2])
  flag(f,r,.298,-.812,.975,.505,.01,colors[0])
  f.floor(.066,.007,-.808,2.43,.021,M.concrete,0x777160)
  f.w.detail(2,()=>{
    for(let i=0;i<39;i++){
      const x=r(-1.11,1.208),z=r(-.092,-.018)
      spot(f,x,.021,z,r(.009,.044),r(.009,.017),tint(0x4d5434,r(.59,1.28)),r(.4,1),.79)
    }
  })
}

export default function well(f,seed=162){
  const r=rng((seed|0)^0x7d5ac61)
  // The old well can be crossed on foot. Block only the tap and pail.
  f.barrier(.76,-.26,.426,.52)
  landing(f,r)
  scar(f,r)
  baseWall(f,r)
  tap(f)
  bucket(f,r)
}
