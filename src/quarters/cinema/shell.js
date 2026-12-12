import { M, PI, TAU, sin, cos, abs, mix, tint } from '../../math.js'

const soot=0x2a2521,brick=0x746d63,plaster=0x9e907b,timber=0x5b4232

// A tide line broken up by successive repairs and by splashing at the pipes.
function damp(f,l,h,y,r,near=false){
  const z=-.0027,n=Math.ceil((h-l)/(near?.036:.106))
  const phase=r(.1,6),col=near?0x776c59:0x655e50
  const top=t=>y+.073*sin(t*5.2+phase)+.03*sin(11.15*t+3.4)+.012*sin(28*t)
  let x=l,a=top(x),b=a*.64,v=.91
  for(let j=1;j<=n;j++){
    const q=mix(l,h,(j===n?j:j+r(-.27,.27))/n),d=top(q)+r(-.019,.018)
    const k=.64*d+.012*cos(46*q),t=r(.87,.99)
    // Continuous plaster coordinates are essential here. Mapping every
    // narrow strip separately would reflect the same grain at each seam.
    const uv=(i,j,m,n)=>[x/3.5,i/3.5,q/3.5,j/3.5,q/3.5,m/3.5,x/3.5,n/3.5]
    f.face([x,-.037,z],[q,-.037,z],[q,k,z],[x,b,z],M.peel,col,[.47,.47,t*.85,v*.85],uv(-.037,-.037,k,b))
    f.face([x,b,z],[q,k,z],[q,d,z],[x,a,z],M.peel,col,[v*.85,t*.85,t*1.16,v*1.16],uv(b,k,d,a))
    if(near)f.w.detail(2,()=>{
      for(let i=0;i<3;i++){
        const dx=(q-x)*r(.13,.57),u=r(x,q-dx)
        const p=mix(a,d,(u-x)/(q-x))+r(-.033,.027),b=p+r(.005,.032)
        f.face([u,p,z-.0014],[u+dx,p-.003,z-.0014],[u+dx*.86,b-.002,z-.0014],[u+dx*.09,b,z-.0014],
          M.render,i===2?0x9b876e:0x706550,[.75,.83,.98,.99])
      }
    })
    if(near&&j%4===0){
      const dy=r(.031,.099)
      f.face([x,d-dy,z-.002],[q,d-dy,z-.002],[q-.008,d-.007,z-.002],[x+.002,d-.009,z-.002],
        M.peel,0x67604b,[.73,.78,.86,.91])
    }
    x=q;a=d;b=k;v=t
  }
}

