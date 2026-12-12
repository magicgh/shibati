import { M, TAU, sin, cos, rng, clamp, ink, tint } from './math.js'
import { table, cylinder, pipe } from './interiorProps.js'
import { radio, television, taskLight } from './interiorAppliances.js'
import { addCard, cardUV } from './inkAtlas.js'
import { makeTickets } from './repairTickets.js'

// One stroke per move. The baselines and stroke weights are intentionally
// different for the red oxide enamel and the smaller ink-on-cardboard strip.
const lettering={
  修:'M24 6 Q19 23 4 41 M16 29 Q15 66 13 92 M31 29 L30 70 M60 6 Q54 19 42 28 M53 17 Q68 16 83 14 Q69 36 39 45 M50 24 Q67 38 94 40 M70 46 Q64 54 46 60 M82 56 Q66 71 46 75 M91 68 Q74 88 39 94',
  收:'M11 21 Q9 53 9 69 L32 56 M34 6 L32 92 M62 6 Q56 32 42 45 M56 28 L92 23 M81 29 Q77 73 41 92 M53 41 Q65 76 95 88',
  音:'M42 6 Q50 9 54 15 M16 25 Q53 20 82 19 M30 29 Q36 32 38 40 M70 26 L59 43 M5 48 Q56 42 94 42 M24 57 L23 94 M26 57 Q57 53 78 54 L76 93 M29 74 L72 70 M27 90 L75 87',
  机:'M7 34 Q24 31 43 29 M26 7 Q25 50 23 94 M24 37 Q16 58 3 71 M27 41 Q36 44 41 53 M51 14 Q53 73 34 90 M52 15 L75 10 Q71 46 72 81 Q72 90 87 86 L94 68',
  家:'M44 5 L55 13 M14 18 L9 33 M15 20 Q51 16 90 16 L85 29 M27 34 L72 30 M47 35 Q38 46 13 52 M43 42 Q64 60 55 90 L49 94 L34 86 M47 54 Q27 69 10 70 M54 64 Q35 82 7 87 M82 40 L62 57 M61 57 Q75 75 95 81',
  电:'M14 25 L14 77 M16 24 L79 20 L78 70 M16 48 L77 44 M15 69 L77 65 M47 6 L47 84 Q48 94 85 90 Q92 89 94 73',
  维:'M24 7 L8 35 L24 31 M34 19 L6 61 L34 54 M7 85 L35 74 M57 5 Q49 23 36 37 M48 25 L46 93 M69 6 L75 16 M49 27 L91 22 M70 27 L68 85 M51 46 L88 43 M49 66 L87 63 M49 88 L94 84'
}

// Expand these M/L/Q centre lines into variable-pressure brush strokes. The
// shoulder broadens at the start, then a dry trailing bristle lifts off.
function brush(c,path,r,width){
  const pts=[]
  for(const part of path.match(/[MLQ][^MLQ]+/g)){
    const v=part.slice(1).trim().split(/ +/).map(Number)
    if(part[0]==='M'){pts.push(v);continue}
    const [x,y]=pts[pts.length-1]
    const [u,z]=v.slice(-2)
    const [a,b]=part[0]==='L'?[(u+x)*.5,(z+y)*.5]:v
    const n=Math.ceil(Math.hypot(u-x,z-y)*.25)+3
    for(let j=1;j<=n;j++){
      const t=j/n,h=1-t
      pts.push([x*h*h+2*a*h*t+u*t*t,y*h*h+2*b*h*t+z*t*t])
    }
  }
  const side=[[],[]]
  const sweep=r(.39,1.3)
  for(let i=0;i<pts.length;i++){
    const t=i/(pts.length-1),[x,y]=pts[i]
    const [a,b]=pts[Math.max(0,i-1)],[u,v]=pts[Math.min(i+1,pts.length-1)]
    const nx=b-v,ny=u-a
    const r0=width*(.74+.27*sin(3*t+sweep)-.38*t**5)/Math.hypot(nx,ny)
    for(let j=0;j<2;j++){
      const k=r0*(j-.5)*r(.89,1.1)
      side[j].push([x+nx*k+(j-.5)*2,y+ny*k-(j-.5)*.86])
    }
  }
  c.beginPath()
  for(const p of [...side[0],...side[1].reverse()])c.lineTo(...p)
  c.fill()
  c.lineWidth=2.04
  c.stroke(new Path2D(path))
}

