import { wearCard } from './wallMasks.js'
import { M, rng, PI, cos, sin, tint } from './math.js'
import { inscription } from './schoolInk.js'

// Houci Street primary school, No. 95. The gate inscription, blue brick
// and five arcaded storeys follow the recollection in 品读十八梯.
// The plan is compressed onto a single 16 by 12 metre sloping plot.
const brick=0x726d60,stone=0x9b8f78,iron=0x503e31,wood=0x654133,green=0x406052
const pitch=3.075,base=1.051,roof=base+5*pitch
const sides=[-1,1]

function sash(f,w,h,r,full=false){
 const paint=tint(wood,r(.72,1.16)),lit=r()<.07
 f.panel(0,0,-.005,w+.076,h+.072,M.wood,0x433025)
 f.panel(0,0,-.009,w,h,lit?M.night:M.glass,lit?0x9a764b:tint(0x546062,r(.68,1.04)),[.97,.88,.49,.54])
 for(const s of sides){
  f.panel(s*(w-.06)*.5,0,-.016,.06,h,M.wood,paint)
  f.panel(0,s*(h-.056)*.5,-.015,w,.056,M.wood,paint)
 }
 f.panel(0,0,-.018,.057,h,M.wood,paint)
 f.panel(0,h*.212,-.019,w,.05,M.wood,paint)
 f.panel(0,-h*.121,-.019,w,.029,M.wood,paint)
 f.box(0,-h*.5-.054,-.028,w+.188,.095,.091,M.concrete,0x897d68,.88,5)
 if(full)f.w.detail(1,()=>{
   for(const s of sides){
    f.panel(s*w*.248,0,-.021,.027,h,M.wood,paint)
    f.box(s*w*.486,0,-.03,.056,h,.066,M.wood,paint,1,7)
   }
   if(r()<.46)f.panel(w*.36,h*.36,-.017,w*.205,h*.192,M.cloth,0xaca38c,.74)
 })
}

function vault(f,bay,r,level,classroom){
 const a=bay*.5-.198,limit=2.064
 const at=(t,d,z)=>[-(a+d)*cos(t),limit+(.583+d)*sin(t),z]
 const n=9
 for(let j=0;j<n;j++){
   const t=j*PI/n,u=(j+1)*PI/n
   const p=at(t,0,0),q=at(u,0,0)
   f.face(p,q,[q[0],pitch,0],[p[0],pitch,0],M.brick,brick,[.67,.64,.92,.95])
   f.face(p,q,at(u,0,1.735),at(t,0,1.735),M.concrete,0xb2a386,[.56,.55,.32,.31])
   const c=tint(j===4?0xaaa08b:0x837c70,r(.81,1.06))
   f.w.detail(1,()=>{
     f.face(at(t+.004,0,-.017),at(u-.004,0,-.017),at(u-.004,.21,-.017),at(t+.004,.21,-.017),M.concrete,c)
   })
 }
 for(const s of sides){
   f.box(s*(bay*.5-.099),pitch*.5,.19,.198,pitch,.38,M.brick,brick,1,6)
   f.panel(s*(a+.099),limit-.068,-.039,.204,.126,M.stone,stone)
 }
 if(level){
   f.box(0,.432,.132,2*a,.86,.224,M.brick,0x655f53,.94,5)
   f.box(0,.879,.13,2*a+.04,.128,.317,M.concrete,0x948b7c,1,5)
   f.panel(0,.475,.016,2*a-.257,.462,M.concrete,0x827869,.76)
   f.panel(0,.461,.014,2*a-.284,.427,M.brick,brick,.78)
 }
 if(!classroom){
   sash(f.child(0,1.696,1.683),1.91,1.47,r)
   return
 }
 const door=f.child(classroom*.335,0,1.683)
 door.panel(0,1.249,-.009,1.313,2.495,M.wood,0x49382e)
 door.panel(0,1.067,-.016,1.191,2.126,M.plank,tint(wood,r(.72,1.12)))
 door.panel(0,2.305,-.017,1.178,.262,M.glass,0x333f40)
 for(const s of sides){
   door.panel(s*.292,1.593,-.022,.472,.847,M.glass,0x454e4e)
   door.panel(s*.292,.607,-.024,.446,.846,M.plank,0x53382b)
   door.panel(s*.292,1.595,-.026,.468,.031,M.wood,wood)
 }
 door.box(0,1.235,-.032,.047,2.462,.057,M.wood,wood,1,7)
 door.panel(-.072,.973,-.028,.052,.138,M.metal,0x7a5b37)
}

