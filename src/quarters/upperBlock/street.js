import { M, PI, TAU, sin, cos, tint, unit } from '../../math.js'
import { paper } from './ink.js'

const steel=0x969381, iron=0x514a3e, soot=0x282522, tile=0xc5bfa7, plaster=0x9c917c, oxideRed=0x8c3a28
const pick=(r,a)=>a[Math.floor(r(0,a.length))]
const pipe=(f,a,b,d=.013,c=iron)=>f.bar(a,b,d,M.metal,c,4)

export function street(f,left,right,end,base,r){
  const print=paper(f.w)
  const span=right-left, mid=(left+right)/2, y=.11, top=2.774
  const side=f.child(right,0,0,-PI/2)
  const column=(a,b,d)=>f.box((a+b)/2,(y+top)/2,d/2,b-a,top-y,d,M.peel,plaster,[.53,.61,.87,.74],7)
  const lintel=base-top
  f.box(mid,top+lintel*.5,end/2,span,lintel,end,M.peel,0x958b77,[.71,.65,.89,.9],2)
  // Four bays have independent setbacks. The deep, open-sided recess on
  // the end has a second counter facing the uphill side of the crossing.
  const stop=2.48
  f.panel(mid,(y+top)/2,end,span,top-y,M.brick,0x866855,[.56,.47,.9,.85])
  f.face([left,y,1.09],[left,y,end],[left,top,end],[left,top,1.09],M.brick,0x876950,[.52,.43,.87,.82])
  side.panel((stop+end)/2,(y+top)/2,0,end-stop,top-y,M.peel,plaster,[.48,.46,.86,.89])
  for(const [a,b,d] of [[left,left+.231,1.09],[-1.98,-1.683,1.11],[-.218,.134,.82],[1.202,1.518,stop],[right-.263,right,.266]])column(a,b,d)
  f.panel((left+.231-1.98)/2,(y+top)/2,1.09,-1.98-left-.231,top-y,M.plank,0x352c21,.58)
  f.panel(-.9505,(y+top)/2,.717,1.465,top-y,M.plank,0x44382a,.64)
  f.panel(.668,(y+top)/2,.161,1.068,top-y,M.shutter,0x7f8279,[.45,.52,.79,.85])
  f.panel((1.518+right)/2,(y+top)/2,stop,right-1.518,top-y,M.peel,0x676358,[.49,.45,.59,.61])
  // A continuous soot-stained drip and a concrete corner slab. No support
  // projects into the stair lane and the lower edge stays above head height.
  f.box((1.18+right)/2,2.97,1.068,right-1.18+.764,.151,3.756,M.concrete,0x8a8373,[.79,.71,.88,.93],1)
  f.box(mid,base-.077,-.043,span+.184,.134,.132,M.peel,0x918877,.98,1)
  f.w.detail(1,()=>{
    for(const x of [-1.852,-.043,1.36,right-.13]){
      f.box(x,.403,-.007,.282,.61,.029,M.block,0x666355,.82,1)
      f.panel(x,1.684,-.016,.247,1.943,M.tile,0xb1ae99,[.53,.61,.88,.74])
    }
    f.box(.664,.169,.134,1.072,.094,.085,M.metal,iron)
    for(const x of [.153,1.179])f.box(x,1.429,.144,.052,2.631,.087,M.metal,steel,.88,1)
    f.box(.657,2.574,.017,1.11,.347,.289,M.metal,0x706b58,.83)
    f.box(.672,.19,.082,.134,.114,.053,M.metal,iron,.82,1)
    f.box(.674,.135,.054,.054,.082,.04,M.metal,0x916941,.93,1)
    for(const x of [-1.846,-.047,1.36])f.box(x,2.803,-.045,.309,.108,.112,M.concrete,0x756858,.91,1)
  })
  entrance(f.child(-.95,y,.575),print)
  sundries(f.child((left+.231-1.98)/2,y,0),-1.98-left-.231,r,print)
  bowlShop(f.child(1.518,y,0),right-1.518,r,print)
  returns(side,stop,end,r)
  backDoors(f,left,right,end,r)
}

