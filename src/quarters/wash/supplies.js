import { M, PI, TAU, sin, cos, rng, tint, blend } from '../../math.js'

import { pipe, skin } from './surfaces.js'

const elm=0x69513d,iron=0x4a4437,metal=0x908975,coal=0x272626
const cable=(f,points,size,col,n=4,mat=M.plain)=>pipe(f,points,size,col,n,mat)
function turned(f,rows,n=12){
  for(let j=1;j<rows.length;j++){
    const [h1,r1]=rows[j-1],[h2,r2,col,m=M.plain]=rows[j]
    f.bar([0,h1,0],[0,h2,0],r1,m,col,n,r2,j===rows.length-1?'end':false)
  }
}
function label(f,uv,id,y,h,rad,angle=1.08,n=6){
  const mark=(t,q)=>[rad*sin((2*t-1)*angle),y+h*q,-rad*cos((2*t-1)*angle)]
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    f.face(mark(a,0),mark(b,0),mark(b,1),mark(a,1),M.sticker,0xffffff,.96,uv(id,a,b))
  }
}

function hot(f,uv){
  const zinc=0x8c9184,rim=0x50433a
  turned(f,[[0,.119],[.034,.126,rim],[.049,.121,zinc,M.metal],[.29,.121,0xceccb2],
    [.303,.135,rim],[.342,.133,0x8c4330],[.36,.119,0x602e22],[.377,.095,0xb2674b],
    [.38,.062,0x5e3528],[.393,.057,0xa16c50]],16)
  f.box(0,.317,-.142,.063,.045,.072,M.plain,0x5f382c)
  f.bar([0,.301,-.16],[0,.283,-.16],.017,M.metal,metal,7,.014,'end')
  f.w.detail(2,()=>{
    label(f,uv,4,.077,.147,.1228,.889,8)
    f.box(.02,.248,-.119,.122,.042,.028,M.plain,rim)
    f.panel(.02,.249,-.134,.112,.026,M.sticker,0xffffff,.92,uv(5))
    for(const s of [-1,1]){
      const x=s*.139
      f.bar([s*.12,.318,0],[s*.148,.318,0],.026,M.plain,rim,7,.017,'end')
      cable(f,[[x,.319,0],[x,.38,.092],[x*.92,.387,.154],[s*.098,.392,.178],[s*.062,.392,.178]],.013,rim,6)
    }
    f.bar([-.082,.392,.178],[.082,.392,.178],.021,M.plain,0x894e36,8,.021,true)
    for(const s of [-1,1]){
      const x=.019+.012*s
      f.bar([x,.247,-.134],[x,.247,-.137],.004,M.plain,s<0?0xa04121:0xffc565,5,.004,'end')
    }
    f.box(-.083,.167,-.09,.019,.214,.018,M.glass,0x676b5a)
    for(let j=0;j<6;j++)f.panel(-.081,.09+.029*j,-.101,j%2?.011:.017,.003,M.plain,0xd3cba4)
    f.panel(.014,.058,-.123,.084,.018,M.sticker,0xffffff,.93,uv(6))
  })
}

function soap(f,uv,id,tall,rad,pump){
  const cap=[0,0x476454,0x525b7b,0x9d5d3f][id]
  const hue=[0,0xe1dcb8,0x647e8b,0xd8ab75][id]
  turned(f,[[0,rad*.91],[.016,rad,hue],[tall*.77,rad,hue],[tall*.876,rad*.784,hue],
    [tall*.92,rad*.478,hue],[tall,rad*.516,cap]],10)
  label(f,uv,id,tall*.13,tall*.583,rad+.0014,.896)
  if(pump){
    f.bar([0,tall,0],[0,tall+.019,0],.006,M.plain,cap,6)
    f.box(-.016,tall+.024,0,.059,.012,.015,M.plain,cap)
    f.box(-.043,tall+.019,0,.009,.012,.015,M.plain,cap)
  }
}