// Timber framed casements on the street gable. One frame has swung out,
// while the second has an opaque lower pane repaired with packing paper.
function windowBay(f,span,h,mode,r){
  const a=span/2,L=-h/2,T=h/2
  const paint=mode===2?0x68644e:0x77543a
  f.panel(0,0,-.006,span+.136,h+.186,M.wood,timber,.81)
  f.panel(0,0,-.012,span,h,M.plain,mode===1?0x231e17:0x292627,[.81,.7,.55,.6])
  f.box(0,L-.05,mode?-.054:-.037,span+.271,.106,mode?.151:.118,M.concrete,0x8e7d66,.92,1)
  f.box(0,T+.039,-.03,span+.212,.082,.105,M.brick,0x645748,.91,1)
  for(const s of [-1,1]){
    f.box(s*(a+.026),.01,-.032,.061,h+.034,.073,M.wood,paint,.86,1)
    const opening=mode===2?(s===1?1.314:1.18):0
    const g=f.child(s*a,0,-.058,-s*opening).child(-s*a*.5,0,0)
    const glass=mode===2?0x4e524d:mode===1?0x535351:0x414743
    g.box(0,0,0,a-.008,h-.012,.038,M.wood,paint,.91)
    g.panel(0,0,-.022,a-.089,h-.109,M.glass,glass,[.88,.86,.66,.61])
    for(const d of [-.139,.188])g.panel(0,h*d,-.026,a-.053,.042,M.wood,paint)
    if(opening){
      g.panel(0,0,.022,a-.089,h-.109,M.glass,0x39413c)
      for(const d of [-.139,.188])g.panel(0,h*d,.026,a-.05,.04,M.wood,paint)
    }
    if(mode===1){
      const b=a*.5-.047,v=h*.165
      g.face([-b,L+.055,-.027],[b,L+.055,-.027],[b,v-s*.016,-.027],[-b,v,-.027],M.cloth,
        s>0?0xc7b899:0xb7a984,[.71,.77,.95,.91])
    }
    if(!mode)continue
    f.w.detail(2,()=>{
      for(const y of [-.38,.381]){
        g.box(s*(a*.5-.01),y,-.021,.052,.075,.019,M.metal,0x4b3726,.9,1)
        g.panel(s*(a*.5-.028),y,-.033,.011,.012,M.glass,0x9c8c69)
      }
      const x=-s*(a*.5-.025)
      g.panel(x,-.031,-.026,.038,.082,M.metal,0x614538)
      g.bar([x,-.004,-.031],[x,-.071,-.059],.009,M.metal,0x817057,4)
      if(mode===1){
        for(let j=0;j<3;j++){
          const t=(j-1)*a*.29+r(-.027,.027)
          g.face([t,.156,-.03],[t+.037,.148,-.03],[t+.042,.241,-.03],[t+.012,.25,-.03],M.cloth,0xa18a64)
        }
        for(let j=0;j<4;j++){
          const t=(j-1.5)*a*.185+r(-.026,.026)
          g.panel(t,r(-.383,.12),-.029,.003,r(.032,.134),M.cloth,0x816d57)
        }
      }
      for(let j=0;j<13;j++){
        const x=(j%2?-1:1)*(a*.5-r(.01,.032)),v=mix(L+.061,T-.087,(j+r(-.37,.37))/12)
        g.panel(x,v,-.021,r(.004,.012),r(.016,.082),M.wood,0x997756)
      }
    })
  }
  if(mode===2)f.w.detail(1,()=>{
    for(let j=-4;j<=4;j++)f.bar([j*.107,L,-.03],[j*.107,T,-.03],.008,M.metal,0x383631,4)
    f.wire([-.47,T-.085,-.042],[.47,T-.116,-.042],.058,.005,0xb29c72,5)
    for(let i=0;i<5;i++){
      const x=-.36+i*.137,t=(x+.47)/.94,y=T-.085-.031*t-.232*t*(1-t)
      f.box(x,y,-.048,.014,.079,.022,M.wood,0xc18d4a,.86,1)
    }
  })
}

