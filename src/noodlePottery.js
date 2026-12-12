import { heap, settledOil } from './noodleMise.js'
import { M, TAU, cos, sin, tint, rng, min } from './math.js'
import { cylinder, turned } from './interiorProps.js'

// Old hand-glazed bowls have outward rolled lips. The blue on the rim wears
// through to the dark stoneware at slightly different places in each stack.
export const porcelain=0xe2e2cc, enamel=0xe5c481, cobalt=0x21446c
const darkBlue=0x1e3547

function band(f,r,h,base,top,width,color,n){
  turned(f,0,0,0,[[h,base*r],[h+width,top*r]],color,M.plain,n)
}

function porcelainPrint(f,r,h,phase){
  // Short arcs and brush-shaped leaves sit directly on the sloping belly.
  const p=(t,u)=>{
    const a=phase+t
    const rad=r*(.789+.209*u)
    return [cos(a)*rad,h*(.519+.419*u),sin(a)*rad]
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    const draw=(c,u,v,P,Q,d,e)=>f.face(p(a+u,v),p(a+P,Q),p(a+d,e),p(a+d,e),M.plain,c)
    draw(cobalt,.015,.26,-.166,.85,.025,.53)
    draw(cobalt,.008,.34,.159,.81,.078,.41)
    draw(darkBlue,-.016,.42,.017,.86,.059,.586)
    draw(tint(cobalt,1.12),.198,.4,.255,.611,.286,.516)
  }
}

function insideRadius(k){
  return .261+1.111*k-.409*k*k
}

export function bowl(f,x,y,z,r=.107,kind='blue',depth=.18,phase=0,n=r>.093?20:16){
  const p=f.child(x,y,z,phase),h=r*.737
  const body=kind==='blue'?porcelain:enamel
  const rim=kind==='blue'?cobalt:0x35394b
  turned(p,0,0,0,[[0,r*.403,.61],[h*.151,r*.437,.711],[h*.258,r*.587,.78],[h*.523,r*.781,.91],[h*.94,r*.989,1],[h,r*1.007,1.08]],body,M.plain,n)
  // A rolled coloured lip, visible from above and below. The inner glaze
  // follows the belly so it never projects through the foot of an empty bowl.
  turned(p,0,0,0,[[h*.953,r*.998,.79],[h,r*1.016],[h+.0009,r*.962,1.11]],rim,M.plain,n)
  const inside=r*insideRadius(depth)
  turned(p,0,0,0,[[h*depth,inside,.671],[h*.6,r*insideRadius(.6),.918],[h+.0009,.962*r,1]],body,M.plain,n)
  cylinder(p,0,h*depth-.002,0,inside,.002,tint(body,.846),M.plain,n)
  p.w.detail(3,()=>{
    if(kind==='blue'){
      band(p,r,h*.76,.91,.932,.0019,rim,n)
      porcelainPrint(p,r,h,phase)
    }else{
      band(p,r,h*.686,.868,.887,.0021,0xb87638,n)
      band(p,r,h*.751,.899,.915,.001,0x985732,n)
    }
    const u=phase-.74,at=(a,b)=>[r*1.014*cos(u+a),h*.964+b,r*1.014*sin(u+a)]
    p.face(at(.05,-.004),at(.108,.003),at(0,.003),at(-.062,0),M.plain,0x715643)
  })
  return h+.0009
}

export function bowlStack(f,x,y,z,n=5,r=.103,kind='blue',phase=0){
  const body=kind==='blue'?porcelain:enamel, rim=kind==='blue'?cobalt:0x35394b
  const h=r*.737
  for(let i=0;i<n;i++){
    const dx=.0021*sin(i*2.3+phase)-.0004*i, dz=.0027*cos(i*2.48)
    const p=f.child(x+dx,y+i*h*.318+.0012*sin(3*i),z+dz,i*.15+phase)
    if(i===n-1){bowl(p,0,0,0,r,kind,.24,phase+i);continue}
    if(i===0)cylinder(p,0,0,0,.424*r,.144*h,tint(body,.74),M.plain,16,.451*r,false)
    cylinder(p,0,i?0:.14*h,0,.459*r,(i?.958:.818)*h,body,M.plain,16,r,false)
    band(p,r,h*.948,1,1.007,.005,rim,16)
    cylinder(p,0,h+.001,0,r,.001,tint(body,.741),M.plain,16,.77*r,false)
    if(!i&&kind==='blue')p.w.detail(3,()=>porcelainPrint(p,r,h,phase))
  }
}

