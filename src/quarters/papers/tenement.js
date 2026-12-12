import { M, PI, sin, cos, tint, mix } from '../../math.js'

const frame=0x514434,wall=0x82786c,oxide=0x665042,steel=0x817966
const beam=0x443933
function windowBay(g,x,y,w,h,r,style){
  const left=x-w/2,right=x+w/2,top=y+h/2,bottom=y-h/2
  const stain=style===2?0x45574f:0x76583f
  g.panel(x,y,-.004,w+.085,h+.095,M.block,0x27241f,.74)
  g.panel(x,y,-.007,w,h,style===1?M.night:M.glass,style===1?0x6a5b43:0x39403d,[.93,.92,.61,.52])
  g.box(x,bottom-.085,-.063,w+.215,.106,.162,M.concrete,0x776d5e,.89,1)
  g.box(x,top+.106,-.027,w+.26,.115,.085,M.concrete,0x8e816f,.92,1)
  for(const s of [-1,1]){
    g.panel(x+s*w*.492,y,-.03,.044,h+.05,M.wood,stain)
    g.panel(x,y+s*h*.49,-.031,w,.051,M.wood,stain)
  }
  g.panel(x,top-h*.24,-.039,w,.06,M.wood,frame)
  // Keep a solid mullion at distance so the glazing and cross rail stay tied in.
  g.box(x,y,-.026,.045,h+.066,.079,M.wood,stain,.92,7)
  g.w.detail(1,()=>{
    const split=top-h*.24
    for(const u of [left,right])g.box(u,y,-.026,.045,h+.066,.079,M.wood,stain,.92,7)
    for(const v of [bottom,split,top])g.box(x,v,-.036,w+.085,.054,.088,M.wood,stain,.97,1)
    if(style===0||style===1){
      // Cotton pinned inside the closed pane, sheltered from street gusts.
      const n=13
      for(let i=0;i<n;i++){
        const p=(k,t)=>[left+.017+(w-.042)*k/n+.009*sin(2.5*k)*t,
          bottom+.061+.023*cos(1.91*k)+t*(.65*h-.011*k/n),-.019-.008*sin(3.52*k)]
        const a=.78+.195*cos(3.52*i),b=.78+.195*cos(3.52*(i+1))
        g.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.cloth,style?0x9a845e:0xb5ad95,
          [a,b,b*.74,a*.74],[i/n,0,1/n,1])
      }
    }else{
      for(const i of [-1,1])g.panel(x+i*w*.236,y-h*.122,-.026,.027,h*.74,M.wood,frame)
      g.panel(x,y+h*.023,-.029,w,.032,M.wood,stain)
    }
    if(style===2){
      g.panel(x+w*.25,bottom+h*.378,-.035,w*.458,h*.727,M.wood,0x191916,.53)
      g.panel(x+w*.25,bottom+h*.743,-.038,w*.458,.022,M.wood,0x312c28,.62)

      // A mismatched casement opens over the street, hinged at the outside jamb.
      const pane=g.child(right,bottom,-.074,-.99),bw=w*.48,bh=h*.748
      pane.box(-bw/2,bh/2,0,bw-.012,bh-.021,.027,M.glass,0x4e5750,.75,1)
      for(const u of [-bw,0])pane.box(u,bh/2,0,.051,bh,.057,M.wood,stain,.96,4)
      for(const v of [0,bh*.52,bh])pane.box(-bw/2,v,0,bw,.046,.056,M.wood,stain)
      for(const v of [.1,bh-.1])g.bar([right,v+bottom,-.068],[right,v+bottom+.07,-.068],.017,M.metal,oxide,4)
    }
    for(const end of [-1,1]){
      const u=x+(w*.47+.025)*end
      for(let j=0;j<5;j++){
        const a=u+(j-2)*.036+r(-.004,.004),len=r(.075,.368)
        g.face([a,bottom-.14,-.009],[a+r(.009,.027),bottom-.14,-.009],
          [a+.015,bottom-len-.11,-.009],[a+.006,bottom-len-.114,-.009],M.brick,0x655d51,[.61,.67,1,1])
      }
    }
  })
}
function backAndSides(f,w,d,r){
  const a=w*.5,back=f.child(0,0,d,PI)
  windowBay(back,-.931,4.405,1.172,1.485,r,1)
  windowBay(back,.945,4.471,.892,1.32,r,3)
  windowBay(back,-1.11,1.7,.87,.8,r,3)
  back.box(.796,1.098,-.019,1.142,2.21,.057,M.plank,frame,.85,5)
  back.panel(.793,1.085,-.055,.984,2.017,M.plank,0x665239,[.61,.56,.86,.91])
  back.box(.792,.049,-.054,1.235,.133,.143,M.stone,0x756657,.88,5)
  back.box(.789,2.255,-.058,1.269,.102,.143,M.concrete,0x807161,.95,1)
  for(const s of [-1,1]){
    const side=f.child(s*a,0,d/2,-s*PI/2)
    windowBay(side,-s*d*.201,4.28,.804,1.107,r,3)
    side.box(d*.232,1.891,-.001,.705,.449,.024,M.block,0x3b3b34,.56,1)
    side.panel(d*.232,1.891,-.015,.658,.386,M.grate,0x626051,.77)
    side.box(0,2.977,-.013,d-.047,.116,.043,M.concrete,0x736859,.81,1)
    f.w.detail(1,()=>{
      side.panel(0,.385,-.002,d,.778,M.peel,0x565347,[.52,.58,.88,.81])
      // The repair runs follow the damp band and break into islands above it.
      const contour=t=>.82+.17*sin(t*9.17)+.14*sin(t*27.3)+.053*cos(t*129)
      for(let i=0;i<42;i++){
        const p=(j,t)=>[(j/42-.5)*d,.528+contour(j/42)*t,-.005]
        side.face(p(i,0),p(i+1,0),p(i+1,.6),p(i,.6),M.peel,tint(0x635d50,r(.9,1.05)),[.731,.79,.98,.97])
      }
      const u=-1.844
      side.bar([u,-.05,-.063],[u,5.842,-.063],.047,M.metal,0x857963,6)
      for(const v of [.55,2.761,4.1,5.571]){
        side.box(u,v,-.038,.155,.044,.092,M.metal,oxide,.81,5)
        side.bar([u,v-.021,-.064],[u,v+.051,-.064],.053,M.metal,steel,6)
      }
      side.bar([u,.575,-.061],[d*.487,.732,-.061],.03,M.metal,0x999284,5)
      // Supply and downpipe returns penetrate the wall behind the collars.
      side.bar([u,5.843,-.063],[u,5.853,.028],.048,M.metal,steel,6)
      side.bar([d*.487,.732,-.061],[d*.487,.732,.017],.032,M.metal,0x918777,5)
      side.bar([d*.487,.732,-.03],[d*.487,.732,.002],.047,M.metal,oxide,5)
      side.bar([u-.015,.575,-.062],[u+.083,.578,-.062],.042,M.metal,oxide,6)
      side.w.detail(2,()=>{
        for(let k=0;k<8;k++){
          const z=u-.069+.019*k
          const h=.526-.041*cos(k*.91)-.031*sin(k*1.28)
          side.face([z,.113,-.008],[z+.018,.082,-.008],[z+.017,h,-.009],
            [z-.001,h-.032,-.009],M.peel,tint(0x4f4938,.87+.09*cos(k)),[.79,.71,.96,.86])
        }
      })
      for(const q of [-.87,.85,2.047]){
        side.box(q,.575+.157*(q-u)/(d*.487-u),-.041,.035,.086,.119,M.metal,oxide,.91,1)
      }
      for(let v=0;v<5;v++){
        const x=1.42+.142*v
        side.panel(x,5.24,-.002,.065,.216,M.plain,0x211d1b)
      }
    })
  }
  f.w.detail(1,()=>{
    // Flaked limewash under the alley window. Adjacent strips share the
    // same irregular edge and UV interval, including the higher seepage.
    const edge=u=>.47+.13*sin(11.7*u)+.094*sin(29*u)+.031*cos(123*u)+.18*(u<.1?1:0)
    for(const [x,end] of [[-a,.171],[1.425,a]]){
      const n=Math.ceil((end-x)*16)
      const p=(k,v)=>{
        const u=mix(x,end,k/n)
        return [u,v*edge(u)-.012,-.005]
      }
      for(let j=0;j<n;j++){
        const l=p(j,1),b=p(j+1,1)
        back.face(p(j,0),p(j+1,0),b,l,M.peel,0x605549,[.56,.57,.89,.91],
          [l[0]/3,0,b[0]/3,0,b[0]/3,b[1]/3,l[0]/3,l[1]/3])
      }
    }
    back.panel(.8,1.087,-.063,.031,2.019,M.wood,frame)
    for(let j=0;j<2;j++)back.box(.798,.424+j*1.491,-.066,1.007,.101,.042,M.wood,beam,.91,1)
    back.box(.886,1.033,-.085,.111,.163,.065,M.metal,oxide,.94,1)
    back.box(0,3.063,-.033,w-.045,.12,.099,M.brick,wall,.82,1)
    for(let i=0;i<5;i++){
      const u=-1.41+i*.148
      back.bar([u,1.286,-.051],[u,2.115,-.051],.011,M.metal,oxide,4)
    }
    for(let i=0;i<3;i++)back.wire([-a+.1,2.974,-.074-i*.02],[a-.105,3.047,-.074-i*.02],.18+.029*i,.008,0x39342e,6)
    for(const sign of [-1,1])back.box(sign*(a-.107),3.008,-.052,.05,.125,.151,M.metal,oxide,.86,1)
  })
}

