import { M, PI, TAU, abs, cos, sin, tint } from './math.js'
import { line, oval, rings } from './model.js'
import { grid, colorMix } from './humanMesh.js'
import { print, textile } from './wardrobe.js'

const steel=0xacaba0,ink=0x2f2a25
const n=(lod,levels)=>levels[lod]
const points=(k,fn)=>Array.from({length:k+1},(_,i)=>fn(i/k).slice(0,3))

// All hand loads are modelled around the centre of the same closed grip.
// The outside corner stays inside the clearance allocated to a shopping bag.
function toolbox(f,p,lod){
  const paint=p.variant>.337?0x8b3524:0x52645b
  const brass=0x9b8058,chip=0x66574a
  const k=n(lod,[9,6,5,4])
  f.bar([0,0,-.061],[0,0,.061],.012,M.plain,ink,k,.012,true)
  for(const s of [-1,1]){
    f.bar([0,0,s*.057],[0,-.068,s*.066],.0055,M.metal,steel,k)
    f.box(0,-.068,s*.066,.026,.008,.019,M.metal,chip)
  }
  const rows=[[-.228,.001,.002,.39],[-.228,.057,.128,.63],[-.221,.063,.136,.91],
    [-.126,.064,.137,.981],[-.12,.065,.137,.81],[-.113,.067,.139,.973],
    [-.086,.065,.137,1],[-.074,.057,.127,1],[-.069,.026,.111,.977],[-.069,.001,.002,.851]]
  const profile=lod<=1?rows:rows.filter((_,i)=>[0,2,3,6,8,9].includes(i))
  const count=n(lod,[28,16,12,8])
  grid(f,count,profile.length-1,M.plain,paint,(u,v,i,j)=>{
    const a=u*TAU,c=cos(a),s=sin(a)
    const [y,w,d,h]=profile[j]
    const corner=abs(s*c)*2
    const rubbed=(.038+.343*corner**5)*(.52+.48*cos(a*17+v*11))
    return [Math.sign(c)*abs(c)**.293*w,y,Math.sign(s)*abs(s)**.292*d,h,colorMix(paint,chip,rubbed)]
  },true)
  f.box(0,-.121,0,.132,.005,.276,M.metal,chip)
  if(lod>=2)return
  for(const s of [-1,1]){
    const z=s*.087
    f.box(-.0646,-.128,z,.0044,.047,.024,M.metal,brass)
    f.box(-.069,-.128,z,.0042,.029,.016,M.metal,0x554c45)
    f.bar([-.071,-.135,z-.012],[ -.071,-.135,z+.012],.00386,M.metal,brass,6)
    f.box(.064,-.13,z,.0069,.031,.029,M.metal,chip)
    f.bar([.068,-.121,z-.017],[.068,-.121,z+.017],.0045,M.metal,steel,6)
    if(lod===0)for(const h of [-.145,-.112]){
      f.bar([-.064,h,z],[-.068,h,z],.0027,M.metal,steel,6,.0025,true)
    }
    // Folded lips around both lid ends, with old enamel rubbed away.
    for(const y of [-.204,-.193])f.box(0,y,.1362*s,.094,.004,.0036,M.plain,tint(paint,1.31))
    if(lod===0){
      for(let i=0;i<15;i++){
        const z=.108*sin(9*i+p.variant*4),y=-.21+.072*(.5+.5*cos(3.74*i))
        const x=.0642*s
        f.bar([x,y,z],[x,y-.0029*cos(i*13),z+.017*sin(i+5)],.00094,M.metal,chip,3,.00025)
      }
      f.box(.0647*s,-.164,0,.0024,.029,.066,M.plain,chip)
      f.box(.0661*s,-.164,0,.0012,.025,.06,M.metal,brass)
      for(const z of [-.023,.023])oval(f,.067*s,-.164,z,.0014,.0021,.0021,M.plain,ink,5)
    }
  }
}

