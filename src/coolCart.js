// A handcart on a converted cycle axle. Local origin at ground, front -z.
// The 1.50 x .72 m solid shares the exact extents of the counter and handle.
// Place coolService in the stock world at the same local frame as coolCart.
// Regenerate for changes in c.index, floor(c.hour*2), c.temp > 22 or open.
import { M, TAU, PI, cos, sin, rng, tint, floor, max, clamp } from './math.js'

const top=.875, milk=0xe8e1c8, blue=0x294275, teal=0x427770, rust=0x744635
const iron=0x47423b, pewter=0x918f80, nickel=0xbbb8aa, rubber=0x302e2c
const pans=[[-.211,-.078],[.204,-.083]]
const bucket=[-.566,.027], syrup=[.535,-.056]

// Revolved profile. A point is [radius, height, colour of incoming band,
// material, shade]. Reversing a profile makes the inside wall of a vessel.
function lathe(f,profile,n=16){
  const rows=profile.map(([r,y])=>Array.from({length:n},(_,i)=>f.at(r*cos(TAU*i/n),y,r*sin(TAU*i/n))))
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j], [,y,col,mat=M.plain,shade=1]=profile[j]
    const prev=profile[j-1][4]??1
    const dr=profile[j][0]-profile[j-1][0],dy=y-profile[j-1][1],len=Math.hypot(dr,dy)
    const normals=Array.from({length:n},(_,i)=>f.dir([dy*cos(TAU*i/n)/len,-dr/len,dy*sin(TAU*i/n)/len]))
    for(let i=0;i<n;i++){
      const k=(i+1)%n
      // Use the clean portion of the steel sheet on food-contact surfaces.
      const uv=mat===M.metal?[.49+.50*i/n,.313+profile[j-1][1]*.65,.50/n,dy*.65]:[i/n,profile[j-1][1],1/n,dy]
      f.w.emit(a[i],a[k],b[k],b[i],mat,col,[prev,prev,shade,shade],uv,
        [normals[i],normals[k],normals[k],normals[i]])
    }
  }
}
function shadow(f,r){
  lathe(f,[[r*.90,.001,0,0,.45],[r*1.115,.001,0xa4a49c,M.metal,.925]],12)
}

// The tyre flattens a little at the stone. The rim is laced to two separate
// hub flanges, with the spokes alternating in direction on each side.
function wheel(f,s){
  const n=24
  const point=(i,r,z)=>[r*cos(TAU*i/n),max(-.234,r*sin(TAU*i/n)),z*s]
  const belt=[
    [.19,-.011],[.207,-.014,0x81786a],[.231,-.017,0x423e39],
    [.236,-.009,rubber],[.236,.01,0x44413a],[.227,.019,0x363432],
    [.206,.016,rubber],[.191,.011,0xa29178],[.19,-.011,iron]
  ]
  for(let i=0;i<n;i++){
    for(let j=1;j<belt.length;j++){
      const [r,z]=belt[j-1], [R,Z,c]=belt[j]
      f.face(point(i,r,z),point(i+1,r,z),point(i+1,R,Z),point(i,R,Z),
        j>1&&j<7?M.detail:M.metal,tint(c,.97+.076*sin(i*4.23)))
    }
  }
  f.bar([0,0,-s*.04],[0,0,.019*s],.024,M.metal,0x6c5745,8,.021,1)
  f.w.detail(2,()=>{
    f.bar([0,0,.018*s],[0,0,.03*s],.015,M.metal,pewter,6,.014,1)
    f.bar([0,0,.03*s],[0,0,.036*s],.008,M.metal,rust,6,.007,1)
    for(let i=0;i<n;i++){
      const j=(i%2?1:-1),q=(i%4<2?1:-1)
      f.bar(point(i+q*4,.021,j*.012),point(i,.193,j*.005),.00155,M.metal,i%5?0x9b9383:0x6d5340,3)
      if(i%3===0)f.bar(point(i,.181,j*.005),point(i,.193,j*.005),.0036,M.metal,iron,5)
    }
    f.bar(point(8.4,.193,0),point(8.4,.164,0),.0045,M.plain,rubber,5)
  })
}

