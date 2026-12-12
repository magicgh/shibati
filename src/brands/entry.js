// Notes and worn print on the grocer's door, fridge and freezer. These use
// three existing fixtures and do not add any interactive or solid geometry.
import { M, rng, cos, sin } from '../math.js'
import { jot } from '../handwriting.js'
import { card, skin } from './print.js'
import { faceArt, tianyouSeal } from './tianyouArt.js'
import pastry from './pastry.js'

const sheet='entry/delivery'
const W=352,H=320
const rects={
  door:[3,3,150,211],
  dairy:[159,3,190,261],
  service:[3,220,91,46],
  latch:[100,220,53,46],
  plate:[3,273,151,42],
  freezer:[160,273,145,42],
  seal:[311,273,38,42]
}
const blue='#26395d',red='#a33126'
function draw(ctx){
  function cell(id,color,make){
    const [x,y,w,h]=rects[id]
    ctx.save()
    ctx.translate(x,y)
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    ctx.fillStyle=color;ctx.fillRect(0,0,w,h)
    make(w,h)
    const r=rng(1981+y*w)
    for(let i=0;i<w*h*.019;i++){
      ctx.fillStyle=r()>.4?'#5f352028':'#fffbe937'
      ctx.fillRect(r(0,w),r(0,h),r(.25,1.8),r(.23,1.12))
    }
    ctx.restore()
  }
  const pen=(s,x,y,w,h,col,seed)=>jot(ctx,s,x,y,w,h,col,'pen',seed,.003)
  const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const printed=(s,x,y,w,h,c)=>{
    ctx.fillStyle=c
    ctx.font='600 '+h+'px "Noto Serif CJK SC",serif'
    ctx.textBaseline='middle'
    ctx.textAlign='center'
    ctx.fillText(s,x,y,w)
  }
  const path=(d,c,width)=>{
    const p=new Path2D(d)
    if(width){
      ctx.lineWidth=width
      ctx.strokeStyle=c
      ctx.stroke(p)
    }else{
      ctx.fillStyle=c
      ctx.fill(p)
    }
  }
  cell('door','#e7d7ad',(w,h)=>{
    for(let i=0;i<10;i++)fill(0,18+i*21,w,.65,'#85949d99')
    fill(8,0,.6,h,'#a35e4c88')
    // The two foxed corners and blue graphite are on the original paper.
    // Separate strips of yellowing tape continue over the shutter ridges.
    for(const [x,y,r] of [[142,200,27],[29,-4,43],[15,150,11]]){
      const stain=ctx.createRadialGradient(x,y,0,x+3,y+2,r)
      stain.addColorStop(0,'#b575343b')
      stain.addColorStop(.89,'#8b5d301a')
      stain.addColorStop(.92,'#8148312b')
      stain.addColorStop(1,'#915d2b00')
      fill(0,0,w,h,stain)
    }
    tianyouSeal(ctx,13,11,29,32)
    pen('天友鲜奶',45,10,95,31,blue,3)
    // Inexpensive red marker, darker on the second pass.
    ctx.globalAlpha=.48
    pen('送奶',19.8,53.45,116,53,red,88)
    pen('到家',22.7,106.45,110,50,red,22)
    ctx.globalAlpha=1
    pen('送奶',19,54,116,53,red,88)
    pen('到家',22,106,110,50,red,22)
    pen('提前一天登记',12,174,130,22,blue,76)
    path('M13 165Q60 162 139 161.3M25 167L130 163.4','#ae392c',1.3)
    path('M0 104Q64 103 150 106','#70412e3f',1)
    path('M0 105Q64 104 150 107','#fff5c49f',1)
  })
  // A shop-made poster. The small carton on it uses the actual print from
  // the refrigerated stock. Its narrow folded side is drawn in perspective.
  cell('dairy','#ded3ae',(w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#206095');g.addColorStop(.46,'#80bfd3');g.addColorStop(1,'#efe5bd')
    fill(4,4,w-8,h-8,g)
    path('M4 128Q20 106 43 118T76 125T107 112T145 116Q163 119 186 109V185H4Z','#739677')
    path('M4 153C56 107 114 171 186 122V183H4Z','#b9c879')
    path('M4 169C45 154 90 166 137 146L186 141V250H4Z','#76944d')
    path('M4 159C48 146 57 158 119 149C83 154 14 160 4 167Z','#e5d577')
    path('M4 169C25 168 46 187 70 178S135 195 186 166V257H4Z','#f5e9c4')
    for(let i=0;i<8;i++){
      const u=7+23*i
      path('M'+u+' 151l3 -8 3 7 2 -12 3 10 4 -6 2 9Z','#c5c575')
    }
    tianyouSeal(ctx,12,12,35,38)
    printed('重庆天友',117,33,120,28,'#23537c')
    printed('重庆天友',116,31,120,28,'#fff4cf')
    path('M49 202Q67 214 161 195Q173 214 64 216Z','#4b654548')
    ctx.save()
    ctx.translate(48,62);ctx.rotate(-.083)
    path('M81 0L108 10V144L81 142Z','#ded8b9')
    path('M81 0L108 10L96 23Z','#f6edca')
    path('M81 0L96 23L81 19Z','#bcb397')
    path('M86 65L103 69V108L86 105Z','#37688a')
    for(let j=0;j<10;j++){
      path('M87 '+(69+3.54*j)+'l14 2.6','#afc9d0',.87)
      path('M87 '+(36+j*2.45)+'l15 3','#678699',.82)
    }
    faceArt(ctx,81,142)
    ctx.restore()
    path('M4 158Q7 151 18 174T40 171Q45 183 53 188Q65 198 77 179Q82 203 108 196T136 167Q148 190 162 165Q168 173 186 145V174Q126 237 52 211Q31 209 4 181Z','#ece7cf')
    path('M4 172Q35 212 58 206Q98 223 147 198Q166 196 186 164V171Q156 218 78 218Q25 211 4 184Z','#b9c9c0')
    path('M4 162Q36 207 60 198T89 202Q154 216 186 158V166Q131 236 47 202Q27 198 4 179Z','#fffbe6')
    for(const [x,y,r] of [[21,165,3.8],[29,177,1.9],[41,171,2.1],[166,160,3.2],[183,142,2]]){
      ctx.fillStyle='#fcf8e7';ctx.beginPath();ctx.ellipse(x,y,r,r*1.4,-.32,0,Math.PI*2);ctx.fill()
    }
    printed('纯 牛 奶',94,235,128,25,'#254d78')
    const fade=ctx.createLinearGradient(0,0,w,h)
    fade.addColorStop(0,'#54411316')
    fade.addColorStop(.47,'#fffac71a')
    fade.addColorStop(.62,'#d0ad7741')
    fade.addColorStop(1,'#74502f5c')
    fill(0,0,w,h,fade)
    for(let i=0;i<3;i++){
      const y=62+64*i
      path('M1 '+y+'q45 -2 188 1','#5d443b50',.86)
      path('M1 '+(y+1.2)+'q45 -2 188 1','#fffbe996',.87)
    }
    for(let i=0;i<52;i++){
      const x=(i*57.9)%w,y=i%2?6:256
      fill(x,y+(i%9-4),i%5+.35,1.2,'#74583b55')
    }
  })
  cell('service','#decfa9',()=>{
    fill(2,2,87,22,'#295867')
    for(let j=0;j<3;j++){
      const a=Math.PI*j/3
      path('M'+(15-8*cos(a))+' '+(13-8*sin(a))+'l'+16*cos(a)+' '+16*sin(a),'#e8d4b5',1.2)
    }
    printed('冷柜巡检',55,13,60,14,'#f4e5bf')
    fill(3,43,85,.8,'#765937')
    pen('正常',16,25,40,17,blue,2)
    path('M66 34L69 39 82 27',red,1.9)
  })
  cell('latch','#deb870',()=>{
    pen('拉',5,3,43,40,'#552619',19)
  })
  cell('plate','#b1ab97',()=>{
    fill(2,2,147,18,'#3b4b45')
    printed('冷藏陈列柜',75,11,142,14,'#d5dacc')
    printed('额定电压  220伏',73,31,129,12,'#292f2c')
  })
  cell('freezer','#c8b588',()=>{
    fill(1,2,143,38,'#193f47')
    fill(3,4,139,34,'#c1ae81')
    printed('卧式冷冻柜',76,21,136,27,'#344443')
  })
  cell('seal','#ecd9a5',()=>{
    ctx.beginPath();ctx.arc(18,21,16.8,0,Math.PI*2)
    ctx.strokeStyle='#ba4a3b';ctx.lineWidth=1.7;ctx.stroke()
    printed('合格',18,21,30,13,red)
  })
}
card(sheet,'鲜奶登记与冰柜铭牌',W,H,draw)
function patch(f,id,quad,shade=1,u=0,v=0,w=1,h=1){
  const [x,y,d,b]=rects[id]
  skin(f,sheet,quad,shade,(x+(d-1)*u)/(W-1),1-(y+(b-1)*(1-v))/(H-1),w*(d-1)/(W-1),h*(b-1)/(H-1))
}
// The paper has shallow rolling folds, including the bottom edge that no
// longer lies flat. Each crease carries one continuous piece of the artwork.
function page(f,id,x,y,z,w,h,slope){
  function p(u,v){
    const peel=(1-Math.min(1,5*v))**2
    const edge=peel*(.002+.015*u**7+.004*(1-u)**6)
    const dogEar=peel*u**9
    const lift=.00043+.00012*sin(6*u+14*v)+(v===.501?.001:0)
    return [x+(u-.5)*w-slope*(v-.5)*h-.004*dogEar,
      y+(v-.5)*h+slope*(u-.5)*w+.006*dogEar+.0013*peel*cos(23*u),z-lift-edge]
  }
  const xs=[0,.053,.49,.86,.952,1],ys=[0,.048,.177,.478,.501,.516,1]
  const shades=[.816,.902,.976,.94,1.04,.93,.988]
  for(let j=0;j<ys.length-1;j++){
    for(let i=0;i<xs.length-1;i++){
      const a=xs[i],b=xs[i+1],c=ys[j],d=ys[j+1]
      patch(f,id,[p(a,c),p(b,c),p(b,d),p(a,d)],[shades[j],shades[j]-.02,shades[j+1],shades[j+1]],a,c,b-a,d-c)
    }
  }
  for(let i=0;i<xs.length-1;i++){
    const a=p(xs[i],0),b=p(xs[i+1],0)
    const hem=t=>[t[0],t[1]-.00056,t[2]+.0005]
    f.face(hem(a),hem(b),b,a,M.cloth,0xb59c72)
  }
}