export function spoon(f,x,y,z,yaw=0,length=.176,rest){
  const g=f.child(x,y,z,yaw)
  // The concave scoop disappears into the condiment. A folded handle
  // has two brighter rolled edges and a dark worn-through hanging hole.
  const edge=(i,d)=>{
    const t=TAU*i/12
    return [.0183*cos(t)*d,-.008+.0103*d*d+.006*d*sin(t),-.022+.026*d*sin(t)]
  }
  for(let j=0;j<12;j++){
    g.face(edge(j,0),edge(j,.67),edge(j+1,.67),edge(j+1,.67),M.glass,0x827f6c)
    g.face(edge(j,.67),edge(j,1),edge(j+1,1),edge(j+1,.67),M.glass,0xc9c5b4,[.689,1.18,1.04,.69])
  }
  // Join the stem to the raised inside edge. On shallow condiment dishes
  // the underside of the stem comes to rest on the rolled porcelain lip.
  const slope=rest===undefined?.758:Math.max(0,(rest.rise-.0069)/rest.run)
  const across=length/Math.hypot(1,slope)
  const p=(side,v)=>[side*(.00478+.0052*v**4),.00823+across*slope*v-.0013*side*side,
    .00383+across*v]
  g.face(edge(2,1),p(1,0),p(0,0),edge(3,1),M.glass,0xc8c5b4)
  g.face(edge(3,1),p(0,0),p(-1,0),edge(4,1),M.glass,0xc8c5b4)
  for(let i=0;i<4;i++){
    const a=i/4,b=(i+1)/4
    for(const k of [-1,1])g.face(p(0,a),p(k,a),p(k,b),p(0,b),M.glass,
      k===1?0xb1aa91:0xd3d2ba,[1.042,.681,.832,1.083])
    g.bar(p(-1,a),p(-1,b),.00112,M.glass,0xd1d1bf,3)
  }
  const end=p(0,1)
  for(let i=0;i<6;i++){
    const q=j=>[.00998*cos(j*TAU/12),end[1]+.00998*across/length*slope*sin(j*TAU/12),
      end[2]+.00998*across/length*sin(j*TAU/12)]
    g.face(end,q(i),q(i+1),q(i+1),M.glass,0xd2d3c1)
  }
  g.bar([0,end[1]-.00164,end[2]+.00164*slope],[0,end[1]+.00026,end[2]-.00026*slope],
    .00263,M.plain,0x373225,7,.0027,1)
}

export function steelCan(f,x,y,z,r,h,col=0xa1a6a1,n=20){
  const q=f.child(x,y,z)
  turned(q,0,0,0,[[0,r*.89,.48],[h*.13,r*.954,.79],[h*.91,r,.88],[h*.96,r*1.043,1.17],[h,r*1.043,.913]],col,M.glass,n)
  cylinder(q,0,h-.006,0,1.046*r,.004,0xc3c4bc,M.glass,n,1.051*r,false)
  cylinder(q,0,h-.001,0,1.051*r,.001,0x878a84,M.glass,n,.94*r,false)
  cylinder(q,0,h*.41,0,r*.91,h*.59,tint(col,.628),M.glass,n,r*.947,false)
  cylinder(q,0,h*.417,0,r*.914,.004,tint(col,.423),M.plain,n)
}

