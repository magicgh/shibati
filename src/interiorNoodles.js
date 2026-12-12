import { M, PI, TAU, cos, sin, tint, steel, ink } from './math.js'
import { oval } from './model.js'
import { lamp } from './props.js'
import { anchor, pipe, cylinder, turned, trim, fluorescent, table, seat, cupboard, shelves, enamel, blue, bottle, basin } from './interiorProps.js'

function bowl(f,x,y,z,r=.109,full=false){
  const p=f.child(x,y,z),h=.79*r
  turned(p,0,0,0,[[0,.43*r,.73],[h*.14,.46*r],[h*.32,.68*r],[h*.64,.88*r],[h,r]],enamel,M.plain,14)
  cylinder(p,0,h-.004,0,r+.001,.005,blue,M.plain,14,r+.002,false)
  if(full)return
  cylinder(p,0,h*.18,0,r*.47,h*.81,tint(enamel,.92),M.plain,14,r-.005,false)
  cylinder(p,0,h*.16,0,r*.49,h*.031,tint(enamel,.86),M.plain,14)
}

function bowls(f,x,y,z,n=5,r=.097){
  for(let i=0;i<n;i++){
    const u=x+.003*cos(i*4),v=y+i*.031
    if(i===n-1)bowl(f,u,v,z,r)
    else{
      cylinder(f,u,v,z,.44*r,.78*r,enamel,M.plain,12,r,false)
      cylinder(f,u,v+.77*r,z,r,.006,blue,M.plain,12,r+.001,false)
    }
  }
}

function noodleBowl(f,x,y,z){
  const p=f.child(x,y,z,.24),r=.123
  bowl(p,0,0,0,r,true)
  cylinder(p,0,.083,0,.114,.007,0xa23f18,M.glass,16)
  cylinder(p,0,.089,0,.081,.004,0xdc9d42,M.plain,14)
  for(let i of [-1,1])p.bar([-.114,.102,.049+i*.01],[.161,.107,.073+i*.009],.004,M.wood,0x9e623a,5,.005,1)
  f.w.detail(3,()=>{
    // Uneven curls emerge through the chilli oil, below the greens and scallions.
    for(let i=0;i<6;i++){
      const q=p.child(.039*sin(i*4),.097,.029*cos(i*4),i*.87)
      const points=[]
      for(let j=0;j<=9;j++){
        const a=j*.64+i
        points.push([.046*cos(a),.007*sin(3*a+i),.018*sin(a)])
      }
      pipe(q,points,.0037,i%3?0xf3c171:0xe4a44f,M.plain,3)
    }
    for(let i=0;i<6;i++){
      const q=p.child(-.047,.104,-.04,i*1.05)
      oval(q,0,.003*cos(i),.021,.017,.008,.029,M.plain,i%2?0x70963a:0x48752c,6)
    }
    for(let i=0;i<21;i++){
      const u=.034+.031*cos(i*18),v=.046*sin(i*4)
      p.bar([u,.11,v],[u+.009,.116,v+.001],.005,M.plain,[0x548230,0xe6cb72,0x962919,0x7fb841][i%4],4,.005,1)
    }
  })
}

function chopsticks(f,x,y,z){
  cylinder(f,x,y,z,.052,.139,0x92331d,M.plain,10,.064,false)
  cylinder(f,x,y+.133,z,.066,.012,0xc64b2e,M.plain,10)
  cylinder(f,x,y+.13,z,.058,.016,0x391c18,M.plain)
  for(let i=0;i<14;i++){
    const dx=.039*sin(i*2.4),dz=.039*cos(i*2.4)
    f.bar([x+dx,y+.141,z+dz],[x+dx*1.65,y+.247+.014*cos(i*1.84),z+dz*1.73],
      .0045,M.wood,i%4?0xc49156:0x76432a,4,.005,1)
  }
}

function condiments(f,x,y,z){
  const q=f.child(x,y,z)
  q.box(0,.009,0,.277,.018,.14,M.plain,0xc15639)
  bottle(q,-.078,.019,0,.037,.194,0x48281c,0xffd768)
  bowl(q,.047,.018,0,.059,true)
  cylinder(q,.047,.056,0,.054,.006,0x972614,M.glass,10)
  q.bar([.045,.058,-.026],[.105,.105,.067],.005,M.metal,0xe1d8c2,4)
}

