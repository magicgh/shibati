import {M, TAU, PI, sin, cos, rng, tint, mix, scales} from '../../math.js'

const coal=0x2f2a27, clay=0x8d8680, slate=0x5f5b54, teak=0x594136
const scale=scales[M.brick]
const course=scale/32
const base=3.0625,sill=49*course,head=66*course,top=5.664
const brickUV=points=>points.flatMap(([x,y])=>[x/scale,y/scale])

// Keep the bed joints continuous through the irregular shapes of water
// staining. No baked silhouette, position changes with every window reveal.
function damp(f,x,y,z,width,h,r,col=0x716d66){
  let a=x,b=x+width
  const n=Math.ceil(h/.119)
  for(let i=1;i<=n;i++){
    const l=a+r(-.026,.025),next=Math.max(l+.004,mix(b+r(-.02,.02),l,1/(n+1-i)))
    const p=[[l,y-i*h/n,z],[next,y-i*h/n,z],[b,y-(i-1)*h/n,z],[a,y-(i-1)*h/n,z]]
    f.face(...p,M.brick,col,[.74+i*.025,.77+i*.019,.57+(i-1)*.04,.63+(i-1)*.04],brickUV(p))
    a=l
    b=next
  }
}

function ventFan(f,w,h){
  const d=.144
  const g=f.child(.014,h-.335,d)
  g.panel(0,0,.018,.393,.393,M.metal,0x443a32,.84)
  g.panel(0,0,.011,.346,.336,M.plain,0x171918)
  g.bar([0,0,.006],[0,0,.125],.027,M.metal,0x665745,4)
  g.w.detail(1,()=>{
    g.bar([0,0,.03],[0,0,-.022],.043,M.metal,0x837962,8,.038,'end')
    for(let i=0;i<4;i++){
      const a=i*PI/2+.29
      const p=(r,t,s)=>[r*cos(t+a),r*sin(t+a),s]
      g.face(p(.028,-.18,-.024),p(.15,-.04,-.012),p(.154,.48,-.006),p(.033,.88,-.02),M.metal,0x5e5d55,.82)
    }
    g.box(0,-.195,0,.442,.038,.089,M.metal,0x83614d)
    for(const x of [-.193,.193])g.box(x,0,0,.022,.411,.056,M.metal,0x665745,.73)
    g.box(.004,.194,0,.42,.024,.068,M.metal,0x62574b)
    g.wire([.16,-.19,0],[.5*w,-.74,-.038],.08,.008,coal,4)
    for(let i=0;i<16;i++){
      const a=i*PI/8,at=t=>[.164*cos(t),.164*sin(t),-.026]
      g.bar(at(a),at(a+PI/8),.011,M.metal,0x494740,3)
    }
    for(const s of [-1,1])g.bar([s*.161,0,-.026],[s*.194,0,-.022],.007,M.metal,0x665745,4)
  })
}

