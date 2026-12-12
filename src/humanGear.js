import { toolbox, carrier, tote, basket as marketBasket, newspaper } from "./carryGoods.js"
import { print, textile } from './wardrobe.js'
import { PI, TAU, cos, sin, tint, ink, M, steel, max, min, abs, plus, times, unit, cross, sub } from './math.js'
import { carryBag, line, oval, rings } from './model.js'
import { lamp } from './props.js'
import { grid, colorMix, filament } from './humanMesh.js'
import { porterGear, polePoint } from './humanPorter.js'
import { chestGrip } from './humanHands.js'

// Double-curved fabric panels, scalloped edges, ribs and runner.
function umbrella(f,x,y,z,R,color,light=false,lod=1,wearer=null){
  const n=10,k=lod<=1?3:1
  const p=(a,t,s=0,lift=0)=>{
    const r=R*t*(1-.047*s*t)
    return [x+r*cos(a),y-R*(.395*t*t+.083*t)+.022*s*t+lift,z+r*sin(a)]
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const panel=wearer&&wearer.variant>.864&&i%2?colorMix(color,0xd8c7a8,.617):color
    const c=tint(panel,1-.049*(i%2))
    for(let m=0;m<k;m++){
      const u=a+(b-a)*m/k,v=a+(b-a)*(m+1)/k
      const h=sin(PI*m/k),g=sin(PI*(m+1)/k)
      const rows=lod<=1?4:2
      for(let j=0;j<rows;j++){
        const t=j===0?.009:j/rows,t1=(j+1)/rows
        const uv=wearer?[u/TAU,textile(wearer.canopy??print.plain,t*.53),(v-u)/TAU,(t1-t)*.848]:undefined
        f.face(p(u,t,h),p(v,t,g),p(v,t1,g),p(u,t1,h),M.cloth,c,.97+.03*g,uv)
        if(wearer&&lod<=1&&j===rows-1&&wearer.variant<.45){
          const trim=colorMix(c,0xe7d5b0,.568)
          f.face(p(u,.936,h,.001),p(v,.936,g,.001),p(v,.949,g,.001),p(u,.949,h,.001),M.cloth,trim)
        }
      }
      if(lod===0)f.bar(p(u,1,h),p(v,1,g),.003,M.cloth,tint(c,.77),4)
    }
    if(lod<=1){
      const path=[0,.28,.54,.78,1].map(t=>p(a,t,0,-.008))
      line(f,path,.0048,M.metal,0x423e36,4,.003)
      f.bar([x,y-.32*R,z],path[2],.0039,M.metal,steel,4)
      if(lod===0)oval(f,...path.at(-1),.005,.007,.005,M.plain,ink,4)
    }
  }
  f.bar([x,y-.021,z],[x,y+.049,z],.013,M.plain,ink,6,.008,true)
  if(light)lamp(f,x,y-.11,z,.22)
}
// Follow the changing normal around a shoulder or a hip. Keeping the width
// orthogonal to the strap tangent also lets a grasp narrow the webbing.
function webbing(f,path,color,lod,thickness=.0054){
  if(lod>=2){
    line(f,path,.013,M.cloth,color,4)
    return
  }
  const rows=[]
  for(let i=0;i<path.length;i++){
    rows.push(path[i])
    if(i===path.length-1||lod===1)continue
    const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(path.length-1,i+2)]
    rows.push(b.map((v,j)=>(9*(v+c[j])-a[j]-d[j])*.0625))
  }
  const basis=rows.map((p,j)=>{
    const normal=[p[3],p[4],p[5]]
    const tangent=unit(sub(rows[min(rows.length-1,j+1)],rows[max(0,j-1)]))
    const x=unit(cross(normal,tangent)),z=cross(tangent,x)
    return {x,z}
  })
  const crossSection=[[-1,.49],[-.858,1],[.858,1],[1,.49],[1,-.57],[.858,-1],[-.858,-1],[-1,-.57]]
  const section=lod===0?crossSection:[[-1,1],[1,1],[1,-1],[-1,-1]]
  function position(j,a,b){
    const {x,z}=basis[j],p=rows[j]
    return plus(plus(p,times(x,a*.5*p[6])),times(z,b*thickness))
  }
  grid(f,section.length,rows.length-1,M.cloth,color,(u,v,i,j)=>{
    const {x,z}=basis[j],[a,b]=section[i]
    const normal=unit(plus(times(x,Math.sign(a)*(abs(a)>.95?.97:.098)),times(z,b)))
    return [...position(j,a,b),b>0?1:.796,color,normal,u,v*3]
  },true)
  if(lod===0)for(const side of [-1,1]){
    const thread=colorMix(color,0xc4ad8a,.227)
    grid(f,1,rows.length-1,M.cloth,thread,(u,v,i,j)=>
      [...position(j,(.662+.083*i)*side,1.108),1,thread,basis[j].z])
  }
}

