import { M, PI, mix, tint, rng, unit, sin } from '../../math.js'
import { wallWeather } from '../../wallWeather.js'
import { drying } from './drying.js'

const elm=0x594434, deep=0x322c26, coat=0x4d6259, wash=0xb1a589, brick=0x756150
const steel=0x49463e, mortar=0x756f5e, tar=0x282724

function glass(f,x,b,w,h,n,r,exposed=false){
  const color=r()<.53?0x536157:0x655747
  const half=w*.5,top=b+h
  f.box(x,b+.5*h,-.029,w,h,.077,M.wood,deep,.92,exposed?7:1)
  f.panel(x,b+h*.5,-.069,w-.073,h-.074,M.glass,0x383a32,[.7,.8,.46,.53])
  f.box(x,b,-.064,w+.186,.091,.198,M.concrete,0x8a806d,.92,1)
  const span=(w-.082)/n,available=r()<.34
  for(let i=0;i<n;i++){
    const u=x-half+.041+(i+.5)*span
    const lit=available&&r()<.82, hue=lit?0x6d6553:0x414841
    f.panel(u,b+h*.42,-.072,span-.041,.787*h,lit?M.night:M.glass,tint(hue,r(.89,1.2)),[.74,.81,.64,.51])
    f.panel(u,b+h*.904,-.0718,span-.048,.137*h,M.glass,0x454941,[.91,.82,.62,.56])
    if(i)f.panel(u-span*.5,b+h*.5,-.079,.047,h,M.wood,color)
    f.w.detail(1,()=>{
      if(!exposed){
        f.panel(u,b+h*.568,-.0745,span-.036,.031,M.wood,color)
        return
      }
      f.box(u-span*.5,b+h*.5,-.081,.048,h,.037,M.wood,color,.93,7)
      f.box(u,b+h*.526,-.084,span-.021,.032,.026,M.wood,color,.97,1)
      if(i===1&&n===6){
        const zz=-.074
        f.face([u-.424*span,b+.045,zz],[u+.42*span,b+.045,zz],[u+.455*span,b+.406*h,zz],[u-.432*span,b+.52*h,zz],M.cloth,0x9c8262,.66)
        f.panel(u,b+.21*h,zz-.002,span*.818,.012,M.plain,0x775340,.76)
      }
    })
  }
  f.w.detail(1,()=>{
    for(const z of [b+.824*h,top-.019])f.box(x,z,-.076,w-.018,.063,.026,M.wood,color,.96,1)
  })
  if(exposed)f.w.detail(1,()=>{
    for(const s of [-1,1])f.box(x+s*(half-.003),b+h*.5,-.091,.053,h,.071,M.wood,color,.88,7)
    f.box(x,top+.049,-.08,w+.202,.098,.198,M.wood,elm,.84,1)
  })
}

function entry(f,r){
  f.box(0,.052,-.166,1.272,.118,.384,M.stone,0x837966,.92,5)
  f.barrier(0,-.179,1.272,.358)
  f.box(0,1.288,-.042,1.114,2.41,.102,M.wood,deep,.83,1)
  f.panel(0,1.16,-.097,.979,2.036,M.wood,0x44392a,.79)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.157
    f.panel(x,1.151,-.099,.152,1.974,M.wood,tint(0x614e41,r(.82,1.175)),[.52,.6,.92,.77])
  }
  for(const s of [-1,1]){
    f.box(s*.525,1.292,-.074,.093,2.392,.124,M.wood,elm,.87,1)
    f.box(s*.523,.241,-.082,.127,.299,.128,M.stone,mortar,.84,5)
  }
  f.box(0,2.504,-.068,1.255,.113,.173,M.wood,elm,.86,1)
  f.panel(0,2.323,-.096,.928,.236,M.mesh,0x383832)
  for(let k=-4;k<=4;k++)f.panel(k*.096,2.32,-.0985,.016,.238,M.metal,0x716552)
  f.w.detail(1,()=>{
    for(const x of [-.465,0,.465])f.box(x,1.146,-.108,.065,2.001,.041,M.wood,elm,.95,1)
    for(const y of [.208,1.009,2.146])f.box(0,y,-.109,.98,.088,.042,M.wood,elm,.9,1)
    for(const s of [-1,1]){
      const x=s*.086
      f.box(x,1.158,-.102,.076,.152,.02,M.metal,0x483827,.98,1)
      f.bar([x,1.193,-.111],[x,1.193,-.155],.018,M.metal,0x816044,5)
      f.bar([x,1.193,-.155],[x,1.109,-.148],.016,M.metal,0x977752,5,.012,true)
      for(const b of [.47,1.815])f.panel(.429*s,b,-.131,.191,.043,M.metal,0x393329)
    }
    f.box(0,1.01,-.144,.329,.037,.023,M.metal,0x453829,.89,1)
    f.box(.015,.976,-.169,.068,.073,.033,M.metal,0x976e42,.88)
    f.panel(.014,.975,-.187,.012,.019,M.plain,0x362e21)
  })
  f.w.detail(2,()=>{
    for(let j=0;j<24;j++){
      const x=r(-.414,.414),y=r(.28,.524),z=-.101-.00004*j
      const mark=[[x,y,z],[x+.017,y+.011,z],[x+.021,y+r(.03,.19),z],[x+.009,y+.045,z]]
      f.face(...mark,M.wood,0x7e5e42,[.68,.72,.63,.87],mark.flatMap(p=>[p[0]/1.1,p[1]/1.1]))
    }
  })
}

