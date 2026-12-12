import { M, floor, rng, sin, tint } from '../../math.js'
import { shades } from './north.js'

const paint=[0x4b3129,0x48372c,0x522e23,0x564538,0x4a362e,0x684632]
const glass=[0x475153,0x44423a,0x4a4942,0x373c3a,0x504d43,0x464846]
const cloth=[0xa49276,0x737d77,0x876d61,0x858274,0x78605a]
const steel=0x514538
const pick=(r,a)=>a[floor(r(0,a.length))]

function canopy(f,w,reach,r,striped){
  const n=striped?13:6,lift=r(-.036,.032)
  const color=pick(r,[0x645d4c,0x64645b,0x695748,0x655445])
  const lip=(i)=>{
    const p=i/n
    return [(p-.5)*w,(striped?-.23:-.145)-.107*sin(p*Math.PI)+.021*sin(4.83*i)+p*lift,-reach-.02*sin(3.6*i)]
  }
  for(let j=0;j<n;j++){
    const a0=lip(j),b0=lip(j+1)
    const col=striped?j%2===0?0x428373:0xb4b897:color
    f.face([a0[0],0,.008],[b0[0],0,.008],b0,a0,striped?M.cloth:M.metal,
      tint(col,r(.78,1.03)),[.57,.61,.87,.97])
    if(striped) f.w.detail(2,()=>{
      f.face(a0,b0,[b0[0],b0[1]-.038,b0[2]+.006],[a0[0],a0[1]-.034,a0[2]+.004],M.cloth,col,.76)
    })
  }
  f.w.detail(2,()=>{
    for(const i of [1,n-1]){
      const [x,y,z]=lip(i)
      f.bar([x,-.024,.011],[x,y-.01,z+.009],.013,M.metal,steel,4)
      f.bar([x,-.44,.005],[x,y-.003,z+.024],.011,M.metal,steel,4)
    }
    f.panel(0,0,-.006,w,.057,M.metal,0x574d3f)
  })
}

function drip(f,x,r){
  const h=r(.36,.84),w=r(.038,.134)
  const p=x+r(-.06,.06),b=x+r(-.056,.065)
  f.face([p-w*.39,-h,-.006],[b+w*.35,-h*.84,-.006],
    [x+w*.63,-.102,-.006],[x-w*.52,-.102,-.006],M.peel,0x615446,[.91,.82,.45,.41])
  f.face([b-.009,-h*1.04,-.007],[b+.013,-h,-.007],
    [x+.017,-.114,-.007],[x-.021,-.114,-.007],M.concrete,0x4b473d,[.82,.94,.51,.59])
}

function swing(f,d,h,s,angle,wood,col){
  // A side-hung leaf, pivoting at the outer upright of the box frame.
  const g=f.child(s*d*1.5,.04,.103,-s*angle),x=-s*d*.5
  g.panel(x,h*.5,0,d,h,M.wood,wood)
  g.panel(x,h*.5,-.006,d-.056,h-.075,M.glass,col,[.58,.76,.92,.96])
  g.panel(x,h*.5,.005,d-.06,h-.075,M.glass,col,[.56,.63,.82,.88])
  for(const i of [1,2,3]){
    const y=h*i/4
    for(const t of [-1,1])g.panel(x,y,t*.012,d-.029,.028,M.wood,tint(wood,1.16))
  }
  const p=s*d*1.5
  f.face([p,.044,.093],[p,.044,.126],[p,h+.034,.126],[p,h+.034,.093],M.wood,wood)
  g.face([-s*d,0,-.02],[-s*d,0,.02],[-s*d,h,.02],[-s*d,h,-.02],M.wood,0x73533c)
}

