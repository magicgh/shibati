import { vinegar } from './noodleVinegar.js'
import huanghuayuan from './brands/huanghuayuan.js'
import { M, PI, TAU, sin, cos, rng, tint, steel, ink } from './math.js'
import { anchor, pipe, cylinder, turned, drape, fluorescent, enamel, blue, basin } from './interiorProps.js'
import { bowl, steelCan } from './noodlePottery.js'
import { cookline } from './noodleCookline.js'
import { prepBench, exhaust, rack, workLamp, condimentBottle } from './noodleFittings.js'
import { kitchenTiles, splatter } from './noodleWear.js'
import { jarName, hoodLabels } from './noodleLabels.js'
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
  hoodLabels(q)
  q.box(0,.926,.037,.834,.042,.43,M.mesh,ink)
  for(let s of [-1,1]){
    q.face([s*.556,1.084,-.254],[s*.556,1.084,.349],[s*.213,1.307,.273],[s*.213,1.307,-.009],M.glass,0x8c897d)
  }
  q.face([-.556,1.084,-.254],[.556,1.084,-.254],[.213,1.307,-.009],[-.213,1.307,-.009],M.glass,0x959385)
  q.box(-.352,.919,-.201,.171,.025,.078,M.light,0xffcc75)
  q.lamp(-.352,.86,-.201,.76,.594,1.24)
}

function block(f,x,y,z){
  const p=f.child(x,y,z,-.262),r=.207
  turned(p,0,0,0,[[0,r*.963,.62],[.011,r,.727],[.061,r*.985],[.068,r*.957]],0x86603d,M.wood,22)
  cylinder(p,0,.009,0,r+.001,.011,0x695044,M.metal,22,r+.001,false)
  const rand=rng(57589)
  for(let i=0;i<24;i++){
    const point=(k,d)=>[d*cos(TAU*k/24),d<.19?.0684:.068,d*sin(TAU*k/24)]
    const q=point(i,.198),v=point(i+1,.198)
    p.face([0,.068,0],q,v,v,M.cloth,0xb9854e,[.751,.922,.893,.893])
    for(let j of [1,2,3,4]){
      const d=.038*j+.01
      p.face(point(i,d),point(i+1,d),point(i+1,d+.0021),point(i,d+.001),M.plain,0x755637,.823)
    }
  }
  for(let i=0;i<83;i++){
    const a=rand(-.127,.082),v=rand(-.128,.076),dx=rand(-.011,.048),dz=rand(.025,.083)
    p.face([a,.0686,v],[a+dx,.0686,v+dz],[a+dx+.001,.0686,v+dz],[a+.0008,.0686,v],M.plain,
      i%3?0x86603c:0xae845b,.632)
  }
}

function flavorings(f,x,y,z){
  const p=f.child(x,y,z)
  vinegar(p.child(-.342,0,.043,.094),323,.917)
  huanghuayuan(p.child(-.227,0,.016,-.095),{seed:313,fill:.85})
  for(const [u,v,r,h,c,b,name] of [
    [-.112,.047,.046,.278,0x8d4e22,0xc19e5d,'辣油'],
    [.196,.05,.04,.217,0x43331f,0xa97b2e,'椒油']
  ])condimentBottle(p,u,0,v,r,h,c,b,name)
  steelCan(p,.036,0,.044,.079,.133,0x736f5e,12)
  cylinder(p,.036,.125,.044,.084,.014,0x95907c,M.metal,12)
  cylinder(p,.036,.136,.044,.016,.023,0x342d23,M.plain,8)
  jarName(p,'盐',.036,.073,.044,.082,.067)
  const q=p.child(.338,0,.021)
  turned(q,0,0,0,[[0,.066,.66],[.024,.081],[.135,.079],[.141,.076],[.147,.061]],0x6e3722,M.glass)
  cylinder(q,0,.147,0,.069,.021,0x873622,M.plain,12)
  cylinder(q,0,.043,0,.084,.057,0xb99457,M.cloth,12,.083,false)
  jarName(q,'花椒',0,.077,0,.087,.065,-.075)
}

