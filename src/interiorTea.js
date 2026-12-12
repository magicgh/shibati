import { M, PI, cos, ink, steel } from './math.js'
import { lamp } from './props.js'
import { anchor, cylinder, turned, aluminium, bambooPrint, drape, ceilingFan, table, seat, cupboard, enamel, blue, mug, thermos, basin, pottedFern } from './interiorProps.js'

function gaiwan(f,x,y,z,open=false){
  const q=f.child(x,y,z)
  cylinder(q,0,0,0,.039,.015,enamel,M.plain,12,.083)
  cylinder(q,0,.014,0,.083,.004,blue,M.plain,12,.083,false)
  turned(q,0,0,0,[[.016,.027,.76],[.035,.04],[.061,.051],[.079,.068]],enamel)
  cylinder(q,0,.076,0,.068,.004,blue,M.plain,12,.068,false)
  cylinder(q,0,.067,0,.059,.006,0x7d4e1c,M.glass,12)
  const v=open?q.child(.11,-.076,.055):q
  cylinder(v,0,.078,0,.063,.014,0xede4d4,M.plain,12,.034)
  cylinder(v,0,.092,0,.013,.014,enamel,M.plain,10,.022)
  cylinder(v,0,.106,0,.022,.003,blue,M.plain,10)
  f.w.detail(3,()=>{
    for(let i=0;i<6;i++){
      const u=q.child(0,.05,0,i*PI/3)
      u.face([-.008,-.003,-.045],[0,-.009,-.044],[.008,.004,-.05],[0,.009,-.052],M.plain,0x345d90)
    }
  })
}

function kettle(f,x,y,z){
  const p=f.child(x,y,z,-.246),c=0xc2c1af
  aluminium(p,[[0,.111,.43],[.028,.143,.63],[.109,.154],[.183,.141],[.212,.103,1.17],[.219,.082,.76]],c,24)
  cylinder(p,0,.219,0,.093,.016,0xd3c8a5,M.glass,16,.069)
  cylinder(p,0,.232,0,.026,.029,ink,M.plain,8,.034)
  p.bar([.109,.096,0],[.201,.133,0],.054,M.glass,c,10,.033)
  p.bar([.201,.133,0],[.27,.246,0],.033,M.glass,c,10,.023,1)
  p.bar([.269,.245,0],[.272,.248,0],.018,M.plain,ink,8,.018,1)
  p.wire([0,.175,-.137],[0,.175,.137],-.222,.012,steel,11)
  p.wire([0,.343,-.078],[0,.343,.078],-.047,.022,ink,7)
  anchor(p,'tea','steam',.27,.252,0,{radius:.051})
}

function bambooChair(f,x,z,a){
  f.barrier(x,z,.449,.454)
  const q=f.child(x,0,z,a),gold=0xae7941,shade=0x7d512c
  q.box(0,.422,0,.409,.045,.413,M.plank,0xbd8b52)
  for(let t of [-1,1]){
    const u=t*.189
    q.bar([u,.017,.207],[u,.46,.189],.023,M.wood,gold,6,.019)
    q.bar([u,.017,-.212],[u,.434,-.182],.024,M.wood,gold,6,.02)
    q.bar([u,.426,-.182],[u,.876,-.255],.02,M.wood,gold,6,.018,1)
    for(let h of [.169,.414]){
      q.bar([u,h,-.191],[u,h,.191],.016,M.wood,gold,6)
      q.bar([-.189,h,u],[.189,h,u],.016,M.wood,shade,6)
    }
  }
  for(let h of [.631,.847])q.bar([-.209,h,-.219-(h-.631)*.17],[.209,h,-.219-(h-.631)*.17],.023,M.wood,gold,7,.022,true)
  f.w.detail(2,()=>{
    for(let j=-3;j<=3;j++){
      const u=j*.041
      q.bar([u,.635,-.219],[u,.84,-.251],.011,M.wood,j%2?gold:shade,5)
      q.floor(u,.445,0,.007,.363,M.wood,shade)
    }
    for(let i of [-1,1]){
      for(let h of [.153,.433,.626,.837]){
        const v=h<.44?-.187:-.218-(h-.626)*.164
        cylinder(q,.189*i,h,v,.024,.026,0x71502e,M.wood,6,.024,false)
      }
    }
  })
}

