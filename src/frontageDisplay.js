import { barber } from './trades/barberWindow.js'
import { shopSlip } from './shopSlips.js'
import { registerArt } from './provisionArt.js'
import { softDrink, carton, jar, parcel } from './provisionStock.js'
import { quartzClock } from './timepieces.js'
import { M, TAU, cos, sin, min, tint, ink } from './math.js'

// Shallow street-facing display cases. The shadow back is just in front of
// the existing building wall. Glass, goods, rails and grilles sit in successive
// planes so they move against one another as the camera passes.
function pane(f,x,y,z,w,h,color,fluted=false,dim=false){
  const shade=dim?.5:.82
  f.panel(x,y,z,w,h,M.glass,color,[shade*.72,shade*.82,shade*1.2,shade*1.32])
  f.w.detail(2,()=>{
    if(fluted){
      const n=Math.ceil(w/.054)
      for(let i=0;i<n;i++){
        const u=x+w*((i+.5)/n-.5)
        f.panel(u,y,z-.002,.021,h,M.glass,tint(color,.77+.048*sin(i)),[.62,.57,.91,.99])
        if(i%3===1)f.panel(u+.014,y,z-.003,.006,h,M.glass,tint(color,1.28),.83)
      }
    }
    const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2
    f.face([l,t-h*.107,z-.004],[r,t-h*.042,z-.004],[r,t,z-.004],[l,t,z-.004],M.glass,tint(color,.51),.72)
    f.panel(l+.022,y,z-.005,.044,h,M.glass,tint(color,.59),.8)
    f.panel(x,b+.014,z-.005,w,.027,M.plain,tint(color,.44),.8)
  })
}

function curtain(f,x,width,color,top=1.5){
  const n=Math.ceil(width/.071)
  const point=(j,t)=>[x+(j/n-.5)*width,top-t*(.412+.02*sin(j*.72)),.014*sin(1.979*j)-.109]
  f.box(x,top,-.11,width+.058,.018,.032,M.wood,0x786241,.84,9)
  for(let j=0;j<n;j++){
    f.face(point(j,0),point(j+1,0),point(j+1,1),point(j,1),M.cloth,color,.62+.14*cos(1.979*j))
  }
}

function pulley(f,x,y,r,col){
  for(let i=0;i<12;i++){
    const a=i*TAU/12,b=(i+1)*TAU/12
    const p=(v,k)=>[x+k*cos(v),y+(k+.024)*sin(v),-.131]
    f.face(p(a,r),p(b,r),p(b,r-.027),p(a,r-.027),M.plain,col)
  }
  f.panel(x,y+r+.023,-.14,.027,.066,M.metal,0x977a54)
}

function hardware(f,w,trade){
  const r=f.w.random
  const n=w>2?4:3
  f.panel(0,1.528,-.059,w-.087,.925,M.plank,0x48372c,.71)
  f.box(0,1.339,-.117,w,.045,.181,M.wood,0x795638,.9,1)
  f.box(0,1.867,-.124,w-.116,.026,.026,M.metal,0x776450,.89,5)
  f.w.detail(1,()=>{
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      if(i%2===0&&trade!==12){
        const radius=r(.122,.156)
        pulley(f,x,1.844-radius,radius,i?0x9a6139:0x292c29)
        f.panel(x-.067,1.483,-.135,.012,.161,M.plain,ink)
      }else{
        for(let j=-1;j<=1;j++){
          const u=x+j*.096,h=r(.176,.273)
          f.panel(u,1.864-h/2,-.128,.012,h,M.metal,0xa79e81)
          f.box(u,1.858-h,-.134,.058,.098,.042,M.metal,j?0x987949:0x8d3921,.9,5)
          f.panel(u,1.849-h,-.158,.009,.031,M.plain,ink)
        }
      }
    }
    const count=Math.ceil(w/.242)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5),h=r(.173,.328),a=w/count
      f.box(x,.854+h*.5,-.109,a*.808,h,.145,M.cloth,[0x9a7546,0x62553c,0x955336,0x425957][i%4],.86,5)
      f.panel(x,.854+h*.607,-.185,a*.614,.062,M.plain,0xc9b889,.75)
      f.panel(x,.854+h*.609,-.186,a*.354,.012,M.plain,ink)
    }
    if(trade!==12){
      const boxes=Math.floor(w/.317)
      for(let i=0;i<boxes;i++){
        if(i===boxes-2)continue
        const x=w*((i+.5)/boxes-.5)
        const h=r(.102,.188)
        f.box(x,1.362+h/2,-.128,.158,h,.115,M.metal,i%2?0x725a37:0x415344,.88,5)
        f.box(x,1.364+h,-.128,.176,.018,.143,M.metal,0x98846c,.92,5)
        f.panel(x,1.353+h*.547,-.188,.113,.042,M.plain,0xc4ad82)
      }
    }
  })
}

