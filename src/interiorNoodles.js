import { M, PI, sin, cos, rng, tint, steel, ink } from './math.js'
import { anchor, pipe, cylinder, turned, drape, fluorescent, enamel, blue, bottle, basin } from './interiorProps.js'
import { bowl } from './noodlePottery.js'
import { cookline } from './noodleCookline.js'
import { prepBench, exhaust, rack, workLamp } from './noodleFittings.js'
import { kitchenTiles, splatter } from './noodleWear.js'
import { dining } from './noodleDining.js'

function wok(f,x,y,z){
  const q=f.child(x,y,z)
  q.box(0,.057,0,.733,.115,.521,M.glass,0x817e6e)
  for(const i of [-1,1]){
    q.bar([i*.217,.056,-.251],[i*.217,.056,-.29],.028,M.plain,ink,8,.028,1)
    q.panel(i*.217,.067,-.292,.004,.017,M.plain,0xc8c7ac)
    q.box(i*.217,.134,0,.034,.037,.369,M.plain,0x373431)
    q.box(0,.134,i*.184,.456,.037,.034,M.plain,0x373431)
  }
  cylinder(q,0,.112,0,.155,.042,ink,M.plain,12,.192)
  turned(q,0,0,0,[[.125,.078],[.156,.131],[.223,.209],[.279,.245]],0x433c33,M.glass,20)
  cylinder(q,0,.276,0,.248,.008,0x877969,M.glass,20,.248,false)
  cylinder(q,0,.157,0,.011,.011,0x493c33,M.glass,14,.142)
  q.bar([.168,.237,-.122],[.412,.334,-.276],.021,M.wood,0x664627,7,.026,1)
  q.bar([.164,.236,-.121],[.241,.263,-.171],.023,M.glass,0x978a78,7,.025)
  q.bar([.032,.179,.06],[-.274,.373,.028],.009,M.glass,0xafa790,6)
  q.bar([-.236,.35,.032],[-.373,.439,.021],.016,M.wood,0x69432d,6,.014,1)
  q.box(0,.494,.314,.791,.831,.021,M.glass,0x756d58,.837,5)
  q.w.detail(3,()=>{
    splatter(q,.006,.465,.301,.395,.342,0x4e3926,3630,318)
    splatter(q,.029,.219,.299,.331,.101,0x392e21,3218,125)
  })
  for(let t of [-1,1])q.box(t*.394,.494,.297,.019,.841,.025,M.metal,0x615d51,.87,7)
  q.box(0,1.597,.148,.432,1.087,.286,M.glass,0x7a796b)
  for(let h of [1.362,1.739,2.045])q.box(0,h,.148,.446,.025,.294,M.metal,0x676455)
  q.box(0,1.012,.051,1.115,.147,.619,M.glass,0xaca897)
  q.box(0,.956,-.263,1.119,.022,.032,M.metal,0x645947,.82,5)
  q.panel(.277,1.013,-.261,.318,.056,M.plain,0x453f3a)
  for(let j=0;j<5;j++)q.box(.169+j*.052,1.012,-.267,.039,.028,.012,M.plain,j===4?0x873c27:0xb2ad9c,1,7)
  q.panel(-.408,1.021,-.262,.117,.027,M.plain,0x693a2e)
  q.box(0,.926,.037,.834,.042,.43,M.mesh,ink)
  for(let s of [-1,1]){
    q.face([s*.556,1.084,-.254],[s*.556,1.084,.349],[s*.213,1.307,.273],[s*.213,1.307,-.009],M.glass,0x8c897d)
  }
  q.face([-.556,1.084,-.254],[.556,1.084,-.254],[.213,1.307,-.009],[-.213,1.307,-.009],M.glass,0x959385)
  q.box(-.352,.919,-.201,.171,.025,.078,M.light,0xffcc75)
  q.lamp(-.352,.86,-.201,.76,.594,1.24)
}

