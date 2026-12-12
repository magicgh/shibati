import { M, PI, TAU, cos, sin, ink, steel, tint } from './math.js'
import { pipe, cylinder, trim, fluorescent, table, seat, cupboard, shelves, mug } from './interiorProps.js'
import { television, radio, taskLight } from './interiorAppliances.js'
import { receipt } from './interiorWear.js'

function coil(f,x,y,z,r,c=ink,n=12,loops=3){
  for(let j=0;j<loops;j++){
    const path=[]
    for(let i=0;i<=n;i++){
      const u=TAU*i/n
      path.push([x+(r-.006*j)*cos(u),y+(r+.011*j)*sin(u),z-.009*j])
    }
    pipe(f,path,.006,c,M.plain,3)
  }
}

function partsDrawers(f,x,y,z){
  const q=f.child(x,y,z)
  q.box(0,.391,.019,1.098,.782,.329,M.wood,0x5e412c)
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const u=.261*(i-1.5),v=.091+j*.149,open=i===2&&j===3
    const p=q.child(u,v,open?-.249:-.153)
    if(open){
      p.box(0,-.057,.059,.249,.013,.126,M.wood,0x574230)
      for(let t of [-1,1])p.box(t*.12,0,.061,.01,.112,.131,M.wood,0x755336)
    }
    p.box(0,0,0,.25,.139,.029,M.wood,(i+j)%4?0x8c694a:0x866854)
    p.panel(0,.026,-.017,.112,.044,M.plain,0xd3bd8e)
    p.box(0,-.023,-.026,.065,.012,.021,M.plain,0x5a4537)
    p.panel(.011,.026,-.019,.037+.013*cos(i+j),.008,M.plain,0x665345)
  }
}

function speaker(f,x,y,z,w){
  const q=f.child(x,y,z)
  q.box(0,.842*w,0,w,1.684*w,.831*w,M.wood,0x694830)
  q.panel(0,.829*w,-.417*w,w*.914,w*1.569,M.plain,ink)
  for(let j of [0,1]){
    const u=(j?.229:.392)*w,v=w*(.503+.712*j)
    q.bar([0,v,-.418*w],[0,v,-.446*w],u,M.plain,0x777169,13,u,1)
    q.bar([0,v,-.445*w],[0,v,-.452*w],u*.939,M.mesh,0x423e35,13,u*.92,1)
    q.bar([0,v,-.451*w],[0,v,-.497*w],u*.316,M.plain,0x252525,9,u*.172,1)
  }
}

function fan(f,x,y,z){
  const p=f.child(x,y,z,.211)
  const c=0x748276,r=.222
  cylinder(p,0,0,0,.126,.045,c,M.plain,14,.089)
  cylinder(p,0,.031,.027,.027,.381,c,M.plain,7)
  p.bar([0,.391,.129],[0,.391,-.049],.066,M.plain,c,12,.047,true)
  cylinder(p,0,.449,.103,.009,.032,ink,M.plain,6)
  p.wire([0,.018,.117],[-.224,.055,.227],.012,.005,ink)
  for(let i=0;i<4;i++)p.box(.026*(i-1.5),.042,-.056,.021,.014,.03,M.plain,i===0?0xb04b38:0xe2d3ac)
  const q=p.child(0,.391,-.044)
  for(let i=0;i<3;i++){
    const a=TAU*i/3
    const point=(u,v,w)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),w]
    const c=0x356b72
    q.face(point(.009,.014,0),point(.015,-.032,0),point(.154,-.091,.008),point(.19,-.021,-.021),M.plain,c)
    q.face(point(.009,.014,0),point(.19,-.021,-.021),point(.193,.064,-.013),point(.126,.127,-.022),M.plain,c)
  }
  coil(q,0,0,-.027,r,c,22,1)
  f.w.detail(2,()=>{
    coil(q,0,0,-.063,r*.658,c,18,1)
    for(let i=0;i<20;i++){
      const a=TAU*i/20
      q.bar([0,0,-.087],[r*cos(a),r*sin(a),-.029],.0028,M.plain,c,3)
    }
  })
  q.bar([0,0,-.033],[0,0,-.096],.053,M.plain,0xd6cbb0,10,.045,1)
}