function casement(f,w,h,kind,r){
  for(const s of [-1,1]){
    const x=w/2*s
    f.face([x,0,0],[x,0,.258],[x,h,.258],[x,h,0],M.brick,0x766f66,[.83,.43,.31,.69])
  }
  f.floor(0,h,.129,w,.258,M.concrete,0x817a70,.61)
  f.floor(0,0,.129,w,.258,M.stone,0x7c766c,.78)
  f.panel(0,h/2,.257,w,h,M.plank,0x352f29,.46)
  f.box(0,h+.056,-.011,w+.237,.117,.072,M.concrete,0x9b8e78,.95,1)
  f.w.detail(1,()=>{
    for(const x of [w*.5-.02,-w*.5+.02])f.box(x,h*.5,.137,.04,h,.094,M.wood,teak,.9,7)
    f.box(0,.062,.129,w,.045,.098,M.wood,teak,.82,1)
    for(const x of [w*.5-.06,-w*.5+.015])
      damp(f,x,-.081,-.0023,r(.043,.122),r(.27,.53),r)
  })
  if(kind==='fan'){
    ventFan(f,w,h)
    return
  }
  const split=h-.363
  const transom=kind==='sheet'?M.night:M.glass
  for(const s of [-1,1])
    f.panel(w*.234*s,h-.169,.146,w*.468,.274,transom,kind==='sheet'?0xbb996f:0x525859,[.73,.85,.67,.52])
  f.panel(0,h-.181,.087,.041,.34,M.wood,teak)
  f.box(0,split,.105,w,.058,.078,M.wood,kind==='sheet'?0x695948:teak,.92,1)
  if(kind==='sheet'||kind==='towel'){
    const white=kind==='sheet'
    const left=-w*.43,b=white?.75:.52
    const edge=u=>left+w*(white?.757:.65)*u
    f.w.detail(1,()=>f.bar([-w*.5,b+.018,.165],[w*.5,b-.008,.165],.012,M.metal,slate,5))
    for(let j=0;j<10;j++){
      const point=(k,t)=>{
        const u=k/10
        const fold=.015*sin(26*u+.47)+.022*cos(13.3*u+.6)
        return [edge(u)+.016*(1-t),mix(.039+.014*sin(u*9),b-.016*sin(u*2.6)-.024*u,t),.153+fold*(1.04-.25*t)]
      }
      f.face(point(j,0),point(j+1,0),point(j+1,1),point(j,1),M.laundry,white?0xede3cf:0xb9a083,
        [.75,.81,.98,.94],[j/10,.84,.1,.16])
    }
    f.w.detail(2,()=>{
      for(const u of [.072,.916])f.box(edge(u),b+.004-.021*u,.162,.019,.068,.052,M.wood,0xb28954)
    })
  }else{
    for(const s of [-1,1]){
      f.panel(s*w*.228,split*.5,.115,w*.454,split-.056,M.glass,s===1?0x424741:0x514b41,[.75,.92,.71,.62])
      f.panel(s*w*.228,split*.59,.09,w*.477,.03,M.wood,teak)
    }
    f.panel(0,split*.5,.091,.043,split,M.wood,teak)
  }
  if(kind==='sheet'||kind==='towel'){
    const sw=w*.425,side=kind==='sheet'?1:-1
    const g=f.child(side*(w*.5-.034),.034,.09,-side*(kind==='sheet'?1.02:.78)).child(-side*sw*.5,0,0)
    for(const i of [-1,1])g.box(i*(sw*.5-.017),split*.5,0,.034,split,.035,M.metal,0x6f756f,1,6)
    for(const t of [.04,.64,.98])g.box(0,split*t,0,sw,.039,.043,M.metal,0x73807c,.94,8)
    g.panel(0,.325*split,.008,sw-.064,split*.563,M.glass,0x56524b)
    g.panel(0,.817*split,.008,sw-.064,.305*split,M.glass,0x4f595b)
  }
}

function upperWall(g,l,r,windows,rand,side){
  let start=l
  function brick(x,y,e,t,tone){
    g.panel((x+e)/2,(y+t)/2,0,e-x,t-y,M.brick,clay,tone)
  }
  for(const [x,w,t] of windows){
    const a=x-w/2,b=x+w/2
    brick(start,base,a,top,[.63,.72,.78,.84])
    brick(a,head,b,top,[.85,.95,.88,.78])
    brick(a,base,b,sill,[.68,.77,.7,.79])
    casement(g.child(x,sill,0),w,head-sill,t,rand)
    start=b
  }
  brick(start,base,r,top,[.64,.57,.81,.84])
  const width=r-l
  if(side<2){
    g.box((l+r)/2,sill-.044,-.024,width,.096,.094,M.brick,0x786f63,.87,1)
    g.w.detail(1,()=>{
      g.panel((l+r)/2,sill-.095,-.037,width,.024,M.concrete,0x53493e,.79)
      for(let x=l+.12;x<r-.079;x+=.099){
        g.panel(x,sill-.044,-.073,.097,.084,M.concrete,tint(0x817970,rand(.72,1.1)),[.71,.78,.91,.97])
      }
    })
  }
  g.w.detail(2,()=>{
    for(let i=0;i<(side<2?13:6);i++)
      damp(g,rand(l+.16,r-.264),top-.034,-.00159-i*.000102,rand(.032,.182),rand(.09,.37),rand)
  })
}

function parapet(f,l,b){
  const top=x=>mix(6.916,6.66,(x-l)/(b-l))
  const line=(x,z)=>[x,top(x),z]
  for(const z of [0,.224]){
    const corners=[[l,5.664,z],[b,5.664,z],line(b,z),line(l,z)]
    f.face(...corners,M.brick,clay,[.84,.81,.69,.75],brickUV(corners))
  }
  for(const x of [l,b])f.face([x,5.664,0],[x,5.664,.224],line(x,.224),line(x,0),M.brick,clay,.76)
  const left=l-.044,right=b+.042
  const a=(x,d,z)=>[x,top(x)+d,z]
  for(const z of [-.055,.268])
    f.face(a(left,-.03,z),a(right,-.03,z),a(right,.081,z),a(left,.081,z),M.concrete,slate,.83)
  for(const x of [left,right])
    f.face(a(x,-.03,-.055),a(x,-.03,.268),a(x,.081,.268),a(x,.081,-.055),M.concrete,slate,.86)
  for(const h of [-.03,.081])
    f.face(a(left,h,-.055),a(right,h,-.055),a(right,h,.268),a(left,h,.268),M.stone,0x766e62,.88)
  f.w.detail(1,()=>{
    for(let j=0;j<13;j++){
      const x=mix(left,right,j/13)+.008,y=mix(left,right,(j+1)/13)-.008
      f.face(a(x,-.028,-.057),a(y,-.028,-.057),a(y,.057,-.058),a(x,.057,-.058),M.stone,tint(slate,1+.16*sin(j*15.231)))
    }
    for(const x of [l+.13,(b+l)/2,b-.13]){
      const width=x===(b+l)/2?.182:.25
      f.box(x,(base+top(x))*.5,-.015,width,top(x)-base,.081,M.brick,0x817a70,.9,3)
    }
  })
}