function greens(f,x,y,z){
  const q=f.child(x,y,z)
  for(let i=0;i<13;i++){
    const p=q.child(0,.019,0,i*2.411),h=.092+.043*cos(2*i),v=.114+.033*sin(i)
    const c=[0x618a32,0x30592a,0x719948,0x43722f][i%4]
    const a=[0,.008,0],b=[-.051,h,v*.658],d=[.053,h*.81,v*.694],tip=[.014,.8*h,v]
    const rib=[0,h*1.08,.703*v]
    p.face(a,b,rib,rib,M.plain,c)
    p.face(a,rib,d,d,M.plain,tint(c,.83))
    p.face(b,tip,tip,rib,M.plain,c)
    p.face(rib,tip,tip,d,M.plain,tint(c,1.07))
    p.bar([0,.011,0],rib,.012,M.plain,0xb3b65b,3,.003)
  }
}

function pantry(f,d){
  const p=f.child(.065,2.172,d-.188)
  p.box(0,0,0,1.465,.047,.317,M.wood,0x855d3c,.91,1)
  for(let t of [-1,1]){
    p.bar([.537*t,-.286,.142],[.537*t,-.021,-.126],.016,M.metal,0x5f4c38,4)
    p.box(.537*t,-.153,.131,.047,.292,.029,M.metal,steel,1,7)
  }
  // Red ceramic pickling jars, an enamel tin and a tied bundle of chillies.
  for(let j=0;j<3;j++){
    const x=-.548+.27*j,h=.22+.042*cos(j)
    turned(p,x,.023,0,[[0,.079,.53],[h*.35,.107],[h*.718,.105],[h*.884,.067],[h,.079]],j===1?0x5c3a2d:0x7c4629,M.glass,12)
    cylinder(p,x,h+.022,0,.089,.024,0x9e3e23,M.cloth,12,.078)
    p.panel(x,h*.59,-.108,.067,.057,M.plain,0xc7945b)
    p.panel(x,h*.59,-.109,.046,.012,M.plain,0x724127)
  }
  cylinder(p,.351,.023,0,.115,.194,enamel,M.plain,14)
  cylinder(p,.351,.211,0,.118,.011,blue,M.plain,14)
  cylinder(p,.351,.222,0,.114,.021,enamel,M.plain,14,.065)
  cylinder(p,.351,.243,0,.022,.023,ink,M.plain,8)
  p.box(-.109,-.041,-.092,.626,.024,.039,M.light,0xffdf9c,.44,1)
  p.lamp(-.109,-.156,-.132,.68,.287,1.47)
  for(let k=0;k<2;k++){
    const q=p.child(.532+k*.114,0,-.157)
    q.bar([0,.019,0],[0,-.383+.089*k,0],.006,M.wood,0x8c6541,4)
    for(let j=0;j<12-3*k;j++){
      const g=q.child(0,-.069-j*.024,0,j*2.61+k)
      const c=[0x8a1d12,0xac351b,0xb1471a,0x862515][j%4]
      g.bar([0,0,0],[.027,-.029,.027],.007,M.plain,0x584d1c,4,.011)
      g.bar([.027,-.029,.027],[.043,-.069,.046],.016,M.plain,c,5,.013)
      g.bar([.043,-.069,.046],[.036,-.118,.038],.014,M.plain,c,5,.002)
    }
  }
}

function sink(f,d){
  const q=f.child(.777,0,d-.285),steel=0xa1a7a1
  q.barrier(0,0,.46,.551)
  q.box(0,.683,0,.404,.209,.468,M.glass,0x899088)
  q.box(0,.808,0,.468,.046,.536,M.glass,steel)
  q.floor(0,.833,0,.384,.382,M.glass,0x55584c)
  q.floor(0,.835,0,.318,.322,M.glass,0x374847)
  for(let i of [-1,1]){
    q.box(i*.195,.401,-.193,.028,.777,.03,M.metal,0x797668)
    q.box(i*.194,.386,.16,.031,.776,.03,M.metal,0x797668)
  }
  pipe(q,[[.163,.032,.211],[.163,1.217,.211],[.034,1.217,.211],[.034,1.217,.022],[.034,1.164,.022]],.017,0x868773,M.glass,7)
  for(let h of [.435,1.064])cylinder(q,.163,h,.211,.026,.052,0x706556,M.metal,7)
  cylinder(q,.034,1.193,.142,.024,.088,steel,M.glass)
  q.bar([-.023,1.279,.142],[.092,1.279,.142],.012,M.plain,0x7b3323,6)
  q.bar([0,.589,0],[0,.423,0],.039,M.plain,0x817966,7)
  cylinder(q,0,.017,-.066,.114,.293,0x367676,M.plain,11,.154,false)
  cylinder(q,0,.278,-.066,.146,.013,0x394d44,M.glass,11)
  cylinder(q,0,.299,-.066,.158,.021,0x557e6f,M.plain,11,.158,false)
  q.wire([-.146,.264,-.066],[.146,.264,-.066],-.138,.005,0x786550,8)
  // A slotted floor drain, set into one replaced tile near the preparation area.
  f.floor(-.627,.014,d-.963,.151,.151,M.plain,0x4e503e)
  for(let i=-3;i<=3;i++)f.floor(-.627+i*.019,.016,d-.963,.01,.127,M.plain,0x848374)
}

