import { flyCase } from './cookedCase.js'
import { counterFood } from './cookedFood.js'
import { line } from './workshopInk.js'
import { scuff } from '../signWear.js'
import { cookedDetails } from './cookedDetails.js'
import { M, PI, TAU, sin, cos, rng, tint, floor } from '../math.js'
import { addCard, specialCards } from '../inkAtlas.js'
import { closure, wares, drape } from '../routines/closures.js'

// A vertical wooden fascia painted with a broad loaded brush.
const marquee = 'cooked:yaoge'
addCard(marquee,208,896,(c,W,H)=>{
  const r=rng(8894)
  const grad=c.createLinearGradient(0,0,W,.09*H)
  grad.addColorStop(0,'#622c20')
  grad.addColorStop(.43,'#953a22')
  grad.addColorStop(.95,'#772616')
  c.fillStyle=grad
  c.fillRect(0,0,W,H)
  c.strokeStyle='#d2ab66'
  c.lineWidth=2.6
  c.strokeRect(9,10,W-18,H-20)
  line(c,r,'幺哥卤菜',13,22,W-26,H-44,'#f2cd88','paint',true,.008)
  scuff(c,W,H,9185,'wood',1.13)
})

// Grease pencil on scraps from a yellow ledger.
function ticket(text){
  const key='cooked:'+text
  const widthPx=93*text.length,heightPx=104
  const paint=(c,W,H)=>{
    const r=rng(text.charCodeAt(0)*721)
    c.fillStyle=text.length>2?'#e3b97e':'#e1c78e'
    c.fillRect(0,0,W,H)
    c.fillStyle='#bc723c47'
    c.fillRect(0,5,W,1.5)
    c.fillRect(0,H-8,W,1.5)
    line(c,r,text,7,8,W-14,H-16,text.length>2?'#903122':'#512319','pen',false,.002)
    scuff(c,W,H,text.charCodeAt(0)*167,'paper',.73)
  }
  addCard(key,widthPx,heightPx,paint)
  return {key,widthPx,heightPx,paint}
}
const ticketNames=['卤鹅','牛肉','豆干','今日现卤']
const tags=ticketNames.map(ticket)
function slip(f,j,x,y,z,w,h){
  f.sign(x,y,z,w,h,ticketNames[j],0xd5bc76,0x622217,'ink')
  Object.assign(f.w.labels.at(-1),tags[j])
}

const wood=0x614236, ink=0x27211b, steel=0x9ea398, rust=0x6d4024, jade=0x3b6059
const beam=(f,a,b,r,c,m=M.metal)=>f.bar(a,b,r,m,c,4)

