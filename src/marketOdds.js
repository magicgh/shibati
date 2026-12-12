import { TAU, PI, cos, sin, rng, tint, M, ink, rust } from './math.js'
import { pipe } from './interiorProps.js'

// A small transistor set and a few of the dusty wares of a repair stall.
// Kept within the gap between the lower shelf and the plank above it.
function receiver(f){
  const g=f.child(.105,.214,-.196,-.068)
  g.box(0,.089,0,.293,.178,.112,M.cloth,0x6a3521)
  g.box(0,.092,-.058,.284,.16,.021,M.plain,0x3c332c)
  g.panel(0,.092,-.069,.271,.147,M.metal,0xa28d71,.75)
  g.panel(-.041,.077,-.07,.165,.101,M.mesh,ink)
  g.bar([-.044,.077,-.07],[-.044,.077,-.071],.05,M.grate,0x7a6d58,12,.05,1)
  g.panel(-.015,.145,-.071,.222,.024,M.glass,0x2a493f)
  g.panel(-.033,.145,-.073,.192,.002,M.plain,0xe1dcc2)
  for(let i=0;i<13;i++)
    g.panel(-.116+i*.014,.147,-.074,.0015,i%3?.005:.011,M.plain,0xd7c387)
  g.panel(.026,.145,-.075,.002,.021,M.plain,0xf25e21)
  for(let i=0;i<10;i++)
    g.box(-.12+i*.017,.077,-.073,.006,.104,.006,M.metal,0x8f846e,.78,7)
  for(let i=0;i<2;i++){
    const y=.051+.057*i
    g.bar([.087,y,-.071],[.087,y,-.088],.022,M.plain,ink,10,.021,true)
    g.bar([.087,y,-.088],[.087,y,-.089],.016,M.glass,0xa59781,10,.016,1)
    g.panel(.082,y+.007,-.091,.002,.013,M.plain,ink)
  }
  for(let i=0;i<6;i++)g.box(-.072+i*.024,.181,-.035,.021,.009,.021,M.plain,i===0?0xa93922:0x372f29)
  pipe(g,[[-.125,.174,.008],[-.122,.214,.008],[-.098,.224,.008],[.083,.223,.008],[.108,.215,.008],[.111,.178,.008]],.007,ink,M.cloth,5)
  g.bar([-.08,.224,.008],[.077,.224,.008],.011,M.cloth,0x633729,6)
}

function magazines(f){
  const g=f.child(-.202,.216,-.053,.044)
  const covers=[0x9b513e,0x35635c,0xb59556,0x703929,0x415058]
  for(let j=0;j<5;j++){
    const q=g.child(.021*cos(j),j*.032,.016*sin(j),.067*sin(3*j))
    q.box(0,.014,0,.184,.029,.232,M.cloth,0xbfa67d,.64)
    q.box(0,.03,0,.187,.003,.236,M.cloth,covers[j])
    q.box(-.089,.017,0,.013,.031,.236,M.cloth,covers[j])
    q.panel(0,.014,-.117,.184,.003,M.plain,0x785b3c)
    q.box(.062,.014,-.119,.008,.031,.004,M.cloth,0x75543a)
  }
  g.box(.064,.163,0,.008,.007,.243,M.cloth,0x805d36)
  g.box(.091,.165,-.116,.108,.048,.151,M.cloth,0x867c65,.71)
}