function carriage(f){
  f.bar([-.215,.234,-.32],[-.215,.234,.32],.021,M.metal,iron,8)
  for(const s of [-1,1]){
    wheel(f.child(-.215,.234,.318*s),s)
    for(const q of [-1,1]){
      f.bar([-.215,.234,.261*s],[-.215+q*.19,.375,.26*s],.016,M.metal,iron,5)
    }
    f.bar([.602,.38,.24*s],[.634,.016,.265*s],.021,M.metal,iron,5)
    f.bar([.39,.37,.235*s],[.622,.132,.257*s],.011,M.metal,rust,5)
    f.box(.634,.012,.265*s,.062,.024,.055,M.plain,rubber)
    f.box(-.036,.375,.258*s,1.368,.044,.038,M.metal,iron)
    f.box(-.038,.835,.319*s,1.385,.045,.039,M.metal,0x494941)
    f.bar([.622,.811,s*.267],[.734,.853,s*.267],.015,M.metal,pewter,6)
    for(const x of [-.699,.624]){
      f.box(x,.602,.275*s,.038,.47,.025,M.metal,0x40554b)
      f.bar([x,.763,.278*s],[x,.9,.306*s],.019,M.metal,iron,6)
    }
  }
  f.bar([.734,.853,-.278],[.734,.853,.278],.016,M.metal,0x584537,8,.016,true)
  f.bar([.63,.082,-.26],[.63,.082,.26],.012,M.metal,iron,5)
  f.box(-.038,.598,0,1.346,.426,.546,M.plank,0x395752)
  for(const s of [-1,1]){
    const x=s*.665-.038,g=f.child(x,.605,0,-s*PI/2)
    g.box(0,0,-.014,.527,.411,.011,M.wood,teal)
    for(let i=-2;i<=2;i++)g.panel(.1*i,0,-.021,.005,.394,M.metal,0x394940)
    for(const y of [-.165,.165])g.box(0,y,-.023,.519,.026,.013,M.metal,iron)
    g.bar([-.235,-.16,-.03],[.235,.16,-.03],.011,M.metal,0x6f6251,4)
  }
  f.box(-.039,.858,-.007,1.397,.034,.704,M.metal,pewter,1,2)
  f.floor(-.039,top,-.007,1.397,.704,M.metal,0xa4a49c,.94,[.49,.313,.50,.25])
  // Rolled lip and a narrow brass strip. The gap is for the damp rag.
  f.box(-.039,.871,-.352,1.407,.016,.016,M.metal,nickel)
  for(const [l,r] of [[-.742,.169],[.37,.664]])f.box((l+r)/2,.871,.352,r-l,.016,.016,M.metal,nickel)
  for(const s of [-1,1])f.box(-.039,.826,s*.346,1.395,.011,.011,M.metal,0x9b7753)
  for(const x of [-.734,.656])f.box(x,.871,0,.016,.016,.693,M.metal,nickel)
}

function paintwork(f){
  const random=rng(8420)
  f.box(-.037,.644,-.299,1.364,.337,.036,M.wood,teal)
  for(const y of [.495,.803])f.box(-.037,y,-.321,1.36,.018,.012,M.metal,0x384d41)
  // A pair of enamelled boards, retained with folded tabs.
  for(const [x,y,name,bg,fg] of [[-.384,.648,'凉虾',0xe2cb8e,0xa12516],[.281,.642,'凉糕',0xe6d098,0x9a2719]]){
    f.box(x,y,-.328,.644,.276,.012,M.metal,0x5e4a38)
    f.sign(x,y,-.335,.635,.265,name,bg,fg,'shop')
    f.w.detail(2,()=>{
      for(const a of [-1,1])for(const b of [-1,1]){
        const u=x+.298*a,v=y+.115*b
        f.panel(u,v,-.336,.014,.016,M.metal,rust)
        f.bar([u,v,-.336],[u,v,-.34],.005,M.metal,iron,4,.004,1)
      }
      for(let i=0;i<21;i++){
        const u=x+random(-.293,.276),v=y+(i%2?1:-1)*random(.116,.132),w=random(.004,.036)
        f.face([u,v,-.336],[u+w*.55,v-.002,-.336],[u+w,v+.002,-.336],[u+.003,v+random(.002,.008),-.336],M.metal,i%3?0x996549:0xcaba96)
      }
    })
  }
  // Two unmatched cupboard doors at the vendor's side.
  const g=f.child(-.038,.608,.28,PI)
  for(const s of [-1,1]){
    const h=g.child(.315*s,0,0)
    h.box(0,0,-.006,.618,.393,.018,M.wood,s>0?teal:0x416b64)
    h.panel(0,-.012,-.016,.54,.31,M.plank,s>0?0x36514c:0x49615c)
    for(const y of [-.136,.134]){
      h.box(s*.288,y,-.024,.086,.039,.012,M.metal,rust)
      h.box(s*.318,y,-.032,.013,.056,.01,M.metal,pewter)
    }
    h.bar([-.22*s,.109,-.018],[-.22*s,.109,-.057],.012,M.wood,iron,8,.022,1)
  }
  g.box(0,.042,-.029,.135,.021,.013,M.metal,iron)
  g.box(.019,.028,-.046,.04,.045,.022,M.metal,0x9c7747)
  f.w.detail(2,()=>{
    for(let i=0;i<38;i++){
      const x=random(-.69,.61),y=i%2 ? .854 : .491
      f.panel(x,y+random(-.006,.006),i%2?-.360:-.328,random(.003,.038),random(.001,.006),M.metal,i%3?rust:nickel)
    }
  })
}