function upper(f,w,d,r){
  const a=w/2, b=d/2, h=r(5.86,6.19), top=h+r(1.18,1.49)
  const grey=tint(0xb3a787,r(.86,1.06)), brick=tint(0x805039,r(.86,1.05))
  // The service recess ends at a real wall. The two end piers return from
  // this wall to the street, leaving no line of sight into the house.
  f.box(0,-1.21,b,w,2.58,d,M.block,0x655c4a,[.39,.45,.8,.68])
  f.box(0,1.53,b+.74,w,2.9,d-1.48,M.brick,brick,[.5,.58,.67,.61],6)
  f.box(0,(h+2.98)/2,b,w,h-2.98,d,M.peel,grey,[.72,.85,.91,.74],2)
  f.box(0,3.061,.04,w,.177,.31,M.concrete,0x857968,.83,5)
  const ridge=d*.54, tile=tint(0x494841,r(.9,1.24)), roofEdge=h-.41*(top-h)/ridge
  for(const s of [-1,1]){
    const side=f.child(s*a,0,b,-s*PI/2), summit=s*(ridge-b)
    side.face([-b,h,0],[b,h,0],[summit,top,0],[summit,top,0],M.brick,brick,.9,[0,0,d/2.45,1.32/2.45])
    side.panel(0,3.06,-.002,d,.174,M.concrete,0x7e7768)
    side.panel(summit,h+.36,-.003,.55,.29,M.plank,ink)
    side.panel(0,1.52,-.004,d,2.8,M.peel,tint(grey,.79),[.51,.44,.83,.71])
    side.panel(0,.37,-.009,d,.57,M.block,0x696155)
    side.panel(0,h-.056,-.005,d,.125,M.wood,wood)
    for(const i of [-1,1]){
      const x=d*.218*i
      casement(side.child(x,4.47,-.009),1.16,r,false)
      if(i===s)casement(side.child(x,1.91,-.014),.96,r,false)
    }
    for(let j=0;j<4;j++){
      const x=d*r(-.4,.4), width=r(.03,.19), y=r(3.4,5.1)
      side.face([x,y,-.003],[x+width,y+.12,-.003],[x+width*1.27,h-.124,-.003],[x-width*.21,h-.124,-.003],M.peel,tint(grey,.81),[1,.92,.55,.74])
    }
  }
  const rear=f.child(0,0,d,PI)
  rear.panel(0,1.54,-.003,w,2.88,M.peel,grey,.75)
  rear.panel(0,.34,-.007,w,.52,M.block,0x5e5545)
  for(const s of [-1,1]){
    casement(rear.child(s*w*.23,4.47,-.007),1.43,r,false)
    casement(rear.child(s*w*.23,1.76,-.01),1.16,r,false)
  }
  rear.panel(0,1.18,-.012,.98,2.18,M.plank,wood)
  rear.panel(0,1.97,-.015,.79,.46,M.mesh,ink)
  // A long strip of enclosed timber bay window, added over the shop.
  const span=w*.492,x=-w*.202
  const bay=f.child(x,0,0)
  bay.box(0,4.451,-.148,span,2.415,.3,M.plank,tint(wood,.79),.96,1)
  bay.box(0,3.245,-.207,span+.12,.121,.417,M.wood,wood,.91,1)
  for(const i of [-1,1])casement(bay.child(i*span*.236,4.61,-.302),span*.452,r,true)
  casement(f.child(w*.277,4.48,-.004),w*.258,r,true)
  for(const i of [-1,1]){
    const u=i*span*.37
    beam(bay,[u,2.86,-.025],[u,3.224,-.36],.044,wood,M.wood)
    bay.panel(u,3.59,-.303,span*.16,.46,M.wood,tint(wood,.77))
  }
  f.face([-a,roofEdge,-.41],[a,roofEdge,-.41],[a,top,ridge],[-a,top,ridge],M.roof,tile,.95,[0,0,w/1.58,(ridge+.41)/1.58])
  f.face([-a,top,ridge],[a,top,ridge],[a,h,d],[-a,h,d],M.roof,tint(tile,.87),1,[0,0,w/1.58,(d-ridge)/1.58])
  f.box(0,top+.03,ridge,w,.129,.246,M.roof,tint(tile,1.31))
  f.box(0,roofEdge-.082,-.198,w,.18,.424,M.wood,0x4c3828,.77)
  for(const x of [-a,a]){
    f.face([x,roofEdge-.04,-.41],[x,roofEdge-.04,0],[x,h,0],[x,roofEdge,-.41],M.wood,wood,.76)
  }
  const flue=f.child(w*.33,top,ridge+.45)
  flue.box(0,.025,0,.41,1.34,.459,M.brick,tint(brick,.81))
  flue.box(0,.704,0,.5,.079,.537,M.concrete,0x555149)
  flue.floor(0,.745,0,.29,.322,M.plain,ink)
  f.w.detail(1,()=>{
    for(let i=-a+.13;i<a-.086;i+=.198)
      f.panel(i,roofEdge+r(-.019,.021),-.414,.188,r(.046,.091),M.roof,tint(tile,r(.8,1.37)))
    for(let i=-a+.21;i<a-.15;i+=.42)
      f.box(i,roofEdge-.177,-.241,.071,.075,.341,M.wood,wood,.78,7)
    f.wire([-a+.13,3.431,-.365],[a-.1,3.677,-.379],.253,.014,ink,7)
    f.wire([-a+.13,3.43,-.372],[a-.1,3.802,-.362],.334,.009,0x443c31,7)
    for(const s of [-1,1]){
      const x=s*(a-(s===1?.1:.13)), y=s===1?3.677:3.431
      beam(f,[x,y,0],[x,y,-.384],.021,rust)
      f.bar([x,y-.044,-.369],[x,y+.148,-.369],.017,M.metal,0x665c4b,5)
      for(const lift of [0,s===1?.125:0.056])
        f.bar([x,y+lift-.013,-.369],[x,y+lift+.017,-.369],.035,M.plain,0xa4987a,5,.028)
    }
  })
  return roofEdge
}

