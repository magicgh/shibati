// A family iron shop and pot mender beneath a brick-and-timber dwelling.
// The shop is a shallow display, fully backed by the old party walls.
import { M, PI, TAU, cos, sin, floor, min, max, rng, tint, mix, hypot, unit, exp } from '../math.js'
import { finishCounter, finishForge, finishScale, packageTag, repairWok } from './hardwareInk.js'

const soot=0x272522,iron=0x494945,rust=0x754734,pine=0x775339,beam=0x47372b,zinc=0x9d9b89
const pick=(r,a)=>a[floor(r(0,a.length))]
const rod=(f,a,b,d,col,mat=M.metal)=>f.bar(a,b,d,mat,col,4)
const xy=(x,y,z,w,h)=>[[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]]

// Locally painted strokes in a 100-unit em. Pressure, lean and the frayed
// ends survive without any font, atlas or additional texture bindings.
const brush={
  五:[[14,16,85,11],[46,15,32,86],[19,47,69,40,67,84],[5,90,92,84]],
  金:[[47,6,30,27,4,45],[48,9,66,27,92,38],[24,41,74,37],[15,59,82,54],[49,39,47,89],
     [20,68,31,80],[77,64,63,78],[8,93,92,86]],
  日:[[20,12,21,91],[20,16,79,9,77,90],[21,52,73,46],[20,86,77,83]],
  杂:[[13,27,64,19,62,41,83,42,88,32],[41,4,36,28,11,49],[9,65,87,56],[49,47,48,91,36,87],
     [30,70,8,90],[62,65,88,85]],
  补:[[14,8,24,20],[6,31,34,26,3,62],[22,45,21,92],[40,45,30,53],[25,53,39,65],
     [59,6,58,92],[60,34,87,48]],
  锅:[[18,6,4,34],[14,19,30,17],[9,39,31,36],[4,57,32,54],[20,38,19,87,33,76],
     [45,11,46,33],[45,11,83,8,82,30,46,32],[39,48,39,92],[39,48,90,44,89,90,76,86],
     [65,36,61,59,48,76],[64,57,77,73]]
}
function lettering(f,label,size,vertical,r,col){
  const space=size*1.16
  for(let i=0;i<label.length;i++){
    const offset=(i-(label.length-1)/2)*space
    const x=(vertical?0:offset)+size*r(-.019,.019)
    const y=(vertical?-offset:0)+size*r(-.035,.035)
    for(const path of brush[label[i]]){
      for(let k=0;k+3<path.length;k+=2){
        const [a,b,c,d]=path.slice(k,k+4)
        const vx=c-a,vy=d-b,l=hypot(vx,vy),w=r(3.9,5.6),u=r(.79,1.21)
        const at=(s,t,z=0)=>{
          const h=50-b-vy*s-vx*t/l
          return [x+(a-50+vx*s-vy*t/l+h*.063)*size*.01,y+h*size*.01,z]
        }
        f.face(at(-1.2/l,-w),at(1+1.7/l,-w*u),at(1+2/l,w*u),at(-1.4/l,w),M.plain,
          tint(col,r(.925,1.054)),[.89,.95,.98,.96])
        if(r()<.41)f.face(at(.28,w*.9,-.0004),at(1.095,w*u+.82,-.0004),
          at(1.045,w*u+1.1,-.0004),at(.03,w+1.26,-.0004),M.plain,col,.84)
      }
    }
  }
}

function erosion(f,x,y,w,h,c,r,n){
  // Ragged edges of the lime wash and downward rust leaching.
  let z=0
  for(let i=0;i<n;i++){
    const l=x+w*r(-.43,.42),v=y+h*r(-.36,.31),d=w*r(.008,.072),t=h*r(.027,.136)
    z-=.00028
    f.face([l-d,v-t,z],[l+.4*d,v-t*.6,z],[l+d,v+.6*t,z],[l-d*.23,v+t,z],
      M.peel,tint(c,r(.72,1.21)),[.68,.89,.91,.98])
  }
}

function windowBay(f,w,r,barred){
  const paint=pick(r,[0x526454,0x746246,0x586662,0x684938])
  const shade=pick(r,[0x464439,0x383e39,0x494940,0x413b31])
  const h=1.38
  f.box(0,0,-.034,w+.129,h+.103,.07,M.wood,beam,.92,7)
  f.panel(0,0,-.074,w,h,M.plain,0x1d1c1a,.63)
  f.box(0,-.756,-.091,w+.286,.092,.194,M.concrete,0x97917a,.91,5)
  f.box(0,.765,-.064,w+.258,.112,.154,M.wood,0x5d4b39,.95,5)
  const open=!barred&&r()<.85
  for(const s of [-1,1]){
    const turn=open&&s>0?r(.26,.542):0
    const g=f.child(s*w*.5,0,-.08,-turn*s).child(-s*w*.25,0,0)
    g.box(0,0,0,w*.5-.012,h,.04,M.wood,paint,.93,7)
    g.panel(0,.004,-.023,w*.5-.09,h-.096,M.glass,tint(shade,r(.92,1.16)),[.93,1.13,.57,.46])
    g.panel(0,.004,-.026,.032,h-.055,M.wood,paint)
    for(const y of [.25,-.178])g.panel(0,y,-.029,w*.5-.04,.044,M.wood,paint)
    if(turn)f.face([.035,-.683,-.079],[w*.5,-.638,-.079],[w*.409,.669,-.079],
      [.173,.67,-.079],M.cloth,0x9a9377,[.52,.58,.24,.37])
    else if(r()<.53)g.panel(s*w*.116,-.39,-.025,w*.226-.039,.38,M.cloth,0xaca074,.83)
  }
  if(barred)f.w.detail(1,()=>{
    for(const h of [-.595,.573])f.box(0,h,-.218,w+.106,.035,.041,M.metal,iron,.9,5)
    for(const x of [-.5*w,.5*w])for(const y of [-.595,.573])
      f.box(x,y,-.139,.028,.035,.191,M.metal,rust,1,7)
    const n=Math.ceil(w/.131)
    for(let i=0;i<=n;i++)f.panel(w*(i/n-.5),-.012,-.241,.018,1.324,M.metal,i%4?iron:rust)
  })
}

