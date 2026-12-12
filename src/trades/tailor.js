// Timber shop with a treadle table drawn onto the lane.
// The recessed display, shop counter and stair door share one masonry shell.
import { rng, M, floor, min, max, sin, cos, TAU, PI, mix, tint } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'
import benchNotes from './tailorBench.js'

const iron=0x35312a, brass=0xb98e52, pine=0x795337, teal=0x506657
const fabric=[0x36516b,0x685b6e,0xb36955,0xac996b,0x853e40,0x72847a,0x38555a,0xc7b99d]
const pick=(r,colors)=>colors[floor(r(0,colors.length))]
const bar=(f,a,b,d,c,m=M.metal)=>f.bar(a,b,d,m,c,4)

// Original brush paths in a 100-unit square. The faded wood plaque and service
// card are printed once into the shared atlas. No font or external asset.
const hand={
 幺:'M48 8 Q43 22 18 47 Q27 48 49 43 M70 23 Q52 49 10 82 Q42 80 80 72 M67 55 Q83 70 89 87',
 妹:'M27 10 Q22 34 10 58 L37 78 M6 38 L42 33 Q35 77 10 90 M48 30 Q66 30 85 25 M42 50 L92 45 M66 9 L65 91 M63 50 Q56 68 37 85 M69 50 Q79 66 94 76',
 裁:'M15 20 L50 17 M34 7 L33 30 M7 35 L91 29 M66 7 Q64 58 82 82 L91 87 L94 70 M78 10 L86 17 M32 40 L37 46 M9 51 L59 45 M31 52 Q21 68 6 77 M23 63 L21 89 L42 77 M54 54 L43 64 M34 57 Q42 66 56 71 M87 42 Q75 70 46 91',
 缝:'M25 10 L9 38 L25 35 M30 27 Q24 43 9 61 L27 56 M7 79 L30 69 M35 21 L44 30 M33 49 L43 46 L40 69 L32 78 Q40 73 56 82 Q69 86 95 82 M65 8 L52 23 M62 15 L84 12 Q78 28 51 39 M61 21 Q70 30 94 34 M55 45 L89 41 M56 55 L86 52 M49 66 L94 62 M71 38 L70 76',
 改:'M11 21 L41 18 L39 44 L13 48 L12 81 L44 62 M66 8 Q57 35 44 49 M58 30 L93 25 M81 31 Q73 77 37 91 M54 42 Q68 72 92 85',
 裤:'M16 9 L24 17 M7 31 L33 26 Q27 43 5 61 M19 47 L19 90 M20 48 L34 62 M35 42 L28 51 M63 6 L70 15 M93 19 L46 23 Q46 70 32 88 M49 39 L89 34 M70 24 L51 61 L91 55 M44 77 L94 70 M74 46 L73 92',
 脚:'M4 86 Q13 59 11 16 L29 13 L28 86 L21 84 M11 36 L28 33 M11 58 L28 54 M35 33 L61 29 M48 12 L47 48 M33 53 L63 48 M48 51 L34 81 L59 72 M54 64 L62 82 M69 92 L70 17 L90 14 L88 67 Q86 74 77 68',
 换:'M6 33 L35 28 M20 10 L19 84 L9 78 M6 61 L34 45 M58 9 L39 33 M55 17 L75 15 L62 34 M44 57 L44 37 L82 33 L82 54 M34 60 L93 54 M63 36 Q63 78 34 90 M63 59 Q71 76 93 86',
 拉:'M6 35 L35 28 M22 8 L20 84 L10 80 M6 63 L34 46 M57 11 L68 23 M38 37 L89 31 M45 45 L56 72 M80 41 L67 80 M31 84 L94 78',
 链:'M23 9 L6 37 M16 25 L33 21 M11 43 L30 40 M6 60 L32 55 M20 45 L19 85 L32 74 M38 21 L45 31 M34 49 L44 47 L42 69 L34 81 Q40 73 55 83 L93 84 M51 26 L89 21 M71 8 L54 48 L90 45 M49 64 L94 59 M75 33 L74 76'
}
function plaque(key,label,bg,fg,w,h,service=false){
 const paint=(g,W,H)=>{
   const r=rng(15401)
   g.fillStyle=bg;g.fillRect(0,0,W,H)
   for(let i=0;i<720;i++){
     g.fillStyle=r()<.47?'#432d180d':'#fff9cb13'
     g.fillRect(r(-.3,1)*W,r(0,H),r(1,W*.38),r(.33,2.2))
   }
   if(!service){
     g.lineWidth=2; g.strokeStyle='#ddb974b5'
     g.strokeRect(6,5,W-12,H-10)
     g.strokeRect(10,9,W-20,H-18)
     // Thin gilding and a painted pair of dressmaking shears rubbed dull.
     g.save()
     g.translate(71,H*.542);g.rotate(-.29)
     g.fillStyle='#dcb57b'
     g.fill(new Path2D('M-26 -18 L50 15 Q46 20 35 16 L-23 -11 Z M-27 17 L45 -23 Q46 -18 34 -12 L-22 22 Z'))
     g.lineWidth=5.3;g.strokeStyle='#d9ad70'
     g.stroke(new Path2D('M-25 -14 C-22 -36 -51 -35 -47 -20 C-45 -7 -31 -7 -25 -14 M-23 19 C-19 36 -52 42 -50 24 C-50 12 -27 6 -23 19'))
     g.beginPath();g.arc(9,-1,3.11,0,TAU);g.fillStyle='#463b28';g.fill()
     g.restore()
   }
   g.lineJoin='round';g.lineCap='round'
   for(let i=0;i<label.length;i++){
     const paths=hand[label[i]].split(/ +M/)
     g.save()
     const x=service?W*(i<3?.74:.254):W*(.177+.801*(i+.5)/4)
     const y=service?H*((i%3)+.5)/3:H*.52
     g.translate(x+r(-2,2),y+r(-3,3));g.rotate(r(-.074,.052))
     g.scale((service?W*.42:W*.161)/100,(service?H*.298:H*.77)/100)
     g.transform(1,0,-.05,1,-47,-50)
     // Uneven pressure and the splayed leading edge of the brush.
     g.strokeStyle=fg
     for(const path of paths){
       const d=new Path2D(path[0]==='M'?path:'M'+path)
       g.lineWidth=(service?4.4:7.35)*r(.76,1.134)
       g.globalAlpha=r(.88,1);g.stroke(d)
       g.save();g.translate(-1.22,1.26)
       g.globalAlpha=.45;g.lineWidth*=1.12;g.stroke(d)
       g.restore()
     }
     g.restore()
   }
   const wash=g.createLinearGradient(0,0,0,H)
   wash.addColorStop(0,'#47231390');wash.addColorStop(.278,'#b78a5403')
   wash.addColorStop(.66,'#f9d68719');wash.addColorStop(1,'#37201561')
   g.fillStyle=wash;g.fillRect(0,0,W,H)
   for(let i=0;i<41;i++){
     const x=r(0,W),y=r()<.5?r(0,13):r(H-14,H-1),w0=r(1.4,24)
     g.fillStyle=r()<.72?'#715335bc':'#35231cb0'
     g.beginPath();g.moveTo(x,y);g.lineTo(x+w0,y+r(-2,1))
     g.lineTo(x+w0*r(.41,.91),y+r(1,5));g.lineTo(x-2,y+r(-2,3));g.fill()
   }
   for(let i=0;i<2250;i++){
     const x=r(0,W),y=r(0,H)
     g.fillStyle=r()<.37?'#63452e69':'#ffeab69c'
     g.fillRect(x,y,r(.2,Math.min(x,W-x,y,H-y)<12?12:3.1),r(.5,2))
   }
 }
 addCard(key,w,h,paint)
 return {key,label,w,h,kind:'shop',widthPx:w,heightPx:h,bg:parseInt(bg.slice(1),16),fg:parseInt(fg.slice(1),16),paint}
}
const shop=plaque('tailor:plaque','幺妹裁缝','#34534e','#f1dfb0',704,144)
const services=plaque('tailor:paper','改裤脚换拉链','#cab591','#2e2b27',160,256,true)
function lettering(f,x,y,z,w,h,p){
 const uv=f.w.printed?cardUV(f.w.printed,p.key):[f.w.labels.push(p)-1+.001,.001,.998,.998]
 if(uv)f.panel(x,y,z,w,h,M.sign,0xffffff,1,uv)
}