function pantry(f,d){
  const p=f.child(.065,2.172,d-.188)
  p.box(0,0,0,1.465,.047,.317,M.wood,0x855d3c,.91,1)
  for(let t of [-1,1]){
    p.bar([.537*t,-.286,.142],[.537*t,-.021,-.126],.016,M.metal,0x5f4c38,4)
    p.box(.537*t,-.153,.131,.047,.292,.029,M.metal,steel,1,7)
  }
  // Glazed earthenware pickle jars sealed with cloth and a plain enamel tin.
  for(const [j,[x,h,r,c]] of [[-.532,.291,.132,0x573521],[-.237,.236,.109,0x743a21],[.019,.211,.092,0x664225]].entries()){
    const q=p.child(x,.024,.014*sin(j*3.7),-.153+.119*j)
    turned(q,0,0,0,[[0,r*.672,.54],[.031,r*.817],[h*.426,r],[h*.658,r*.989],
      [h*.79,r*.834],[h*.858,r*.586],[h*.918,r*.75],[h,r*.706]],c,M.stoneware,28)
    cylinder(q,0,h,.001,.809*r,.024,j===1?0x8d2e1c:0x94331c,M.cloth,14,.713*r)
    cylinder(q,0,h-.012,0,.799*r,.008,0x935931,M.wood,14,.806*r,false)
    jarName(q,['酸菜','芽菜','豌豆'][j],0,h*.533,0,r*1.008,.088,-.082)
  }
  cylinder(p,.351,.023,0,.115,.194,enamel,M.plain,14)
  cylinder(p,.351,.211,0,.118,.011,blue,M.plain,14)
  cylinder(p,.351,.222,0,.114,.021,enamel,M.plain,14,.065)
  cylinder(p,.351,.243,0,.022,.023,ink,M.plain,8)
  for(let t of [-1,1])pipe(p,[[.351+t*.105,.179,-.036],[.351+t*.154,.192,-.036],[.351+t*.154,.192,.036],[.351+t*.105,.179,.036]],.0058,blue,M.plain,4)
  p.box(-.109,-.041,-.092,.626,.024,.039,M.light,0xffdf9c,.44,1)
  p.lamp(-.109,-.156,-.132,.68,.287,1.47)
  for(let k=0;k<2;k++){
    const q=p.child(.532+k*.114,0,-.157)
    q.bar([0,.019,0],[0,-.383+.089*k,0],.006,M.wood,0x8c6541,4)
    for(let j=0;j<12-3*k;j++){
      const g=q.child(0,-.069-j*.024,0,j*2.61+k)
      const c=[0x761c12,0x993418,0xad451d,0x832016][j%4],le=.018*cos(j*29)
      g.bar([0,0,0],[.019,-.024,.017],.0048,M.plain,0x74602f,4,.008)
      g.bar([.019,-.024,.017],[.032,-.047,.033],.009,M.plain,c,5,.016)
      g.bar([.032,-.047,.033],[.038,-.078,.039+le],.016,M.plain,tint(c,.893),5,.009)
      g.bar([.038,-.078,.039+le],[.035,-.118+le,.035+le],.009,M.plain,c,5,.001)
    }
  }
}

function sink(f,d){
  const q=f.child(.777,0,d-.285),steel=0xa1a7a1
  q.barrier(0,0,.46,.551)
  q.box(0,.681,0,.404,.21,.442,M.glass,0x817f70,.911,2)
  q.floor(0,.594,0,.313,.349,M.glass,0x635d50,.745)
  cylinder(q,.014,.594,-.008,.041,.003,steel,M.glass,10)
  for(let j=0;j<5;j++)q.floor(.014,.598,-.023+j*.009,.053,.004,M.plain,0x312c26)
  for(let i of [-1,1]){
    q.box(0,.816,i*.239,.469,.037,.058,M.glass,steel)
    q.box(i*.209,.816,0,.051,.037,.421,M.glass,steel)
    q.face([-.184,.836,i*.209],[.184,.836,i*.209],[.156,.594,i*.174],[-.156,.594,i*.174],M.glass,0x717164,[.992,.967,.52,.489])
    q.face([i*.184,.836,-.209],[i*.184,.836,.209],[i*.156,.594,.174],[i*.156,.594,-.174],M.glass,0x807c6d,[.973,.929,.61,.546])
    q.box(0,.793,i*.212,.402,.048,.017,M.glass,0x827e6d)
    q.box(i*.194,.793,0,.018,.048,.42,M.glass,0x827e6d)
    q.box(i*.195,.401,-.193,.028,.777,.03,M.metal,0x797668)
    q.box(i*.194,.386,.16,.031,.776,.03,M.metal,0x797668)
  }
  q.box(0,.869,.254,.467,.076,.023,M.metal,0x747368)
  q.bar([0,.681,0],[0,.624,.073],.076,M.plain,0x6d5b44,11,.061)
  q.bar([0,.681,0],[.064,.881,-.212],.016,M.wood,0x7d5131,6,.019,1)
  pipe(q,[[.163,.032,.211],[.163,1.217,.211],[.034,1.217,.211],[.034,1.217,.022],[.034,1.164,.022]],.017,0x868773,M.glass,7)
  for(let h of [.435,1.064])cylinder(q,.163,h,.211,.026,.052,0x706556,M.metal,7)
  cylinder(q,.034,1.193,.142,.024,.088,steel,M.glass)
  q.bar([-.023,1.279,.142],[.092,1.279,.142],.012,M.plain,0x7b3323,6)
  q.bar([0,.589,0],[0,.423,0],.039,M.plain,0x817966,7)
  cylinder(q,0,.013,-.066,.114,.293,0x367676,M.plain,11,.154,false)
  cylinder(q,0,.274,-.066,.146,.013,0x394d44,M.glass,11)
  cylinder(q,0,.295,-.066,.158,.021,0x557e6f,M.plain,11,.158,false)
  q.wire([-.146,.26,-.066],[.146,.26,-.066],-.138,.005,0x786550,8)
  // A slotted floor drain, set into one replaced tile near the preparation area.
  f.floor(-.627,.014,d-.963,.151,.151,M.plain,0x4e503e)
  for(let i=-3;i<=3;i++)f.floor(-.627+i*.019,.016,d-.963,.01,.127,M.plain,0x848374)
}