// Thin gum-backed strips with torn ends rather than plain rectangles.
function tape(f,x,y,z,w,h,angle,t){
  const p=(u,v,d=0)=>[x+w*u-angle*v*h,y+v*h+angle*u*w,z-d]
  const edge=[-.5,-.41,-.13,.012,.27,.39,.5]
  for(let i=0;i<edge.length-1;i++){
    const point=(a,side)=>p((.501+.043*sin(89*a+t*side))*side,a)
    const a=edge[i],b=edge[i+1],c=0xb49865
    f.face(point(a,-1),point(a,1),point(b,1),point(b,-1),M.cloth,c,i===2?1.11:.92+.047*cos(i+t))
  }
  f.face(p(-.45,.34,.00013),p(.3,.29,.00013),p(.429,.34,.00013),p(-.45,.407,.00013),M.plain,0xd6bc8a)
  f.face(p(-.451,.31,.00022),p(-.36,-.42,.00022),p(-.342,-.43,.00022),p(-.41,.38,.00022),M.plain,0x896539)
}

function badge(q,id,x,y,z,w,h,a=0){
  const p=(i,j)=>[x+w*i-j*h*a,y+h*j+i*w*a,z]
  patch(q,id,[p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],[.91,.96,1,.971])
}

// All fittings point toward -z. The visible end is flat, so consecutive
// quads can share a rim point instead of a dense triangle fan at the centre.
function plated(f,x,y,z,depth,r,s,col,n,shade=1,closed=true){
  f.bar([x,y,z],[x,y,z-depth],r,M.metal,col,n,s,false,shade)
  if(!closed)return
  const at=k=>[x+s*cos(2*Math.PI*k/n),y+s*sin(2*Math.PI*k/n),z-depth]
  for(let k=1;k<n-1;k+=2)f.face(at(0),at(k),at(k+1),at(k+2),M.metal,col,shade)
}
function fastener(f,x,y,z,r,angle){
  // Hardened slot and a discoloured washer. The head sits on the plate.
  const p=(u,v)=>[x+(u*cos(angle)-v*sin(angle))*r,y+(u*sin(angle)+v*cos(angle))*r,z-.00103]
  plated(f,x,y,z,.0009,r,r*.89,0x968267,6,.79)
  f.face(p(-.74,-.115),p(.74,-.115),p(.74,.115),p(-.74,.115),M.plain,0x241e1a)
}