function provisions(f,w,trade){
  const r=f.w.random
  const second=f.w.directory?.at(-1)?.ordinal===1
  const spirits=trade===6&&second
  const n=Math.max(4,Math.floor((w-.076)/.144))
  const stock=spirits?['lightSpirit','spirit','riceWine','spirit','lightSpirit']:
    trade===6?['soy','soy','vinegar','chiliOil','sesameOil']:
    trade===7?['orange','clear','orange','lemonade','cola']:['chilli','pickles']
  registerArt(f)
  f.box(0,1.276,-.135,w-.066,.043,.177,M.wood,0x85603e,.87,1)
  f.w.detail(1,()=>{
    for(let j=0;j<n;j++){
      const u=(w-.076)*((j+.5)/n-.5)+r(-.011,.011)
      if(j===n-3)continue
      const id=stock[j%stock.length],height=spirits?.292:trade===7?.236:.271
      const twist=r(-.28,.292)+(j===2?2.913:0)
      if(trade===9)jar(f,u,1.2975,-.117,id,twist,.056,.158+r(-.012,.033))
      else softDrink(f,u,1.2975,r(-.141,-.119),id,twist,height+r(-.024,.022),.041,.96,j%3===0)
    }
    const bins=Math.max(3,Math.floor(w/.217))
    const packets=trade===7?['milk','milk','biscuits','cake','cake','gift','sesame','powder','fava','jasmine']:
      ['qiaotou','hong99','qiuxia','sugar','pickles','broad','chilli','salt','sugar','hong99','sesame']
    for(let j=0;j<bins;j++){
      if(j===3||j===bins-1&&second)continue
      const u=(w-.063)*((j+.5)/bins-.5),h=r(.193,.293)
      if(spirits)softDrink(f,u,.84,-.126,stock[(j+2)%stock.length],r(-.448,.372),h+.043,.054)
      else if(trade===9)jar(f,u,.84,-.173,stock[j%2],r(-.25,.74),.075,h*.84)
      else{
        const id=packets[(j+(second?5:0))%packets.length]
        if(id==='broad'||id==='chilli')jar(f,u,.84,-.159,id,r(-.6,.53),.074,h*.873)
        else if(['salt','sugar','pickles','fava','hong99','qiaotou','qiuxia'].includes(id))
          parcel(f,u,.84,r(-.151,-.117),(w-.086)/bins*.876,h*.894,.122,id,r(-.143,.204))
        else carton(f,u,.84,-.136,(w-.085)/bins*.876,h,.147,id,r(-.066,.031))
      }
    }
  })
  const slip=trade===6?(spirits?'wine':'oil'):trade===7?(second?'cooler':'drink'):'pickles'
  shopSlip(f,w*(second?.234:-.247),trade===6?1.665:1.681,trade===6?-.2564:-.295,slip,min(.399,w*.478),spirits?323:trade*17)
}

function pharmacy(f,w){
  const n=Math.floor(w/.363)
  f.w.detail(1,()=>{
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),y=.981+j*.225
      f.panel(x,y,-.104,w/n-.023,.202,M.wood,0x755136,.91)
      f.panel(x,y+.035,-.108,.097,.047,M.cloth,0xc8b582)
      f.panel(x,y-.037,-.109,.063,.022,M.metal,0x9d7a4a)
    }
  })
  f.box(0,1.813,-.139,w-.069,.042,.155,M.wood,0x584130,.9,1)
}