function entrance(f,print){
  const c=0x4b5548
  f.panel(0,1.221,.09,1.405,2.413,M.metal,c,.81)
  f.panel(0,1.032,.081,1.285,1.996,M.plank,0x62493a,.81)
  f.box(0,-.005,-.248,1.479,.222,.788,M.stone,0x817a6c,.84,1)
  f.w.detail(1,()=>{
    for(const x of [-.685,0,.685])f.box(x,1.24,.076,.079,2.438,.124,M.metal,c,.98,7)
    for(const y of [.21,.953,1.941,2.393])f.panel(0,y,.015,1.351,.081,M.metal,c,.9)
    for(const s of [-1,1]){
      const x=.331*s
      f.box(x,1.425,.063,.557,.861,.038,M.glass,0x343d39,.58,1)
      f.box(x,2.173,.067,.589,.346,.043,M.glass,0x43514b,.59,1)
      for(let k=-2;k<=2;k++)f.box(x+.104*k,1.679,.032,.017,1.361,.026,M.metal,iron,.9,7)
      f.box(s*.068,.991,-.002,.112,.166,.051,M.metal,iron,.94,1)
      pipe(f,[s*.056,.958,-.046],[s*.056,1.061,-.046],.016,steel)
      for(const y of [.958,1.061])pipe(f,[s*.056,y,-.046],[s*.056,y,.007],.013,steel)
    }
    print(f,'note',.317,1.488,.014,.256,.221)
    f.lamp(0,2.182,-.37,.94,.23,1.35)
    f.box(0,2.585,-.31,.229,.161,.174,M.metal,iron,.9,2)
    f.box(0,2.495,-.31,.18,.056,.127,M.light,0xdca861,.69,2)
  })
}

function folded(g,r,w,h,c,style){
  const phase=r(.3,6)
  const arcs=[0,.103,.387,.485,.568,.852,1]
  const depths=[.037,-.004,-.012,.003,-.018,-.01,.03]
  const edges=style===0?[0,.206,.247,.691,.741,1]:[0,.454,1]
  const at=(u,j)=>{
    const v=arcs[j],bend=sin(v*PI),x=(u-.5)*w
    const wave=sin(phase+u*8.3+v*.811)
    return [x,h*v+bend*.006*wave+(j===0?.0015:0),depths[j]+bend*.012*wave]
  }
  const back=(u,top)=>[(u-.5)*w,top?h:-.002,.287]
  for(let k=0;k<edges.length-1;k++){
    const u=edges[k],v=edges[k+1]
    const dye=style===0&&k%2?tint(c,.69):c
    for(let j=0;j<arcs.length-1;j++){
      const a=at(u,j),b=at(v,j),d=at(u,j+1),e=at(v,j+1)
      const c0=style===1&&j===1?tint(dye,1.24):dye
      const oc=[.58,.91,.87,.53,1,.84]
      g.face(a,b,e,d,M.cloth,c0,oc[j],[u,arcs[j],v-u,arcs[j+1]-arcs[j]])
    }
    g.face(at(u,6),at(v,6),back(v,1),back(u,1),M.cloth,dye,.89)
    g.face(at(u,0),at(v,0),back(v,0),back(u,0),M.cloth,dye,.57)
  }
  for(const u of [0,1]){
    for(let j=0;j<arcs.length-1;j++){
      const a=at(u,j),b=at(u,j+1)
      const s=p=>[p[0],p[1],.287]
      g.face(a,s(a),s(b),b,M.cloth,c,j===2?.46:.73)
    }
  }
}