function pitched(f,width,d,e,k,r){
  const edge=.5*width-.032,ridge=d*.434,front=-.627,back=d-.066
  for(const end of [front,back]){
    const c=end===front?0x57534b:0x55534e
    const side=end<ridge?1:-1
    const pt=(x,t,dy=0)=>[x,mix(e,k,t)+dy,mix(end,ridge,t)]
    const [a,b]=[-edge*side,edge*side]
    f.face(pt(a,0),pt(b,0),pt(b,1),pt(a,1),M.roof,c,[.873,.93,.995,.982],[0,0,3.45,2.141])
    f.face(pt(b,0,-.108),pt(a,0,-.108),pt(a,1,-.108),pt(b,1,-.108),M.plank,deep,.72)
    f.face(pt(a,0,-.108),pt(b,0,-.108),pt(b,0),pt(a,0),M.wood,deep,.91)
    for(const x of [a,b])f.face(pt(x,0,-.108),pt(x,1,-.108),pt(x,1),pt(x,0),M.wood,elm,.85)
    f.w.detail(1,()=>{
      const num=33,span=2*edge/num
      for(let j=0;j<num;j++){
        const x=mix(-edge,edge,(j+.5)/num),drop=r(.022,.049)
        const tile=tint(c,r(.846,1.12)),a=r(-.008,-.001)
        const path=(u,t)=>pt(x+u*span*.399,t,(1-u*u)*mix(drop,.036,t)+.004)
        const norm=u=>f.dir(unit([u*.94,1,-.39*side]))
        const lo=path(-1,a),hi=path(1,a)
        for(const [u,v] of [[-1,0],[0,1]]){
          const points=[path(u,a),path(v,a),path(v,.999),path(u,.999)]
          f.w.emit(...points.map(p=>f.at(...p)),M.roof,tile,[.85,.91,.93,.95],
            [(j+.29+u*.29)/10,.045,(v-u)*.029,2.033],[norm(u),norm(v),norm(v),norm(u)])
        }
        f.face([lo[0],e-.013,lo[2]],[hi[0],e-.013,hi[2]],
          path(.28,a),path(-.32,a),M.roof,tint(tile,.673))
      }
      for(let j=-5;j<=5;j++){
        const x=j*.511,t=side===1?.247:.073
        const rim=(s,q)=>pt(x+s*.051,q,-.105),base=(s,q)=>pt(x+s*.05,q,-.194)
        f.face(base(-1,.011),base(1,.011),rim(1,.011),rim(-1,.011),M.wood,0x6d523c,.91)
        f.face(base(-1,.011),base(1,.011),base(1,t),base(-1,t),M.wood,0x493324,.68)
        for(const s of [-1,1])f.face(base(s,.011),base(s,t),rim(s,t),rim(s,.011),M.wood,elm,.77)
      }
    })
  }
  f.bar([-edge,k+.026,ridge],[edge,k+.026,ridge],.119,M.roof,0x615b4c,8,.119,true)
  f.w.detail(2,()=>{
    for(let j=-6;j<=6;j++){
      const x=j*.422
      f.bar([x-.009,k+.026,ridge],[x+.014,k+.026,ridge],.129,M.concrete,0x756b5b,7)
    }
  })
  return {ridge,front,back}
}

