import { M, PI, sin, cos, tint } from '../../math.js'

const alloy=0xb4ac93,ash=0x453c33,cream=0xcac5ae

function recess(f,r){
  // A second course of square tiles picks up the weak light under a
  // green enamel shade. The switch board and surface wires follow the
  // tiled return photographed behind the standing hot-water bottle.
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const x=-1.888+.279*i,y=.44+.31*j
    f.panel(x+.1395,y+.155,.757,.279,.31,M.tile,0xcfbfa4,[.73,.76,.82,.78],
      [x/1.36,y/1.36,.279/1.36,.31/1.36])
  }
  const x=-1.031
  f.lamp(x,1.775,.468,.94,.348,1.763)
  f.w.detail(1,()=>{
    f.box(-1.632,1.575,.742,.253,.336,.042,M.wood,0x785139,.93,1)
    f.box(-1.645,1.626,.706,.131,.134,.056,M.concrete,0xc3b28d,.89,1)
    f.box(-1.645,1.622,.676,.065,.087,.026,M.plain,0x706751,.87,1)
    f.box(-1.592,1.475,.7,.089,.082,.056,M.plain,0x9a8f73,.88,1)
    f.bar([x,2.312,.511],[x,1.939,.511],.008,M.plain,0x302d26,4)
    f.bar([x,1.968,.511],[x,1.909,.511],.026,M.metal,ash,6,.031,true)
    f.bar([x,1.916,.511],[x,1.862,.511],.028,M.metal,0x405048,10,.11)
    f.bar([x,1.862,.511],[x,1.855,.511],.11,M.metal,0x6d745d,10,.11)
    f.bar([x,1.854,.511],[x,1.896,.511],.107,M.glass,cream,10,.032)
    f.bar([x,1.918,.511],[x,1.849,.511],.019,M.light,0xf3d4a0,8,.039,false,.68)
    f.bar([x,1.849,.511],[x,1.818,.511],.039,M.light,0xf0cd92,8,.018,1,.65)
    f.w.detail(2,()=>{
      const line=(pts,rad,col,soft=false)=>{
        let last=pts[0]
        for(let i=1;i<pts.length;i++){
          if(soft){
            const a=pts[i-1],b=pts[i],p=pts[i-2]||a,q=pts[i+1]||b
            for(const t of [.25,.5,.75,1]){
              const step=a.map((v,j)=>v+t*.5*((b[j]-p[j])+t*((2*p[j]-5*v+4*b[j]-q[j])+
                t*(3*v-p[j]-3*b[j]+q[j]))))
              f.bar(last,step,rad,M.plain,col,4)
              last=step
            }
          }else f.bar(pts[i-1],pts[i],rad,M.plain,col,3)
        }
      }
      line([[-1.635,1.683,.689],[-1.634,1.768,.744],[-1.637,2.032,.739],[-1.662,2.277,.741],
        [x,2.294,.738],[x,2.296,.511]],.009,0x4e4435)
      line([[-1.59,1.456,.628],[-1.568,1.401,.61],[-1.546,1.221,.606],
        [-1.495,1.128,.627],[-1.374,1.094,.664],[-1.255,1.154,.72],[-1.134,1.238,.73],
        [-1.023,1.244,.737],[-.757,1.241,.736]],.007,0x413a2d,true)
      line([[-1.516,1.696,.716],[-1.403,1.675,.74],[-1.218,1.73,.741],
        [-1.217,2.292,.73]],.007,0x766454)
      for(let y of [1.81,2.045,2.256])f.box(-1.639,y,.733,.052,.017,.048,M.metal,0x896346,.91,1)
      for(const x of [-1.731,-1.532])for(const y of [1.434,1.716])
        f.bar([x,y,.725],[x,y,.718],.007,M.metal,0x8d7f63,5,.007,1)
      f.box(-1.593,1.472,.654,.046,.039,.049,M.plain,0x4a4032,.96,1)
      f.bar([-1.593,1.472,.641],[-1.588,1.45,.626],.012,M.plain,ash,6,.008)
      f.panel(-1.645,1.62,.661,.053,.077,M.cloth,0xae9a76)
      f.face([-1.671,1.583,.655],[-1.619,1.583,.655],[-1.619,1.658,.66],[-1.671,1.658,.66],M.plain,0xc1b089)
      for(const x of [-1.695,-1.594])f.bar([x,1.623,.68],[x,1.623,.674],.006,M.metal,ash,6,.006,1)
      f.box(-.862,1.24,.736,.017,.043,.051,M.metal,0x807158,.82,1)
      for(let i=0;i<24;i++){
        const x=r(-1.851,-1.01),y=r(.906,1.429),w=r(.002,.012),h=r(.01,.045)
        f.face([x,y,.755],[x+w,y+.002,.755],[x+w*1.63,y+h,.755],[x+.002,y+h,.755],M.tile,0xaf9c77,.86)
      }
      const a=-1.358
      f.face([a,2.234,.754],[a+.072,2.122,.754],[a+.078,2.115,.754],[a+.004,2.234,.754],M.plain,0x675543)
      f.face([a+.072,2.122,.754],[a+.038,2.046,.754],[a+.042,2.051,.754],[a+.078,2.115,.754],M.plain,0x675543)
    })
  })
}

