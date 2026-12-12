import { M, PI, TAU, sin, cos, abs, tint, ink, unit, rng } from './math.js'
import { oval } from './model.js'
import { lamp } from './props.js'
import { pipe, cylinder, turned, trim, table, seat, cupboard, ceilingFan, thermos, mug, enamel, drape } from './interiorProps.js'
import { condiment, doorMarks, meterPlate, televisionMarks } from './homeMarks.js'
import { soyOnShelf, snackDistance, snackOnTable, milkFootprint, rinsedCarton } from './brands/homeGoods.js'
import { receipt, cupRing } from './interiorWear.js'
import { television, taskLight } from './interiorAppliances.js'
import { addCard } from './inkAtlas.js'

// A spider plant propagated from a cutting. Each blade has a pale rib, two
// folded margins and its own droop. Both pots sit in water-catching saucers.
function spiderPlant(f,x,y,z,r,window=false){
  const p=f.child(x,y,z), clay=window?0x995637:0x8f4e2b
  turned(p,0,0,0,[[0,.83*r,.49],[.009,.96*r],[.024,r],[.024,.92*r],[.011,.78*r]],clay,M.render,14)
  cylinder(p,0,.011,0,r*.813,.003,0x513523,M.plain,14)
  turned(p,0,.012,0,[[0,.68*r,.64],[.023,.72*r],[r*.89,.923*r],[r*.90,r],[r*1.034,r],[r*1.034,.885*r]],clay,M.render,14)
  cylinder(p,0,.012+r*.916,0,r*.893,.005,0x3d2a1a,M.plain,14)
  const root=.012+.94*r
  const rnd=rng(window?7324:4121)
  for(let i=0;i<20;i++){
    const a=i*2.4, reach=r*rnd(1.09,1.83), h=r*rnd(1.13,1.7)
    const c=[0x4a6d33,0x6a823a,0x43653b,0x819747,0x456629][i%5]
    const outer=i<15, bend=rnd(-.74,.72),drop=outer?rnd(1.55,2.7):rnd(.37,.81)
    // Keep the blades on the room side of a closed window sash.
    const point=(j,side)=>{
      const t=j/5, l=reach*(outer?1:.47)*(.101+.899*t**1.47)
      const b=a+bend*t, w=(.003+.011*sin(PI*t))*(j===5?.05:1)
      const dx=l*cos(b)-w*side*sin(b),dz=l*sin(b)+w*side*cos(b)
      return [dx,root+h*(2*t-drop*t*t)-abs(side)*w*.42,window&&dz<0?dz*.38:dz]
    }
    for(let j=0;j<5;j++)for(let s of [-1,1]){
      const v=.73+.28*sin((j+1)*.51)
      p.face(point(j,0),point(j,s),point(j+1,s),point(j+1,0),M.plain,c,[v*1.45,v*.87,v,v*1.51])
    }
  }
}

function sillPlanter(f,a){
  // Centre between the mullions. An inside extension rests on the sill
  // and two little wedges, with the full saucer clear of the sash.
  const p=f.child(-(a+.681)/2-(a-.8)/8,.887,.177)
  p.box(0,.011,0,.377,.022,.276,M.wood,0x755336)
  for(const s of [-1,1]){
    p.box(s*.131,-.037,.004,.036,.074,.168,M.wood,0x5d402b)
    p.bar([s*.131,-.156,-.114],[s*.131,-.007,.112],.012,M.metal,0x5a4e40,4)
  }
  spiderPlant(p,0,.022,.009,.108,true)
}

// Storage over the dining table in a single-room home. The flared trough
// around the pickling crock holds the water seal for its inverted bowl lid.
function kitchenShelf(f){
  const wood=0x815335,iron=0x514638
  f.box(0,-.016,-.178,1.598,.032,.353,M.wood,wood)
  f.box(.023,.024,-.011,1.548,.06,.021,M.wood,0x63402c)
  for(const x of [-.636,.632]){
    f.box(x,-.194,-.019,.041,.354,.027,M.metal,iron)
    f.box(x,-.046,-.162,.036,.03,.318,M.metal,iron)
    f.bar([x,-.316,-.034],[x,-.056,-.279],.014,M.metal,iron,4)
    for(const y of [-.082,-.336])f.bar([x,y,-.032],[x,y,-.042],.007,M.metal,0x917757,6,.006,1)
  }
  // The lighting cable bows down 54 mm off this wall behind the crock.
  const jar=f.child(-.388,0,-.203)
  const glaze=0x60301c
  turned(jar,0,0,0,[[0,.086,.52],[.023,.092],[.094,.128],[.174,.136],[.214,.124],[.249,.075],[.26,.073],
    [.266,.129],[.284,.131],[.286,.121],[.272,.114]],glaze,M.plain,16)
  cylinder(jar,0,.273,0,.121,.004,0x55392b,M.glass,16)
  turned(jar,0,0,0,[[.277,.101,.63],[.295,.105],[.333,.089],[.358,.057],[.366,.054],[.367,.002]],0x844722,M.plain,16)
  for(const h of [.073,.191,.201])cylinder(jar,0,h,0,h<.1?.12:h>.2?.131:.134,.004,0xa46637,M.plain,16,undefined,false)
  // Decades of nested enamel bowls, mismatched blue and red rims.
  const stack=f.child(-.076,0,-.171)
  for(let j=0;j<4;j++){
    const col=j===2?0xc0bba2:0xe6dec6, rim=j===2?0x88332a:0x294879
    const h=.027*j,x=.005*sin(4*j)
    turned(stack,x,h,0,[[0,.048,.58],[.017,.054],[.059,.102],[.092,.116]],col,M.plain,12)
    cylinder(stack,x,h+.085,0,.118,.007,rim,M.plain,12,.118,false)
    if(j===3)cylinder(stack,x,h+.087,0,.113,.003,0xcbbfa6,M.plain,12)
  }
  const pot=f.child(.245,0,-.174)
  turned(pot,0,0,0,[[0,.118,.54],[.017,.132],[.153,.136],[.158,.142],[.166,.139],
    [.168,.134],[.193,.109],[.201,.025],[.204,.005]],0xb2ada1,M.plain,16)
  cylinder(pot,0,.197,0,.017,.024,ink,M.plain,8,.033)
  for(const s of [-1,1])pipe(pot,[[s*.126,.129,-.045],[s*.169,.145,-.041],[s*.169,.145,.042],[s*.126,.129,.045]],.01,0x524a3d,M.plain)
  soyOnShelf(f)
  condiment(f,1,.59,-.218,.046,.272,0x394929)
  condiment(f,2,.706,-.145,.053,.206,0x493522)
  // A bunch of wrinkled peppers hung by their stems to air-dry.
  const r=rng(625),k=f.child(-.75,-.022,-.273)
  k.wire([0,0,0],[.002,-.383,.01],.026,.003,0xb08d57,5)
  for(let i=0;i<19;i++){
    const p=k.child(0,-.078-i*.0165,0,i*2.4),len=r(.074,.156),dx=r(.028,.077)
    p.bar([0,0,0],[dx,-.022,0],.0026,M.wood,0x865d2a,4,.005)
    const c=[0x932613,0xbf411d,0x732217,0x995129][i%4]
    const bend=r(-.024,.027)
    p.bar([dx,-.021,0],[dx+.007,-len*.43,.008],.007,M.plain,c,5,.012)
    p.bar([dx+.007,-len*.43,.008],[dx+.014,-len*.74,bend],.012,M.plain,c,5,.008)
    p.bar([dx+.014,-len*.74,bend],[dx+r(-.004,.029),-len,bend+.013],.008,M.plain,c,4,.001)
  }
}