function table(f,uv){
  f.box(0,.675,0,.656,.051,.487,M.wood,elm)
  f.box(0,.612,0,.584,.078,.41,M.wood,0x59432e,.87,4)
  f.box(0,.171,0,.598,.033,.417,M.wood,0x645139)
  for(const s of [-1,1])for(const t of [-1,1]){
    f.box(.269*s,.324,.181*t,.055,.648,.049,M.wood,elm,[.56,.68,.9,.82],6)
  }
  hot(f.child(-.139,.7005,-.024,-.136),uv)
  f.w.detail(2,()=>{
    soap(f.child(.077,.7005,.021,.13),uv,1,.254,.061,true)
    soap(f.child(.222,.7005,.087,-.14),uv,2,.223,.054,true)
    soap(f.child(.194,.7005,-.105,.18),uv,3,.166,.046,false)
    // A cake of soap in a ridged dish.
    const a=f.child(.058,.7005,-.146,.188)
    a.box(0,.014,0,.142,.028,.084,M.plain,0x9a6654)
    a.box(0,.023,0,.125,.019,.066,M.plain,0xc7a485)
    a.box(.005,.04,0,.087,.025,.055,M.plain,0xd4c488)
    for(let j=0;j<3;j++){
      const g=f.child(.052,.215+j*.055,.01,.046*j-.074)
      g.box(0,0,0,.31,.055,.258,M.cloth,j===1?0x7c9890:0xd4c3a8,.88,4)
      for(let k=0;k<2;k++)g.panel(-.124+k*.012,0,-.13,.006,.051,M.cloth,0x814433)
    }
  })
}

function laundry(f,seed){
  const r=rng(seed^711134)
  const rod=1.978,z=-.212
  for(const x of [.611,1.698]){
    f.box(x,rod,-.025,.068,.116,.059,M.metal,iron)
    f.bar([x,rod,-.029],[x,rod,z],.016,M.metal,metal,5)
  }
  f.bar([.55,rod,z],[1.747,rod,z],.019,M.wood,0x8d6a4a,6,.018,true)
  for(const [x,width,len,col,band] of [[.767,.277,.569,0xd9cbb0,0x984f42],[1.132,.315,.632,0x96a7a7,0x36586c],[1.536,.331,.517,0xc9af8e,0x615a45]]){
    const a=r(0,PI*2),drift=r(-.016,.029)
    const spot=(u,t)=>{
      const fold=sin(12.2*u+a-t*.89)
      return [x+(u-.5)*width*(1-.042*t)+.027*t*fold*.34,
        rod+.025-t*(len+drift*(u-.5)+.012*fold)-.003*(u-.45)**2,
        z-.032+.026*t*fold+.006*(1-t)*sin(13.7*u+a)]
    }
    const rows=[0,.068,.459,.774,.801,.844,.896,1]
    skin(f,rows.map(t=>Array.from({length:10},(_,i)=>spot(i/9,t))),M.cloth,
      j=>j===4||j===6?band:col,(j,i)=>.916+.064*sin(1.43*i+a-.12*j))
    for(let i=0;i<9;i++){
      const p=spot(i/9,0),q=spot((i+1)/9,0)
      f.face(p,q,[q[0],rod+.02,z+.021],[p[0],rod+.02,z+.021],M.cloth,col,.85)
    }
    for(const u of [.136,.85]){
      const X=x+(u-.5)*width
      f.box(X,rod+.011,z-.033,.022,.081,.025,M.wood,0xa8885b)
      f.panel(X,rod+.014,z-.047,.023,.007,M.metal,iron)
    }
  }
}

function feed(f){
  // A galvanized gravity can and a separate tap. The hand spray rests in a wall clip.
  const tap=0x8a7853
  cable(f,[[-.566,.037,-.085],[-.566,1.337,-.085],[-.391,1.337,-.085],[-.391,1.339,-.265]],.018,metal,6,M.metal)
  f.bar([-.391,1.339,-.257],[-.391,1.289,-.28],.025,M.metal,tap,7,.021,'end')
  f.bar([-.391,1.319,-.218],[-.391,1.391,-.218],.018,M.metal,tap,6)
  f.bar([-.456,1.394,-.217],[-.33,1.394,-.218],.011,M.plain,0x854231,6,.011,true)
  for(const y of [.385,.881,1.317])f.box(-.566,y,-.062,.088,.031,.096,M.metal,iron,.81,1)
  const hose=[[-.659,1.644,-.227],[-.665,1.528,-.234],[-.661,1.238,-.277],[-.64,1.047,-.312],[-.618,.987,-.333],
    [-.588,.952,-.348],[-.529,.902,-.374],[-.459,.89,-.384],[-.397,.896,-.38],[-.342,.914,-.365],
    [-.305,.94,-.349],[-.247,1.012,-.316],[-.224,1.082,-.28],[-.211,1.161,-.24],[-.19,1.266,-.198]]
  // Ease the transitions between the hanging hose and its two ferrules.
  const loop=[hose[0]]
  for(let i=1;i<hose.length-1;i++){
    loop.push(blend(hose[i],hose[i-1],.227),blend(hose[i],hose[i+1],.227))
  }
  loop.push(hose.at(-1))
  cable(f,loop,.013,0xd4cdaa,6)
  const t=f.child(-.662,1.644,-.182)
  for(const h of [.068,.338])t.box(0,h,.122,.224,.043,.165,M.metal,0x524434,.84,1)
  turned(t,[[0,.125],[.025,.139,0x4f483b,M.metal],[.364,.136,0xada48f,M.metal],
    [.384,.144,0x5d5b4f,M.metal],[.407,.122,0x908c78,M.metal],[.423,.047,0x766c59,M.metal],
    [.454,.022,0x423b30]],14)
  t.bar([0,.004,0],[0,0,0],.125,M.metal,0x504a3c,14,.125,'end')
  t.bar([0,.007,-.045],[0,-.042,-.045],.023,M.metal,tap,6)
  for(const h of [.087,.319])t.bar([0,h,0],[0,h+.017,0],.14,M.metal,0x635746,14,.141)
  t.bar([0,.386,.073],[0,.61,.073],.013,M.metal,metal,6)
  t.bar([0,.61,.073],[0,.61,.189],.013,M.metal,metal,6)
  f.bar(hose.at(-1),[-.148,1.401,-.226],.023,M.plain,0xb8b9a3,8,.032)
  f.bar([-.148,1.396,-.223],[-.147,1.39,-.277],.034,M.plain,0xa1a391,9,.046,'end')
  f.bar([-.147,1.389,-.275],[-.147,1.389,-.28],.038,M.metal,0x73796a,10,.038,'end')
  f.bar([-.165,1.33,.003],[-.165,1.33,-.209],.016,M.metal,metal,5)
  f.box(-.165,1.331,-.197,.061,.026,.044,M.metal,iron)
  for(let j=0;j<8;j++)f.panel(-.147+.027*cos(j*TAU/8),1.389+.027*sin(j*TAU/8),-.281,.005,.005,M.plain,coal)
}