function sundries(f,w,r,print){
  const half=w/2, dye=0x526959
  f.box(0,.446,.31,w-.06,.892,.535,M.plank,0x74563f,[.42,.45,.85,.87],5)
  f.box(0,.905,.31,w-.012,.052,.613,M.wood,0x5a4436,.94)
  f.panel(0,2.216,.052,w,.873,M.shutter,dye,[.81,.76,.61,.72])
  f.box(-.137,2.343,-.036,1.764,.608,.179,M.wood,0x524637,.94,1)
  print(f,'shop',-.137,2.343,-.129,1.704,.58,.88)
  f.w.detail(1,()=>{
    f.box(0,1.793,.04,w-.014,.056,.063,M.metal,iron)
    for(let i=0;i<=4;i++)f.box((w-.12)*(i/4-.5),.427,.038,.042,.815,.052,M.wood,0x533926,.87,7)
    for(const y of [.076,.783])f.box(0,y,.036,w-.054,.066,.064,M.wood,0x5f4533,.84,1)
    for(const y of [.531,.989,1.368,1.765,2.136])
      f.box(0,y,.878,w-.072,.046,.412,M.wood,0x644931,.83,1)
    for(const x of [-half+.034,-.238,.594,half-.034])
      f.box(x,1.131,.858,.05,2.262,.422,M.wood,0x634a34,.82,7)
    // Rows stop at the actual timber shelf tops. Keep a continuous return
    // underneath each parcel where one narrower bundle rests on another.
    f.w.detail(2,()=>{
      for(let n=0;n<3;n++)for(let j=0;j<2;j++){
        const x=[-.822,.181,.997][n]
        let y=1.012+.379*j
        const layers=n===0||j===1&&n===2?2:3
        for(let k=0;k<layers;k++){
          const w=(n===0?r(.684,.889):r(.485,.622))
          const h=(layers===2?r(.122,.155):r(.076,.109))
          const color=pick(r,[0xb68980,0xb5a68c,0x748d8e,0xa5a274,0x718b7c,0x887688])
          const dx=(k-1)*.018+r(-.032,.019)
          folded(f.child(x+dx,y,r(.653,.693),r(-.063,.068)),r,w,h,color,(j+k+n)%3)
          y+=h
        }
      }
    })
  })
  f.w.detail(2,()=>{
    const rod=.997
    pipe(f,[-half,1.754,.156],[-half+rod,1.754,.156],.018)
    pipe(f,[-half+rod,1.754,.156],[-half+rod,1.791,.037],.014)
    for(let i=0;i<4;i++){
      const x=.108+.235*i-half,h=r(.435,.64)
      const c=[0x889593,0xceb88a,0xac8378,0x8b9a84][i]
      const pt=(u,v)=>[x+(u-.5)*.225,1.769-h*v+.009*v*sin(u*7),.13+.012*v*sin(u*11+i)]
      const rows=[0,.734,.769,.845,.88,1]
      for(let n=0;n<5;n++)for(let k=0;k<6;k++){
        const a=k/6,b=(k+1)/6,y=rows[n],z=rows[n+1]
        f.face(pt(a,z),pt(b,z),pt(b,y),pt(a,y),M.cloth,n%2?tint(c,.67):c,[.79,.99,.86,.74])
      }
      f.box(x,1.763,.131,.026,.061,.039,M.wood,0x936f49,.93,1)
    }
    for(let n=0;n<3;n++){
      const x=-.119+.301*n
      for(let i=0;i<7-n;i++){
        const dx=x+r(-.012,.012),z=r(.172,.216)
        f.box(dx,.942+i*.022,z,.267,.022,.195,M.cloth,0xc0b598,.94,5)
        f.panel(dx,.951+i*.022,z-.101,.274,.004,M.cloth,n?0x426357:0x88544a)
        if(i===6-n)print(f,'book',dx,.954+i*.022,z,.271,.193,.92,true)
      }
    }
    const stand=f.child(.959,.931,.242,.106)
    stand.box(0,.172,0,.385,.344,.142,M.plank,0x766144,.88,5)
    stand.floor(0,.345,0,.364,.117,M.plain,0x2f2c27,.74)
    for(const s of [-1,1]){
      stand.box(0,.353,s*.068,.388,.022,.012,M.wood,0x896e46,.86,4)
      stand.box(s*.187,.353,0,.012,.022,.122,M.wood,0x896e46,.93,4)
    }
    print(stand,'book',0,.187,-.074,.327,.304)
    for(let i=0;i<13;i++){
      const x=r(-.142,.142),z=r(-.037,.037)
      const y=r(.411,.501)
      pipe(stand,[x,.34,z],[x*1.14,y,z],.006,pick(r,[0x4a5256,0xb49a56,0xa84d35]))
      stand.bar([x*1.14,y,z],[x*1.16,y+.018,z],.006,M.wood,0xc3aa7e,4,.0014)
      pipe(stand,[x*1.16,y+.018,z],[x*1.162,y+.02,z],.0014,0x39332d)
    }
  })
}