export function doorstep(f,a){
  // The ribs of the existing folded shutter project to z=-.0745 m.
  const q=f.child(a-.245,1.681,-.0745)
  page(q,'door',0,0,0,.162,.228,.044)
  tape(q,-.068,.105,-.00084,.035,.017,.124,2)
  tape(q,.067,.11,-.0008,.033,.021,-.197,4)
  // Rust shadows from a previous strip of cellophane at the door edge.
  for(let j=0;j<8;j++){
    const x=.071+.005*sin(21*j),y=-.1475+.016*sin(j*4)
    q.panel(x,y,-.0002,.005+.0013*(j%3),.006+.009*cos(j)**2,M.cloth,0x816740,.9)
  }
}

export function coolerMarks(q,side){
  // Divide at the peeling corner. The lower-right point is pulled forward,
  // leaving the actual red enamel visible through the gap.
  const corner=(u,v,delta=0)=>[-.2385+u*.477-.654*.009*(v-.5),
    .947+v*.654+.477*.009*(u-.5),.00004-delta]
  const a=.905,b=.069
  patch(side,'dairy',[corner(0,0),corner(a,0),corner(a,1),corner(0,1)],.957,0,0,a,1)
  patch(side,'dairy',[corner(a,b),corner(1,b),corner(1,1),corner(a,1)],.96,a,b,1-a,1-b)
  patch(side,'dairy',[corner(a,0),corner(.974,.034,.014),corner(1,b),corner(a,b)],
    [.963,.581,.93,.966],a,0,1-a,b)
  q.w.detail(2,()=>{
    tape(side,-.177,1.598,-.00051,.087,.031,.064,4)
    tape(side,.172,1.6,-.0005,.077,.034,-.11,5)
    side.face(corner(a,.002,.00032),corner(a,.0003,.00052),corner(1,b,.00052),
      corner(.997,b,.00048),M.cloth,0xc0a27e,.92)
    // Gloss of yellowed tape and the narrow dirty edge left after a repair.
    tape(side,.117,.941,-.0009,.055,.025,-.107,1)
    side.panel(.133,.922,-.00013,.039,.002,M.cloth,0xa66643,.95)
    side.panel(.11,.923,-.00022,.007,.004,M.cloth,0xa05b3b)
    // Faded enamel plate below the repair record.
    side.box(.021,.518,-.00054,.223,.059,.0021,M.metal,0x6b685b,.97,1)
    badge(side,'plate',.021,.518,-.00195,.197,.054)
    for(const s of [-1,1])fastener(side,.021+.105*s,.518,-.0017,.0038,s*.39)
    // Front rack clear of milk at 1.337 m. Attach both ends to the upper lip.
    for(const x of [.021,.186])clip(q,x,1.678,-.299,.018)
    // The small pull decal is on the outer extruded aluminium, above the grip.
    badge(q,'latch',-.291,1.373,-.30786,.035,.031,.04)
    for(const y of [.913,1.285]){
      q.box(-.291,y,-.321,.029,.037,.027,M.plain,0x40392b,.87,1)
      q.panel(-.291,y-.013,-.335,.027,.003,M.glass,0x625744)
    }
    // Tiny knocks around the pull and its fixings. No opaque plane is
    // introduced between the camera and the bottles and milk cartons.
    for(let i=0;i<15;i++){
      const y=.881+i*.028+.009*cos(i*13)
      const x=-.29+.0124*sin(i*51)
      q.panel(x,y,-.30792,.001+.005*sin(i*47)**2,.004+.013*cos(i*33)**2,M.metal,i%3?0x736454:0xbeac85)
    }
    for(const side of [-1,1]){
      const hinge=q.child(.305,.98+side*.624,-.311)
      hinge.box(.002,0,0,.045,.078,.008,M.metal,0x746d58,.92,1)
      hinge.bar([.021,-.04,-.004],[.021,.04,-.004],.006,M.metal,0x9b8967,7,.006,1)
      for(const t of [-1,1])fastener(hinge,-.005,.024*t,-.004,.0037,.37*t+side)
      hinge.panel(.021,.011,-.0103,.011,.0018,M.plain,0x453322)
    }
  })
}