function teachingBlock(f,W,D,r){
 const e=W/2-.16,front=4.63,behind=front+1.691,rear=D-.175
 const length=rear-front,mid=(rear+front)*.5
 const bay=2*e/5
 f.box(0,base*.5,mid,2*e,base,length,M.block,0x696251)
 f.box(0,(base+roof)/2,(rear+behind)/2,2*e,roof-base,rear-behind,M.brick,brick,1,6)
 for(let l=0;l<5;l++){
   const y=base+l*pitch
   const band=f.child(0,y,front)
   band.box(0,-.084,length*.5,2*e+.108,.172,length+.108,M.concrete,0x88806c)
   band.panel(0,.436,1.685,2*e,.873,M.render,0x697363,.57)
   band.panel(0,1.981,1.686,2*e,2.206,M.peel,0xbaa989,.61)
   for(let i=-2;i<=2;i++){
      vault(band.child(i*bay,0,0),bay,r,l,i*i===1?i:0)
      sash(f.child(i*bay,y+1.65,rear,PI),2.07,1.595,r,true)
   }
   for(const s of sides){
     const g=f.child(s*e,y,mid,-s*PI/2)
     g.box(0,pitch*.5,.105,length,pitch,.216,M.brick,brick,1,7)
     for(const j of [-1,1])sash(g.child(j*1.49,1.592,-.005),1.79,1.552,r,true)
     band.box(s*(e-.067),pitch*.5,.902,.134,pitch,1.715,M.brick,brick,1,7)
   }
 }
 const ridge=f.child(0,roof,mid)
 ridge.box(0,.017,0,W-.058,.194,length+.294,M.concrete,0x8d8373)
 for(const s of sides){
   const x=e+.072,z=(length+.179)/2
   ridge.face([-x,.107,s*z],[x,.107,s*z],[x-.93,1.294,0],[-x+.93,1.294,0],M.roof,0x4d4c45,1,[0,0,6,1.44])
   ridge.face([s*x,.107,-z],[s*x,.107,z],[s*(x-.93),1.294,0],[s*(x-.93),1.294,0],M.roof,0x535147)
   ridge.box(0,.127,s*z,2*x+.018,.174,.109,M.wood,0x51473c)
   ridge.bar([s*x,.143,s*z],[s*(x-.93),1.324,0],.084,M.roof,0x655e51,7)
   ridge.bar([s*x,.143,-s*z],[s*(x-.93),1.324,0],.084,M.roof,0x655e51,7)
   const down=f.child(s*(e-.22),0,front-.122)
   down.bar([0,.074,0],[0,roof-.041,0],.055,M.metal,0x544e40,7)
   for(let j=0;j<5;j++){
     const h=base+j*pitch
     down.box(0,h+.302,.038,.126,.083,.193,M.metal,0x574332,1,1)
   }
 }
 ridge.bar([-e+.847,1.31,0],[e-.847,1.31,0],.112,M.roof,0x71685a,7,.112,true)
}