function power(f,uv){
  f.box(-1.061,1.717,-.029,.321,.358,.052,M.wood,0x6b4d36,.95,1)
  f.box(-1.064,1.771,-.097,.212,.195,.104,M.plain,0x39312b,.93,1)
  f.box(-1.06,1.788,-.146,.161,.121,.024,M.metal,0x584938,.86,1)
  f.panel(-1.06,1.79,-.16,.137,.089,M.sticker,0xffffff,.8,uv(7))
  f.box(-1.059,1.694,-.138,.172,.032,.031,M.plain,0x251f1b,.9,1)
  for(const s of [-1,1]){
    f.panel(-1.064+s*.091,1.768,-.15,.009,.009,M.metal,0x997953)
    f.panel(-1.06+s*.054,1.609,-.106,.007,.007,M.metal,iron)
    f.box(-1.064,2.188+s*.175,-.044,.052,.018,.083,M.metal,iron,.95,1)
  }
  f.box(-1.06,1.609,-.079,.135,.098,.051,M.plain,0xc2b798)
  f.box(-1.066,1.609,-.128,.058,.055,.056,M.plain,coal)
  cable(f,[[-1.064,1.869,-.071],[-1.064,2.471,-.063],[-1.047,2.549,-.108],[-.923,2.59,-.13]],.015,0x49382d)
  cable(f,[[-1.066,1.614,-.151],[-1.068,1.439,-.164],[-1.159,1.222,-.182],
    [-1.213,1.093,-.207],[-1.218,.871,-.234],[-1.186,.773,-.302],[-1.155,.774,-.348]],.008,coal)
}

export function supplies(f,uv,seed){
  f.barrier(-1.002,-.422,.656,.487)
  f.barrier(1.15,-.145,1.14,.211)
  f.w.detail(1,()=>{
    table(f.child(-1.002,.03,-.422),uv)
    taskLight(f)
    f.w.detail(2,()=>power(f,uv))
    f.w.detail(2,()=>laundry(f,seed))
  })
  f.w.detail(2,()=>feed(f))
  trough(f,seed)
}