function shell(f,w,d,r){
  const a=w/2,b=d/2,peak=d*r(.41,.54),rim=r(5.22,5.55),top=rim+r(.88,1.18)
  const brick=pick(r,[0x854e37,0x77533f,0x795848]),tile=pick(r,[0x524f48,0x4a463e,0x53534e])
  const wash=pick(r,[0xb4a483,0x9d937b,0xad9f82])
  // Set back the walls slightly to leave room for the weathering skins.
  f.box(0,-1.19,b,w,2.62,d,M.block,0x716757,[.49,.49,.87,.81])
  f.box(0,1.404,(d+1.12)/2,w,2.568,d-1.12,M.brick,tint(brick,.79),[.49,.53,.66,.74],6)
  for(const s of [-1,1]){
    const p=s*(a-.189)
    f.box(p,1.404,.56,.378,2.568,1.12,M.peel,wash,[.62,.63,.93,.94],6)
    f.box(p,.318,.042,.39,.396,.108,M.stone,0x776c58,.9,7)
    f.panel(p,1.403,-.004,.295,1.741,M.peel,tint(wash,.88))
    f.w.detail(2,()=>erosion(f.child(p,1.403,-.005),0,0,.297,1.73,0x735539,r,11))
  }
  const doorX=a-.941
  f.box(doorX,1.404,.63,1.13,2.568,.98,M.shutter,0x5d5c51,[.52,.57,.97,.85],6)
  f.box(doorX-.55,1.404,.562,.103,2.568,1.12,M.wood,beam,.9,6)
  f.box(doorX,.152,.072,1.076,.065,.149,M.stone,0x8d856e,.95,5)
  f.panel(doorX,2.245,.132,1.061,.442,M.mesh,0x282726)
  for(const h of [.235,2.069,2.477])f.box(doorX,h,.102,1.062,.047,.084,M.metal,iron,.9,5)
  f.box(doorX-.018,.94,.123,.194,.063,.051,M.metal,0x795b41,1,5)
  f.panel(doorX-.039,.883,.092,.068,.089,M.metal,0xaf8e4d,.93)
  f.box(0,2.834,b,w,.292,d,M.wood,beam,.83)
  f.box(0,(2.98+rim)/2,b,w,rim-2.98,d,M.brick,brick,[.86,.9,.76,.66],6)
  // Disparate timber frames and a limewashed panel suggest two tenancies.
  const split=-.094*w
  const faces=[[(-a+split)/2,split+a],[ (a+split)/2,a-split]]
  for(const [i,[x,width]] of faces.entries()){
    if(!i)f.panel(x,4.108,-.003,width-.076,2.193,M.peel,wash,.86)
    windowBay(f.child(x,4.14,-.012),min(1.61,width*.694),r,i===1)
    f.box(x,3.082,-.025,width,.148,.055,M.wood,tint(beam,1.22),.9,7)
    f.w.detail(1,()=>erosion(f.child(x,3.289,-.011),0,0,width*.89,.294,0x6c573f,r,7))
  }
  for(const x of [-a+.063,split,a-.063])f.box(x,(rim+2.98)/2,-.039,.118,rim-2.98,.083,M.wood,beam,.93,7)
  // Side and back elevations have flush windows and a continuous masonry cap.
  for(const s of [-1,1]){
    const g=f.child(s*a,0,b,-s*PI/2)
    const p=s*(peak-b)
    g.face([-b,rim,0],[b,rim,0],[p,top,0],[p,top,0],M.brick,brick,.86,[0,0,d/2.45,(top-rim)/2.45])
    g.panel(0,2.852,-.003,d,.26,M.wood,0x5d4433)
    g.panel(p,rim+.279,-.004,.378,.315,M.mesh,soot)
    for(let i=-1;i<=1;i++)g.panel(p+.117*i,rim+.279,-.009,.045,.321,M.brick,brick)
    g.panel(0,.503,-.003,d,.762,M.peel,0x8e8167,[.56,.53,.9,.98])
    for(const x of [-.225*d,.184*d])flatWindow(g,x,4.04,.902,1.121)
    g.w.detail(1,()=>erosion(g.child(0,.85,-.006),0,0,d,.672,0x6d523f,r,9))
  }
  const back=f.child(0,0,d,PI)
  for(const x of [-w*.207,w*.255])flatWindow(back,x,4.146,1.213,1.212)
  flatWindow(back,-w*.202,1.423,1.313,.702)
  back.panel(w*.213,1.166,-.005,.943,2.087,M.plank,0x514033,.92)
  back.panel(w*.213,1.635,-.008,.791,.654,M.mesh,0x322e26)
  back.panel(w*.213,1.648,-.011,.773,.045,M.wood,beam)
  f.w.detail(1,()=>{
    const x=-a+.226
    back.panel(x,2.608,-.019,.065,5.163,M.metal,0x81806c,.89)
    back.panel(x-.021,2.608,-.022,.011,5.163,M.metal,0xa49781)
    for(const y of [.181,1.533,2.816,4.563])back.panel(x,y,-.026,.113,.053,M.metal,rust)
    back.panel(w*.213,2.232,-.018,1.182,.113,M.wood,beam)
    back.panel(w*.213,.166,-.023,1.016,.134,M.block,0x655f50)
    back.panel(w*.213-.334,1.087,-.029,.051,.135,M.metal,0x887956)
    back.panel(w*.213-.361,1.076,-.032,.093,.027,M.metal,0xb9a477)
    erosion(back.child(0,0,-.008),-.18*w,.568,.49*w,.869,0x63503d,r,15)
  })
  const edge=rim-.417*(top-rim)/peak
  const n=Math.ceil(w/.719)
  for(let j=0;j<n;j++){
    const x=-a+w*j/n,x2=x+w/n
    const patch=j===2&&r()<.55
    f.face([x,edge,-.417],[x2,edge,-.417],[x2,top,peak],[x,top,peak],patch?M.metal:M.roof,
      patch?0x837361:tint(tile,r(.82,1.19)),.97,[j*w/n/1.58,0,w/n/1.58,(peak+.417)/1.58])
  }
  f.face([-a,top,peak],[a,top,peak],[a,rim,d],[-a,rim,d],M.roof,tile,.9,[0,0,w/1.58,(d-peak)/1.58])
  f.box(0,top+.039,peak,w,.124,.239,M.roof,tint(tile,1.2),.98,4)
  f.box(0,edge-.062,-.348,w,.126,.144,M.wood,beam,.89,1)
  f.floor(0,edge-.064,-.178,w,.36,M.plank,beam,.76)
  for(const x of [-a,a])f.face([x,edge-.064,-.417],[x,edge-.064,0],[x,rim,0],[x,edge,-.417],M.wood,beam)
  f.w.detail(1,()=>{
    const count=Math.ceil(w/.182)
    for(let i=0;i<count;i++)f.panel(-a+(i+.5)*w/count,edge+r(-.018,.023),-.43,
      w/count-.009,.065,M.stone,tint(tile,r(.9,1.4)))
    for(let j=0;j<3;j++){
      const l=3.288+r(-.08,.067),q=3.32+r(-.086,.057),sag=r(.141,.277),off=r(.012,.027)
      const path=(i,t)=>[(i/8-.5)*(w-.124),mix(l,q,i/8)-sag*i*(8-i)/16+t*off,-.146-j*.026]
      for(let k=0;k<8;k++)f.face(path(k,0),path(k+1,0),path(k+1,1),path(k,1),M.plain,soot)
      for(const s of [-1,1])rod(f,[s*(a-.062),s<0?l:q,-.021],[s*(a-.062),s<0?l:q,-.224],.018,rust)
    }
  })
}