function board(label,vertical){
  const widthPx=vertical?135:560,heightPx=vertical?548:160
  const key='radio-stand-'+label
  const paint=(c,w,h)=>{
    const r=rng(vertical?78:187)
    c.save()
    const sheet=c.createLinearGradient(0,0,w*.21,h)
    sheet.addColorStop(0,vertical?'#9c7447':'#9e8e78')
    sheet.addColorStop(.4,vertical?'#d8b883':'#e1d9bb')
    sheet.addColorStop(1,vertical?'#bea071':'#cbc4a6')
    c.fillStyle=sheet
    c.fillRect(0,0,w,h)
    if(!vertical){
      c.strokeStyle='#963d29'
      c.lineWidth=3
      c.strokeRect(7,7,w-14,h-14)
    }
    for(let i=0;i<65;i++){
      c.fillStyle=i%3?'#5a372211':'#fff0c212'
      c.fillRect(r(0,w),0,r(1,6),h*r(.04,1))
    }
    c.lineCap='round'
    c.lineJoin='round'
    for(let i=0;i<label.length;i++){
      c.save()
      c.translate(vertical?13+r(-3,3):27+i*131,vertical?21+i*133:21+r(-3,2))
      c.rotate(r(-.032,.04))
      c.transform(vertical?1.07:1.2,r(-.035,.032),r(-.068,-.02),1.21,0,0)
      for(const stroke of lettering[label[i]].slice(1).split('M')){
        const path=new Path2D('M'+stroke)
        c.fillStyle=c.strokeStyle=vertical?'#182e48':'#932519'
        brush(c,'M'+stroke,r,r(7.1,10.2))
        c.save()
        c.translate(1.1,-.27)
        c.lineWidth=r(.41,1.12)
        c.strokeStyle='#fff4df32'
        c.stroke(path)
        c.restore()
      }
      c.restore()
    }
    // Flaked enamel and water tracks from the old mounting holes.
    for(let i=0;i<1550;i++){
      c.fillStyle=i%5?'#e6d6ac53':'#6b372449'
      c.fillRect(r(0,w),r(0,h),r(.45,2.6),r(.3,1.8))
    }
    // Scuffs across the finished paint, concentrated near bolt holes.
    for(let i=0;i<13;i++){
      c.save()
      c.translate(r(0,w),r(0,h))
      c.rotate(r(-.64,.31))
      c.fillStyle='#d1c49d60'
      for(let j=0;j<14;j++)c.fillRect(r(-7,14),r(-1,2),r(1,8),r(.5,2))
      c.restore()
    }
    for(const x of [.044*w,.956*w]){
      for(let j=0;j<66;j++){
        c.fillStyle=j%2?'#66351728':'#9c481321'
        c.fillRect(x+r(-6,8),r(0,18),r(.3,2.3),r(2,71))
      }
    }
    for(let i=0;i<290;i++){
      const x=r(0,w),y=i%2?h-r(0,7):r(0,4)
      c.fillStyle=i%5?'#894d2c5c':'#59341e72'
      c.fillRect(x,y,r(1,13),r(1,5))
    }
    c.restore()
  }
  addCard(key,widthPx,heightPx,paint)
  return {key,label,kind:'repair',w:widthPx/440,h:heightPx/440,bg:0xdbc9a2,fg:0x812716,widthPx,heightPx,paint}
}
const enamel=board('修收音机',false),paper=board('家电维修',true)

const slipUV=makeTickets(brush,lettering)

function tag(f,name,x,y,z,w,h){
  const uv=slipUV(f.w,name)
  if(uv)f.panel(x,y,z,w,h,M.sign,0xffffff,1,uv)
}

// The lower corner peels away from a creased carbon copy. Each strip uses
// the corresponding region of the same handwritten receipt.
function depositSlip(f,a){
  const uv=slipUV(f.w,'receipt')
  if(!uv)return
  const q=f.child(-a*.805,1.518,-.045)
  const v=[0,.103,.147,.426,.447,.862,1],u=[0,.057,.733,.897,1]
  const pt=(i,j)=>{
    const x=u[i]-.5,y=v[j]-.5
    const lift=.016*Math.max(0,1-7*v[j])+Math.max(0,u[i]-v[j]-.733)*.077
    const fold=j===3?.003:j===2?.0014:0
    return [.185*x-.009*y,.218*y+.007*x,-lift-fold-.0014*(1-v[j])]
  }
  for(let j=0;j<v.length-1;j++)for(let i=0;i<u.length-1;i++){
    if(j===0&&i===3)continue
    const crop=[uv[0]+u[i]*uv[2],uv[1]+v[j]*uv[3],(u[i+1]-u[i])*uv[2],(v[j+1]-v[j])*uv[3]]
    const b=j===0?.79:j===3?.86:.98
    q.face(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),M.sticker,0xffffff,b,crop)
  }
  // Clip the missing triangle and turn its back over onto the front.
  const start=pt(3,0),end=pt(4,1),crease=pt(3,1)
  const tip=[crease[0]-.005,crease[1]+.002,start[2]-.012]
  q.face(start,end,crease,crease,M.cloth,0xac9669,.76)
  q.face(start,end,tip,tip,M.cloth,0xe8d9b6,.96)
  for(const s of [-1,1]){
    const x=s*.057
    q.face([x-.021,.093,-.002],[x+.017,.089,-.002],[x+.021,.122,.001],[x-.012,.126,.001],M.cloth,0xb5a176)
    q.bar([x,.097,.004],[x,.097,-.005],.004,M.metal,0x524234,5,.004,1)
    q.face([x-.007,.103,-.0026],[x+.001,.101,-.0026],[x-.001,.119,-.001],[x-.008,.119,-.001],M.cloth,0x927e51)
  }
  for(let i=0;i<8;i++){
    const y=.083-i*.014,x=-.093-y*.04
    const side=-.0014-.0013*(1-i/8)
    q.face([x,y,side],[x+.005,y-.003,side],[x+.004,y+.007,side],[x-.003,y+.006,side-.001],M.cloth,0xe7d7ac)
  }
  // A remnant of the previous ticket and its oxidised staple remain behind.
  q.face([-.077,-.119,.001],[-.037,-.123,.001],[.01,-.047,.001],[-.069,-.049,.001],M.cloth,0xa69269,.85)
  q.face([-.062,-.122,.0006],[-.048,-.119,.0006],[-.041,-.095,.0006],[-.062,-.097,.0006],M.cloth,0xada07e)
  q.panel(-.054,-.116,.0002,.009,.0017,M.metal,0x584336)
}

