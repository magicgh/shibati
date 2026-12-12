// Shallow shop windows with 145 mm between lining and frame.
import { M, sin, cos, tint, rng } from '../math.js'
import { wearCard } from '../wallMasks.js'
import { shopSlip } from '../shopSlips.js'

const iron=0x534f44,elm=0x815637,brass=0xac8754
export const shelf=(f,w,y,c=elm)=>{
  f.box(0,y-.018,-.112,w,.036,.139,M.wood,c,.96,9)
  f.panel(0,y-.008,-.183,w,.009,M.wood,tint(c,1.23))
}

// Frosted bakery glass, blistered lime or varnished board. The seams
// and shade are continuous across the individual bays of a single shop.
export function lining(f,w,material,c,k){
  const r=rng(635261+k*7371),a=w*.5
  f.panel(0,1.39,-.043,w,1.112,material,c,[.58,.627,.88,.734])
  f.w.detail(1,()=>{
    for(const side of [-1,1]){
      f.box(side*(a-.009),1.393,-.098,.018,1.109,.109,M.wood,0x725235,.95,7)
      const u=side*(a-.052)
      wearCard(f,u,1.47,-.044,.078,.874,M.wallFlake,0x986849,.9,.004)
    }
    const n=Math.ceil(w/.527)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      wearCard(f,x,1.626,-.0445,w/n*.86,r(.396,.592),M.wallLeak,tint(c,.734),.91)
      if(r()<.66)wearCard(f,x,1.175,-.045,w/n*.76,.478,M.wallFlake,tint(c,.574),.91,.015)
    }
  })
}

export function ticket(f,x,type,width,seed){
  const h=width*.493,y=1.931-.5*h
  f.w.detail(1,()=>{
    const g=f.child(x,y,-.25)
    g.box(0,0,.01,width+.023,h+.023,.018,M.plank,0x895f43,.95,1)
    for(const s of [-1,1])g.box(width*.34*s,h*.461,.031,.016,.079,.035,M.metal,iron,.89,1)
    shopSlip(g,0,0,-.001,type,width,seed)
  })
}

// Pressed shirts and dresses hanging in front of the workroom.
// The shoulder, front, cuffs and button strip all share the same folds.
function blouse(f,w,h,base,phase,coat){
  const pale=tint(base,1.23),edge=tint(base,.76)
  const folds=(u,v)=>.009*sin(u*24+phase+.72*v)+.005*cos(u*35-3.2*v)
  const p=(u,v,d=0)=>{
    const width=w*(.84+.072*v+.061*cos(v*6.26))
    return [u*width+.009*v*cos(phase),
      -v*h-.116*Math.abs(u)*(1-v)+.011*sin(u*10+phase)*v,
      folds(u,v)-d]
  }
  const wire=(a,b)=>f.bar(a,b,.005,M.metal,0xb5976a,4)
  wire([-.004,.084,.008],[-.012,.047,.007])
  wire([-.012,.047,.007],[0,-.016,.009])
  for(const s of [-1,1])wire([0,.019,.008],p(.41*s,.058,-.002))
  const rows=[0,.145,.522,.98,1]
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    const x=i/9-.5,t=x+1/9,v=rows[j],u=rows[j+1]
    const shade=a=>.924+.104*cos(a*24+phase)
    f.face(p(x,u),p(t,u),p(t,v),p(x,v),M.cloth,j===3?edge:base,
      [shade(x),shade(t),shade(t),shade(x)],[i/9,1-u,1/9,u-v])
  }
  const r=coat?.743:.379,ext=coat?.623:.747
  for(const s of [-1,1]){
    f.face(p(s*.438,r,.012),p(s*ext,r-.039,.009),p(s*.551,.028,.007),p(s*.386,.022,.011),M.cloth,tint(base,.92))
    f.face(p(s*.438,r,.014),p(s*ext,r-.039,.011),p(s*ext,r-.062,.011),p(s*.441,r-.027,.014),M.cloth,pale)
    f.face(p(0,.139,.014),p(s*.237,.182,.019),p(s*.162,.001,.018),p(0,.016,.015),M.cloth,pale)
    f.face(p(0,.137,.012),p(s*.089,.018,.013),p(s*.041,.012,.01),p(0,.01,.01),M.cloth,edge)
  }
  for(let i=1;i<4;i++){
    const a=i/4,b=(i+1)/4
    f.face(p(-.023,b,.004),p(.02,b,.004),p(.02,a,.004),p(-.023,a,.004),M.cloth,tint(base,1.13))
  }
  f.w.detail(2,()=>{
    for(let i=0;i<5;i++){
      const v=.239+i*.139
      f.bar(p(0,v,.004),p(0,v,.009),.006,M.metal,coat?brass:0xd8cbac,5,.005,1)
    }
    if(coat)f.face(p(-.357,.517,.011),p(-.124,.517,.011),p(-.124,.488,.011),p(-.357,.488,.011),M.cloth,pale)
    else for(const x of [-.347,.171])for(let i=0;i<3;i++){
      const a=.202+i*.257,b=a+.257
      f.face(p(x,b,.001),p(x+.013,b,.001),p(x+.013,a,.001),p(x,a,.001),M.cloth,pale)
    }
  })
}

