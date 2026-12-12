// A handcart on a converted cycle axle. Local origin at ground, front -z.
// The 1.50 x .72 m solid shares the exact extents of the counter and handle.
// Place coolService in the stock world at the same local frame as coolCart.
// Regenerate for changes in c.index, floor(c.hour*2), c.temp > 22 or open.
import { M, TAU, PI, cos, sin, rng, tint, floor, max, clamp } from './math.js'
import { paving, counterBarrier } from './coldFood/paving.js'
import { cartPrint } from './coolCartPrint.js'
import { lianggao, liangxia, pool, shavedIce } from './coldFood/sweets.js'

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
  const touch=paving(f)
  const axle=[-1,1].map(s=>.234+touch(-.215,.318*s,.001,.0104))
  const hub=s=>axle[s>0?1:0]
  f.bar([-.215,hub(-1),-.32],[-.215,hub(1),.32],.021,M.metal,iron,8)
  for(const s of [-1,1]){
    wheel(f.child(-.215,hub(s),.318*s),s)
    for(const q of [-1,1]){
      f.bar([-.215,hub(s),.261*s],[-.215+q*.19,.375,.26*s],.016,M.metal,iron,5)
    }
    f.bar([.602,.38,.24*s],[.634,.016,.265*s],.021,M.metal,iron,5)
    f.bar([.39,.37,.235*s],[.622,.132,.257*s],.011,M.metal,rust,5)
    const foot=touch(.634,.265*s,.031,.0275)
    f.box(.634,.012+.5*foot,.265*s,.062,.024-foot,.055,M.plain,rubber)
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
  const rim=flowerAngle>0?blue:0x294943
  shadow(f,.124)
  lathe(f,[[.117,0,0,0,.55],[.121,.011,rim],[.139,.024,milk],[.181,.122,milk],
    [.192,.129,milk,M.glass],[.194,.135,rim],[.191,.14,flowerAngle>0?0x365c92:0x417571,M.glass],[.181,.137,rim],
    [.175,.125,milk],[.136,.029,0xd3cbbb,M.plain,.65],[0,.029,0xc3c0ae]],20)
  f.w.detail(2,()=>{
    const point=(x,y)=>{
      const r=.139+(y-.024)*(.042/.098)
      const a=x/r+flowerAngle,span=PI/10
      const surface=r*cos(span*.5)/cos((a+TAU)%span-span*.5)+.00076
      return [surface*sin(a),y,-surface*cos(a)]
    }
    const petal=(x,y,a,w,l,col)=>{
      const p=(dx,dy)=>point(x+dx*cos(a)+dy*sin(a),y+dy*cos(a)-dx*sin(a))
      const mid=p(.14*w,.53*l)
      for(const side of [-1,1]){
        const left=p(w*side,l*.56)
        f.face(p(0,0),p(w*.72*side,l*.29),left,mid,M.cloth,col)
        f.face(mid,left,p(w*.76*side,l*.81),p(w*.26,l),M.cloth,col)
      }
    }
    // Use a second pattern on the replacement bowl. Old enamel is thinnest
    // at the roll, where it is scraped by the ladle and chipped at the seams.
    const worn=rng(flowerAngle>0?1817:9840)
    for(let i=0;i<21;i++){
      const a=worn(0,TAU),d=worn(.012,.083),s=PI/10
      const point=(u,h)=>{
        const phi=a+u*d
        const radius=(.1939-.003*h)*cos(s/2)/cos(phi%s-s/2)+.00048
        return [radius*cos(phi),.135+h*.0052,radius*sin(phi)]
      }
      f.face(point(0,.08),point(.28,.65),point(1,.82),point(.61,.04),M.plain,
        i%4===0?0x6a4129:i%3?0x3f3e30:0xb8af96)
    }
    if(flowerAngle<0){
      for(const [y,b] of [[.053,.056],[.062,.064],[.098,.109]]){
        const ring=h=>.139+(h-.024)*(.042/.098)+.00038
        lathe(f,[[ring(y),y],[ring(b),b,y>.07?0x398174:0xa78a48]],20)
      }
      for(let i=-3;i<=3;i++){
        const x=.061*i
        petal(x,.082,.69,.004,.022,0x40785a)
        petal(x,.083,1.29,.005,.019,0x645d3a)
      }
      return
    }
    for(let i=0;i<8;i++)petal(0,.087,TAU*i/8,.008,.026,i%2?0xb02a1c:0xcc4937)
    for(const s of [-1,1]){
      petal(0,.057,1.51*s,.009,.049,0x4b806b)
      petal(s*.039,.059,.65*s,.009,.035,0x397868)
    }
  })
}
// The tin plate straddles the front two facets of the ice bin. The rolled
// brass rim follows the crease, as do the scratches in the enamel.
function makerPlate(f,print){
  const slope=Math.tan(PI/16)
  const point=(x,y,d=0)=>[x,y,-.1412+slope*Math.abs(x)-d]
  const r=rng(58765)
  for(const side of [-1,1]){
    const x=side<0 ? -.051 : 0,x1=x+.051
    f.face(point(x,.111),point(x1,.111),point(x1,.177),point(x,.177),
      M.sign,0xffffff,1,print('maker',side<0?0:.5,0,.5))
    for(const y of [.11,.178])
      f.bar(point(x,y),point(x1,y),.0011,M.metal,0xad894b,4)
    for(const y of [.117,.171]){
      const u=side*.045
      f.bar(point(u,y),point(u,y,.0021),.0017,M.metal,0x947444,5,.0015,1)
      f.panel(u,y,point(u,y,.0022)[2],.0022,.00052,M.plain,0x483627)
    }
  }
  for(let i=0;i<14;i++){
    const x=r(-.047,.045),y=i%2 ? .114 : .174
    f.face(point(x,y,.0006),point(x+.003,y-.0006,.0006),
      point(x+.005,y+.001,.0006),point(x+.001,y+r(.001,.0032),.0006),M.metal,i%2?0x9e8668:0xab8b56)
  }
  // Condensation trails collect below the nameplate. Each bead sits on the
  // faceted wall, with a dark wet edge and a bright reflection of the sky.
  for(let i=0;i<19;i++){
    const x=r(-.049,.048),y=r(.059,.104),w=r(.0007,.0022),h=r(.0017,.0045)
    const p=(u,v,d)=>point(x+u*w,y+v*h,d-.001)
    f.face(p(-1,0,0),p(0,-.74,.0003),p(1,.05,0),p(0,1.5,.0009),M.glass,0x3d7067)
    if(i%3===0)f.face(p(-.8,.05,.0005),p(-.35,.01,.0009),p(.1,.39,.0013),p(-.37,.51,.0013),M.plain,0xccdac3)
  }
}
function iceBin(f,print){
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
      if(i===12){
        f.bar([x,.053,z],[x,.108,z],.0022,M.plain,0x42635e,3)
        f.bar([x,.181,z],[x,.233,z],.0022,M.plain,0x42635e,3)
      }else f.bar([x,.053,z],[x,.233,z],.0022,M.plain,0x42635e,3)
    }
    makerPlate(f,print)
    // A brass ferrule at each end takes the wear from the wire bail.
    for(const s of [-1,1]){
      f.bar([s*.079,.257,-.155],[s*.085,.257,-.154],.0088,M.metal,0xa28b5d,6,.0088,1)
    }
    f.bar([-.005,.256,-.165],[.004,.256,-.165],.00855,M.cloth,0x66472b,6)
    const scratch=rng(1351)
    for(let i=0;i<21;i++){
      const angle=(i%5-2)*TAU/16
      const g=f.child(0,0,0,angle),x=scratch(-.047,-.008),y=i%2 ? .027 : .251,z=i%2 ? -.137 : -.1446
      const p=(u,v)=>[u,v,z-u*.1989]
      g.face(p(x,y),p(x+.008,y-.001),p(x+scratch(.006,.019),y+.001),p(x+.002,y+.002),
        M.cloth,i%3?0xb0b8a4:0x4e665a)
    }
  })
}
// A spill starts inside the lip, hugs each change of radius and ends in
// a bead. The jar has fourteen sides and the centre of one faces the lane.
function syrupStain(f,a,length,w){
  const edge=[[.071,.183],[.078,.18],[.078,.174],[.075,.17],[.075,.161],
    [.086,.151],[.093,.134],[.094,.115],[.094,length+.009],[.094,length+.003],[.094,length]]
  const spread=[1.45,1.63,1,.91,1.04,.87,.63,.71,.6,1,.21],sector=TAU/14
  const p=(i,d,offset=0)=>{
    const [r,y]=edge[i]
    const x=a+.014*sin(i+a*6)+w*d*spread[i]
    const arc=x-Math.round(x/sector)*sector
    const radius=r*cos(PI/14)/cos(arc)+.00078+offset
    return [radius*sin(x),y,-radius*cos(x)]
  }
  for(let i=0;i<edge.length-1;i++){
    f.face(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),M.metal,0x5e220e,[.86,.96,.93,.83],[.55,.34,.007,.022])
    if(i===2||i===5||i===8)f.face(p(i,-.66,.0003),p(i,-.27,.0003),
      p(i+1,-.35,.0003),p(i+1,-.52,.0003),M.plain,0xcd8a4d)
  }
}
function sugarJar(f,print){
  shadow(f,.086)
  lathe(f,[[.079,0,0,0,.58],[.087,.011,0x513b23],[.094,.024,0x753517,M.bottle],[.094,.115,0x813615,M.bottle],
    [.093,.134,0x612618,M.bottle],[.086,.151,0xab672c,M.bottle],[.075,.161,0xbb8c59,M.bottle],[.075,.17,pewter],
    [.078,.174,0x9e804b],[.078,.18,nickel,M.metal],[.071,.183,0xaf9165,M.metal],[.07,.156,0x733116],[.086,.12,0x6e3116],
    [0,.12,0x281510]],14)
  f.w.detail(2,()=>{
    const g=f.child(0,0,0,.89)
    g.panel(0,.069,-.093,.007,.083,M.metal,0xb57339)
    g.panel(.009,.063,-.093,.002,.067,M.metal,0xd89551)
    // A reused glass jar identified with a narrow torn label. Its middle
    // spans one flat facet. Both wings wrap around neighbouring faces.
    const point=(x,y,d=0)=>[x,y+.013-.052*x,-.0928+max(0,Math.abs(x)-.02091)*.4816-d]
    const w=.04182
    for(let i=0;i<4;i++){
      const x=(i/2-1)*w,b=x+w/2
      f.face(point(x,.043),point(b,.043),point(b,.081),point(x,.081),M.sticker,0xffffff,1,print('syrup',i/4,0,.25))
    }
    for(let i=0;i<12;i++){
      const x=(i-6)*.0066
      f.face(point(x,.043),point(x+.004,.041+.001*cos(i*4)),point(x+.0066,.043),
        point(x+.002,.0435,.0002),M.cloth,0xcdb690)
    }
    syrupStain(f,.092,.095,.031)
    syrupStain(f,.326,.104,.017)
    syrupStain(f,.453,.087,.024)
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
// A folded scrap cut from a ruled exercise book. Warp the actual sheet,
// keeping the brush strokes continuous across its two old creases.
function ticket(f,print){
  f.w.detail(2,()=>{
    f.bar([-.702,1.389,-.31],[-.545,1.389,-.31],.0035,M.metal,iron,5,.0035,1)
    const g=f.child(-.614,1.323,-.315)
    const paper=(i,j,d=0)=>{
      const u=i/8,v=j/4
      const fold=max(0,u-v-.72)
      const x=.154*(u-.5)-fold*.044
      const y=.115*(v-.5)+.007*(u-.5)+fold*.051-.0012*sin(i*7.4+j*.21)*(1-v)
      const z=-.001-.004*(1-v)+.0014*cos(i*PI/2)-.002*(j===2)-.079*fold
      return [x,y,z+d]
    }
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      g.face(paper(i,j),paper(i+1,j),paper(i+1,j+1),paper(i,j+1),M.sticker,
        0xffffff,[.94,1,.99,.945],print('price',i/8,j/4,1/8,1/4))
      // Match the triangulation of both paper skins even at the rolled tip.
      g.face(paper(i,j,.00065),paper(i+1,j,.00065),paper(i+1,j+1,.00065),paper(i,j+1,.00065),M.cloth,0xba9f75)
    }
    // Faint blue rules still show through the back of the page.
    for(let j=1;j<4;j++)for(let i=0;i<8;i++){
      g.face(paper(i,j,.00105),paper(i+1,j,.00105),paper(i+1,j+.022,.00105),paper(i,j+.022,.00105),
        M.cloth,0x847c63)
    }
    // A lifted corner and fibres on the ragged lower cut.
    g.face(paper(6,0,-.0009),paper(7,0,-.0009),paper(8,1,-.0009),[.054,-.037,-.018],M.cloth,0xe4c897,[.85,.7,1,.89])
    g.face(paper(7,0,-.0009),paper(8,0,-.0009),paper(8,1,-.0009),paper(8,1,-.0009),M.cloth,0xdbc394,[.85,1,.7,.7])
    const r=rng(761)
    for(let i=0;i<6;i++){
      const a=paper(i,0),b=paper(i+1,0)
      g.face(a,[a[0]+.003,a[1]-r(.001,.003),a[2]],[b[0]-.003,b[1]-.0007,b[2]],b,M.cloth,0xb79462)
    }
    // Two worn beech jaws with a torsion spring threaded around their pin.
    const clip=g.child(-.009,.062,-.0019)
    for(const s of [-1,1]){
      const p=(x,y,v)=>[x,y,s*(.0018+.15*(y+.019)+v)]
      const jaw=0x9a6640
      clip.face(p(-.0075,-.022,0),p(.0075,-.022,0),p(.006,.026,0),p(-.006,.026,0),M.wood,jaw)
      clip.face(p(-.0075,-.022,.005),p(.0075,-.022,.005),p(.006,.026,.005),p(-.006,.026,.005),M.wood,0xbb885b)
      for(const side of [-1,1])clip.face(p(side*.0075,-.022,0),p(side*.0075,-.022,.005),
        p(side*.006,.026,.005),p(side*.006,.026,0),M.wood,0x895536)
      for(const y of [-.022,.026]){
        const x=y>0 ? .006 : .0075
        clip.face(p(-x,y,0),p(x,y,0),p(x,y,.005),p(-x,y,.005),M.wood,0xb79869)
      }
      clip.bar([-.006,.003,.01*s],[.006,.003,.01*s],.0011,M.metal,iron,4)
    }
    // The wire coils around a dowel and the ends curl over opposite jaws.
    clip.bar([-.011,.005,0],[.011,.005,0],.0026,M.metal,iron,6,.0026,true)
    const wind=k=>[(k/18-.5)*.018,.005+.0034*cos(k*TAU/6),.0034*sin(k*TAU/6)]
    for(let i=0;i<18;i++)clip.bar(wind(i),wind(i+1),.00087,M.metal,i%6?pewter:iron,3)
    for(const s of [-1,1]){
      clip.bar(wind(s>0?18:0),[s*.008,.003,s*.011],.00095,M.metal,iron,4)
      clip.bar([s*.008,.003,s*.011],[-s*.004,-.005,s*.011],.00095,M.metal,iron,4)
    }
  })
}

// Static geometry. Call exactly once on the main world, before letters().
export function coolCart(f){
  counterBarrier(f,1.5,.72)
  carriage(f)
  paintwork(f)
  hood(f)
  f.w.detail(1,()=>{
    const print=cartPrint(f.w)
    ticket(f,print)
    const t=f.child(0,top,0)
    for(const [x,z] of pans)basin(t.child(x,0,z),x<0 ? .076 : -.234)
    iceBin(t.child(bucket[0],0,bucket[1]),print)
    sugarJar(t.child(syrup[0],0,syrup[1]),print)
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
// A broad perforated scoop, a rice-cake server and the smaller syrup
// ladle are balanced on their actual rims. Position at the water level.
function spoon(f,y,rim,seat,reach,type){
  const g=f.child(0,y,0)
  const w=type===2?.029:type===1?.043:.046
  const deep=type===2?.016:.008
  lathe(g,[[0,-deep],[w*.42,-deep+.002,pewter,M.glass],[w*.884,.0003,pewter,M.glass],
    [w,.006,nickel,M.glass],[w*.961,.008,0xf3eee1,M.glass],[w*.788,.001,0x85847b,M.glass],
    [w*.39,-deep+.005,pewter,M.glass],[0,-deep+.003,0x8d8c7c,M.glass]],16)
  // The contents inside the cupped spoon meet the same waterline.
  pool(g,w*.75,.00084,type===2?0x5f240d:type===1?0xbcb393:0xb4b08d,14)
  if(type===0)g.w.detail(2,()=>{
    const bits=rng(1537)
    liangxia(g,bits,.00114,.034,6,true)
    for(let i=0;i<21;i++){
      const a=TAU*i/21,d=w*.862,u=.0021
      const p=v=>[d*cos(a)+u*cos(v),.00367+.00139*cos(a-v),d*sin(a)+u*sin(v)]
      g.face(p(0),p(PI/2),p(PI),p(3*PI/2),M.plain,0x554732)
    }
  })
  const grip=seat+.014,start=w*.942
  const at=t=>[0,.006+(t-start)*(rim-.0001-y)/(seat-start),t]
  g.bar(at(start),at(grip),.005,M.glass,nickel,7)
  const shade=[0x805039,0x533227,0x9b4722][type]
  g.bar(at(grip),at(reach),.008,M.wood,shade,7,.011,1)
  g.w.detail(2,()=>{
    g.bar(at(grip-.0036),at(grip+.0083),.009,M.glass,0xa99972,8,.0091,1)
    g.bar(at(reach-.013),at(reach-.01),.011,M.wood,0x4e2d19,8,.011)
    for(const i of [0,1]){
      const [,h,z]=at(grip+.003+i*.01)
      g.bar([-.009,h,z],[.009,h,z],.0017,M.glass,i?pewter:0x8e7f5c,6,.0016,true)
    }
  })
}

function bowl(f,floral=false){
  lathe(f,[[.038,0,0,0,.52],[.041,.011,blue],[.064,.027,milk],[.078,.064,milk],
    [.078,.068,blue],[.073,.068,blue],[.055,.022,milk],[0,.019,0xbebca9]],20)
  if(!floral)return
  f.w.detail(2,()=>{
    for(let i=0;i<10;i++){
      const point=(x,y)=>{
        const a=(i-5+.5+x)*PI/5
        const h=.031+y*.024
        const arch=PI/10
        const r=(.064+.014*(h-.027)/.037)*cos(arch/2)/cos((a+TAU)%arch-arch/2)+.00037
        return [sin(a)*r,h,-r*cos(a)]
      }
      for(const side of [-1,1]){
        f.face(point(-.09*side,.07),point(-.181*side,.49),point(.034*side,.9),
          point(-.015*side,.38),M.plain,i%2?0x223c70:0x355b7e)
      }
      f.face(point(.08,.31),point(.162,.57),point(.343,.68),point(.209,.4),M.plain,0x3b5991)
    }
  })
}

// A Chinese soup spoon rides across the edge of each small tasting bowl.
// It fits the same radii as the blue rim, resting on it on the far side.
function porcelainSpoon(f,angle){
  const g=f.child(0,0,0,angle)
  const path=(t,s)=>{
    const k=.022+.091*t
    const w=.0056+.0023*t+.009*max(0,1-(t/.42)**2)
    const h=.048+.0388*t+.002*s*s-.003*cos(t*PI)
    return [s*w,h,k]
  }
  for(let i=0;i<10;i++)for(const side of [-1,1]){
    const t=i/10,u=(i+1)/10
    g.face(path(t,0),path(t,side),path(u,side),path(u,0),M.plain,0xebe7d5,[.843,1.1,1.22,.93])
    const a=path(t,side),b=path(u,side)
    const low=([x,y,z])=>[x,y-.0035,z]
    g.face(low(a),low(b),b,a,M.plain,0xb7b59c)
    if(i===7||i===8)g.face(path(t,.59*side),path(t,.69*side),path(u,.76*side),
      path(u,.47*side),M.plain,blue)
  }
  g.bar(path(1,-1),path(1,1),.0019,M.plain,milk,5,.0019,true)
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
    bowl(g,true)
    pool(g,.0679,.053,g===right?0x722303:0x8f360d,20)
  }
  lianggao(right.child(-.008,.053,-.006,-.58),r,1.014,true)
  liangxia(left,r,.053,.063,42,true)
  t.w.detail(2,()=>porcelainSpoon(left,-1.847))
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
  shavedIce(k,r,hot,sold)
  const syrupLevel=.152-.017*sold
  pool(j,.07+(.156-syrupLevel)*.443,syrupLevel,0x59210c,14)
  spoon(j.child(0,0,-.014,-.38),syrupLevel,.183,.085,.146,2)
  const radius=y=>.136+(y-.029)*(.039/.096)+.00085
  const bath=.109-sold*.024
  pool(a,radius(level),level,0x938955,20)
  pool(b,radius(bath),bath,0xa99b6b,20)
  spoon(a.child(-.054,0,.033,-.59),level,.14,.131,.234,0)
  spoon(b.child(0,0,0,.36),bath,.14,.19,.303,1)
  const portion=5-floor(3*sold)
  // Keep a gap between the moulds where the broad server rests.
  const angles=[2.18,4.368,.266,3.274,5.466]
  for(let i=0;i<portion;i++){
    const u=angles[i]+r(-.012,.012),d=r(.1005,.102)
    lianggao(b.child(d*cos(u),bath-r(.004,.010),d*sin(u),r(0,TAU)),r,r(.902,.986))
  }
  f.w.detail(2,()=>liangxia(a,r,level,radius(level)-.004,hot?268:210))
  supplies(t,r,6-floor(sold*4))
}