function junction(f,a){
  const q=f.child(a*.329,1.267,-.075)
  q.box(0,0,0,.169,.145,.067,M.metal,0x605445)
  q.box(0,0,-.036,.175,.143,.016,M.metal,0x8d846b)
  q.box(0,0,-.046,.131,.087,.007,M.plain,0x674d39)
  tag(q,'junction',0,0,-.05,.126,.078)
  const rust=rng(2719)
  for(let j=0;j<10;j++){
    const side=j%2?-1:1,x=side*rust(.067,.081),y=rust(-.064,.063)
    const p=(u,v)=>[x+u,y+v,-.0443-j*.00002]
    q.face(p(0,-.006),p(.004,0),p(-.001,.005),p(-.006,.003),M.metal,j%3?0x67513e:0x544333)
  }
  for(const t of [-1,1]){
    for(const s of [-1,1]){
      const x=t*.073,y=s*.054
      q.bar([x,y,-.043],[x,y,-.05],.007,M.metal,0x51402c,6,.006,1)
      const b=s*t*.0014
      q.face([x-.004,y-b,-.0505],[x+.004,y+b,-.0505],[x+.004,y+b+.0015,-.0505],[x-.004,y-b+.0015,-.0505],M.plain,0x27201a)
    }
    const x=t*.045
    cylinder(q,x,-.092,0,.014,.023,0x624b35,M.metal,6,.015,true)
    const p=(a*.329+x-.198)/(a-.279)
    const bottom=1.18+.011*p-.26*p*(1-p)-1.267
    q.bar([x,bottom,0],[x,-.088,0],.005,M.plain,t<0?0x655944:0x34312c,5)
    q.box(x,bottom,0,.016,.015,.015,M.cloth,0x322e2b)
  }
}

function radioInk(q,w){
  tag(q,'band',0,.372*w,-.165*w,.894*w,.071*w)
  tag(q,'tape',0,.116*w,-.185*w,.245*w,.038*w)
  // The tuning strip is recessed in an aluminium trim. Two narrow highlights
  // across the cassette window follow the moulded edges.
  for(const t of [-1,1]){
    q.box(0,(.372+t*.039)*w,-.161*w,.908*w,.006*w,.013*w,M.metal,t>0?0x867e66:0x403b32,1,1)
    q.panel(0,(.201+t*.041)*w,-.19*w,.219*w,.003*w,M.plain,t>0?0x716d62:0x3d3931)
    q.panel(t*.144*w,.195*w,-.185*w,.005*w,.181*w,M.plain,0x292925)
    const x=t*.061*w,y=.201*w
    q.bar([x,y,-.194*w],[x,y,-.196*w],.012*w,M.plain,0x392e22,8,.012*w,1)
    for(let j=0;j<5;j++){
      const a=TAU*j/5
      q.panel(x+.011*w*cos(a),y+.011*w*sin(a),-.197*w,.004,.004,M.plain,0xe7cfa5)
    }
  }
}

function placard(f,card,x,y,z,w,h){
  const world=f.w
  let uv=cardUV(world.printed,card.key)
  if(!world.printed){
    let i=world.labels.indexOf(card)
    if(i<0)i=world.labels.push(card)-1
    uv=[i+.001,.001,.998,.998]
  }
  // Stand-off blocks fix the plates to a rough board and the table leg.
  if(card===paper)f.box(x,y,z+.029,.053,h*.81,.029,M.wood,0x52361e)
  else for(const side of [-1,1])f.box(x+side*w*.339,y,z+.034,.056,h*.883,.039,M.wood,0x533414)
  f.box(x,y,z+.008,w+.009,h+.008,.016,card===enamel?M.metal:M.wood,0x674631)
  if(uv)f.panel(x,y,z-.001,w,h,M.sign,0xffffff,1,uv)
  for(const side of [-1,1]){
    f.bar([x+side*w*.456,y+h*.411,z+.002],[x+side*w*.456,y+h*.411,z-.007],.007,M.metal,0x513c28,6,.006,1)
  }
}