function casement(f,w,r,c,open,paint,offset){
 const height=1.278,half=w/2
 f.box(0,-.072,-.045,w+.22,.13,.22,M.wood,pine,.84,1)
 f.panel(0,height/2,-.012,w+.077,height+.066,M.plank,iron,.69)
 f.panel(0,height/2,-.019,w,height,M.plain,0x231d19,[.84,.6,.34,.25])
 for(const s of [-1,1]){
   const moving=open&&s>0
   const g=f.child(s*half,0,-.063,moving?-s*r(.41,.61):0).child(-s*half/2,0,0)
   if(moving)f.panel(half*.759,.614,-.026,half*.454,1.258,M.night,0xac7752,[.57,.53,.36,.28])
   g.box(0,height/2,0,half,height,.062,M.wood,c,.91,moving?0:7)
   for(let i=0;i<2;i++)for(let j=0;j<3;j++){
     const y=.239+j*.403
     const paper=!moving&&r()<.142
     const col=paper?0xac9777:pick(r,[0x566466,0x373d3a,0x454c47])
     g.panel(half*(i-.5)*.46,y,-.034,.46*half-.032,.363,paper?M.cloth:M.glass,col,[.99,.91,.72,.67])
     if(moving)g.panel(half*(i-.5)*.46,y,.034,.46*half-.032,.363,M.glass,col,.62)
   }
   g.panel(-s*(half/2-.051),.463,-.045,.029,.139,M.metal,0x88714e)
 }
 f.w.detail(1,()=>{
   for(const t of [-1,1]){
     f.panel(t*(half+.034),.623,-.054,.061,1.362,M.wood,iron)
     for(let i=0;i<4;i++){
       const x=t*half+r(-.11,.098), h=r(.081,.321),dx=r(.01,.058),z=-.006-i*.0015
       const low=-h-.11
       f.face([x-dx*.37,low,z],[x+dx*.43,low+.032,z],[x+dx,-.106,z],[x-dx,-.106,z],M.peel,
         tint(paint,.956),[1,.96,.43,.55],[(offset+x-dx)/3.5,(3.577+low)/3.5,dx/1.75,h/3.5])
     }
   }
 })
}
// Household washing on a split cane outside the closed upper sash.
// The cloth doubles back over the pole and hangs short of the cable.
function airing(f,r,w){
 const outer=.33
 const edge=w*.5+.05, c=pick(r,[0xa89777,0x7e4138,0x56706a,0x725664])
 for(const s of [-1,1]){
   bar(f,[s*edge,.063,-.049],[s*edge,.625,-outer],.014,iron)
   bar(f,[s*edge,.591,-.045],[s*edge,.625,-outer],.012,iron)
 }
 f.bar([-edge-.08,.63,-outer],[edge+.07,.63,-outer],.021,M.wood,0xa97e50,5)
 const k=r(-.17,.18),wave=r(0,2),x=w*.66
 const cloth=(i,t,z=-.036)=>{
   const u=i/8-.5,a=22*u+wave
   return [x*(u-.035*t)+k,.65-t*(.797+.037*sin(a)+.096*u),
     -outer+z-(.005+.047*t)*sin(a+1.18*t)]
 }
 for(let i=0;i<8;i++){
   const a=cloth(i,0),b=cloth(i+1,0),p=cloth(i,0,.031),q=cloth(i+1,0,.031)
   f.face(p,q,b,a,M.cloth,c)
   f.face(p,q,cloth(i+1,.71,.077),cloth(i,.71,.077),M.cloth,c,.71)
   for(const [lo,hi,hue] of [[0,.824,c],[.824,.869,0xcdbb98],[.869,1,c]]){
     f.face(cloth(i,lo),cloth(i+1,lo),cloth(i+1,hi),cloth(i,hi),M.cloth,hue,[.81,.94,.98,.85])
   }
 }
 for(const s of [-1,1]){
   const x0=k+x*s*.361
   f.panel(x0,.643,-outer-.046,.021,.096,M.wood,0xbc9e60)
   f.panel(x0,.653,-outer-.05,.026,.011,M.metal,iron)
 }
}