function chess(f,x,y,z){
  const q=f.child(x,y,z,-.103)
  q.box(0,.009,0,.424,.019,.473,M.wood,0xd7ab72)
  const c=0x683a23
  for(let i=0;i<10;i++)q.floor(0,.021,.045*(i-4.5),.36,.0025,M.plain,c)
  for(let i=-4;i<=4;i++){
    for(let j of [-1,1])q.floor(i*.045,.021,j*.1125,.0025,.18,M.plain,c)
  }
  for(let j of [-1,1]){
    q.floor(j*.18,.021,0,.0025,.045,M.plain,c)
    for(let i of [-1,1])q.bar([.045*i,.021,.1125*j],[-.045*i,.021,.2025*j],.001,M.plain,c,3)
  }
  const pieces=[[-4,0],[-2,0],[0,0],[1,0],[3,1],[0,2],[-2,3],[2,3],[-4,5],[3,5]]
  f.w.detail(2,()=>{
    for(let k=0;k<2;k++)for(let i=0;i<pieces.length;i++){
      const [a,b]=pieces[i],u=.045*(k&&i===8?4:a),v=.045*(b-4.5)*(k?-1:1)
      cylinder(q,u,.021,v,.019,.016,0xd8a868,M.wood,8)
      cylinder(q,u,.037,v,.012,.001,k?0x32271f:0xaa331e,M.plain,8)
    }
  })
}

function blind(f,x,width){
  const q=f.child(x,2.285,.083)
  const n=16
  for(let j=0;j<n;j++){
    const h=j*.026
    q.box(0,-h,.004*cos(j*2.7),width,.022,.016,M.wood,j%3===0?0xba874e:0x90663b,1,8)
  }
  q.bar([-width/2,-.41,0],[width/2,-.41,.01],.063,M.wood,0xad7946,10,.063,true)
  for(let j of [-1,1]){
    const u=j*width*.315
    for(let v of [-1,1])q.bar([u,.055,.014*v],[u,-.423,.056*v],.006,M.plain,0x4c351f,4)
  }
  q.wire([-width*.407,0,-.034],[-width*.441,0,-.034],.698,.004,0x987452,11)
}

