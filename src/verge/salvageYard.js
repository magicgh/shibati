import {heelFace} from '../remnants/contact.js'
import {M,TAU,cos,sin,tint} from '../math.js'
import {body,foot,roundTop} from './salvageShapes.js'
import {bundle,upright} from './salvagePaper.js'
import {patch} from './salvageInk.js'

// Old wrappings folded over themselves rather than a regular pile of boxes.
// A central crease divides each scrap into two differently lit faces.
function wrappers(q,r,y,w,d,n,season){
  const paper=[0xb5a786,0x756143,0x85533b,0xa48762,0xa19069]
  const leaves=[0x817253,0x6d7544,0x7e854b,0x976739]
  for(let i=0;i<n;i++){
    const angle=i*2.39,x=sin(angle)*r(.08,.71)*w,z=cos(angle)*r(.1,.65)*d
    const p=q.child(x,y,z,r(-1.9,1.9)),a=r(.022,.039),b=r(.022,.045)
    const k=r(.01,.035)
    const left=[[-a,-.006,-b],[0,k*.54,-b*.73],[0,k,b*.69],[-a*.89,.004,b]]
    const right=[left[1],[a,.001,-b*.91],[a*.94,-.005,b*.42],left[2]]
    for(const s of [0,1]){
      const points=s?right:left
      if(i%4===2){
        const [m,c,uv]=patch(q,7,.142+s*.154,.13,.154,.31)
        p.face(...points,m,c,[.86,.84,.98,1],uv)
      }else{
        const tone=i%3===0?leaves[season]:paper[i%5]
        p.face(...points,M.cloth,tint(tone,r(.77,1.16)),s?.86:1.04)
      }
    }
  }
}
function splint(q,points,rad,col){
  for(let i=1;i<points.length;i++)q.bar(points[i-1],points[i],rad,M.wood,col,4,rad,false,.89)
}