function wetWall(f,r){
  const a=-1.352,b=2.513
  f.box((a+b)*.5,.61,-.014,b-a,1.25,.048,M.concrete,0x736f61,.93,5)
  f.box((a+b)*.5,1.251,-.025,b-a+.012,.041,.056,M.tile,0x6a8275,.98,1)
  f.w.detail(1,()=>{
    const step=(b-a)/19
    for(let j=0;j<6;j++)for(let i=0;i<19;i++){
      const x=a+step*(i+.5),y=.04+(j+.5)*.198
      const color=r()<.074?0x8b9c94:0xbcc1a9
      if(i===17&&j===1)continue
      const tone=tint(color,r(.869,1.074)*(.73+j*.052))
      f.panel(x,y,-.04,step-r(.003,.006),.193,M.tile,tone,[.84,.886,.92,.86],[(i%13+.024)/14,(j+.024)/14,.952/14,.952/14])
      if(r()<.073){
        const dx=r()<.56?-1:1,dy=r()<.684?-1:1
        const X=x-.096*dx,Y=y-.093*dy,D=r(.008,.036)
        f.face([X+dx*D,Y,-.042],[X,Y,-.042],[X,Y+dy*D*1.13,-.042],
          [X+.37*D*dx,Y+dy*D*.334,-.042],M.concrete,0x88785e)
      }
    }
    const x=a+17.5*step,y=.337
    f.face([x-.1,y-.096,-.0403],[x+.1,y-.096,-.0403],[x+.099,y-.058,-.0403],[x-.1,y+.089,-.0403],M.tile,0x737b70)
  })
}