function bowlShop(f,w,r,print){
  const counter=w-.667
  const side=f.child(w,0,0,-PI/2)
  const top=.819
  f.box(counter*.5+.022,top*.5,.427,counter,top,.665,M.metal,0x68716c,[.42,.53,.82,.91],7)
  f.box(counter*.5+.022,top+.024,.425,counter+.09,.048,.725,M.glass,0x7b807a,.78)
  side.box(1.667,top*.5,.443,1.568,top,.653,M.tile,tile,[.47,.43,.78,.74],7)
  side.box(1.668,top+.019,.438,1.614,.038,.725,M.glass,0x828378,.79)
  f.box(w/2,1.254,2.45,w-.055,2.503,.062,M.tile,0x9e9d8d,[.51,.46,.57,.61],5)
  f.box(.35,1.982,.189,.48,1.114,.06,M.wood,0x573728,.93,1)
  print(f,'name',.35,1.982,.155,.445,1.075,.91)
  print(f,'noodle',.368,.45,.088,.517,.479,.88)
  print(f,'price',1.187,.451,.089,.752,.472,.92)
  print(f,'drink',2.029,.453,.089,.695,.449,.89)
  const menu=side.child(2.843,1.241,-.064)
  menu.box(0,0,0,.783,1.313,.129,M.wood,0x68523f,.91,1)
  print(menu,'menu',0,0,-.069,.747,1.273,.98)
  f.w.detail(3,()=>{
    for(const [x,y] of [[-.339,.607],[.352,.603],[-.31,-.6],[.334,-.606]]){
      menu.panel(x,y,-.073,.014,.014,M.metal,iron)
      menu.panel(x,y,-.074,.011,.003,M.glass,steel)
    }
    for(const [x,y,z] of [[.141,.649,.085],[.602,.654,.085],[.847,.663,.086],[1.519,.668,.086],[1.709,.66,.085],[2.333,.656,.085]]){
      f.face([x-.029,y-.019,z],[x+.034,y-.012,z],[x+.022,y+.064,z],[x-.034,y+.058,z],M.cloth,0xa89c7c,.9)
    }
    // Rolled lips and pale rings on a wiped metal counter.
    for(let i=0;i<4;i++){
      const x=[1.181,1.375,1.639,1.807][i],z=[.306,.281,.335,.553][i]
      const point=(j,rad)=>[x+rad*sin(j*TAU/13),top+.0486+i*.00014,z+rad*cos(j*TAU/13)]
      for(let j=3-i;j<12;j++){
        f.face(point(j,.092),point(j+1,.092),point(j+1,.097),point(j,.096),M.glass,0x796850,.76)
      }
    }
    f.panel(counter*.5+.022,top+.032,.059,counter+.087,.006,M.metal,0x817b69,.87)
    f.panel(counter*.5+.022,top+.009,.061,counter+.087,.004,M.glass,0x686456,.78)
  })
  f.w.detail(1,()=>{
    for(const x of [.034,.711,1.617,counter+.01]){
      f.box(x,.422,.093,.032,.815,.037,M.metal,steel,.98,1)
    }
    for(const x of [.154,.548])pipe(f,[x,2.511,.191],[x,2.674,.191],.012)
    for(const z of [.168,2.17])pipe(f,[.018,1.868,z],[.018,2.67,z],.031)
    const lower=f.child(0,0,2.122)
    lower.box((w-.811)/2,.375,0,w-.829,.75,.577,M.plank,0x514436,.76,7)
    lower.box((w-.811)/2,.772,0,w-.822,.044,.596,M.glass,0x847e70,.82,1)
    lower.box(.806,1.65,.144,1.417,.748,.31,M.wood,0x5a4234,.76,1)
    for(let n=0;n<3;n++){
      lower.panel(.344+.466*n,1.667,-.013,.384,.613,M.glass,0x414744,.78)
      lower.panel(.344+.466*n,1.663,-.017,.409,.026,M.wood,0x705e4a,.78)
    }
    f.box(1.581,2.59,.946,1.02,.149,.17,M.metal,iron,.87,2)
    f.box(1.58,2.489,.945,.929,.063,.094,M.light,0xe4d4ac,.76,2)
    f.lamp(1.581,2.366,.93,.55,.31,1.94)
    f.w.detail(2,()=>{
      counterware(f,side,r,top+.048)
      pantry(lower,r,print)
    })
  })
}

