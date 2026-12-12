import soda from './brands/soda.js'
import { beerBottle } from './beerBottle.js'
import weiyi from './brands/weiyi.js'
import tianfu from './brands/sodaTianfu.js'
import { M, rng } from './math.js'
import { pipe, trim } from './interiorProps.js'
import { fridgePaper } from './hotpotNotes.js'

const enamel=0xb6bca2,rubber=0x242e26,green=0x335647

function shelf(q,y,row){
  const r=rng(4573+row)
  q.box(0,y-.013,.092,.619,.026,.144,M.metal,0x7e8578)
  q.panel(0,y-.012,.018,.593,.015,M.glass,0x9caea3)
  const beer=row!==2
  for(let i=-3;i<=3;i++){
    if((row===0&&i===2)||(row===1&&i===-2)||(row===3&&i===0))continue
    // Returnables occupy gaps between cases of bottled drinks.
    if((row===2&&i===2)||(row===3&&i===1)){
      tianfu(q.child(i*.084,y,.068,row===2?.286:.126),{long:row===3,lite:true,seed:61263+row})
      continue
    }
    const x=i*.084+r(-.004,.004),z=.09+r(-.031,.031)
    const back=i===row-3||i===3&&row===0||i===-3&&row===3
    const quarterTurn=row===1&&i===2||row===3&&i===-1
    const p=q.child(x,y,z,r(-.54,.59)+(back?3.172:quarterTurn?1.161:0))
    if(beer){
      const brand=['cq','snow',null,'tsingtao'][row]
      beerBottle(p,brand,false,.037,.285,null,false)
    }else if(i!==-1&&i!==3)weiyi(p,{w:.064,lite:true,seed:445+i})
    else soda(p,{lite:true,seed:803+i})
  }
}

// A single-door, enamelled corner-shop refrigerator. A false back and
// staggered bottles in deep relief give the glass some depth at oblique angles.
export function drinksCooler(f){
  const w=.736,h=1.867,d=.543
  const q=f.child(0,0,-d/2)
  f.barrier(0,0,w,d)
  f.box(0,.95,.084,w,h-.03,d-.167,M.plain,enamel,1,5)
  q.box(0,.149,.072,w,.218,.188,M.plain,green)
  q.box(0,1.756,.074,w,.217,.201,M.plain,green)
  q.panel(0,.937,.165,w-.053,1.377,M.glass,0x233533,[.44,.49,.83,.97])
  for(const s of [-1,1]){
    q.box(s*(w-.061)/2,.951,.09,.061,1.41,.173,M.plain,enamel)
    q.box(s*.267,.041,.204,.078,.069,.285,M.plain,rubber)
    q.box(0,.951+s*.699,.051,w,.041,.187,M.plain,enamel)
  }
  trim(q,0,.952,-.019,w-.014,1.364,.032,0x777a6b,M.plain)
  trim(q,0,.952,-.012,w-.072,1.311,.021,rubber,M.plain)
  q.box(0,1.761,-.031,w-.021,.19,.021,M.plain,0xe9d69a)
  q.sign(0,1.761,-.045,w-.067,.159,'冷藏陈列柜',0x38614b,0xe4cf87,'shop',.25)
  q.w.detail(2,()=>{
    for(let i=0;i<4;i++)shelf(q,.316+i*.315,i)
    for(const t of [-1,1]){
      q.box(.334,.947+t*.568,-.039,.048,.114,.023,M.glass,0xa1a091)
      q.box(-.309,1.047+t*.167,-.062,.031,.043,.061,M.plain,rubber)
    }
    pipe(q,[[-.309,.871,-.079],[-.309,.894,-.101],[-.309,1.194,-.101],
      [-.309,1.223,-.079]],.017,0x8e9985,M.glass,8)
    // Bright glass edges and accumulated water at the lower seal.
    for(const x of [-.211,.068,.094]){
      const v=x===.068?.018:.004
      q.face([x-.113,.335,-.006],[x-.113+v,.335,-.006],
        [x+.148+v,1.578,-.006],[x+.148,1.578,-.006],M.glass,0x9eb6af,[.39,.63,.75,.47])
    }
    q.panel(-.259,.954,-.008,.014,1.213,M.glass,0xc1cdba,[.43,.58,.86,.74])
    q.panel(0,.143,-.024,w-.104,.121,M.plain,0x232b24)
    for(let i=-3;i<=3;i++)q.box(0,.143+i*.016,-.031,w-.108,.009,.011,M.plain,0x576250)
    for(const x of [-.263,.012,.261]){
      q.panel(x,.143,-.038,.007,.129,M.metal,green)
    }
    q.box(.181,.267,-.042,.116,.059,.026,M.plain,rubber)
    q.panel(.168,.268,-.056,.063,.023,M.plain,0x722515)
    q.panel(.217,.268,-.057,.011,.011,M.night,0xe76631)
    fridgePaper(q)
    q.wire([-.311,1.867,.331],[-.452,2.331,.422],.216,.006,0x544933,11)
    // Empty cardboard case with two flaps folded out on the top of the unit.
    const p=f.child(-.031,1.871,-.015,-.119)
    const tan=0xa77c43
    p.box(0,.0005,0,.512,.006,.35,M.render,0x966532)
    for(const s of [-1,1]){
      p.box(0,.121,s*.172,.508,.235,.006,M.render,tan)
      p.box(s*.253,.121,0,.006,.235,.343,M.render,tan)
      p.face([-.251,.239,s*.172],[.251,.239,s*.172],[.247,.266,s*.259],[-.27,.277,s*.252],M.render,tan)
    }
    p.panel(0,.121,-.179,.467,.137,M.plain,0x92713d)
    p.sign(0,.119,-.181,.394,.122,'玻璃制品',0x9a7642,0x483929,'street')
    for(let t of [-1,1])p.panel(.215*t,.12,-.182,.024,.231,M.plain,0xc39e5d)
  })
}