// Galvanised sheet pushed under a slipped course, weighted at the
// corners. Keep the ribs parallel to the fall, even across the narrow lap.
function patch(f,y,r){
  const origin=.684,finish=2.174
  const edge=(u,v)=>1.156+v*1.908+.036*u+.014*sin(u*8.72)
  const lift=t=>.016-.014*cos(18*TAU*t)
  const at=(u,v,offset=0)=>{
    const x=mix(origin,finish,u)+.029*v
    return [x,y(x)+lift(v)+offset,edge(u,v)]
  }
  for(let i=0;i<54;i++){
    const a=i/54,b=(i+1)/54
    const col=tint(0x86837a,r(.86,1.07))
    f.face(at(0,a),at(1,a),at(1,b),at(0,b),M.metal,col,[.81,.92,.89,.94])
    f.face(at(1,a),at(1,a,-.002),at(1,b,-.002),at(1,b),M.metal,0x71533e,.83)
  }
  for(const v of [0,1]){
    f.face(at(0,v),at(1,v),at(1,v,.038),at(0,v,.037),M.metal,0x75675a,.87)
  }
  for(const [x,z] of [[.84,1.283],[1.928,2.97],[1.105,2.797]]){
    const point=(t,u,a)=>{
      const px=x+t*.111+u*.013
      return [px,y(px)+.017+a*.077,z+u*.057-.034*t]
    }
    for(const s of [-1,1]){
      f.face(point(-1,s,0),point(1,s,0),point(1,s,1),point(-1,s,1),M.concrete,0x84553f,.87)
      f.face(point(s,-1,0),point(s,1,0),point(s,1,1),point(s,-1,1),M.concrete,0x724e3e,.85)
    }
    f.face(point(-1,-1,1),point(1,-1,1),point(1,1,1),point(-1,1,1),M.concrete,0x926950,.91)
  }
}

function roof(f,l,b,d,r){
  const ridge=l+1.89
  for(const [side,edge,eave] of [[-1,l,5.664],[1,b,5.664]]){
    const outer=edge+(side===-1?-.398:.074),rise=6.214-eave,slope=rise/(ridge-edge)
    const y=x=>eave+(x-edge)*slope
    // Hidden gables at the back and just inside the detached street parapet.
    for(const z of [.225,d])f.face([edge,eave,z],[ridge,eave,z],[ridge,6.214,z],[ridge,6.214,z],M.brick,clay,.86)
    const over=d+.099
    const n=6
    for(let i=0;i<n;i++){
      const a=mix(.204,over,i/n),b=mix(.204,over,(i+1)/n),t=tint(0x57534d,r(.91,1.12))
      f.face([outer,y(outer),a],[outer,y(outer),b],[ridge,y(ridge),b],[ridge,y(ridge),a],
        M.roof,t,.98,[a/1.6,0,(b-a)/1.6,Math.abs(ridge-outer)/1.56])
    }
    for(const z of [.204,over]){
      f.face([outer,y(outer)-.091,z],[ridge,y(ridge)-.1,z],[ridge,y(ridge),z],[outer,y(outer),z],M.wood,0x5a4b3c,.83)
    }
    f.box(outer-.024*side,y(outer)-.043,(.204+over)*.5,.073,.123,over-.204,M.wood,0x594233,.78)
    f.w.detail(1,()=>{
      for(let j=.26;j<d-.111;j+=.467){
        f.bar([outer-.017*side,y(outer)-.087,j],[edge-.09*side,eave-.124,j],.051,M.wood,teak,4)
      }
    })
    f.w.detail(2,()=>{
      if(side===1)patch(f,y,r)
      // Crumbling mortar exposes the noses of the lowest tiles.
      for(let z=.24;z<over-.149;z+=.159){
        const end=outer+r(-.013,.014)
        const lip=end-.202*side
        const c=tint(0x544e45,r(.7,1.28)),p=(x,t)=>[x,y(x)-.012+.049*sin(t*PI),z+t*.151]
        for(let j=0;j<3;j++){
          const u=j/3,v=(j+1)/3
          f.face(p(end,u),p(end,v),p(lip,v),p(lip,u),M.concrete,c,.88)
        }
      }
    })
  }
  f.bar([ridge,6.215,.222],[ridge,6.215,d+.107],.073,M.roof,0x696159,7,.074,true)
  f.w.detail(2,()=>{
    for(let i=0;i<22;i++){
      const z=mix(.227,d+.07,i/22),c=tint(0x615b51,r(.81,1.12)),height=r(.115,.135)
      // Bury the two skirt edges in the tile beds on the unequal pitches.
      const p=(u,h)=>[ridge+.098*cos(u*PI),6.181+(height+.022-.023*h)*sin(u*PI),z+h*.241]
      for(let j=0;j<5;j++){
        const a=j/5,b=(j+1)/5
        f.face(p(a,0),p(b,0),p(b,1),p(a,1),M.roof,c,.91)
      }
    }
  })
}