// Isolated damp patches follow the ceiling joists and the damp wall by
// the basin. Small breaks and hairlines are only visible at room range.
function plasterWear(f,width,seed){
  const r=rng(seed),n=Math.ceil(width/.052)
  const at=(i,t)=>{
    const x=(i/n-.5)*width
    const drop=.09+.044*sin(x*9+seed)+.075*cos(x*4)+.176*(2*x/width)**6
    return [x,2.955-(drop+.036*sin(i*3.16)+.026*cos(i*1.26))*t,-.002]
  }
  for(let i=0;i<n;i++)f.face(at(i,1),at(i+1,1),at(i+1,0),at(i,0),M.render,0xb5a98f,[.79,.79,.47,.47])
  for(let j=0;j<9;j++){
    const x=r(-width*.44,width*.44),y=r(1.136,2.809)
    let prev=[x,y,-.004]
    for(let i=0;i<8;i++){
      const next=[prev[0]+r(-.029,.042),prev[1]-r(.009,.033),-.004]
      if(next[1]<1.062)break
      const a=r(.001,.004)
      f.face(prev,[prev[0]+a,prev[1],-.004],[next[0]+a,next[1],-.004],next,M.plain,0x786b59,.91)
      prev=next
    }
    for(let i=0;i<9;i++){
      const u=x+r(-.054,.067),v=y+r(-.052,.058),a=r(.003,.023),b=r(.003,.014)
      f.face([u-a,v,-.005],[u-.32*a,v-b,-.005],[u+a,v+.5*b,-.005],[u,v+b,-.005],M.concrete,i%3?0xa1947c:0xd4c19a)
    }
  }
}

function entry(f,a){
  const wood=0x63442f,door=.681
  for(let t of [-1,1]){
    const w=a-door,x=t*(a+door)/2
    f.barrier(x,.016,w,.329)
    f.box(x,.426,.006,w,.854,.131,M.plank,wood)
    f.box(x,2.173,0,w,.209,.138,M.wood,0x49392d)
    f.box(x,.844,-.018,w+.025,.086,.269,M.wood,0x755740)
    f.box(t*door,1.138,0,.112,2.273,.182,M.wood,0x533523)
    f.panel(t*door,1.354,-.093,.087,1.516,M.render,0x9d2d20)
    const span=w-.119
    for(let j=0;j<5;j++)f.box(x+(j/4-.5)*span,1.463,0,.047,1.211,.084,M.wood,wood)
    for(let h of [1.068,1.693,1.98])f.box(x,h,0,span,.054,.067,M.wood,wood)
    for(let j of [-1.5,-.5,.5,1.5]){
      const u=x+j*span/4
      f.panel(u,1.853,0,span/4-.033,.248,M.glass,0x657477)
      if(abs(j)>1)f.panel(u,1.278,.017,span/4-.029,.808,M.glass,0x48504e)
      f.bar([u,.873,-.052],[u,1.693,-.052],.009,M.metal,0x50463b,5)
    }
    // Parted faded curtains just inside the casements.
    drape(f,t*(a-.354),2.085,.117,.386,1.23,0xa98166)
    f.bar([t*(a-.029),2.098,.113],[t*(door+.104),2.098,.113],.011,M.wood,0x765135,6,.011,1)
    for(const u of [t*(a-.061),t*(door+.151)])
      f.bar([u,2.098,.04],[u,2.098,.121],.016,M.metal,0x5f513d,6)
    for(let i=0;i<6;i++){
      const u=t*(a-.522+.064*i)
      f.box(u,2.088,.117,.017,.052,.027,M.cloth,0xab856a,.88,2)
    }
    for(let j of [-1,1]){
      f.box(t*door,1.113+j*.736,.072,.074,.094,.062,M.metal,0x604a3b)
      f.box(x+j*span*.37,1.062,-.063,.059,.044,.016,M.metal,0x786a4b,1,5)
    }
    // Both wooden leaves are held open, protecting a clear central passage.
    const leaf=f.child(t*door,0,.079,t*1.729).child(-t*.321,0,0)
    f.barrier(t*.751,.387,.308,.766)
    leaf.box(0,1.061,0,.646,2.062,.056,M.plank,0x785034)
    for(let j of [0,PI]){
      const q=leaf.child(0,0,0,j)
      trim(q,0,.507,-.036,.553,.767,.04,wood)
      trim(q,0,1.475,-.036,.553,1.01,.041,wood)
      const handle=j===0?-t*.253:t*.253
      q.box(handle,1.002,-.066,.069,.163,.019,M.metal,0x644832,1,5)
      q.bar([handle,1.008,-.061],[handle,1.008,-.103],.024,M.glass,0x94794f,8,.033,1)
      q.panel(handle,.953,-.077,.009,.017,M.plain,ink)
    }
    f.w.detail(2,()=>doorMarks(leaf,t))
  }
  f.box(0,2.197,0,1.378,.168,.152,M.wood,wood)
  f.sign(.023,2.192,-.083,.286,.139,'33',0x295279,0xf6f1da,'number')
  // A surface-mounted fuse box and cloth-covered cable beside the old frame.
  const meter=f.child(a-.119,1.414,-.15)
  meter.box(0,0,.083,.235,.339,.078,M.wood,0x54402c)
  meter.box(0,0,0,.216,.306,.101,M.metal,0x6b7165,.88,1)
  meter.panel(0,.048,-.054,.15,.093,M.glass,0x344341)
  meter.panel(0,.061,-.056,.103,.024,M.plain,0xb8af94)
  f.w.detail(2,()=>meterPlate(meter))
  meter.box(.009,-.079,-.063,.061,.074,.032,M.plain,ink)
  meter.wire([.045,.141,0],[-.039,.842,.042],.181,.009,ink,8)
  meter.wire([-.023,-.147,0],[.086,-.518,.077],.112,.007,ink,6)
  const mat=f.child(.022,.016,.317,.034)
  mat.box(0,0,0,.914,.014,.472,M.cloth,0x795939)
  for(let j=0;j<16;j++)mat.floor(0,.008,.027*(j-7.5),.849,.016,M.cloth,j%4?0x67482e:0x4e3d29)
}