function photo(f,w,side){
  const rack=f.child(0,1.05,-.152)
  rack.box(0,0,0,w-.028,.052,.166,M.wood,0x665043,.9,1)
  if(side>0){
    // Film canisters and a hanging strip of contact prints.
    for(let i=0;i<5;i++){
      const u=(i-2)*.131,h=i%2?.138:.173
      rack.bar([u,.027,0],[u,h,0],.048,M.glass,i%2?0x292a27:0x825635,8,.048,1)
      rack.panel(u,.093,-.049,.074,.039,M.cloth,i%2?0xddaf5b:0x5f7149)
      rack.bar([u,h,0],[u,h+.018,0],.052,M.metal,0x938870,8,.052,1)
    }
    rack.panel(0,.472,.064,.58,.352,M.cloth,0xcfbf9e)
    for(let j of [-1,1])for(let i=-1;i<=1;i++){
      const col=[0x5d5d51,0x4e6464,0x5e5041][i+1]
      rack.panel(.173*i,.47+j*.078,.059,.15,.126,M.glass,col,.8+.09*j)
      rack.panel(.173*i,.428+j*.078,.056,.15,.045,M.plain,0x3b433c)
    }
    return
  }
  const cam=rack.child(-w*.131*side,.027,.008)
  cam.box(0,.09,0,.288,.182,.092,M.plain,0x262628,.95,5)
  cam.box(0,.176,0,.293,.039,.094,M.metal,0xb6ad9e,.91,5)
  cam.box(0,.217,0,.114,.045,.077,M.plain,0x3e3936,.94,1)
  cam.bar([0,.092,-.049],[0,.092,-.098],.076,M.glass,0x989486,10,.068,1)
  cam.bar([0,.092,-.099],[0,.092,-.118],.059,M.glass,0x1f3536,10,.054,1)
  cam.panel(-.104,.147,-.05,.036,.013,M.plain,0x98896d)
  for(let i=0;i<3;i++){
    const u=.134*side+.014*cos(i*2)
    rack.box(u,.059+.064*i,.013,.156,.063,.103,M.cloth,i===2?0x5d742e:0xb88e35,.84,5)
    rack.panel(u,.061+.064*i,-.042,.123,.017,M.plain,0x9c3929)
  }
  for(let i=0;i<2;i++){
    const u=(i?1:-1)*w*.206
    rack.panel(u,.503,.069,.31,.337,M.cloth,0xb4a58b,.88)
    rack.panel(u,.516,.066,.264,.246,M.glass,i?0x4f605d:0x64766a,.79)
    rack.face([u-.132,.394,.063],[u+.132,.394,.063],[u+.132,.458,.063],[u-.132,.495,.063],M.plain,0x354744)
    rack.panel(u,.68,.062,.027,.031,M.plain,0x9a6842)
  }
}

function service(f,w,trade){
  f.box(0,1.155,-.123,w-.061,.062,.172,M.wood,0x624c39,.87,1)
  f.w.detail(1,()=>{
    if(trade===4){
      const q=f.child(-w*.19,1.184,-.119)
      q.box(0,.126,0,.286,.252,.146,M.plain,0x953524,1,5)
      q.bar([-.133,.288,-.067],[.133,.288,-.067],.029,M.plain,0xb74329,8)
      for(let t of [-1,1])q.bar([.126*t,.219,-.067],[.126*t,.301,-.067],.048,M.plain,0xb3422a,8,.042,1)
      q.panel(0,.22,-.074,.146,.034,M.plain,0x4e3c23)
      for(let i=0;i<12;i++)q.panel((i%3-1)*.04,.093+Math.floor(i/3)*.033,-.076,.03,.018,M.plain,0xe2d2ab)
      q.wire([-.139,.26,-.068],[-.112,.03,-.036],.104,.007,ink,8)
      f.sign(w*.296,1.596,-.091,.388,.219,'电话',0xd2c398,0x344d3c,'number')
      for(let i=0;i<3;i++){
        f.box(w*.25-.014*i,1.216+i*.056,-.128,.346,.056,.14,M.cloth,i?0xa39472:0x4e5841,.88,5)
      }
      f.panel(-w*.342,.978,-.121,.213,.235,M.cloth,0xceb991)
      for(let i=0;i<7;i++)f.panel(-w*.344,.907+i*.023,-.125,.137+.021*sin(i),.006,M.plain,0x5a4835)
    }else if(trade===15){
      for(let i=-1;i<=1;i++){
        const p=f.child(i*w*.264,1.342,-.113)
        quartzClock(p,.147-.013*i,i===0?0x784323:i===1?0x5b4935:0x896d4d,'display')
        p.box(0,.156,0,.052,.027,.04,M.plain,0xa5884c,1,5)
        for(let j of [-1,1])p.panel(j*.076,-.136,-.018,.031,.044,M.metal,0x86714e)
      }
    }else if(trade===17){
      const colors=[0x48685e,0x785536,0x883622,0x343632]
      f.bar([-w*.451,1.819,-.102],[w*.451,1.819,-.102],.013,M.metal,0x8e7d65,5)
      for(let i=0;i<5;i++){
        const u=w*((i+.5)/5-.5)
        f.wire([u-.142,1.701,-.118],[u+.142,1.701,-.118],-.113,.007,0xb3a47e,5)
        f.face([u-.127,1.191,-.139],[u+.127,1.191,-.139],[u+.147,1.706,-.103],[u-.147,1.706,-.103],M.cloth,colors[i%4],.835)
      }
    }else{
      for(let j=-1;j<=1;j++){
        const u=j*w*.292
        f.box(u,1.408,-.116,.274,.368,.073,M.wood,0x533528,.9,5)
        f.panel(u,1.408,-.157,.234,.331,M.cloth,0xcdb485)
        f.panel(u,1.414,-.162,.18,.273,M.glass,0x3d4e48,.689)
        f.panel(u,1.352,-.166,.176,.082,M.plain,0x8b8264,.78)
      }
    }
  })
}

