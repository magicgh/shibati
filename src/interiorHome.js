import { M, PI, TAU, sin, cos, abs, tint, ink, unit, rng } from './math.js'
import { oval } from './model.js'
import { lamp } from './props.js'
import { anchor, pipe, cylinder, turned, trim, table, seat, cupboard, ceilingFan, thermos, mug, enamel, drape } from './interiorProps.js'
import { condiment, doorMarks, meterPlate, televisionMarks } from './homeMarks.js'
import { soyOnShelf, snackDistance, snackOnTable, milkFootprint, rinsedCarton } from './brands/homeGoods.js'
import { receipt, cupRing, plasterEdge } from './interiorWear.js'
import { television, taskLight } from './interiorAppliances.js'
import { peg } from './routines/homeClothes.js'
import { radioBody } from './routines/homeRadio.js'
import { homeRoutine as living } from './routines/home.js'
import { addCard } from './inkAtlas.js'

import { basin, washWater, soapAndPaste, dipper, brushCup } from './homeDetail/wash.js'
import { fanPeg, restFan } from './homeDetail/cooling.js'
import { vinegar } from './homeDetail/bottle.js'
import { reading, newsprint } from './homeDetail/paper.js'
import { spiderPlant } from './homeDetail/planter.js'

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
  vinegar(f)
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
  const r=rng(seed)
  plasterEdge(f,width,2.955,0xb5a98f,seed)
  // The same fracture narrows as it descends. A shallower branch starts
  // inside it and stops short of the wainscot. Flakes take irregular bites
  // out of the edges, showing bits of the lighter lime undercoat.
  const hairline=(x,y,slope,n,w,branch=false)=>{
    let v=[x,y,-.0036]
    for(let i=0;i<n;i++){
      const step=r(.008,.029),h=w*(1-(i+.78)/n)
      const p=[v[0]+step*slope+r(-.01,.009),v[1]-step,-.0036]
      if(p[1]<1.071||abs(p[0])>=width/2-.021)break
      f.face(v,[v[0]+h+w/n,v[1],v[2]],[p[0]+h,p[1],p[2]],p,M.plain,0x827566,.93)
      if(!branch&&i===3&&r()<.69)hairline(...p.slice(0,2),slope>0?-1:1,4,.0018,true)
      v=p
      slope=.91*slope+r(-.28,.263)
    }
  }
  for(let j=0;j<8;j++){
    const x=r(-width*.439,width*.439),y=r(1.155,2.793)
    hairline(x,y,r(-.76,.65),5+Math.floor(r(0,8)),r(.0011,.0029))
    for(let i=0;i<3;i++){
      const u=x+r(-.016,.027),v=y+r(-.034,.032),a=r(.004,.017),b=r(.003,.012)
      const rim=Array.from({length:8},(_,k)=>{
        const t=(k+r(-.24,.19))*PI*.25,w=r(.52,1.32)
        return [u+a*w*cos(t)+b*.38*sin(t),v+b*w*sin(t),-.0041-.0003*i]
      })
      for(let k=0;k<8;k+=2)f.face([u,v,rim[0][2]],rim[k],rim[k+1],rim[(k+2)%8],
        M.concrete,i===1?0xb9ab94:0xa89e87,[.77,.86,.89,k===2?1.1:.91])
    }
  }
}

