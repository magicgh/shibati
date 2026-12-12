import { M, PI, sin, cos, tint, rng, mix } from '../../math.js'
import { paint } from './cards.js'
import { worktop } from './worktop.js'

const beam=0x483122,stone=0x665f51,dirt=0x473524,brick=0x744d38
const lampblack=0x29251f
const edge=1.314
const eave=2.82,rise=.735

function roof(f,w,d,r){
  const a=w/2-.016,D=d-.015,Y=eave+rise,k=d*.492
  const front=-.295,H=eave+front*rise/k
  const color=0x4e4943
  for(const x of [-a+.037,a-.037]){
    f.face([x,eave,0],[x,eave,D],[x,Y,k],[x,Y,k],M.brick,brick,.82,[0,0,D/2.45,0,k/2.45,.30,k/2.45,.30])
    f.face([x,H,front],[x,H,0],[x,eave,0],[x,eave,0],M.wood,beam)
  }
  f.face([-a,H,front],[a,H,front],[a,Y,k],[-a,Y,k],M.roof,color,.96,[0,0,2.31,1.74])
  f.face([-a,Y,k],[a,Y,k],[a,eave,D],[-a,eave,D],M.roof,tint(color,.91),.93,[0,0,2.31,1.49])
  f.box(0,Y+.022,k,a*2-.021,.089,.171,M.roof,0x62584c)
  f.box(0,eave-.029,D-.043,w-.093,.092,.086,M.wood,beam,.76)
  f.box(0,eave+.002,D-.071,w-.103,.023,.053,M.wood,0x3a291e,.72)
  f.box(0,H-.052,front*.5,w-.082,.115,-front,M.wood,beam,.84,1)
  f.w.detail(1,()=>{
    for(let i=0;i<21;i++){
      const x=(i-10)*.169,drift=r(-.025,.025),col=tint(color,r(.81,1.28))
      for(const [y,z] of [[H,front],[eave,D]]){
        for(const s of [-1,1])f.face([x+.039*s,y+.003,z],[x,y+.036,z],
          [x+drift,Y+.034,k],[x+drift+.04*s,Y+.004,k],M.roof,col)
      }
      f.panel(x,H+.003,front-.002,.12+r(-.02,.03),r(.035,.059),M.roof,col)
    }
    for(let i=0;i<11;i++){
      const x=(i-5)*.32
      f.box(x,Y+.071,k,.315+r(-.014,.009),r(.022,.064),.134,M.roof,tint(0x5f574e,r(.76,1.24)))
      f.box(x,H-.117,-.136,.078,.07,.316,M.wood,beam,.8,5)
    }
  })
}

function window(g,x,y,w,r){
  const m=tint(0x5e4731,r(.74,1.12))
  g.box(x,y,-.019,w,1.075,.039,M.plank,m,.9,1)
  g.panel(x,y,-.041,w-.09,.972,M.glass,0x43493f,[.9,.74,.41,.52])
  g.box(x,y,-.042,.049,1.032,.009,M.wood,m,.93,5)
  g.box(x,y+.187,-.042,w-.039,.051,.013,M.wood,m,.9,1)
  g.box(x,y-.559,-.019,w+.106,.076,.065,M.concrete,0x98886e,.84,5)
  g.w.detail(2,()=>{
    for(let i=-3;i<=3;i++)g.panel(x+i*w/8,y,-.05,.012,1.011,M.metal,0x46372a)
    g.panel(x,y-.26,-.052,w-.018,.014,M.metal,0x5e4f3b)
  })
}

function stains(g,n,w,y,r){
  for(let i=0;i<n;i++){
    const x=r(-w*.46,w*.46),a=r(.012,w*.056),h=r(.009,.177),z=-.002-i*.000044
    g.face([x-a,y,z],[x+a,y,z],[x+a*.81,y+h*.61,z],[x-a*.39,y+h,z],
      M.peel,tint(0x655a47,r(.83,1.22)),[.59,.53,.95,1])
  }
}