function flatWindow(f,x,y,w,h){
  f.panel(x,y,-.003,w+.099,h+.115,M.wood,beam)
  f.panel(x,y,-.006,w,h,M.glass,0x474b40,[.87,1.04,.66,.47])
  f.panel(x,y,-.009,.05,h,M.wood,0x77634d)
  f.panel(x,y+.112,-.011,w,.052,M.wood,0x594c3b)
  f.panel(x,y-h*.5-.08,-.016,w+.185,.08,M.concrete,0x847661)
}

// The inside of each wok shares normals around the hammer-formed curve.
// A single turned-up lip and two forged loops catch the light from the alley.
function wok(f,R,tilt,paint,scrap){
  const n=18
  const c=cos(tilt),s=sin(tilt)
  const rot=(x,y,z)=>[x,y*c-z*s,y*s+z*c]
  const at=(x,y,z)=>rot(x*R,y*R,z*R)
  const p=(a,t)=>f.at(...at(t*cos(a),t*sin(a),.608*(1-t*t)))
  const normal=(a,t)=>f.dir(unit(rot(-1.375*t*cos(a),-1.375*t*sin(a),-1)))
  for(let j=0;j<n;j++){
    const a=TAU*j/n,b=TAU*(j+1)/n
    const du=scrap?.866/n:.27/n,u=j*du+(scrap?0:.61)
    const band=(outer,inner,y,dy,shade)=>{
      f.w.emit(p(a,outer),p(b,outer),p(b,inner),p(a,inner),M.metal,paint,shade,[u,y+(scrap?0:.342),du,dy],
        [normal(a,outer),normal(b,outer),normal(b,inner),normal(a,inner)])
    }
    band(1,.603,0,.085,[1.076,.985,.879,.847])
    band(.603,0,.085,.098,[.847,.879,.631,.631])
    f.w.detail(1,()=>f.face(at(1.016*cos(a),1.016*sin(a),-.01),at(1.016*cos(b),1.016*sin(b),-.01),
      at(.975*cos(b),.975*sin(b),.009),at(.975*cos(a),.975*sin(a),.009),
      M.glass,j%7?0x988b79:rust,.96))
  }
  f.w.detail(1,()=>{
    for(const side of [-1,1]){
      // A bent strip, doubled against the wall of the pot at the rivets.
      const path=[[-.264,.945],[-.224,1.099],[-.138,1.159],[.172,1.157],[.218,1.106],[.25,.94]]
      const pt=(i,t)=>at(path[i][0]*(1+.165*t),side*(path[i][1]+.025*t),.006+.012*t)
      for(let j=0;j<5;j++)f.face(pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1),M.metal,j%2?iron:0x958871)
    }
  })
  if(scrap)f.w.detail(2,()=>repairWok(f,at))
  return at(0,1.16,.01)
}