export function chopsticks(f,x,y,z,caddy='red',phase=0){
  const q=f.child(x,y,z,phase),r=rng(25977+Math.floor(phase*396))
  if(caddy==='steel'){
    steelCan(q,0,0,0,.064,.154)
    q.w.detail(3,()=>{
      for(let i=0;i<12;i++){
        const p=q.child(0,0,0,TAU*i/12)
        for(let j=0;j<5;j++){
          const h=.025+j*.024
          p.bar([0,h,-.058],[0,h,-.0645],.0067,M.plain,0x36342f,6,.0067,1)
        }
      }
    })
  }else{
    const c=caddy==='blue'?0x406160:0x91281b
    cylinder(q,0,0,0,.052,.14,c,M.plain,14,.062,false)
    cylinder(q,0,.131,0,.066,.012,tint(c,1.174),M.plain,14,.066,false)
    cylinder(q,0,.119,0,.061,.018,0x381813,M.plain,14)
    for(const h of [.018,.107])cylinder(q,0,h,0,.053+h*.079,.006,0xcd9950,M.plain,14,.054+h*.079,false)
    // Remains of the small gold flower on a red, injection-moulded holder.
    for(let j=0;j<3;j++){
      const p=q.child(0,.063,0,j*TAU/3)
      for(let i=0;i<6;i++){
        const a=i*TAU/6
        const at=(u,v)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),-.0587]
        p.face(at(0,0),at(.012,.004),at(.02,0),at(.015,-.004),M.plain,0xc0964e)
      }
    }
  }
  for(let i=0;i<38;i++){
    const a=i*2.4,v=.046*Math.sqrt((i+.5)/38),dx=v*cos(a),dz=v*sin(a)
    const h=r(.222,.273),m=r(1.26,1.53)
    q.bar([dx*.72,.085,dz*.72],[dx*m,h,dz*m],.0038,M.wood,r()<.27?0x542c1b:r()<.54?0x865332:0xb88549,4,.0049,1)
  }
}

// Small chips, stains and drops have actual uneven shapes when viewed from
// above. One distorted quadrilateral is enough for a pepper seed or onion.
function fleck(p,x,y,z,w,h,t,c){
  const at=(u,v)=>[x+w*u*cos(t)-h*v*sin(t),y,z+h*v*cos(t)+w*u*sin(t)]
  p.face(at(-.93,-.68),at(.87,-1),at(1,.77),at(-.49,1),M.plain,c,[.49,.68,1.29,.86])
}

export function oilDrops(f,x,y,z,span,phase){
  const rand=rng(2632+phase*831)
  for(let i=0;i<15;i++){
    const t=rand(0,TAU),radius=span*rand(.102,1),dx=radius*cos(t),dz=radius*sin(t)
    fleck(f,x+dx,y+rand(0,.0006),z+dz,rand(.0008,.004),rand(.001,.004),t,
      i%4===0?0xb1541b:i%3===1?0x974121:0x502e14)
  }
}

const spices={
  oil:[0x701b0c,0xaf3e0f,0x55140c,0xd58a31,0xbb240e,0x851d10],
  scallions:[0x3d661f,0xabc356,0xe0dd9c,0x6a9328,0x306227,0xb7c570],
  yaCai:[0x51482a,0x6d6231,0x493421,0x38311a,0x8a7336],
  peanuts:[0xc78b48,0xe6bc77,0xa06431,0x9a622b,0xdeb787],
  garlic:[0xd3b878,0xe1cd8a,0xae8231,0xe7d391,0x8c6920],
  paste:[0x64422d,0x9c6636,0x81371b,0xab6e40,0xaa6130],
  pepper:[0x745424,0x9b7835,0x705324,0x946e46,0xac8046],
  peas:[0xc49953,0xddbd65,0xebce81,0xc79c56,0xc49c49],
  soy:[0x341b10,0x552b17,0x423125]
}

// Two gently tilted facets give the rounded halves of a peanut or a cooked
// yellow pea a different silhouette from leaf fragments or sesame seeds.
function seed(p,x,y,z,a,b,t,c){
  const point=(u,v,h)=>[x+a*u*cos(t)-b*v*sin(t),y+h*b,z+b*v*cos(t)+a*u*sin(t)]
  const left=point(-1,0,-.23),right=point(1,0,-.11)
  p.face(left,point(-.512,-.841,-.09),point(.495,-.903,.073),right,M.plain,c,[.642,.77,1.025,1.16])
  p.face(left,right,point(.489,.841,.002),point(-.462,.886,-.112),M.plain,c,[.642,1.16,.922,.665])
}