function steamer(f,x,y,z){
  const p=f.child(x,y,z),r=.209
  cylinder(p,0,0,0,.19,.033,0x554439,M.metal,16,.2)
  for(let i=0;i<3;i++){
    const h=.03+i*.092
    cylinder(p,0,h,0,r,.079,i%2?0xbf8852:0xb87d49,M.wood,18,r,false)
    cylinder(p,0,h+.079,0,.211,.014,0xe9b776,M.wood,18,.211,false)
    for(let j of [0,.16,PI,PI+.16]){
      const q=p.child(0,h,0,j-.28+i*.84)
      q.box(0,.05,-.209,.011,.08,.008,M.wood,0x82562d,1,7)
    }
  }
  cylinder(p,0,.256,0,r*.918,.041,0x835332,M.wood,18,r-.004,false)
  cylinder(p,0,.252,0,r*.961,.009,0xd1c7a5,M.cloth,18)
  for(let i=0;i<7;i++){
    const a=i*PI/3,u=i===6?0:.126*cos(a),v=i===6?0:.126*sin(a)
    oval(p,u,.308,v,.056,.05,.055,M.plain,i%2?0xf4dfb7:0xfbf1cf,8)
    f.w.detail(3,()=>{
      for(let j=0;j<6;j++){
        const q=p.child(u,.337,v,a+j*PI/3)
        q.bar([.005,0,.032],[0,.023,.004],.007,M.plain,0xfce6bc,4,.008)
      }
    })
  }
  anchor(p,'noodles','steam',0,.362,0,{radius:.105})
}

function stockpot(f,x,y,z){
  const c=0xb6b19e,p=f.child(x,y,z)
  cylinder(p,0,0,0,.233,.044,ink,M.metal,18,.241)
  turned(p,0,0,0,[[.04,.182,.57],[.066,.208,.75],[.363,.214],[.377,.223]],c,M.metal,20)
  cylinder(p,0,.369,0,.226,.012,0xd2d3be,M.metal,20,.226,false)
  cylinder(p,0,.31,0,.205,.066,0x72675b,M.metal,20,.213,false)
  cylinder(p,0,.325,0,.207,.013,0xa98352,M.glass,20,.21)
  for(let t of [-1,1]){
    const u=.212*t,v=.291*t
    pipe(p,[[u,.315,-.061],[v,.326,-.061],[v,.326,.061],[u,.315,.061]],.011,c)
    p.bar([v,.326,-.061],[v,.326,.061],.018,M.plain,ink,6)
  }
  p.bar([.021,.323,-.076],[.223,.68,.007],.009,M.metal,c,6)
  p.bar([.172,.589,-.014],[.249,.729,.016],.017,M.wood,0x865235,6,.019,1)
  anchor(p,'noodles','steam',-.023,.39,-.07,{radius:.146})
}

function menu(f,x,y,z){
  f.box(x,y,z,.849,.963,.038,M.wood,0x7b4325)
  f.panel(x,y,z-.024,.807,.91,M.cloth,0xe6ddbd)
  trim(f,x,y,z-.024,.85,.96,.035,0x6e3724)
  for(const [i,[label,price]] of [['小面','3'],['豆花饭','4'],['包子','1']].entries()){
    const v=y+.269-i*.269
    f.sign(x-.302+label.length*.069,v,z-.029,label.length*.139,.156,label,0xe6ddbd,0x372322,'ink')
    f.sign(x+.249,v,z-.03,.105,.134,price,0xe6ddbd,0x932112,'ink')
    if(i<2)f.panel(x,v-.136,z-.031,.674,.005,M.plain,0xb48568)
  }
}

function wok(f,x,y,z){
  const q=f.child(x,y,z)
  q.box(0,.057,0,.733,.115,.521,M.metal,0x817e6e)
  for(const i of [-1,1])q.bar([i*.217,.056,-.251],[i*.217,.056,-.29],.028,M.plain,ink,8,.028,1)
  cylinder(q,0,.112,0,.155,.042,ink,M.metal,12,.192)
  turned(q,0,0,0,[[.125,.078],[.156,.131],[.223,.209],[.279,.245]],0x524a41,M.metal,16)
  cylinder(q,0,.157,0,.011,.011,0x493c33,M.glass,14,.142)
  q.bar([.168,.237,-.122],[.412,.334,-.276],.021,M.wood,0x664627,7,.026,1)
  q.box(0,1.441,.148,.432,.94,.286,M.metal,0x7a796b)
  q.box(0,1.012,.051,1.115,.147,.619,M.metal,0xaca897)
  q.box(0,.926,.037,.834,.042,.43,M.mesh,ink)
  for(let s of [-1,1]){
    q.face([s*.556,1.084,-.254],[s*.556,1.084,.349],[s*.213,1.307,.273],[s*.213,1.307,-.009],M.metal,0x8c897d)
  }
  q.face([-.556,1.084,-.254],[.556,1.084,-.254],[.213,1.307,-.009],[-.213,1.307,-.009],M.metal,0x959385)
  q.box(-.352,.919,-.201,.171,.025,.078,M.light,0xffcc75)
  q.lamp(-.352,.86,-.201,.76,.594,1.24)
}