function doors(f,r){
 for(const s of sides){
   const wing=f.child(s*.892,0,.241)
   for(const k of [-1,1])wing.box(k*.85,1.213,0,.068,2.382,.074,M.metal,green)
   for(const y of [.097,.753,1.943,2.362])wing.box(0,y,0,1.718,.063,.074,M.metal,green)
   wing.box(0,.419,0,1.674,.603,.038,M.metal,tint(green,.89))
   for(let i=-5;i<=5;i++){
     const x=i*.142,h=2.54-.146*s*x
     wing.box(x,(h+.722)*.5,0,.026,h-.722,.033,M.metal,tint(green,r(.81,1.23)))
     wing.w.detail(1,()=>{
       wing.bar([x,h,0],[x,h+.077,0],.026,M.metal,0x5a4331,4,.002)
       wing.box(x,.41,-.027,.015,.56,.024,M.metal,0x536554,.8,7)
     })
   }
   wing.box(-s*.75,1.209,-.047,.255,.192,.055,M.metal,0x534437)
   for(const y of [.39,1.95])wing.box(s*.903,y,-.028,.18,.057,.049,M.metal,0x483a2b)
 }
 f.box(0,1.205,.164,.48,.039,.034,M.metal,0x70614e)
 f.bar([0,1.214,.162],[0,1.094,.162],.018,M.metal,0x756651,6)
 f.box(0,1.104,.145,.074,.069,.042,M.metal,0x8d7139)
}

function office(f,r){
 f.box(0,1.53,1.652,4.396,3.06,3.074,M.peel,0xb5a788)
 f.box(0,3.064,1.649,4.522,.179,3.267,M.concrete,0x8d8372)
 f.box(0,.395,.087,4.402,.791,.118,M.concrete,0x72776b)
 const glass=f.child(-.28,1.651,.079)
 sash(glass,2.687,1.404,r,true)
 for(let i=-7;i<=7;i++)glass.bar([i*.173,-.712,-.093],[i*.173,.717,-.093],.01,M.metal,iron,5)
 for(let j of [-1,1])glass.box(0,j*.57,-.093,2.733,.03,.034,M.metal,iron)
 glass.box(0,-.77,-.034,2.85,.106,.22,M.stone,stone)
 f.box(1.663,1.675,.089,.352,.883,.061,M.wood,wood)
 inscription(f,'keeper',1.66,1.675,.055,.324,.855)
 f.box(-.273,2.515,.028,3.01,.084,.181,M.wood,0x68503e)
 f.panel(-.22,1.255,-.033,.69,.495,M.wood,0x423428)
 f.panel(-.22,1.266,-.038,.596,.403,M.glass,0x39392e)
 f.box(-.22,1.03,-.04,.764,.049,.122,M.wood,wood)
}

function entrance(f,W,r){
 const a=W*.5
 for(const s of sides){
   const width=a-2.218
   f.box(s*(2.218+width*.5),1.59,.365,width,3.18,.372,M.peel,0xb2a689)
   f.box(s*(2.218+width*.5),.376,.182,width,.752,.119,M.brick,brick)
   f.box(s*(2.218+width*.5),3.198,.35,width,.136,.544,M.concrete,stone)
   const pier=f.child(s*2.01,0,0)
   pier.box(0,1.838,.298,.468,3.676,.59,M.brick,brick)
   for(const y of [.367,2.731,3.687])pier.box(0,y,.281,.542,.153,.698,M.concrete,stone)
   pier.box(0,.174,.281,.531,.348,.672,M.block,0x776e5f)
 }
 f.box(0,3.312,.302,4.12,1.037,.55,M.render,0xb59f80)
 f.box(0,3.875,.316,4.718,.18,.789,M.concrete,0x897d6a)
 f.box(0,3.418,-.014,3.307,.685,.089,M.wood,wood)
 inscription(f,'title',0,3.418,-.061,3.282,.655)
 inscription(f,'rule',0,2.936,.019,3.448,.283)
 inscription(f,'street',2.034,3.343,-.011,.363,.276)
 for(const x of [1.884,2.185])f.bar([x,3.348,-.014],[x,3.348,-.023],.008,M.metal,iron,5,.008,1)
 doors(f,r)
 office(f.child(-4.58,0,0),r)
 const b=f.child(4.794,1.726,.081)
 b.box(0,0,0,3.129,1.679,.214,M.wood,wood)
 inscription(b,'news',0,0,-.110,3.046,1.594)
 b.box(0,-.841,-.058,3.19,.05,.173,M.wood,wood)
}