function hearth(f,r){
  // Flue penetrates the front eaves at the boundary between the two bays.
  const chimney=0x493b31
  f.box(0,.408,.534,1.041,.576,.845,M.brick,0x674839,[.62,.58,.88,.83],5)
  f.box(0,.707,.534,1.065,.066,.868,M.stone,0x514438,.94,5)
  f.panel(-.08,.391,.109,.451,.323,M.metal,soot)
  f.panel(-.08,.396,.105,.389,.252,M.plain,0x171715,.69)
  f.panel(-.081,.281,.101,.378,.043,M.metal,0x615546,.87)
  f.box(0,2.402,.579,.368,.683,.388,M.brick,chimney,.7,6)
  const foot=xy(0,0,0,.513,.412),neck=xy(0,0,0,.203,.219)
  const point=(section,i,y)=>[section[i][0],y,section[i][1]+.564]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.face(point(foot,i,1.52),point(foot,j,1.52),point(neck,j,2.099),point(neck,i,2.099),
      M.metal,0x534435,[.61,.65,.92,.89])
  }
  f.box(0,1.494,.564,1.066,.063,.853,M.metal,0x503b2d,.88,2)
  f.panel(-.055,1.535,.132,.417,.022,M.metal,zinc,.71)
  f.box(0,5.958,.622,.389,1.414,.436,M.brick,0x684838,[.73,.68,.79,.84],4)
  f.box(0,6.694,.622,.47,.076,.503,M.stone,0x726657,.9,4)
  f.floor(0,6.735,.622,.276,.307,M.plain,0x211f18,.71)
  f.w.detail(1,()=>{
    f.bar([-.076,.74,.453],[-.076,.795,.453],.307,M.metal,0x302d27,11,.28,1)
    for(let j=0;j<11;j++){
      const a=r(0,TAU),v=r(.03,.213)
      const x=-.076+cos(a)*v,z=.453+sin(a)*v,h=r(.827,.92)
      const color=pick(r,[0x272521,0x433934,0x58392b]),e=r(.033,.069)
      const l=[x-e,.792,z-e],m=[x+e,.792,z-e*.6],q=[x+.82*e,.794,z+e],t=[x-e,.793,z+e]
      const a0=[x-e*.33,h*.972,z],a1=[x+e*.637,h,z-.01]
      f.face(l,m,a1,a0,M.stone,color)
      f.face(a0,a1,q,t,M.stone,tint(color,1.26))
      f.face(l,a0,t,t,M.stone,tint(color,.91))
      f.face(m,a1,q,q,M.stone,color)
    }
    for(const x of [-.46,.457])rod(f,[x,1.489,.239],[x,1.919,.94],.016,iron)
    // Long tongs resting on the front curb.
    for(const s of [-1,1])rod(f,[-.354,.752,.156+s*.066],[.319,.752,.156-s*.03],.012,0x51473e)
    f.box(.104,.762,.156,.024,.021,.031,M.metal,zinc,1,5)
    erosion(f.child(.148,1.547,.13),0,0,.648,.069,0x54402a,r,11)
  })
}