// Soft plastic packs hang from wire hooks. The hand-cut label cards are
// part of this rack, not separate game controls.
function rack(f,s){
  const g=f.child(-s.width*.24,1.258,.253)
  g.bar([-.235,0,0],[.384,0,0],.009,M.metal,rust,5)
  g.bar([-.181,-.014,0],[0,-.181,.016],.006,M.metal,0x877256,4)
  g.bar([0,-.151,.024],[.302,0,0],.006,M.metal,0x877256,4)
  for(const [x,label] of [[-.193,'手机套'],[-.087,'贴膜'],[.135,'配件'],[.243,'电池'],[.339,'手机套']]){
    const a=g.child(x,-.094-.011*sin(x*12),-.016,sin(94*x)*.148)
    const color=x>.3?0xa67436:x<-.14?0x8c4034:x>0?0x426679:0x7a855e
    const pack=x<-.14?0x6b4d3e:x<.23?0x3a3333:0x835142
    a.bar([0,.105,.016],[.003,.06,0],.003,M.metal,0x786043,3)
    a.box(0,0,0,.093,.154,.009,M.cloth,0xb7a985)
    a.panel(0,.056,-.005,.094,.035,M.cloth,color)
    a.sign(.001,.055,-.006,.067,.021,label,color,0xf0e2c7,'number')
    a.panel(-.011,.026,-.007,.056,.004,M.plain,color)
    a.box(0,-.024,-.007,.067,.091,.009,M.plain,pack)
    a.panel(.018,.002,-.012,.017,.018,M.glass,0xab986e)
    a.panel(-.023,-.02,-.012,.004,.074,M.glass,0x7d7061)
    if(x<-.15||x>.3){
      a.panel(.015,.002,-.0128,.012,.011,M.plain,0x25272a)
      a.panel(.015,.002,-.0132,.008,.006,M.glass,0x6b635a)
      for(let k=0;k<6;k++)a.panel((k-2.5)*.004,-.057,-.013,.002,.005,M.plain,0x221e1c)
    }else if(x<0){
      a.panel(.002,-.018,-.0124,.049,.071,M.glass,0x394748)
      a.face([-.022,-.016,-.013],[.019,.009,-.013],[.026,.003,-.013],[-.02,-.023,-.013],M.glass,0x878e87)
      a.panel(.017,-.047,-.014,.012,.017,M.cloth,0xbc5a37)
    }else{
      a.panel(.003,-.029,-.0127,.045,.053,M.cloth,0xb9b191)
      for(let k=0;k<5;k++)a.panel(0,-.013-.006*k,-.0131,.033-.003*k,.002,M.plain,0x31261c)
      for(let k=0;k<3;k++)a.panel(.009*k-.017,.011,-.0129,.005,.008,M.metal,0xc3aa76)
    }
    a.box(0,.075,.004,.023,.013,.016,M.metal,0x5e5741)
  }
  // Salvaged leads with worn ties and plastic plugs.
  for(let k=0;k<2;k++){
    const g0=g.child(.004+k*.047,-.103,-.034-.018*k,.286*k-.35)
    const c=k?0x988e72:ink
    for(let j=0;j<2;j++){
      const point=i=>{
        const t=TAU*i/13
        return [cos(t)*(.028+j*.003),sin(t)*(.089+j*.009),.007*sin(t*2+j*.293)]
      }
      for(let i=0;i<13;i++)g0.bar(point(i),point(i+1),.0028,M.cloth,c,3)
    }
    g0.box(0,0,0,.069,.017,.027,M.cloth,0x805a38)
    g0.wire([.025,-.014,0],[.033,-.145,-.016],.026,.0024,c,4)
    g0.box(.033,-.16,-.015,.017,.032,.009,M.plain,c)
    g0.box(.033,-.177,-.015,.012,.01,.005,M.metal,0xb1a481)
  }
}

export function repairWares(f,s){
  f.w.detail(1,()=>{
    receiver(f)
    magazines(f)
    rack(f,s)
    // New sleeves tucked under the display bench, edges starting to curl.
    const q=f.child(-.218,.399,.046,.08)
    q.box(0,.027,0,.275,.071,.147,M.cloth,0x86653f,.72)
  })
}

function battery(f,x,z,a,c){
  const g=f.child(x,.003,z,a)
  g.box(0,.008,0,.057,.016,.077,M.plain,0x514538)
  g.floor(0,.017,0,.052,.064,M.plain,c)
  g.floor(-.009,.018,-.019,.023,.006,M.plain,0xa32514)
  for(let i=0;i<3;i++){
    g.floor(-.003,.019,.004+.006*i,.033,.003,M.plain,0x504333)
    g.box(-.018+i*.008,.014,.037,.004,.005,.006,M.metal,0xd0a74e)
  }
}