function pressedTrousers(g,w,h,c){
  const at=(u,t)=>[w*(u-.5)+.008*sin(t*3),-h*t,-.018*sin(7*u+.3*t)-.009]
  g.bar([0,.08,.012],[0,.038,.012],.004,M.metal,brass,4)
  for(const s of [-1,1])g.bar([0,.039,.012],[w*.507*s,-.017,0],.005,M.wood,elm,4)
  g.bar([-w*.505,-.015,0],[w*.505,-.015,0],.005,M.wood,elm,4)
  for(let j=0;j<8;j++){
    const a=j/8,b=(j+1)/8
    g.face(at(a,.979),at(b,.979),at(b,0),at(a,0),M.cloth,c,[.8,.92,1,.96])
    g.face(at(a,1.002),at(b,1.002),at(b,.979),at(a,.979),M.cloth,tint(c,1.23))
  }
  for(const s of [-1,1])g.box(s*w*.358,-.011,-.014,.018,.061,.037,M.wood,0xb49057,.97,7)
}

export function alterations(f,w,n,press){
  lining(f,w,M.peel,press?0xb4bead:0xcab388,press?74:51)
  const r=rng(press?778:423),a=w*.5
  f.bar([-a,1.812,-.097],[a,1.812,-.097],.014,M.metal,brass,6)
  shelf(f,w,1.043,press?0x6e7668:0x895835)
  const palette=press?[0xb8c2b4,0x48647a,0x8c5747,0xe2d4b5,0x494951]:[0x396563,0x94584e,0xccbca3,0x66534f,0x33445c]
  f.w.detail(1,()=>{
    const count=Math.max(3,Math.floor(w/(press?.382:.455)))
    for(let j=0;j<count;j++){
      const x=w*((j+.5)/count-.5),g=f.child(x,1.731,-.106,r(-.119,.129))
      const breadth=Math.min(.342,(w-.091)/count*.722)
      if(press&&j%3===1||!press&&j===3)pressedTrousers(g,breadth*.79,r(.439,.593),j===1?0x42434b:0x716045)
      else blouse(g,breadth,r(.492,.623),palette[j%5],r(0,6.28),press||j%3===1)
    }
    const stacks=Math.floor(w/.327)
    for(let j=0;j<stacks;j++){
      const x=w*((j+.5)/stacks-.5),width=(w-.131)/stacks
      const count=Math.floor(r(1,4))
      for(let i=0;i<count;i++){
        const c=palette[(j+i+2)%5]
        const g=f.child(x+r(-.012,.011),.862+i*.045,-.109,r(-.054,.055))
        g.box(0,0,0,width*.918,.045,.114,M.cloth,c,.97,1)
        g.panel(.003,.012,-.058,width*.875,.006,M.cloth,tint(c,1.274))
        if(i%2)g.panel(-.062,0,-.059,.021,.045,M.cloth,0xd4bd88)
      }
    }
  })
  ticket(f,(press?-1:1)*a*(1-1/n),press?'press':'trousers',.417,press?8698:77)
}