// The canopy is on wall brackets, so there is no extra post in the lane.
// All fascia edges clear 2.30 m, even at the low end of the sagging hem.
function canopy(f,a,r){
  const n=23,phase=r(0,6),tube=0x625340
  const node=(i,j)=>{
    const x=a*(i/n*2-1),t=j/4
    return [x,2.676-t*.206-.042*sin(t*Math.PI)+.012*sin(i*3+phase)*t,-.012-.736*t]
  }
  const base=r()<.56?0x4b716d:0x596b7a
  const edge=k=>[node(k,4)[0],2.344+.012*cos(k*2+phase)+.016*sin(k*.8),-.755-.009*sin(k*2)]
  for(let i=0;i<n;i++){
    const shade=.917+.092*sin(i*2.3+phase)
    const color=i===1||i===n-3?0xa7a88c:tint(base,r(.95,1.075))
    for(let j=0;j<4;j++){
      f.face(node(i,j+1),node(i+1,j+1),node(i+1,j),node(i,j),M.cloth,color,shade,[i*.055,j*.123,.055,.123])
    }
    f.face(edge(i),edge(i+1),node(i+1,4),node(i,4),M.cloth,color,shade)
    const lip=k=>{const [x,y,z]=edge(k);return [x,y+.013,z-.002]}
    f.w.detail(2,()=>{
      f.face(lip(i+1),lip(i),edge(i),edge(i+1),M.cloth,0x45493e,.87)
      if(i%4===2){
        const [x,y,z]=edge(i)
        f.face([x,y+.014,z-.003],[x+.024,y+.021,z-.003],[x+.04,y+.083,z-.002],[x+.007,y+.092,z-.002],M.cloth,0x737365,.81)
      }
    })
  }
  for(const s of [-1,1]){
    const x=s*(a-.062)
    f.box(x,2.49,-.022,.056,.36,.044,M.metal,tube)
    pipe(f,[[x,2.33,-.028],[x,2.451,-.717],[x,2.64,-.042]],.017,tube)
    f.bar([x,2.332,-.044],[x,2.334,-.061],.011,M.metal,0x9c8465,6,.01,1)
  }
  for(const [y,z] of [[2.455,-.716],[2.655,-.032]])f.bar([-.995*a,y,z],[.995*a,y,z],.022,M.metal,tube,7,.022,true)
}

// Shelving is anchored through the slats. Horizontal UVs follow the grain.
function toolRail(f,a,r){
  const wood=0x715137
  const b=a-.02
  for(let i=0;i<6;i++){
    const y=.862+i*.202,h=.2,c=tint(i===1||i===3?0x655841:wood,r(.82,1.16))
    f.face([-b,y,-.043],[-b,y+h,-.043],[b,y+h,-.043],[b,y,-.043],M.wood,c,[.69,.98,.99,.75],[.2*i,0,.19,b*1.82])
    f.floor(0,y,-.0215,b*2,.043,M.wood,c,.68)
    f.floor(0,y+h,-.0215,b*2,.043,M.wood,c,.88)
    for(const s of [-1,1]){
      const x=s*b
      f.face([x,y,-.043],[x,y,0],[x,y+h,0],[x,y+h,-.043],M.wood,c,.72)
    }
  }
  for(const s of [-1,1]){
    const x=s*(a-.071)
    f.box(x,1.47,-.058,.047,1.242,.033,M.wood,0x543c27)
    f.box(x,2.075,-.157,.029,.022,.204,M.metal,0x624932)
    f.bar([x,1.94,-.064],[x,2.072,-.24],.013,M.metal,0x664536,4)
  }
  f.box(0,2.109,-.141,a*2-.08,.049,.282,M.wood,wood)
  f.box(0,.989,-.06,a*2-.071,.079,.036,M.wood,0x4e382b)
  const labelWidth=Math.min(1.13,a*.98)
  placard(f,enamel,-a*.414,1.823,-.088,labelWidth,labelWidth*.289)
  f.w.detail(2,()=>tools(f,a,r))
  f.w.detail(1,()=>boxes(f,a,r))
}

function tools(f,a,r){
  const x=-a*.4
  f.bar([x-.285,1.505,-.124],[x+.212,1.505,-.124],.014,M.metal,0x534634,5)
  for(const s of [-1,1])f.bar([x-.037+s*.227,1.505,-.042],[x-.037+s*.227,1.505,-.134],.009,M.metal,0x5b4d3c,5)
  for(let i=0;i<6;i++){
    const u=x-.218+i*.071,h=.115+r(0,.075),length=[.104,.076,.093,.094,.101,.072][i]
    cylinder(f,u,1.504,-.099,.022,length,[0x9a3620,0x8c6938,0x56372a,0x335452,0x6f3322,0x806e42][i],M.plain,7,.018)
    cylinder(f,u,1.50-h,-.101,.004,h+.01,i%2?0xaca692:0x776448,M.plain,4)
    f.box(u,1.506,-.081,.038,.012,.076,M.metal,0x564734,1,5)
    f.w.detail(3,()=>cylinder(f,u,1.526,-.099,.0223,.009,0x997147,M.metal,7,.022,false))
  }
  const q=f.child(a*.242,1.704,-.078)
  for(let j=0;j<2;j++){
    const u=(j-.5)*.176,dy=j?-.028:.032,k=j?.142:-.095
    const p=(x,y,z)=>[u+x*cos(k)-y*sin(k),dy+x*sin(k)+y*cos(k),z]
    pipe(q,[p(0,0,.039),p(0,0,-.035),p(.002,.027,-.046)],.008,0x906347,M.metal,5)
    for(const s of [-1,1]){
      q.bar(p(s*.024,.041,-.009),p(-s*.033,-.114,-.008),.007,M.metal,0x907357,6,.014)
      q.bar(p(-s*.033,-.111,-.008),p(-s*.05,-.253+j*.045,-.01),.015,M.plain,j?0x78351e:0x2b4846,6,.012,1)
      q.bar(p(s*.024,.041,-.009),p(s*.012,.051,-.008),.008,M.metal,0xa69a82,4,.005,1)
    }
    q.bar(p(0,-.039,0),p(0,-.039,-.028),.022,M.metal,0x8e6241,8,.017,1)
    q.bar(p(0,-.039,-.028),p(0,-.039,-.032),.008,M.metal,0x534335,5,.007,1)
  }
  for(let i=0;i<2;i++){
    const x=a*(.53+i*.27),y=i?1.817:1.707,radius=.118-.012*i,c=i?ink:0x863728
    f.bar([x,y+radius,-.044],[x,y+radius,-.142],.011,M.metal,0x887052,5)
    for(let j=0;j<2;j++){
      const p=k=>{
        const t=TAU*k/14
        return [x+(radius-.006*j)*cos(t),y+(radius+.007*j)*sin(t),-.082-.012*j+.007*cos(2*t+j)]
      }
      for(let k=0;k<14;k++)f.bar(p(k),p(k+1),.007,M.plain,c,3)
    }
    f.wire([x-.032,y-radius,-.09],[x+.087,y-radius-.035,-.088],.129+.033*i,.005,c,9)
  }
}