function roof(f,w,d,r){
  const edge=5.863,ridge=6.769,peak=d*.452,eave=-.369,far=d+.143,a=w*.5
  const top=z=>z<peak?mix(edge,ridge,z/peak):mix(ridge,edge,(z-peak)/(d-peak))
  const e=top(eave)
  for(const s of [-1,1]){
    const x=s*a
    f.face([x,edge,0],[x,edge,d],[x,ridge,peak],[x,ridge,peak],M.brick,wall,.89,[0,0,d/2.45,0,peak/2.45,.37,peak/2.45,.37])
    f.face([x,e-.082,eave],[x,edge-.082,-.002],[x,edge,-.002],[x,e,eave],M.wood,beam,.86)
  }
  for(const [start,end] of [[eave,peak],[peak,far]]){
    const n=7
    for(let i=0;i<n;i++){
      const x=(i/n-.5)*w,l=x+w/n,patch=i===5&&start===eave
      f.face([x,top(start),start],[l,top(start),start],[l,top(end),end],[x,top(end),end],patch?M.metal:M.roof,
        patch?0x857c68:tint(0x5c554b,r(.86,1.15)),.93,[x/1.58,start/1.58,w/n/1.58,(end-start)/1.58])
    }
  }
  // The cap overlaps both sloping faces, even without the near roof battens.
  f.box(0,ridge+.021,peak,w+.026,.143,.227,M.roof,0x6e655a,1,4)
  f.box(0,e-.066,eave+.043,w+.013,.132,.129,M.wood,beam,.86,1)
  f.face([-a,edge-.047,d],[a,edge-.047,d],[a,top(far)-.046,far],[-a,top(far)-.046,far],M.plank,beam,.62)
  for(const x of [-a,a])f.face([x,edge-.047,d],[x,top(far)-.046,far],[x,top(far),far],[x,edge,d],M.wood,beam,.68)
  f.box(0,top(far)-.041,far-.045,w+.015,.092,.113,M.wood,beam,.81,1)
  f.face([-a,e-.058,eave],[a,e-.058,eave],[a,edge-.059,0],[-a,edge-.059,0],M.plank,beam,.68)
  f.w.detail(1,()=>{
    // A short piece of corrugated sheet straddles a missing group of tiles
    // on the yard side. Turned-down edges and old cover bricks hold it flat.
    const repair=(i,k)=>{
      const z=3.083+1.359*k+.009*sin(2.1*i)
      return [i*.066-1.23,top(z)+.007+(i%2)*.019,z]
    }
    for(let i=0;i<15;i++){
      const a=repair(i,0),b=repair(i+1,0),c=repair(i+1,1),e=repair(i,1)
      const col=tint(i>11?0x7e6754:0x777162,.93+.09*sin(i*3.14+.62))
      f.face(a,b,c,e,M.metal,col,[.83,.89,.95,.93])
      f.face([c[0],c[1]-.031,c[2]],[e[0],e[1]-.031,e[2]],e,c,M.metal,oxide,.76)
    }
    for(const i of [0,15]){
      const a=repair(i,0),b=repair(i,1)
      f.face([a[0],a[1]-.032,a[2]],[b[0],b[1]-.032,b[2]],b,a,M.metal,oxide)
    }
    for(const [x,z] of [[-1.02,3.34],[-.442,4.2]]){
      const p=(u,v,t)=>[x+u,top(z+v)+t,z+v]
      const a=.109,b=.057
      f.face(p(-a,-b,.083),p(a,-b,.083),p(a,b,.083),p(-a,b,.083),M.brick,0x845643)
      for(const s of [-1,1]){
        f.face(p(s*a,-b,.02),p(s*a,b,.02),p(s*a,b,.083),p(s*a,-b,.083),M.brick,0x634633)
        f.face(p(-a,s*b,.02),p(a,s*b,.02),p(a,s*b,.083),p(-a,s*b,.083),M.brick,0x704933)
      }
    }
    for(let j=0;j<26;j++){
      const x=(j/26-.5)*w,z=eave+r(-.043,-.025)
      const h=e-.019+r(-.011,.008),rise=r(.026,.044),col=tint(0x726c5b,r(.74,1.06))
      const p=(u,v,t)=>[x+.002+(w/26-.004)*u,h+rise*sin(PI*u)+.037*v+t,z+.118*v]
      for(let k=0;k<3;k++){
        const u=k/3,v=u+1/3
        f.face(p(u,0,0),p(v,0,0),p(v,1,0),p(u,1,0),M.stone,col,.93)
        f.face(p(u,0,-.014),p(v,0,-.014),p(v,0,0),p(u,0,0),M.stone,tint(col,.82))
      }
    }
    for(let i=0;i<10;i++){
      const u=(i-4.5)*w*.0987
      f.bar([u,edge-.124,.01],[u,e-.104,eave],.056,M.wood,0x564631,4)
    }
    for(let i=0;i<4;i++){
      const u=w*(5/7-.5)+(i+.49)*w/28
      f.bar([u,e+.003,eave],[u,ridge+.008,peak],.012,M.metal,0x645742,4)
    }
    f.w.detail(2,()=>{
      for(let k=0;k<31;k++){
        const x=.894+k*.017,z=.042+1.29*(1+sin(11.2*k))
        const p=(u,t)=>[x+u,top(z+t)+.002,z+t]
        f.face(p(-.004,0),p(.007,.019),p(.004,.075+.052*sin(k*5.5)),p(.001,.078),
          M.metal,tint(0x714936,.81+.22*cos(k*.622)),[.98,.91,.75,.65])
      }
    })
    for(let i=0;i<11;i++){
      const x=(i/11-.5)*w
      f.box(x+w/22,ridge+.099,peak+r(-.012,.009),w/11-.009,r(.033,.069),.17,M.stone,tint(0x686257,r(.8,1.09)),.87,4)
    }
  })
}

