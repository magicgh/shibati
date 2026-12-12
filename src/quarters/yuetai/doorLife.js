import { M, rng, sin, cos, tint } from '../../math.js'
import { jot } from '../../handwriting.js'
import { addCard } from '../../inkAtlas.js'

const card={key:'q6/yuetai/reminder',label:'请随手关门 谢谢',kind:'vector',
  w:.278,h:.198,widthPx:374,heightPx:266,bg:0xb8aa8a,paint:reminder}
function reminder(c,w,h){
  const r=rng(5141)
  const v=c.createLinearGradient(0,0,43,h)
  v.addColorStop(0,'#c8be9f')
  v.addColorStop(.34,'#dfd6b9')
  v.addColorStop(1,'#c2b798')
  c.fillStyle=v;c.fillRect(0,0,w,h)
  for(let i=0;i<26;i++){
    c.fillStyle=i%3?'#8e6c3a15':'#ffeecc36'
    c.fillRect(0,r(0,h),w,r(.37,1.17))
  }
  for(let y=19;y<260;y+=31){
    c.fillStyle='#5c899461'
    c.fillRect(0,y,w,.87)
  }
  c.fillStyle='#8d463f77';c.fillRect(25,0,1.3,h)
  // Kept on a page torn from an old ruled exercise book.
  jot(c,'请随手关门',24,48,325,69,'#232a32','pen',73,.017,'pen')
  jot(c,'谢谢',228,157,116,51,'#272e36','pen',729,.008,'pen')
  for(let i=0;i<2900;i++){
    c.fillStyle=i%2?'#c0915429':'#37241a1f'
    c.fillRect(r(0,w),r(0,h),r(.39,2.1),r(.37,1.17))
  }
  for(const x of [16,w-25]){
    for(let i=0;i<31;i++){
      const y=(i%2)*228+r(-9,10)
      c.fillStyle='#7e4d271b'
      c.fillRect(x+r(-15,15),y,r(1,9),r(4,47))
    }
  }
  for(const y of [12,234]){
    c.fillStyle='#c4a26672'
    c.fillRect(6,y,76,23)
    c.fillRect(w-85,y-4,76,23)
  }
}
addCard(card.key,card.widthPx,card.heightPx,reminder)

function note(f){
  let id=f.w.labels.indexOf(card)
  if(id<0)id=f.w.labels.push(card)-1
  const uv=[id+.001,.001,.998,.998]
  f.face([-.139,-.1,-.009],[.135,-.094,-.023],[.14,.101,-.003],[-.138,.095,-.003],
    M.sign,0xffffff,.901,uv)
  f.face([.135,-.094,-.023],[.131,-.067,-.012],[.108,-.091,-.018],[.115,-.101,-.021],
    M.render,0x938169,.89)
  f.panel(-.092,.107,-.001,.057,.022,M.metal,0x8f794d,.66)
}

function latch(f){
  const cast=0x42372c
  const plate=(x,w)=>f.box(x,0,0,w,.093,.019,M.metal,cast,.89,1)
  plate(-.042,.105)
  plate(.068,.104)
  f.bar([-.092,0,-.031],[.138,0,-.031],.012,M.metal,0x756046,7,.014,1)
  for(const x of [-.06,-.016,.047,.098]){
    f.box(x,.002,-.021,.019,.045,.045,M.metal,0x554537,.92,5)
    for(const y of [-.033,.034])f.panel(x,y,-.013,.01,.01,M.metal,0x76624b)
  }
  f.bar([.112,0,-.033],[.113,-.034,-.068],.009,M.metal,0x564435,5,.011,1)
}

function knocker(g,s){
  g.box(0,0,0,.06,.086,.019,M.metal,0x302c27,.97,1)
  g.bar([0,.012,.005],[0,.01,-.045],.014,M.metal,0x6f5740,6,.012,1)
  const at=a=>[s*.041*sin(a),-.038+.047*cos(a),-.043+.012*cos(a)]
  for(let i=0;i<10;i++)
    g.bar(at(i*Math.PI/5),at((i+1)*Math.PI/5),.006,M.metal,i>4?0x7b6445:0x49392b,4)
}
function lamp(f){
  f.box(0,0,.001,.159,.175,.042,M.metal,0x564a37,.9,1)
  f.bar([0,.006,.007],[0,.031,-.245],.019,M.metal,0x624531,5)
  f.bar([0,.033,-.237],[0,-.072,-.237],.024,M.metal,0x4b4335,6,.034)
  f.bar([0,-.044,-.237],[0,-.122,-.237],.044,M.metal,0x4d544b,10,.143)
  f.bar([0,-.047,-.237],[0,-.101,-.237],.044,M.metal,0x71604b,7,.025)
  f.bar([0,-.096,-.237],[0,-.166,-.237],.026,M.light,0xcd9658,7,.039,false,.76)
  f.bar([0,-.166,-.237],[0,-.197,-.237],.039,M.light,0xe5ac6a,7,.015,1,.76)
  f.lamp(0,-.201,-.236,.86,.354,1.905)
}