// Reused striped oilcloth stretched across a shallow curved frame. The
// scalloped rain lip follows a different fold pattern along each long side.
function hood(f){
  const x0=-.747, x1=.715, n=36
  const xx=i=>x0+(x1-x0)*i/n
  const ridge=(x,t)=>2.056+.155*(1-t*t)+.012*x-.018*cos(x*4.7)*(1-t*t)
  const pt=(i,t)=>[xx(i),ridge(xx(i),t)+.004*sin(3*i+t),.348*t]
  for(const x of [-.697,.624]){
    for(const s of [-1,1]){
      const z=s*.303
      f.bar([x,.873,z],[x,ridge(x,z/.348)-.019,z],.011,M.metal,0x746e5e,7)
      f.bar([x,.873,z],[x,.984,z],.017,M.metal,iron,6)
      f.bar([x,1.895,z],[x,2.187,.083*s],.008,M.metal,iron,5)
      f.w.detail(2,()=>{
        for(const y of [1.098,1.89,1.916])f.bar([x,y,z],[x,y+.014,z],.014,M.cloth,0x825a38,5)
      })
    }
    for(let k=-3;k<3;k++){
      const p=j=>[x,ridge(x,j/3)-.009,.348*j/3]
      f.bar(p(k),p(k+1),.009,M.metal,iron,5)
    }
  }
  for(const s of [-1,1])f.bar([x0,2.042,.339*s],[x1,2.061,.339*s],.008,M.metal,iron,6)
  for(let i=0;i<n;i++){
    const col=tint(floor(i/4)%2?0xd7bd99:0x944535,.925+.05*sin(i*1.4)+.04*cos(i))
    for(let j=-3;j<3;j++){
      const a=j/3,b=(j+1)/3
      f.face(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),M.cloth,col,[.91,1,.98,.9])
    }
    for(const s of [-1,1]){
      const hem=(k,dh)=>[xx(k),ridge(xx(k),s)-(s<0 ? .113 : .082)-.016*cos(k*PI/2-PI)+.01*sin(k*.51+s)+dh,
        s*(.347+.011*sin(k*2.63+s))]
      f.face(hem(i,0),hem(i+1,0),pt(i+1,s),pt(i,s),M.cloth,col,[.92,1,.96,.85])
      f.w.detail(2,()=>f.face(hem(i,-.008),hem(i+1,-.008),hem(i+1,0),hem(i,0),M.cloth,0x864b32))
    }
  }
  f.w.detail(2,()=>{
    // An old canvas repair and two rows of uneven hand-sewn stitches.
    const patch=(k,v)=>[.226+k*.091,1.989+v*.035+k*.009,-.3595]
    f.face(patch(-1,-1),patch(1,-1.08),patch(.91,.97),patch(-1.09,1),M.cloth,0xa38a67)
    for(let i=0;i<9;i++)for(const v of [-1,1]){
      const [x,y]=patch(i*.2-.85,.89*v)
      f.panel(x,y+.002*sin(i*7.1),-.36,.011,.0019,M.cloth,0x503f2c)
    }
    for(const x of [-.696,.624]){
      f.bar([x,2.021,-.35],[x,2.021,-.359],.012,M.metal,0xa08c60,7,.011,1)
      f.panel(x,2.021,-.36,.01,.011,M.plain,iron)
      f.wire([x,2.021,-.358],[x,1.898,-.307],.011,.002,0xb99d73,4)
      f.wire([x+.002,1.895,-.313],[x+.036,1.819,-.315],.031,.0025,0x91714b,4)
    }
  })
  for(const i of [0,n])for(let j=-3;j<3;j++){
    const edge=k=>[xx(i),2.049+.012*xx(i),.348*k/3]
    f.face(edge(j),edge(j+1),pt(i,j/3+1/3),pt(i,j/3),M.cloth,i?0x903f32:0x923c31)
  }
}