function stake(f,r){
  // Old iron stake on a banded stump, peened edges and a loose hammer.
  f.bar([0,0,0],[0,.503,0],.218,M.bark,0x67462d,12,.198,1,[.6,.68,.91,.87])
  for(const y of [.086,.4])f.bar([0,y,0],[0,y+.043,0],.222-y*.036,M.metal,0x5b4331,12)
  f.box(0,.53,0,.319,.055,.238,M.metal,soot,.92,4)
  const section=[[-.152,.55,.108],[-.103,.618,.071],[-.093,.698,.071],[-.202,.728,.107],[-.202,.785,.107]]
  const p=(i,t,z)=>[section[i][0]*t,section[i][1],section[i][2]*z]
  for(let i=0;i<4;i++)for(const t of [-1,1]){
    f.face(p(i,t,-1),p(i,t,1),p(i+1,t,1),p(i+1,t,-1),M.metal,iron)
    f.face(p(i,1,t),p(i,-1,t),p(i+1,-1,t),p(i+1,1,t),M.metal,0x514d43)
  }
  f.floor(0,.785,0,.404,.214,M.glass,0x897a68)
  f.bar([-.195,.751,0],[-.324,.766,0],.045,M.metal,iron,6,.014,1)
  const g=f.child(-.094,.785,.006,.203)
  g.box(0,.037,0,.071,.074,.179,M.metal,iron,.97,4)
  g.panel(0,.04,-.091,.061,.063,M.glass,0xa49787)
  g.bar([-.057,.04,0],[.315,.019,0],.014,M.wood,0x9b704b,6,.021,true)
  f.w.detail(2,()=>{
    for(let j=0;j<7;j++){
      const a=r(-.179,.187),z=r(-.096,.095)
      f.floor(a,.7858,z,r(.004,.018),r(.004,.012),M.metal,tint(iron,r(.77,1.3)))
    }
  })
}

// Contact darkening on the actual worktop. UVs stay continuous across the
// grid so that the wood reads as planks, even around the nested pails.
function top(f,w,r){
  const n=min(15,Math.ceil(w/.182)),a=w/2+.029
  const shade=(x,z)=>{
    const foot=exp(-(((x+a-.301)/.162)**2+((z-.18)/.167)**2))
    const tray=exp(-(((x-a+.547)/.413)**4+((z-.16)/.176)**4))
    const brass=w>1.976?exp(-(((x+a-.857)/.179)**2+((z-.209)/.145)**2)):0
    const scale=w>2.841?exp(-(((x-.109)/.212)**2+((z-.159)/.17)**2)):0
    return max(.226,.946-.75*foot-.71*tray-.964*brass-.814*scale-max(0,z-.27)*.83)
  }
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const x=(2*i/n-1)*a,b=x+2*a/n,z=-.115+.1755*j,t=z+.1755
    f.face([x,.76,z],[x,.76,t],[b,.76,t],[b,.76,z],M.wood,0x94694a,
      [shade(x,z),shade(x,t),shade(b,t),shade(b,z)],[z/1.04,x/1.63,(t-z)/1.04,(b-x)/1.63])
  }
  f.w.detail(2,()=>{
    for(let j=0;j<11;j++){
      const x=r(-a+.023,a-.159),z=r(-.096,.513)
      f.face([x,.761,z],[x+.04,.761,z+.013],[x+r(.054,.14),.761,z-.051],[x+.033,.761,z-.017],
        M.wood,r()<.7?0x6a4c35:0xb99469,.98)
    }
  })
}