function shellWalls(f,w,d,r){
  const a=w/2-.053,D=d-.097,b=.146,h=(eave-b)*.5
  const paper=0xb9ac91
  f.box(0,-1.147,D/2,a*2,2.584,D,M.block,stone,[.37,.42,.71,.6])
  f.box(0,b+h,(D+1.275)/2,2*a,2*h,D-1.275,M.peel,paper,[.55,.6,.82,.77])
  f.box(0,eave-.193,.6375,edge*2,.386,1.275,M.plank,beam,.79,9)
  f.box(0,2.414,.016,edge*2+.056,.128,.122,M.wood,beam,.89)
  f.box(0,2.531,-.012,edge*2+.042,.108,.079,M.metal,0x60584c,.89)
  f.floor(0,.149,.64375,2*edge,1.2865,M.concrete,0x877865,[.62,.69,.46,.34])
  f.box(0,.043,-.052,edge*2,.212,.104,M.stone,0x766851,.83,5)
  f.panel(0,1.326,1.271,2*edge,2.32,M.render,0x594333,[.42,.57,.51,.38])
  f.panel(0,1.231,1.264,2.586,.833,M.tile,0xa1977c,.58)
  f.box(.179,.503,1.038,2.097,.71,.456,M.plank,0x4d3624,.61,5)
  f.box(.181,.874,1.029,2.143,.048,.493,M.wood,0x937255,.8,5)
  f.box(-.116,1.823,1.135,2.074,.05,.281,M.wood,beam,.72,1)
  for(const s of [-1,1]){
    const x=s*(a+edge)/2,bw=a-edge
    f.box(x,b+h,.6375,bw,h*2,1.275,M.render,paper,[.63,.53,.93,.88],1)
    f.panel(x,.284,-.003,bw,.568,M.peel,0x968971,[.56,.44,.98,.87])
    f.box(s*(edge-.019),1.294,.009,.061,2.337,.094,M.wood,beam,.88)
    f.box(s*(edge-.058),1.294,.006,.025,2.339,.045,M.metal,0x716757,.89)
    const flank=f.child(s*a,0,D*.5,-s*PI/2)
    flank.panel(0,.335,-.004,D,.53,M.block,stone,.83)
    flank.panel(0,eave-.114,-.004,D,.2,M.wood,beam,.86)
    flank.w.detail(1,()=>window(flank,D*.21*s,1.676,.983,r))
    f.w.detail(2,()=>{
      stains(flank.child(0,0,-.004),19,D,.598,r)
      stains(f.child(x,0,-.003),13,bw-.024,.016,r)
      for(let i=0;i<22;i++){
        const u=r(x-bw*.4,x+bw*.4)
        f.panel(u,r(.094,.52),-.0053,r(.004,.025),r(.003,.017),M.peel,tint(stone,r(.68,1.11)))
      }
    })
  }
  const back=f.child(0,0,D,PI)
  back.panel(0,.322,-.005,2*a,.56,M.block,stone)
  back.panel(-.642,1.134,-.008,.982,2.05,M.wood,beam)
  back.panel(-.642,1.753,-.013,.754,.501,M.mesh,0x554838)
  window(back,.697,1.538,.918,r)
  back.w.detail(2,()=>stains(back.child(0,0,-.005),18,2*a,.601,r))

  // The two vertical boards are separate, on independent masonry piers.
  const centre=(a+edge)*.5
  f.box(-centre,1.322,-.027,.429,1.548,.052,M.wood,0x5f3624,.94,1)
  paint(f,'front','手工包子',-centre,1.322,-.055,.419,1.533)
  f.w.detail(1,()=>{
    const x=-centre+.026
    f.box(x,2.205,-.012,.261,.163,.026,M.metal,0x353c38,.92,1)
    paint(f,'number','十八梯168号',x,2.205,-.027,.257,.159)
    for(const s of [-1,1])f.bar([x+s*.115,2.205,-.024],[x+s*.115,2.205,-.033],.006,M.metal,0x655748,6,.005,1)
  })
  f.box(centre,1.606,-.022,.453,1.12,.045,M.wood,0x654537,.87,1)
  paint(f,'menu','包子馒头',centre,1.607,-.046,.448,1.111)
  f.w.detail(2,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1])for(const u of [-1,1]){
        const x=centre*s+t*(s<0?.182:.196),y=(s<0?1.322:1.607)+u*(s<0?.733:.53),z=s<0?-.055: -.046
        f.bar([x,y,z+.002],[x,y,z-.005],.008,M.metal,0x513d34,5,.008,1)
      }
    }
    for(const x of [-1,.734])f.bar([x,1.658,1.258],[x,1.802,1.017],.018,M.wood,beam,4)
    // A crock, bowls and the lidded old aluminium rice pot set into the shade.
    for(const [x,h,w,c] of [[-.814,.187,.125,0x86613d],[-.445,.152,.092,0x665134],[.422,.194,.117,0x826042]]){
      f.bar([x,1.848,1.13],[x,1.848+h*.71,1.13],w*.71,M.metal,c,8,w)
      f.bar([x,1.848+h*.71,1.13],[x,1.848+h,1.13],w,M.metal,c,8,w*.59)
      f.bar([x,1.848+h,1.13],[x,1.873+h,1.13],w*.59,M.wood,dirt,8,w*.74,1)
    }
    const pot=f.child(.807,.898,1.02)
    pot.bar([0,0,0],[0,.196,0],.143,M.plain,0xc7b999,14,.162)
    pot.bar([0,.023,0],[0,.04,0],.145,M.plain,0x756c5b,14,.151)
    for(const s of [-1,1])pot.box(.158*s,.156,0,.071,.027,.087,M.metal,0x464537)
    pot.box(0,.104,-.158,.083,.089,.025,M.plain,0x837d6c)
    pot.panel(0,.111,-.172,.063,.041,M.plain,0x584a3b)
    pot.panel(-.015,.115,-.174,.011,.009,M.plain,0x953321)
    pot.bar([0,.196,0],[0,.199,0],.158,M.plain,0x676850,14,.176)
    pot.bar([0,.199,0],[0,.217,0],.176,M.plain,0x9fa277,14,.167)
    pot.bar([0,.217,0],[0,.249,0],.167,M.plain,0xaaa993,12,.047,1)
    pot.box(0,.259,0,.062,.029,.031,M.wood,beam)
    for(let j=0;j<4;j++){
      pot.bar([-.432,.044*j,0],[-.432,.044*j+.076,0],.067,M.plain,0xcfc6ae,10,.107)
      pot.bar([-.432,.044*j+.076,0],[-.432,.044*j+.083,0],.107,M.metal,0x45646a,10,.108)
      // A turned lip and an inside shoulder support the next bowl.
      pot.bar([-.432,.044*j+.083,0],[-.432,.044*j+.08,0],.108,M.plain,0xbdb093,10,.083)
      if(j===3)pot.bar([-.432,.044*j+.08,0],[-.432,.044*j+.022,0],.083,M.plain,0xaa9c7a,10,.058,1)
    }
    for(const x of [-a+.014,a-.032]){
      const y=x<0?2.583:2.641
      f.bar([x,y,.01],[x,y,-.057],.012,M.metal,0x6a4d3a,5)
    }
    f.wire([-a+.014,2.583,-.045],[a-.032,2.641,-.046],.091,.009,lampblack,9)
  })
}