function tea(f,a,d){
  const x=a-.883,y=.766
  blind(f,-a+.858,1.455)
  for(let j of [-1,1]){
    const tz=j<0?1.133:1.446,tx=j*x
    const contacts=j<0?[[0,0,.208,.234],[.281,-.19,.064],[-.316,.244,.061]]:
      [[.291,.197,.074],[-.046,-.279,.061],[-.204,.246,.069],[.129,-.078,.101,.14]]
    table(f,tx,tz,.928,.886,y,0x825332,M.wood,contacts)
    bambooChair(f,tx-.064,tz-.669,j*.196)
    bambooChair(f,tx+.023,tz+.707,PI-j*.155)
    if(j<0){
      chess(f,tx,y+.002,tz)
      gaiwan(f,tx+.281,y+.002,tz-.198,true)
      gaiwan(f,tx-.316,y+.002,tz+.244)
    }else{
      thermos(f,tx+.291,y+.002,tz+.197,0x1a7869)
      gaiwan(f,tx-.046,y+.002,tz-.279)
      gaiwan(f,tx-.204,y+.002,tz+.246,true)
      const news=f.child(tx+.129,y+.002,tz-.078,-.195)
      news.box(0,.008,0,.208,.012,.283,M.cloth,0xe1d6ae)
      news.floor(0,.015,-.102,.159,.032,M.plain,0x7e6551)
      for(let i=0;i<11;i++){
        for(let j of [-1,1])news.floor(j*.042,.016,-.063+i*.015,.073,.005,M.plain,i%5?0xa79981:0x847764)
      }
    }
    if(j<0)seat(f,tx-.694,tz+.068,.2,false,.31)
  }
  const tx=a-.98,tz=d-.402
  cupboard(f,tx,tz,1.84,.728,.855,0x795138,M.wood,3,[[-.412,0,.172],[.316,.051,.169,.076],[.662,-.099,.133]])
  drape(f,tx-.612,.871,tz-.414,.286,.438,0x9e937b)
  f.box(tx-.612,.867,tz-.358,.286,.008,.135,M.cloth,0x9e937b)
  const hob=f.child(tx-.412,.858,tz)
  cylinder(hob,0,0,0,.185,.068,0x332f28,M.metal,14,.196)
  cylinder(hob,0,.068,0,.164,.051,0x66503b,M.metal,14,.157)
  kettle(hob,0,.12,0)
  thermos(f,tx+.221,.858,tz+.056)
  thermos(f,tx+.418,.858,tz+.041,0x226e70)
  basin(f,tx+.662,.858,tz-.099,.159,0xae583e)
  mug(f,tx+.016,.858,tz-.123)
  f.box(tx,1.772,d-.143,1.733,.051,.263,M.wood,0x805332)
  for(let t of [-1,1])f.bar([tx+t*.629,1.455,d-.034],[tx+t*.629,1.751,d-.24],.026,M.wood,0x815537,4)
  for(let i=0;i<6;i++){
    const u=tx-.657+i*.259,c=[0x5a472e,0x8b412f,0x615943][i%3],h=.196+.025*cos(i)
    cylinder(f,u,1.797,d-.151,.091,h,c,M.metal,11)
    cylinder(f,u,1.786+h,d-.151,.093,.023,0xb38d5b,M.metal,11)
    f.panel(u,1.891,d-.244,.066,.088,M.plain,0xcaba8b)
    f.sign(u,1.891,d-.245,.051,.05,'茶',0xcaba8b,0x4c3524,'seal')
  }
  const bench=f.child(-a+1.137,0,d-.487)
  table(bench,0,0,1.926,.681,.701,0x714528,M.wood,[[-.648,.045,.136],[-.116,-.053,.055],[.524,-.057,.05],[.693,.115,.074]])
  seat(bench,-.278,-.533,-.123,false,.311)
  f.w.detail(1,()=>{
    pottedFern(bench,-.648,.704,.045,.154)
    gaiwan(bench,-.116,.704,-.053,true)
    gaiwan(bench,.524,.704,-.057)
    thermos(bench,.693,.704,.115,0x92653e)
  })
  // A cloth-mounted tea scroll and slim wooden rollers.
  const scroll=f.child(-.467,1.677,d-.087)
  scroll.panel(0,0,0,.711,1.35,M.cloth,0x7c7654)
  scroll.panel(0,0,-.004,.576,1.111,M.cloth,0xdcc896)
  scroll.sign(0,.05,-.007,.491,.566,'茶',0xdcc896,0x32251a,'seal')
  scroll.panel(.173,-.348,-.01,.057,.074,M.plain,0x8d2d1b)
  for(let t of [-1,1])scroll.bar([-.392,t*.676,0],[.392,t*.676,0],.023,M.wood,0x654729,7,.023,true)
  scroll.wire([-.299,.673,.014],[.299,.673,.014],-.134,.006,ink,7)
  const panel=f.child(-a+.072,0,1.65,-PI/2)
  for(let i=0;i<3;i++){
    bambooPrint(panel,-.649+i*.649,1.786,0,.531,.846,1.31*i)
  }
  ceilingFan(f,'tea',0,1.587,.658)
  lamp(f,-x,2.964,1.264,.641)
  lamp(f,x-.063,2.964,2.943,.671)
  f.lamp(-.546,2.326,2.682,.643,1.98,3.7)
}

export { tea }