export function house(f,width,depth,seed){
  const r=rng(seed^528493),half=width*.5-.18,back=depth-.23
  const {ridge,front,back:end}=pitched(f,width,depth,5.494,6.759,r)
  const eave=z=>mix(5.494,6.759,z<ridge?(z-front)/(ridge-front):(end-z)/(end-ridge))-.065
  f.box(0,-1.004,back*.5,2*half,2.494,back,M.block,0x6b6355,[.55,.61,.76,.71],2)
  lower(f,half,back,seed)
  f.box(0,4.077,back*.5,2*half,2.688,back,M.brick,brick,[.74,.71,.87,.83],4)
  f.box(0,2.765,back*.5,2*half+.086,.167,back+.134,M.wood,elm,.89)
  f.box(0,5.411,back*.5,2*half+.085,.144,back+.11,M.wood,deep,.84)
  f.panel(0,(5.421+eave(0))*.5,0,2*half,eave(0)-5.421,M.plank,deep,.74)
  for(const s of [-1,1]){
    const g=f.child(s*half,0,back*.5,-s*PI*.5)
    const p=z=>s*(z-back*.5)
    for(const [a,b] of [[0,ridge],[ridge,back]]){
      g.face([p(a),5.421,0],[p(b),5.421,0],[p(b),eave(b),0],[p(a),eave(a),0],M.brick,brick,.79)
    }
    g.panel(p(ridge),5.934,-.003,.772,.352,M.mesh,0x302d22)
    for(let j=-2;j<=2;j++)g.box(p(ridge)+.142*j,5.935,-.007,.051,.357,.02,M.wood,elm,.91,1)
    glass(g,p(1.412),3.942,.987,1.137,2,r)
    glass(g,p(4.133),3.581,1.179,1.452,3,r)
    g.box(p(3.816),1.987,-.005,1.53,.595,.022,M.wood,elm,.93,1)
    g.panel(p(3.816),1.987,-.018,1.414,.489,M.mesh,0x353832)
    for(let j=-5;j<=5;j++)g.panel(p(3.816)+.113*j,1.987,-.020,.022,.493,M.metal,steel)
    g.panel(0,.441,-.006,back,.468,M.block,0x6a6151,.79)
    // The wash on these walls has only a few millimetres of relief.
    const surface=g.child(0,0,0)
    surface.at=(x,y,z)=>g.at(x,y,z*.17)
    wallWeather(surface,back,2.716,seed+73*s,{material:M.peel,base:wash,upper:true})
    g.w.detail(1,()=>{
      const x=p(2.592)
      g.bar([x,-.027,-.069],[x,5.39,-.069],.054,M.metal,0x726d58,6)
      for(const h of [.702,2.06,3.344,5.12])g.box(x,h,-.057,.149,.049,.151,M.metal,0x4a4132,.86,1)
      g.bar([x,5.371,-.069],[x,5.426,.067],.053,M.metal,0x726d58,6)
      for(const y of [-2.67,2.67])g.bar([y,2.592,.005],[y,2.592,-.11],.021,M.metal,steel,5)
      g.wire([-2.67,2.593,-.083],[2.67,2.59,-.102],.187,.013,tar)
    })
  }
  const rear=f.child(0,0,back,PI)
  rear.panel(0,(5.421+eave(back))*.5,0,2*half,eave(back)-5.421,M.plank,deep)
  for(const s of [-1,1]){
    glass(rear,1.28*s,3.619,s<0?1.54:1.889,1.504,4,r)
    glass(rear,1.383*s,1.316,1.202,.937,3,r)
  }
  rear.panel(0,.424,-.004,half*2,.437,M.block,0x676052,.83)
  for(const x of [-2.693,2.69])rear.box(x,2.614,-.047,.051,.106,.106,M.metal,steel,.89,1)
  rear.wire([-2.693,2.596,-.023],[2.69,2.638,-.09],.231,.018,tar)
  rear.panel(0,1.24,-.036,.849,2.197,M.wood,deep)
  rear.panel(0,1.247,-.043,.768,2.08,M.plank,elm)
  rear.box(0,.112,-.064,1.061,.26,.286,M.stone,0x665e4c,.86,5)
  rear.w.detail(2,()=>{
    rear.box(0,2.366,-.023,1.025,.106,.166,M.concrete,tint(mortar,1.13),.89,1)
    rear.box(.309,1.217,-.054,.086,.199,.042,M.metal,0x4b3e2e,.93,1)
    rear.bar([.311,1.265,-.077],[.311,1.265,-.136],.023,M.metal,0x876944,6,.031,'end')
    for(const x of [-.38,.38])rear.box(x,1.238,-.048,.059,2.117,.031,M.wood,elm,.93,1)
    for(const y of [.327,1.118,2.19])rear.panel(0,y,-.051,.72,.078,M.wood,tint(elm,.89))
  })
  f.panel(.431,4.102,-.007,3.071,2.46,M.plank,0x584632,.811)
  for(const x of [-2.593,-1.087,1.953,2.627])f.box(x,4.055,-.034,.131,2.603,.136,M.wood,elm,.83,1)
  glass(f,-1.873,3.697,1.076,1.414,3,r,true)
  glass(f,.427,3.49,2.78,1.741,6,r,true)
  f.box(.409,3.051,-.075,3.126,.109,.194,M.wood,elm,.82,1)
  f.box(0,.403,-.009,2*half+.018,.338,.046,M.block,0x706553,.83,5)
  entry(f.child(-2.016,0,0),r)
  wetWall(f,r)
  f.w.detail(2,()=>oldLime(f,rng(seed^71411)))
  f.w.detail(2,()=>drying(f,seed))
  f.w.detail(1,()=>sash(f))
  f.wire([-2.617,2.676,-.094],[2.663,2.616,-.09],.189,.014,tar)
  f.w.detail(1,()=>{
    f.wire([-2.617,2.67,-.118],[-.923,2.587,-.131],.156,.009,0x64533e)
    f.wire([-.923,2.587,-.131],[2.637,2.655,-.1],.089,.01,tar)
    for(const [x,y] of [[-2.617,2.658],[-.923,2.59],[2.645,2.62]]){
      f.box(x,y,-.06,.079,.11,.131,M.metal,steel,.94,1)
    }
    for(let j=0;j<7;j++)f.box(-.852+j*.423,3.242,-.011,.397,.243,.027,M.wood,tint(coat,r(.71,.97)),.94,1)
  })
}

