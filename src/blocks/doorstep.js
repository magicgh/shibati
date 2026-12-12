import { wearCard } from '../wallMasks.js'
// A few things that could be fitted in the gap between a sash and the street
// grille, and quick pencil notes left by the people who live behind the door.
// The lettering is tapered mesh strokes. It doesn't consume any atlas slots.
import { M, PI, TAU, rng, sin, cos, tint, mix, floor } from '../math.js'

const charcoal=0x42382d, ink=0x2d4251, raw=0xb79767, tape=0xa88859
const stroke={
  灯:['13,26 7,47','43,20 29,36','25,6 23,47 18,74 4,90','24,55 40,73','46,18 93,15','71,18 69,81 63,88 50,82'],
  出:['18,23 16,44 80,40 82,17','47,5 49,80','10,60 9,84 87,79 88,54'],
  门:['22,8 30,19','14,25 13,90','42,14 84,11 82,80 78,89 64,83'],
  关:['24,6 36,21','73,4 59,24','19,31 80,26','9,53 49,48 91,47','49,29 46,55 37,72 12,91','55,54 72,76 91,85'],
  火:['18,26 13,42 6,48','87,21 63,43','48,5 44,45 38,63 24,79 6,90','48,41 62,66 81,83 95,87'],
  轻:['4,26 43,19','29,5 12,47 46,42','31,32 30,92','5,70 45,57','52,13 84,11 69,30 45,48','64,28 91,45','52,59 89,54','69,59 68,83','42,88 96,82'],
  水:['11,36 35,33 25,57 7,73','48,5 49,83 46,91 31,82','81,19 60,39','51,32 70,61 91,74'],
  表:['18,18 80,13','24,31 75,26','10,47 87,40','49,3 47,41 34,58 6,74','34,60 31,88 57,75','78,43 61,59','51,45 66,68 94,83'],
  收:['13,25 10,66 33,54','34,7 34,91','63,5 53,33 41,43','56,26 93,22','81,25 73,56 61,73 40,91','51,40 67,69 90,87'],
  已:['18,17 79,12 73,48','26,45 75,41','16,30 15,76 21,84 67,85 84,80 89,64'],
  租:['34,6 6,18','5,36 39,28','24,14 21,92','21,37 11,57 3,64','25,41 39,53','49,18 47,82','48,18 80,13 83,83','51,40 80,35','51,61 78,56','31,89 94,82'],
  旧:['10,12 8,87','33,15 33,89','34,15 82,10 79,85','33,48 80,45','32,82 79,78'],
  0:['54,9 34,15 23,43 23,69 31,83 49,88 63,78 71,49 69,24 54,9'],
  1:['28,29 52,11 46,88'],
  2:['23,24 43,10 65,14 70,29 64,43 21,83 74,79'],
  3:['22,25 41,12 62,14 66,27 54,38 38,47 58,44 70,56 68,71 53,84 38,86 20,78'],
  4:['56,88 61,12 18,63 82,57'],
  5:['74,13 30,17 25,44 48,38 65,45 70,60 64,75 47,86 30,84 17,77'],
  6:['64,12 43,19 25,44 20,69 28,84 48,88 64,76 69,60 62,47 47,44 27,55'],
  7:['17,18 76,10 52,48 39,88'],
  8:['35,43 25,29 33,14 52,10 65,22 62,36 27,63 23,76 34,87 56,85 70,72 63,56 35,43'],
  9:['62,41 48,52 32,50 23,35 30,17 47,10 63,17 69,37 61,64 42,88']
}