export function homeEntry(f,a){
  const wood=0x63442f,door=.681
  for(let t of [-1,1]){
    // Keep the two old windows between the load-bearing posts and the
    // door stops. The front plank must not slice through the red paper.
    const start=door+.056,end=a-.154,w=end-start,x=t*(end+start)*.5
    f.barrier(t*(a+door)*.5,.016,a-door,.329)
    f.box(x,.438,.006,w,.818,.131,M.plank,wood)
    f.box(x,2.128,0,w,.269,.138,M.wood,0x49392d)
    f.box(x,.844,-.018,w,.086,.269,M.wood,0x755740)
    f.box(t*door,1.147,0,.112,2.231,.182,M.wood,0x533523)
    f.box(t*(door-.059),1.071,-.044,.016,2.077,.057,M.wood,0x633d24)
    // A narrow stop covers the return behind the hinge knuckles.
    f.box(t*(door-.037),1.061,.109,.026,2.061,.044,M.wood,0x4b301e)
    f.box(t*door,.065,.002,.114,.067,.191,M.wood,0x432b1d)
    f.panel(t*door,1.354,-.0917,.087,1.516,M.render,0x9d2d20)
    const span=w-.046
    for(let j=0;j<5;j++)f.box(x+(j/4-.5)*span,1.474,.001,.047,1.175,.084,M.wood,wood)
    for(let h of [1.068,1.693,1.98])f.box(x,h,0,span,.054,.067,M.wood,wood)
    for(let j of [-1.5,-.5,.5,1.5]){
      const u=x+j*span/4
      f.panel(u,1.847,0,span/4-.035,.27,M.glass,0x657477)
      if(abs(j)>1)f.panel(u,1.278,.017,span/4-.029,.808,M.glass,0x48504e)
      f.bar([u,.873,-.052],[u,1.693,-.052],.009,M.metal,0x50463b,5)
      f.box(u,1.693,-.044,.034,.036,.026,M.metal,0x5c4833)
      f.panel(u,1.693,-.0576,.009,.005,M.metal,0x7e6a53)
    }
    // Parted faded curtains just inside the casements.
    f.w.detail(1,()=>drape(f,t*(end-.216),2.085,.126,.368,1.171,0xa98166))
    f.bar([t*(end-.009),2.098,.121],[t*(door+.104),2.098,.121],.011,M.wood,0x765135,6,.011,1)
    for(const u of [t*(end-.051),t*(door+.151)])
      f.bar([u,2.098,.04],[u,2.098,.121],.016,M.metal,0x5f513d,6)
    for(let i=0;i<6;i++){
      const u=t*(end-.376+.064*i)
      f.box(u,2.088,.117,.017,.052,.027,M.cloth,0xab856a,.88,2)
    }
    for(let j of [-1,1]){
      const y=1.113+j*.736
      f.box(t*door,y,.096,.077,.105,.012,M.metal,0x604a3b)
      f.bar([t*door,y-.061,.113],[t*door,y+.061,.113],.014,M.metal,0x7c664e,9,.014,1)
      for(const k of [-1,1]){
        f.bar([t*door+.027*k,y,.101],[t*door+.027*k,y,.106],.006,M.metal,0x83745c,6,.005,1)
      }
      f.box(x+j*span*.37,1.062,-.063,.059,.044,.016,M.metal,0x786a4b,1,5)
    }
    // Both wooden leaves are held open, protecting a clear central passage.
    const leaf=f.child(t*door,0,.125,t*1.729).child(-t*.321,0,0)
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
  f.box(0,2.188,0,1.25,.149,.164,M.wood,wood)
  f.box(0,2.108,-.045,1.241,.015,.056,M.wood,0x604026)
  f.box(.023,2.188,-.086,.292,.139,.011,M.metal,0x48453b)
  f.sign(.023,2.188,-.0926,.286,.133,'33',0x295279,0xf6f1da,'number')
  for(const t of [-1,1]){
    const x=.023+t*.131
    f.bar([x,2.188,-.091],[x,2.188,-.096],.006,M.metal,0x7b6e56,7,.005,1)
  }
  // A surface-mounted fuse box and cloth-covered cable beside the old frame.
  const meter=f.child(a-.119,1.414,-.15)
  meter.box(0,0,.012,.235,.339,.018,M.wood,0x54402c)
  meter.box(0,0,-.02,.216,.306,.061,M.metal,0x6b7165,.88,1)
  meter.box(0,.048,-.052,.15,.093,.008,M.glass,0x344341,1,1)
  meter.panel(0,.061,-.0563,.103,.024,M.plain,0xb8af94)
  meter.bar([.068,-.126,-.049],[.068,-.126,-.058],.0081,M.metal,0x765845,7,.0072)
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
      q.mirror(t*.229,1.23,-.36055,.328,1.181)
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

function washstand(q){
  table(q,0,0,.746,.582,.567,0x67452f,M.wood,[[0,0,.187],milkFootprint,[.263,.161,.04],[-.279,-.166,.051,.035],[.305,-.04,.018,.069]])
  q.w.detail(2,()=>rinsedCarton(q.child(0,.567,0)))
  basin(q)
  brushCup(q)
  q.w.detail(2,()=>soapAndPaste(q))
  // Exposed pipework, tap, old water pail and a ladle.
  pipe(q,[[-.423,.009,.057],[-.423,.92,.057],[-.418,.934,.057],[-.406,.94,.057],
    [-.18,.94,.057],[-.162,.934,.057],[-.154,.919,.057],[-.154,.878,.057]],.015,0x848473,M.metal,8)
  turned(q,-.307,0,.057,[[.917,.013],[.926,.026],[.947,.026],[.961,.021],
    [.968,.014],[1,.01]],0x84775b,M.metal,8)
  cylinder(q,-.307,.968,.057,.019,.013,0x97754e,M.metal,6)
  q.bar([-.361,1.008,.057],[-.253,1.008,.057],.013,M.plain,0x7e3a27,8,.013,true)
  cylinder(q,-.307,1.017,.057,.008,.006,0x896749,M.metal,6)
  for(const x of [-.391,-.35])q.bar([x,.94,.057],[x+.013,.94,.057],.0187,M.metal,0x625e4f,8)
  cylinder(q,-.154,.86,.057,.019,.027,0x686253,M.metal,9)
  cylinder(q,-.154,.857,.057,.013,.004,ink,M.plain,9,.013,true)
  for(const h of [.235,.822]){
    cylinder(q,-.423,h,.057,.022,.026,0x775939,M.metal,8)
    q.bar([-.465,h+.013,.057],[-.424,h+.013,.057],.009,M.metal,0x79695b,5)
  }
  cylinder(q,0,.009,.043,.124,.304,0x56716f,M.plain,12,.169,false)
  cylinder(q,0,.304,.043,.173,.025,0x385753,M.plain,12,.173,false)
  cylinder(q,0,.264,.043,.158,.006,0x475453,M.glass,12)
  q.wire([-.166,.281,.043],[.166,.281,.043],-.149,.006,0x816543,9)
  q.w.detail(2,()=>dipper(q))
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

// A sun-faded, embroidered strip lies along the edge of the television
// cabinet. Short loops of cotton hang below the narrow bound selvedge.
const strip='home-cabinet-linen'
addCard(strip,432,60,`<svg xmlns="http://www.w3.org/2000/svg" width="432" height="60" viewBox="0 0 432 60">
  <defs>
    <pattern id="flax" width="6" height="5" patternUnits="userSpaceOnUse">
      <rect width="6" height="5" fill="#cebf9e"/>
      <path d="M1 0V5M4 0V5M0 1H6M0 4H6" stroke="#f0deb8" stroke-width=".7"/>
    </pattern>
    <g id="posy">
      <path d="M0 30Q30 40 50 30T100 30M50 30Q69 19 83 25M9 34Q28 42 42 38" stroke="#717b59" stroke-width="1.3" fill="none"/>
      <path fill="#6d785d" d="M5 31Q4 25 17 22L12 29ZM31 35L21 28Q33 24 36 33M59 26Q68 35 81 31L72 26M65 22L69 17L81 19M37 38Q29 45 23 41L30 38M83 29L92 37L97 35L91 29"/>
      <path fill="#9f4b40" d="M38 30L33 23L43 24L42 18L50 20L56 17L57 24L64 26L59 32L56 31L53 38L48 34L42 37L42 31ZM12 29L17 25L22 31L19 35ZM76 34L81 30L84 33L88 30L91 35L86 40L79 39Z"/>
      <path fill="#d29162" d="M41 27L48 28L51 22L53 28L56 29L49 32ZM80 34L87 35L84 38Z"/>
    </g>
  </defs>
  <rect width="432" height="60" fill="url(#flax)"/>
  <path d="M4 6H428V55H4Z" stroke="#924434" stroke-width="1.5" fill="none"/>
  <path d="M8 10H424V51H8Z" stroke="#9d5546" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
  <use href="#posy" transform="translate(16 1)"/>
  <use href="#posy" transform="translate(116 0)"/>
  <use href="#posy" transform="translate(316 0) scale(-1 1)"/>
  <use href="#posy" transform="translate(416 -1) scale(-1 1)"/>
  <path d="M28 8L43 27L68 58H45ZM331 14L354 32L366 60H353Z" opacity=".25" fill="#e5d1b7"/>
</svg>`)

function runner(f){
  const id=f.w.labels.push({key:strip,label:'绣花巾',bg:0xceb995,fg:0x9f4b40,kind:'vector',
    widthPx:432,heightPx:60,w:.921,h:.128})-1
  const edge=(i,j)=>{
    const u=i/32,x=.917*(u-.5)-.003
    const wav=.0018*sin(i*.88)+.0013*sin(i*2.18)
    if(j===0)return [x+.003,.6468+.0009*sin(i*.82),-.254+.003*cos(i*.738)]
    if(j===1)return [x,.6472+wav*.56,-.373+wav*.38]
    const drop=[0,0,.004,.02,.026][j]
    return [x+.0007*sin(i*2),.645-drop+.004*(u-.5)+wav*.54,-.379-.001*j+wav*.53*j]
  }
  const ivory=0xd2c19e
  for(let i=0;i<32;i++){
    const shade=.88+.085*sin(i*1.58)
    f.face(edge(i,1),edge(i+1,1),edge(i+1,0),edge(i,0),M.sign,0xffffff,[.96,.96,.85,.84],
      [id+.002+.996*i/32,.008,.996/32,.984])
    for(let j=1;j<4;j++)f.face(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),M.cloth,j===3?0x97523d:ivory,shade)
    f.w.detail(3,()=>{
      const a=edge(i,4),b=edge(i+1,4)
      const point=(u,t)=>{
        const x=a[0]+(b[0]-a[0])*u+.002*t*sin(i*3.1)
        const y=a[1]+(b[1]-a[1])*u-t*(.023+.005*sin(i*3.82))
        return [x,y,a[2]+(b[2]-a[2])*u-.003*t]
      }
      const row=[[0,0],[.19,.73],[.5,1],[.81,.73],[1,0]]
      for(let j=1;j<row.length;j++){
        const [u,t]=row[j-1],[v,s]=row[j]
        const inner=(r,h)=>point(.5+(r-.5)*.63,h*.67)
        f.face(point(u,t),point(v,s),inner(v,s),inner(u,t),M.cloth,ivory,shade)
      }
    })
  }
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

function home(f,a,d,hasFrame=false){
  if(!hasFrame)homeEntry(f,a)
  sillPlanter(f,a)
  f.w.detail(2,()=>{
    kitchenShelf(f.child(a,2.13,1.753,PI/2))
    plasterWear(f.child(0,0,d),2*a,911)
    for(const s of [-1,1])plasterWear(f.child(s*a,0,d/2,s*PI/2),d,351+s*14)
  })
  bed(f,-a+.926,d-1.328)
  f.w.detail(2,()=>fanPeg(f,a,d))
  f.w.detail(2,()=>newsprint(f,-a+.008,1.39,d-1.196))
  const night=f.child(-a+2.008,0,d-.414)
  cupboard(night,0,0,.509,.523,.544,0x70442a,M.wood,2,[[-.116,.089,.094],[.103,-.086,.041],[-.094,-.149,.112,.048]])
  f.w.detail(2,()=>radioBody(night))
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
  reading(screen)
  screen.wire([.119,.817,.253],[.622,1.409,.379],.391,.007,ink)
  screen.box(.628,1.408,.416,.081,.113,.026,M.plain,0xdfd4b9)
  screen.box(.622,1.409,.391,.032,.027,.026,M.plain,0x342e28)
  for(const t of [-1,1])screen.panel(.623+t*.009,1.441,.402,.003,.011,M.plain,0x514335)
  spiderPlant(screen,.507,.644,.182,.115)
  plumPrint(f,.331,1.897,d-.068)
  wardrobe(f,a-.629,d-.467)
  f.w.detail(2,()=>peg(f.child(a,1.97,d-1.164,PI/2)))
  f.w.detail(2,()=>backBasket(f,a-.339,2.524))
  const x=a-.887,z=1.488
  table(f,x,z,1.139,.776,.7595,0x835333)
  seat(f,x+.113,z+.627,.205,false,.319)
  seat(f,x-.629,z-.198,-.173,false,.281)
  // Faded check oilcloth, an enamel drinking mug and old glass-lined flask.
  oilcloth(f.child(x,.76,z))
  f.w.detail(2,()=>snackOnTable(f.child(x,.76,z)))
  thermos(f,x+.359,.76,z-.204,0xa13229)
  f.w.detail(3,()=>flaskFlowers(f.child(x+.359,.76,z-.204)))
  mug(f,x-.152,.76,z+.136,enamel,0x993624)
  f.w.detail(2,()=>accountBook(f.child(x+.117,.76,z+.067,-.194)))
  anchor(f,'home','homeRoutine',0,0,0,{width:2*a,depth:d})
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

function homeRoutine(f,a,c,open,steam,signs){
  living(f,a,c,open,steam,signs)
  f.w.detail(2,()=>{
    restFan(f,a.width/2,a.depth,c)
    washWater(f.child(-a.width/2+.473,0,.687),c,open,signs)
  })
}

export { home, homeRoutine }