function counterware(f,side,r,y){
  // Every flared lip turns back inside the bowl below its neighbour.
  // Adjacent dishes use the same ring positions, including slight offsets.
  const bowl=(g,x,z,n,scale=1)=>{
    const count=14
    const rim=(dy,d,dx,dz)=>Array.from({length:count},(_,j)=>{
      const a=j*TAU/count
      return [x+dx+d*scale*sin(a),y+dy*scale,z+dz-d*scale*cos(a)]
    })
    // Smooth porcelain uses radial normals. A narrow blue band sits inside
    // the profile, with a rolled edge and an inward normal in the cavity.
    const normals=(slope,sign=1)=>Array.from({length:count},(_,j)=>{
      const a=j*TAU/count
      return g.dir(unit([sign*sin(a),slope,-sign*cos(a)]))
    })
    const foot=normals(-.961),shoulder=normals(-.42),rimSide=normals(-.16)
    const up=normals(.72),lipIn=normals(1.41,-1),center=normals(.81,-1)
    const join=(a,b,c,shade,low,high)=> {
      for(let j=0;j<count;j++){
        const k=(j+1)%count
        g.w.emit(g.at(...a[j]),g.at(...a[k]),g.at(...b[k]),g.at(...b[j]),M.glass,c,shade,
          [j/count,0,1/count,.09],[low[j],low[k],high[k],high[j]])
      }
    }
    const step=.029
    let inside=rim(0,.051,0,0)
    const porcelain=pick(r,[0xd3cebe,0xcacbbf,0xb5c3bf,0xd3cdb9])
    let dx=0,dz=0
    for(let i=0;i<n;i++){
      const h=.079+i*step
      dx+=r(-.003,.003);dz+=r(-.003,.003)
      const outside=rim(h-.009,.102,dx,dz)
      const edge=rim(h-.004,.104,dx,dz)
      const lip=rim(h,.103,dx,dz)
      const enamel=tint(porcelain,r(.91,1.045))
      join(inside,outside,enamel,[.62,.64,.95,.95],foot,shoulder)
      join(outside,edge,(i%3&&scale===1)?0x4d6881:enamel,.95,shoulder,rimSide)
      join(edge,lip,enamel,1.04,rimSide,up)
      inside=rim(h-.002,i===n-1?.095:.089,dx,dz)
      join(lip,inside,enamel,.93,up,lipIn)
    }
    const floor=.018+(n-1)*step, bottom=rim(floor,.054,dx,dz)
    join(inside,bottom,porcelain,[.88,.88,.66,.66],lipIn,center)
    for(let j=0;j<count;j+=2)
      g.face([x+dx,y+scale*floor,z+dz],bottom[j],bottom[(j+1)%count],bottom[(j+2)%count],M.glass,porcelain,.66)
  }
  bowl(f,2.281,.265,6);bowl(f,2.014,.314,3);bowl(f,2.211,.555,7)
  bowl(f,.891,.518,3,.83)
  for(let i=0;i<3;i++){
    const x=1.157+i*.231,z=[.362,.283,.321][i]
    f.bar([x,y,z],[x,y+.16,z],.085,M.metal,steel,12,.097)
    f.bar([x,y+.137,z],[x,y+.143,z],.096,M.plain,[0x5f2615,0x53412a,0x684522][i],12,.096,1)
    const q=x+r(-.072,.08),t=y+r(.234,.345)
    pipe(f,[x,y+.1,z],[q,t,.234],.009,steel)
    f.w.detail(3,()=>{
      f.bar([q,t-.031,.236],[q,t+.016,.225],.013,M.metal,0xb5ab96,6,.016,1)
      f.bar([x,y+.149,z],[x,y+.161,z],.099,M.metal,0xbab399,12,.099)
      for(let n=0;n<12;n++){
        const dx=(n%4-1.5)*.033+r(-.008,.008),dz=(Math.floor(n/4)-1)*.034+r(-.006,.006)
        const a=x+dx,b=z+dz,h=y+.144,w=r(.003,.009),d=r(.003,.007)
        f.face([a-w,h,b-.001],[a+.001,h,b-d],[a+w,h+r(.0001,.0019),b+.003],[a+.001,h,b+d],
          M.plain,pick(r,[0x823217,0xa65521,0xdcb167,0x744221]))
      }
    })
  }
  for(const x of [.263,.465,.628]){
    f.bar([x,y,.329],[x,y+.24,.329],.06,M.metal,0x5b4d3a,7,.075,1)
    f.w.detail(3,()=>{
      for(let i=0;i<10;i++){
        const dx=r(-.045,.045)
        f.bar([x+dx,y+.234,.332+r(-.036,.036)],[x+dx*1.33,y+r(.327,.431),.329+r(-.042,.042)],.0048,M.wood,0xa17843,3)
      }
    })
  }
  const g=side.child(1.402,y-.01,.427)
  g.bar([0,0,0],[0,.354,0],.238,M.glass,0x928670,16,.253,1)
  g.bar([0,.347,0],[0,.354,0],.252,M.glass,0x746956,16,.273)
  g.bar([0,.354,0],[0,.418,0],.273,M.glass,steel,16,.111,1)
  g.bar([0,.418,0],[0,.469,0],.034,M.metal,soot,6,.053,1)
  for(const s of [-1,1])g.box(s*.268,.286,0,.104,.038,.12,M.metal,iron)
  g.w.detail(3,()=>{
    for(const [v,d,c] of [[.027,.244,0x6f5235],[.063,.246,0x74573b],[.304,.257,0x9d937e],[.347,.257,0x655947]]){
      g.bar([0,v-.011,0],[0,v,0],.237+.015*v/.354,M.metal,c,16,d)
    }
    for(let k=0;k<20;k++){
      const a=TAU*k/20,t=r(.04,.198)
      const pt=(u,v)=>[sin(u)*(.248-.035*v),.299-v,cos(u)*(.248-.035*v)]
      g.face(pt(a,t),pt(a+.022,t*.72),pt(a+.05,.024),pt(a,.01),M.metal,0x725230,.81)
    }
  })
}