// Stackable enamel food carriers with rolled lips, a deep lid and an
// over-centre clasp. The wire bail folds into the lugs of the upper bowl.
function enamelware(f,rows,color,count){
  // Restrict the ceramic texture to one smooth glaze patch. Tile joints
  // from the wall material would otherwise run down the stack of bowls.
  grid(f,count,rows.length-1,M.tile,color,(u,v,i,j)=>{
    const row=rows[j],a=TAU*u
    return [row[3]*cos(a),row[1],row[4]*sin(a),row[5]??1,color,null,.154+.046*u,.155+.044*v]
  })
}
function carrier(f,p,lod){
  const enamel=p.variant>.57?0xb6c0ae:p.variant<.281?0x688c88:0xb4ae99
  const edge=0x385663,k=n(lod,[22,13,9,7])
  f.bar([0,0,-.053],[0,0,.053],.0117,M.wood,0x82613c,lod?6:9,.0117,true)
  for(const sign of [-1,1]){
    line(f,[[0,0,.05*sign],[0,-.004,.071*sign],[0,-.022,.086*sign],
      [0,-.107,.087*sign]],.0032,M.metal,steel,lod?4:6)
    f.box(0,-.107,.083*sign,.022,.021,.012,M.metal,edge)
    if(lod<2)f.bar([-.016,-.105,.087*sign],[.016,-.105,.087*sign],.0045,M.metal,steel,6,.0046,true)
  }
  for(let i=0;i<3;i++){
    const y=-.275+i*.061
    const c=tint(enamel,1-.031*(2-i))
    const layers=lod<2?[[0,y,0,.002,.002,.659],[0,y,0,.063,.063,.86],
      [0,y+.004,0,.073,.073,.998],[0,y+.047,0,.077,.077,.991],
      [0,y+.058,0,.076,.076,.891],[0,y+.06,0,.068,.068,.912]]:
      [[0,y,0,.063,.063,.741],[0,y+.061,0,.078,.078]]
    enamelware(f,layers,c,k)
    rings(f,[[0,y+.055,0,.077,.077,.879],[0,y+.058,0,.079,.079],
      [0,y+.062,0,.077,.077,.93]],M.plain,edge,k)
    if(!lod){
      rings(f,[[0,y+.014,0,.0747,.0747],[0,y+.016,0,.0749,.0749]],M.plain,tint(c,.852),k)
      for(let j=0;j<5;j++){
        const a=j*1.187+i
        const mark=(b,h)=>[.0771*cos(b),y+h,.0771*sin(b)]
        f.bar(mark(a,.053),mark(a+.13,.054),.00156,M.metal,0x66503d,4,.00061)
      }
    }
  }
  enamelware(f,[[0,-.093,0,.075,.075,.778],[0,-.089,0,.076,.076],
    [0,-.081,0,.072,.072],[0,-.074,0,.042,.042],[0,-.073,0,.002,.002]],enamel,k)
  f.bar([0,-.077,0],[0,-.061,0],.0163,M.plain,edge,k,.02,true)
  for(const s of [-1,1]){
    f.box(.079*s,-.171,0,.0039,.187,.017,M.metal,steel)
    f.box(.081*s,-.14,0,.007,.039,.024,M.metal,0x71665a)
    if(lod<2){
      f.bar([.085*s,-.13,-.014],[.085*s,-.13,.014],.005,M.metal,steel,6,.0049,true)
      f.box(.086*s,-.153,0,.006,.036,.013,M.metal,steel)
    }
  }
}

function tote(f,p,lod,tailor=false){
  const dye=tailor?0x8b7751:p.bag
  const edge=tint(dye,.731)
  function side(u,v,d=0){
    const a=u*TAU,c=cos(a),s=sin(a)
    const width=.058+.009*sin(v*PI)-.016*v
    const depth=.133-.028*(1-v)**4
    const fold=.0037*sin(9*a+5.714*v)+.0027*cos(13*a-6*v)
    const t=tailor?.039:0
    const y=-.371+.239*v+t*v-.016*(1-abs(s))*v**5+.0031*cos(a*3)
    const x=Math.sign(c)*abs(c)**.531*(width+fold+d)
    const z=Math.sign(s)*abs(s)**.513*(depth+fold+d)
    const tone=colorMix(dye,0xbba78b,(1-v)*.21)
    return [x,y,z,.964+fold*11.76,tone,null,u,textile(tailor?print.twill:print.gingham,y)]
  }
  const sides=n(lod,[24,14,10,6]),rows=n(lod,[13,7,4,3])
  grid(f,sides,rows,M.cloth,dye,(u,v)=>side(u,v),true)
  grid(f,sides,1,M.cloth,edge,(u,v)=>{
    const [x,y,z]=side(u,0)
    return [x*(1-.998*v),y,z*(1-.998*v),.61]
  },true)
  for(const sign of [-1,1]){
    const at=sign<0?.5:0
    const path=[side(at-.043,.136,.0015),side(at-.043,.838,.002),
      [sign*.011,-.013,-sign*.053],[sign*.009,0,-sign*.037],[sign*.009,0,sign*.037],
      [sign*.012,-.013,sign*.053],side(at+.043,.838,.002),side(at+.043,.136,.0015)]
    line(f,path,.0078,M.cloth,edge,lod?4:6)
  }
  if(lod<=1){
    for(const h of [.066,.959])grid(f,sides,1,M.cloth,edge,(u,v)=>{
      const q=side(u,h+.016*v,.0018)
      q[4]=edge;q[7]=textile(print.plain,0)
      return q
    },true)
  }
  if(!tailor)return
  for(let i=0;i<3;i++){
    const x=.0027*i,z=-.074+.073*i,y=-.082+.016*cos(3*i),width=.028+.003*i
    const color=[0x7a3838,0x545982,0xbaa173][i]
    grid(f,sides,2,M.cloth,color,(u,v)=>[x+width*cos(TAU*u),y-.149+.149*v,
      z+width*sin(TAU*u),.935,color,null,u,textile([print.flower,print.pindot,print.plaid][i],v*.149,true)],true)
    rings(f,[[x,y-.004,z,width,width],[x,y,z,width,width],[x,y+.0005,z,.006,.006,.683]],
      M.cloth,tint(color,1.147),sides)
    if(lod===0){
      const loop=points(19,u=>[x+(.007+u*.021)*cos(13*u),y+.00093,z+(.007+u*.021)*sin(13*u)])
      line(f,loop,.00089,M.cloth,tint(color,.62),3)
    }
  }
}