// Faded two-colour peony yardage. Its borders wrap continuously over the
// folded corners via one atlas tile, with no per-petal geometry.
const quiltKey='home-padded-quilt'
addCard(quiltKey,576,576,`<svg xmlns="http://www.w3.org/2000/svg" width="576" height="576" viewBox="0 0 576 576">
  <defs>
    <pattern id="weft" width="7" height="5" patternUnits="userSpaceOnUse">
      <path stroke="#fff7bf" opacity=".17" d="M0 1H7M0 3H4"/>
      <path stroke="#4d2216" opacity=".18" d="M1 0V4M6 2V5"/>
    </pattern>
    <g id="leaf">
      <path fill="#5d694f" d="M0 0Q-2-9 8-14Q8-22 24-23Q19-17 20-11Q18-5 9-6Q10 0 0 0"/>
      <path fill="#9d9c6c" d="M-2 4Q3-10 20-20L11-11L18-12L8-8L5-1L4-5L0 4"/>
    </g>
    <g id="flower">
      <path fill="#b46753" d="M-2-21C3-29 16-24 17-16Q28-23 28-10Q40-9 30 4Q34 15 24 15C25 26 13 24 11 24Q-2 33-5 23C-16 32-23 23-23 17Q-40 12-29 1Q-37-9-27-13Q-29-23-19-20Q-13-30-2-21Z"/>
      <path fill="#efbc8a" d="M-26 2Q-26-11-19-6Q-15-21-2-16Q5-22 13-11Q20-18 22-11Q22-7 17-6Q32-6 24 3Q17 3 15 6Q25 9 15 16Q9 18 4 12Q5 23-7 18Q-12 15-10 11Q-22 19-23 6L-16 3Z"/>
      <path fill="#a74436" d="M-19 0Q-17-13-7-7Q1-19 7-9Q13-13 17-5Q10-6 9 0L23-3Q16 4 10 2L15 8L6 5Q6 13-5 11Q0 9-2 5Q-12 12-15 6Q-11 5-9 2Z"/>
      <path fill="#e8bc83" d="M-8 1L-13-6L-5-3L-3-8L1-4L7-7L5-1L11 3L5 2L0 7L-3 1Z"/>
    </g>
    <g id="spray">
      <path fill="#8c885b" d="M-47 39L-23 30L-11 11L-20 0L-37-10L-20-5L-14 4L-9 6L1-4L31-22L11-44L35-26L44-21L27-16L8-1L36 3L49-5L38 8L5 3L-7 12L13 22L-5 18L-17 34Z"/>
      <use href="#leaf" transform="translate(-24 29) rotate(-68)"/>
      <use href="#leaf" transform="translate(-17 30) rotate(80) scale(.63)"/>
      <use href="#leaf" transform="translate(-24 -5) rotate(-99) scale(.85)"/>
      <use href="#leaf" transform="translate(23 -33) rotate(-46) scale(.72)"/>
      <use href="#leaf" transform="translate(33 -23) rotate(9) scale(.78)"/>
      <use href="#leaf" transform="translate(30 4) rotate(93)"/>
      <use href="#leaf" transform="translate(15 4) rotate(148) scale(.79)"/>
      <use href="#flower" transform="translate(-1 -4) rotate(-21) scale(.84)"/>
      <use href="#flower" transform="translate(30 -19) rotate(13) scale(.43)"/>
      <use href="#flower" transform="translate(-36 18) rotate(-2) scale(.33)"/>
      <path fill="#dcb985" d="M-39 39L-33 32L-26 38L-33 40ZM-20-33Q-33-18-20-15Q-13-21-20-33M43 2Q47-14 53-6L50 2ZM2 39Q-5 31 2 27Q10 26 2 39"/>
    </g>
    <pattern id="repeat" width="184" height="176" patternUnits="userSpaceOnUse">
      <use href="#spray" transform="translate(46 47) scale(.84) rotate(8)"/>
      <use href="#spray" transform="translate(138 128) scale(-.82 .82) rotate(24)"/>
      <use href="#flower" transform="translate(139 38) scale(.33)"/>
      <use href="#flower" transform="translate(40 130) scale(.34)"/>
    </pattern>
    <linearGradient id="fade" x2=".13" y2="1"><stop stop-color="#792d2c"/><stop offset=".46" stop-color="#9f443a"/><stop offset="1" stop-color="#883328"/></linearGradient>
  </defs>
  <rect width="576" height="576" fill="url(#fade)"/>
  <rect x="13" y="12" width="550" height="552" fill="url(#repeat)" opacity=".89"/>
  <rect x="8" y="8" width="560" height="560" fill="none" stroke="#d89872" stroke-width="4"/>
  <path d="M14 14H562V562H14Z" fill="none" stroke="#e6b497" stroke-dasharray="2 4"/>
  <rect width="576" height="576" fill="url(#weft)"/>
</svg>`)

function quilt(f){
  const nx=28,nz=29
  const id=f.w.labels.push({label:'花被',bg:0x8d3730,fg:0xab513e,kind:'vector',key:quiltKey,
    w:1.85,h:1.83,widthPx:576,heightPx:576})-1
  const point=(i,j)=>{
    const u=i-nx*.5,side=Math.max(0,abs(u)-11),foot=Math.max(0,3-j)
    const x=side?Math.sign(u)*(.672+[0,.054,.076,.086][side]+.008*sin(j*1.73)):u*.0611
    const z=foot?-1-[0,.051,.083,.094][foot]+.012*cos(i*1.97):-1+(j-3)*.0579
    const fold=j>24?.05*cos((j-27)*.78)+.009*sin(i*1.24):0
    const ripple=.014*sin(14*x+3*z)+.008*cos(23*z+9*x)+.013*sin(7*x-7*z)
    const drop=[0,.023,.112,.231][Math.max(foot,side)]+.008*foot*side
    return [x+.004*side*cos(j*3.37),.603+ripple+fold+.018*cos(3*x)-drop,z+.011*cos(i*.49+j*.51)]
  }
  const rows=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>point(i,j)))
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const corners=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]]
    const shadow=corners.map(([x,y,z])=>Math.min(.99,.58+.62*y+.021*cos(32*x+18*z)))
    if(j>=nz-2)f.face(...corners,M.cloth,j===nz-1?0xc2a386:0xd6bf9d,shadow)
    else f.face(...corners,M.sign,0xffffff,shadow,[id+.001+i*.998/nx,.001+j*.998/(nz-2),.998/nx,.998/(nz-2)])
    if(j===nz-1){
      const hem=([x,y,z])=>[x,Math.min(.563,y-.026),z+.011]
      f.face(corners[3],corners[2],hem(corners[2]),hem(corners[3]),M.cloth,0xc4ad8e,.87)
    }
  }
}