function returns(f,stop,end,r){
  const span=end-stop
  f.panel(stop+span*.5,.379,-.009,span,.559,M.block,0x69685a,[.44,.48,.76,.74])
  f.panel(end-1.68,1.839,-.012,1.48,.847,M.wood,iron)
  f.panel(end-1.68,1.852,-.025,1.381,.761,M.glass,0x35403f,.77)
  f.w.detail(1,()=>{
    for(let i=-4;i<=4;i++)
      f.panel(end-1.68+i*.152,1.85,-.044,.025,.798,M.metal,iron)
    f.box(end-1.68,1.418,-.062,1.56,.088,.134,M.concrete,0x8e8b76,.95,1)
    f.box(end-1.68,2.28,-.11,1.72,.094,.233,M.concrete,0x85836e,.97,1)
    f.w.detail(2,()=>{
      const n=39,phase=r(0,7)
      const edge=i=>{
        const x=stop+i*(span/n)
        const leak=.192/(1+((x-3.521)/.181)**2)
        const top=.697+.041*sin(x*4.711+phase)+.046*sin(x*8.27)+r(-.05,.057)+leak
        return [x,top,-.012]
      }
      let a=edge(0)
      for(let i=1;i<=n;i++){
        const b=edge(i),lo=p=>[p[0],.53,-.012]
        const uv=p=>[p[0]/3.5,p[1]/3.5]
        f.face(lo(a),lo(b),b,a,M.peel,0x827960,[.61,.63,.87,.81],[...uv(lo(a)),...uv(lo(b)),...uv(b),...uv(a)])
        if(r()<.38){
          const x=a[0]
          f.face([x,.59,-.016],[x+.044,.612,-.016],[x+.063,a[1]+.016,-.016],[x+.021,a[1]+.049,-.016],M.render,0x9a9178,.78)
        }
        a=b
      }
    })
  })
}