export function freezerMarks(q){
  badge(q,'freezer',.391,.512,-.35045,.147,.031)
  // A stamped zinc hasp bridges the old blue rim and the sliding glass.
  const g=q.child(-.026,.768,-.359)
  // Three straight sections and two chamfered folds around the stamped rim.
  const rim=[[-.018,-.039],[.018,-.039],[.026,-.032],[.026,.026],[-.026,.026],[-.026,-.032]]
  const p=([x,y],d)=>[x,y,d]
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length]
    const c=[0,-.005,-.00343]
    g.face(c,p(a,-.00343),p(b,-.00343),p(b,-.00343),M.metal,0x948264,[.98,.87,.87,.87])
    g.face(p(a,-.0001),p(b,-.0001),p(b,-.00343),p(a,-.00343),M.metal,0x827255,[.6,.6,.95,.95])
    g.face(p(a,-.00356),p(b,-.00356),[b[0]*.948,b[1]*.95,-.00358],[a[0]*.948,a[1]*.95,-.00358],
      M.metal,0xc4ac83,.84)
  }
  g.box(0,.04,-.003,.044,.029,.002,M.metal,0x84735c,.91,1)
  g.bar([-.026,.026,-.004],[.026,.026,-.004],.0055,M.metal,0xafa48c,8,.0055,true)
  g.panel(0,.005,-.00392,.028,.037,M.metal,0xb99c6a)
  g.panel(0,.004,-.00433,.014,.027,M.plain,0x38332b,.78)
  g.panel(0,-.017,-.00391,.021,.002,M.plain,0x695337)
  for(const s of [-1,1]){
    fastener(g,.017*s,-.026,-.0037,.0046,.74*s+.63)
    fastener(g,.013*s,.045,-.00415,.0036,.34*s-.44)
    g.panel(.011*s,.026,-.0101,.0024,.011,M.plain,0x483d35,.77)
    g.panel(.011*s,.001,-.0042,.0017,.024,M.metal,0x705438)
  }
  for(let i=0;i<15;i++){
    const x=.0191*cos(39*i),y=.006+.012*sin(11*i)
    const z=Math.abs(x)<.014?-.00443:-.00386
    if(Math.abs(x)<.0075)continue
    g.face([x-.001,y,z],[x+.003,y+.001,z],[x+.002,y+.00145,z],[x,y+.0007,z],M.metal,i%2?0x745332:0xc6a76a)
  }
  // Bent catch and the thin shadow of a loop left sticking out of the slot.
  g.bar([0,-.006,-.0035],[.002,-.003,-.011],.002,M.metal,0xb79558,6)
  g.bar([.002,-.003,-.011],[.0025,.004,-.012],.002,M.metal,0xc6ae80,6)
  g.bar([.0025,.004,-.012],[0,.01,-.0035],.002,M.metal,0xa77e55,6)
  // Paired paper slips above the badge, following the positions of the
  // two faded stickers on the old street's ice chest in the archive view.
  badge(q,'service',.36,.638,-.34848,.146,.072,.027)
  badge(q,'seal',.475,.646,-.34847,.059,.066,-.04)
  // Punches for the louvres bend away from the cavity and catch the light.
  for(let i=0;i<10;i++){
    const v=.164+.019*i,l=.326,r=.5
    q.face([l,v+.002,-.355],[r,v+.002,-.355],[r,v+.008,-.3496],[l,v+.008,-.3496],M.metal,0x92846a,[.7,.75,1.2,1.14])
    q.face([l,v,-.354],[r,v,-.354],[r,v+.002,-.355],[l,v+.002,-.355],M.plain,0x50483e)
  }
  for(const s of [-1,1])fastener(q,.411+s*.096,.248,-.3492,.0037,s+.31)
  // The remaining gum is darker than the freezer's original enamel. Lower
  // edges wander with the strip of paper that was once glued over the rust.
  // The old print only survives along part of that continuous torn edge.
  const rnd=rng(6032)
  const islands=[
    [-.411,.212,.124,.025,-.063,0x995541],
    [-.285,.214,.043,.018,.066,0xb0aa77],
    [-.181,.175,.093,.041,-.032,0x6d837d],
    [-.086,.169,.157,.021,-.034,0xb59c69],
    [.135,.182,.086,.024,.078,0x977556],
    [.196,.132,.072,.013,.104,0x698582]
  ]
  for(const [x,y,w,h,angle,col] of islands){
    const n=Math.ceil(w/.013),phase=rnd(0,5)
    let prev
    for(let i=0;i<=n;i++){
      const u=i/n
      const a=x+u*w,b=y+u*w*angle
      const e=h*(.13+.076*sin(19*u+phase)+rnd(-.043,.062))
      const k=h*(.74+.22*sin(7*u+phase)+rnd(-.093,.13))
      const fade=i===0||i===n?.245:1
      const base=b+e,top=base+(k-e)*fade
      const next=[[a,base,-.34836],[a,top,-.34839],
        [a,base+(top-base)*rnd(.087,.26),-.34869],
        [a,base+(top-base)*rnd(.59,.86),-.34872]]
      if(i){
        q.face(prev[0],next[0],next[1],prev[1],M.cloth,0xb0956c,[.94,.97,.89,.9])
        if(i<n&&i>1&&rnd()>.23)q.face(prev[2],next[2],next[3],prev[3],
            M.cloth,rnd()<.25?col:0xd2bd90,rnd(.86,1))
      }
      prev=next
    }
  }
  q.panel(-.469,.179,-.354,.002,.015,M.plain,0xd8c596)
}
// A price tag is held by the cabinet's existing glass channels. Register
// notes and return slip are gripped under the timber and aluminium headers.
function clip(q,x,y,z,tilt=0){
  const p=(u,v,d)=>[x+u,y+v+u*tilt,z+d]
  q.face(p(-.009,-.021,-.0012),p(.009,-.021,-.0012),p(.009,0,-.0009),p(-.009,0,-.0009),M.metal,0x926940,[.55,.63,.84,.81])
  q.face(p(-.009,-.021,-.0012),p(.009,-.021,-.0012),p(.009,-.017,-.002),p(-.009,-.017,-.002),M.metal,0xb69969,1.18)
  q.face(p(-.009,-.002,-.001),p(.009,-.002,-.001),p(.009,.001,.004),p(-.009,.001,.004),M.metal,0x8b7d68,.66)
  q.panel(x,y-.006,z-.00143,.002,.009,M.plain,0x463526)
}