function repairBoard(f,x,y,z){
  const p=f.child(x,y,z)
  p.box(0,0,0,2.131,.826,.044,M.wood,0x815638)
  p.panel(0,0,-.024,2.053,.758,M.mesh,0x965f42,.82,[0,0,3.73,1.42])
  trim(p,0,0,-.033,2.153,.851,.047,0x885731)
  pipe(p,[[-.925,.147,-.026],[-.925,.147,-.115],[-.207,.147,-.115],[-.207,.147,-.026]],.012,steel)
  for(let i=0;i<7;i++){
    const u=-.866+i*.101,h=.151+.047*sin(i)
    cylinder(p,u,.152,-.076,.023,.119,[0xb64122,0x947535,0x495f64][i%3],M.plain,7,.019)
    cylinder(p,u,.148-h,-.075,.005,h,0xb7b4a3,M.plain,5)
  }
  for(let j=0;j<3;j++){
    const u=-.061+j*.143,h=.285-j*.019
    p.bar([u,.187,-.043],[u,.187,-.093],.009,M.plain,steel,5)
    for(let i of [-1,1]){
      const k=.032-.005*j
      p.bar([u+i*k,.243-j*.012,-.067],[u-i*.033,.064,-.068],.012,M.plain,0xb4ad99,5)
      p.bar([u+i*.033,.071,-.067],[u+i*(.039+j*.006),.189-h,-.068],.014,M.plain,j%2?0x8f271d:0x244d59,6,.014,1)
    }
    p.bar([u,.146,-.063],[u,.146,-.082],.021,M.glass,0x82715e,8,.018,1)
  }
  for(let j=0;j<2;j++){
    const u=.518+j*.317,h=.031+.042*j
    p.bar([u,h+.149,-.02],[u,h+.149,-.102],.012,M.metal,steel)
    coil(p,u,h,-.052,.137,j?ink:0x8b3524)
    p.wire([u-.063,h-.129,-.081],[u+.044,h-.164,-.073],.216,.007,j?ink:0x8b3524,6)
  }
}

function meter(f,x,y,z){
  const p=f.child(x,y,z,.247)
  p.box(0,.115,0,.174,.229,.095,M.plain,ink)
  p.panel(0,.163,-.05,.146,.083,M.plain,0xdacda2)
  p.bar([0,.127,-.052],[.043,.189,-.053],.002,M.plain,ink,3)
  p.bar([0,.069,-.051],[0,.069,-.071],.041,M.plain,0x575651,10,.041,1)
  for(let j=-4;j<=4;j++){
    p.panel(j*.014,.188-.001*j*j,-.052,.0018,j%2?.008:.012,M.plain,ink)
    p.panel(j*.015,.068,-.052,.003,.009,M.plain,0xc1b08b)
  }
  p.panel(.003,.077,-.072,.004,.054,M.plain,0xd6be8f)
  for(let t of [-1,1]){
    const c=t>0?0xa9341e:0x363536
    p.bar([t*.106,.016,-.128],[.061+t*.137,.018,-.279],.009,M.plain,c,5)
    p.wire([t*.066,.034,-.046],[t*.106,.016,-.128],.009,.004,c,6)
  }
}

function components(f,x,y,z){
  const q=f.child(x,y,z,-.184)
  q.box(0,.013,0,.453,.023,.267,M.plain,0x315e45)
  for(let i=0;i<5;i++){
    const u=(i-2)*.078
    q.box(u,.042,.021,.058,.036,.066,M.plain,ink)
    if(i<3)cylinder(q,u,.026,-.079,.026,.053+.037*cos(i),0x334655,M.plain,8)
    else q.box(u,.052,-.079,.048,.059,.04,M.plain,0x9f6833)
    q.box(u,.044,.09,.058,.029,.017,M.plain,0xafb3a2)
  }
  for(let j=0;j<4;j++)q.wire([-.11+j*.016,.036,.096],[.292,.023,-.046+.013*j],-.145,.004,j%2?0xa53221:ink,7)
  for(let i=-3;i<=3;i++)q.floor(-.029+i*.061,.026,.017,.004,.22,M.plain,0x869866)
}