// Slightly flared sheet-steel basins with a rolled blue edge. The flowers
// follow the actual cone rather than sitting on a flat sticker.
function basin(f,flowerAngle){
  shadow(f,.124)
  lathe(f,[[.117,0,0,0,.55],[.121,.011,blue],[.139,.024,milk],[.181,.122,milk],
    [.192,.129,milk,M.metal],[.194,.135,blue],[.191,.14,0x405faa,M.metal],[.181,.137,blue],
    [.175,.125,milk],[.136,.029,0xd3cbbb,M.plain,.65],[0,.029,0xc3c0ae]],20)
  f.w.detail(2,()=>{
    const point=(x,y)=>{
      const r=.141+(y-.024)*.429
      return [r*sin(x/r+flowerAngle),y,-r*cos(x/r+flowerAngle)]
    }
    const petal=(x,y,a,w,l,col)=>{
      let p=(dx,dy)=>point(x+dx*cos(a)+dy*sin(a),y+dy*cos(a)-dx*sin(a))
      f.face(p(0,0),p(w,l*.58),p(w*.26,l),p(-w,l*.6),M.cloth,col)
    }
    for(let i=0;i<8;i++)petal(0,.087,TAU*i/8,.008,.026,i%2?0xb02a1c:0xcc4937)
    for(const s of [-1,1]){
      petal(0,.057,1.51*s,.009,.049,0x4b806b)
      petal(s*.039,.059,.65*s,.009,.035,0x397868)
    }
  })
}
function iceBin(f){
  shadow(f,.131)
  lathe(f,[[.127,0,0,0,.58],[.136,.015,iron],[.136,.031,0x365555],[.14,.048,0x799487],
    [.14,.237,0x71978d,M.cloth],[.144,.243,0x52766e],[.144,.263,0x32595a],
    [.147,.267,nickel],[.146,.277,pewter],[.127,.278,milk],[.126,.206,0x83928d,M.plain,.68],[0,.206,0x6f8179]],16)
  for(const s of [-1,1]){
    f.box(.142*s,.222,0,.014,.046,.024,M.metal,iron)
    f.bar([s*.15,.223,0],[s*.148,.254,-.116],.004,M.metal,pewter,5)
    f.bar([s*.148,.254,-.116],[s*.082,.257,-.155],.004,M.metal,pewter,5)
    f.bar([s*.082,.257,-.155],[0,.256,-.165],.008,M.wood,0x724a33,7)
  }
  f.w.detail(2,()=>{
    for(let i=0;i<16;i++){
      const a=i*TAU/16,x=.14*cos(a),z=.14*sin(a)
      f.bar([x,.053,z],[x,.233,z],.0022,M.plain,0x42635e,3)
    }
    f.panel(0,.149,-.141,.052,.035,M.metal,0x803b2c)
    f.panel(0,.15,-.142,.043,.024,M.metal,0xba885a)
  })
}
function sugarJar(f){
  shadow(f,.086)
  lathe(f,[[.079,0,0,0,.58],[.087,.011,0x513b23],[.094,.024,0x753517],[.094,.115,0x8e3717],
    [.093,.134,0x562512],[.086,.151,0xa76429],[.075,.161,0xbb8c59],[.075,.17,pewter],
    [.078,.174,0x9e804b],[.078,.18,nickel],[.071,.183,0xaf9165],[.07,.156,0x733116],[.086,.12,0x6e3116],
    [0,.12,0x281510]],14)
  f.w.detail(2,()=>{
    const g=f.child(0,0,0,.42)
    g.panel(0,.069,-.0944,.012,.085,M.metal,0xb57339)
    g.panel(.012,.063,-.0941,.003,.067,M.metal,0xd89551)
    for(let i=0;i<3;i++){
      const a=f.child(0,0,0,i*.123-.3)
      a.bar([0,.158,-.08],[0,.133,-.094],.003,M.plain,0x6a250e,4,.002)
      a.bar([0,.133,-.094],[0,.112-.017*i,-.094],.002,M.plain,0x5b210e,4,.004)
    }
  })
}
function rag(f){
  // Damp terrycloth hanging over the back edge, stitched hem on both ends.
  const p=(i,k)=>{
    const t=cos(i*1.84)
    const x=(i-7)*.013
    if(k===0)return [x,.0017+.001*t,.157+.003*sin(i)]
    if(k===1)return [x,.003+.002*t,.344]
    return [x,k===2?-.012:-.143+.014*sin(i*.31),.356+.003*t]
  }
  for(let i=0;i<14;i++){
    const c=i===1||i===3||i===12?0x436269:0xd9c2a0
    for(let k=0;k<3;k++)f.face(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),M.cloth,tint(c,.89+.12*cos(i*1.72)))
  }
}
function ticket(f){
  // Price slip hanging from a spring clip.
  f.bar([-.702,1.389,-.31],[-.545,1.389,-.31],.0035,M.metal,iron,5)
  f.box(-.614,1.324,-.313,.15,.111,.003,M.plank,0xb6956c)
  f.sign(-.614,1.325,-.316,.144,.107,'1元',0xdec18e,0x34302a,'chalk')
  f.box(-.621,1.38,-.319,.021,.036,.013,M.wood,0x906038)
  f.box(-.621,1.38,-.327,.023,.006,.005,M.metal,iron)
  f.face([-.554,1.272,-.317],[-.542,1.277,-.317],[-.542,1.286,-.317],[-.55,1.282,-.324],M.cloth,0xe1c79b)
}