function hangingTools(f){
  for(const [i,[x,length,r]] of [[-.395,.301,.068],[-.248,.287,.044],[-.096,.279,.087],[.064,.235,.052]].entries()){
    const p=f.child(x,0,-.016)
    pipe(p,[[0,-.03,.007],[0,.023,.032],[0,.034,.013],[0,.023,-.012],[0,-.042,-.015]],.0049,0x7d7768,M.glass,5)
    p.bar([0,-.035,-.012],[0,-length+.02,-.052],.0068,M.glass,0xaca796,6)
    p.bar([0,-.042,-.014],[0,-.147,-.03],.013,M.wood,i%2?0x895731:0x604227,6,.016)
    p.bar([0,-.141,-.029],[0,-.154,-.032],.015,M.glass,0xa89f84,7,.015)
    const q=p.child(0,-length,-.052)
    if(i===1){
      q.face([-.051,-.062,-.02],[.054,-.062,-.022],[.037,.051,.004],[-.035,.051,.005],M.glass,0xaba598)
      for(let k=0;k<4;k++)q.panel(-.025+.017*k,-.006,-.023,.0044,.046,M.plain,0x5a5343)
    }else if(i===2){
      const pt=(a,d)=>[d*r*cos(a),d*r*sin(a),.034*(1-d*d)]
      q.bar([0,.024,.002],[0,.064,.002],.008,M.glass,steel,6)
      for(let j=0;j<16;j++){
        const a=j*TAU/16,b=(j+1)*TAU/16
        for(let d of [.257,.5,.747,1])q.bar(pt(a,d),pt(b,d),d===1?.004:.0017,M.glass,0xb1ae9e,3)
        q.bar(pt(a,1),pt(a,.51),.0017,M.glass,0x979588,3)
        q.bar(pt(a,.51),pt(a,0),.0016,M.glass,0x969389,3)
      }
    }else{
      const at=(k,t)=>[r*t*cos(k*TAU/16),r*t*sin(k*TAU/16),.037*(1-t**1.6)]
      for(let k=0;k<16;k++){
        q.bar(at(k,1),at(k+1,1),.0035,M.glass,0xb8b39d,3)
        q.face(at(k,1),at(k+1,1),at(k+1,.55),at(k,.55),M.glass,0x928c77,[1,.996,.728,.711])
        q.face(at(k,.55),at(k+1,.55),at(k+1,0),at(k+1,0),M.glass,0x777364)
      }
    }
  }
}

function kitchen(f,a,d){
  // Counter against the tiled back wall. Leave the opening at the side clear.
  const x=-a+.817,z=d-.373
  prepBench(f,a,d)
  wok(f,x,.858,z)
  pantry(f,d)
  block(f,x+1.128,.859,z-.078)
  flavorings(f,x+1.128,.859,z+.185)
  // The service refresh fills this bowl and basin on phones as well.
  f.w.intact(()=>{
    bowl(f,x+.588,.859,z-.139,.088,'blue')
    basin(f,x+1.662,.859,z-.054,.164,0x406d69)
  })
  const p=f.child(x+1.17,1.846,d-.136)
  p.bar([-.518,0,0],[.507,0,0],.014,M.metal,0xaf9e7c,6)
  for(let t of [-1,1])p.bar([.464*t,0,.123],[.464*t,0,0],.012,M.metal,0x716351,5)
  hangingTools(p)
  drape(p,.286,.008,-.017,.237,.364,0xd5cda3)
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
  f.w.intact(()=>cookline(f,a))
  kitchen(f,a,d)
  workLamp(f,a)
  fluorescent(f,.071,2.615,2.202,1.31,.142,2.14)
  const seats=dining(f,a,d)
  anchor(f,'noodles','noodleService',0,0,0,{half:a,depth:d,...seats})
}