function basket(f,p,lod){
  const tone=p.variant>.52?0x96703e:0x7b532c
  const rim=tint(tone,1.24)
  const sides=n(lod,[32,18,10,8])
  const strips=n(lod,[12,7,4,2])
  const point=(u,v,d=0)=>{
    const a=TAU*u
    const width=.059+.026*v,depth=.108+.025*v
    const y=-.306+.145*v+.004*sin(a*3)
    const weave=.00172*cos(a*13+v*PI*strips)
    return [cos(a)*(width+d+weave),y,sin(a)*(depth+d+weave),.829+.159*v+37*weave,
      tint(tone,.969+.086*cos(a*11))]
  }
  grid(f,sides,strips,M.wood,tone,(u,v)=>point(u,v),true)
  grid(f,sides,1,M.wood,tone,(u,v)=>{
    const [x,y,z]=point(u,0)
    return [x*(1-.999*v),y,z*(1-.999*v),.631]
  },true)
  for(const h of [0,.966,1])line(f,points(sides,u=>point(u,h,.0014)),.00437,M.wood,rim,lod?3:5)
  if(lod<=1){
    for(let j=1;j<strips;j++)line(f,points(sides,u=>point(u,j/strips,.00165)),.00111,M.wood,tint(tone,.724),3)
    for(let j=0;j<sides;j++){
      const u=j/sides
      line(f,points(5,v=>point(u,v,.0014)),.00177,M.wood,rim,3)
    }
  }
  const arch=points(lod?11:22,u=>[0,-.161+.161*sin(PI*u)**.791,-.132*cos(PI*u)])
  line(f,arch,.0081,M.wood,rim,lod?4:7)
  f.bar([0,-.001,-.047],[0,-.001,.047],.0114,M.cloth,tone,lod?5:8,.0115,true)
  for(const sign of [-1,1])f.bar([0,-.164,.119*sign],[0,-.164,.136*sign],.012,M.wood,tone,5,.012,true)
  if(lod>1)return
  const eggs=p.produce<4||p.produce>9
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const x=.036*cos(a),z=.076*sin(a),y=-.189+.006*cos(9*i)
    const shade=eggs?0xc9aa7f:p.produce>7?0xb68142:0x983523
    oval(f,x,y,z,.028,eggs?.033:.028,.029,M.plain,tint(shade,1+.093*cos(i*13)),lod?5:8)
    if(!eggs&&!lod)f.bar([x,y+.021,z],[x+.003,y+.031,z+.002],.0025,M.wood,0x645b31,4)
  }
}

function newspaper(g,p,lod){
  const h=g.child(.012,.063,-.009,.052)
  for(let i=0;i<(lod?2:4);i++){
    const f=h.child(.006*i,0,.012*i,.029*i)
    const y=.077+.008*sin(i*1.8)
    f.box(0,.044,0,.177,.123,.009,M.plain,i%2?0xc8bba1:0xd9ccb0)
    if(lod>=2)continue
    f.box(0,y-.011,-.0051,.149,.0036,.001,M.plain,0x74372b)
    for(let j=0;j<6;j++){
      f.box(-.046,y-.004+.0049*j,-.0054,.053,.00138,.001,M.plain,0x5d5649)
      f.box(.041,y-.004+.0049*j,-.0054,.071,.00152,.001,M.plain,0x807563)
    }
    if(!lod)for(let j=0;j<7;j++){
      const x=-.069+j*.022
      f.box(x,y+.023,-.0056,.014,.004,.001,M.plain,0x733c2d)
    }
  }
  if(lod<=1){
    g.box(-.042,.037,-.066,.069,.035,.002,M.cloth,0xc2a948)
    g.box(-.042,.037,-.068,.061,.029,.002,M.cloth,0x354932)
    line(g,[[-.069,.048,-.069],[-.042,.031,-.071],[-.016,.048,-.069]],.00239,M.cloth,0xd7bd62,4)
  }
}

export { toolbox, carrier, tote, basket, newspaper }