// Static geometry. Call exactly once on the main world, before letters().
export function coolCart(f){
  f.barrier(0,0,1.5,.72)
  carriage(f)
  paintwork(f)
  hood(f)
  f.w.detail(1,()=>{
    ticket(f)
    const t=f.child(0,top,0)
    for(const [x,z] of pans)basin(t.child(x,0,z),x<0 ? .076 : -.234)
    iceBin(t.child(bucket[0],0,bucket[1]))
    sugarJar(t.child(syrup[0],0,syrup[1]))
    rag(t.child(.269,0,0))
  })
}

function lid(f,y,r,red=false){
  const c=red?0x963524:0x9a9989
  const m=red?M.plain:M.metal
  lathe(f,[[r*.98,y],[r,y+.005,red?0x713221:iron],[r*.98,y+.014,c,m],
    [r*.82,y+.029,red?0xb44731:nickel,m],[r*.73,y+.03,c,m],[0,y+.04,c,m]],r>.16?16:12)
  f.box(0,y+.046,0,.031,.022,.022,M.plain,iron)
  f.box(0,y+.061,0,.082,.017,.029,M.wood,0x68462d)
}
function spoon(f,y,rim,seat,reach){
  // A ladle leans on the rim. Recompute its angle as the level drops.
  const g=f.child(0,y,0)
  lathe(g,[[.008,-.021],[.031,-.008,pewter],[.037,.004,nickel,M.metal],[.034,.008,0xe1deca],[0,-.008,0x89867a,M.metal]],10)
  const grip=seat+.014,at=t=>[0,.003+(t-.032)*(rim+.002-y)/(seat-.032),t]
  g.bar(at(.032),at(grip),.005,M.metal,nickel,5)
  g.bar(at(grip),at(reach),.008,M.wood,0x974f2d,6,.011,1)
}
function bowl(f){
  lathe(f,[[.038,0,0,0,.52],[.041,.011,blue],[.064,.027,milk],[.078,.064,milk],
    [.078,.068,blue],[.073,.068,blue],[.055,.022,milk],[0,.019,0xbebca9]],12)
}
function ice(f,r,hot){
  lathe(f,[[.127,.254],[0,.254,0x9caeaa,M.glass]],18)
  f.w.detail(2,()=>{
    for(let i=0;i<(hot?23:11);i++){
      const a=2.4*i,d=.1*Math.sqrt(i/23)
      const g=f.child(d*cos(a),.249,d*sin(a),r(-3,3))
      const w=r(.012,.025),h=r(.013,.036)
      const p=[[-w,h,-w*.83],[w,h*.78,-w],[w*.84,h*.58,w],[-w*.76,h*.82,w]]
      const c=[.21*w,h*.942,-.15*w],iceColour=i%3?0xc4d8d9:0xaec8cc
      g.face(p[0],p[1],p[2],c,M.glass,iceColour)
      g.face(p[2],p[3],p[0],c,M.glass,tint(iceColour,.94))
      for(let k=0;k<4;k++){
        const v=p[k],u=p[(k+1)%4]
        g.face([v[0],0,v[2]],[u[0],0,u[2]],u,v,M.glass,k%2?0xa4b3ac:0xc1d0c5,[.63,.74,1,.94])
      }
    }
  })
}
// Rice slurry dripped through a colander makes plump white comma shapes.
// The blunt head fades under the syrup on one end, the tail on the other.
function liangxia(f,r,y,radius,count){
  for(let i=0;i<count;i++){
    const dist=(radius-.018)*Math.sqrt((i+r())/count),a=2.39996*i+r(-.17,.17)
    const g=f.child(cos(a)*dist,y,sin(a)*dist,r(0,TAU))
    const L=r(.019,.039),w=r(.0028,.0048),bend=r(-.009,.009),h=r(.0012,.0046)
    const p=(t,s)=>[(t-.5)*L,h*sin(PI*t)-.00018,s*w*(.08+2.68*(1-t)*Math.sqrt(t))+bend*t*t]
    const col=tint(i%4?0xffedc0:0xe4bf7f,r(.88,1))
    const strip=[0,.20,.55,1]
    for(let k=0;k<3;k++){
      const u=strip[k],v=strip[k+1]
      g.face(p(u,-1),p(v,-1),p(v,1),p(u,1),M.plain,col,[.94,1,1,.8])
    }
  }
}
// Glossy pool with a shaded meniscus against the rim.
function glaze(f,r,y,c,n){
  lathe(f,[[r,y+.0018,0,0,.61],[r*.914,y,c,M.metal],[0,y,c,M.metal]],n)
}