// The broom is stored inside a basket. Its bristles hit the basket floor.
// The scatter of split bamboo is widest at the sweeping edge, below the ties.
function broom(q,r,low){
  const cane=0xa5824d
  const axis=t=>low?[.043*t,.284+.154*t,.028*t]:[.221*t,.284+.73*t,.105*t]
  q.bar(axis(0),axis(1),.014,M.wood,cane,7,.011,1)
  for(const t of low?[.292,.894]:[.042,.248,.593,.868,.983]){
    const rad=.0155-.003*t
    q.bar(axis(t),axis(t+(low?.047:.009)),rad,M.wood,t>.9?0x694f36:0x90713c,7,rad)
  }
  // Dense, roughly elliptical straw core. The loose stems on the outside
  // only touch each other in the upper, tightly bound portion.
  for(let j=0;j<9;j++){
    const t=TAU*j/9,a=TAU*(j+1)/9
    const pos=(s,y,rx,rz)=>[rx*sin(s),y,rz*cos(s)]
    q.face(pos(a,.015,.08,.035),pos(t,.015,.08,.035),pos(t,.281,.027,.018),pos(a,.281,.027,.018),
      M.wood,tint(0x73542e,r(.83,1.13)),[.42,.43,.86,.94])
  }
  for(let j=0;j<34;j++){
    const a=(j+.3)/34*2-1
    const x=a*.088+r(-.004,.004),z=r(-.023,.023)
    const p=[x,.011,z*1.7],b=[x*.746,.163+r(-.03,.04),z*1.08]
    const c=[x*.373,.265+r(-.004,.004),z],top=[x*.21+.006,.309+r(.006,.013),z*.62]
    const col=tint([0xbe9a5f,0x7d5b2e,0xab7b40,0x906a37][j%4],r(.77,1.13))
    const at=(pt,delta)=>[pt[0]+delta,pt[1],pt[2]+delta*.41]
    for(const [u,v,d] of [[p,b,.0049],[b,c,.0042],[c,top,.0027]])
      q.face(at(u,-d),at(u,d),at(v,d*.69),at(v,-d*.69),M.wood,col,[.66,.75,.97,1])
  }
  for(const [y,rx,rz,col] of [[.244,.043,.027,0x72522e],[.274,.033,.023,0x873d28],[.291,.027,.021,0xb96639]]){
    const pt=(i,t)=>[.004+rx*sin(i*TAU/10),y+t*.009+.002*sin(i*TAU*3/10),rz*cos(i*TAU/10)]
    for(let i=0;i<10;i++)q.face(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),M.cloth,col,i%3?.94:.71)
  }
  // Split stalks tucked under the outer windings have sprung free above
  // the rim. None extend through the woven sides of the basket.
  q.w.detail(3,()=>{
    const bend=(a,b,thickness,col)=>{
      const edge=([x,y,z],s)=>[x+s*thickness,y+.46*s*thickness,z]
      q.face(edge(a,-1),edge(a,1),edge(b,.73),edge(b,-.73),M.wood,col,[.78,.83,1,.97])
    }
    for(let i=0;i<9;i++){
      const a=i*.56-.72,head=[.003+.029*sin(a),.278,-.021*cos(a)]
      const b=[head[0]*1.64,.251+r(-.012,.011),head[2]*2.2-.021]
      const tail=[b[0]*1.37,.191+r(-.021,.014),b[2]*1.56]
      const col=tint(0xbe9652,r(.78,1.12))
      bend(head,b,.0018,col);bend(b,tail,.00132,col)
    }
  })
}
export function basket(f,site,r,season){
  const q=foot(f,site,-.046,-.003,.094,r(-.047,.037),12)
  const k=site.household??0
  const brown=[0x896536,0x946e49,0x80634b,0x7a552f,0x96724a,0x75573a][k%6]
  body(q,12,[
    [0,.094,.47],[.016,.106,.78],[.199,.134,1.01,M.wood,brown,8,2],
    [.202,.139,.86],[.213,.139,1.14],[.215,.125,.98],
    [.199,.124,.78],[.016,.097,.36,M.wood,brown,8,2]
  ],brown,M.wood,.0023)
  roundTop(q,12,.016,.103,M.wood,0x4a3822,.61)
  for(let i=0;i<12;i++){
    const t=TAU*i/12,s=sin(t),c=-cos(t)
    const pt=(a,h)=>[s*a,h,c*a]
    q.bar(pt(.103,.009),pt(.136,.202),.0039,M.wood,tint(brown,r(.74,1.21)),3)
    const loose=i===(8+k*5)%12?.057:0
    q.bar(pt(.137,.196),pt(.126+loose*.29,.217+loose),.0045,M.cloth,
      i%4?0xad804c:0x664025,3)
  }
  if(k%3!==1)broom(q.child(0,.002,0,.015+k*.68),r,site.low===true)
  // Broken ear and the remaining arched wicker handle.
  const ear=[[.118,.198,-.059],[.151,.221,-.048],[.158,.246,.006],[.15,.226,.066],[.114,.196,.063]]
  splint(q,ear,.0063,0x806337)
  splint(q,[[-.126,.2,.032],[-.151,.227,.027],[-.153,.24,.006]],.0043,brown)
  q.w.detail(3,()=>{
    const y=[.081,.127,.06,.095,.016,.063][k%6]
    roundTop(q,12,y,.109,M.cloth,0x524031,.86)
    wrappers(q,r,y,.101,.091,11-k%6,season)
  })
}