function pillow(f,x,z,a,c){
  const p=f.child(x,.622,z,a)
  const curve=t=>Math.sign(t)*abs(t)**.37
  let prior,previous
  for(let [h,k,ny] of [[-.06,.9,-.73],[-.017,1,-.23],[-.004,1.04,-.07],[0,1.04,0],[.009,.987,.41],[.059,.828,1.5],[.082,.518,3.92],[.061,.004,11]]){
    const row=[],normals=[]
    for(let j=0;j<=20;j++){
      const i=j%20,u=cos(TAU*i/20),v=sin(TAU*i/20)
      const crease=.009*cos(i*2.71+3*x)+.005*sin(i*2.3-6*h)
      row.push(p.at(.286*k*curve(u),h+k*crease,.18*k*curve(v)))
      normals.push(p.dir(unit([u*.64,ny,v])))
      if(!prior||!j)continue
      const edge=h===0?(x>0?0x895646:0x3f595b):c
      p.w.emit(prior[j-1],prior[j],row[j],row[j-1],M.cloth,edge,h>.059?1.07:.96,
        [(j-1)*.051,h+.086,.051,.046],[previous[j-1],previous[j],normals[j],normals[j-1]])
    }
    prior=row;previous=normals
  }
}

function mosquitoNet(f){
  const c=0xd6c9ad
  for(let side of [-1,1]){
    for(let end of [-1,1]){
      const x=.714*side,z=1.018*end
      cylinder(f,x,.376,z,.016,1.866,0xa3764f,M.wood,6,.013)
      const point=(j,w,h)=>{
        const t=(j-2)/12
        const ripple=.028*sin(j*1.883+h)
        return [x-side*(t*w+ripple),h,z-end*(t*w*.412-ripple)]
      }
      for(let i=0;i<12;i++){
        let last
        for(let [w,h] of [[.227,.59],[.101,1.032],[.043,1.197],[.177,1.687],[.362,2.234]]){
          const edge=[point(i,w,h),point(i+1,w,h)]
          if(last)f.face(last[0],last[1],edge[1],edge[0],M.cloth,c,.778+.162*sin(i*1.88))
          last=edge
        }
      }
      cylinder(f,x,1.173,z,.058,.054,0xa97a63,M.cloth,8,.057,false)
    }
    f.bar([side*.716,2.243,-1.025],[side*.716,2.243,1.025],.013,M.wood,0xa77d46,6)
    f.bar([-.723,2.243,side*1.021],[.723,2.243,side*1.021],.013,M.wood,0xa77d46,6)
  }
  for(let j=0;j<4;j++){
    const q=f.child(0,0,0,j*PI/2),r=j%2?1.02:.718,w=j%2?.725:1.026
    const edge=(i,h)=>[(i/14-1)*r,h?2.25:2.136-.044*sin(i*PI/7)**2,-w+.009*sin(1.6*i)]
    for(let i=0;i<28;i++)q.face(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),M.cloth,c,.805+.083*cos(i*1.6))
  }
  for(let j=0;j<12;j++){
    const edge=(i,v)=>[(i/6-1)*.718,2.248-.068*sin(i*PI/12)**2+.011*sin(i*2.3),v*1.02]
    f.face(edge(j,-1),edge(j+1,-1),edge(j+1,1),edge(j,1),M.cloth,c,.81+.05*cos(j))
  }
}

function bed(f,x,z){
  const q=f.child(x,0,z)
  q.barrier(0,0,1.552,2.289)
  q.box(0,.335,0,1.423,.156,2.066,M.wood,0x71432b)
  q.box(0,.488,0,1.387,.151,2.049,M.cloth,0xdac9b1)
  q.box(0,.557,1.028,1.512,.714,.082,M.plank,0x613a27)
  q.box(0,.932,1.028,1.529,.055,.114,M.wood,0x7b5335)
  for(let i of [-1,1]){
    for(let j of [-1,1])q.box(i*.682,.218,j*.948,.083,.416,.096,M.wood,0x562e1b)
    pillow(q,i*.321,.716,i*.079,i<0?0xdfc3ad:0xc3b58f)
  }
  quilt(q)
  mosquitoNet(q)
  for(let j=0;j<2;j++){
    const u=q.child(.713,.036,j*.162-.162,.098-j*.193)
    oval(u,0,0,0,.159,.027,.063,M.plain,0x714735,8)
    for(let i=0;i<7;i++){
      const edge=(k,t)=>[.063+.044*t,.011+.081*sin(PI*k/7),.065*cos(PI*k/7)]
      u.face(edge(i,-1),edge(i,1),edge(i+1,1),edge(i+1,-1),M.plain,0x9e6345,.8+.17*sin(i*PI/7))
    }
  }
}

function wardrobe(f,x,z){
  const q=f.child(x,0,z)
  q.barrier(0,0,.989,.709)
  q.box(0,.981,0,.968,1.946,.648,M.plank,0x603c2a)
  q.box(0,1.979,0,1.009,.061,.702,M.wood,0x80523a)
  q.box(0,.208,-.326,.902,.214,.052,M.wood,0x764935)
  for(let t of [-1,1]){
    q.box(t*.229,1.141,-.336,.441,1.571,.044,M.wood,0x875632)
    trim(q,t*.229,1.141,-.357,.385,1.46,.023,0x643c2b)
    if(t>0){
      q.panel(t*.229,1.23,-.36,.328,1.181,M.glass,0x788287)
      trim(q,t*.229,1.23,-.369,.337,1.194,.017,0x503724)
      receipt(q,.302,1.661,-.362,.101,.142)
      // Small spots of de-silvering around the edges of the old mirror.
      f.w.detail(3,()=>{
        const r=rng(856)
        for(let k=0;k<31;k++){
          const x=.229+(k%2?1:-1)*r(.137,.16),y=r(.656,1.795),u=r(.002,.007)
          q.face([x-u,y,-.361],[x,y-u,-.361],[x+u,y+u*.47,-.361],[x,y+.007,-.361],M.plain,0x715942,.7)
        }
      })
    }
    for(const y of [.985,1.107])q.bar([t*.089,y,-.351],[t*.089,y,-.402],.009,M.metal,0x94622e,7)
    q.box(t*.089,1.046,-.398,.023,.156,.055,M.plain,0xbf914d)
    q.box(t*.256,.202,-.368,.096,.017,.038,M.plain,0xb39567)
  }
  for(let i=0;i<3;i++){
    const c=[0x505f54,0xb28e79,0x8c643e][i]
    const u=q.child(-.137,2.0685+i*.118,.011,i*.032-.047)
    u.box(0,0,0,.551,.118,.481,M.cloth,c)
    u.bar([-.275,0,-.231],[.275,0,-.231],.059,M.cloth,c,8,.059,true)
    u.panel(.087,0,-.291,.096,.019,M.cloth,tint(c,1.34))
  }
  const bag=q.child(-.491,.912,.042,PI/2)
  bag.box(0,0,-.035,.336,.242,.083,M.cloth,0x59634b)
  bag.panel(0,.057,-.081,.326,.136,M.cloth,0x73805b)
  bag.bar([0,.503,.011],[0,.503,-.037],.018,M.metal,0x877553,7,.016,1)
  for(let t of [-1,1]){
    bag.bar([t*.154,.091,-.041],[0,.502,-.027],.014,M.cloth,0x58604a,4)
    bag.panel(t*.098,-.009,-.085,.031,.091,M.cloth,0x493a2a)
    bag.panel(t*.098,-.023,-.088,.037,.017,M.metal,0x9f7148)
  }
}