// A shallow haberdashery and the bamboo steaming baskets next door.
function notions(f,w,side){
  const r=f.w.random
  const thread=[0xc9be97,0x9a4438,0x425573,0x726448,0x719277,0xc08e59,0xbaa0a6,0x734030]
  const n=Math.floor((w-.06)/.136)
  for(let level=0;level<4;level++){
    const y=.879+.245*level
    f.box(0,y,-.118,w+.016,.035,.166,M.wood,0x9f7850,.96,1)
    const count=Math.max(2,Math.floor(n*.65))
    for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*(w-.08)/count
      if((level===1||level===2)&&r()>.25){
        const high=r(.076,.155),cloth=thread[(j*3+level+side+8)%8]
        f.bar([x,y+.017,-.133],[x,y+.017+high,-.133],.058,M.cloth,cloth,8,.056,1)
        f.w.detail(2,()=>{
          f.bar([x,y+.017+high,-.133],[x,y+.039+high,-.133],.016,M.plank,0xd8be88,6)
          for(let u of [-.027,.019])f.panel(x,y+.022+high*.5+u,-.19,.062,.009,M.cloth,tint(cloth,1.42))
        })
      }else{
        const high=r(.082,.189)
        f.box(x,y+.018+high*.5,-.118,(w-.12)/count-.014,high,.126,M.cloth,thread[j*7+level*3&7],1,3)
        if(r()>.3)f.panel(x+.011,y+.01+high*.56,-.182,.061,.028,M.render,0xe3d7a9)
      }
    }
  }
  f.sign(0,1.817,-.17,min(w*.84,.7),.137,side>0?'纽扣拉链':'针头线脑',0xb7a477,0x3e3426,'ink')
}

function bakery(f,w,side){
  f.box(0,.867,-.113,w,.053,.205,M.wood,0xb39065,.9,5)
  const r=f.w.random,n=Math.max(1,Math.floor(w/.343))
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*(w-.02)/n
    const high=Math.floor(r(1,5))
    for(let j=0;j<high;j++){
      const y=.894+j*.114,c=tint(0xb48953,r(.83,1.14))
      // Only the front semicircle of each bamboo rim clears the window.
      for(const [height,radius,col] of [[.11,.151,c],[.014,.156,tint(c,.77)]]){
        f.bar([x,y,-.035],[x,y+height,-.035],radius,M.wood,col,12,radius,1)
      }
      f.w.detail(2,()=>f.panel(x+.024,y+.064,-.189,.061,.086,M.plank,tint(c,1.16)))
    }
  }
  f.bar([-w*.48,1.673,-.095],[w*.48,1.673,-.095],.011,M.metal,0x69604e,5)
  const tags=side===1?['花卷','白糖','馒头']:['烧饼','椒盐','芝麻']
  for(let i=0;i<3;i++){
    const x=(i-1)*w*.246
    f.sign(x,1.526,-.15,.137,.231,tags[i],0xdbbc7a,0x5d2019,'vertical')
    f.wire([x-.044,1.64,-.15],[x,1.678,-.094],.003,.004,0x71553d,2)
    f.wire([x+.044,1.64,-.15],[x,1.678,-.094],.003,.004,0x71553d,2)
  }
}

function display(f,w,trade,side){
  const barberShop=trade===2
  const stock=trade===6||trade===7||trade===9
  const tools=trade===1||trade===8||trade===12
  const glass=barberShop?0x476561:tools?0x3a3b35:stock?0x4b5140:0x4f5957
  pane(f,0,1.437,-.035,w,1.208,glass,false,true)
  if(barberShop)barber(f,w)
  else if(trade===10)notions(f,w,side)
  else if(trade===11)bakery(f,w,side)
  else if(tools)hardware(f,w,trade)
  else if(stock)provisions(f,w,trade)
  else if(trade===13)pharmacy(f,w)
  else if(trade===14)photo(f,w,side)
  else if(trade===3){
    curtain(f,0,w-.068,0x8a815e,1.343)
    f.sign(0,1.547,-.094,.237,.257,'茶',0xc4ae7d,0x4c3623,'seal')
    for(let j of [-1,1])for(let k of [-1,1]){
      f.box(j*w*.355+k*.062,1.551,-.121,.019,.409,.029,M.wood,0x6b432d,.74,7)
    }
  }else service(f,w,trade)
}

export { pane, display }