function pipes(g,w,h,r){
 const x=w*.5-.242
 const zinc=0x817867
 g.bar([x,.243,-.069],[x,h-.156,-.069],.047,M.metal,zinc,6)
 g.bar([x,h-.166,-.069],[x,h-.02,.001],.048,M.metal,zinc,6)
 g.bar([x,.252,-.069],[x-.128,.135,-.072],.046,M.metal,zinc,6)
 for(const y of [.412,2.237,3.16,h-.276]){
   g.bar([x,y,-.069],[x,y+.064,-.069],.056,M.metal,tint(zinc,r(.67,.95)),6)
   g.panel(x,y+.026,-.027,.179,.042,M.metal,iron)
 }
 const sill=-.286*w
 g.box(sill,3.384,-.052,1.526,.091,.164,M.wood,pine,.84,1)
 g.box(-sill,3.384,-.052,1.526,.091,.164,M.wood,pine,.84,1)
 g.panel(sill,1.508,-.022,.961,.691,M.wood,0x755039,.95)
 g.panel(sill,1.508,-.029,.821,.577,M.mesh,0x2d302c,.73)
 for(let j=-2;j<=2;j++)g.panel(sill+.157*j,1.508,-.033,.019,.602,M.metal,iron)
 g.panel(sill,1.5,-.036,.861,.024,M.metal,iron)
 g.panel(sill,.969,-.025,1.02,.116,M.block,0x766852)
 for(let j=0;j<10;j++){
   const u=r(-.46,.46)*w,z=-.004-.001*j
   const low=r(.147,.493),long=r(.03,.089)
   g.face([u-long,2.549,z],[u+long,2.549,z],[u+.015,2.549-low,z],[u-.031,2.555-low,z],
     M.brick,0x785e49,[.4,.52,.91,.89])
 }
}

function shell(f,w,d,r){
 const a=w*.5, h=r(5.34,5.63),high=h+r(1.06,1.37),ridge=d*r(.42,.51),tile=pick(r,[0x514a41,0x454744,0x564e46])
 const paint=pick(r,[0xb19470,0xb6a787,0x9d9681]),frame=pick(r,[teal,0x4d665f,0x6f4d36])
 const wb=0x513a2c
 f.box(0,-1.19,d/2,w,2.62,d,M.block,0x6a5e4c,[.46,.49,.89,.85])
 f.box(0,1.336,(d+.91)/2,w,2.432,d-.91,M.brick,0x765b46,[.72,.72,.96,.89])
 for(const s of [-1,1])f.box(s*(a-.117),1.336,.455,.234,2.432,.91,M.brick,0x785940,.81)
 f.box(0,2.768,d/2,w,.436,d,M.plank,wb,.89)
 f.box(0,(h+2.982)/2,d/2,w,h-2.982,d,M.peel,paint,[.84,.98,.74,.71])
 f.box(0,2.976,.017,w,.155,.232,M.wood,wb,1,7)
 for(const s of [-1,1]){
   const g=f.child(s*a,0,d/2,-s*PI*.5)
   const b=d*.5,p=s*(ridge-b)
   g.face([-b,h,0],[b,h,0],[p,high,0],[p,high,0],M.brick,0x6a5442)
   g.panel(p,h+.312,-.004,.586,.352,M.plank,iron)
   g.panel(0,h,-.011,d,.177,M.wood,wb)
   g.panel(0,2.934,-.013,d,.154,M.wood,wb)
   for(const u of [-.279,.234]){
     const x=u*d
     g.panel(x,4.216,-.009,1.062,1.191,M.wood,frame)
     g.panel(x,4.216,-.013,.959,1.091,M.glass,0x3b403a,[.89,.94,.71,.51])
     g.panel(x,4.216,-.015,.055,1.174,M.wood,frame)
     g.panel(x,4.396,-.019,1.029,.064,M.wood,frame)
     g.panel(x,3.581,-.023,1.215,.107,M.wood,wb)
     g.panel(x*.59,4.195,-.023,.12,h-3.012,M.wood,wb)
   }
   g.panel(0,.292,-.022,d,.324,M.block,0x6a6052)
   g.panel(0,4.86,-.028,d,.106,M.wood,wb)
   const fade=rng(619+floor(h*1193)+s)
   f.w.detail(1,()=>{
     // A hand-applied lime skirt follows the subsiding course of brick.
     const at=(i,t)=>[d*(i/14-.5),.433+t*rise[i],-.014]
     const rise=Array.from({length:15},(_,k)=>fade(.096,.31)+.108*sin(.81*k))
     for(let i=0;i<14;i++){
       const x=d*(i/14-.5)
       g.face(at(i,0),at(i+1,0),at(i+1,1),at(i,1),M.peel,0x85745e,
         [.59,.74,fade(.82,.98),fade(.83,.96)],[x/3.1,.137,d/(14*3.1),.084])
     }
     for(const u of [-1,1]){
       g.face([u*.61,3.049,-.024],[u*.815,3.11,-.024],[u*1.224,3.521,-.024],[u*1.126,3.574,-.024],
         M.wood,wb,.83)
       g.panel(p+u*.121,h+.312,-.016,.044,.351,M.wood,wb)
     }
   })
 }
 const rear=f.child(0,0,d,PI)
 rear.panel(0,1.126,-.005,1.272,2.094,M.wood,iron)
 for(const s of [-1,1]){
   rear.panel(s*.287,1.112,-.008,.563,2.017,M.plank,0x665339)
   rear.panel(s*.289,1.802,-.013,.474,.442,M.glass,0x413f31)
   rear.panel(s*.065,1.104,-.022,.034,.161,M.metal,brass)
   const x=w*.283*s
   rear.panel(x,4.146,-.005,1.366,1.479,M.wood,frame)
   rear.panel(x,4.143,-.011,1.266,1.368,M.glass,0x3f433d,.72)
   rear.panel(x,4.146,-.016,.056,1.425,M.wood,frame)
   rear.panel(x,4.462,-.018,1.307,.058,M.wood,frame)
   for(let i=0;i<2;i++)rear.panel(x+.629*(i-.5),4.146,-.019,.033,1.392,M.wood,wb)
 }
 rear.box(0,.077,-.037,1.42,.155,.138,M.block,0x776b57)
 const life=rng(8933+floor(h*8371))
 f.w.detail(1,()=>pipes(rear,w,h,life))
 const bays=w<6.25?2:3
 for(let i=0;i<bays;i++){
   const x=w*((i+.5)/bays-.5)
   casement(f.child(x,3.577,0),min(w/bays*.58,1.52),r,frame,i===0,paint,x)
   if(i===bays-1)f.w.detail(1,()=>airing(f.child(x,3.577,0),life,min(w/bays*.58,1.52)))
   if(i)f.box(x-w/(2*bays),(3+h)*.5,-.036,.142,h-3,.133,M.wood,wb,1,7)
 }
 for(const s of [-1,1]){
   const x=s*(a-.083)
   f.box(x,(h+3)*.5,-.04,.145,h-3,.132,M.wood,wb,.93,7)
   f.panel(x,3.091,-.117,.15,.079,M.metal,0x665646)
 }
 f.box(0,4.987,-.032,w,.111,.118,M.wood,wb,.92,7)
 const over=.501,edge=h-over*(high-h)/ridge
 f.face([-a,edge,-over],[a,edge,-over],[a,high,ridge],[-a,high,ridge],M.roof,tile,1,[0,0,w/1.56,(ridge+over)/1.56])
 f.face([-a,high,ridge],[a,high,ridge],[a,h,d],[-a,h,d],M.roof,tile,1,[0,0,w/1.56,(d-ridge)/1.56])
 f.box(0,high+.028,ridge,w,.136,.241,M.roof,tint(tile,1.25))
 f.box(0,edge-.052,-over+.045,w,.11,.09,M.wood,wb,.86)
 f.w.detail(1,()=>{
   const n=Math.ceil(w/.174)
   for(let i=0;i<n;i++){
     const x=w*((i+.5)/n-.5)
     f.panel(x,edge+r(-.012,.017),-over-r(.006,.042),w/n-.004,.054,M.stone,tint(tile,r(.81,1.36)))
     if(i%3===1)bar(f,[x,edge-.067,-over+.046],[x,h-.084,0],.049,wb,M.wood)
   }
   for(const s of [-1,1]){
     const x=s*(a-.11),y=s<0?3.335:3.202
     f.box(x,y,-.127,.064,.156,.064,M.wood,wb)
     f.bar([x,y,-.128],[x,y,-.189],.056,M.glass,0xa49678,6,.046,1)
   }
   f.wire([-a+.11,3.316,-.126],[a-.11,3.178,-.148],.165,.015,iron,8)
   f.wire([-a+.11,3.366,-.129],[a-.11,3.226,-.153],.23,.008,0x222322,8)
   // One replacement tile and irregular capping on the roof ridge.
   for(let i=0,n=Math.ceil(w/.348);i<n;i++){
     const u=w*(i/n-.5),l=u+w/n
     const y=high+life(.09,.129)
     f.face([u,y-.026,ridge-.133],[l-.005,y-.032,ridge-.133],
       [l-.005,y+.019,ridge+.091],[u,y+.019,ridge+.091],M.roof,tint(tile,life(1.04,1.34)))
   }
   const u=w*.224
   const p=(x,z)=>[x,h+(high-h)*z/ridge+.014,z]
   f.face(p(u,.089),p(u+.324,.062),p(u+.341,.866),p(u+.012,.876),M.metal,0x736959,.96)
 })
}