// Faded repairs on the return walls and a cable over the rear service door.
function repairs(f,w,d,r){
  const a=w/2-.053,D=d-.097
  for(const s of [-1,1]){
    const g=f.child(s*a,0,D*.5,-s*PI/2)
    const patch=g.child(-s*.235*D,.752,-.0024)
    const offset=s<0?.14:.046
    for(let row=0;row<6;row++){
      const count=[3,5,4,3,2,1][row]
      for(let j=0;j<count;j++){
        const x=(j-count*.5)*.207+offset,y=row*.073
        const h=r(.056,.07),u=r(.166,.201)
        patch.face([x,y,0],[x+u,y+.001,0],[x+u-.008,y+h,0],[x+.014,y+h-.003,0],
          M.brick,tint(0x93684d,r(.82,1.31)),[.81,.87,.99,1])
      }
    }
    for(let i=0;i<10;i++){
      const x=r(-D*.469,D*.456),y=2.6-r(.01,.037),h=r(.08,.413),z=-.002-i*.00004
      g.face([x,y-h,z],[x+r(.015,.042),y-h*.63,z],[x+.064,y,z],[x-.017,y,z],
        M.peel,tint(0x907856,r(.84,1.18)),[.91,.95,.69,.64])
    }
    const duct=s*(D/2-.157)
    g.bar([duct,.081,-.026],[duct,2.678,-.026],.024,M.metal,0x625846,7,.023,1)
    for(const y of [.214,1.202,2.488])g.box(duct,y,-.021,.118,.025,.061,M.metal,0x663b28,.91,5)
  }
  const g=f.child(0,0,D,PI)
  const cable=0x393026
  g.box(-.528,2.223,-.032,1.332,.061,.101,M.wood,beam,.88,1)
  for(let j=0;j<3;j++)g.box(-.651,.423+j*.595,-.024,.927,.058,.038,M.wood,beam,.91,1)
  for(const x of [-1.086,-.191]){
    g.box(x,1.135,-.017,.058,2.143,.034,M.wood,0x624b38,1,1)
    for(const y of [.365,1.783])g.box(x+.056,y,-.038,.116,.051,.011,M.metal,0x614232)
  }
  g.box(-.311,1.068,-.055,.149,.051,.028,M.metal,0x614631)
  g.box(-.312,1.026,-.064,.056,.081,.026,M.metal,0x907549)
  const x=-a+.349,z=-.059
  g.box(x,1.946,-.029,.246,.372,.071,M.wood,0x63462f,.81)
  g.box(x,1.985,z,.149,.206,.053,M.metal,0x575951,.81)
  g.panel(x,2.012,-.087,.124,.087,M.glass,0x3c4039)
  g.panel(x,2.026,-.09,.085,.029,M.plain,0xb2a581)
  for(let j=0;j<6;j++)g.panel(x+(j-2.5)*.012,2.027,-.092,.009,.016,M.plain,cable)
  g.bar([x,2.082,-.036],[x,2.48,-.036],.011,M.metal,cable,5)
  g.wire([x,2.48,-.036],[a-.186,2.541,-.021],.161,.008,cable,8)
  for(const [u,y] of [[x,2.48],[a-.186,2.541]])g.box(u,y,-.022,.032,.032,.061,M.metal,0x534934)
}