// Small bevelled stroke joins. The beginning is stamped, the last segment
// flicks up from the paper. One vertex width is carried across the join.
function write(f,text,x,y,z,size,color,r,weight=.039){
  for(let j=0;j<text.length;j++){
    const cx=x+(j-(text.length-1)*.5)*size*.93,cy=y+r(-.047,.047)*size
    const slope=r(-.11,.08),s=size*r(.0093,.0105)
    for(const desc of stroke[text[j]]){
      const pts=desc.split(' ').map(p=>{
        const [u,v]=p.split(',').map(Number)
        return [cx+(u-48+slope*(v-50)+r(-1.3,1.3))*s,cy+(50-v+r(-1.2,1.2))*s,z]
      })
      let a,b
      for(let i=0;i<pts.length;i++){
        const [x0,y0]=pts[Math.max(i-1,0)]
        const [x1,y1]=pts[Math.min(i+1,pts.length-1)]
        const [u,v]=pts[i]
        const t=weight*size*(i===0?r(.74,1.06):i===pts.length-1?r(.26,.73):r(.83,1.30))/(Math.hypot(x1-x0,y1-y0)||1)
        const dx=(y0-y1)*t,dy=(x1-x0)*t
        const c=[u+dx,v+dy,z],d=[u-dx,v-dy,z]
        if(i)f.face(a,b,d,c,M.plain,tint(color,r(.86,1.12)))
        a=c;b=d
      }
    }
  }
}

function paper(f,w,h,tone,r) {
  const a=w/2,b=h/2,k=r(.004,.013)
  f.panel(.003,-.004,.003,w+.003,h+.006,M.plain,0x36271c,.61)
  f.face([-a,-b,0],[a,-b+k,0],[a-.002,b,0],[-a+.004,b-.006,0],
    M.cloth,tone,[.81,.93,.98,.87],[.31,.16,.16,.134])
  f.face([-a,-b,0],[-a+.071,-b+k,-.001],[-a+.021,-b+.028,-.012],[-a,-b+.034,-.008],M.cloth,tint(tone,1.1))
  for(const side of [-1,1]){
    const x=(a-.016)*side
    f.face([x-.014,b-.019,-.002],[x+.012,b-.022,-.002],[x+.016,b+.013,.002],[x-.011,b+.016,.002],M.cloth,tape,.96)
  }
  for(let j=0;j<5;j++){
    const x=r(-a+.01,a-.01)
    wearCard(f,x,b-r(.011,.019),-.002,r(.005,.019),r(.001,.004),M.wallFlake,tint(tone,.66))
  }
}

export function letting(f,swap){
  const r=rng(swap?713:312)
  const p=f.child(0,.009,-.006)
  paper(p,.149,.248,swap?0xc7bea2:0xc7b796,r)
  const s=swap?'收旧':'出租'
  for(let i=0;i<2;i++)write(p,s[i],0,.059-.101*i,-.002,.103,swap?charcoal:ink,r,.044)
}

// Fading pencilled readings on the back of a torn exercise book page. With
// a second family the kitchen reminder is on the door instead of the meter.
function slip(f,old,r){
  const reminder=r()<(old?.82:.21)
  const h=reminder?.129:.198,w=reminder?.264:.176
  paper(f,w,h,reminder?0xc2ac7f:0xd4c8a8,r)
  if(reminder){
    const phrase=r()<.57?(old?'出门关火':'出门关灯'):'轻关门'
    write(f,phrase,0,.006,-.0018,w/(phrase.length+.23),charcoal,r,.031)
    f.panel(.004,-.036,-.001,.196,.0024,M.plain,0x7e3922)
  }else{
    for(let i=0;i<4;i++)f.panel(.001,.037-i*.033,-.0006,w-.022,.0013,M.plain,0x7f8f83,.81)
    write(f,'水表',-.007,.061,-.002,.042,ink,r,.035)
    const count=floor(r(203,442))
    for(let i=0;i<2;i++){
      write(f,String(count+i*floor(r(3,9))),.007,.021-i*.034,-.002,.031,i?ink:0x61666a,r,.028)
      f.panel(-.052,.02-i*.034,-.002,.017,.0018,M.plain,ink,.89)
    }
    if(r()<.64)write(f,'已收',.019,-.059,-.0018,.033,0x8c4333,r,.037)
  }
}