// Stamped cast iron treadle wheel, wood drive belt and the small balance wheel.
function wheel(f,rad,n,bright){
 const p=(i,k,z=0)=>[cos(i*TAU/n)*rad*k,sin(i*TAU/n)*rad*k,z]
 for(let i=0;i<n;i++){
   f.face(p(i,.846),p(i+1,.846),p(i+1,1),p(i,1),M.metal,bright?0xb0a998:iron)
   f.face(p(i,1),p(i+1,1),p(i+1,1,.021),p(i,1,.021),M.metal,0x797365)
   if(i%2===0)f.face(p(i,.1),p(i+.61,.1),p(i+.12,.878),p(i,.878),M.metal,iron)
 }
 f.bar([0,0,-.022],[0,0,.041],.019,M.metal,0x887457,6,.018,1)
}
function varnish(x,z){
  const dist=(a,b,c,d)=>Math.exp(-((x-a)**2/(c*c)+(z-b)**2/(d*d)))
  return 1.01-.74*dist(.046,0,.323,.159)-.53*dist(-.405,.139,.13,.081)
    -.34*dist(.43,.054,.16,.071)-.46*dist(-.244,-.146,.138,.226)
}
function treadle(f){
 const black=0x303130
 for(const s of [-1,1]){
   for(const t of [-1,1]){
     const x=.376*s
     bar(f,[x,.011,.166*t],[x,.369,.068*t],.023,iron)
     bar(f,[x,.366,.068*t],[x,.723,.179*t],.019,iron)
     f.box(x,.014,.166*t,.057,.028,.082,M.metal,iron,1,4)
   }
   bar(f,[.376*s,.165,0],[.078*s,.721,0],.012,iron)
 }
 bar(f,[-.376,.143,0],[.376,.143,0],.013,iron)
 bar(f,[-.376,.532,0],[.376,.532,0],.015,iron)
 for(let i=0;i<8;i++){
   const x=-.247+.058*i
   bar(f,[x,.109,-.141],[x,.169,.103],.007,0x746e57)
 }
 for(const s of [-1,1])bar(f,[-.262,.139+s*.03,.122*s-.019],[.173,.139+s*.03,.122*s-.019],.011,iron)
 wheel(f.child(.316,.392,0,-PI/2),.201,16,false)
 wheel(f.child(.316,.977,0,-PI/2),.082,14,true)
 for(const s of [-1,1])bar(f,[.31,.411,s*.194],[.31,.987,s*.079],.005,0x754d31,M.wood)
 bar(f,[.162,.158,.094],[.255,.165,.094],.008,iron)
 bar(f,[.255,.165,.094],[.293,.435,.044],.009,iron)
 bar(f,[.366,.392,0],[.255,.392,0],.018,iron)
 f.box(.044,.741,0,1.139,.042,.493,M.wood,0x98643c,1,2)
 // Keep the worn varnish continuous below the head, spools, scissors and denim.
 const shade=varnish
 const p0=(x,z)=>[x,.762,z]
 for(let i=0;i<9;i++)for(let j=0;j<5;j++){
   const left=1.139*(i/9-.5)+.044,right=left+1.139/9,near=.493*(j/5-.5),far=near+.493/5
   f.face(p0(left,near),p0(right,near),p0(right,far),p0(left,far),M.wood,0x99633b,
     [shade(left,near),shade(right,near),shade(right,far),shade(left,far)],
     [left/1.1,near/1.1,1.139/9.9,.493/5.5])
 }
 f.panel(.044,.751,-.248,1.138,.008,M.wood,0xcd9961)
 f.box(-.352,.666,.013,.258,.111,.384,M.wood,0x6d4430)
 f.panel(-.352,.667,-.182,.225,.076,M.plank,pine)
 f.panel(-.354,.671,-.184,.064,.015,M.metal,brass)
 f.box(.049,.769,0,.531,.014,.223,M.plain,black,1,4)
 f.floor(.054,.777,0,.514,.208,M.plain,brass)
 f.floor(.054,.778,0,.506,.201,M.plain,black)
 const rim=[[-.139,.919],[-.086,.908],[-.062,.937],[-.039,.954],[.102,.952],[.13,.921],[.137,.811],[.123,.779],[.269,.779],[.241,.824],[.247,.978],[.231,1.013],[.173,1.031],[-.093,1.037],[-.146,1.02]]
 const p=(i,z)=>[rim[i][0],rim[i][1],z]
 for(let i=0;i<rim.length;i++){
   const j=(i+1)%rim.length
   f.face(p(i,-.047),p(j,-.047),p(j,.047),p(i,.047),M.plain,black,.96)
 }
 for(const z of [-.047,.047]){
   for(const [a,b,c,d] of [[0,1,2,14],[14,2,3,13],[3,4,12,13],[4,5,11,12],[5,6,9,10],[5,10,11,11],[6,7,8,9]])
     f.face(p(a,z),p(b,z),p(c,z),p(d,z),M.plain,black,[.82,.83,1.042,1.18])
 }
 f.panel(.058,1.015,-.05,.307,.003,M.plain,brass)
 f.panel(.194,.896,-.05,.004,.149,M.plain,brass)
 f.w.detail(2,()=>{
   lettering(f,.041,.987,-.051,.175,.045,transfer)
   f.bar([.191,.912,-.048],[.191,.912,-.057],.027,M.metal,brass,10,.022,1)
   f.panel(.19,.912,-.059,.019,.013,M.plain,iron)
   for(let j=0;j<5;j++){
     const x=-.126+j*.011
     f.panel(x,.97,-.051,.005,.085,M.glass,j%2?0x6b685e:0x918c7f)
   }
   f.bar([-.072,.977,-.049],[-.072,.977,-.072],.016,M.glass,0xbcaa7c,6,.012,1)
   f.panel(-.073,.978,-.074,.015,.003,M.plain,iron)
   f.face([-.088,1.026,-.049],[.173,1.021,-.049],[.175,1.029,-.049],[-.092,1.034,-.049],M.plain,0x565348)
 })
 f.bar([.226,.977,0],[.32,.977,0],.024,M.metal,iron,6)
 bar(f,[-.112,.917,-.027],[-.112,.786,-.027],.005,0xbeb6a2,M.glass)
 f.box(-.103,.782,-.026,.038,.009,.026,M.glass,0xbbb095)
 f.bar([.112,1.029,0],[.112,1.092,0],.018,M.cloth,0xdacdb9,7,.017,1)
 f.wire([.112,1.086,0],[-.114,1.043,-.045],.012,.0014,0xecd2a3,3)
 bar(f,[-.114,1.043,-.045],[-.114,.798,-.045],.0014,0xecd2a3,M.plain)
}