// Split-cane back basket. The warp passes alternately behind and in front
// of the ribs as the section broadens between the foot and the bound rim.
function backBasket(f,x,z){
  f.barrier(x,z,.516,.494)
  const p=f.child(x,.011,z,.38)
  const weave=(i,j)=>{
    const a=TAU*i/24,t=j/13,r=.159+.074*t+.012*sin(PI*t)
    const k=.005*cos((i+j)*PI)
    return [(r+k)*cos(a),.533*t+.003*cos(i*3.1),(r*.912+k)*sin(a)]
  }
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    for(let j=0;j<13;j++){
      const c=j===0||j===12?0x72502d:j%2===0?0xc19864:0xb08150
      const v=(i+j)%2?.809:.969
      p.face(weave(i,j),weave(i+1,j),weave(i+1,j+1),weave(i,j+1),M.wood,c,[v,1,.855,v],[.021*i,0,.021,.179])
    }
    if(i%3===0){
      const rim=(r,h)=>[r*cos(a),h,r*.912*sin(a)]
      p.bar(rim(.159,.004),rim(.237,.538),.009,M.wood,0x805b36,4,.011)
    }
  }
  for(let t of [-1,1]){
    const strap=(i,j)=>[t*(.148-.041*i/8)+.015*j,.494-.049*i,-.168-.126*sin(PI*i/8)]
    for(let i=0;i<8;i++)p.face(strap(i,-1),strap(i+1,-1),strap(i+1,1),strap(i,1),M.cloth,0x584230)
  }
  oval(p,0,.454,0,.204,.088,.188,M.cloth,0x465b59,10)
  oval(p,-.041,.513,.016,.117,.073,.153,M.cloth,0xc6b496,10)
}

function newsprint(f,x,y,z){
  // Faded newspaper lining protects the plaster next to the bed.
  const p=f.child(x,y,z,-PI/2)
  for(let s of [-1,1]){
    const q=p.child(.197*s,.008*s,.003*s)
    const paper=s>0?0xb5a788:0xc2b598
    q.panel(0,0,0,.392,.539,M.cloth,paper,.852)
    q.panel(0,.167,-.003,.343,.008,M.plain,0x715c49)
    if(s<0)q.sign(-.089,.212,-.003,.131,.062,'重庆',0xb7a87d,0x893428,'number')
    else q.panel(-.019,.214,-.003,.246,.021,M.plain,0x746350)
    for(let k=-1;k<=1;k++){
      const u=k*.116
      q.panel(u,.136,-.004,.091,.016,M.plain,0x564438,.92)
      for(let j=0;j<17;j++){
        const v=.101-.019*j
        if(k===0&&s===1&&j<6)continue
        q.panel(u,v,-.004,.094+.009*sin(j*3.1+k*15),.008,M.cloth,j%7?0x8a795f:0x73604f,.89)
      }
    }
    if(s>0)q.panel(0,.056,-.004,.106,.112,M.concrete,0x6e6457,.86)
    q.panel(s*.149,.255,-.006,.063,.044,M.cloth,0xb19a78)
    q.face([-.196,-.282,-.023],[.196,-.268,-.009],[.196,-.25,-.003],[-.196,-.246,-.003],M.cloth,paper,.8)
  }
}

function washstand(q){
  table(q,0,0,.746,.582,.567,0x67452f,M.wood,[[0,0,.187],milkFootprint])
  q.w.detail(2,()=>rinsedCarton(q.child(0,.567,0)))
  // The scuffed rolled rim, enamel band and water share the exact same
  // ring vertices. No overlapping cylinders or seams through the water.
  const cream=0xe4d4b5,red=0x95372a
  const profile=[[.163,.567],[.187,.593,cream],[.239,.692,cream],[.251,.696,red],
    [.251,.702,red],[.23,.702,red],[.226,.687,cream],[.223,.681,red],[.206,.646,cream]]
  const pt=(i,r,h)=>[r*cos(i*TAU/20),h,r*sin(i*TAU/20)]
  for(let i=0;i<20;i++){
    for(let j=1;j<profile.length;j++){
      const [a,h]=profile[j-1],[b,k,col]=profile[j]
      q.face(pt(i,a,h),pt(i+1,a,h),pt(i+1,b,k),pt(i,b,k),M.plain,col,j===1?.76:.97)
    }
    const u=pt(i,.206,.646),v=pt(i+1,.206,.646)
    q.face([0,.646,0],u,v,v,M.glass,0x7e8279,[.87,.81,.81,.81],[0,0,.001,.001])
    if(i%7===0)q.face(pt(i,.248,.703),pt(i+.18,.248,.703),pt(i+.21,.236,.703),pt(i-.035,.243,.703),M.plain,0x38342f)
  }
  mug(q,.263,.567,.161,0xd5c49f,0x39664e)
  for(let t of [-1,1]){
    q.bar([.263,.636,.161],[.263+t*.041,.776,.161],.005,M.plain,t>0?0x537461:0xb65338,5)
    q.box(.263+t*.041,.776,.161,.015,.033,.012,M.plain,0xe2daba)
    for(let j=0;j<4;j++)q.box(.263+t*.041,.764+j*.007,.171,.012,.005,.012,M.plain,j%3?0xd7d4af:0x76a696)
  }
  q.box(-.266,.5775,-.159,.126,.021,.094,M.plain,0x86a09b)
  q.box(-.263,.6055,-.162,.091,.035,.069,M.cloth,0xe3c48b)
  // Exposed pipework, tap, old water pail and a ladle.
  pipe(q,[[-.423,.009,.057],[-.423,.94,.057],[-.154,.94,.057],[-.154,.878,.057]],.015,0x848473,M.metal,7)
  cylinder(q,-.307,.917,.057,.021,.083,0x84775b,M.metal,7)
  q.bar([-.361,1.008,.057],[-.253,1.008,.057],.013,M.plain,0x7e3a27,6)
  cylinder(q,-.154,.86,.057,.019,.027,0x686253,M.metal,9)
  cylinder(q,-.154,.857,.057,.013,.004,ink,M.plain,9,.013,true)
  for(const h of [.235,.822]){
    cylinder(q,-.423,h,.057,.022,.026,0x775939,M.metal,8)
    q.bar([-.456,h+.013,.057],[-.424,h+.013,.057],.009,M.metal,0x79695b,5)
  }
  cylinder(q,0,.009,.043,.124,.304,0x56716f,M.plain,12,.169,false)
  cylinder(q,0,.304,.043,.173,.025,0x385753,M.plain,12,.173,false)
  cylinder(q,0,.264,.043,.158,.006,0x475453,M.glass,12)
  q.wire([-.166,.281,.043],[.166,.281,.043],-.149,.006,0x816543,9)
  q.bar([.052,.269,.103],[.215,.438,.156],.015,M.wood,0xb37d44,6)
}