function laptop(f){
  const g=f.child(.201,.006,.082,.15)
  const q=g.child(0,.145,.102)
  // A tiny low-resolution desktop with the river and opposite bank in haze.
  q.panel(0,0,0,.329,.195,M.night,0x516c74)
  q.panel(0,-.026,-.001,.329,.071,M.night,0x987a6a)
  const r=rng(80762)
  for(let j=0;j<20;j++){
    const w=.324/20,x=(j-9.5)*w,h=r(.012,.064)
    q.panel(x,-.031+h*.5,-.002,w+.001,h,M.night,tint(0x293d4d,r(.84,1.17)))
  }
  q.panel(0,-.057,-.003,.329,.053,M.night,0x375057)
  for(let i=0;i<11;i++)q.panel(r(-.119,.089),r(-.074,-.041),-.004,r(.007,.041),.0013,M.night,0x836350)
  q.panel(0,-.089,-.005,.329,.015,M.night,0x1a3348)
  q.panel(-.136,-.089,-.006,.045,.012,M.night,0x61876e)
  q.panel(.042,.004,-.006,.124,.117,M.night,0x82796a)
  q.panel(.042,.055,-.007,.124,.013,M.night,0x245378)
  q.panel(.049,.009,-.007,.089,.061,M.night,0x477167)
  q.panel(.073,-.037,-.008,.031,.012,M.night,0x56504d)
  for(let i=0;i<4;i++){
    q.panel(-.145,.078-i*.039,-.006,.017,.018,M.night,i%2?0x786835:0x57769a)
    q.panel(-.145,.066-i*.039,-.007,.023,.002,M.night,0x9d9779)
  }
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
    const x=(i-5.5)*.025,z=.066-.028*j
    g.box(x,.038,z,.022,.004,.023,M.plain,0x252527)
    g.floor(x-.004,.041,z-.004,.004,.002,M.plain,0x867c6a)
  }
  g.box(-.014,.038,-.036,.098,.005,.013,M.plain,ink)
  g.bar([-.169,.025,.103],[.169,.025,.103],.012,M.metal,0x574e46,8)
  g.floor(-.152,.029,-.103,.017,.018,M.cloth,0x36707d)
  g.floor(.138,.029,-.102,.023,.015,M.cloth,0x5f8051)
  // A wire bends out of the rear port, tucks under the back upright.
  g.wire([-.143,.026,.122],[-.286,.012,.169],-.041,.004,0x393630,7)
}

function cleaningCloth(f){
  const g=f.child(.246,.005,-.237,.029)
  const folds=i=>[.126*(i/4-1),.005+.004*cos(i*3.25)]
  for(let i=0;i<8;i++){
    const p=(i,k)=>[folds(i)[0],folds(i)[1]+k*.003,k*.086+.011*sin(i)]
    g.face(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),M.cloth,0x617771,.86)
  }
  const q=g.child(-.039,.018,-.033,.176)
  q.box(0,0,0,.105,.007,.056,M.cloth,0x958572)
  q.floor(.006,.005,0,.086,.023,M.plain,0x78513a)
  q.bar([-.057,.004,.047],[.04,.004,.051],.0045,M.metal,0x9e947f,5,.003)
  q.bar([.033,.004,.051],[.081,.004,.054],.008,M.plain,0x693920,6,.009,1)
}

export function repairKit(f){
  f.w.detail(2,()=>{
    laptop(f)
    cleaningCloth(f)
    const r=rng(28282)
    for(let i=0;i<4;i++)battery(f,-.421+i*.072,-.236+r(-.022,.016),r(-.206,.18),i===2?0x9f8b78:0xbdb49f)
    const cards=f.child(-.023,.017,-.235,.127)
    cards.box(0,0,0,.156,.028,.162,M.cloth,0xba9b6b)
    cards.floor(0,.016,0,.159,.155,M.cloth,0x654735)
    cards.floor(0,.019,.024,.131,.021,M.plain,0xa18656)
    cards.box(.036,.026,-.016,.013,.012,.143,M.metal,0x95764e)
    cards.box(.036,.027,.042,.019,.016,.044,M.wood,0x9e5b37)
  })
}

// A chipped enamel mug holds several mismatched pairs of chopsticks.
function chopsticks(g,r){
  const ivory=0xd6cca9
  g.bar([0,0,0],[0,.116,0],.043,M.plain,ivory,15,.051,true)
  g.bar([0,.115,0],[0,.12,0],.053,M.metal,0x33465e,15,.051,1)
  g.bar([0,.118,0],[0,.122,0],.046,M.plain,0x4a3b2c,14,.046,1)
  g.bar([0,.014,0],[0,.017,0],.045,M.plain,0x394958,15,.045)
  pipe(g,[[.043,.029,0],[.071,.023,0],[.09,.036,0],[.092,.088,0],[.083,.098,0],[.049,.098,0]],.0062,ivory,M.plain,6)
  // A faded floral transfer curves around the front of the mug.
  for(let i=0;i<6;i++){
    const a=TAU*i/6+.275
    const p=(t,w)=>{
      const x=cos(a)*t-w*sin(a),y=.064+sin(a)*t+w*cos(a)
      return [x,y,-.045-.07*y+9*x*x]
    }
    g.face(p(.003,0),p(.012,.007),p(.024,0),p(.014,-.006),M.plain,i%3?0xa43c28:0xbf5639)
  }
  for(let i=0;i<14;i++){
    const a=i*2.4,k=.009*Math.sqrt(i)
    const base=[cos(a)*k,.12,sin(a)*k]
    const tip=[1.7*base[0]+r(-.009,.009),r(.235,.278),1.56*base[2]+r(-.009,.009)]
    const c=i<8?0x905531:0xc69859
    g.bar(base,tip,.0038,M.wood,c,5,.0046,1)
    if(i<8){
      const p=[tip[0]*.976,tip[1]-.014,tip[2]*.976]
      g.bar(p,tip,.0048,M.plain,0x9f3219,5,.0046,1)
    }
  }
}