function cup(f,tea){
  f.bar([0,0,0],[0,.01,0],.035,M.glass,0x59472d,11,.037)
  f.bar([0,.01,0],[0,.103,0],.037,M.glass,cream,11,.043)
  f.bar([0,.103,0],[0,.108,0],.044,M.glass,0x394964,11,.044)
  f.bar([0,.108,0],[0,.109,0],.044,M.glass,0x394964,11,.039)
  f.bar([0,.108,0],[0,.079,0],.039,M.glass,0xb7aa91,11,.038)
  f.bar([0,.075,0],[0,.079,0],.0379,M.glass,tea?0x674829:0x655546,11,.038,1)
  const p=t=>[-.036-.034*sin(PI*t),.063+.031*cos(PI*t),0]
  for(let i=0;i<6;i++)f.bar(p(i/6),p((i+1)/6),.005,M.glass,cream,4)
  // Short enamel brush mark on the curved face of the mug.
  const skin=(x,y)=>{
    const r=.0389+.006*(y-.01)/.093
    return [x,y,-Math.sqrt(r*r-x*x)]
  }
  for(let i=0;i<5;i++){
    const t=2*PI*i/5
    const p=(l,u)=>skin(-.006+l*cos(t+u),.071+l*sin(t+u))
    f.face(p(.003,-.41),p(.012,-.322),p(.013,.266),p(.003,.374),M.cloth,tea?0xa83c31:0x56685d)
  }
  f.face(skin(-.003,.057),skin(.002,.055),skin(.016,.029),skin(.013,.031),M.cloth,0x657454)
  f.face(skin(.007,.047),skin(.009,.052),skin(.022,.055),skin(.016,.049),M.cloth,0x496852)
}
function vacuum(f){
  // Tarnished spun metal flask standing on the rear of the glass case.
  const rows=[[0,.075],[.016,.076],[.026,.069],[.312,.07],[.322,.071],[.376,.041],[.383,.039],[.409,.039],[.419,.036]]
  for(let j=1;j<rows.length;j++){
    const [y,r]=rows[j-1],[v,w]=rows[j]
    f.bar([0,y,0],[0,v,0],r,M.metal,[0,ash,0x7e7557,0xae8f56,0x80663f,0xb59350,ash,0x65503a,0x98835b][j],12,w,v===.419?1:false)
  }
  f.w.detail(2,()=>{
    for(let j=0;j<9;j++){
      const y=.051+j*.028
      f.bar([0,y,0],[0,y+.004,0],.0704,M.metal,0x927243,12,.0708)
    }
    const p=t=>[.061+.053*sin(PI*t),.212+.121*cos(PI*t),0]
    for(let i=0;i<6;i++)f.bar(p(i/6),p((i+1)/6),.011,M.metal,0x4c3c2a,5)
    f.bar([-.071,.279,0],[-.077,.288,0],.012,M.metal,ash,5)
    const q=t=>[-.076*cos(PI*t),.287+.139*sin(PI*t),-.074*sin(PI*t)]
    for(let i=0;i<12;i++)f.bar(q(i/12),q((i+1)/12),.004,M.metal,0x9a895d,4)
  })
}