// The rear stair and small storeroom openings are blind. The lower skin
// continues behind every door so a missing close group cannot expose the lot.
function backDoors(f,left,right,end,r){
  const rear=f.child((left+right)/2,0,end,PI)
  const other=f.child(left,0,end*.5,PI/2)
  f.w.detail(1,()=>{
    rear.box(-.147,1.239,-.042,1.233,2.262,.097,M.wood,0x40372e,.88,1)
    rear.panel(-.147,1.236,-.095,1.079,2.148,M.plank,0x684b39,[.49,.58,.84,.83])
    rear.panel(-.147,1.822,-.098,.97,.622,M.glass,0x333833,.77)
    for(const f of [other,rear]){
      const span=f===rear?right-left:end
      const p=f===rear?2.971:1.579
      f.panel(0,.34,-.007,span,.464,M.block,0x6f6455,[.57,.52,.8,.76])
      for(const x of [-p,p]){
        f.box(x,1.776,-.027,1.213,.812,.069,M.metal,iron,.84,1)
        f.panel(x,1.766,-.065,1.115,.72,M.mesh,0x48493c,.79)
        f.box(x,1.387,-.059,1.278,.074,.126,M.concrete,0x857862,.92,1)
        for(let n=-2;n<=2;n++)f.panel(x+n*.193,1.746,-.077,.026,.769,M.metal,0x686051)
      }
    }
  })
  f.w.detail(2,()=>{
    for(const y of [.247,.96,1.485,2.181])rear.box(-.147,y,-.104,1.086,.076,.034,M.wood,0x514133,.97,1)
    for(const x of [-.331,-.022,.204])rear.panel(x,1.861,-.125,.031,.626,M.metal,0x564639)
    rear.box(.248,1.034,-.127,.123,.154,.044,M.metal,iron,.88,1)
    rear.box(.237,1.045,-.151,.048,.062,.024,M.metal,0x99784d,.93,1)
    for(const f of [other,rear]){
      const span=f===rear?right-left:end
      const x=-span*.5+.318
      pipe(f,[x,.065,-.063],[x,3.584,-.063],.043,0x846e58)
      for(let k=0;k<4;k++){
        const y=3.746+k*2.865
        const dx=x+(k%2?.102:0)
        pipe(f,[x,y-.166,-.063],[dx,y+.086,-.063],.043,0x846e58)
        const join=y+(k===3?2.137:2.511)
        pipe(f,[dx,y+.086,-.063],[dx,join,-.063],.043,0x846e58)
        pipe(f,[dx,join,-.063],[x,k===3?join+.076:y+2.699,k===3?.029:-.063],.043,0x846e58)
        pipe(f,[dx,y+.071,-.063],[x+.746,y+.357,.014],.031,0x776352)
        f.panel(dx,y+.213,-.112,.137,.073,M.metal,iron)
      }
      for(let i=0;i<11;i++){
        const k=span*((i+r(-.23,.22))*.082-.425),h=r(.07,.271)
        f.face([k,.436,-.013],[k+.196,.487,-.013],[k+.12,h+.64,-.013],[k-.023,h+.619,-.013],M.peel,0x837460,.84)
      }
    }
  })
}