function workbench(f,d){
  const q=f.child(.202,0,d-.471)
  table(q,0,0,2.485,.768,.862,0x785333,M.wood,[[-.901,.119,.112],[-.281,-.139,.227,.127],[.19,.061,.083],[.773,.068,.113]])
  seat(q,.307,-.547,.164,false,.324)
  repairBoard(q,0,1.635,.38)
  taskLight(q,-.901,.862,.119)
  components(q,-.281,.863,-.139)
  meter(q,.191,.863,.069)
  mug(q,1.037,.862,-.197)
  fan(q,.773,.862,.068)
  q.wire([.581,.914,.252],[-.077,.882,.25],.016,.007,ink,11)
  q.box(-.201,.888,.241,.337,.053,.093,M.plain,0xc7bba3)
  for(let j=0;j<4;j++)for(let t of [-1,1])q.floor(-.328+.084*j+.012*t,.916,.239,.006,.017,M.plain,ink)
  const spool=q.child(-.696,.864,-.116)
  cylinder(spool,0,0,0,.064,.021,0x4f6361,M.plain,10)
  cylinder(spool,0,.022,0,.052,.071,0x975032,M.glass,10)
  cylinder(spool,0,.093,0,.064,.013,0x4f6361,M.plain,10)
  cylinder(spool,0,.105,0,.021,.003,ink,M.plain,9)
  spool.wire([-.044,.062,.029],[-.251,.009,-.123],.015,.003,0xab5b35,7)
  for(let i=0;i<3;i++){
    const p=q.child(.586+i*.034,.867,-.223+i*.029,-.351+i*.088)
    p.bar([0,0,0],[.149,0,0],.005,M.glass,0x938f7d,4)
    p.bar([.102,.007,0],[.209,.007,0],.013,M.plain,i===0?0x8d3621:0x2d4b55,6,.013,1)
  }
  q.box(0,2.148,.283,2.276,.052,.337,M.wood,0x845734)
  q.box(-.287,2.094,.167,.963,.038,.053,M.light,0xe5e9c5)
  q.lamp(-.287,1.98,.091,.163,1.238,2.459)
  for(let i=0;i<5;i++){
    q.box(.379+i*.152,2.271,.264,.139,.195,.207,M.cloth,i%2?0x97632e:0x8b805e)
    q.panel(.379+i*.152,2.282,.157,.099,.048,M.plain,0xc3b498)
    q.panel(.379+i*.152,2.282,.155,.051,.013,M.plain,0x6b4d38)
  }
  q.box(-.764,.282,.033,.597,.521,.583,M.metal,0x696557)
  q.panel(-.764,.369,-.264,.493,.156,M.mesh,0x403c32)
  q.wire([-.889,.858,.284],[-.766,.419,-.25],.28,.011,ink,8)
}

// Small side business on the front rack. The bottom of every hanging item
// stays over the wooden display box, away from the walking path.
function belts(f,x,z){
  const q=f.child(x,0,z)
  cupboard(q,0,0,1.603,.541,.647,0x644630)
  for(let i of [-1,1])q.bar([.738*i,.631,0],[.738*i,2.168,0],.019,M.metal,0x756654,6)
  q.bar([-.787,2.142,0],[.787,2.142,0],.021,M.metal,0x96826a,6)
  for(let i=0;i<7;i++){
    const u=.041+i*.09,h=.967+.071*sin(i)
    const c=[0x443529,0x242220,0x67452b,0x75422b][i%4]
    q.box(u,2.127-h/2,-.001,.046,h,.032,M.cloth,c)
    trim(q,u,2.037,-.038,.069,.098,.009,0xb9a576,M.plain)
    for(let j=0;j<5;j++)q.panel(u,2.181-h+.031*j,-.018,.006,.007,M.plain,0x191612)
  }
  for(let i=0;i<4;i++){
    const u=-.607+.152*i,c=[0x49524c,0xd3b997,0x62666c,0xa39987][i]
    const y=1.831+.018*sin(i)
    q.bar([u,2.167,0],[u,1.994,0],.004,M.metal,ink)
    q.box(u,y,0,.109,.411,.028,M.cloth,c)
    q.box(u+.025,y-.191,0,.146,.097,.027,M.cloth,tint(c,.92))
    q.panel(u,y+.19,-.018,.123,.072,M.plain,0xbd8153)
    q.panel(u,y+.19,-.021,.081,.021,M.plain,0xe7d5a5)
  }
  radio(q,-.349,.648,-.038,.614)
  for(let i=0;i<3;i++)q.box(.447,.676+i*.054,-.054,.36,.051,.214,M.cloth,i%2?0x56615b:0x93613b)
}