// Rice cakes are tipped out of a small mould. The served portion on the
// counter has a spoonful of darker caramel spreading across its middle.
function lianggao(f,s,served=false){
  const h=.041*s
  lathe(f,[[.061*s,0,0,0,.68],[.063*s,h*.39,0xe8cd9f],[.054*s,h*.84,0xf0e6ca],
    [.043*s,h,0xfbedcb],[0,h*1.076,0xf9ecd1]],14)
  if(!served)return
  const p=(k,d)=>{
    const a=k*TAU/16
    const r=s*(.027+.008*cos(a*3)+.003*sin(a*5))*d
    return [r*cos(a),h*(1.076-.076*r/(.043*s))+.00082,r*sin(a)]
  }
  for(let k=0;k<16;k++)f.face(p(k,1),p(k+1,1),p(k+1,0),p(k,0),M.metal,k%5?0x973b12:0x983b14,1,[.54,.4,.01,.01])
  for(const a of [.15,2.17,3.95]){
    const g=f.child(0,0,0,a)
    const stream=[[.022,1.063],[.043,1.026],[.055,.88],[.064,.4],[.063,0]]
    for(let i=0;i<4;i++){
      const point=(j,d)=>[stream[j][0]*s,stream[j][1]*h,.002*cos(2*j)+d*(.007-.001*j)]
      g.face(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),M.plain,0x963a13)
    }
  }
}