export default function school(f,width=16,depth=12,seed=95){
 const W=width,D=depth,r=rng(seed^0x95a44b)
 f.box(0,-1.25,D*.5,W,2.5,D,M.block,0x665f54)
 for(const s of sides){
   f.box(s*(W*.5-.125),1.66,2.408,.25,3.32,4.814,M.brick,brick)
   f.box(s*(W*.5-.14),3.369,2.412,.28,.136,4.824,M.concrete,stone)
 }
 for(let k=0;k<7;k++){
    const h=base*(k+1)/7
    f.box(0,h/2,1.64+k*.46,4.48,h,.46,M.stone,stone,.91,5)
    f.box(0,h-.026,1.415+k*.46,4.504,.052,.055,M.stone,0x968979,1,5)
 }
 teachingBlock(f,W,D,r)
 entrance(f,W,r)
 f.w.detail(1,()=>courtyard(f,r))
 f.w.detail(2,()=>{streetDetails(f,r);drain(f,r)})
}

// The enamel bell at the guard room runs off exposed double wire.
// Keep the cable sag and all gate hardware inside the street clearance.
function streetDetails(f,r){
 const g=f.child(-2.945,2.655,.081)
 g.box(0,0,0,.381,.203,.09,M.wood,0x654736)
 g.box(.099,-.02,-.06,.131,.11,.063,M.metal,0x574834)
 g.bar([-.063,0,-.035],[-.063,0,-.086],.114,M.metal,0x5d3422,14,.104)
 g.bar([-.063,0,-.086],[-.063,0,-.128],.104,M.metal,0x874531,14,.056,1)
 g.bar([-.063,0,-.128],[-.063,0,-.143],.017,M.metal,0x342922,6,.014,1)
 g.bar([.108,-.038,-.071],[.025,-.111,-.071],.006,M.metal,iron,4)
 g.bar([.024,-.108,-.049],[.024,-.108,-.097],.019,M.metal,0x62594d,6,.021,1)
 const cable=[[-6.58,2.935,.057],[-4.86,2.932,.06],[-2.77,2.9,.064]]
 for(const [i,[x,y,z]] of cable.entries()){
   f.bar([x,y,z+.099],[x,y,z-.03],.026,M.tile,0xbab08f,6,.02,1)
   if(i)for(const dy of [0,.025]){
     const [a,b,c]=cable[i-1]
     f.wire([a,b+dy,c],[x,y+dy,z],i===1?.153:.097,.007,0x29251f,6)
   }
 }
 f.wire(cable[2],[-2.832,2.643,.019],.045,.009,0x2e261f,3)
 f.bar(cable[1],[-4.86,2.725,.007],.011,M.metal,iron,5)
 f.bar([-4.86,2.743,.007],[-4.86,2.676,.007],.028,M.metal,green,10,.11)
 f.bar([-4.86,2.695,.007],[-4.86,2.63,.007],.036,M.night,0xd5b574,8,.033,1)
 f.lamp(-4.86,2.58,-.053,.87,.54,2.12)

 // A slide, old brass catches and the chipped narrow letter shelf.
 const slot=f.child(-4.8,1.257,-.048)
 for(const s of sides){
   slot.box(.306*s,0,0,.021,.399,.025,M.wood,wood)
   slot.box(0,.192*s,0,.637,.024,.032,M.wood,wood)
 }
 slot.box(.227,0,-.011,.014,.073,.021,M.metal,0x8a6d3f)
 slot.box(-.131,-.192,-.024,.18,.018,.055,M.cloth,0xb2a17c)
 slot.box(-.136,-.181,-.024,.181,.005,.06,M.cloth,0xc8bda2)
 slot.floor(-.136,-.177,-.024,.014,.056,M.cloth,0x835640)
 for(let j=0;j<14;j++)slot.panel(r(-.35,.35),r(-.244,-.205),-.054,.035*r(.22,1),r(.001,.007),M.wood,0x9c835c)
 for(const s of sides){
   for(const y of [3.156,3.68])f.bar([s*1.574,y,-.059],[s*1.574,y,-.069],.01,M.metal,iron,6,.009,1)
   for(const y of [.397,1.952]){
     const x=s*1.773
     f.bar([x,y-.086,.182],[x,y+.086,.182],.028,M.metal,0x554636,7,.028,true)
   }
   for(let j=0;j<56;j++){
     const x=s*r(.076,1.71),y=r(.15,.685),w=r(.001,.028),h=r(.002,.014)
     f.face([x,y,.22],[x+w,y-h,.22],[x+w*.7,y+h,.22],[x+.001,y+h*.48,.22],M.metal,tint(0x926348,r(.71,1.2)))
   }
 }
 f.panel(.005,1.11,.122,.01,.016,M.plain,0x34231a)
 // Chalk, a felt eraser and the powder under the worn wood moulding.
 const tray=f.child(4.794,.91,-.045)
 tray.box(.65,.013,0,.134,.025,.036,M.cloth,0x949587)
 tray.box(.65,.032,0,.147,.018,.04,M.wood,0x775738)
 for(const [j,x] of [-.731,-.481,-.357,.902].entries()){
   tray.bar([x,.006,-.007],[x+r(.023,.073),.006,.009],.006,M.render,[0xede0c2,0xce9b73,0xc5c097,0xf1e2b5][j],6,.005,true)
 }
 for(let j=0;j<39;j++)tray.floor(r(-1.44,1.44),.001,r(-.014,.009),r(.003,.032),.004,M.render,tint(0xbcb598,r(.58,1)))
 for(const s of sides)for(const y of [.053,1.604])tray.bar([s*1.542,y,.021],[s*1.542,y,.011],.008,M.metal,iron,6,.008,1)
}