function repair(f,a,d){
  const x=-a+1.37
  table(f,x,.921,1.948,.789,.801,0x754b30,M.wood,[[-.342,.027,.339,.188],[.512,-.034,.295,.109]])
  television(f.child(x-.342,0,.948,-.107),0,.803,0,.832,0x97968e)
  radio(f.child(x+.512,0,.887,.082),0,.802,0,.626)
  const pad=f.child(x+.342,.803,.651,-.183)
  pad.box(0,.009,0,.198,.016,.133,M.cloth,0xd2bb93)
  for(let j=0;j<5;j++)pad.floor(.006,.018,.019*(j-2),.152-.011*cos(j),.003,M.plain,0x76614b)
  pad.bar([-.091,.021,-.038],[.016,.021,.036],.005,M.plain,0x39565d,5)
  const pile=f.child(x-.377,0,.857,.046)
  pile.box(0,.167,0,.603,.31,.426,M.cloth,0x937751)
  pile.box(.036,.433,.018,.476,.215,.336,M.cloth,0xb49867)
  pile.panel(0,.176,-.215,.114,.049,M.plain,0xd2c6aa)
  pile.panel(.154,.435,-.151,.047,.212,M.cloth,0x967239)
  f.wire([x-.237,1.339,1.094],[x+.591,.835,.824],.139,.007,ink,9)
  f.bar([x+.405,1.077,.952],[x+.632,1.52,.991],.004,M.plain,0xcac4af,4)
  seat(f,x+.578,1.528,.21,false,.31)
  const back=f.child(-a+.969,0,d-.345)
  shelves(back,0,0,1.767,.604,[.102,.741,1.365,1.928],0x644931)
  television(back,-.391,.103,0,.749,0x393637)
  speaker(back,.571,.103,.018,.332)
  speaker(back,.186,.103,.018,.323)
  radio(back,-.469,.741,.001,.598)
  television(back,.346,.742,-.047,.687,0x9f9d8b)
  radio(back,-.247,1.366,.012,.772)
  speaker(back,.519,1.366,-.064,.292)
  for(let j=0;j<3;j++){
    const a=back.child(-.554+j*.541,1.929,0,.067*sin(j))
    const h=.346+.053*sin(j*4)
    a.box(0,h/2,0,.496,h,.431,M.cloth,j%2?0xa18962:0x785537)
    a.panel(0,h/2,-.217,.053,h,M.plain,0xae875a)
    a.panel(.125,h*.59,-.218,.129,.066,M.plain,0xdac295)
    a.panel(.125,h*.604,-.22,.079,.016,M.plain,0x806848)
  }
  const parts=f.child(a-.734,0,d-.392)
  cupboard(parts,0,0,1.327,.701,.754,0x7e5a38)
  partsDrawers(parts,0,.756,.018)
  radio(parts,-.161,1.538,.013,.574)
  receipt(parts,.372,1.31,-.218,.143,.184)
  receipt(parts,.539,1.21,-.211,.133,.176,0xc7b786)
  workbench(f,d)
  belts(f,a-1.064,.825)
  const left=f.child(-a+.121,0,2.229,-PI/2)
  left.bar([-.694,1.986,0],[.629,1.986,0],.014,M.metal,0x8b795e,6)
  for(let i=0;i<3;i++){
    const u=-.47+.444*i
    const r=.161+.029*cos(i*4)
    coil(left,u,1.98-r,0,r,i===1?0x695949:ink)
    left.wire([u-.075,2.013-2*r,0],[u+.098,2.035-2*r,0],.513+.103*sin(i*4),.009,ink,9)
  }
  fluorescent(f,-.444,2.584,1.665,1.449,.219,3.27)
  f.lamp(1.912,2.089,1.952,.536,1.455,3.93)
}

export { repair }