const legPath=[[-.028,.782],[-.117,.782],[-.211,.766],[-.249,.767],[-.261,.699],[-.273,.458]]
function leg(i,u){
 const [z,y]=legPath[i]
 return [-.227+.238*u-.041*i,y+(i<4?.004*(1+sin(u*8)):-.038*u),z-(i>=4?.011*sin(u*11+i*.6):0)]
}
function chalkHem(f){
 // Tailor's chalk lies across the existing cloth mesh. Sample the same
 // lower two rows as the hem to keep dashes attached even on the folds.
 const hem=(i,t)=>{
   const a=leg(4,i/5),b=leg(5,i/5)
   return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)-.0025]
 }
 for(let i=0;i<5;i++){
   const chalk=t=>hem(i,t)
   f.face(chalk(.731),hem(i+1,.731),hem(i+1,.718),chalk(.718),M.cloth,0xb3bac0,.89)
   for(const t of [.726,.874]){
     const a=chalk(t),b=hem(i+1,t)
     const q=(k,l)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)+l,mix(a[2],b[2],k)-.0011]
     f.face(q(.14,0),q(.84,.0009),q(.81,.0021),q(.15,.0017),M.cloth,0xe6d5b4,.93)
   }
 }
 // One dart is pinned just below the new hemline.
 const pin=hem(3,.802)
 f.bar([pin[0]-.013,pin[1]-.009,pin[2]],[pin[0]+.011,pin[1]+.013,pin[2]-.002],
   .0011,M.glass,0xc9bcab,3)
 f.panel(pin[0]+.011,pin[1]+.013,pin[2]-.004,.006,.006,M.plain,0xa5352d)
}

// A denim trouser leg underneath the presser foot folds over the rounded lip.
function cutting(f,r){
 for(let j=0;j<legPath.length-1;j++)for(let i=0;i<5;i++)
   f.face(leg(j,i/5),leg(j,(i+1)/5),leg(j+1,(i+1)/5),leg(j+1,i/5),M.cloth,0x34475a,[.74,.86,.98,.91])
 // A narrow ochre topstitch follows the deflected denim.
 for(let j=0;j<legPath.length-1;j++){
   const stitch=(k,u)=>{
     const v=leg(k,u)
     v[1]+=.003
     if(k>=3)v[2]-=.006
     return v
   }
   f.face(stitch(j,.031),stitch(j,.042),stitch(j+1,.042),stitch(j+1,.031),M.cloth,0xa37b4c)
 }
 const tape=[[.258,-.136,.765],[.331,-.19,.764],[.453,-.244,.765],[.454,-.255,.736],[.448,-.263,.54],[.427,-.261,.395]]
 for(let i=1;i<tape.length;i++){
   const [x,z,y]=tape[i-1],[u,v,t]=tape[i]
   const d=i===1?.029:.02
   f.face([x,y,z],[x+d,y,z],[u+d,t,v],[u,t,v],M.cloth,0xe9bb54)
   if(i>=4)for(let j=1;j<12;j++){
     const a=j/12, k=mix(x,u,a)
     f.panel(k+.006,mix(y,t,a),mix(z,v,a)-.002,j%3?.007:.012,.002,M.plain,iron)
   }
 }
 // Small oval finger bows and blunt-pointed tailor's shears lie flat.
 const s=f.child(.428,.768,.042,-.229)
 for(const k of [-1,1]){
   const y=.0008*k
   s.face([-.108,y,-.015*k],[.097,y,.024*k],[.091,y,.032*k],[-.109,y,-.01*k],M.glass,0xbbbaa9)
   const tip=(i,q)=>[.101+.032*q*cos(i*TAU/10),.001*k,k*.027+.02*q*sin(i*TAU/10)]
   for(let j=0;j<10;j++)s.face(tip(j,.68),tip(j+1,.68),tip(j+1,1),tip(j,1),M.metal,iron)
 }
 s.floor(-.031,.002,0,.008,.008,M.metal,brass)
 for(let j=0;j<3;j++){
   const x=-.468+.073*j,z=.135+r(-.014,.016),h=r(.834,.89)
   f.bar([x,.762,z],[x,h,z],.029,M.cloth,[0x923f37,0x394448,0xaf9253][j],6,.021,1)
   f.panel(x,h,z-.012,.023,.022,M.wood,0xbba67b)
 }
}