function canopy(f,w,r){
  const n=27
  const point=(i,t)=>{
    const u=i/n,drop=.049*sin(u*PI)+.028*sin(u*PI*3)+.007*cos(i*2.654)
    return [(u-.5)*w,2.986-.367*t-drop*t-.069*sin(t*PI)*(.79+.27*cos(i*1.46)),-.029-.845*t+.013*t*cos(i*.9)]
  }
  const hem=(i,t)=>{
    const p=point(i,1)
    return [p[0],p[1]-t*(.097+.018*sin(i*.71)+.015*cos(i*.39)),p[2]-.022*t*cos(i*.82)]
  }
  for(let i=0;i<n;i++){
    const col=tint(i===3||i===19?0x535854:0x475c66,r(.86,1.141))
    f.face(point(i,1),point(i+1,1),point(i+1,.46),point(i,.46),M.cloth,col,[.91,.93,.73,.69])
    f.face(point(i,.46),point(i+1,.46),point(i+1,0),point(i,0),M.cloth,col,[.71,.75,.57,.49])
    f.face(hem(i,1),hem(i+1,1),hem(i+1,0),hem(i,0),M.cloth,tint(col,1.07),[.83,.88,.97,.88])
    f.w.detail(1,()=>{
      const p=(j,t)=>{const v=hem(j,t);v[2]-=.003;return v}
      f.face(p(i,1),p(i+1,1),p(i+1,.863),p(i,.863),M.cloth,tint(0xa6a28e,r(.67,1.08)))
      if(i%5===2){
        const k=point(i,1),l=point(i,.46),m=point(i,0)
        f.bar(k,l,.005,M.cloth,0x746e5c,3)
        f.bar(l,m,.005,M.cloth,0x736d62,3)
      }
    })
  }
  f.box(0,2.984,-.024,w,.061,.079,M.metal,oxide,.94,1)
  for(const i of [0,27]){
    const edge=point(i,1),x=edge[0]*.943,p=[edge[0],edge[1]-.032,edge[2]+.054]
    f.bar([x,2.94,-.037],p,.019,M.metal,steel,4)
    f.bar([x,2.281,-.036],p,.014,M.metal,oxide,4)
    f.box(x,2.293,-.036,.072,.139,.093,M.metal,oxide,.8,1)
  }
  f.w.detail(1,()=>{
    for(let j=0;j<2;j++){
      const p=k=>{const pt=point(k,1);pt[1]-=.038;pt[2]+=.049;return pt}
      f.bar(p(j?13:0),p(j?27:13),.019,M.metal,0x585447,5)
    }
  })
}
export function tenement(f,width,depth,r){
  const w=width-.314,d=depth-.187,a=w/2
  f.box(0,.297,(d+.636)*.5,w,5.234,d-.636,M.block,0x706654,[.58,.56,.79,.81],0)
  f.box(0,-1.113,.308,w-.006,2.416,.665,M.block,0x6d6050,[.52,.61,.81,.92],4)
  for(const s of [-1,1])f.box((a-.101)*s,1.368,.307,.206,2.622,.681,M.peel,0x8c7f6a,[.64,.59,.93,.87],4)
  f.box(0,4.374,d*.5,w+.006,2.978,d+.004,M.brick,wall,[.78,.81,.88,.84],0)
  f.box(0,.841,.683,w-.342,3.912,.251,M.plank,0x483a2e,.47,5)
  f.box(0,2.815,.19,w+.018,.38,.413,M.peel,0x817460,.81,1)
  f.floor(0,2.621,.33,w-.295,.602,M.wood,beam,.65)
  f.box(0,3.003,-.031,w+.064,.149,.151,M.brick,0x685e52,.83,1)
  f.box(0,3.587,-.014,w+.038,.089,.099,M.brick,0x73665a,.88,1)
  windowBay(f,-.899,4.415,.986,1.444,r,0)
  windowBay(f,.956,4.401,1.021,1.41,r,2)
  backAndSides(f,w+.006,d+.002,r)
  roof(f,w+.006,d+.002,r)
  canopy(f,width-.213,r)
  f.w.detail(1,()=>{
    for(let j=0;j<4;j++){
      const z=-.13-j*.018
      f.wire([-a+.027,3.441+j*.031,z],[a-.043,3.293+j*.068,z],r(.124,.247),.009+r(0,.005),0x302c27,9)
    }
    for(const s of [-1,1])f.box((a-.035)*s,3.391,-.081,.067,.264,.221,M.metal,oxide,.8,1)
  })
}