function boxes(f,a,r){
  // Assorted boxes and a stack of folded service sheets under the awning.
  for(let i=0;i<3;i++){
    const x=a*(.18+i*.263),h=[.129,.192,.142][i]
    const w=[.239,.181,.225][i],d=[.209,.174,.211][i]
    const q=f.child(x,2.1335,-.14+r(-.009,.009),r(-.074,.12))
    q.box(0,h*.5,0,w,h,d,M.cloth,[0x92754b,0x77543b,0x8f795f][i])
    q.panel(-w*.224,h*.5,-d*.5-.0009,.031,h,M.cloth,0xad9468)
    q.floor(-w*.224,h+.0007,0,.031,d,M.cloth,0xad9468)
    if(i===1)continue
    q.panel(w*.131,h*.523,-d*.5-.001,.091,.042,M.plain,0xc9b78e)
    q.panel(w*.131,h*.54,-d*.5-.002,.058,.006,M.plain,0x5c4b3a)
  }
  const q=f.child(-a*.24,2.1335,-.141)
  for(let i=0;i<4;i++){
    const b=q.child(.009*sin(i),i*.016,.012*cos(i),.119*sin(i*1.9))
    b.box(0,.008,0,.328,.016,.204,M.cloth,i===3?0x485755:0x988967,1,4)
    b.panel(0,.011,-.103,.292,.004,M.plain,0xc0b595)
  }
}

// Bakelite multimeter. The leads hang from their sockets onto the bench.
function multimeter(f,x){
  const q=f.child(x,.805,-.297,.109)
  q.box(0,.115,0,.178,.23,.105,M.plain,0x302e28)
  q.panel(0,.167,-.054,.15,.092,M.plain,0xc4ba9c)
  q.panel(0,.17,-.055,.139,.072,M.plain,0xede0b8)
  tag(q,'meter',0,.168,-.0565,.142,.087)
  // The probes are idle on the bench, so the pointer rests on its zero stop.
  q.bar([0,.132,-.059],[-.047,.181,-.059],.0015,M.plain,ink,3)
  q.bar([0,.132,-.056],[0,.132,-.061],.007,M.metal,0x594d39,7,.006,1)
  q.bar([0,.068,-.052],[0,.068,-.073],.038,M.plain,0x514f49,11,.038,1)
  q.box(.006,.074,-.076,.012,.05,.01,M.plain,0x302e2b)
  q.panel(.006,.094,-.082,.004,.012,M.plain,0xc4ba9e)
  for(const s of [-1,1]){
    q.box(0,.168+s*.045,-.056,.149,.004,.009,M.metal,s>0?0x736653:0x44362d,1,1)
    q.panel(.073*s,.168,-.057,.003,.088,M.plain,0x574637)
    q.panel(.066*s,.062,-.054,.013,.003,M.plain,0xd4c49f)
    if(s>0)q.panel(.066,.062,-.0545,.003,.013,M.plain,0xd4c49f)
  }
  q.w.detail(2,()=>{
    for(let k=-6;k<=6;k++){
      q.panel(.047*cos(k*.47),.068+.047*sin(k*.47),-.054,.003,.005,M.plain,0xc6bfa8)
    }
  })
  for(const t of [-1,1]){
    const col=t>0?0xaa3221:0x302f2e
    q.bar([t*.068,.03,-.052],[t*.068,.03,-.081],.011,M.plain,col,7,.009,1)
    q.wire([t*.068,.03,-.079],[t*.066,.011,-.192],.006,.004,col,6)
    q.bar([t*.066,.011,-.19],[t*.05,.011,-.311],.011,M.plain,col,6,.009,1)
    q.bar([t*.05,.011,-.31],[t*.04,.01,-.351],.003,M.glass,0xb2a274,4)
  }
}