function onion(p,x,y,z,r,t,c){
  // Cross-sections with a pale outer layer and a hollow centre.
  const pt=(k,s,d)=>{
    const a=t+k*TAU/6
    return [x+r*s*cos(a),y+r*(d+.267*sin(a)),z+.804*r*s*sin(a)]
  }
  for(let i=0;i<6;i++)p.face(pt(i,1,0),pt(i+1,1,0),pt(i+1,.531,-.132),pt(i,.487,-.107),
    M.plain,c,[.94,1.172,.747,.671])
}

export function garnish(f,x,y,z,r,kind,phase=1,n=47){
  // The deep condiment pans receive their own scooped mound. The much
  // smaller garnishes on a finished bowl stay close to its noodles.
  if(r>.032&&n>=80&&heap(f,x,y,z,r,kind,phase,n))return
  const colors=spices[kind],rand=rng(phase*5911+Math.floor((r+x+y+z)*21423))
  const textured=!['oil','soy'].includes(kind)
  const wet=kind==='oil'
  const size=min(wet?.0031:.0058,r*.132)
  for(let i=0;i<n;i++){
    const t=i*2.4,dist=rand(.654,.968)*r*Math.sqrt((i+.5)/n)
    const a=x+dist*cos(t),b=z+dist*sin(t),spin=rand(0,TAU)
    const c=colors[Math.floor(rand(0,colors.length))]
    const d=y+rand(.0009,.0021)+(textured?.0042*(1-dist/r):0)
    const w=size*rand(.411,1.29),h=size*rand(.483,1.019)
    if(kind==='scallions'&&i%7===0)onion(f,a,d+.001,b,size*.934,spin,i%3?0x95be4c:0xbcd56a)
    else if(wet||kind==='peas'||kind==='peanuts'||i%5===0){
      seed(f,a,d,b,w,h,spin,wet&&i%4===2?0xe7af4d:c)
    }else fleck(f,a,d,b,w,h*.581,spin,c)
  }
}

export function chiliOil(f,y,r,c=0xa82c0c){
  settledOil(f,y,r,c)
}

// An underside in contact with the worktop casts a soft short shadow even
// when the stock is regenerated without changing the static room lighting.
export function contact(f,x,y,z,r,c){
  const at=(i,d)=>[x+d*cos(TAU*i/12),y,z+d*sin(TAU*i/12)]
  for(let i=0;i<12;i++){
    f.face(at(i,r*.516),at(i+1,r*.516),at(i+1,r),at(i,r),M.plain,c,[.296,.295,.746,.753])
  }
}

export function seasoning(f,x,y,z,r,kind,phase=0,steel=false){
  const salt=spices[kind][0],q=f.child(x,y,z,phase)
  const h=steel?r*.978:r*.737,depth=kind==='soy'?.61:kind==='oil'?.75:.793+.123*cos(phase)
  contact(q,0,-.001,0,r*(steel?1.022:.759),0x5b4f3e)
  if(steel)steelCan(q,0,0,0,r,h)
  else bowl(q,0,0,0,r,kind==='oil'?'blue':'enamel',.29,phase)
  const top=h*depth,rad=r*(steel?.928:insideRadius(depth)-.012)
  if(kind==='oil')chiliOil(q,top,rad)
  else cylinder(q,0,top-.009,0,rad*.93,.009,salt,['garlic','soy'].includes(kind)?M.glass:M.cloth,16,rad,1)
  q.w.detail(2,()=>{
    garnish(q,0,top,0,rad,kind,37+phase,kind==='soy'?3:147)
    spoon(q,.003,top-.005,-.006,-phase+.96*sin(phase*3),.15+.021*cos(phase*21))
  })
}