function canopy(f,w,r){
  const a=(w-.267)*.5,L=19
  const x=i=>a*(i*2/L-1)
  const y=i=>2.422+.098*i/L-.061*sin(i/L*PI)+.008*cos(i*1.7)
  const z=i=>-.831+.012*cos(i*.87)+.012*sin(i*.72)
  const top=i=>[x(i),y(i),z(i)]
  const hem=i=>[x(i),y(i)-.139-.136*(1-i/L)**5+.021*sin(i*.76)+.009*sin(i*2.3),z(i)-.039+.011*sin(i*.72)]
  const half=i=>[x(i),mix(y(i),2.655,.49)-.036+.008*sin(i*3.9),-.437]
  for(let i=0;i<L;i++){
    const col=tint(0x344458,r(.85,1.08))
    f.face(top(i),top(i+1),half(i+1),half(i),M.cloth,col,[1,.94,.95,.89])
    f.face(half(i),half(i+1),[x(i+1),2.655,-.012],[x(i),2.655,-.012],M.cloth,col,[.95,.96,.65,.68])
    f.face(hem(i),hem(i+1),top(i+1),top(i),M.cloth,col,[.7,.75,.91,.97])
  }
  for(const i of [0,L]){
    f.face(hem(i),top(i),half(i),[x(i),2.544,-.067],M.cloth,0x384458,.76)
    f.face([x(i),2.544,-.067],half(i),[x(i),2.655,-.012],[x(i),2.655,-.012],M.cloth,0x384458,.83)
    const u=x(i)
    f.bar([u,2.614,-.003],top(i),.022,M.wood,0x715436,6)
    f.bar([u,2.212,-.002],top(i),.016,M.metal,0x58462f,5)
  }
  f.w.detail(1,()=>{
    for(let i=0;i<L;i++){
      f.bar(top(i),top(i+1),.018,M.cloth,0x454d5b,5)
      f.bar(hem(i),hem(i+1),.004,M.cloth,0x212d3c,3)
    }
    for(const i of [0,4,9,13,17,L]){
      const [u,v,p]=top(i)
      f.bar([u-.012,v,p],[u+.012,v,p],.022,M.cloth,0x8b2d21,6)
      f.bar([u,v,p-.018],[u+r(-.043,.041),v-.059,p-.065],.006,M.cloth,0x9b3422,4,.004)
      f.bar([u,v,p-.013],[u+r(-.013,.023),v-.076,p-.047],.005,M.cloth,0xa14331,3,.0027)
    }
  })
  // Dried leaves in shallow pockets of a slack tarpaulin, with more
  // caught along its low left edge. Their midrib rests on the actual cloth.
  f.w.detail(3,()=>{
    for(let j=0;j<109;j++){
      const i=Math.floor(r(0,L-1)*r(.38,1)),t=r(.16,.82),v=r(.11,.82)
      const bottom=top(i),corner=top(i+1),middle=half(i),end=half(i+1)
      const [u,h,p]=bottom.map((n,k)=>t>=v?
        n*(1-t)+corner[k]*(t-v)+end[k]*v:n*(1-v)+middle[k]*(v-t)+end[k]*t)
      const g=f.child(u,h+.0008,p,r(0,6.28)),l=r(.021,.057),b=l*r(.32,.52)
      const col=tint(j%6?0x785035:0xa88c4d,r(.76,1.24))
      const curl=r(.007,.018),tip=r(-.006,.006)
      for(const s of [-1,1])g.face([tip,curl,-l],[b*s,.016+.003*s,-.004],[0,.014,l],[0,0,0],
        M.cloth,col,[.74,.89+.09*s,.94,.72])
      if(j%3===0)g.face([-.001,.002,0],[.001,.002,0],[.0007,.0156,l+.014],[-.001,.0156,l+.015],M.wood,0x997147)
    }
  })
}

export function shell(f,w,d,seed){
  const r=rng(seed^0x6a43d27)
  shellWalls(f,w,d,r)
  roof(f,w,d,r)
  canopy(f,w,r)
  f.w.detail(2,()=>repairs(f,w,d,r))
  f.w.detail(3,()=>worktop(f,seed))
}