// Open municipal-green bin with rolled handles and cracked, flared sides.
// A few short pieces of salvaged wood lean together inside the back corner.
export function bin(f,site,r,season){
  const q=foot(f,site,.019,.004,.102,r(-.015,.024),12)
  const col=0x365743
  body(q,12,[[0,.102,.48],[.017,.105,.8],[.298,.13,.97],[.306,.136,1.04],
    [.314,.136,1.12],[.315,.122,1],[.294,.122,.66],[.15,.111,.52]],
    col,M.plain,.0025)
  roundTop(q,12,.152,.113,M.plain,0x25261d,.62)
  for(let j=0;j<12;j++){
    const t=TAU*j/12,at=(d,y)=>[d*sin(t),y,-d*cos(t)]
    q.bar(at(.106,.024),at(.131,.298),.003,M.plain,tint(col,r(.87,1.17)),3)
  }
  for(const s of [-1,1]){
    q.box(s*.14,.299,0,.034,.013,.094,M.plain,0x2b4138)
    q.box(s*.152,.291,0,.01,.017,.093,M.plain,0x415d45)
  }
  // Weathered pieces of lath, all supported by the inside surface.
  for(let j=0;j<4;j++){
    const width=r(.024,.038),thick=r(.012,.022),height=site.low===true?r(.176,.276):r(.29,.58)
    const x=(j-1.5)*.043,z=r(.019,.046),end=x*1.36+r(-.009,.01),t=r(.024,.061)
    const twist=[-.41,.19,-.16,.44][j]
    const pt=(s,d,b)=>[(b?end:x)+(width*s*cos(twist)+thick*d*sin(twist))/2,
      .152+b*(height-.008*d+.008*s*sin(j*3.7)),(b?t:z)+(thick*d*cos(twist)-width*s*sin(twist))/2]
    for(const s of [-1,1]){
      q.face(pt(-1,s,0),pt(1,s,0),pt(1,s,1),pt(-1,s,1),M.wood,
        j%2?0x875d34:0x9c713f,[.47,.51,1.04,1])
      q.face(pt(s,-1,0),pt(s,1,0),pt(s,1,1),pt(s,-1,1),M.wood,0x695039,.84)
    }
    q.face(pt(-1,-1,1),pt(1,-1,1),pt(1,1,1),pt(-1,1,1),M.wood,0xbfa778,.92)
    if(j===0||j===2){
      const a=pt(0,-1,.86),b=[a[0]-.005,a[1]+.004,a[2]-.018]
      q.bar(a,b,.0017,M.metal,0x563a29,4)
      q.bar(b,[b[0],b[1],b[2]-.002],.004,M.metal,0x72503c,4,.004,1)
    }
  }
  roundTop(q,12,.272,.122,M.cloth,0x493a29,.84)
  wrappers(q,r,.272,.118,.114,17,season)
  q.w.detail(3,()=>{
    // Scuffs follow the flat facets that actually flank the centre rib.
    for(let i=0;i<25;i++){
      const t=r(.06,.8),h=r(.077,.26),L=r(.025,.161)
      const point=(u,y)=>{
        const rad=.105+.025*(y-.017)/.281
        return [.5*rad*u,y,-rad*(1-u*.134)-.00045]
      }
      q.face(point(t,h),point(t+L,h+.001),point(t+L,h+.002),point(t,h+.0024),M.peel,
        i%2?0x7b775a:0x1f3122,.83)
    }
  })
  upright(f,site,r,3,-.212,-.052)
}

export function basin(f,site,r,season){
  // A faded pink pail and a chipped enamel pan, like those left to dry at
  // little cookshops. The bail has come off on one side.
  const b=foot(f,site,-.126,.006,.081,r(.02,.16),12)
  const k=(site.household??0)%6
  const rose=[0xbe7861,0x3c7980,0x9b5744,0x526d63,0x928155,0x67798b][k]
  body(b,12,[[0,.081,.51],[.009,.088,.74],[.176,.108,.88],[.183,.111,1.1],
    [.198,.112,.85],[.201,.117,1.23],[.211,.117,.91],[.212,.104,1.1],
    [.193,.103,.82],[.012,.083,.53]],rose,M.plain,.0015)
  roundTop(b,12,.012,.085,M.plain,rose,.58)
  for(const s of [-1,1])b.box(.109*s,.19,0,.018,.023,.02,M.plain,tint(rose,1.12))
  const points=[[-.113,.191,0],[-.111,.115,-.074],[-.064,.086,-.104],[.051,.072,-.112],[.094,.061,-.062]]
  for(let i=1;i<points.length;i++)b.bar(points[i-1],points[i],i===3?.0062:.0027,i===3?M.plain:M.metal,
    i===3?0xb69367:0x5c4c38,5)
  const q=foot(f,site,.136,-.01,.081,-.044,14)
  const white=[0xd0cec0,0xe1dbb4,0xb7c1bb][k%3],blue=[0x24425f,0x912e22,0x2b5144][k%3]
  body(q,14,[[0,.081,.55],[.015,.097,.84],[.077,.139,.92],[.078,.144,1.12,M.metal,blue],
    [.084,.144,1.08,M.metal,blue],[.084,.132,1.02,M.metal,blue],
    [.015,.091,.84]],white,M.metal,.0012)
  roundTop(q,14,.015,.093,M.metal,white,.82)
  for(let j=0;j<8;j++){
    const t=r(0,TAU),w=r(.021,.147)
    const pt=(a,d)=>[sin(a)*d,.0852,-cos(a)*d]
    q.face(pt(t,.131),pt(t,.142),pt(t+w,.14),pt(t+w*.85,.132),M.metal,j%2?0x80452a:0xbbad91,.94)
  }
  if(k%3!==2)wrappers(q,r,.016,.078,.071,5-k%3,season)
  if(k%2===0)upright(f,site,r,(4+k)%6,-.286,-.073)
}