function chassis(f,x){
  const q=f.child(x,.805,-.54,-.154)
  q.box(0,.009,0,.369,.018,.213,M.plain,0x36573f)
  q.w.detail(2,()=>{
    for(let i=0;i<15;i++){
      const u=(i-7)*.021
      q.floor(u,.0186,.006,.003,.178,M.plain,0x8f9758)
    }
    for(let i=0;i<4;i++){
      const u=i*.032-.131
      q.bar([u,.026,-.091],[u,.026,-.022],.008,M.plain,i%2?0x6d9391:0x99723c,5)
      for(let j=0;j<2;j++)q.bar([u,.026,-.079+j*.013],[u,.026,-.074+j*.013],.0088,M.plain,j?0x151515:0x913617,5)
    }
  })
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.079
    q.box(u,.037,.038,.053,.038,.043,M.plain,0x232424)
    q.box(u,.0435,.077,.056,.051,.012,M.metal,0xaca88e)
  }
  for(let i=0;i<3;i++){
    const u=.018+.031*i
    cylinder(q,u,.018,-.025,.013,.042,0x3b5261,M.plain,7)
    cylinder(q,u,.06,-.025,.012,.002,0xc9c5b7,M.plain,7)
  }
  q.box(.13,.053,-.043,.063,.07,.067,M.plain,0xa27435)
  for(let k=0;k<3;k++){
    q.wire([-.126+k*.029,.054,.047],[.117+.01*k,.085,-.023],-.057-k*.024,.003,[0x9c2b19,ink,0xa28e56][k],7)
  }
}

// Tiny pen-drawn component symbols instead of typeset drawer numbers.
const componentMark=[
  [[-3,0,-1,0,-1,1,1,0,-1,-1,-1,0],[1,1,1,-1],[1,0,3,0]],
  [[-3,0,-.55,0],[-.55,1,-.55,-1],[.55,1,.55,-1],[.55,0,3,0]],
  [[-3,0,-2,0,-2,1,2,1,2,-1,-2,-1,-2,0],[2,0,3,0]],
  [[-3,0,-1,0,1,1],[1,0,3,0]],
  [[-3,0,-1,0],[-1,1,-1,-1],[-1,.5,1,1.2,3,1.2],[-1,-.5,1,-1.2,3,-1.2]],
  [[-3,0,3,0],[-1,1,1,-1],[-1,-1,1,1]],
  [[-3,0,-2.3,0,-1.5,1,-.5,-1,.5,1,1.5,-1,2.3,0,3,0]],
  [[-3,0,-.55,0],[-.55,1,-.55,-1],[.55,.6,.55,-.6],[.55,0,3,0]]
]
function drawerLabel(d,n){
  const pen=n%3?0x35291d:0x48352b
  for(const path of componentMark[n]){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],u=path[i],v=path[i+1]
      const length=Math.hypot(u-x,v-y),a=(v-y)*.00155/length,b=(x-u)*.00155/length
      const p=(x,y,s)=>[x*.009+s*a,.022+y*.009+s*b,-.014]
      d.face(p(x,y,1),p(u,v,1),p(u,v,-1),p(x,y,-1),M.plain,pen)
    }
  }
}

function parts(f,a,r){
  const width=a*.512
  const q=f.child(a*.647,.805,-.359)
  q.box(0,.128,0,width,.256,.336,M.wood,0x483122)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const open=(j===0&&i===1),u=width*.236*(i-1.5)
    const d=q.child(u,.071+j*.116,open?-.261:-.178)
    const w=width*.224
    if(open){
      d.box(0,-.046,.051,w,.013,.098,M.wood,0x483420)
      for(const side of [-1,1])d.box(side*(w*.5-.005),0,.054,.01,.1,.096,M.wood,0x765238)
      for(let k=-1;k<=1;k++)cylinder(d,k*.034,-.04,.057,.013,.076+k*.016,0x544544,M.metal,6)
    }
    d.box(0,0,0,w,.106,.023,M.wood,tint(0x896747,r(.79,1.12)),1,1)
    d.panel(0,.022,-.013,w*.62,.037,M.plain,0xd6bd92)
    d.box(0,-.023,-.021,.042,.011,.017,M.metal,0x66452f)
    d.w.detail(3,()=>drawerLabel(d,j*4+i))
  }
  const rw=width*.975
  const set=q.child(0,.256,0,.071)
  radio(set,0,0,0,rw)
  f.w.detail(2,()=>radioInk(set,rw))
  q.bar([rw*.315,.256+rw*.436,.012],[rw*.582,.256+rw*.936,.051],.0035,M.plain,0xb5b0a5,4,.002)
}