// The short plated strip on the overlap of two old sliding glass doors.
// A folded clip wraps the edge, its plating worn first at the bends.
function cabinetCatch(q){
  const g=q.child(-.232,.694,-.3401)
  const dark=0x4e483a,brass=0x9b865f,nickel=0xb5ad94
  g.box(-.006,0,-.001,.017,.016,.002,M.metal,nickel,.92,1)
  g.box(-.013,0,.003,.002,.016,.009,M.metal,brass,.9,7)
  g.box(-.006,0,.008,.017,.016,.002,M.metal,dark,.86,3)
  g.panel(-.003,.006,-.00226,.009,.001,M.glass,0xddceab)
  g.panel(-.011,-.002,-.00231,.003,.008,M.metal,0x725537,.91)
  g.box(.054,.0005,-.001,.106,.008,.0016,M.metal,0x8e886f,.97,1)
  g.panel(.054,.004,-.00184,.105,.001,M.glass,0xc3b99d)
  for(let i=0;i<24;i++){
    const x=.002+i*.0043
    g.face([x,-.005,-.0018],[x+.0017,-.005,-.0018],[x+.00425,-.00345,-.0018],[x,-.00345,-.0018],
      M.metal,brass,[.57,.66,.97,.96])
  }
  g.face([.107,-.004,-.0018],[.109,-.002,-.0018],[.109,.002,-.0018],[.107,.0045,-.0018],M.metal,0xaea186)
  const c=g.child(.028,0,-.0019)
  plated(c,0,0,0,.0043,.0135,.013,0x958860,12,1,false)
  plated(c,0,0,-.0043,.0014,.013,.0119,nickel,12)
  plated(c,0,0,-.0057,.012,.0093,.0091,0xab9d7c,12)
  plated(c,0,0,-.0177,.0009,.0081,.0079,dark,10)
  plated(c,0,0,-.0186,.0005,.0077,.0077,0xbaac8a,10)
  c.panel(0,0,-.01934,.009,.0015,M.plain,0x34291e)
  c.panel(.0007,-.0001,-.01942,.0028,.0035,M.plain,0x3f3021)
  c.panel(-.003,.001,-.0194,.003,.00043,M.glass,0xe1ce9c)
  for(let i=0;i<7;i++){
    const a=i*.91
    const x=.0105*cos(a),y=.0105*sin(a)
    c.panel(x,y,-.00582,.001+.001*cos(i*3)**2,.00088,M.metal,i%3?0x766045:0xdbcca0)
  }
}