// A working shelf behind the serving counter. Each bottle is set against
// the wall of the recessed cupboard, not against the front of the shelf.
function pantry(g,r,print) {
  const counter=.794
  const bottle=(x,z,h,kind)=>{
    const f=g.child(x,counter,z,r(-.13,.113))
    const c=kind==='soy'?0x50331d:0x342516
    f.bar([0,0,0],[0,h*.631,0],.046,M.glass,c,8,.052)
    f.bar([0,h*.631,0],[0,h*.781,0],.052,M.glass,c,8,.023)
    f.bar([0,h*.781,0],[0,h*.939,0],.023,M.glass,c,8,.025)
    f.bar([0,h*.918,0],[0,h,0],.025,M.metal,kind==='soy'?0xa84025:0x806536,8,.025,1)
    print(f,kind,0,h*.366,-.052,.071,.096)
  }
  g.w.detail(3,()=>{
    bottle(.193,.063,.276,'soy')
    bottle(.334,.019,.297,'vinegar')
    bottle(.504,.053,.271,'soy')
  })
  // Chopping board and an enamel basin below a bib tap. Flat parts tucked
  // into the tile grout carry the shelf, rail and the pipe elbow.
  const basin=g.child(1.817,counter,-.033)
  basin.bar([0,0,0],[0,.127,0],.173,M.glass,0x9c9989,12,.226)
  basin.bar([0,.123,0],[0,.138,0],.229,M.glass,0x7e4333,12,.229,1)
  basin.bar([0,.138,0],[0,.141,0],.208,M.glass,0x767e79,12,.209,1,.88)
  pipe(basin,[.024,.322,.364],[.024,.322,.122],.017,steel)
  pipe(basin,[.024,.322,.125],[.024,.257,.094],.019,steel)
  pipe(basin,[.024,.352,.173],[.024,.296,.173],.023,steel)
  pipe(basin,[-.034,.358,.173],[.082,.358,.173],.011,oxideRed)
  g.box(2.29,1.31,.273,.045,1.13,.041,M.metal,0x7b7768,.78,7)
  pipe(g,[2.288,1.116,.269],[1.841,1.116,.269],.017,0x827f75)
  const board=g.child(.955,counter,-.032,.074)
  board.bar([0,0,0],[0,.052,0],.211,M.wood,0x8e6840,11,.214,1,.86)
  board.bar([0,.013,0],[0,.022,0],.215,M.metal,iron,11,.215)
  const rack=g.child(2.118,1.984,.188)
  pipe(rack,[-.46,0,0],[.46,0,0],.012,iron)
  for(const x of [-.451,.451])pipe(rack,[x,0,0],[x,0,.129],.012,iron)
  for(let j=0;j<3;j++){
    const x=-.315+j*.175,drop=r(.273,.343)
    pipe(rack,[x,0,0],[x-.018,-drop,-.023],.009,steel)
    if(j<2){
      rack.bar([x-.018,-drop-.034,-.027],[x-.018,-drop-.045,-.079],.062,M.glass,0x7f7c70,7,.031,1,.92)
      rack.bar([x-.018,-drop-.034,-.026],[x-.018,-drop-.034,-.032],.062,M.metal,steel,7,.059,1)
    }else{
      rack.box(x-.019,-drop-.044,-.024,.091,.117,.012,M.metal,steel,.91,1)
    }
  }
  // A rag looped over the bar has a higher dry end and a darker wet hem.
  for(let n=0;n<6;n++){
    const at=(j,t)=>[.15+j*.042,.013-t*(.389+.023*sin(j*2.71)),t*.011*sin(j*1.89)-.014]
    rack.face(at(n,1),at(n+1,1),at(n+1,0),at(n,0),M.cloth,0x9f9477,[.47,.53,.99,.83])
    rack.floor(.171+n*.042,.013,.006,.042,.04,M.cloth,0x948765,.93)
  }
  g.w.detail(3,()=>{
    const flask=g.child(1.323,counter,.055,.192)
    thermos(flask)
    const bead=g.child(0,0,-.278)
    for(let j=0;j<3;j++){
      const x=.343+.463*j
      g.box(x+.14,1.615,-.023,.038,.043,.021,M.metal,0xb29e79,.94,1)
      g.box(x+.14,1.615,-.041,.056,.037,.017,M.metal,0x7c7464,.95,1)
      bead.panel(x,.406,-.016,.051,.448,M.wood,0x493527,.87)
    }
    for(let j=0;j<12;j++){
      const dx=r(-.13,.13),dz=r(-.12,.12)
      board.face([dx,.0523,dz],[dx+.007,.0523,dz],[dx+.048,.0525,dz+.057],[dx+.039,.0525,dz+.074],M.wood,0x6d573d,.84)
    }
  })
}

function thermos(f){
  const vermilion=0x883d2c, bakelite=0x3f3127
  const sections=[
    [0,.022,.076,.078,bakelite],
    [.022,.262,.074,.072,vermilion],
    [.262,.284,.073,.073,0x93654a],
    [.284,.321,.072,.047,0x976354],
    [.321,.348,.047,.048,bakelite],
    [.348,.376,.048,.048,0xb49267]
  ]
  for(const [a,b,d,e,c] of sections)
    f.bar([0,a,0],[0,b,0],d,M.glass,c,10,e,1)
  for(const y of [.036,.249])f.bar([0,y,0],[0,y+.007,0],.075,M.glass,0xc0a472,10,.075)
  const handle=[[.071,.08,0],[.113,.102,0],[.116,.239,0],[.069,.268,0]]
  for(let i=1;i<handle.length;i++)pipe(f,handle[i-1],handle[i],.012,bakelite)
  for(let j=0;j<6;j++){
    const angle=j*TAU/6
    const pt=(a,d)=>[cos(a)*d,.169+sin(a)*d,-.075]
    f.face(pt(angle,.007),pt(angle+.064,.025),pt(angle+.485,.031),
      pt(angle+.895,.019),M.cloth,j%2?0xc99272:0xc4a576,.89)
  }
}