function stock(f,r){
  const red=0x955239
  for(let i=0;i<5;i++){
    const x=-.346+i*.113,u=r(-.114,.11),g=f.child(x,.148,.122,u)
    const c=[red,0x967349,0x456b51,0x945037,0xb0965c][i]
    g.bar([0,0,0],[0,.012,0],.036,M.glass,0x384537,8,.041)
    g.bar([0,.012,0],[0,.172,0],.041,M.glass,0x526248,8,.041)
    g.bar([0,.172,0],[0,.203,0],.041,M.glass,0x79846a,8,.021)
    g.bar([0,.203,0],[0,.23,0],.021,M.glass,0x576b4e,8,.018)
    g.bar([0,.23,0],[0,.244,0],.021,M.metal,0xac8252,8,.021,1)
    g.bar([0,.053,0],[0,.137,0],.042,M.cloth,c,8)
    for(let j=0;j<2;j++){
      const y=j?.119:.06
      g.bar([0,y,0],[0,y+.006,0],.043,M.cloth,0xc7b583,8)
    }
  }
  // Soft folded wrappers over rectangular biscuit packs. The two levels
  // share the same parent frame, so small angular differences keep contact.
  for(let j=0;j<4;j++){
    const x=-.318+.206*j
    const c=[0xa43a28,0x425f49,0x956726,0x90392f][j]
    const g=f.child(x,.43,.123,r(-.059,.059))
    for(let i=0;i<[3,2,2,3][j];i++){
      const top=i*.052
      const a=g.child(r(-.004,.005),top,r(-.01,.009),r(-.045,.045))
      const col=tint(c,r(.77,1.14))
      a.box(0,.026,0,.149,.052,.161,M.cloth,col,.89,4)
      a.panel(-.017,.027,-.082,.052,.031,M.cloth,0xd3ba8c)
      a.panel(.04,.019,-.084,.03,.005,M.cloth,0x41261e)
      for(const s of [-1,1]){
        const l=s*.074,h=s*.087
        a.face([l,0,-.08],[h,.024,-.071],[h,.024,.065],[l,0,.079],M.cloth,tint(col,.78))
        a.face([l,.05,-.08],[h,.024,-.071],[h,.024,.065],[l,.05,.079],M.cloth,tint(col,1.23))
      }
    }
  }
  for(let j=0;j<3;j++){
    const g=f.child(.237+.067*j,.148,.12,r(-.12,.12))
    g.box(0,.105,0,.059,.21,.114,M.cloth,j?0x956242:0x769387,.88,4)
    g.panel(0,.107,-.059,.046,.086,M.cloth,0xd3c19a)
    g.panel(0,.118,-.06,.033,.014,M.cloth,0x896551)
  }
}

// A few old tapes on a hand-cut shelf. Two programmes are split across
// three boxes, the fourth is a plain home-recording sleeve.
function tapes(f,print){
  const g=f.child(-1.147,1.297,.608)
  g.box(0,-.012,.064,.477,.024,.182,M.wood,0x735138,.86)
  for(const x of [-.18,.18]){
    g.box(x,-.094,.139,.027,.142,.021,M.metal,ash,.91,1)
    g.bar([x,-.15,.139],[x,-.018,-.007],.008,M.metal,ash,4)
  }
  const ids=['upper','lower','car','tape']
  for(let i=0;i<4;i++){
    const w=.027,h=i===3?.192:.202
    const a=g.child(-.194+.031*i,0,(i===3?.005:.013)+.004*sin(i*4))
    a.box(0,h/2,.056,w,h,.112,M.plain,0x282427,.86,4)
    const [u,v,du,dv]=print(ids[i])
    a.panel(0,h*.5,-.0016,w-.002,h-.007,M.sticker,0xffffff,.88,
      [u+du,v,u+du,v+dv,u,v+dv,u,v])
    if(i===0||i===3){
      const side=i===0?-1:1
      const sleeve=a.child(side*.014,0,.056,-side*PI/2)
      sleeve.panel(0,h*.5,-.001,.108,h-.006,M.cloth,i?0x62586a:0xb58546,.88)
      if(!i)sleeve.panel(0,h*.5,-.002,.099,h-.032,M.sticker,0xffffff,.81,print('ferry'))
    }
  }
  // A cassette left flat with its two winding hubs facing upwards.
  const b=g.child(.091,0,.063,-.053)
  b.box(0,.012,0,.186,.024,.105,M.plain,0x2b2825,.89,4)
  b.panel(0,.013,-.054,.124,.013,M.cloth,0xb8a27e,.82)
  for(const x of [-.052,.052]){
    b.floor(x,.025,0,.061,.058,M.glass,0x494643,.8)
    b.bar([x,.025,0],[x,.026,0],.021,M.cloth,0xb4aa8d,9,.021,1)
    b.bar([x,.026,0],[x,.027,0],.009,M.plain,0x302c27,6,.009,1)
    for(let i=0;i<6;i++){
      const a=PI*i/3
      b.child(x,.0271,0,a).floor(.01,0,0,.006,.003,M.plain,0x9e9279)
    }
  }
  b.floor(0,.026,0,.041,.061,M.cloth,0xb2a582)
  b.floor(0,.027,-.02,.037,.01,M.cloth,0x7e3326)
}