// A rubbed gold transfer under the upper arm. Lines are still readable when
// walking beside the table but do not become emissive at dusk.
const transfer={
 key:'tailor:transfer',kind:'vector',label:'金花',bg:0x303130,fg:brass,
 w:.175,h:.045,widthPx:176,heightPx:48,
 paint(g,W,H){
   const r=rng(719)
   g.fillStyle='#31312f';g.fillRect(0,0,W,H)
   g.strokeStyle='#e8c477';g.lineWidth=2.1;g.fillStyle='#bd8e47'
   for(const side of [1,-1]){
     g.save()
     g.translate(88,24);g.scale(side,1)
     g.stroke(new Path2D('M10 0 C25 -30 63 28 86 0 M16 0 Q38 22 54 0'))
     g.fill(new Path2D('M20 0 Q20 -19 46 -17 Q39 -8 20 0 M26 3 Q44 21 61 18 Q50 6 26 3 M52 3 Q74 -21 82 -8 Q72 -7 52 3'))
     g.restore()
   }
   g.fillStyle='#a2391a';g.beginPath();g.arc(88,24,13,0,TAU);g.fill();g.stroke()
   g.fillStyle='#ffe5a8'
   for(let i=0;i<6;i++){
     g.beginPath();g.arc(88+6*cos(i*TAU/6),24+6*sin(i*TAU/6),2.4,0,TAU);g.fill()
   }
   g.fillStyle='#241f1dd4'
   for(let i=0;i<97;i++)g.fillRect(r(1,W),r(3,H),r(.31,2.62),r(.27,2.38))
 }
}
addCard(transfer.key,transfer.widthPx,transfer.heightPx,transfer.paint)

// The small floral print is a vector repeat. The pattern follows each seam
// across a curved panel using fractions of a single atlas rectangle.
const calico={
 key:'tailor:calico',kind:'vector',label:'碎花布',bg:0x813d3d,fg:0xe4bc93,
 w:.41,h:.69,widthPx:176,heightPx:320,
 paint(g,W,H){
   const r=rng(542)
   g.fillStyle='#873e3d';g.fillRect(0,0,W,H)
   const leaf=new Path2D('M0 1 Q-1 -5 -5 -7 Q-7 -1 0 1 M0 0 Q5 -9 8 -5 Q6 -1 0 0')
   const flower=new Path2D('M0 1 C-6 -5 -6 1 -3 2 Q-6 5 -1 5 Q4 9 3 4 Q9 1 3 1 Q3 -5 0 1Z')
   for(let i=-1;i<=12;i++)for(let j=0;j<20;j++){
     g.save()
     g.translate(16*i+j%2*8+r(-3,3),17*j+r(-2,2))
     g.rotate(r(0,TAU))
     const t=r(.52,1.15)
     g.scale(t,t);g.fillStyle='#728268';g.fill(leaf)
     g.fillStyle=r()<.5?'#cf8b61':'#e2bfb6';g.fill(flower)
     g.fillStyle='#e8c465';g.fillRect(-1,1,2,2)
     g.restore()
   }
   for(let j=0;j<W;j+=2){
     g.fillStyle='#34141122';g.fillRect(j,0,.76,H)
   }
 }
}
addCard(calico.key,calico.widthPx,calico.heightPx,calico.paint)

function garment(f,r,c,long,print=false){
 const h=long?r(.825,.953):r(.554,.724)
 const hem=r(-.06,.073),shift=r(-.027,.024)
 const body=(u,t)=>{
   const w=.391+.049*t
   return [w*u+shift*t,-.134-.206*u*u*(1-t)-(h+u*hem)*t,.037*sin(19*u+t*1.96)+.046*shift-.061*t]
 }
 const uv=print&&(f.w.printed?cardUV(f.w.printed,calico.key):[f.w.labels.push(calico)-1+.001,.001,.998,.998])
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const shade=[.91,.94,1,.86].map(v=>v*(i%3===0?.85:1))
   f.face(body(i/6-.5,j/2),body((i+1)/6-.5,j/2),body((i+1)/6-.5,(j+1)/2),body(i/6-.5,(j+1)/2),
     uv?M.sign:M.cloth,c,shade,uv?[uv[0]+i*uv[2]/6,uv[1]+(1-j)*uv[3]/2,uv[2]/6,uv[3]/2]:undefined)
 }
 for(const side of [-1,1]){
   const arm=body(.5*side,0)
   const p=body(.5*side,long?.266:.325)
   const e=[side*.298,long?-.578:-.364,-.076]
   const q=[side*.165,e[1]-.031,-.128]
   const rear=[side*.243,e[1]-.042,-.025]
   f.face(arm,e,q,p,uv?M.sign:M.cloth,tint(c,.91),.94,
     uv?[uv[0]+uv[2]*.311,uv[1]+uv[3]*.412,uv[2]*.492,uv[3]*.251]:undefined)
   f.face(arm,p,q,rear,M.cloth,tint(c,.75))
   f.face(rear,e,arm,arm,M.cloth,c)
   f.face(e,q,[q[0],q[1]-.03,q[2]],[e[0],e[1]-.031,e[2]],M.cloth,tint(c,1.18))
   f.face([side*.118,-.173,-.059],[side*.053,-.263,-.066],[0,-.217,-.041],[side*.071,-.132,-.031],
     M.cloth,tint(c,1.27))
   bar(f,[0,-.074,.008],arm,.006,0x8c7c63)
 }
 f.panel(0,-.04,0,.009,.09,M.metal,0x93774b)
 f.w.detail(2,()=>{
   f.face([0,-.218,-.05],[.016,-.218,-.05],[shift+.014,-h-.131,-.056],[shift,-h-.131,-.056],
     M.cloth,tint(c,.77))
   for(let i=1;i<6;i++)f.panel(.009+shift*i/6,-.162-h*i/6,-.062,.011,.013,M.plain,0xdfd1ae)
   f.panel(.087,-.339,-.057,.077,.081,M.cloth,tint(c,1.11))
   f.panel(.087,-.303,-.06,.079,.011,M.cloth,tint(c,.8))
 })
}