function panelBag(f,rows,color,lod,seed=0){
  const n=[24,14,9,7][lod]
  const seq=lod<=1?rows:rows.filter((_,j)=>j===rows.length-1||j%2===0)
  const power=.652
  grid(f,n,seq.length-1,M.cloth,color,(u,v,i,j)=>{
    const a=u*TAU,dx=cos(a),dz=sin(a),[y,z,w,d,shade=1]=seq[j]
    const wrinkle=.014*cos(13.59*a+4.72*v+seed)+.011*sin(5*a-8.51*v)
    const x=w*Math.sign(dx)*abs(dx)**power
    const r=d*Math.sign(dz)*abs(dz)**power
    return [x*(1+wrinkle),y+.0025*sin(a*3+seed),z+r*(1+wrinkle),shade*(1+wrinkle)]
  },true)
}
function shoulderBag(f,p,lod){
  const color=p.bag,strap=tint(color,.66),side=p.sling
  // Stiff satchel hung behind the outside elbow. Both attachment points
  // move with the bag, including on the uphill turns.
  const g=f.child(-side*.155,-.021,-.162,side*.8)
  const leather=tint(color,.88),thread=colorMix(color,0xbda373,.41)
  panelBag(g,[[-.123,0,.013,.012,.59],[-.117,0,.129,.045,.78],
    [-.105,0,.14,.053,.96],[-.034,.001,.142,.058,1],
    [.048,-.002,.141,.055,1],[.095,-.002,.137,.052,.96],
    [.111,0,.131,.047,.92],[.116,0,.089,.028,.84],[.117,0,.02,.006,.63]],color,lod,p.variant)
  function flap(u,v){
    const x=(u*2-1),s=x*x
    return [.134*x*(1-.062*v**4),.105-.099*v+.017*s*v**3-.009*s*s,
      -.049-.015*sin(v*2.76)+.014*s*s-.004*v,.875+.114*sin(v*2.41)]
  }
  grid(g,lod===0?15:7,lod===0?7:3,M.cloth,leather,flap)
  if(lod<=1){
    const path=[]
    for(let j=0;j<=16;j++){
      const [x,y,z]=flap(j/16,.947)
      path.push([x,y,z-.0015,.00079,.98])
    }
    filament(g,path,[0,0,-1],M.cloth,thread)
    g.box(.002,.008,-.067,.029,.081,.009,M.cloth,strap)
    const metal=p.variant>.43?0x927750:0x7c7971
    for(const k of [-1,1]){
      g.box(k*.018,.004,-.073,.0035,.027,.004,M.metal,metal)
      g.box(0,.004+k*.012,-.073,.036,.0035,.004,M.metal,metal)
    }
    g.bar([0,-.011,-.073],[0,.011,-.077],.0021,M.metal,metal,5)
    if(lod===0){
      for(let i=-2;i<=1;i++)
        g.bar([0,.016+.012*i,-.071],[0,.016+.012*i,-.072],.0015,M.plain,ink,5,.0015,true)
      for(const s of [-1,1]){
        g.bar([s*.138,.082,-.013],[s*.138,.114,-.013],.0044,M.metal,metal,6)
        g.box(s*.14,.078,-.013,.007,.027,.029,M.cloth,strap)
      }
    }
  }
  if(p.role==="post")newspaper(g,p,lod)
  const {point:[x,y,z],axis}=chestGrip(p,side)
  const mass=.58+.42*p.build
  const fill=p.coat?.018:p.jacket?.01:0
  const belly=max(0,p.belly??0)
  const w=(p.feminine?.173:.18)*mass+fill+max(0,p.loose??0)*.009
  const first=g.at(side*.137,.109,-.013),last=g.at(-side*.137,.109,-.013)
  const path=[
    [...first,0,.28,-1,.022],[-.045*side,.168,-.182,0,.33,-1,.028],
    [.021*side,.26,-.137*mass-fill,0,.07,-1,.03],
    [.091*side,.375,-.118*mass-fill,.17*side,.35,-1,.031],
    [.113*side,.421,-.093*mass-fill,.11*side,.61,-1,.032],
    [.118*side,.433,-.051-fill*.39,.08*side,.9,-.61,.033],
    [.119*side,.448,-.008,.067*side,1,0,.033],
    [.121*side,.432,.048+fill*.36,.096*side,.82,.51,.033],
    [.119*side,.392,.087+fill,.11*side,.53,1,.032],
    [x+axis[0]*.064,y+axis[1]*.064,z-.015,.06*side,.3,1,.031],
    [x,y,z,0,.064,1,.021],
    [x-axis[0]*.065,y-axis[1]*.065,z-.002,0,.04,1,.031],
    [-.058*side,.203,.128*mass+fill+belly,-.23*side,.05,1,.031],
    [-w*.73*side,.161,.098*mass+fill+.896*belly,-.68*side,.01,1,.031],
    [-w*side,.131,.047+.58*belly,-.96*side,.01,.37,.031],
    [-(w+.022)*side,.108,-.011,-side,.17,.22,.028],
    [...last,-side,.23,.16,.023]
  ]
  webbing(f,path,strap,lod,.0042)
  if(lod===0){
    const t=f.child(-.052*side,.21,.134*mass+fill+belly,-.25*side)
    t.bar([-.018*side,.002,.001],[.006*side,-.024,.001],.0029,M.metal,0xa78e65,6)
  }
}
function backpack(f,p,lod){
  const c=p.bag,strap=tint(c,.68),pocket=tint(c,.866)
  const outer=tint(c,1.16)
  const metal=p.variant<.5?0x9f865b:0x877f74
  panelBag(f,[[.025,-.148,.028,.021,.56],[.038,-.153,.119,.066,.81],
    [.053,-.16,.143,.085,.93],[.112,-.157,.153,.099],
    [.291,-.157,.158,.092],[.352,-.148,.149,.089],
    [.398,-.137,.128,.081],[.423,-.132,.097,.063],
    [.438,-.126,.054,.047,.94],[.442,-.127,.012,.012,.83]],c,lod)
  panelBag(f,[[.062,-.233,.035,.01,.59],[.075,-.235,.104,.049,.88],
    [.093,-.237,.126,.055],[.176,-.232,.126,.056],
    [.189,-.229,.121,.057,.82],[.196,-.229,.12,.057,.96],
    [.214,-.221,.105,.053],[.222,-.212,.093,.029],
    [.224,-.204,.039,.009,.66]],pocket,lod)
  if(lod<=1){
    f.box(0,.316,-.25,.06,.031,.005,M.cloth,0x9b805a)
    const zip=[]
    for(let k=-8;k<=8;k++){
      const u=k/8
      zip.push([.126*u,.189-.006*u*u,-.289+.034*u**4])
    }
    line(f,zip,.0031,M.cloth,strap,4)
    line(f,[[-.043,.431,-.124],[-.033,.463,-.112],[0,.467,-.11],
      [.036,.463,-.112],[.043,.431,-.124]],.0091,M.cloth,strap,5)
    f.box(.079,.174,-.29,.008,.024,.004,M.metal,metal)
    if(lod===0){
      line(f,zip.map(([x,y,z])=>[x,y+.006,z-.0007]),.00089,M.cloth,outer,3)
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.014
        f.box(x,.315,-.253,.007,.004+.009*sin(j+1)**2,.001,M.cloth,pocket)
      }
    }
  }
  for(const sign of [-1,1]){
    const {point:[x,y,z],axis}=chestGrip(p,sign)
    const fill=p.coat?.018:p.jacket?.01:0
    const belly=max(0,p.belly??0)
    const w=(p.feminine?.174:.183)*(.64+.36*p.build)+fill+.007*max(0,p.loose??0)
    const path=[
      [.084*sign,.39,-.167,0,.21,-1,.038],
      [.111*sign,.425,-.116-fill,0,.63,-.861,.046],
      [.12*sign,.447,-.063-fill,.13*sign,.88,-.51,.047],
      [.119*sign,.449,-.017,.13*sign,1,-.08,.049],
      [.118*sign,.444,.026+fill*.46,.14*sign,.96,.29,.049],
      [.119*sign,.419,.061+fill*.7,.143*sign,.68,.63,.048],
      [.119*sign,.378,.096+fill,.23*sign,.34,1,.046],
      [x+axis[0]*.047,y+.047,z-.008,.21*sign,.24,1,.042],
      [x,y,z,.22*sign,.09,1,sign===1?.023:.043],
      [x-axis[0]*.048,y-.048,z-.006,.29*sign,.016,1,.036],
      [w*.773*sign,.188,.092+fill+belly*.923,.62*sign,0,1,.033],
      [w*.924*sign,.143,.048+.673*belly,.78*sign,0,.67,.024],
      [w*sign,.115,-.017,sign,0,.103,.024],
      [w*.919*sign,.108,-.074-fill,.93*sign,0,-.43,.024],
      [.127*sign,.098,-.158,.73*sign,0,-.74,.025]
    ]
    webbing(f,path,strap,lod,.005)
    if(lod===0){
      const k=f.child(w*.763*sign,.192,.1+fill+.923*belly,.464*sign)
      k.box(0,.009,0,.036,.008,.018,M.plain,ink)
      k.box(0,-.006,0,.036,.006,.016,M.plain,ink)
      for(const s of [-1,1])k.box(.016*s,.001,0,.005,.02,.017,M.plain,ink)
      k.box(.002,-.047,.006,.023,.078,.005,M.cloth,strap)
      const arch=[[.149*sign,.173,-.172],[.157*sign,.293,-.177],
        [.143*sign,.368,-.159],[.105*sign,.42,-.151],[.054*sign,.439,-.14],[0,.444,-.138]]
      line(f,arch,.0034,M.cloth,strap,4)
      f.box(.155*sign,.331,-.161,.006,.036,.009,M.metal,metal)
      for(let j=0;j<3;j++)f.box(.141*sign,.081+.012*j,-.19,.016,.005,.029,M.cloth,outer)
    }
  }
}
function greens(f,lod,seed){
  // Pale, cupped stems open into broad, crinkled leaves. The bends of
  // the midrib and side veins follow the same surface as the blade.
  const count=lod===0?5:3
  const color=tint(0x59713c,.956+.163*cos(5.38*seed))
  const length=.153+.024*sin(7.11*seed)
  for(let j=0;j<count;j++){
    const a=j*2.4+.47*seed,g=f.child(0,0,0,a)
    const height=length*(.974+.083*sin(j*4.32))
    const reach=.049+.031*cos(5.36*j+seed)
    const blade=tint(color,.959+.104*cos(j*2.31))
    function leaf(u,t){
      const b=2*u-1
      const width=.012+.022*sin(PI*t)**.84-.011*t**6
      const x=b*width*(1+.062*sin(38*t+seed+3*b))+.009*t*sin(4.52*t+seed)
      const y=t*height+.021*sin(PI*t)-.023*t**4+.004*sin(31*t+4*b)*b*b
      const z=reach*t**1.61+.009*b*b*sin(PI*t)-.01*sin(PI*t)
      const vein=abs(b)<.09
      const c=colorMix(vein?0xd2ce8d:0xa4ad64,blade,Math.min(1,1.34*t)*(vein?.619:1))
      return [x,y,z,.69+.29*t+.054*cos(33*t-11*abs(b)),c]
    }
    grid(g,lod===0?6:2,lod===0?8:4,M.cloth,blade,leaf)
    g.bar([0,0,0],leaf(.5,.43),.009,M.plain,0xc1c081,5,.0034)
    if(lod===0)for(let k=1;k<4;k++){
      const t=.21+.137*k
      for(const side of [-1,1]){
        const start=leaf(.5,t),end=leaf(.5+.39*side,t+.126)
        g.bar(start,end,.00087,M.plain,tint(blade,1.433),3,.00039)
      }
    }
  }
}
function produce(f,p,lod,y,i){
  const month=p.produce
  const leafy=i===1&&(month<4||month>8)
  const citrus=month<3||month>9
  const melon=month>=5&&month<=7
  const color=citrus?0xdb882d:melon?0x60753e:month<6?0xb74c31:0xb48a42
  if(lod>=2){
    oval(f,0,y,0,.18,.055,.18,M.cloth,leafy?0x77964c:color,8)
    return
  }
  const count=leafy?11:citrus?20:melon?10:16
  oval(f,0,y-.068,0,.185,.041,.185,M.cloth,leafy?0x384222:tint(color,.63),14)
  for(let j=0;j<count;j++){
    const a=j*2.4,d=(leafy?.166:.149)*Math.sqrt(j/count)
    const x=d*cos(a),z=d*sin(a)
    if(leafy){
      greens(f.child(x,y-.037+.017*cos(j*4.33),z,1.47-a),lod,j)
    }else{
      const r=(citrus?.038:melon?.057:.044)*(.986+.081*sin(j*8.1))
      const h=y+.05-.369*d+.014*cos(j*4.4)
      const c=tint(color,.93+.126*cos(a*2))
      const g=f.child(x,h,z,a*.84)
      if(lod===0){
        grid(g,melon?22:12,7,M.plain,c,(u,v)=>{
          const angle=TAU*u,t=PI*v
          const strip=melon?.078*sin(angle*9+.34*sin(11*v+j)):.014*cos(angle*7)
          const s=r*max(.005,sin(t))*(1+.131*strip)
          const y=-cos(t)*r*(melon?1.113:.953)
          return [s*cos(angle),y,s*sin(angle),.748+.187*sin(t)+.083*v,
            tint(c,1+strip*(melon?1.82:1))]
        },true)
        const yTop=r*(melon?1.109:.941)
        g.bar([0,yTop,0],[.006,yTop+.009,0],.0033,M.plain,0x53572c,5,.0019)
        if(j%3===0){
          grid(g,2,5,M.cloth,0x55743b,(u,v)=>
            [.007+.04*v,yTop+.005-.028*v*v+.003*sin(PI*u),.019*sin(PI*v)*(u-.5)+v*.008])
        }
      }else oval(g,0,0,0,r,r*.962,r,M.plain,c,7)
    }
  }
}
function basket(f,p,lod,i){
  const c=i?0xad8654:0xb68d53
  const n=lod===0?29:lod===1?14:8
  const h=-.471
  const plait=tint(c,.74)
  rings(f,[[0,h-.219,0,.01,.01,.51],[0,h-.216,0,.137,.138,.74],
    [0,h-.196,0,.151,.158,.88],[0,h-.048,0,.191,.193,1],
    [0,h-.011,0,.203,.202,.95],[0,h+.006,0,.196,.198,.97],
    [0,h+.0065,0,.185,.184,.75]],M.cloth,c,n)
  rings(f,[[0,h-.109,0,.003,.003,.22],[0,h-.101,0,.16,.162,.31],
    [0,h+.0065,0,.185,.184,.67]],M.cloth,plait,n)
  if(lod<=1){
    const strands=lod===0?22:9
    for(let j=0;j<strands;j++){
      const a=TAU*j/strands
      f.bar([.143*cos(a),h-.213,.15*sin(a)],[.205*cos(a),h,.203*sin(a)],.0035,M.wood,plait,4)
    }
    const weave=lod===0?13:4
    for(let j=0;j<weave;j++){
      const t=j/(weave-1),y=h-.205+t*.199,r=.153+.053*t
      rings(f,[[0,y,0,r,r,.84],[0,y+.005,0,r+.003,r+.003]],M.wood,j%3?c:plait,n)
    }
  }
  for(let j=0;j<4;j++){
    const a=(j+.5)*PI*.5
    line(f,[[0,.004,0],[.114*cos(a),h*.56,.114*sin(a)],[.204*cos(a),h,.204*sin(a)]],.0054,M.cloth,0x695840,4)
  }
  produce(f,p,lod,h,i)
}
function carryingPole(part,p,lod){
  part('pole',f=>{
    const color=0xae844c
    const pt=polePoint
    // Bend the bamboo slightly under the two loads.
    const r=.021
    for(let i=-6;i<6;i++){
      const z=i*.153
      f.bar(pt(z),pt(z+.153),r,M.wood,tint(color,1-.007*i),lod===0?10:6,r-.0006,i===-6||i===5)
    }
    for(const z of [-.831,-.61,-.317,-.036,.265,.57,.831]){
      const tie=Math.abs(z)>.8
      f.bar(pt(z-.012),pt(z+.012),.0235,tie?M.cloth:M.wood,tie?0x69432d:0x906831,7)
    }
    if(lod<=1)f.bar(pt(-.129),pt(.099),.027,M.cloth,0x4c4438,8)
  })
  for(let i=0;i<2;i++)part('basket'+i,f=>basket(f,p,lod,i))
}
function luggage(part,p,lod){
  switch(p.gear){
    case 1:
      part('shopping',f=>{
        if(p.role==="repair")return toolbox(f,p,lod)
        if(p.role==="clerk")return carrier(f,p,lod)
        if(p.role==="tailor")return tote(f,p,lod,true)
        if(p.parcel==="basket")marketBasket(f,p,lod)
        else if(p.parcel==="canvas")tote(f,p,lod)
        else carryBag(f,0,-.153,0,p.bag,lod)
        if(lod<2&&(p.produce<4||p.produce>9)){
          for(const sign of [-1,1])greens(f.child(.009*sign,-.195,.075*sign,1.4*sign),lod,p.variant+sign)
        }
      })
      break
    case 2:part('body',f=>backpack(f,p,lod));break
    case 3:
      part('umbrella',f=>{
        const height=.922+.048*p.variant
        f.bar([0,-.094,0],[0,height,0],.007,M.metal,steel,6)
        f.bar([0,-.113,0],[0,.017,0],.014,M.plain,ink,6,.013,true)
        f.bar([0,.721,0],[0,.786,0],.014,M.plain,ink,6)
      })
      part('canopy',f=>umbrella(f,0,0,0,(p.alley?.462:.508)+(p.alley?.043:.084)*p.variant,p.bag,false,lod,p))
      break
    case 4:
      if(p.porter)porterGear(part,p,lod)
      else carryingPole(part,p,lod)
      break
    case 5:part('body',f=>shoulderBag(f,p,lod));break
  }
}
export { umbrella, luggage }