export function cashier(q){
  // Six irregular rows fit the existing 405 mm opening. The empty slot
  // behind the strip nearest the clerk is where the last box was taken.
  for(const [i,n] of [2,3,1,2,3,2].entries()){
    for(let j=0;j<n;j++){
      const x=-.089+i*.062+.002*sin(17*i+j)
      const z=-.276+j*.038+[.011,-.003,.032,0,.017,-.001][i]+.003*sin(45*i+j)
      const twist=(i===2?.183:.077)*sin(17*i+j)
      pastry(q.child(x,.226,z,twist),{variant:'single',seed:i<3?2:1,lite:j>0})
    }
  }
  // A cut-down carton holds the small boxes. Its four walls rest directly
  // on the old shelf. A hand-cut notch exposes the opening of the tray.
  const tray=q.child(.067,.226,-.225)
  tray.box(0,.022,.079,.387,.044,.002,M.cloth,0x92714b,1,4)
  for(const side of [-1,1]){
    const p=tray.child(.192*side,0,0,-side*Math.PI/2)
    const at=(z,h,d)=>[side*z,h,d]
    p.face(at(-.081,0,0),at(.079,0,0),at(.079,.044,0),at(-.081,.024,0),
      M.cloth,0xb18d58,[.66,.77,.87,.94])
    p.face(at(-.081,.024,0),at(.079,.044,0),at(.079,.044,-.0017),at(-.081,.024,-.0017),
      M.cloth,0xd4b382)
  }
  const edge=[[-.194,.024],[-.137,.024],[-.119,.021],[-.064,.023],
    [-.049,.021],[-.032,.013],[-.022,.011],[.006,.011],[.023,.019],[.047,.023],[.192,.024]]
  for(let i=1;i<edge.length;i++){
    const [x,h]=edge[i-1],[y,k]=edge[i]
    tray.face([x,0,-.081],[y,0,-.081],[y,k,-.081],[x,h,-.081],M.cloth,0xae8a5a,[.66,.64,.96,.99])
    tray.face([x,h-.0017,-.08135],[y,k-.0017,-.08135],[y,k,-.08135],[x,h,-.08135],M.cloth,0x806345)
    tray.face([x,h,-.0814],[y,k,-.0814],[y,k,-.0793],[x,h,-.0793],M.cloth,0xd7b684)
  }
  // A salvaged stripe and one snapped staple from the outer wrapping.
  tray.panel(.105,.0135,-.08143,.143,.005,M.cloth,0x824133,.93)
  tray.panel(.086,.0136,-.08164,.037,.005,M.cloth,0xb78e55)
  tray.panel(-.158,.0142,-.08185,.018,.002,M.metal,0x513b23)
  tray.panel(-.158,.0144,-.082,.014,.0009,M.metal,0xcaac73)
  // Locally made puffed rice. The shelf has 257 mm of vertical headroom,
  // so both bags can keep their actual dimensions, including the top seam.
  pastry(q.child(.331,.658,-.232,-.083),{variant:'rice',seed:150})
  pastry(q.child(.529,.658,-.211,.127),{variant:'rice',seed:203,lite:true})
  pastry(q.child(.661,.658,-.237,-.11),{variant:'single',seed:2})
  pastry(q.child(.662,.658,-.185,.132),{variant:'single',seed:1,lite:true})
  for(const x of [.395,.587])clip(q,x,.916,-.3379,.035)
  // A short overlap, a worn finger catch and darker seals suggest the
  // sliding glass without modelling an opaque sheet across the merchandise.
  q.box(-.232,.555,-.338,.005,.69,.004,M.metal,0x796951,.87,7)
  q.box(-.202,.771,-.344,.022,.097,.013,M.glass,0x79664b,.97,1)
  q.panel(-.201,.768,-.351,.013,.066,M.metal,0x453925)
  q.panel(-.199,.768,-.3515,.004,.053,M.glass,0xbc9b6c)
  q.panel(-.203,.806,-.3514,.013,.002,M.plain,0xe9c890)
  cabinetCatch(q)
  for(const y of [.224,.441,.656]){
    q.panel(0,y,-.3369,1.394,.002,M.metal,0xa5997b)
    for(const x of [-.695,-.25,.247,.697])q.panel(x,y-.009,-.3369,.003,.017,M.plain,0x554834)
  }
}