// The street is facing the triangular end of this house. Shallow bowed
// channels run downhill on either side, perpendicular to the street view.
function roof(f,width,depth,wall,eave,ridge,top,r){
  const a=width*.5-.023,near=-.075,far=depth-.018
  const y=x=>eave+(top-eave)*(1-abs(x-ridge)/(wall-Math.sign(x-ridge)*ridge))
  for(const [g,k] of [[f,ridge],[f.child(0,0,depth-.112,PI),-ridge]]){
    for(const s of [-1,1]){
      const x=wall*s
      g.face([x,eave,0],[k,eave,0],[k,top,0],[k,top,0],M.brick,brick,.88,
        [x/2.45,eave/2.45,k/2.45,eave/2.45,k/2.45,top/2.45,k/2.45,top/2.45])
      g.bar([x,eave-.018,-.015],[k,top-.015,-.015],.066,M.wood,timber,4)
    }
    if(g!==f){
      g.panel(k,eave+.315,-.003,.497,.173,M.mesh,soot)
      for(let j=-2;j<=2;j++)g.panel(k+.09*j,eave+.314,-.006,.038,.181,M.brick,0x605d50)
    }
  }
  for(const s of [-1,1]){
    const x=a*s,v=y(x),n=Math.round((far-near)/.163)
    const c=s>0?0x535251:0x514c45
    f.face([x,v,near],[x,v,far],[ridge,top,far],[ridge,top,near],M.roof,c,[.81,.87,.92,.93],
      [.05,0,n*.1,(a-ridge*s)/1.53])
    f.face([x,v-.066,near],[x,v-.066,far],[x,v,far],[x,v,near],M.wood,timber)
    for(const z of [near,far])
      f.face([x,v-.067,z],[ridge,top-.067,z],[ridge,top,z],[x,v,z],M.roof,0x484339)
    f.w.detail(2,()=>{
      for(let j=0;j<n;j++){
        const k=(j+.5)/n,u=mix(near,far,k)
        const rise=r(.028,.061),w=r(.044,.061),edge=x-s*r(-.016,.044)
        const tone=tint(c,r(.81,1.27))
        const cap=(t,p)=>[p,y(p)+rise*cos(t*PI*.5)+.003,u+t*w]
        for(let i=0;i<3;i++){
          const l=2*i/3-1,h=2*(i+1)/3-1
          f.face(cap(l,edge),cap(h,edge),cap(h,ridge),cap(l,ridge),M.roof,tone,i===1?1:.86,[.01,0,.028,1.56])
        }
        f.face(cap(-1,edge),cap(1,edge),cap(.333,edge),cap(-.333,edge),M.roof,tint(tone,.7))
        if(j%3===0)f.box(x-s*.063,v-.088,u,.116,.074,.082,M.wood,timber,.85)
      }
    })
  }
  f.bar([ridge,top+.038,near-.013],[ridge,top+.038,far],.105,M.roof,0x635746,8,.103,true)
  // End-wall brick coping. It steps down at the corners rather than
  // continuing as a new, symmetrical timber verge around the front.
  for(const s of [-1,1]){
    const end=s*(wall-.14)
    const p=(x,t,z)=>[x,y(x)+t,z]
    const line=(u,v)=>[u,y(u)+v,-.125]
    f.face(line(ridge,-.108),line(end,-.108),line(end,.163),line(ridge,.163),M.brick,0x776e60,.92)
    f.face(p(ridge,-.108,.139),p(end,-.108,.139),p(end,.163,.139),p(ridge,.163,.139),M.brick,brick)
    f.face(p(end,-.108,-.125),p(end,-.108,.139),p(end,.163,.139),p(end,.163,-.125),M.brick,brick)
    f.face(p(ridge,.163,-.125),p(end,.163,-.125),p(end,.163,.139),p(ridge,.163,.139),M.concrete,0x6b6455)
    f.face(p(ridge,-.108,-.125),p(end,-.108,-.125),p(end,-.108,.139),p(ridge,-.108,.139),M.brick,0x60513f)
    f.w.detail(1,()=>{
      let x=ridge
      const n=s===1?11:9
      for(let j=1;j<=n;j++){
        const u=x+s*.003,b=mix(ridge,end+s*.021,(j===n?j:j+r(-.12,.13))/n),v=r(.188,.224)
        const c=tint(0x766d5e,r(.81,1.14))
        f.face(p(u,.141,-.156),p(b,.141,-.156),p(b,v,-.156),p(u,v,-.156),M.concrete,c)
        f.face(p(u,v,-.156),p(b,v,-.156),p(b,v,.144),p(u,v,.144),M.stone,c)
        for(const k of [u,b])f.face(p(k,.141,-.156),p(k,.141,.144),p(k,v,.144),p(k,v,-.156),M.concrete,c,.8)
        f.face(p(u,.141,.144),p(b,.141,.144),p(b,v,.144),p(u,v,.144),M.brick,c)
        x=b
      }
    })
  }
}

function leads(f,w,r){
  const ends=[-w+.12,w-.112],oxide=0x4e3b2e
  for(const [idx,x] of ends.entries()){
    const y=idx?3.426:3.36
    f.bar([x,y,0],[x,y,-.175],.029,M.metal,oxide,5)
    f.bar([x,y-.042,-.156],[x,y+.046,-.156],.046,M.tile,0x938569,5,.046,true)
  }
  for(let i=0;i<4;i++){
    const z=-.14-i*.009
    f.w.detail(i<=1?1:2,()=>f.wire([ends[0],3.353+.006*i,z],[ends[1],3.41+.007*i,z],r(.123,.43),r(.006,.014),i===3?0x66534a:0x282627,10))
  }
  const cx=ends[1]-.107,cy=3.25
  f.w.detail(2,()=>{
    for(let j=0;j<3;j++){
      const p=t=>[cx+.196*cos(t+j*.08),cy+(.22+j*.014)*sin(t),-.185-.011*j]
      for(let i=0;i<11;i++)f.bar(p(TAU*i/11),p(TAU*(i+1)/11),.009,M.plain,0x342f28,3)
    }
    f.bar([cx+.094,3.433,-.164],[cx+.086,3.485,-.217],.012,M.metal,oxide,4)
    f.bar([cx,3.021,-.19],[cx-.02,2.742,-.076],.012,M.plain,0x342f28,3)
  })
}