function splice(p,x,y,r){
  const aged=tint(0x876447,r(.72,1.08))
  p.face([x-.146,y-.021,0],[x+.125,y-.017,0],[x+.123,y+.045,0],[x-.143,y+.039,0],M.wood,aged,.89)
  p.panel(x-.01,y-.02,-.002,.271,.006,M.plain,0x372720,.79)
  for(const u of [-.119,-.07,.069,.104]){
    p.panel(x+u,y+.008,-.003,.013,.014,M.metal,0x302921)
    p.panel(x+u,y+.01,-.005,.009,.003,M.metal,0xaa8b65)
    const v=r(.012,.037)
    p.face([x+u-.003,y-v,-.004],[x+u+.001,y-v,-.004],[x+u+.007,y+.003,-.004],[x+u-.005,y+.003,-.004],M.metal,0x68462d)
  }
}

export function doorLife(f,w,seed,old){
  f.w.detail(2,()=>{
    const r=rng(Math.imul(seed^0x312a383,0x4cf5ad43))
    const side=old&&r()<.5?-1:1
    const x=side*(w*.25-.037)
    const face=old?.109:.138
    const gate=f.child(x,r(1.424,1.607),face-.004)
    slip(gate,old,r)
    if(old||r()<.73)splice(f.child(0,0,old?.095:.084),-x,old?.532:.231,r)
    if(old && r()<.77) {
      // A cotton loop on one brass pull keeps it from rattling at night.
      const x=-side*.118
      const path=[[x-.009,1.269,.047],[x,1.255,.039],[x+.01,1.269,.047],
        [x+.001,1.274,.053],[x-.005,1.252,.044],[x-.014,1.221,.051]]
      const cotton=r()<.6?0x822d21:0x695237
      for(let i=1;i<path.length;i++)f.bar(path[i-1],path[i],.004,M.cloth,cotton,3)
      for(let i=0;i<5;i++){
        const d=r(-.012,.012)
        f.face([x-.018,1.224,.049],[x-.01,1.224,.049],[x-.01+d,1.193,.052],[x-.015+d,1.189,.052],
          M.cloth,tint(cotton,r(.81,1.35)))
      }
    }else if(!old){
      f.panel(.062,.862,-.004,.014,.026,M.plain,0x29231d)
      f.panel(.062,.873,-.005,.021,.013,M.plain,0x332c23)
      f.panel(-.059,.941,.034,.057,.014,M.metal,0x918261,.76)
    }
    // Adhesive ghosts and splits beside a much-handled bolt.
    const post=f.child(0,0,old?.08:.087)
    for(let j=0;j<12;j++){
      const u=(r()<.5?-1:1)*r(.01,old?.059:.027),v=r(.59,.877),d=r(.001,.006)
      post.face([u-d,v,0],[u+d,v+.002,0],[u+.003,v+r(.009,.073),0],[u-d,v+.012,0],M.wood,r()<.48?raw:0x503420,.81)
    }
  })
}

export function meterLife(f,seed,old){
  f.w.detail(2,()=>{
    const r=rng(Math.imul(seed^0x60313,0x1ea44b9))
    const y=old?.05:.068,z=old?-.081:-.092
    if(old)f.panel(0,y,z+.002,.116,.032,M.concrete,0xada584,.86)
    write(f,String(floor(r(221,746))),-.011,y,z,.022,0x29251e,r,.053)
    f.panel(.039,y,z,.014,.022,M.metal,0x874439)
    const h=old?-.061:-.029
    f.panel(.04,h,z+.006,.017,.017,M.metal,0x392e24)
    f.bar([.04,h,z+.004],[.046,h-.041,z-.003],.0019,M.metal,0x927551,3)
    f.bar([.046,h-.041,z-.003],[.056,h+.008,z+.007],.0019,M.metal,0x74593e,3)
    f.panel(.046,h-.038,z-.004,.016,.013,M.metal,0x867967)
    for(const s of [-1,1]){
      const x=s*(old?.076:.093)
      const y=old?.125:.182
      f.panel(x,y,old?-.08:-.081,.014,.015,M.metal,0x554637)
      f.panel(x,y+.001,old?-.081:-.082,.012,.003,M.plain,0x261e1a)
    }
  })
}