function bowl(f,x,z){
  const p=f.child(x,.76,z,.227)
  turned(p,0,0,0,[[0,.041,.69],[.014,.043],[.036,.076],[.06,.092],[.087,.102]],enamel,M.plain,14)
  cylinder(p,0,.079,0,.103,.009,0x304d76,M.plain,14,.104,false)
  cylinder(p,0,.024,0,.052,.063,0xd1c2a2,M.plain,14,.098,false)
  cylinder(p,0,.044,0,.071,.003,0x8d502b,M.glass,14)
  for(let t of [-1,1])p.bar([-.141,.092,t*.008],[.117,.091,t*.01],.004,M.wood,0x92512d,5,.003,1)
  f.w.detail(3,()=>{
    const r=rng(214)
    for(let i=0;i<32;i++){
      const a=i*2.4,d=r(.019,.061),u=d*cos(a),v=d*sin(a),k=r(.002,.006)
      p.face([u-k,.0476,v],[u-k*.2,.0477,v-k],[u+k,.0476,v],[u+.004,.0478,v+k],M.plain,i%3?0xc38128:0x636729)
    }
    // Remnants of a meal along one side of the bowl.
    for(let j=0;j<4;j++){
      const pt=(i,t)=>[.04*cos(i*.33+j*.64),.048+j*.0007,.047*sin(i*.42+j*.4)+.002*t]
      for(let i=0;i<6;i++)p.face(pt(i,-1),pt(i+1,-1),pt(i+1,1),pt(i,1),M.plain,0xc49d61)
    }
  })
}

function oilcloth(p){
  const width=1.15,depth=.794
  const patches=[[-.352,.049,.048,.048],[-.152,.136,.041,.041],[.359,-.204,.071,.071],[.117,.067,.105,.125]]
  const tone=(x,z)=>{
    let d=Math.min(.084,snackDistance(x,z))
    for(const [u,v,a,b] of patches)d=Math.min(d,Math.hypot(Math.max(0,abs(x-u)-a),Math.max(0,abs(z-v)-b)))
    return .64+.36*d/.084
  }
  const edges=(size,n)=>Array.from({length:2*n+2},(_,i)=>i===0?-size*.5:i===2*n+1?size*.5:
    (Math.floor((i-1)/2)-(n-1)*.5)*.101+(i%2?-.012:.012))
  const u=edges(width,11),v=edges(depth,7),cream=0xb4a581,green=0x7b8571
  for(let i=1;i<u.length;i++)for(let j=1;j<v.length;j++){
    const l=u[i-1],r=u[i],b=v[j-1],t=v[j]
    const col=i%2?j%2?cream:green:j%2?0xa08563:0x74674f
    p.floor((l+r)*.5,0,(b+t)*.5,r-l,t-b,M.cloth,col,[tone(l,b),tone(r,b),tone(r,t),tone(l,t)])
  }
  // Loose hem with a longer drop on the wall side. Carry the checks over
  // each edge and pinch the folded corners against the timber apron.
  for(let j=0;j<4;j++){
    const q=p.child(0,0,0,j*PI/2),axis=j%2?v:u,offset=j%2?width*.5:depth*.5
    const drop=[.071,.096,.051,.127][j]
    const pt=(i,k)=>{
      const x=axis[i],c=(x/axis.at(-1))**8
      const h=drop+.009*cos(x*38+j)+.049*c
      return [x*(1+.018*k*c),-h*k,-offset-k*(.006+.005*cos(47*x)+.015*c)]
    }
    for(let i=1;i<axis.length;i++){
      const a=pt(i-1,0),b=pt(i,0),c=pt(i,.87),d=pt(i-1,.87)
      q.face(a,b,c,d,M.cloth,i%2?cream:j%2?green:0xa08563,[1,1,.77,.74])
      q.face(d,c,pt(i,1),pt(i-1,1),M.cloth,0x785d42,.85)
    }
  }
}

function flaskFlowers(f){
  // Painted decoration follows the twelve pressed facets of the flask.
  const at=(u,v)=>{
    const angle=PI+u/.079,s=angle/(PI/6)
    const r=.079*cos(PI/12)/cos((s-Math.floor(s)-.5)*PI/6)+.001
    return [r*cos(angle),.157+v,r*sin(angle)]
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6,u=.054*cos(a),v=.082*sin(a)
    f.face(at(.011*cos(a),.01*sin(a)),at(u*.5+.008*sin(a),v*.5-.009*cos(a)),at(u,v),
      at(u*.46-.008*sin(a),v*.47+.009*cos(a)),M.plain,i%3?0x91a460:0xe6b35e)
  }
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const a=i*TAU/7+j*.3,cx=[-.019,.018,0][j],cy=[.017,.034,-.019][j]
    const p=(angle,r)=>{
      const v=at(cx+.019*r*cos(angle),cy+.018*r*sin(angle))
      v[0]-=.0018
      return v
    }
    f.face(p(0,0),p(a-.62,.74),p(a,1),p(a+.62,.76),M.plain,[0xf4d594,0xd7907e,0xecc9a2][j])
  }
}

function towel(f,x,w,h,color,lean){
  // Gather at the rod, with the back end folded over it and a longer
  // uneven edge down the front. Each stripe shares the fabric creases.
  const n=12
  const p=(i,t,z)=>{
    const u=i/n-.5
    return [x+w*u*(.78+.22*t)+lean*t,1.854-t*(h+.018*cos(i*1.6)+lean*u*2),
      z+(.005+.009*t)*sin(i*1.87+2*t)]
  }
  const rows=[[.318,.033],[.035,.032],[0,0],[.035,-.03],[.59,-.038],[.837,-.034],
    [.852,-.033],[.879,-.032],[.896,-.032],[1,-.031]]
  for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){
    const high=rows[j-1],low=rows[j]
    const c=j===6||j===8?tint(color,.57):j===7?0xc8b591:color
    f.face(p(i,...high),p(i+1,...high),p(i+1,...low),p(i,...low),M.cloth,c,.85+.135*sin(i*1.87+.42*j))
  }
}