function trousers(f,r){
 const c=pick(r,[0x333740,0x544d3c,0x32485f])
 f.panel(0,-.048,.005,.012,.106,M.metal,0x8a7851)
 for(const s of [-1,1]){
   bar(f,[0,-.092,.007],[s*.18,-.197,0],.006,0x88795e)
   f.panel(s*.131,-.202,-.03,.031,.053,M.wood,0x8b7050)
 }
 f.panel(0,-.197,0,.37,.018,M.wood,0x947a59)
 f.panel(0,-.326,0,.339,.249,M.cloth,c)
 const len=r(.471,.682),drift=r(-.06,.021)
 for(const s of [-1,1]){
   const x=.084*s
   for(const v of [-1,1]){
     const p=(u,t)=>[x+u*(.084-.01*t)+drift*t,-.45-t*(len+.014*s),-t*(.047+.032*Math.abs(u))]
     f.face(p(0,0),p(v,0),p(v,1),p(0,1),M.cloth,c,[.91,.75,1,.97])
   }
   f.panel(x+drift,-.435-len-.014*s,-.082,.143,.018,M.cloth,tint(c,1.38))
   f.panel(x,-.287,-.009,.105,.067,M.cloth,tint(c,1.21))
 }
 f.panel(0,-.226,-.018,.34,.037,M.cloth,tint(c,1.23))
}

// An enamel iron with a Bakelite grip and cloth-wrapped lead. No visible
// cable extends onto the walking surface.
function flatiron(f){
 const plate=[[-.158,0],[-.052,-.057],[.113,-.063],[.118,.064],[-.053,.058]]
 const hull=(i,t)=>[plate[i][0]*(1-.28*t),t*.09,plate[i][1]*(1-.31*t)]
 for(let i=0;i<5;i++){
   const k=(i+1)%5
   f.face(hull(i,0),hull(k,0),hull(k,.19),hull(i,.19),M.glass,0x9a9788)
   f.face(hull(i,.19),hull(k,.19),hull(k,1),hull(i,1),M.metal,0xb6b6a8)
 }
 f.face(hull(0,1),hull(1,1),hull(4,1),hull(4,1),M.metal,0xb4a693)
 f.face(hull(1,1),hull(2,1),hull(3,1),hull(4,1),M.metal,0xb4a693)
 const grip=0x563329
 for(const side of [-1,1])bar(f,[.059*side,.081,0],[.068*side,.145,0],.019,grip,M.plain)
 f.bar([-.074,.144,0],[.074,.144,0],.021,M.plain,grip,6,.018,true)
 f.bar([.013,.081,0],[.013,.112,0],.022,M.plain,0x352723,5,.026,1)
 f.wire([.081,.09,0],[.248,.294,.081],.075,.005,0x342f27,5)
 f.panel(.251,.317,.082,.071,.083,M.plain,0xcabba1)
 f.panel(.251,.323,.078,.024,.043,M.metal,iron)
}
function goods(f,w,r){
 // Folded lengths of cotton and serge tucked into an old sales cabinet.
 const side=min(1.294,w*.34),span=w-side
 const rack=f.child((side-w)/2,0,0)
 rack.box(0,.475,.578,side,.708,.564,M.plank,0x6f4734,[.43,.49,.99,.93],5)
 rack.box(0,.858,.575,side,.063,.584,M.wood,0x95683e,.99,1)
 for(let i=0;i<3;i++){
   const x=side*((i+.5)/3-.5)
   rack.panel(x,.573,.283,side*.323,.388,M.plank,0x734d32)
   rack.panel(x,.673,.265,.08,.018,M.metal,brass)
 }
 for(const k of [-1,1])rack.box(k*(side/2-.027),1.603,.603,.054,1.451,.485,M.wood,pine,.84,7)
 for(let i=0;i<3;i++){
   const top=.89+i*.431
   rack.box(0,top+.398,.607,side,.039,.494,M.wood,pine,.93,1)
   rack.panel(0,top+.178,.841,side-.076,.41,M.plank,0x513928,.72)
   const n=side<1.01?2:3
   for(let j=0;j<n;j++){
     let y=top
     const count=floor(r(3,6))
     for(let k=0;k<count;k++){
       const thick=r(.043,.068)
       const col=pick(r,fabric)
       const g=rack.child((side-.12)*((j+.5)/n-.5)+r(-.01,.01),y+thick*.5,r(.49,.617),r(-.045,.064))
       const wid=(side-.124)/n*r(.796,.977)
       g.box(0,0,0,wid,thick,.376,M.cloth,col,[.72,.66,1,1],5)
       if(r()<.39)g.panel(wid*.216,0,-.191,.041,thick,M.cloth,0xd4c5a3)
       y+=thick
     }
   }
 }
 const h=f.child(side/2,0,0)
 h.box(0,.526,.694,span-.027,.812,.355,M.plank,0x514739,[.39,.42,.88,.83],5)
 h.box(0,.952,.675,span-.017,.054,.397,M.wood,pine,1,1)
 for(const s of [-1,1])bar(h,[s*span*.46,2.199,.454],[s*span*.46,2.552,.454],.011,iron)
 bar(h,[-span*.486,2.196,.454],[span*.486,2.196,.454],.019,0x93836d)
 const pressing=span>2.573
 const length=span-(pressing?.612:0)
 let tagged
 const n=min(7,max(4,floor(length/.456)))
 for(let i=0;i<n;i++){
   const x=(length-.189)*((i+.5)/n-.5)-(span-length)*.5
   const g=h.child(x+r(-.049,.046),2.201,.454+r(-.017,.015),r(.177,.948))
   if(i===1)tagged=g
   if(i%4===1)trousers(g,r)
   else garment(g,r,i===2?0x873e3d:pick(r,fabric),i%3===0,i===2)
 }
 if(pressing){
   f.w.detail(2,()=>{
     const ironFrame=h.child(span*.5-.351,.979,.694)
     flatiron(ironFrame)
     ironFrame.box(.251,.317,.155,.083,.097,.145,M.plain,0x635843,.91,1)
     h.panel(span*.5-.106,1.749,.88,.014,.931,M.metal,0x7f7865)
   })
 }
 for(let i=0;i<3;i++)h.panel(span*(i-1)*.289,.619,.514,span*.283,.513,M.plank,0x624d36,.92)
 f.box(0,2.363,.131,w-.015,.383,.144,M.plank,0x573928,.86,7)
 f.panel(0,2.376,.039,w-.075,.228,M.glass,0x3c3c2e,[.83,.89,.49,.52])
 for(let n=Math.ceil(w/.24),j=1;j<n;j++)f.panel(w*(j/n-.5),2.381,.024,.031,.247,M.wood,pine)
 f.box(0,2.223,.021,w,.083,.127,M.wood,pine,.97,7)
 f.box(.041,2.181,.118,.916,.046,.096,M.metal,0x997c65,1,3)
 f.box(.041,2.149,.12,.859,.031,.042,M.light,0xffedbc,1,2)
 f.lamp(.041,2.014,.051,.68,.94,2.69)
 return {rack,side,tagged}
}