function receiver(f,w,c,clock){
  const h=w*(clock?.564:.619),a=w*.5
  f.box(0,h*.5,0,w,h,.113,M.wood,c,.97,1)
  f.panel(0,h*.5,-.058,w-.024,h-.022,M.metal,0x343a37)
  const q=f.child(-.159*w,h*.5,-.062)
  const d=.582*w
  if(clock)q.panel(0,0,0,d,h-.044,M.mesh,0xc7ac7d)
  else{
    q.panel(0,0,0,d,h-.044,M.plain,0x282a27)
    q.panel(0,-.011,-.002,d-.024,h*.417,M.glass,0x6e6852)
    for(const s of [-1,1]){
      q.bar([s*d*.212,-.012,-.002],[s*d*.212,-.012,-.004],.021,M.plain,0xbdb390,9,.019,1)
      q.panel(s*d*.212,-.012,-.005,.014,.014,M.plain,iron)
    }
    for(let i=0;i<5;i++)q.box((i-2)*.029,h*.341,-.006,.024,.021,.014,M.metal,i?0x9d9983:0x922d20,.95,1)
  }
  const px=.323*w
  for(let i of [-1,1]){
    f.bar([i*a*.689,-.004,0],[i*a*.689,.008,0],.013,M.plain,0x282724,6)
    const x=i*(a-.048)
    f.box(x,h+.026,.005,.012,.063,.017,M.metal,iron,.9,1)
  }
  f.box(0,h+.053,.005,w-.083,.013,.021,M.plain,iron,.91,1)
  f.panel(px,h*.674,-.062,w*.211,h*.41,M.plain,0xc2b793)
  for(let i=0;i<6;i++)f.panel(px,h*(.491+i*.067),-.063,.17*w,.002,M.plain,0x695138)
  f.panel(px-.031*w,h*.644,-.064,.003,h*.386,M.plain,0x8e3926)
  for(let i of [-1,1]){
    const x=px+i*w*.061
    f.bar([x,h*.256,-.061],[x,h*.256,-.079],.016,M.metal,0xaa8a54,7,.014,1)
    f.panel(x,h*.256,-.08,.01,.002,M.plain,0x3c352f)
  }
  f.w.detail(2,()=>{
    if(clock)for(let i=0;i<11;i++)q.panel(0,(i/11-.455)*(h-.043),-.002,d-.004,.004,M.wood,tint(c,1.2))
    for(const s of [-1,1])f.bar([s*(a-.022),.022,-.06],[s*(a-.022),.022,-.064],.003,M.metal,brass,4,.003,1)
  })
  return h
}

export function radioShop(f,w,n){
  lining(f,w,M.plank,0x977052,18)
  for(const h of [1.2,1.591])shelf(f,w,h,0x705233)
  f.w.detail(1,()=>{
    const count=Math.max(2,Math.floor(w/.397))
    for(let i=0;i<count;i++){
      const x=(w-.08)*((i+.5)/count-.5)
      receiver(f.child(x,.843,-.105),.309+.035*sin(i),i%2?0x70583d:0x743a2c,i%3)
      if(i!==1){
        const g=f.child(x,1.204,-.105)
        const h=receiver(g,.368-.057*Math.abs(sin(i)),i%2?0x715a4c:0x42554e,i%2)
        if(i===0)g.bar([-.141,h-.005,0],[.09,.309,0],.003,M.glass,0xb1ae99,4)
      }else{
        const g=f.child(x,1.363,-.127)
        for(const s of [-1,1])g.box(s*.163,0,.026,.027,.308,.093,M.wood,elm,1,7)
        for(let j=0;j<6;j++){
          g.box(-.124+j*.051,-.056-.012*(j%3),0,.045,.203+.024*(j%3),.079,M.cloth,j%2?0x415f6a:0xaf8058)
          g.panel(-.124+j*.051,-.041,-.041,.033,.074,M.plain,0xd9c795)
        }
      }
      if(i===0)continue
      const g=f.child(x,1.593,-.113)
      const radius=.092
      g.bar([0,radius,.046],[0,radius,-.039],radius,M.metal,0x645743,13,radius,1)
      g.bar([0,radius,-.039],[0,radius,-.044],radius*.845,M.plain,0x373028,13,.035,1)
      g.bar([0,radius,-.045],[0,radius,-.051],.027,M.cloth,0x211e1b,9,.024,1)
    }
  })
  ticket(f,-w*.5*(1-1/n),'tuner',.396,821)
}