function casement(f,w,r,front){
  const c=tint(r()<.57?jade:wood,r(.84,1.33)), glass=r()<.5?0x455250:0x555341
  f.panel(0,0,0,w,1.36,M.wood,c,.86)
  f.panel(0,0,-.004,w-.11,1.24,M.glass,glass,[.79,.92,.45,.38])
  f.panel(.029,.28,-.009,w-.06,.053,M.wood,c)
  f.panel(.015,0,-.013,.07,1.32,M.wood,c)
  f.panel(0,-.726,-.016,w+.108,.096,M.concrete,0xa59573,.87)
  if(!front)return
  const s=r()<.5?-1:1
  f.face([s*.21*w,-.578,-.008],[s*.439*w,-.601,-.008],[s*.439*w,.61,-.008],[s*.059*w,.61,-.008],M.cloth,tint(0xb59e7e,r(.52,.91)),[.62,.66,.33,.47])
  f.box(0,-.753,-.066,w+.144,.137,.173,M.concrete,0x958e78,.9,5)
  f.w.detail(1,()=>{
    f.box(0,.688,-.046,w+.062,.081,.105,M.wood,wood,.93,5)
    for(const i of [-.333,.333])f.box(w*i,0,-.022,.029,1.284,.041,M.wood,c,.91,7)
    for(let x=-w/2+.106;x<w/2-.02;x+=.151)f.panel(x,-.111,-.084,.017,1.17,M.metal,0x4a3930)
    for(const y of [-.564,.406])f.box(0,y,-.049,w+.023,.026,.08,M.metal,0x44372c,.86,7)
  })
}