function kitchen(f,a,d){
  // Counter against the tiled back wall. Leave the opening at the side clear.
  const x=-a+.817,z=d-.373
  prepBench(f,a,d)
  wok(f,x,.858,z)
  pantry(f,d)
  f.box(x+1.128,.889,z-.078,.546,.061,.374,M.wood,0xbc8856)
  f.w.detail(2,()=>{
    for(let i=0;i<8;i++){
      const u=x+.922+.015*i
      f.bar([u,.925,z-.184],[u+.301,.925+.007*sin(i),z+.023-.004*i],.005,M.plain,i%2?0x88a335:0xaebe6c,4,.011)
    }
    for(let i=0;i<5;i++)bottle(f,x+.718+i*.156,.86,z+.197+.046*sin(i*2.47),.047,.258+.065*(i%2),i%2?0x472823:0x975424,i%2?0x9c2616:0xe1c255)
    greens(f,x+1.662,.867,z-.054)
    bowl(f,x+.588,.861,z-.139,.088,'blue')
    cylinder(f,x+.588,.914,z-.139,.081,.005,0x972e17,M.glass,12)
    f.bar([x+.588,.918,z-.139],[x+.682,1.015,z-.08],.007,M.glass,0xb7ad98,5)
  })
  basin(f,x+1.662,.86,z-.054,.164,0x715643)
  const p=f.child(x+1.17,1.846,d-.136)
  p.bar([-.518,0,0],[.507,0,0],.014,M.metal,0xaf9e7c,6)
  for(let t of [-1,1])p.bar([.464*t,0,.123],[.464*t,0,0],.012,M.metal,0x716351,5)
  for(let i=0;i<4;i++){
    const u=.117*i-.366,v=-.249-.067*sin(i)
    p.bar([u,.006,0],[u,v,-.053],.009,M.glass,steel)
    p.bar([u,.009,0],[u,-.116,-.023],.013,M.wood,i%2?0x9a6439:0x6d4225,6)
    if(i===1)p.box(u,v,-.054,.088,.125,.01,M.metal,0x9a9788)
    else{
      p.bar([u,v,-.048],[u,v,-.105],.058,M.glass,0xb7b29e,10,.045,1)
      p.bar([u,v,-.105],[u,v,-.111],.039,M.glass,0x7e7969,10,.031,1)
    }
  }
  drape(p,.241,.008,-.017,.253,.364,0xd5cda3)
  rack(f,a)
  if(a>2.125)sink(f,d)
  const apron=f.child(-.063,0,z-.411)
  apron.bar([-.218,.746,0],[.221,.746,0],.012,M.glass,0xb2aa94,6)
  for(let t of [-1,1])apron.bar([t*.205,.746,0],[t*.205,.746,.072],.013,M.glass,steel)
  drape(apron,.018,.758,-.018,.278,.431,0x8b9d83,12)
  exhaust(f,a)
}

export function noodles(f,a,d){
  kitchenTiles(f,a,d)
  cookline(f,a)
  kitchen(f,a,d)
  workLamp(f,a)
  fluorescent(f,.071,2.615,2.202,1.31,.142,2.14)
  const seats=dining(f,a,d)
  anchor(f,'noodles','noodleService',0,0,0,{half:a,...seats})
}