// A fine scatter of crushed peanuts and caramel beads on the two sample
// portions. Each lies directly on its respective liquid or moulded surface.
function topping(f,r,y,cake){
  for(let i=0;i<(cake?15:12);i++){
    const a=r(0,TAU),d=r(.001,cake ? .023 : .048)
    const g=f.child(d*cos(a),y-(cake ? .072*d : 0),d*sin(a),r(0,TAU))
    const w=r(.0014,.003),h=w*.58
    const col=i%4===0?0x8e4419:i%3?0xe1b450:0xd2954e
    g.face([-w,0,-h],[w,h*.42,-h],[w,h,h],[-w,h*.7,h],M.plain,col)
  }
}

function supplies(t,r,count){
  // Foam takeaway boxes, a stack of bowls, cutlery and a couple of samples.
  const b=t.child(-.518,0,.255,-.052)
  for(let i=0;i<count;i++){
    const g=b.child(r(-.005,.005),.018*i,0,r(-.032,.032))
    g.box(0,.016,0,.194,.032,.115,M.cloth,0xe2dfc8)
    g.box(0,.033,0,.204,.005,.126,M.plain,0xf8f5e6)
  }
  const stack=t.child(-.206,0,.222)
  shadow(stack,.044)
  for(let j=0;j<count;j++){
    const y=j*.022
    if(j===count-1)bowl(stack.child(0,y,0))
    else lathe(stack,[[.043,y],[.077,y+.056,milk],[.077,y+.063,blue],[.058,y+.063,milk]],12)
  }
  const jar=t.child(.512,0,.211)
  shadow(jar,.047)
  lathe(jar,[[.046,0],[.054,.124,0xb66547],[.056,.129,0xe2b361],[.049,.133,0xdcc184],[.046,.096,iron],[0,.096,0x302725]],12)
  for(let i=0;i<8;i++){
    const a=i*2.4,d=r(.036,.064),x=d*cos(a),z=d*sin(a)
    jar.bar([x*.3,.095,z*.3],[x,r(.185,.217),z],.003,M.plain,i%3?milk:0xad7352,4,.006,1)
  }
  const left=t.child(-.544,0,-.236),right=t.child(.519,0,-.247)
  for(const g of [left,right]){
    shadow(g,.044)
    bowl(g)
    glaze(g,.069,.053,0x9c4317,12)
  }
  lianggao(right.child(0,.053,0,-.58),.84,true)
  liangxia(left,r,.053,.065,29)
  t.w.detail(2,()=>{
    topping(right,r,.09135,true)
    topping(left,r,.054,false)
  })
}

// New inventory only. The frame matches coolCart including elevation and
// angle. No text, lamps, solids, state mutation or calls to world.random.
export function coolService(f,c,open){
  f.w.detail(1,()=>serve(f,c,open))
}
function serve(f,c,open){
  const t=f.child(0,top,0)
  const a=t.child(pans[0][0],0,pans[0][1]),b=t.child(pans[1][0],0,pans[1][1])
  const k=t.child(bucket[0],0,bucket[1]),j=t.child(syrup[0],0,syrup[1])
  if(!open){
    lid(a.child(0,0,0,.14),.139,.19);lid(b.child(0,0,0,-.56),.139,.19)
    lid(k,.277,.148,true);lid(j,.182,.076,true)
    return
  }
  const hour=c?.hour??13,index=c?.index??190,hot=(c?.temp??24)>22
  const slot=floor(hour*2)
  const r=rng(3185+index*739+slot*103)
  const sold=clamp((slot-20)/20),level=.12-.037*sold
  ice(k,r,hot)
  glaze(j,.079,.14,0x59210c,14)
  spoon(j.child(0,0,-.014,-.38),.144,.183,.089,.175)
  glaze(a,.174-.015*sold,level,0xc0773e,20)
  glaze(b,.167-.009*sold,.103-sold*.023,0x92441c,20)
  spoon(a.child(-.054,0,.033,-.59),level+.004,.14,.132,.234)
  spoon(b.child(0,0,0,.36),.107-sold*.023,.14,.19,.303)
  const portion=5-floor(3*sold)
  for(let i=0;i<portion;i++){
    const u=i*TAU/5+.58+(i<2?0:r(-.038,.038)),d=r(.096,.102)
    lianggao(b.child(d*cos(u),.102-sold*.023,d*sin(u),r(0,TAU)),r(.72,.801))
  }
  f.w.detail(2,()=>liangxia(a,r,level,.164-.015*sold,hot?116:81))
  supplies(t,r,6-floor(sold*4))
}