function door(f,w,r){
 f.panel(0,1.339,.904,w,2.45,M.plank,0x48382e,.73)
 const wide=w*.5-.077
 const paint=pick(r,[teal,0x5d4938,0x526366])
 f.box(0,1.342,.537,w-.043,2.426,.719,M.plank,0x3b332d,.83)
 for(const s of [-1,1]){
   const u=s*w*.243
   const age=rng(809+floor(w*169)+s)
   f.w.detail(2,()=>{
     for(let j=0;j<8;j++){
       const x=u+wide*age(-.382,.382),y=j<4?.314:age(.445,1.06),h=age(.026,.098),z=.161-.0007*j
       f.face([x-.017,y,z],[x+.012,y-.004,z],[x+.004,y+h,z],[x-.006,y+h*.53,z],M.wood,
         pick(age,[0x52361f,0x8a6743,0x94795c]),.94)
     }
   })
   f.panel(u,1.162,.172,wide,2.056,M.plank,paint,[.74,.76,.97,.93])
   f.panel(u,.693,.167,wide-.093,.801,M.wood,tint(paint,.82))
   f.panel(u,1.611,.164,wide-.09,.804,M.glass,0x3c4340,[.95,.96,.42,.47])
   f.panel(u,1.623,.151,.035,.808,M.wood,paint)
   f.panel(u,1.658,.149,wide-.057,.041,M.wood,paint)
   for(const y of [.414,1.985])f.panel(s*(w/2-.105),y,.161,.122,.052,M.metal,iron)
   f.box(s*.073,1.032,.146,.054,.143,.039,M.metal,0x756145)
   f.panel(s*.073,1.035,.12,.023,.069,M.metal,brass)
 }
 f.box(0,2.186,.071,w,.107,.216,M.wood,0x503529)
 for(let i=-2;i<=2;i++)f.panel(w*i*.181,2.381,.162,w*.151,.19,M.mesh,0x252524)
}

export default function tailor(f,width,depth,seed){
 const r=rng(Math.imul((seed|0)+7,0x27d4eb2d)^0x81ab8c)
 const w=width-.072,d=depth-.169
 shell(f,w,d,r)
 const split=w*.5-min(1.899,1.098+w*.079)
 const start=-w/2+.221,end=w/2-.216
 const center=(split+start)*.5,span=split-start-.163
 f.floor(0,.125,.456,w-.031,.912,M.stone,0x948674,[.98,.96,.52,.48])
 f.box(0,.078,.049,w-.036,.156,.109,M.block,0x7f705d,.95,5)
 f.barrier(0,.012,width-.012,.158)
 for(const x of [start-.092,split,end+.09]){
   f.box(x,1.343,.055,.158,2.426,.213,M.wood,0x533c2d,.96)
   f.box(x,.188,.065,.222,.377,.259,M.block,0x736658,.89)
   f.box(x,2.483,.042,.218,.127,.221,M.wood,pine,.91)
   f.w.detail(2,()=>{
     for(let j=0;j<9;j++){
       const u=x+r(-.062,.062),y=r(.577,2),l=r(.009,.045)
       f.face([u-.003,y,-.055],[u+.007,y+.003,-.055],[u+.002,y+l,-.055],[u-.006,y+l*.65,-.055],
         M.wood,pick(r,[0x977657,0x37251f]),.91)
     }
   })
 }
 const {rack,side,tagged}=goods(f.child(center,0,0),span,r)
 door(f.child((split+end)/2,0,0),end-split-.153,r)
 // One adult table, canted slightly toward the lane. The contact strip
 // follows its four feet, leaving the domestic doorway unencumbered.
 const table=f.child(center+.042,0,-.237,.054)
 table.barrier(.044,-.006,1.143,.521)
 f.w.detail(1,()=>treadle(table))
 f.w.detail(2,()=>cutting(table,r))
 const title=f.child(center-.191,2.766,-.076,-.012)
 title.box(0,0,0,1.997,.401,.116,M.wood,0x60472e,.91)
 lettering(title,0,0,-.061,1.955,.361,shop)
 for(const s of [-1,1]){
   title.panel(s*.935,.101*s,-.065,.015,.018,M.metal,iron)
   const x=split+s*.118
   f.panel(x,1.683,-.112,.015,.019,M.metal,iron,.79)
 }
 f.box(split,1.489,-.079,.304,.483,.05,M.plank,0x825734)
 f.barrier(split,-.038,.309,.16)
 lettering(f,split,1.491,-.108,.284,.449,services)
 f.w.detail(2,()=>{
   const x=split+.142,y=1.2665
   f.face([x-.037,y,-.111],[x,y,-.111],[x,y+.041,-.111],[x,y+.041,-.111],M.plank,0x664832)
   f.face([x-.037,y,-.112],[x,y+.041,-.112],[x-.034,y+.03,-.117],[x-.034,y+.03,-.117],
     M.cloth,0xb6a17a,[.81,.96,.72,.72])
 })
 f.w.detail(2,()=>{
   benchNotes(table,f.child(start-.092,1.436,0),rack,side,tagged,seed,varnish)
   chalkHem(table)
 })
}