function counter(f,r){
  // The barrier includes the rolled front lip and reaches the wall line.
  f.barrier(0,-.235,3.135,.508)
  f.box(0,.427,-.053,3.096,.854,.797,M.wood,wood,[.47,.55,.83,.8])
  f.box(0,.862,-.045,3.129,.094,.863,M.concrete,steel,.99)
  f.floor(0,.912,-.044,3.08,.817,M.tile,0xc4c1a4)
  f.panel(0,.453,-.455,3.061,.681,M.tile,0xb3b59e,.88)
  f.panel(0,.138,-.458,3.089,.057,M.tile,jade,.88)
  f.panel(0,.738,-.458,3.093,.039,M.tile,jade)
  f.panel(0,.042,-.457,3.095,.076,M.wood,0x302a21,.8)
  f.panel(0,.873,-.48,3.11,.04,M.plain,0xc9c7b1)
  const g=f.child(-.557,0,0)
  flyCase(g)
  g.w.detail(1,()=>counterFood(g))
  g.w.detail(2,()=>{
    for(let j=0;j<3;j++){
      const x=(j-1)*.61
      slip(g,j,x,.913+(j-1)*.004,-.483,.207,.094)
      g.panel(x-.046,.952,-.485,.04,.014,M.cloth,0xaaa17d)
      g.panel(x+.073,.876,-.485,.041,.014,M.cloth,0xb6a579)
    }
  })
  // End-grain block, steel hoop and old olive-green counter scale.
  const board=f.child(.83,.912,-.151)
  board.bar([0,0,0],[0,.132,0],.245,M.bark,0x70432a,14,.243)
  board.bar([0,.104,0],[0,.122,0],.247,M.metal,0x747262,14)
  board.bar([0,.132,0],[0,.14,0],.243,M.wood,0xb88247,14,.242,1)
  const scale=f.child(1.308,.911,-.108,-.11)
  scale.box(0,.033,0,.296,.064,.315,M.metal,jade,.96,4)
  scale.box(0,.137,0,.243,.15,.255,M.metal,0x698067)
  scale.box(0,.238,0,.302,.035,.298,M.metal,steel)
  scale.bar([0,.145,-.132],[0,.145,-.159],.096,M.metal,0x464942,14,.096,1)
  scale.bar([0,.145,-.16],[0,.145,-.165],.084,M.plain,0xe4dcc2,14,.084,1)
  beam(scale,[0,.145,-.168],[.006,.212,-.168],.003,0x9d2f1a)
  f.w.detail(2,()=>{
    // A pair of spring tongs lies on the worn chopping block.
    const tools=board.child(-.049,.148,-.014,.94)
    for(const s of [-1,1]){
      tools.face([-.008,.002,.122],[.007,.002,.123],[.006+.024*s,.002,-.093],
        [-.004+.024*s,.002,-.093],M.metal,0xc3b89c)
      beam(tools,[0,.003,.123],[.024*s,0,-.094],.005,0x95998b)
      tools.face([.024*s-.007,0,-.082],[.024*s+.006,0,-.082],
        [.029*s+.014,-.006,-.131],[.029*s-.014,-.006,-.131],M.metal,0xbab7a1)
    }
    scale.panel(0,.145,-.171,.012,.012,M.plain,0x352b1b)
    scale.panel(0,.111,-.167,.053,.018,M.plain,0x456958)
    scale.panel(0,.111,-.168,.039,.006,M.plain,0xe1c886)
    scale.floor(.013,.257,.011,.194,.221,M.cloth,0xe5d2af)
    scale.floor(.018,.259,.005,.193,.212,M.cloth,0xd9cda6)
    // A blue-rimmed enamel basin of chilli oil and a short wooden ladle.
    const bowl=f.child(.795,.912,.234)
    bowl.bar([0,0,0],[0,.093,0],.079,M.plain,0xd8d1af,10,.121)
    bowl.bar([0,.093,0],[0,.102,0],.124,M.metal,0x395872,10,.124,1)
    bowl.bar([0,.102,0],[0,.103,0],.116,M.plain,0x812714,9,.116,1)
    beam(bowl,[0,.103,0],[.124,.26,.081],.012,0x906742,M.wood)
    for(let i=0;i<6;i++){
      const x=r(-.074,.06),z=r(-.045,.049)
      bowl.floor(x,.105,z,.012,.007,M.plain,0xd09448)
    }
    for(let i=0;i<22;i++){
      const u=TAU*i/22
      scale.face([sin(u)*.07,.145+cos(u)*.07,-.167],[sin(u+.044)*.07,.145+cos(u+.044)*.07,-.167],
        [sin(u+.044)*.083,.145+cos(u+.044)*.083,-.167],[sin(u)*.083,.145+cos(u)*.083,-.167],M.plain,ink)
    }
    for(let i=0;i<16;i++){
      const x=r(-.13,.10),z=r(-.103,.085)
      board.face([x,.142,z],[x+.003,.142,z],[x+.046,.142,z+.083],[x+.045,.142,z+.083],M.wood,0x774425)
    }
  })
}