function kitchen(f,a,d){
  // Counter against the tiled back wall. Leave the opening at the side clear.
  const x=-a+.817,z=d-.373
  cupboard(f,-a+1.368,z,2.642,.703,.858,0x73503c,M.metal,4)
  wok(f,x,.858,z)
  f.box(x+1.128,.889,z-.078,.546,.061,.374,M.wood,0xbc8856)
  f.w.detail(2,()=>{
    for(let i=0;i<8;i++){
      const u=x+.922+.015*i
      f.bar([u,.925,z-.184],[u+.301,.925+.007*sin(i),z+.023-.004*i],.005,M.plain,i%2?0x88a335:0xaebe6c,4,.011)
    }
    for(let i=0;i<5;i++)bottle(f,x+.718+i*.156,.86,z+.197,.047,.258+.065*(i%2),i%2?0x472823:0x975424,i%2?0x9c2616:0xe1c255)
  })
  basin(f,x+1.662,.86,z-.054,.164,0x715643)
  const p=f.child(x+1.17,1.846,d-.136)
  p.bar([-.518,0,0],[.507,0,0],.014,M.metal,0xaf9e7c,6)
  for(let i=0;i<4;i++){
    const u=.117*i-.366,v=-.249-.067*sin(i)
    p.bar([u,.006,0],[u,v,-.053],.009,M.metal,steel)
    if(i===1)p.box(u,v,-.054,.088,.125,.01,M.metal,0x9a9788)
    else p.bar([u,v,-.048],[u,v,-.105],.058,M.metal,0xb7b29e,10,.045,1)
  }
  for(let i=0;i<6;i++)p.panel(.125+.039*i,-.175,-.012-.015*sin(i),.041,.35+.04*sin(i),M.cloth,0xd5cda3,.89+.11*sin(i))
  const g=f.child(-a+.19,0,2.139,-PI/2)
  shelves(g,0,0,1.571,.357,[.139,.546,.974,1.461,1.939],0x715039)
  for(let i=0;i<3;i++){
    basin(g,-.439+i*.439,.14,.012,.167,[0x863828,0x71533a,0x48686a][i])
    g.box(-.436+i*.436,.686,.006,.375,.267,.276,M.cloth,[0x887056,0xb0a47c,0x785936][i])
  }
  f.w.detail(2,()=>{
    for(let i=0;i<4;i++){
      const u=-.538+i*.353
      bowls(g,u,.977,.012,3+i%2,.091)
      const c=i%2?0x6f4332:0x533628
      turned(g,u,1.462,.006,[[0,.079],[.116,.118],[.2,.119],[.243,.081],[.269,.083]],c,M.glass,10)
      cylinder(g,u,1.72,.006,.101,.025,0x9f3e28,M.plain,10)
    }
  })
}

function noodles(f,a,d){
  const x=-a+.803,z=.738,h=.947
  cupboard(f,x,z,1.511,.807,h,0x805738,M.metal,3)
  stockpot(f,x+.381,h,z-.046)
  steamer(f,x-.21,h,z-.084)
  bowls(f,x-.562,h,z-.166,5)
  chopsticks(f,x-.565,h,z+.173)
  condiments(f,x-.183,h,z+.264)
  lamp(f,x+.031,2.925,z+.143,.752)
  kitchen(f,a,d)
  fluorescent(f,.071,2.615,2.202,1.31,.233,3.2)
  const tx=a-.632
  for(let i=0;i<2;i++){
    const tz=.963+i*1.69
    table(f,tx,tz,1.042,.716,.756,0xb06c43)
    seat(f,tx+.012,tz-.569,-.183+i*.303,true,.323)
    seat(f,tx-.704,tz+.059,.24-i*.273,true,.302)
    chopsticks(f,tx+.384,.757,tz+.157)
    condiments(f,tx+.295,.757,tz-.097)
    if(i===0)noodleBowl(f,tx-.164,.758,tz-.056)
    else anchor(f,'noodles','meal',tx-.147,.758,tz,{width:.607,depth:.521})
  }
  // Menu on the dining wall, behind the tables.
  const wall=f.child(a-.043,0,1.43,PI/2)
  menu(wall,0,1.728,0)
  const cooler=f.child(a-.603,0,d-.281)
  cooler.barrier(0,0,1.061,.543)
  cooler.box(0,.432,0,1.052,.823,.533,M.metal,0xd2d3bd)
  cooler.box(0,.851,0,1.071,.056,.553,M.plain,0x8caaa9)
  for(let i of [-1,1]){
    cooler.floor(.256*i,.884,0,.49,.493,M.glass,0x5c716d)
    cooler.box(.436*i,.891,-.064,.038,.023,.19,M.plain,enamel)
  }
  cooler.panel(.29,.179,-.269,.379,.166,M.mesh,0x655a46)
  f.sign(a-.676,1.77,d-.039,.59,.89,'山城啤酒',0x315f43,0xffdea4,'vertical')
}

export { noodles }