function stored(f,a,r){
  const t=f.child(-a*.528,0,-.391,.042)
  const w=a*.549
  t.box(0,.177,0,w,.354,.476,M.cloth,0x9d8158)
  t.box(.032,.454,-.02,w*.86,.2,.387,M.cloth,0x806243)
  for(let i=0;i<2;i++){
    const h=i?.2:.354,y=i?.454:.177,z=i?-.215:-.24
    t.panel(-.098,y,z,.053,h,M.cloth,0xb39965)
    t.panel(.143,y,z,.141,.073,M.plain,0xd4c5a6)
    for(let j=0;j<4;j++)t.panel(.124,y+.021-j*.012,z-.002,r(.043,.089),.005,M.plain,0x5c4d3c)
  }
  f.w.detail(2,()=>tag(t,'stamp',.143,.467,-.219,.134,.033))
  const q=f.child(.382*a,0,-.417,-.053)
  q.box(0,.279,0,.383,.558,.398,M.wood,0x543929)
  q.panel(0,.273,-.201,.342,.509,M.plain,0x282524)
  for(const [y,R] of [[.192,.146],[.42,.071]]){
    q.bar([0,y,-.202],[0,y,-.217],R,M.metal,0x807460,13,R,1)
    q.bar([0,y,-.218],[0,y,-.223],R*.919,M.mesh,0x44423e,13,R*.877,1)
    q.bar([0,y,-.224],[0,y,-.236],R*.371,M.plain,0x242526,9,R*.28,1)
  }
  f.wire([-.217,.757,-.394],[.117,.757,-.136],.628,.011,ink,10)
  f.wire([-.179,.757,-.392],[.156,.757,-.125],.554,.008,0x653827,10)
}

// A spool lying on its side with the free end of the solder still uncoiled.
// Tiny detachable parts only enter the close-up batch.
function benchWear(f,a,r){
  const q=f.child(.776*a,.805,-.661,-.42)
  const axle=z=>[0,.042,z]
  for(const t of [-1,1]){
    const z=t*.043
    q.bar(axle(z),axle(t*.05),.042,M.plain,0x374331,12,.042,1)
    q.bar(axle(t*.05),axle(t*.051),.024,M.plain,0xb7a563,9,.024,1)
    q.bar(axle(t*.051),axle(t*.052),.012,M.plain,0x2d2821,8,.012,1)
  }
  for(let k=0;k<4;k++){
    const z=-.043+k*.0215
    q.bar(axle(z),axle(z+.0215),k===3?.026:.033,M.glass,k%2?0x877e70:0xacae9f,10)
  }
  pipe(q,[[-.028,.031,.012],[-.06,.012,.009],[-.105,.002,-.012],[-.143,.002,.01]],.002,0xaaa799,M.glass,3)
  const d=f.child(.426*a,.805,-.633,.24)
  d.box(0,.008,0,.062,.016,.023,M.plain,0x1d211e)
  d.floor(-.016,.0165,0,.016,.006,M.plain,0x84867a)
  for(let k=0;k<7;k++)for(let s of [-1,1]){
    const x=.008*(k-3)
    d.face([x,.01,.011*s],[x+.003,.01,.011*s],[x+.003,.0003,.017*s],[x,.0003,.017*s],M.plain,0xbeb7a2)
  }
  for(let i=0;i<4;i++){
    const t=d.child(-.044+.032*i,.0035,-.037-r(0,.038),r(-1.18,1.02))
    t.bar([0,0,-.01],[0,0,.009],.0025,M.plain,0x857967,4)
    t.bar([0,.001,.009],[0,.001,.013],.0045,M.metal,0xb1a488,6,.0045,1)
  }
  for(let i=0;i<30;i++){
    const x=r(-.38,.95),z=r(-.749,-.381),l=r(.004,.041)
    const p=(u,v)=>[x+u,.8053+i*.000016,z+v]
    f.face(p(-l,0),p(0,-.002),p(l,.003),p(.003,.001),M.wood,i%3?0x4d3224:0x9a7752)
  }
  // Patches of curled masking tape continue over the chipped front edge.
  for(const x of [-.704*a,-.346*a,.284*a]){
    const w=r(.015,.038),h=r(.02,.045),l=r(.042,.09),c=tint(0xc1a070,r(.7,1))
    f.face([x,.8057,-.761],[x+w,.8057,-.761],[x+w-.012,.8057,-.762+l],[x-.008,.8057,-.766+l],M.cloth,c)
    f.face([x+.005,.805-h,-.761],[x+w+.004,.8-h,-.761],[x+w,.8057,-.761],[x,.8057,-.761],M.cloth,c,.82)
  }
}

// A Bakelite-handled soldering iron rests on a bent piece of tin. The
// width-dependent centreline keeps the tip clear of the PCB on narrow stalls.
function iron(f,a){
  const x=-.147-.174*a
  const q=f.child(x,.805,-.543,.02+.127*(a-1.03))
  q.box(0,.004,0,.05,.008,.259,M.metal,0x725e4b)
  q.floor(0,.0086,-.081,.031,.058,M.plain,0x42342a)
  for(const t of [-1,1]){
    q.face([t*.025,.008,-.044],[t*.025,.008,-.014],[t*.01,.059,-.023],[t*.01,.059,-.04],M.metal,0x898474)
  }
  const centre=z=>[0,.048-.198*z,z]
  q.bar(centre(.129),centre(.021),.015,M.plain,0x762f20,8,.018,true)
  q.bar(centre(.025),centre(.012),.021,M.plain,0x392722,8,.02,1)
  q.bar(centre(.012),centre(-.091),.011,M.metal,0x947854,7,.009,1)
  q.bar(centre(-.091),centre(-.138),.005,M.plain,0x55352a,6,.001)
  f.wire([x+.004,.829,-.415],[x-.025,.832,-.142],.016,.004,0x614432,8)
  f.wire([x-.025,.832,-.142],[-.006,1.18,-.142],.053,.004,0x614432,8)
}