function sundries(f,w,r){
  const u=w/2
  f.box(0,1.463,1.082,w,1.773,.064,M.plank,0x514235,[.56,.63,.85,.77],7)
  const enamel=[0x4e6659,0x9e6338,0x678184,0x7e3f29,0x998466,0x625347,0xa7844f]
  for(const h of [.922,1.36,1.797,2.213])f.box(0,h,.866,w,.044,.349,M.wood,0x73573d,.9,1)
  for(const s of [-1,1])f.box((u-.037)*s,1.538,.725,.062,1.495,.061,M.wood,beam,.91,7)
  const n=min(9,Math.floor(w/.268))
  f.w.detail(1,()=>{
    for(let row=0;row<3;row++){
      const top=.944+row*.437
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5),d=w/n*r(.694,.911),h=r(.114,.326)
        if(r()<.219||n===9&&j===[2,7,4][row])continue
        const g=f.child(x,top,r(.844,.899),r(-.081,.092)),c=pick(r,enamel)
        if(row===1&&j%5===0){
          g.bar([0,0,0],[0,h,0],d*.416,M.metal,c,6,d*.45,1)
          g.panel(0,h*.5,-d*.427,d*.667,h*.53,M.cloth,0xbdaf81)
          g.panel(0,h-.019,-d*.429,d*.698,.018,M.metal,zinc)
          f.w.detail(2,()=>packageTag(g,row,j,d,h,null))
        }else{
          g.box(0,h/2,0,d,h,.232,M.cloth,c,[.62,.66,.91,.96],5)
          const bias=r(-.26,.23)
          f.w.detail(2,()=>packageTag(g,row,j,d,h,bias))
          if(bias<-.082){
            g.panel(0,h*.58,-.119,d*.646,h*.452,M.cloth,0xc2ab7d,.95)
            g.panel(0,h*.732,-.122,d*.61,h*.068,M.plain,0x8d3721,.96)
            g.panel(-d*.055,h*.573,-.122,d*.468,h*.086,M.plain,0x625344,.86)
          }else{
            g.panel(bias*d*.39,h*(.521+bias),-.118,d*.785,h*.227,M.cloth,0xcbb48b,.95)
            g.panel(d*(bias-.171),h*.5,-.121,.021,h,M.plain,0x8f734b)
          }
        }
      }
    }
  })
  f.box(0,.405,.238,w,.57,.652,M.plank,0x65503a,[.49,.53,.93,.96],7)
  f.box(0,.724,.236,w+.058,.071,.702,M.wood,0x886649,.94,3)
  top(f,w,r)
  const drawers=Math.ceil(w/.461)
  for(let j=0;j<drawers;j++){
    const x=w*((j+.5)/drawers-.5)
    f.panel(x,.487,-.091,w/drawers-.021,.308,M.wood,tint(pine,r(.71,1.03)))
    f.panel(x,.519,-.097,.109,.037,M.metal,iron)
    f.panel(x,.527,-.101,.094,.013,M.glass,0xb79862)
  }
  const t=f.child(u-.518,.76,.16,.024)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.219
    t.box(x,.069,0,.216,.138,.321,M.wood,tint(pine,r(.82,1.19)),1,6)
    t.floor(x,.132,0,.214,.313,M.metal,[iron,0x695444,0x6b664c,0x504d47][i],.73)
    f.w.detail(2,()=>{
      for(let j=0;j<6;j++){
        const y=.134+r(0,.003),a=x+r(-.063,.061),z=r(-.111,.089)
        t.face([a,y,z],[a+.009,y,z],[a+.019,y+.012,z+.048],[a+.012,y+.014,z+.05],
          M.glass,pick(r,[zinc,rust,0xb69152]))
      }
      t.panel(x,.075,-.162,.086,.043,M.cloth,0xcdba83)
      const tag=t.child(x-.012,.076,-.164)
      for(let j=0;j<=i;j++){
        tag.face([.008*j-.004,-.011,0],[.008*j-.001,-.011,0],[.008*j+.007,.009,0],
          [.008*j+.003,.012,0],M.plain,0x473c31)
      }
    })
  }
  // Graduated buckets nested on the far end of the counter.
  const bucket=f.child(-u+.271,.76,.18)
  for(let i=0;i<3;i++){
    const a=.172-i*.012
    bucket.bar([0,i*.057,0],[0,.303+i*.057,0],.117,M.metal,i===1?0x6d756b:0x818681,10,a)
    bucket.bar([0,.302+i*.057,0],[0,.319+i*.057,0],a+.006,M.glass,zinc,10,a+.004)
  }
  bucket.bar([0,.373,0],[0,.382,0],.14,M.metal,0x373935,10,.138,1)
  f.w.detail(2,()=>{
    const p=(i,t=0)=>[.161*cos(i*PI/8),.381-.16*sin(i*PI/8)+t,-.128*sin(i*PI/8)]
    for(let j=0;j<8;j++)bucket.face(p(j),p(j+1),p(j+1,.007),p(j,.007),M.glass,zinc)
  })
}

// An old low-bellied brass water kettle. The lid sits on a rolled collar.
// The curved spout has a visible mouth and the bail is pinned into both lugs.
function kettle(f){
  const body=0xb37b3b,lip=0xd5a764,n=12
  const profile=[[0,.115,.53],[.032,.141,.73],[.125,.156,.94],[.174,.128,.99],
    [.194,.078,.88],[.205,.082,1.06],[.221,.044,.96],[.222,0,1]]
  const at=(i,j)=>{
    const [y,r]=profile[i]
    return f.at(r*cos(j*TAU/n),y,r*sin(j*TAU/n))
  }
  const normal=(i,j)=>{
    const a=profile[max(0,i-1)],b=profile[min(profile.length-1,i+1)]
    const q=b[0]-a[0]
    return f.dir(unit([cos(j*TAU/n)*q,a[1]-b[1],sin(j*TAU/n)*q]))
  }
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<n;j++){
    const L=profile[i][2],H=profile[i+1][2]
    f.w.emit(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),M.metal,i===4?lip:body,
      [L,L,H,H],[.59+j*.311/n,.268+i*.048,.311/n,.048],[normal(i,j),normal(i,j+1),normal(i+1,j+1),normal(i+1,j)])
  }
  f.bar([0,.218,0],[0,.245,0],.012,M.wood,beam,6,.026,1)
  const spout=[[-.127,.091,.045],[-.186,.122,.036],[-.214,.176,.024],[-.251,.208,.018]]
  const point=(i,j)=>{
    const [x,y,r]=spout[i],prev=spout[max(0,i-1)],next=spout[min(i+1,3)]
    const q=Math.atan2(next[1]-prev[1],next[0]-prev[0]),a=TAU*j/7
    return [x-r*sin(q)*cos(a),y+r*cos(q)*cos(a),r*sin(a)]
  }
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    f.face(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),M.metal,
      i===2?lip:body,1,[.69+i*.033,.356+j*.011,.033,.011])
  }
  f.bar([-.249,.206,0],[-.251,.208,0],.017,M.plain,soot,6,.017,1)
  const handle=[[-.144,.141],[-.137,.279],[-.101,.329],[-.045,.353],[.055,.351],[.125,.308],[.146,.142]]
  for(let j=0;j<6;j++){
    const [x,y]=handle[j],[u,v]=handle[j+1]
    rod(f,[x,y,0],[u,v,0],j===3?.015:.009,j===3?beam:iron)
  }
  for(const s of [-1,1])f.box(.143*s,.143,0,.024,.043,.031,M.metal,0x856040,1,5)
}