function hatch(f,w,r,eaves){
  const span=w/2-1.548, center=1.548+span/2, col=tint(jade,r(.84,1.22))
  for(const s of [-1,1]){
    const wing=f.child(s*center,0,0)
    wing.box(0,1.53,.741,span,2.9,1.482,M.render,0xb2a58a,[.55,.58,.84,.86],7)
    wing.box(0,.321,.029,span,.492,.119,M.block,0x675e4f,.9,5)
    wing.box(-s*(span*.5-.069),1.567,.005,.138,2.887,.17,M.wood,wood,.92,5)
    wing.panel(-s*(span*.5-.074),1.206,-.084,.048,1.955,M.wood,0x856040)
    wing.panel(0,2.707,-.004,span-.11,.362,M.brick,0x785336)
  }
  const left=f.child(-center,0,0)
  left.panel(0,1.322,-.033,span-.175,2.446,M.wood,ink)
  const count=span>1.77?3:2
  for(let j=0;j<count;j++){
    const bw=(span-.257)/count, x=(j-(count-1)/2)*bw
    left.box(x,1.345,-.048,bw-.012,2.31,.051,M.plank,tint(col,r(.81,1.09)),[.52,.59,.97,.76])
    left.panel(x,1.932,-.077,bw-.083,.821,M.glass,0x495345,.69)
    for(const y of [.334,1.331,1.94])left.panel(x,y,-.081,bw-.026,.065,M.wood,col)
    left.panel(x,1.932,-.083,.033,.886,M.wood,col)
  }
  left.box(0,.108,-.02,span-.167,.187,.21,M.stone,0x736750)
  left.barrier(0,-.064,span,.136)
  left.box(0,1.134,-.087,.26,.04,.032,M.metal,rust)
  left.box(.035,1.088,-.111,.055,.086,.036,M.metal,0xb19b69)
  const sign=f.child(1.902,0,-.062)
  sign.box(0,1.393,0,.503,2.108,.081,M.wood,wood)
  sign.sign(0,1.393,-.042,.459,2.054,'幺哥卤菜',0x8d3425,0xeac787,'vertical')
  Object.assign(f.w.labels.at(-1),{key:marquee,widthPx:208,heightPx:896,paint:specialCards.get(marquee).artwork})
  for(const x of [-.195,.195])for(const y of [.424,2.36])
    sign.panel(x,y,-.045,.013,.017,M.metal,0x493526)
  f.barrier(1.854,-.054,.612,.116)
  const x=w/2-.112
  f.barrier(x,-.057,.12,.12)
  f.bar([x,.036,-.061],[x,eaves-.09,-.061],.045,M.metal,0x777266,7)
  for(const y of [.29,2.562,3.812,5.379]){
    f.box(x,y+.018,-.025,.068,.021,.066,M.metal,rust,.92,7)
    f.bar([x,y,-.061],[x,y+.043,-.061],.053,M.metal,0x43392f,7)
  }
  if(span>1.33){
    const u=(w/2+2.07)*.5
    f.panel(u,1.69,-.023,span-.899,1.245,M.plank,tint(col,.54))
    f.panel(u,1.703,-.026,span-.95,1.154,M.mesh,0x85725a)
    for(let i=-1;i<2;i++)f.panel(u,1.69+i*.298,-.032,span-.897,.043,M.wood,wood)
  }
  // Tiled service wall, transom shutters and a row of earthen brine pots.
  f.panel(0,1.62,1.471,3.1,2.69,M.render,0x81745d,[.45,.52,.48,.35])
  f.panel(0,1.198,1.467,3.089,.891,M.tile,0xadb4a1,.52)
  f.box(0,.528,1.231,3.088,.892,.469,M.wood,0x4c3022,.6,5)
  f.box(0,.982,1.226,3.093,.068,.497,M.tile,0xada792,.64,5)
  f.box(0,1.848,1.375,2.996,.048,.226,M.wood,wood,.77,1)
  f.box(0,2.619,.027,3.096,.722,.111,M.plank,0x573b2c,.89)
  f.panel(0,2.665,-.034,3.011,.486,M.mesh,0x302c23)
  for(let j=-3;j<=3;j++)f.box(j*.439,2.659,-.062,.039,.513,.048,M.wood,wood,.87,7)
  f.box(0,2.297,-.035,3.278,.114,.12,M.wood,0x4c2e20,.94)
  f.w.detail(2,()=>{
    for(let j=0;j<5;j++){
      const x=[-1.218,-.921,-.684,.092,.387][j]+r(-.02,.021),y=1.872,h=r(.154,.265)
      const p=tint([0x884e29,0x504235,0x7f451a,0xad8356,0x563122][j],r(.79,1.07))
      f.bar([x,y,1.327],[x,y+h*.65,1.327],.061,M.metal,p,7,.087)
      f.bar([x,y+h*.65,1.327],[x,y+h,1.327],.087,M.metal,p,7,.05)
      f.bar([x,y+h,1.327],[x,y+h+.025,1.327],.063,M.cloth,j%2?0xc29e71:0x8f2d15,7,.062,1)
      if(j!==1){
        const z=1.236
        f.face([x-.044,y+.093,z],[x,y+.037,z],[x+.044,y+.093,z],[x,y+.145,z],M.cloth,0xab4323)
        f.panel(x,y+.084,z-.004,.039,.006,M.plain,0x4c291d)
        f.panel(x,y+.077,z-.004,.027,.005,M.plain,0x4c291d)
      }
    }
    // Two short glazed seasoning bottles and the enamel stockpot.
    for(const [x,c] of [[.468,0x5a2e1d],[.621,0x384531]]){
      f.bar([x,1.016,1.16],[x,1.209,1.16],.049,M.glass,c,6,.052)
      f.bar([x,1.208,1.16],[x,1.241,1.16],.052,M.glass,c,6,.019)
      f.bar([x,1.24,1.16],[x,1.301,1.16],.019,M.glass,c,5,.017)
      f.bar([x,1.294,1.16],[x,1.318,1.16],.022,M.plain,0xa54723,5,.022,1)
    }
  })
  f.w.detail(1,()=>{
    const x=1.062
    f.bar([x,1.016,1.197],[x,1.418,1.197],.181,M.metal,0x929287,10,.193)
    f.bar([x,1.412,1.197],[x,1.44,1.197],.21,M.metal,0xc4bda8,10,.21,1)
    f.box(x,1.458,1.197,.108,.037,.043,M.wood,wood)
    f.panel(-.654,.472,-.463,.891,.273,M.wood,0x684c31,.87)
    slip(f,3,-.654,.471,-.469,.84,.228)
    for(const x of [-.973,-.345])f.panel(x,.584,-.472,.093,.029,M.cloth,0xb6a479)
  })
  // Faded red oilcloth, repaired in short pieces. No part projects beyond
  // 54 cm, including its hem and the underside of the steel tube.
  const n=13,L=3.563, base=tint(0x9b4233,r(.87,1.06))
  const h=i=>2.541-.069*sin(PI*i/n)+.018*sin(4*i)
  for(let i=0;i<n;i++){
    const l=L*(i/n-.5)-.177,x=l+L/n
    const c=tint(base,r(.87,1.09))
    f.face([l,h(i),-.485],[x,h(i+1),-.485],[x,2.931,-.011],[l,2.931,-.011],M.cloth,c,[.86,.96,.82,.71])
    f.face([l,h(i)-r(.101,.16),-.503],[x,h(i+1)-r(.092,.158),-.502],[x,h(i+1),-.485],[l,h(i),-.485],M.cloth,c,[.74,.71,1,1])
  }
  beam(f,[-1.953,2.443,-.445],[1.602,2.443,-.445],.017,rust)
  for(const x of [-1.649,1.556])beam(f,[x,2.312,-.043],[x,2.443,-.445],.012,0x5d4030)
}

export default function cooked(f,width,depth,seed){
  const r=rng(Math.imul(seed|0,2654435761)^0x6eae6583)
  // Leave 38 mm at each party wall for the applied reveals and sills.
  const eaves=upper(f,width-.076,depth-.033,r)
  hatch(f,width-.076,r,eaves)
  counter(f,r)
  cookedDetails(f,seed)
  closure(f,'snacks',[[-1.548,1.548,.915,2.6,.39]])
  // After the last customer a muslin sheet goes over the fly case, clear of
  // the door pulls, and hangs to just above the tiled counter.
  wares(f.child(-.557,0,0),'snacks',(g,open)=>{
    if(!open)drape(g,-.985,.995,-.472,.322,(x,z)=>1.709+.0025*sin(x*19+z*31),
      (x,z)=>z>.2?1.03:.968,0xd8d2bf,seed|0,[.022,.014,.006,0],12,6)
  })
}