function condiment(g,index,r){
  const ceramic=index===0?0xa28f6f:0xc8bfa8
  const filling=[0x7f2115,0x452416,0x68813b][index]
  g.bar([0,.004,0],[0,.036,0],.046,M.plain,ceramic,12,.058)
  g.bar([0,.036,0],[0,.071,0],.058,M.plain,ceramic,12,.058)
  g.bar([0,.069,0],[0,.074,0],.06,M.plain,0x445258,12,.06)
  g.bar([0,.061,0],[0,.064,0],.058,M.glass,filling,13,.058,1)
  for(let j=0;j<14;j++){
    const t=TAU*(j*.382+index*.063),radius=.0128*Math.sqrt(j)
    const x=cos(t)*radius,z=sin(t)*radius
    const c=index===0?j%3?0xc3381e:0xd59a3d:index===1?0x78411e:j%2?0x708a32:0xabc45f
    const q=g.child(x,.065,z,t)
    q.box(0,.004,0,r(.005,.014),index===2?.014:.006,r(.006,.013),M.cloth,c,1,5)
  }
  // Porcelain spoon rests on the rim, one handle chipped and tea-stained.
  const c=index===0?0x9b684a:0xddd0b0
  g.bar([0,.062,0],[.041,.084,.024],.009,M.plain,c,6,.006)
  g.bar([.041,.084,.024],[.084,.135,.038],.006,M.plain,c,6,.011,1)
}

export function servingKit(f,s){
  f.w.detail(2,()=>{
    const r=rng(53201+s.landing)
    const tray=f.child(-.216,.002,-.253,.017)
    tray.box(0,.004,0,.516,.009,.156,M.metal,0x75634c)
    for(const t of [-1,1]){
      tray.box(0,.013,.076*t,.517,.017,.006,M.glass,0x908773)
      tray.box(.255*t,.012,0,.006,.015,.156,M.metal,0xa99577)
    }
    for(let i=0;i<3;i++){
      const q=tray.child((i-1)*.166,.004,.005,r(-.59,.2))
      condiment(q,i,r)
    }
    chopsticks(f.child(.524,.002,-.232,-.1),r)
    for(let i=0;i<5;i++){
      const paper=f.child(.398+r(-.005,.005),.003+i*.004,-.241+r(-.008,.008),r(-.081,.097))
      paper.box(0,0,0,.079,.004,.147,M.cloth,tint(0xdcc8a6,r(.87,1.05)),.95,4)
    }
  })
}

// Reused thin shopping bags tied to the front rail. The handles, loose folds,
// gathered neck and doubled bottom edge are continuous fabric.
export function bagBundle(f,s) {
  const r=rng(52916+s.landing)
  const y=s.height-.078,x=s.width*(s.landing===0?-.342:.324)
  const g=f.child(x,y,-s.depth/2+.012)
  g.box(0,.006,.009,.044,.024,.029,M.metal,0x644937)
  g.bar([0,-.003,.003],[0,.007,-.024],.005,M.metal,0xab8e62,5)
  for(const side of [-1,1]){
    pipe(g,[[0,.008,-.022],[side*.029,-.028,-.021],[side*.051,-.059,-.023],[side*.048,-.095,-.021]],.009,0xb8aa84,M.cloth,4)
  }
  const c=s.landing===0?0xc6b698:s.trade==='greens'?0x7d9d8b:0x906659
  const rows=[]
  for(let j=0;j<4;j++){
    const row=[],t=j/3
    for(let i=0;i<=10;i++){
      const x=i/10-.5
      row.push([x*(.09+.113*t)+.009*sin(4*x+t),
        -.074-.181*t+.011*cos(i*1.954)-.024*t*x,
        -.015-.007*cos(3.4*i+t)-.005*t+r(-.002,.002)])
    }
    if(j){
      const last=rows[j-1]
      for(let i=0;i<10;i++){
        const bias=.84+.116*sin(i*2.862)
        g.face(row[i],row[i+1],last[i+1],last[i],M.cloth,c,[bias,bias+.1,bias+.15,bias])
        if(j===3){
          const edge=p=>[p[0]+.006,p[1]-.009,p[2]+.004]
          g.face(edge(row[i]),edge(row[i+1]),row[i+1],row[i],M.cloth,tint(c,.728))
        }
      }
    }
    rows.push(row)
  }
}