// Cloth-bound rubber hose, tied in a slightly oval coil over the hook.
function hose(f,tone){
  const n=14
  const at=(i,r,z)=>{
    const a=TAU*i/n-.18
    return [r*cos(a),r*1.12*sin(a)+.009*sin(3*a+.71),z-.008*cos(2*a)]
  }
  const section=[[.128,.008,.69],[.128,-.014,.57],[.142,-.027,1.115],[.155,-.014,.62],
    [.168,-.029,1.073],[.181,-.014,.58],[.194,-.028,1.17],[.207,-.014,.63],[.207,.008,.85]]
  for(let j=0;j<section.length-1;j++){
    const [inner,z,c]=section[j],[outer,v,d]=section[j+1]
    for(let i=0;i<n;i++){
      f.face(at(i,inner,z),at(i+1,inner,z),at(i+1,outer,v),at(i,outer,v),
        M.metal,tint(tone,1+.059*sin(PI*i/4)),[c,c,d,d],[.58+i*.021,.302+.009*j,.021,.009])
    }
  }
  for(const j of [0,4,9]){
    f.face(at(j,.124,-.032),at(j+.32,.124,-.032),at(j+.32,.209,-.032),
      at(j,.209,-.032),M.cloth,0xc6ab79)
    for(const q of [.124,.209])f.face(at(j,q,-.032),at(j+.32,q,-.032),
      at(j+.32,q,.009),at(j,q,.009),M.cloth,0x9f8b63)
  }
  rod(f,[0,.128,-.048],[0,.128,.069],.009,iron)
  rod(f,[0,.128,-.048],[0,.181,-.048],.008,iron)
  rod(f,[0,.128,.069],[0,.429,.069],.008,rust)
  rod(f,[.184,-.071,-.011],[.216,-.169,-.049],.012,tone,M.plain)
  rod(f,[.216,-.169,-.049],[.222,-.361,-.067],.012,tone,M.plain)
}

// Wide fronts have a mechanical scale for nails and washers. The hand is
// set to zero, and the pan edge is curled upwards on all four sides.
function balance(f){
  const enamel=0x496554
  f.box(0,.023,0,.313,.046,.241,M.metal,enamel,.88,4)
  f.box(0,.133,.019,.191,.177,.166,M.metal,enamel,.87,6)
  f.box(0,.222,.006,.237,.04,.158,M.metal,0x786249,.92,6)
  f.bar([0,.139,-.047],[0,.139,-.114],.092,M.metal,enamel,12,.104,1,.95)
  const point=(a,q,z)=>[q*sin(a),.139+q*cos(a),z]
  const n=16
  for(let j=0;j<n;j++){
    const a=TAU*j/n,b=TAU*(j+1)/n
    const length=j%4?.074:.063
    f.face(point(a,.094,-.115),point(b,.094,-.115),[0,.139,-.115],[0,.139,-.115],
      M.cloth,0xded5b1,[.82,.87,1.09,1.09])
    f.face(point(a,.086,-.116),point(a+.041,.086,-.116),point(a+.041,length,-.116),
      point(a,length,-.116),M.plain,soot)
  }
  f.face([.004,.117,-.118],[-.004,.117,-.118],[-.001,.224,-.118],[.002,.224,-.118],M.plain,0xae2f1d)
  f.panel(0,.139,-.119,.011,.011,M.metal,iron)
  const p=(j,h)=>[.18*(j===0||j===3?-1:1)*h,.241+(h-1)*.163,.009+.108*(j>1?1:-1)*h]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.face(p(i,1),p(j,1),p(j,1.201),p(i,1.201),M.glass,0x92836c)
    f.face(p(i,1.201),p(j,1.201),p(j,1.241),p(i,1.241),M.metal,0xb9b195)
  }
  f.floor(0,.242,.009,.36,.216,M.metal,0x948970)
}