function courtyard(f,r){
 for(const s of sides){
   const g=f.child(2.147*s,0,0)
   const slope=base/7/.46
   for(let j=0;j<4;j++){
     const z=1.61+j*.92,h=base*(2*j+1)/7
     g.bar([0,h,z],[0,h+.825,z],.026,M.metal,green,6)
     g.bar([0,h,z],[0,h+.09,z],.061,M.concrete,stone,6,.05,1)
   }
   for(const h of [.442,.969])g.bar([0,h-.106*slope,1.504],[0,h+2.88*slope,4.49],.032,M.metal,green,7,.032,true)
 }
 for(let j=0;j<3;j++)for(let k=0;k<7;k++){
   f.floor((k-3)*.527,.004,.281+j*.443,.519,.438,M.stone,tint(stone,r(.74,1.07)),.71)
 }
}

// Cold galvanised tin rain head set into the coping. The lower
// two pipe lengths are replacements over an older run of wall stains.
function drain(f,r){
 const g=f.child(7.34,0,.07)
 for(let i=0;i<3;i++){
   const y=i*.985+.173
   g.bar([0,y,0],[0,y+.985,0],.054,M.metal,[0x635044,0x807c70,0x6e6759][i],9)
   g.bar([0,y,0],[0,y+.104,0],.063,M.metal,0x58463a,9,.058)
   g.box(0,y+.047,.078,.216,.043,.085,M.metal,iron)
 }
 g.bar([0,.168,0],[0,.064,-.08],.054,M.metal,0x625345,9)
 g.bar([0,.072,-.073],[0,.067,-.077],.048,M.plain,0x29251e,9,.047,1)
 g.bar([0,3.098,0],[0,3.236,0],.055,M.metal,0x655c51,9,.117)
 g.box(0,3.226,.007,.259,.04,.257,M.metal,iron)
 for(let i=0;i<19;i++){
   const x=r(-.146,.136),y=r(.789,2.938)
   const drop=r(.091,.213)
   wearCard(g,x+.016,y+drop*.5,.106,.042,drop,M.wallLeak,tint(0x82755a,r(.72,1.09)),.87,.007)
 }
}