export function dustpan(f,site,r){
  bundle(f,site,r,-.143,.002,-.112,.108,true)
  const x=.16,z=-.002
  const a=r(-.086,.067)
  const beneath=(u,v)=>site.ground(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v)
  let height=site.support(x,z,.123,.118)
  for(let i=0;i<=6;i++)for(const v of [-.118,.104])
    height=Math.max(height,beneath(i*.046-.138,v))
  const q=f.child(x,height,z,a)
  const steel=0x796c57,rust=0x593324
  const lipA=[-.134,.003,-.118],lipB=[.134,.003,-.118],l=[-.106,.003,.104],h=[.106,.003,.104]
  q.face(lipA,lipB,h,l,M.metal,0x594c3c,[.92,.83,.78,.84])
  const edge=[lipA,lipB,h,l]
  const floor=(u,v)=>beneath(u,v)-height
  const foot=([u,,v])=>[u,floor(u,v)-.00035,v]
  for(let j=0;j<4;j++){
    const p=edge[j],u=edge[(j+1)%4]
    heelFace(q,foot(p),foot(u),u,p,floor,M.metal,0x503824,[.46,.49,.92,.85],.00035)
  }
  const [m,col,uv]=patch(q,9)
  q.face([-.106,0,.104],[.106,0,.104],[.107,.112,.104],[-.106,.114,.104],m,col,.85,uv)
  for(const s of [-1,1]){
    const a=[.134*s,.003,-.118],b=[.106*s,.003,.104],c=[.107*s,.113,.104],d=[.138*s,.013,-.118]
    q.face(a,b,c,d,M.metal,steel,[1,.71,.89,1.15])
    q.bar(c,d,.0031,M.metal,rust,4)
    q.bar([.108*s,.052,.078],[.01*s,.27,.107],.0041,M.metal,0x694939,5)
    q.bar([.108*s,.053,.078],[.12*s,.053,.078],.006,M.metal,rust,4,.005,1)
  }
  q.bar([-.138,.004,-.118],[.138,.004,-.118],.0034,M.metal,0x847568,5)
  q.bar([0,.003,.099],[.013,.645,.121],.012,M.wood,0x95673f,7,.011,1)
  for(const y of [.071,.165,.273,.476,.615]){
    const at=k=>[.013*k/.645,k,.099+.022*k/.645]
    q.bar(at(y),at(y+.011),.0134,M.cloth,y<.29?0x594633:0x815932,7)
  }
  // Crumbs have collected under the rolled back edge.
  for(let i=0;i<26;i++){
    const x=r(-.094,.083),z=r(-.051,.091),w=r(.002,.009)
    q.face([x,.0037,z],[x+w,.004,z],[x+w,.0039,z+w],[x-.001,.0038+w*.36,z+w*.8],
      M.stone,i%2?0x976f51:0x362d24,.84)
  }
}