// The lower row in the north photograph has a missing casement, two
// narrow side lights and a patched lower pane. Keep the deep reveals even
// when the inspection camera is too far from the wall to show the putty.
function lowerNorth(f,w,h,i,wood,col){
  const half=w/2,k=h-.35
  const upright=(x,y,height,width,depth=.109)=>{
    f.box(x,y+height/2,depth,width,height,.044,M.wood,wood,.94)
    f.panel(x-width*.35,y+height/2,depth-.0227,.006,height,M.wood,tint(wood,1.26))
  }
  const rail=(x,y,width,height,depth=.109)=>{
    f.box(x,y,depth,width,height,.044,M.wood,wood,.93)
    f.panel(x,y+height*.328,depth-.0227,width,.005,M.wood,tint(wood,1.34))
  }
  if(i===1){
    // The old frame has gone. The coloured fabric and jambs are visible
    // inside the dark aperture. The far side remains behind the masonry.
    f.panel(0,h*.5,.155,w,h,M.render,0x322e2b,[.78,.52,.47,.63])
    for(let j=0;j<8;j++){
      const p=(n,t)=>[-half+.021+.054*n+.092*(1-t),.062+.042*sin(n*.37)+t*(h-.121),
        .126+.012*sin(2.31*n+.8*t)]
      f.face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),M.cloth,0x693a33,[.66,.84,.58,.45],[j/8,0,.125,1])
    }
    return
  }
  const width=w-.108
  const posts=[-half+.054,...[[-.146,.167],[],[-.316,-.106,.18],[-.193,.193]][i].map(x=>x*w),half-.054]
  for(const s of [-1,1])upright(s*(half-.027),0,h,.054)
  rail(0,.027,width,.054)
  rail(0,h-.027,width,.054)
  rail(0,k,width,.052)
  for(const x of posts.slice(1,-1))upright(x,.054,h-.108,.041)
  for(let j=1;j<posts.length;j++){
    const a=posts[j-1],b=posts[j],x=(a+b)/2,d=b-a
    const missing=j===2&&(i===0||i===3)||i===2&&j===1
    if(missing){
      f.panel(x,k*.5+.013,.152,d-.026,k-.062,M.render,0x2d2928,[.49,.62,.56,.38])
      continue
    }
    const count=i===2?2:3
    for(let n=0;n<count;n++){
      const y=.054+n*(k-.08)/count,H=(k-.08)/count
      const patch=i===2&&n===0||i===3&&j===1&&n===2
      f.panel(x,y+H*.5,.142,d-.025,H,patch?M.plank:M.glass,
        patch?0x736254:tint(col,1+.1*sin(23*i+5*j+9*n)),[.56,.72,.83,.85])
      if(n)rail(x,y,d-.023,.023,.116)
    }
  }
  f.w.detail(3,()=>{
    const r=rng(24200+419*i)
    for(const x of posts.slice(1,-1)){
      for(const y of [.228,k-.189]){
        f.box(x,y,.074,.064,.108,.026,M.metal,0x5d4936,.83)
        for(const s of [-1,1])f.bar([x,y+s*.034,.062],[x,y+s*.034,.057],.006,M.metal,0x99805b,6,.005,true)
      }
      for(let n=0;n<11;n++){
        const a=x+r(-.014,.013),y=r(.071,k-.086),b=a+r(.002,.007)
        f.face([a,y,.086],[b,y+.004,.086],[b,y+.011,.086],[a-.004,y+r(.016,.058),.086],
          M.peel,tint(0xa9976e,r(.6,.97)),.81)
      }
    }
  })
}

export function sash(f,w,h,j,i,name,r){
  const x=w*.5, k=h-.351, d=(w-.078)/3
  const wood=pick(r,paint),col=pick(r,glass)
  const detailed=name==='west'||name==='southWest'||name==='north'
  const near=detailed&&j===0
  const north=name==='north', west=name==='west'||name==='southWest'
  const lit=r()<.091&&j>=0&&!(north&&j===0)
  const open=north?[[0,0,0,0],[0,-1,-1,-1],[-1,-1,0,0],[0,0,0,0]][j][i]:
    r()<.41&&j>0?(r()<.5?-1:1):0
  const fabric=r()<.38&&!lit?pick(r,cloth):null
  const repaired=r()<.13
  const striped=name==='north'?shades[j][i]==='stripe':
    detailed&&j>0&&r()<.28
  const cover=name==='north'?!!shades[j][i]:striped||j>0&&r()<.14
  const blind=!lit&&j>=0&&west&&(i+j+name.length)%4===2
  const back=lit?0x877359:col
  f.panel(0,h/2,.159,w,h,lit?M.night:M.glass,back,[.43,.47,.69,.62])
  // Low-detail heads and sills are retained as a single stone return.
  f.w.detail(detailed?0:1,()=>{
    f.panel(0,-.073,-.116,w+.218,.146,M.stone,0x918473,[.67,.63,.92,.97])
  })
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      f.face([s*x,0,0],[s*x,0,.16],[s*x,h,.16],[s*x,h,0],M.concrete,0x75604c,[.82,.42,.34,.57])
    }
    f.floor(0,h,.079,w,.16,M.wood,0x594737,.51)
    f.floor(0,.001,.023,w+.218,.278,M.stone,0x8b8070,.9)
    f.floor(0,-.146,-.058,w+.218,.116,M.concrete,0x655744,.64)
    for(const s of [-1,1]){
      const a=s*(x+.109)
      f.face([a,-.146,-.116],[a,-.146,0],[a,0,0],[a,0,-.116],M.stone,0x867664,.78)
    }
    f.panel(0,h+.076,-.0059,w+.263,.152,M.brick,0x736859,.9,[0,0,.633,.081])
    if(cover)canopy(f.child(0,h+.087,0),w+r(.22,.49)+(north&&striped?.274:0),
      r(north?.431:.352,north?.555:.539),r,striped)
    if(north&&near)return lowerNorth(f,w,h,i,wood,col)
    // Inside glass the curtain stays in the frame. Outdoor laundry is
    // handled separately because its shader displaces an unfixed hem.
    if(blind){
      const left=(i+j)%2?-x+.027:-x*.23,right=(i+j)%2?x*.352:x-.026
      const tone=[0x667074,0x876856,0x8e896f,0x80705b][j]
      f.face([left,.03,.145],[right,.058,.146],[right+.036,k-.023,.154],[left+.022,k+.012,.154],
        M.cloth,tone,[.58,.71,.81,.53],[0,0,1,1])
    }
    if(fabric&&!north)f.panel(d*(r()<.5?-1:1),k*.5,.1525,d*.88,k*.9,M.cloth,fabric,.57,[0,0,1,1])
    for(const s of [-1,1]){
      f.panel(s*(x-.026),h*.5,.118,.052,h,M.wood,wood)
      f.panel(s*d*.5,h*.5,.122,.052,h,M.wood,tint(wood,1.05))
    }
    for(const y of [.029,k,h-.028])f.panel(0,y,.113,w,.056,M.wood,wood,.92)
  })
  f.w.detail(2,()=>{
    if(north&&near){
      drip(f,x-.07,r)
      drip(f,.05-x,r)
      return
    }
    for(const y of [k*.25,k*.51,k*.745]){
      const cut=open===0?0:d
      f.panel(-open*d*.49,y,.127,w-.089-cut,.022,M.wood,wood,.9)
    }
    if(repaired){
      const dx=(open||1)*-d
      f.panel(dx,k*.614,.1543,d-.064,k*.2,M.render,0x93805d,.62)
    }
    if(open!==0){
      f.panel(open*d,k*.5,.155,d-.037,k-.047,M.plain,0x211d19,.66)
      swing(f,d,k-.07,open,r(.736,1.835),wood,tint(col,1.21))
      if(detailed)for(const y of [.245,.891])
        f.panel(open*(x-.035),y,.098,.047,.097,M.metal,0x59432f,.83)
    }
    if((north||west)&&j>0&&!lit&&((i*3+j)%4===1||north&&(i+j)%3===1)){
      const t=open||((i+j)%2?1:-1)
      const a=t>0?-d*.49:-d*1.44,b=t>0?d*1.44:d*.49
      f.panel((a+b)*.5,k*.5,.153,b-a,k-.046,M.plain,0x241e19,.72)
    }
    if(detailed||r()<.38){
      drip(f,x-.07,r)
      drip(f,.05-x,r)
    }
    if(near){
      const texture=rng(3471 ^ (name.length*78411) ^ (i*964))
      f.w.detail(3,()=>windowWear(f,w,k,d,texture,name,i))
      for(const s of [-1,1]){
        const a=s*d*.5
        f.face([a,.042,.117],[a,.042,.162],[a,h-.021,.162],[a,h-.021,.117],M.wood,wood,.71)
        for(const y of [.186,.947])
          f.box(s*(x-.038),y,.106,.041,.106,.044,M.metal,steel,.9,1)
      }
      for(let i=0;i<12;i++){
        const x0=(i-5.5)*(w+.176)/12
        f.panel(x0,-.065,-.119,(w+.146)/12,.116,M.concrete,tint(0x837a69,r(.68,1.16)),.85)
      }
    }
  })
}