const ledgerKey='home-ledger'
addCard(ledgerKey,180,232,`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="232" viewBox="0 0 180 232">
  <rect width="180" height="232" fill="#486157"/>
  <path d="M8 0V232M12 0V232" stroke="#2b423f" stroke-width="3"/>
  <path fill="#d6c69e" d="M34 48L156 46L157 120L36 122Z"/>
  <path d="M40 53L150 51L151 115L42 117Z" stroke="#836651" stroke-width="1.3" fill="none"/>
  <path d="M51 63L50 90M51 64L66 62L65 88M58 71Q60 92 48 101M59 91L68 98M74 59L73 100L82 94M88 62L77 74M67 80L91 78M78 80Q82 94 93 98M102 73L142 71M122 59L121 104M117 74Q110 89 101 95M125 72Q132 89 143 93M111 93L134 91" fill="none" stroke="#553b2b" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M37 3L51 2M174 176V213L169 221M63 228H114" stroke="#a7a38a" stroke-width="1.5"/>
</svg>`)

function accountBook(f){
  f.box(0,.017,0,.208,.034,.271,M.plain,0xd0c4a2)
  f.box(0,.035,0,.218,.006,.279,M.cloth,0x455f54)
  const id=f.w.labels.push({key:ledgerKey,label:'账本',bg:0x486157,fg:0xd6c69e,
    kind:'vector',w:.217,h:.278,widthPx:180,heightPx:232})-1
  f.floor(0,.0386,0,.217,.278,M.sign,0xffffff,.92,[id+.001,.001,.998,.998])
  for(let j=0;j<7;j++)f.box(0,.003+.004*j,0,.209,.0009,.272,M.plain,j%2?0xa6957b:0xb3ac87,1,6)
  // Folded wire spectacles, resting on their temples.
  const g=f.child(.011,.0387,-.073,.138),dark=0x4e3723
  const p=(t,i)=>[t*.032+.026*cos(i*TAU/14),.008+.002*sin(i*TAU/14),.02*sin(i*TAU/14)]
  for(const s of [-1,1]){
    for(let i=0;i<14;i++)g.bar(p(s,i),p(s,i+1),.0017,M.plain,dark,4)
    pipe(g,[[s*.058,.008,0],[s*.066,.003,.003],[-s*.039,.0016,s*.011],[-s*.05,.002,s*.008]],.0015,0x8a633a,M.plain,4)
  }
  g.bar([-.007,.009,.001],[.007,.009,.001],.0016,M.plain,dark,4)
  f.bar([-.095,.044,.112],[.013,.044,.106],.005,M.plain,0x242e31,6,.005,1)
  f.bar([.013,.044,.106],[.029,.044,.105],.005,M.metal,0xb2a57a,6,.001,1)
}

function runner(f){
  f.box(0,.646,-.321,.931,.004,.127,M.cloth,0xd4c39f)
  for(let i=0;i<31;i++){
    const x=(i-15)*.03,h=.04+.014*cos(i*1.91)
    f.face([x-.012,.643-h,-.383],[x+.013,.643-h,-.383],[x+.015,.646,-.383],[x-.015,.646,-.383],M.cloth,0xd1be9b,.89+.087*sin(i*2.99))
  }
  f.panel(0,.624,-.386,.912,.006,M.plain,0x955844)
}