function worn(f,r){
  for(const s of [-1,1]){
    const g=f.child(s*.49,0,.121)
    for(const y of [.486,1.711]){
      const x=.43*s
      g.box(x,y,-.079,.135,.04,.021,M.metal,0x392f28,.86,5)
      g.bar([x+s*.053,y-.059,-.084],[x+s*.053,y+.048,-.084],.012,M.metal,0x513c2e,4)
    }
    const wood=0x896545
    for(const [y,h] of [[.632,.487],[1.418,.823]]){
      // The field boards are set well behind the rails. A bead on the
      // lower edge catches dust and daylight from the street.
      for(const a of [-1,1]){
        const x=a*.378
        g.face([x,y-h*.5,-.061],[x-a*.022,y-h*.5+.019,.086],
          [x-a*.022,y+h*.5-.024,.086],[x,y+h*.5,-.061],M.wood,0x674429,.89)
        const t=y+h*.5*a
        g.face([-.378,t,-.061],[.378,t,-.061],[.358,t-.022*a,.086],[-.358,t-.022*a,.086],
          M.wood,wood,a<0?.96:.65,[y,0,y,.69,y+.134,.676,y+.134,.014])
      }
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.18
        g.panel(x,y,.0835,.175,h-.042,M.wood,tint(0x5a3527,r(.84,1.126)),[.71,.86,.82,.72])
      }
    }
    for(let i=0;i<23;i++){
      const x=s*r(-.46,.433),y=r()<.54?r(.276,.377):r(.892,.987)
      const col=tint(0x885c3a,r(.63,1.21)),l=r(.005,.054)
      const z=(Math.abs(x)>.381?-.072:-.073)-i*.000111
      g.face([x,y,z],[x+l,y-.003,z],[x+l*.81,y+.004,z],[x+.001,y+.008,z],M.wood,col,.79)
    }
    for(let i=0;i<11;i++){
      const a=r(.211,.367),b=r(.443,.814)
      g.panel(s*a,b,.079,r(.002,.005),r(.014,.092),M.wood,0x93704d,.77)
    }
  }
  // Abrasion is strongest near the centre joint in the worn threshold.
  for(let i=0;i<19;i++){
    const x=r(-.72,.72),z=r(-.468,-.086)
    f.floor(x,.18865+i*.000019,z,r(.017,.146),r(.013,.038),M.stone,tint(0x8f7f68,r(.72,1.138)),.9)
  }
}

export function doorLife(f,r){
  f.w.detail(1,()=>{
    lamp(f.child(-.195,2.525,-.106))
    note(f.child(.466,1.561,.201))
    f.panel(-.894,1.207,.047,.047,1.854,M.wood,0x9a7147)
    f.panel(-.789,2.127,.143,.163,.295,M.peel,0x9b895e,.7)
  })
  f.w.detail(2,()=>{
    latch(f.child(0,.944,.045))
    for(const s of [-1,1])knocker(f.child(s*.064,1.227,.042),s)
    for(let i=1;i<4;i++){
      const h=2.78*i
      for(let j=0;j<10;j++){
        const x=r(-.857,.866),y=h+r(.01,.76),w=r(.021,.108),z=-.0831-.00038*j
        f.face([x,y,z],[x+w*.68,y+.029,z],[x+w,h+.903,z],[x,h+.9,z],
          M.peel,tint(0x71634e,r(.77,1.08)),[.67,.53,.45,.67])
      }
      if(i===1){
        f.wire([-1.03,h+2.314,.164],[1.015,h+2.263,.192],.061,.007,0x372b24,6)
        f.face([.563,h+1.76,.137],[.758,h+1.793,.116],[.742,h+2.251,.187],[.547,h+2.232,.182],
          M.laundry,0x908270,.72,[0,.836,1,.164])
        f.box(.667,h+2.227,.176,.022,.083,.038,M.wood,0x8f6a45,.86,5)
      }
      for(const s of [-1,1])f.panel(s*.917,h+1.795,.095,.042,1.646,M.wood,0x49382c,.79)
    }
    f.wire([-.171,2.576,-.129],[-1.17,2.631,-.139],.069,.009,0x352f27,6)
    f.wire([-1.17,2.631,-.139],[-1.17,3.088,-.125],.04,.008,0x352f27,3)
    f.panel(-1.158,3.075,-.133,.14,.084,M.metal,0x5e5544)
  })
  f.w.detail(3,()=>worn(f,r))
}