// Discoloration spreads below the fixings instead of being scattered over
// the entire facade. Small flakes taper and break near the top of the tile.
function oldLime(f,r){
  for(const [u,v,w,h] of [[2.332,1.575,.316,.541],[.549,1.489,.175,.188],[-.957,1.401,.326,.232]]){
    const target=0x948671
    let last
    for(let j=0;j<=8;j++){
      const x=u+w*(j/8-.5),len=h*(1-Math.abs(.5-j/8))
      const p=[[x,v-r(.12,.457)*len,-.0023],[x,v+r(.16,.416)*len,-.0023]]
      if(j){
        const pts=[last[0],p[0],p[1],last[1]]
        f.face(...pts,M.peel,target,[.76,.78,.73,.75],pts.flatMap(p=>[p[0]/3.5,p[1]/3.5]))
      }
      last=p
    }
    for(let j=0;j<8;j++){
      const x=u+w*r(-.62,.57),y=v+h*r(-.51,.54),k=r(.003,.015)
      f.face([x,y-k,-.0027],[x+k,y,-.0027],[x+1.5*k,y+k,-.0027],[x-k,y+2*k,-.0027],M.peel,0x74634b,.77)
    }
  }
}

// One partly opened casement catches light under the deep left eave. A
// covered interior keeps the backed aperture closed when seen from the side.
function sash(f){
  const x=-2.376,y=3.744,w=.339,h=1.083
  f.panel(x+w*.5,y+h*.5,-.104,w,h,M.mesh,0x282621,[.76,.81,.66,.6])
  const p=f.child(x,y,-.114,.819)
  const paint=0x637467
  p.box(w*.5,h*.5,0,w,.995*h,.029,M.wood,paint,.88)
  for(const s of [-1,1]){
    p.panel(w*.505,h*.271,.017*s,w-.055,h*.461,M.glass,0x6e7c72,[.87,.92,.76,.67])
    p.panel(w*.5,h*.759,.017*s,w-.055,h*.389,M.glass,0x56685f,[.89,.92,.71,.69])
    p.panel(w*.5,h*.535,.017*s,w-.04,.024,M.wood,0x72644c)
  }
  for(const t of [.127,.908]){
    p.box(.008,t,.007,.034,.087,.05,M.metal,0x4e3726,.9)
  }
  p.box(w-.017,h*.47,-.031,.028,.107,.036,M.metal,0x604733)
  p.bar([w*.876,.009,-.013],[w*.852,-.013,.266],.008,M.metal,steel,4)
}

// Use a common UV field over the whole lower storey. Extra rows beside
// the lamp let the light fall off on plaster and chips at the same rate.
function lower(f,a,d,seed){
  const r=rng(7981^seed),bottom=.243,top=2.733
  const shade=[.68,.72,.86,.73]
  f.panel(0,1.488,d,2*a,2.49,M.peel,wash,shade)
  for(const x of [-a,a]){
    f.face([x,bottom,0],[x,bottom,d],[x,top,d],[x,top,0],M.peel,wash,shade,[0,bottom/3.5,d/3.5,2.49/3.5])
  }
  let prev
  for(const x of [-a,-1.461,-1.244,-1.052,-.661,-.284,.07,.345,.621,.993,1.372,1.738,2.135,2.456,a]){
    const wet=.09*sin(x*4.7)+r(-.065,.065)
    const ys=[bottom,1.216,1.479+wet,1.866+wet,2.131,2.374,2.582,top]
    const washout=Math.max(0,1-3*Math.abs(x-2.56))+.5*Math.max(0,1-4*Math.abs(x+1.052))
    const col=ys.map((y,i)=>({
      p:[x,y,0],k:[.587,.692,.779,.805,.776,.777,.745,.541][i]+wet*.33-washout*.172
    }))
    if(prev)for(let i=1;i<col.length;i++){
      const samples=[prev[i-1],col[i-1],col[i],prev[i]]
      f.face(...samples.map(s=>s.p),M.peel,wash,samples.map(s=>s.k),samples.flatMap(({p})=>[p[0]/3.5,p[1]/3.5]))
    }
    prev=col
  }
}