function powerStrip(f,a){
  const p=f.child(-.011,1.18,-.075)
  p.box(0,0,0,.424,.087,.067,M.plain,0xb9a781)
  p.box(.174,0,-.037,.031,.05,.011,M.plain,0x782417)
  for(let k=0;k<4;k++){
    const u=-.153+.079*k
    p.panel(u,0,-.034,.074,.076,M.plain,0xe5d9ae)
    if(k<3)p.box(u,0,-.054,.044,.031,.039,M.plain,k===1?ink:0x765132)
    else for(const t of [-1,1]){
      p.panel(u+t*.009,.016,-.036,.004,.012,M.plain,ink)
      p.panel(u+t*.012,-.018,-.036,.005,.014,M.plain,ink)
    }
  }
  f.wire([-.164,1.18,-.142],[-a*.207,.826,-.158],.033,.005,ink,7)
  f.wire([-.085,1.18,-.142],[-a*.65,.963,-.281],.182,.007,ink,9)
  f.wire([.198,1.18,-.074],[a-.081,1.191,-.078],.065,.006,0x8f8267,8)
  f.bar([a-.081,1.19,-.079],[a-.081,2.085,-.079],.006,M.plain,0x8f8267,4)
}

function crtWear(crt,tv){
  // Taped repair stub, vent slots and a small worn strip of front paint.
  const q=crt.child(-.4*tv,.7145*tv,-.284*tv)
  q.floor(0,.0008,.033,.079,.067,M.cloth,0xb19867)
  // Leave enough room for the curved glass and projecting plastic surround.
  const p=(x,h,d=0)=>[x,-h,-.027-h*.35-d]
  q.face(p(-.04,.009),p(.04,.009),[.04,.0008,0],[-.04,.0008,0],M.cloth,0xd9c592)
  q.face(p(-.04,.072),p(.041,.077),p(.04,.009),p(-.04,.009),M.cloth,0xcbb98f)
  const uv=slipUV(crt.w,'tag')
  if(uv)q.face(p(-.04,.072,.0009),p(.041,.077,.0009),p(.04,.009,.0009),p(-.04,.009,.0009),M.sign,0xffffff,1,uv)
  tag(crt,'badge',0,.081*tv,-.285*tv-.0008,tv*.094,tv*.024)
  q.floor(.004,.0012,.054,.025,.077,M.cloth,0xa88a59)
  for(let t of [-1,1]){
    const side=crt.child(t*.5007*tv,.398*tv,-.175*tv,-t*Math.PI*.5)
    for(let i=0;i<11;i++)side.panel(0,i*.018,0,.088,.006,M.plain,0x302f2a)
    side.panel(0,-.114,0,.105,.065,M.plain,0x564e3c)
    tag(side,'spec',0,-.114,-.0008,.101,.061)
    for(const i of [-1,1])for(const j of [-1,1]){
      side.bar([i*.047,-.114+j*.027,.001],[i*.047,-.114+j*.027,-.002],.002,M.metal,0x524635,4,.002,1)
    }
  }
  for(let j=0;j<4;j++)crt.panel((-.29+.068*j)*tv,.074*tv,-.283*tv,.024,.002,M.plain,0x50483b)
}

export default function repairStand(f,width=2.7,seed=58){
  const a=clamp(width/2,1.03,1.35),r=rng(seed^0x53c57)
  const w=2*a-.085,tx=-a*.65,tv=.578*a
  canopy(f,a,r)
  toolRail(f,a,r)
  // table() owns the single collision rectangle. Foot ferrules close the
  // 10 mm reveal under its timber legs on level street paving.
  table(f,0,-.393,w,.734,.805,0x795339,M.wood,[
    [tx,-.015,tv*.436,tv*.246],[-a*.207,.152,.105],[-.092,-.147,.182,.1],[-.147-.174*a,-.15,.025,.12],
    [a*.234,.096,.086,.05],[a*.647,.034,a*.25,.165],[.776*a,-.268,.037,.048]
  ])
  for(let s of [-1,1])for(let j of [-1,1]){
    const u=s*(w/2-.066),z=-.393+j*.301
    f.box(u,.021,z,.074,.042,.075,M.metal,0x504236,1,4)
  }
  f.w.detail(1,()=>{
    const crt=f.child(tx,.805,-.408,-.072)
    television(crt,0,0,0,tv,r()<.47?0x918b74:0x686963)
    // The factory plinth stops just above the case's reference plane.
    for(let t of [-1,1])crt.box(t*.307*tv,.003,0,.058,.006,.368*tv,M.plain,0x211f1c)
    f.w.detail(2,()=>crtWear(crt,tv))
    taskLight(f,-a*.207,.805,-.241,0x436560)
    parts(f,a,r)
    stored(f,a,r)
  })
  f.w.detail(2,()=>{
    depositSlip(f,a)
    junction(f,a)
    powerStrip(f,a)
    multimeter(f,a*.234)
    chassis(f,-.092)
    iron(f,a)
  })
  f.w.detail(3,()=>benchWear(f,a,r))
  placard(f,paper,a-.108,.435,-.762,.131,.54)
}