function chip(f,x,y,z,w,c,r){
  for(let i=0;i<7;i++){
    const a=x+r(-w*.46,w*.46),b=y+r(-.012,.009),s=r(.006,.024)
    wearCard(f,a,b,z,s*2.12,.015,M.wallFlake,tint(c,r(.68,1.17)),.92)
  }
}

function vessel(f,r,old){
  const planter=r()<.59, n=10
  const col=planter?(old?0x81533a:0x716140):(r()<.4?0xa4ad8e:0xd0cbb3)
  const radius=old?.037:.043, height=planter?.113:.089
  const point=(i,y,k)=>[cos(i*TAU/n)*radius*k,y,sin(i*TAU/n)*radius*k]
  const rim=planter?tint(col,1.23):0x24435a
  for(let i=0;i<n;i++){
    const band=(a,b,k,j,c,m=M.metal,ao=.94)=>f.face(point(i,a,k),point(i+1,a,k),point(i+1,b,j),point(i,b,j),
      m,c,ao,m===M.tile?[.012,.016,.037,.039]:undefined)
    band(.001,.001,.71,1.12,0x57483b,M.concrete,[.36,.43,.87,.78])
    band(.001,height-.009,.79,.974,col,planter?M.render:M.tile,[.48,.58,.96,.88])
    if(planter)band(height-.026,height-.021,.96,.98,tint(col,1.15))
    band(height-.009,height,.974,1,rim)
    band(height,height,1,.86,tint(rim,1.3))
    band(height,height-(planter?.021:.059),.86,.69,tint(col,.55),M.tile,.58)
    const bottom=height-(planter?.021:.059)
    f.face([0,bottom,0],point(i,bottom,.69),point(i+1,bottom,.69),point(i+1,bottom,.69),M.plain,planter?0x362418:0x64645a,.68)
  }
  if(planter){
    for(let i=0;i<8;i++){
      const angle=i*2.4
      const h=r(.094,.248),dx=r(.031,.091)*cos(angle),dz=r(.016,old?.035:.049)*sin(angle)
      const a=r(-.009,.009),b=r(-.01,.01)
      const blade=(u,k)=>[a+dx*u*u+k*(.006*(1-u*.74)+(old?.013:.004)*sin(PI*u)),
        height-.02+h*(1.26*u-.31*u**3),b+dz*u*u+.003*k]
      const c=tint(i%2?0x53723c:0x778038,r(.75,1.21))
      for(let j=0;j<3;j++)f.face(blade(j/3,-1),blade(j/3,1),blade((j+1)/3,1),blade((j+1)/3,-1),M.plain,c,[.65,.68,1,.92])
    }
  }else{
    const loop=(a,edge,z)=>[.99*radius+(.59*radius+edge)*cos(a),height*.53+(.275*height+edge)*sin(a),z]
    const d=.0038
    for(let i=0;i<8;i++){
      const a=PI*(i*.154-.616),b=a+PI*.154
      for(const z of [-d,d])f.face(loop(a,-d,z),loop(a,d,z),loop(b,d,z),loop(b,-d,z),
        M.tile,col,.92,[.02,.03,.018,.026])
      f.face(loop(a,d,-d),loop(a,d,d),loop(b,d,d),loop(b,d,-d),M.tile,col,.83,[.01,.03,.024,.03])
    }
    // A worn plum blossom fired into the enamel. Follow the taper and the
    // actual flat chord of the facet facing the lane, including a chipped edge.
    const onCup=(u,v)=>[u,v,-cos(PI/n)*radius*mix(.79,.974,(v-.001)/(height-.01))-.00043]
    const bud=(a,l)=>onCup(l*cos(a),.052+l*sin(a))
    for(let i=0;i<5;i++){
      const t=i*TAU/5+.24
      f.face(bud(t,.001),bud(t-.52,.006),bud(t,.009),bud(t+.49,.006),M.plain,tint(0x983725,r(.78,1.04)))
    }
    f.face(onCup(0,.051),onCup(.001,.051),onCup(.006,.023),onCup(.004,.024),M.plain,0x475338)
    f.face(onCup(.002,.032),onCup(-.004,.034),onCup(-.007,.04),onCup(-.002,.038),M.plain,0x536144)
    f.face(onCup(-.007,.079),onCup(.002,.074),onCup(.004,.077),onCup(.006,.08),M.plain,0x784831)
  }
}