export function shell(f,width,depth,r){
  const a=width/2-.105,d=depth-.112,eave=5.48,ridge=-.124,top=6.39
  const storey=2.788,left=-1.923,right=.609,back=.77
  f.box(0,-1.217,d*.5,2*a,2.676,d,M.block,0x746955,[.59,.57,.87,.84])
  f.box(0,(.121+storey)/2,(back+d)/2,2*a,storey-.121,d-back,M.brick,0x796850,[.56,.61,.84,.77],6)
  for(const [l,h] of [[-a,left],[right,a]]){
    f.box((l+h)/2,(storey+.121)/2,back/2,h-l,storey-.121,back,M.peel,plaster,[.57,.66,.91,.84],7)
    f.w.detail(1,()=>damp(f,l,h,.337,r,true))
  }
  f.box((left+right)/2,(2.31+storey)/2,back/2,right-left,storey-2.31,back,M.peel,plaster,.83,11)
  f.box(0,(storey+eave)/2,d/2,2*a,eave-storey,d,M.brick,brick,[.81,.78,.94,.86],6)
  for(const y of [2.821,3.53])f.box(0,y,.002,2*a+.109,.121,.137,M.brick,0x675d51,.88,1)
  for(const x of [-a+.067,a-.067])f.box(x,4.368,-.01,.14,2.064,.129,M.brick,tint(brick,.85),.94,1)
  f.box(.039,4.784,-.01,.132,2.971,.138,M.brick,tint(brick,.85),.94,1)
  windowBay(f.child(-1.063,4.38,0),.976,1.353,1,r)
  windowBay(f.child(1.118,4.336,0),1.041,1.286,2,r)
  f.w.detail(1,()=>leads(f,a,r))
  roof(f,width,depth,a,eave,ridge,top,r)
  for(const s of [-1,1]){
    const g=f.child(s*a,0,d/2,-s*PI/2)
    g.panel(0,storey,-.003,d,.133,M.wood,timber,.94)
    f.w.detail(1,()=>{
      f.w.detail(2,()=>damp(g,-d*.5,d*.5,.633,r))
      for(let j=0;j<2;j++)windowBay(g.child(s*(j?.982:-1.216),4.242,0),.86,1.12,0,r)
      g.box(s*.89,1.842,-.003,1.19,.62,.016,M.concrete,0x695a48,.91,1)
      g.panel(s*.89,1.842,-.014,1.056,.493,M.mesh,0x33322a)
      for(let j=-3;j<=3;j++)g.box(s*.89+.145*j,1.842,-.017,.023,.518,.019,M.metal,0x705442,.92,1)
    })
  }
  const g=f.child(0,0,d,PI)
  g.panel(0,storey,-.003,a*2,.154,M.brick,0x625847)
  g.panel(-1.043,1.19,-.003,1.11,2.22,M.wood,0x4d372c)
  g.panel(-1.043,1.19,-.006,1.004,2.08,M.plank,0x715039,[.47,.59,.83,.72])
  for(let s of [-1,1])windowBay(g.child(s*1.02,4.22,0),1.16,1.151,0,r)
  f.w.detail(1,()=>{
    for(const y of [.305,1.058,2.105])g.box(-1.043,y,-.018,1.006,.114,.029,M.wood,timber,.86,1)
    g.panel(-.66,1.043,-.036,.169,.055,M.metal,0x342f28)
    f.w.detail(2,()=>{
      damp(g,-a,-1.61,.505,r)
      damp(g,-.474,a,.376,r)
    })
    const x=a-.16
    g.bar([x,-.1,-.05],[x,eave,-.05],.039,M.metal,0x817965,7)
    for(const y of [.35,1.521,3.284,4.998]){
      g.bar([x,y,-.05],[x,y+.053,-.05],.049,M.metal,0x69503c,7)
      g.panel(x,y+.026,-.084,.151,.035,M.metal,0x5a493a)
    }
  })
}