function shop(f,w,r){
  const a=w*.5
  const left=-a+.388,right=a-1.547
  const fire=left+.572
  const counterStart=left+1.41,counterEnd=right-.052,counter=(counterStart+counterEnd)*.5
  const span=counterEnd-counterStart
  hearth(f.child(fire,0,0),r)
  sundries(f.child(counter,0,0),span,r)
  f.w.detail(2,()=>{
    finishForge(f.child(fire,0,0))
    finishCounter(f.child(counter,0,0),span)
    if(span>2.841)finishScale(f.child(counter+.109,.76,.159,.134))
  })
  if(span>2.841)f.w.detail(1,()=>balance(f.child(counter+.109,.76,.159,.134)))
  if(span>1.976)f.w.detail(1,()=>kettle(f.child(counterStart+.828,.76,.209,-.174)))
  if(span>2.424)f.w.detail(1,()=>hose(f.child(counterEnd-.271,1.791,-.03),0x416359))
  // Cover the protruding counter and stump separately. The surrounding
  // layout owns the building. The shop sign has its own narrow barrier.
  f.barrier(counter,-.079,span+.058,.158)
  const stump=fire+.472
  stake(f.child(stump,0,-.278,-.181),r)
  f.barrier(stump-.029,-.257,.67,.514)
  f.box(counter,2.363,.486,span+.12,.052,.106,M.metal,0x81715a,.83,1)
  f.panel(counter,2.334,.428,min(1.07,span-.133),.032,M.light,0xefe6bb)
  for(const x of [counter-.394,counter+.394])
    f.bar([x,2.385,.486],[x,2.692,.486],.007,M.metal,iron,3)
  f.lamp(counter,2.244,.266,.81,.83,2.87)
  f.box(counter,2.218,.036,span+.134,.087,.065,M.wood,pine,.9,1)
  for(const s of [-1,1])rod(f,[counter+s*span*.471,2.194,.038],
    [counter+s*span*.471,2.696,.038],.012,rust)
  const count=span<2.25?2:3
  const spacing=min(.589,span/(count+.23))
  for(let i=0;i<count;i++){
    const x=counterStart+.358+i*spacing+r(-.032,.032)
    const R=i===0?r(.218,.261):i===1?r(.188,.216):r(.16,.184)
    const y=(i===0?2.12:i===1?1.939:2.079)-R*1.16
    const g=f.child(x,y,-.056,i===0?.142:i===1?-.312:.205)
    const tip=wok(g,R,r(-.094,.112),pick(r,[0x464139,0x383b3b,0x414342,0x5e5346]),i===0)
    const end=tip[2]-.012
    rod(g,[0,2.218-y,.092],[0,tip[1]-.048,end],.008,rust)
    rod(g,[0,tip[1]-.048,end],[0,tip[1]+.016,end-.024],.008,0x81715d)
  }
  // An ink-black sign on an old tin plate. Two straps and bolt heads
  // are in front of the lettering only at the margin.
  const sign=f.child(counter,2.475,-.059,-.007)
  const size=min(.347,span*.194),len=size*4.91
  sign.box(0,0,0,len+.056,.427,.076,M.wood,0x554332,.9,1)
  sign.panel(0,0,-.041,len,.391,M.metal,0xb3a47b,.99)
  lettering(sign.child(0,0,-.045),'五金日杂',size,false,r,0x292f2a)
  for(const s of [-1,1]){
    sign.box(s*(len*.5-.022),.105,.062,.032,.348,.086,M.metal,rust,.86,7)
    sign.panel(s*(len*.5-.022),0,-.047,.026,.375,M.metal,rust,.83)
    for(const j of [-1,1])sign.panel(s*(len*.5-.022),.139*j,-.05,.02,.016,M.glass,zinc)
  }
  const tab=f.child(-a+.189,1.6,-.033)
  tab.box(0,0,.007,.314,.738,.066,M.wood,0x936947,.91,1)
  tab.panel(0,0,-.03,.29,.715,M.peel,0xc5b68d,.98)
  lettering(tab.child(0,0,-.033),'补锅',.267,true,r,0x872e20)
  f.barrier(-a+.189,-.034,.315,.068)
  f.w.detail(1,()=>{
    for(const signum of [-1,1])erosion(sign.child(0,.173*signum,-.048),0,0,len,.046,rust,r,8)
    for(const x of [left+.025,right-.035]){
      f.box(x,2.593,.53,.058,.115,1.092,M.wood,beam,.94,7)
    }
    // Scratched and oxidised metal patches on the shutter channel.
    for(let j=0;j<11;j++){
      const x=r(-.45,.45)+a-.941
      f.panel(x,r(.289,1.994),.136,r(.025,.147),r(.006,.017),M.metal,
        pick(r,[0x614738,0x817c65,0x4b483f]),.85)
    }
  })
}

function rainHood(f,w,r){
  const n=Math.ceil(w/.227)
  const at=(j,u)=>{
    const t=j/n
    return [(t-.5)*w,2.977-u*(.194+.038*sin(PI*t))+.018*(j%2),-.032-.483*u+.016*u*sin(j*4.3)]
  }
  for(let i=0;i<n;i++){
    const c=tint(i>n*.724?0x725342:0x69685b,r(.79,1.17))
    const a=at(i,1),b=at(i+1,1)
    f.face(a,b,at(i+1,0),at(i,0),M.metal,c,[.98,.95,.72,.71])
    f.face([a[0],a[1]-.042,a[2]],[b[0],b[1]-.04,b[2]],b,a,M.metal,tint(c,.7))
  }
  for(const x of [-w*.477,w*.477]){
    rod(f,[x,2.37,-.014],[x,2.767,-.467],.017,rust)
    rod(f,[x,2.767,-.472],[x,2.958,-.012],.021,iron)
  }
  rod(f,[-w*.49,2.755,-.458],[w*.49,2.755,-.458],.022,iron)
}

export default function hardware(f,width,depth,seed=0){
  const r=rng(Math.imul(seed+147,0x85ebca77)^0x5d196c53)
  const w=width-.066,d=depth-.047
  shell(f,w,d,r)
  shop(f,w,r)
  rainHood(f,w-.053,r)
}