function windowWear(f,w,k,d,r,name,index){
  // Glare is broken by different replacement panes and strips of paper,
  // with a stronger putty line on the bottom edge where dirt settles.
  const a=name==='west'?(index===0?1:-1):name==='north'?-1:0
  for(let i=0;i<6;i++){
    const x=(i%3-1)*d,y=k*((i<3?0:2)+.5)*.25
    if(r()<.51)f.panel(x,y,.1534,d-.048,k*.239,i%2?M.glass:M.metal,
      tint(i%2?0x394244:0x544e42,r(.79,1.21)),[.62,.63,.78,.72])
  }
  for(let i=0;i<8;i++){
    const y=(i%4)*k*.25+.02,x=(i<4?-1:1)*d
    f.panel(x,y,.1273,d-.051,.0089,M.peel,0x9b896d,.71)
  }
  for(let i=0;i<10;i++){
    const x=r(-w*.429,w*.429),y=r()<.5?r(.008,.046):k+r(-.021,.017)
    const z=.1123-.000187*i
    f.face([x,y,z],[x+r(.012,.068),y+.001,z],[x+.017,y+.007,z],[x-.002,y+.004,z],
      M.peel,tint(0x976e53,r(.74,1.22)),.76)
  }
  if(name==='west'&&index===1){
    // A faded two-colour drape in the bay beside the entrance, retained
    // from the contrast of the cloth across the window in the west image.
    const drape=(i,t)=>{
      const x=-d*.15+(i-5.5)*.08,y=(t?.666:.082)+.022*sin(i*.82+t)-.003*i
      return [x,y,.139+.006*sin(1.84*i+.66*t)]
    }
    for(let i=0;i<11;i++){
      f.face(drape(i,0),drape(i+1,0),drape(i+1,1),drape(i,1),M.cloth,
        tint(i%5<2?0xa95547:0x768487,r(.79,.994)),[.86,.81,.92,.95],[i/11,0,.091,1])
    }
  }
  if(a){
    const x=a*d*.5
    for(const y of [.453,.941]){
      f.box(x,y,.107,.055,.022,.049,M.metal,0x725a3b,.9,5)
      f.bar([x,y,.086],[x+a*.057,y-.041,.06],.008,M.metal,0x604731,4,.006,1)
    }
  }
}