export function counter(f,print,r){
  recess(f,r)
  f.w.detail(2,()=>tapes(f,print))
  // The kiosk is recessed within the lot. The stone slab at y=.121 carries
  // all four castors. A shadow plane and thin glints stand for the pane.
  const g=f.child(-1.337,.121,-.067)
  g.box(0,.118,.232,.958,.06,.466,M.metal,alloy,.91)
  g.box(0,.672,.232,.971,.034,.469,M.metal,alloy,.94)
  g.box(0,.408,.442,.932,.521,.024,M.glass,0x5d5748,[.51,.62,.76,.78],6)
  for(const s of [-1,1]){
    for(const z of [.016,.448])g.box(s*.461,.401,z,.034,.532,.033,M.metal,alloy,.89,6)
    for(const z of [.112,.386])g.box(s*.38,.049,z,.046,.098,.06,M.metal,ash,.8,4)
  }
  g.box(0,.422,.229,.893,.016,.419,M.glass,0x949b85,.89)
  g.panel(0,.361,-.002,.483,.09,M.sticker,0xffffff,.88,print('tea'))
  f.w.detail(1,()=>{
    for(const s of [-1,1])for(const z of [.112,.386]){
      g.bar([s*.357,.044,z],[s*.406,.044,z],.044,M.metal,ash,8,.044,true)
    }
    f.w.detail(2,()=>{
      vacuum(g.child(-.307,.689,.308,.392))
      cup(g.child(.118,.689,.103,.18),true)
      cup(g.child(.313,.689,.235,-.65),false)
      f.w.detail(3,()=>stock(g,r))
    })
    for(const s of [-1,1]){
      const x=.244*s
      g.face([x-.149,.148,.003],[x-.139,.148,.003],[x+.133,.656,.003],[x+.13,.656,.003],
        M.glass,0x746f62,[.38,.44,.54,.55])
      g.face([x-.174,.148,.004],[x-.171,.148,.004],[x+.104,.656,.004],[x+.102,.656,.004],
        M.glass,0xa8a893,[.48,.49,.49,.51])
    }
    for(let j=0;j<3;j++){
      const [x,y]=[[.11,.397],[-.191,.405],[.204,.309]][j]
      g.panel(x,y,-.004,.026,.021,M.cloth,0xb29c71)
    }
    f.w.detail(2,()=>{
      // A dried tea ring and patina on the countertop.
      for(let j=0;j<19;j++){
        const t=j*2*PI/22
        const p=(angle,rad)=>[-.091+cos(angle)*rad,.69,.188+sin(angle)*rad]
        g.face(p(t,.042),p(t+.29,.042),p(t+.29,.039),p(t,.039),M.metal,0x8f7043)
      }
      for(let j=0;j<58;j++){
        const x=-.453+.031*(j%29)+r(-.005,.005),l=r(.004,.019),y=r(.658,.665)+(j>28?.014:0)
        g.panel(x,y,-.005,l,.004,M.metal,j%2?0x755535:0x847762)
      }
      for(const s of [-1,1])for(let j=0;j<7;j++)
        g.panel(s*.461,.2+.064*j,-.002,.013,.006,M.metal,0x745943)
    })
  })
}