// The lane-side service runs turn the corner under a porcelain stand-off.
// Tie the first run back to the small loop beside the front transom.
function returnLines(f,l,d){
  const g=f.child(l,0,0,PI/2)
  for(const x of [-.126,-2.286,-d+.174]){
    g.bar([x,5.297,.004],[x,5.297,-.175],.022,M.metal,0x5e4b38,5)
    g.bar([x,5.272,-.158],[x,5.419,-.158],.028,M.plain,0x99795f,5,.026,'end')
  }
  for(const [j,h] of [5.318,5.372].entries()){
    const z=-.158-.013*j
    g.wire([-.126,h,z],[-2.286,h,z],.073+.098*j,.008,coal,6)
    g.wire([-2.286,h,z],[-d+.174,h,z],.148+.087*j,.009,coal,7)
    const corner=[l-.054,h+.266,-.107]
    f.wire([l+.148,5.872+.054*j,-.191],corner,.037,.01,coal,3)
    f.wire(corner,[l+z,h,.126],.026,.009,coal,4)
  }
  g.box(-2.287,4.721,-.052,.231,.324,.104,M.metal,0x736c5c,.78,1)
  g.panel(-2.286,4.71,-.106,.184,.232,M.metal,0x534b3c,.86)
  g.panel(-2.288,4.778,-.108,.116,.046,M.glass,0x2b393b)
  g.bar([-2.291,5.274,-.136],[-2.286,4.862,-.067],.013,M.metal,0x544e43,4)
  g.bar([-2.261,4.56,-.063],[-2.257,3.033,-.056],.01,M.metal,0x41372e,4)
}
function circuit(f,l,b,r){
  const h=5.85
  const g=f.child(l+.148,h,-.087)
  for(const x of [0,b-l-.32]){
    g.bar([x,0,.106],[x,0,-.126],.037,M.metal,0x544942,4)
    g.bar([x,-.053,-.11],[x,.154,-.11],.032,M.tile,0x968564,5)
  }
  for(let j=0;j<4;j++){
    const y=.039*j
    g.wire([0,y,-.11],[b-l-.32,y,-.1],r(.1,.45),.008+r(.001,.008),coal,9)
  }
  g.w.detail(2,()=>{
    for(let i=0;i<2;i++){
      const point=t=>[.041+(.131+.009*i)*sin(t),-.08+.149*cos(t),-.11-i*.017]
      for(let j=0;j<14;j++)g.bar(point(j*TAU/14),point((j+1)*TAU/14),.009,M.plain,coal,3)
    }
  })
}

// 2009 reference. Tall front fire wall, narrow upper openings. Roof and
// household openings beyond the visible two faces are interpretive.
export function upper(f,l,b,d,seed){
  const r=rng(seed^93320)
  upperWall(f,l,b,[[l+1.245,.872,'sheet'],[b-1.37,.852,'fan']],r,0)
  upperWall(f.child(l,0,0,PI/2),-d,0,[[-3.478,1.104,'towel'],[-1.072,.806,'closed']],r,1)
  upperWall(f.child(0,0,d,PI),-b,-l,[[-1.449,.961,'closed'],[.514,.895,'closed']],r,2)
  upperWall(f.child(b,0,0,-PI/2),0,d,[[3.729,.854,'closed']],r,3)
  parapet(f,l,b)
  roof(f,l,b,d,r)
  f.w.detail(1,()=>circuit(f,l,b,r))
  f.w.detail(2,()=>returnLines(f,l,d))
}