// A little offset print behind glass. The paper, dry-brush strokes, blossom
// marks, sparrow and seal are original paths on the existing lettering atlas.
const plumKey='home-plum-print'
function redPlum(){
  const r=rng(338),marks=[]
  const twigs=[[120,125],[134,87],[80,66],[156,51],[206,87],[235,115],
    [286,142],[302,196],[326,237],[357,251],[398,108],[416,76],[436,35],
    [485,97],[540,110],[542,149],[580,194],[638,165],[625,89],[668,53]]
  for(const [x,y] of twigs){
    const buds=Math.floor(r(1,5))
    for(let i=0;i<buds;i++){
      const a=i*2.4,b=i?r(13,28):0
      const col=['#b82b1a','#a33627','#a6573e','#b84a31'][i]
      marks.push('<g transform="translate('+Math.round(x+cos(a)*b)+' '+Math.round(y+sin(a)*b)+') scale('+r(.39,1.21).toFixed(2)+') rotate('+Math.floor(r(0,360))+')" fill="'+col+'">'+
        '<path opacity=".88" d="M0 2Q-13-2-8-8C-4-13 1-9 1-4Q10-15 12-6Q13-1 5 1Q17 6 8 10Q4 12 1 6Q-5 16-10 10Q-13 7-7 5Q-14 7-13 1Q-12-4 0 2"/>'+
        '<path d="M-7-5L-1 2L4-6M-7 5L0 2L8 4" stroke="#3b241d" stroke-width="1.4" fill="none"/>'+
        '<path d="M-7-5L-6-5M4-6L5-6M8 4L9 4" stroke="#f7d57a" stroke-width="3" stroke-linecap="round"/></g>')
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="320" viewBox="0 0 768 320">
    <defs><radialGradient id="rice"><stop stop-color="#eee2c2"/><stop offset=".83" stop-color="#e8d8b5"/><stop offset="1" stop-color="#d4c19e"/></radialGradient></defs>
    <rect width="768" height="320" fill="url(#rice)"/>
    <path fill="#726957" opacity=".19" d="M0 238Q180 163 315 221T516 225Q644 174 768 198V332H0Z"/>
    <path fill="#85846e" opacity=".27" d="M344 297Q414 257 503 264Q585 281 617 253Q665 220 768 210V320H312Z"/>
    <path fill="#4a3829" d="M-1 232Q69 201 121 155L176 143Q201 156 247 159L300 145L319 149Q403 107 482 95Q508 97 552 101L613 91L578 102L541 112Q467 97 395 130L314 161L295 159L256 171Q201 187 172 167Q126 165 67 222L0 277Z"/>
    <path fill="#292925" d="M0 274Q103 196 134 171Q169 155 190 170Q131 162 84 224L0 292M0 234Q94 191 111 157L127 154L115 164L128 160ZM189 167Q221 171 241 168L306 154L266 167L196 178Z"/>
    <path fill="#ac9472" opacity=".83" d="M12 258L91 197L133 167Q97 202 48 238ZM151 156Q178 143 211 163Q175 153 151 156Z"/>
    <path fill="#372e28" d="M151 164Q113 138 133 102L130 79L141 95L135 126L164 149ZM131 116Q100 68 37 40Q99 54 135 107ZM132 109L150 62L193 9L156 65ZM227 167L215 123L193 104L211 84L224 63L205 103L222 118L235 119L232 124L223 128L242 164ZM280 158Q307 175 302 200L327 237L356 255L423 273L359 259L322 245L297 202L295 177L273 159ZM338 240L369 218L336 246ZM400 129L390 109L407 95L434 43L428 3L439 45L414 96L396 109L406 125ZM421 80L391 65L374 41L394 63L419 75ZM528 106L548 159L586 201L617 214L575 199L542 159L518 102ZM555 165L613 172L653 155L614 176L557 168ZM575 100Q654 91 686 35L701 8Q681 57 658 71L621 93Z"/>
    <path fill="#5b5043" d="M200 151L164 113L154 75L172 115L209 154M310 159L287 111L263 96L233 52L266 93L293 111L319 157M581 96L575 54L557 21L579 55L585 90L602 61L588 98"/>
    ${marks.join('')}
    <g transform="translate(452 203) rotate(-15)">
      <path fill="#483d32" d="M20-22L62-68L50-43L8-12M21-22L77-55L58-36L11-7"/>
      <path fill="#d5c49e" d="M-29-10C-28-41 9-36 28-20Q15 18-15 11Q-28 6-29-10"/>
      <path fill="#634334" d="M-28-2Q-45-11-32-26Q-16-41 7-24Q-3-18-4-12Z"/>
      <path fill="#372f28" d="M-43-14L-31-20L-27-13M-30-13L-22-6L-21 3L-29-3ZM-5-14Q8-31 36-22Q26-9 0-4M-5 10L-2 17L-14 21L1 18M8 7L12 15L3 18L14 16"/>
      <path fill="#b79872" d="M2-16L25-21L5-14L28-13L3-10Z"/>
      <circle cx="-23" cy="-19" r="3.1" fill="#201e1b"/><circle cx="-24" cy="-20" r=".9" fill="#fff"/>
    </g>
    <path fill="#39332a" d="M324 238L404 230Q499 199 524 213L562 220L519 216Q479 211 410 235L332 244Z"/>
    <path fill="#a23723" d="M696 240L720 238L721 270L695 269Z"/>
    <path stroke="#e0c59d" stroke-width="1.7" fill="none" d="M700 244L700 264L716 264L716 243L705 244L705 259L712 259L711 249L707 250M697 255L703 255M710 253L719 253"/>
  </svg>`
}
addCard(plumKey,768,320,redPlum())
function plumPrint(f,x,y,z){
  const q=f.child(x,y,z)
  q.box(0,0,0,1.146,.536,.039,M.wood,0x58331d)
  q.panel(0,0,-.023,1.095,.49,M.cloth,0xc7ad83)
  trim(q,0,0,-.021,1.136,.529,.019,0x734226)
  const id=q.w.labels.push({label:'红梅',bg:0xdac7a3,fg:0x963b28,kind:'vector',key:plumKey,
    w:1.031,h:.434,widthPx:768,heightPx:320})-1
  q.panel(0,0,-.025,1.031,.434,M.sign,0xffffff,.96,[id+.001,.001,.998,.998])
  q.bar([0,.381,.07],[0,.381,.028],.006,M.metal,0x493428,6,.009,1)
  for(const s of [-1,1])q.wire([s*.343,.258,.013],[0,.381,.035],.006,.0025,0x584332,4)
}

function home(f,a,d){
  entry(f,a)
  sillPlanter(f,a)
  f.w.detail(2,()=>{
    kitchenShelf(f.child(a,2.13,1.753,PI/2))
    plasterWear(f.child(0,0,d),2*a,911)
    for(const s of [-1,1])plasterWear(f.child(s*a,0,d/2,s*PI/2),d,351+s*14)
  })
  bed(f,-a+.926,d-1.328)
  f.w.detail(2,()=>newsprint(f,-a+.008,1.39,d-1.196))
  const night=f.child(-a+2.008,0,d-.414)
  cupboard(night,0,0,.509,.523,.544,0x70442a,M.wood,2,[[-.116,.089,.094],[.103,-.086,.041]])
  cylinder(night,-.116,.544,.089,.107,.002,0x53281e,M.plain,12)
  taskLight(night,-.116,.545,.089,0x863624)
  mug(night,.103,.544,-.086)
  const screen=f.child(.594,0,d-.429)
  cupboard(screen,0,0,1.537,.746,.644,0x714630,M.wood,3,[[-.11,.026,.334,.191],[.509,-.103,.096,.141],[.507,.167,.102]])
  // Rubber isolators meet the shell without moving its animated tube anchor.
  for(const s of [-1,1])for(const t of [-1,1])
    screen.box(-.11+s*.294,.647,.026+t*.144,.07,.006,.056,M.plain,ink)
  television(screen,-.11,.646,.026,.783,0x595d5c,true)
  f.w.detail(2,()=>televisionMarks(screen.child(-.11,.646,.026),.783))
  runner(screen)
  screen.box(.509,.6745,-.103,.191,.061,.29,M.cloth,0xb0a478)
  screen.box(.524,.717,-.12,.167,.024,.225,M.cloth,0x764236)
  screen.wire([.119,.817,.253],[.622,1.409,.379],.391,.007,ink)
  screen.box(.628,1.408,.416,.081,.113,.026,M.plain,0xdfd4b9)
  screen.box(.622,1.409,.391,.032,.027,.026,M.plain,0x342e28)
  for(const t of [-1,1])screen.panel(.623+t*.009,1.441,.402,.003,.011,M.plain,0x514335)
  spiderPlant(screen,.507,.644,.182,.115)
  const remote=screen.child(-.606,.645,-.088,-.251)
  remote.box(0,.011,0,.055,.024,.189,M.plain,ink)
  for(let i=0;i<6;i++)for(let t of [-1,1])remote.box(t*.012,.025,.022*(i-2.5),.014,.005,.011,M.plain,i===0&&t<0?0x942918:0x93948b)
  plumPrint(f,.331,1.897,d-.068)
  wardrobe(f,a-.629,d-.467)
  f.w.detail(2,()=>backBasket(f,a-.339,2.524))
  const x=a-.887,z=1.488
  table(f,x,z,1.139,.776,.75,0x835333)
  seat(f,x+.113,z+.627,.205,false,.319)
  seat(f,x-.629,z-.198,-.173,false,.281)
  // Faded check oilcloth, an enamel drinking mug and old glass-lined flask.
  oilcloth(f.child(x,.76,z))
  f.w.detail(2,()=>snackOnTable(f.child(x,.76,z)))
  thermos(f,x+.359,.76,z-.204,0xa13229)
  f.w.detail(3,()=>flaskFlowers(f.child(x+.359,.76,z-.204)))
  mug(f,x-.152,.76,z+.136,enamel,0x993624)
  f.w.detail(2,()=>accountBook(f.child(x+.117,.76,z+.067,-.194)))
  bowl(f,x-.352,z+.049)
  cupRing(f,x-.272,.761,z-.111,.037,0xb39673)
  washstand(f.child(-a+.473,0,.687))
  const rail=f.child(a-.115,0,1.753,PI/2)
  rail.bar([-.617,1.831,0],[.593,1.831,0],.019,M.metal,0x897650,6)
  for(let t of [-1,1])rail.bar([t*.549,1.831,0],[t*.549,1.831,.113],.014,M.metal,0x83674a)
  f.w.detail(2,()=>{
    towel(rail,-.368,.32,.574,0x6b857b,.018)
    towel(rail,.007,.274,.641,0xb0766e,-.024)
    towel(rail,.336,.239,.462,0xc8b280,.035)
  })
  ceilingFan(f,'home',.233,1.981,.532)
  lamp(f,x,2.949,z,.672)
  f.lamp(-.456,2.335,1.373,.602,1.646,3.721)
}

export { home }