// The brick piers, stained concrete trough, bright plastic basin and worn
// ochre stool follow the photographed threshold on the old Shibati street.
function trough(f,seed){
  const r=rng(seed^0x4f4a3d)
  const g=f.child(1.992,.03,-.257)
  const cement=0x968976,tone=0x847864
  g.barrier(0,0,.756,.419)
  g.w.detail(1,()=>{
    for(const s of [-1,1]){
      g.box(s*.272,.231,0,.147,.462,.326,M.brick,0x77513c,[.53,.56,.79,.69],6)
      g.box(s*.272,.06,0,.172,.12,.342,M.block,0x6d604d,.88,4)
      g.box(s*.272,.439,0,.161,.063,.343,M.concrete,tone,.82,6)
      g.box(s*.357,.592,0,.042,.249,.415,M.concrete,cement,.87)
      g.box(0,.608,.189*s,.677,.216,.039,M.concrete,tone,.9,8)
    }
    g.box(0,.484,0,.681,.058,.358,M.concrete,0x6f604d,.87)
    g.bar([-.219,.515,0],[-.219,.518,0],.037,M.metal,0x302f29,9,.037,'end')
    cable(g,[[-.219,.463,0],[-.219,.31,0],[-.156,.205,.141],[-.156,.184,.265]],.026,0x776c56,6)
    cable(g,[[.243,.608,.184],[.243,.912,.184],[.243,.915,.044],[.243,.885,.025]],.014,metal,6,M.metal)
    g.bar([.243,.911,.088],[.243,.953,.088],.021,M.metal,iron,6,.012)
    g.bar([.199,.95,.088],[.291,.95,.088],.013,M.plain,0x7b3a2c,5,.013,true)
    for(const s of [-1,1])g.floor(.001,.717,.189*s,.752,.041,M.concrete,0xbbaf97)
    const h=g.child(.045,.513,.003)
    // Only the up-facing bottom is capped, leaving the rolled basin open.
    turned(h,[[0,.112],[.025,.132,0x478565],[.186,.156,0x67b693],[.203,.17,0x8ac6a9],
      [.211,.157,0x94ceb2],[.191,.15,0x85cca2],[.026,.123,0x629e7f]],14)
  })
  g.w.detail(2,()=>{
    // A small red pail fits between the two piers, clear of the elbow.
    const p=g.child(.039,0,-.023,.132)
    turned(p,[[0,.109],[.224,.129,0x933e30],[.239,.141,0xa85343],[.248,.128,0xca8072],
      [.221,.119,0xa94437],[.012,.099,0x783228]],10)
    cable(p,[[-.123,.198,0],[-.11,.107,-.089],[-.082,.087,-.132],
      [.086,.086,-.129],[.112,.112,-.075],[.124,.199,0]],.005,metal,4,M.metal)
    for(let j=0;j<26;j++){
      const x=r(-.309,.296),l=r(.01,.177),w=r(.004,.023)
      const z=-.21-j*.00003
      g.face([x,.711-l,z],[x+.3*w,.705-l,z],[x+w,.713,z],[x+.002,.709,z],M.concrete,tint(tone,r(.78,.93)),[1,.968,.86,.82])
    }
  })
  const a=f.child(1.745,.03,-.665,-.084)
  a.barrier(0,0,.327,.308)
  a.w.detail(2,()=>{
    const yellow=0xb48a3b,base=0x6d4b2b
    for(const s of [-1,1]){
      a.box(s*.082,.378,0,.161,.035,.303,M.wood,tint(yellow,r(.89,1.13)))
      a.box(0,.331,s*.134,.289,.058,.027,M.wood,0x947031)
      a.box(s*.134,.33,0,.028,.059,.261,M.wood,base)
      a.box(0,.078,s*.128,.252,.034,.021,M.wood,yellow)
      a.box(s*.128,.127,0,.024,.036,.255,M.wood,base)
      for(const t of [-1,1]){
        const x=s*.13,z=t*.124
        a.box(x,.179,z,.041,.362,.04,M.wood,tint(yellow,r(.86,1.102)),[.65,.64,.9,.83],6)
        a.box(x,.047,z,.044,.094,.043,M.wood,base,.74,4)
        a.floor(x,.3969,z,.012,.011,M.metal,iron)
      }
    }
    for(let j=0;j<16;j++){
      const x=r(-.148,.104),z=r(-.144,.13),len=r(.011,.044)
      a.face([x,.397,z],[x+len,.397,z+.007],[x+.48*len,.397,z+.013],[x,.397,z+.003],M.wood,base,.92)
    }
  })
}

function taskLight(f){
  const g=f.child(.107,2.442,-.413)
  g.box(0,.034,.392,.102,.132,.047,M.wood,elm,.78,1)
  g.bar([0,.037,.395],[0,.037,-.037],.014,M.metal,iron,5)
  g.bar([0,-.045,.395],[0,.037,.064],.009,M.metal,iron,4)
  g.wire([-1.028,.15,.285],[0,.051,.37],.073,.007,coal,7)
  g.wire([0,.053,.37],[0,.044,0],.019,.005,coal,5)
  g.bar([0,.041,0],[0,-.018,0],.017,M.plain,0x4a3e32,7,.046)
  g.bar([0,-.012,0],[0,-.059,0],.032,M.metal,0x475444,12,.122)
  g.bar([0,-.059,0],[0,-.062,0],.125,M.metal,0x8f8068,12,.125,'end')
  g.bar([0,-.062,0],[0,-.093,0],.015,M.light,0xf2cd90,8,.032)
  g.bar([0,-.093,0],[0,-.118,0],.032,M.light,0xf5d7a6,8,.016,'end')
  g.lamp(0,-.116,0,.88,.65,2.73)
}