function pane(f,w,h,old,r){
  const z=old?.129:.094
  const x=w*(old?(r()<.52?-.25:.25):w>1.275?.31:.25)
  const y=h*(old?.647:.586)
  const p=f.child(x,y,z)
  for(let i=0;i<5;i++){
    const a=i*TAU/5+r(-.25,.25)
    const l=r(.055,.119),k=l*.44
    const v=cos(a),t=sin(a)
    const x=k*v+r(-.015,.015),y=k*t
    p.face([-.001,0,0],[.001,-.001,0],[x+.001,y,0],[x-.001,y,0],M.plain,0xb8b7a5)
    p.face([x-.001,y,0],[x+.001,y,0],[l*v+.0007,l*t,0],[l*v-.0004,l*t,0],M.plain,0xb8b7a5)
  }
  for(const sign of [-1,1]){
    const a=sign*.033,b=sign*.011
    p.face([-.058,a,-.002],[-.047,a+b,-.002],[.06,-a,-.002],[.048,-a-b,-.002],M.cloth,tape,.78)
  }
}

export function sillLife(f,w,h,seed,old){
  f.w.detail(2,()=>{
    const r=rng(Math.imul(seed^0x387ac1d,0x64419511))
    const habit=rng(Math.imul(seed^0x71c18,0x66578241))
    const style=habit()
    const sign=r()<.5?-1:1
    vessel(f.child(w*sign*.228,0,old?-.035:.004),r,old)
    chip(f,0,-.044,old?-.086:-.048,w,0x6d6352,r)
    if(habit()<.68)pane(f,w,h,old,r)
    const x=-w*sign*.282,z=old?-.085:-.047
    if(style<.32){
      // Folded envelopes between the casement and bars. The bottom edges
      // touch the sill. Their tops lean forward against the ironwork.
      const a=old?.044:.041,b=old?.037:-.066
      const p=f.child(x,0,0)
      for(let j=0;j<3;j++){
        const offset=(old?.003:.007)*(2-j),h=.141-j*.016
        const left=-.092+j*.022,right=left+.177
        const k=[0x99845d,0x78735f,0xc7b993][j]
        p.face([left-.009,0,a+offset],[right,0,a+offset],[right-.008,h,b+offset],[left,h,b+offset],
          M.cloth,k,[.47,.56,.91,.72])
      }
      const q=(u,v)=>[u,v,mix(a,b,v/.109)-.003]
      p.face(q(-.044,.078),q(.035,.035),q(.043,.032),q(-.044,.081),M.plain,0x725e4a)
      p.face(q(.035,.035),q(.108,.087),q(.106,.09),q(.032,.039),M.plain,0x886e54)
      for(let i=0;i<5;i++){
        const u=-.035+i*.013
        p.face(q(u,.078),q(u+.01,.078),q(u+.01,.088),q(u,.088),M.plain,0x9b5744,.92)
      }
      return
    }
    const cloth=r()<.39?0x617a79:r()<.51?0xa8a187:0x8b543e
    const len=r(.113,.212)
    const width=habit(.152,.216)
    const q=(u,y)=>[x+(u-.5)*width+.012*y,.006-(len+.024*u+.006*sin(u*11))*y,
      z-.003-.005*y+.0027*cos(u*PI*6+.72*y)]
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      const tone=tint(cloth,i%2?1.07:.88)
      const row=(y,t,col)=>f.face(q(a,y),q(b,y),q(b,t),q(a,t),M.cloth,col,[1,.97,.73,.79])
      row(0,.808,tone)
      row(.808,.853,style>.6?0xc4bca3:0x884b38)
      row(.853,1,tone)
      f.face(q(a,0),q(b,0),[q(b,0)[0],.004,.009],[q(a,0)[0],.004,.009],M.cloth,tone)
    }
  })
}
