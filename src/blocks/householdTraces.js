// Household-sized marks for the timber and concrete street fronts. All
// pen lines are tapered quads. No font, label slots or extra atlas pages.
import {M,rng,tint,sin,cos,TAU,floor} from '../math.js'

const scripts={
  去:'23 82/51 56/06 95/46 29 88/77 99',
  打:'03 43/21 29 19/06 45/51 91/71 79 59',
  水:'14 44 36 18/51 59 49/53 75 98/65 92',
  米:'12 34/91 74/04 94/51 49/44 26 08/54 77 98',
  买:'11 91 82/23 44/14 35/72 66 48 19/06 96/57 99',
  菜:'02 91/30 33/70 73/23 84/14 35/44 55/94 75/06 96/55 59/46 18/56 98',
  送:'02 23/04 24 26 17 38 99/41 52/80 62/33 92/62 65 46 37/35 95/65 97',
  已:'11 81 75/24 75/13 17 28 88 97',
  交:'40 51/02 92/33 14/74 93/36 57 99/75 58 19',
  表:'12 82/50 55/24 84/05 95/55 37 08/36 39 57/55 78 99/86 77',
  电:'12 28/12 82 87/25 84/27 87/50 58 89 98',
  月:'39 23 21 81 89 79/34 74/36 76',
  三:'22 82/24 74/07 97',
  六:'40 52/03 93/45 37 18/65 97',
  九:'31 37 19/14 74 68 98 97',
  正:'11 81/51 58/54 84/24 28/08 98',
  收:'13 17 35/31 39/61 45/53 93/83 77 49/55 78 99',
  信:'30 04/22 29/50 61/32 92/43 84/45 85/46 49/46 86 89/49 89',
  重:'31 81/12 92/23 26/23 83 86/24 84/26 86/27 87/51 59/09 99',
  庆:'50 61/22 92/22 26 09/35 95/63 66 39/65 79 99',
  '0':'52 32 18 48 72 52',
  '1':'33 51 48',
  '2':'33 42 71 73 17 88',
  '3':'21 71 44 74 66 39 18',
  '4':'61 15 85/61 58',
  '5':'71 31 24 65 66 39 18',
  '6':'72 51 25 38 68 76 44 25',
  '7':'22 82 47 38',
  '8':'53 72 62 31 24 77 58 28 26 73',
  '9':'72 32 24 44 74 72 58'
}
function mark(g,r,text,x,y,z,h,c,weight=.049){
  const baseline=r(-.036,.029)
  for(let k=0;k<text.length;k++){
    const paths=scripts[text[k]].split('/'),scale=h*r(.88,1.04)/10
    const lean=r(.01,.172),ay=y+h*(baseline*k+r(-.081,.084))
    for(const path of paths){
      let a,b
      const bend=r(-.26,.22)
      for(const digit of path.split(' ')){
        const i=+digit[0],j=+digit[1]
        const u=x+k*h*1.09+(i-j*lean+bend+r(-.13,.14))*scale
        const v=ay-(j+r(-.18,.18)-i*.063)*scale
        if(a!==undefined){
          const dx=u-a,dy=v-b
          const s=h*weight*r(.39,.77)/Math.hypot(dx,dy)
          const p=(x,y,k,t)=>[x+s*(k*dy+t*dx),y+s*(t*dy-k*dx),z]
          g.face(p(a,b,.84,-.53),p(a,b,-.79,-.33),p(u,v,-1.1,.25),p(u,v,1.33,.74),M.plain,c,.87)
        }
        a=u;b=v
      }
    }
  }
}

// Torn half-sheet with an upturned corner. A short grocery note in ink or
// utility reading sits on the faded ruling, behind crossed adhesive strips.
function note(g,r,kind){
  const parchment=kind===1?0xbdbca1:kind===2?0xc39a74:0xd1c6a2
  const shear=r(-.081,.065)
  for(const side of [-1,1])g.bar([side*.089,.07,.033],[side*.089,.07,-.002],.006,M.metal,0x836542,4)
  const p=(x,y,z)=>[x,y+x*shear,z]
  const piece=(a,b,d,e,m,c)=>g.face(p(...a),p(...b),p(...d),p(...e),m,c)
  piece([-.12,-.073,.004],[.121,-.075,.004],[.118,.078,.004],[-.119,.075,.004],M.plain,0x473e32)
  piece([-.119,-.067,0],[.117,-.064,0],[.116,.079,0],[-.117,.083,0],M.cloth,parchment)
  let tear=-.074
  for(let i=0;i<10;i++){
    const x=-.119+.0236*i,next=r(-.079,-.066)
    piece([x,tear,-.004],[x+.0236,next,-.004],
      [x+.0236,-.061,-.001],[x,-.061,-.001],M.cloth,tint(parchment,r(.92,1.02)))
    tear=next
  }
  for(let i=0;i<7;i++){
    const x=r(-.102,.087),y=r(-.063,.057)
    g.face([x-.002,y-.001,-.0017],[x+.002,y,-.0017],[x+.0004,y+.003,-.0017],[x-.002,y+.001,-.0017],
      M.plain,tint(0x968464,r(.84,1.12)))
  }
  piece([.081,-.063,-.003],[.117,-.062,-.002],[.116,-.029,-.008],[.089,-.032,-.032],M.cloth,0xe0d3b2)
  for(const v of [-.044,.004,.05])piece([-.109,v,-.001],[.107,v,-.001],[.107,v+.0012,-.001],[-.109,v+.0012,-.001],M.plain,0x998a75)
  for(const s of [-1,1]){
    const x=s*.092
    piece([x-.022,.062-s*.012,-.005],[x+.019,.062+s*.012,-.005],
      [x+.022,.083+s*.012,-.004],[x-.019,.084-s*.012,-.004],M.cloth,0xb4a483)
  }
  const ink=kind===2?0x372621:0x263449
  if(kind<2){
    const word=kind?'电表':'水表'
    mark(g,r,word,-.093,.039,-.003,.041,ink,.063)
    const reading=floor(r(124,877))
    mark(g,r,''+reading,.002,.037,-.003,.032,ink,.067)
    mark(g,r,'已交',.006,-.011,-.004,.033,0x8a3930,.072)
    g.panel(-.046,-.028,-.003,.078,.0027,M.plain,ink)
  }else{
    mark(g,r,['去打水','去买米','去买菜','米已送'][kind-2],-.089,.033,-.004,.057,ink,.063)
  }
}

// A galvanized foot patch, crooked nails and moisture creeping up the
// board ends. The stepped corner was clipped around the old bottom rail.
function foot(g,r,w){
  const a=w*.49,h=r(.114,.201)
  const tin=r()<.51,c=tin?0x80796a:0x896449,m=tin?M.metal:M.wood
  g.box(-.004,h*.48,.022,w-.047,h*.92,.039,m,tint(c,.72),.87,1)
  g.face([-a,-.014,.003],[a,-.015,.003],[a*.92,h+.012,.003],[-a,h+.007,.003],M.plain,0x382621)
  g.face([-a,0,0],[a,0,0],[a*.89,h-.008,0],[-a,h,0],m,c,[.73,.68,.94,1])
  for(let i=0;i<6;i++){
    const x=a*(i%3-1)*.79,y=i<3?.02:h-.032
    g.face([x-.01,y-.003,-.002],[x+.003,y-.01,-.002],[x+.011,y+.002,-.002],
      [x-.003,y+.01,-.002],M.metal,0x56463a)
    g.face([x-.005,y-.002,-.004],[x+.004,y-.006,-.004],[x+.006,y+.004,-.004],
      [x-.002,y+.008,-.004],M.plain,0x938068)
    g.face([x-.003,y-.003,-.005],[x-.001,y-.004,-.005],[x+.004,y+.005,-.005],
      [x+.002,y+.006,-.005],M.plain,0x483328)
  }
  for(let i=0;i<13;i++){
    const x=r(-.94,.87)*a
    g.face([x,.001,-.002],[x+.012,.001,-.002],[x+.003,r(.015,.077),-.002],
      [x-.003,.034,-.002],m,tint(0x6a462c,r(.68,1.22)))
  }
}

// Growth marks from a pencil on the timber jamb or the lime wash.
function heights(g,r,chalk){
  const c=chalk?0xc7b38d:0x494234
  if(r()<.46){
    // Faded counters in groups of five with hasty single marks below.
    for(let i=0;i<3;i++){
      mark(g,r,'正',r(-.038,-.019),i*.065,-.001,.048,c,.062)
      const v=i*.065-.042
      for(let j=0;j<3;j++)g.panel(.027+.01*j,v+r(.003,.011),0,.0026,r(.009,.026),M.plain,c)
      g.panel(-.016,v-.011,0,.061,.0028,M.plain,c)
    }
    return
  }
  for(let i=0;i<3;i++){
    const v=i*.109+r(-.023,.025)
    const w=r(.041,.071)
    g.face([-.051,v,0],[w,v+.007,0],[w,v+.009,0],[-.051,v+.004,0],M.plain,c)
    g.panel(-.019,v+.003,-.001,.003,.016,M.plain,c)
    mark(g,r,['三月','六月','九月'][i],-.023,v+.039,-.001,.031,c,.064)
  }
}

function scars(g,r,light){
  for(let i=0;i<22;i++){
    const a=r(-1.2,.97),length=r(.018,.069),w=r(.0017,.004)
    const x=r(-.068,.068),y=r(-.05,.048)
    g.face([x,y,0],[x+w,y-.001,0],[x+length*cos(a),y+length*sin(a),0],
      [x+.004+length*cos(a),y+length*sin(a)+w,0],M.plain,light?0xb19368:0x453221,r(.65,1.07))
  }
}

// Small reclaimed shelf or the space behind street-level iron window bars.
// The vessel is a chipped rim bowl, an old scallion planter or an enamel cup.
function growing(p,r,kind,high){
  const radius=high?.081:.048,H=high?.159:.101
  const body=[0xc5bea0,0x975239,0x8c6e4b][kind]
  const lip=[0x354e6e,0xa96d4b,0x563d2c][kind]
  const n=9
  p.bar([0,0,0],[0,H,0],radius*.74,M.concrete,body,n,radius)
  p.bar([0,H-.017,0],[0,H+.004,0],radius*1.05,M.metal,lip,n,radius*1.04)
  p.bar([0,H-.011,0],[0,H+.002,0],radius*.94,M.plain,0x392f1d,n,radius*.96,2)
  if(kind===0){
    const arc=t=>[radius*(.84+.62*sin(t)),H*(.57+.26*cos(t)),0]
    for(let i=0;i<6;i++)p.bar(arc(i*Math.PI/6),arc((i+1)*Math.PI/6),.005,M.metal,lip,4)
    for(let i=0;i<5;i++){
      const t=i*TAU/5
      p.panel(.013*sin(t),H*.54+.014*cos(t),-radius*.917,.012,.014,M.cloth,0xb45443)
    }
  }
  for(let i=0;i<5;i++){
    const x=radius*r(-.55,.55)
    p.panel(x,H-.01,-Math.sqrt(radius**2-x*x)*1.055,.007,r(.004,.014),M.metal,0x623424)
  }
  for(let i=0;i<10;i++){
    const a=i*TAU/10,b=r(.017,radius),z=b*sin(a)*.57,x=b*cos(a)
    const end=r(.139,.34)*(high?1:.79)
    const bend=(kind===1?.107:.047)*cos(a)
    const w=kind===1?.019:.007
    const mid=[x+bend*.33,H+end*.69,z+.011*sin(a)]
    const tip=[x+bend,H+(i%3?end:end*.57),z+.027*sin(a)]
    const color=tint(kind===1?0x53733f:0x5a8041,r(.74,1.15))
    p.face([x*.33-w*.33,H,z*.6],[x*.33+w*.33,H,z*.6],
      [mid[0]+w,mid[1],mid[2]],[mid[0]-w,mid[1],mid[2]],M.plain,color,[.38,.41,1,.91])
    p.face([mid[0]-w,mid[1],mid[2]],[mid[0]+w,mid[1],mid[2]],
      [tip[0]+.001,tip[1],tip[2]],tip,M.plain,color,[.85,.91,1.12,1.01])
  }
}

// A riveted sheet-tin box with an old creased envelope and hand-lettered 信.
// The slot is intentionally shallow on the street-side timber door.
function mailbox(g,r){
  const old=r()<.5?0x486155:0x574837
  g.box(0,-.025,-.021,.289,.192,.106,M.metal,old,.86,1)
  g.box(0,.062,-.074,.297,.027,.019,M.metal,tint(old,1.24))
  g.box(0,.061,-.035,.272,.011,.061,M.plain,0x241e16)
  g.box(0,.058,.001,.29,.204,.036,M.metal,old,1,1)
  g.panel(0,.142,-.018,.287,.009,M.metal,0x928269)
  for(const side of [-1,1]){
    for(const y of [-.096,.035]){
      const x=side*.122
      g.bar([x,y,-.073],[x,y,-.078],.0085,M.metal,0x836e55,5,.005,2)
      g.face([x-.002,y-.004,-.079],[x,y-.004,-.079],[x+.003,y+.004,-.079],
        [x+.001,y+.004,-.079],M.plain,0x3f3125)
    }
  }
  const paper=g.child(.007,.055,-.051)
  for(let i=0;i<3;i++){
    const x=i*.006-.118,y=.141-i*.019,z=i*-.004
    paper.face([x,0,z],[x+.221,0,z],[x+.221,y+.014,z+.016],[x,y,z+.018],
      M.cloth,tint(0xcec7aa,.854+i*.063))
  }
  const sheet=paper.child(0,.088,.002)
  // Six unfilled postal-code boxes, a worn stamp and a broken cancellation arc.
  for(let i=0;i<6;i++){
    const x=i*.013-.096
    sheet.panel(x,.0006,-.002,.0105,.0108,M.plain,0x9c5947)
    sheet.panel(x,.0006,-.0026,.0083,.0086,M.cloth,0xc3bc9d)
  }
  sheet.panel(.077,.001,-.002,.03,.028,M.cloth,0x8f7452)
  sheet.panel(.077,.001,-.0024,.026,.024,M.cloth,0x758171)
  const arc=(a,b)=>[.061+b*cos(a),-.003+b*sin(a),-.003]
  for(let i=0;i<12;i++){
    const a=i*.477,b=a+.451
    sheet.face(arc(a,.014),arc(b,.014),arc(b,.0154),arc(a,.0154),M.plain,0x5c5040)
  }
  mark(sheet,r,'重庆',-.085,-.012,-.003,.024,0x594536,.069)
  mark(sheet,r,'收',.039,-.04,-.005,.019,0x574335,.063)
  sheet.panel(-.022,-.037,-.005,.144,.001,M.plain,0x977969)
  sheet.panel(-.009,-.061,-.005,.158,.001,M.plain,0x977969)
  for(let i=0;i<7;i++){
    const x=r(-.119,.098),w=r(.005,.014),h=r(.004,.021)
    g.face([x,-.121,-.075],[x+w,-.121,-.075],[x+w*.74,h-.122,-.075],
      [x-w*.46,h*.6-.121,-.075],M.metal,tint(0x79432b,r(.78,1.18)),[.69,.81,.91,1])
  }
  mark(g,r,'信',-.031,.001,-.077,.069,0xc2b99a,.072)
}

// A worn dish cloth has an irregular drooping fold at the edge of the slab.
function dishcloth(g,r){
  const cloth=[0x7a8c89,0x986649,0xb6a88a,0x54656e][floor(r(0,4))]
  const hem=r(.095,.168),phase=r(0,6)
  const at=(i,t)=>{
    const x=(i-4)*.031,d=.005*sin(i*2.78+phase)
    return [x-.014*t+.009*t*sin(i*.64+phase),.006-t*(hem+.01*sin(i*.79+phase)-.023*x),t===0?-.047:-.05+d]
  }
  for(let i=0;i<8;i++){
    const a=at(i,0),b=at(i+1,0)
    g.face([a[0],0,.043],[b[0],0,.043],b,a,M.cloth,cloth)
    for(const [u,v] of [[0,.78],[.78,.85],[.85,1]]){
      g.face(at(i,v),at(i+1,v),at(i+1,u),at(i,u),M.cloth,u===.78?0xc2ac8a:cloth,i%2?.78:.96)
    }
    const [x,y,z]=at(i,1)
    const end=y-r(.004,.022)
    g.face([x,y,z],[x+.003,y,z],[x-.002,end,z],[x-.003,end,z],M.cloth,tint(cloth,.88))
  }
}

export function household(seed,timber){
  const salt=Math.imul(seed|0,0x91e10da5)^(timber?0x156741b3:0xb691fc59)
  const r=rng(salt)
  const spring=r()<.29,kind=timber?floor(r(2,6)):floor(r(0,6))
  const letterbox=r()<.34
  const privateSide=spring||r()<.51?1:-1
  return {
    spring,
    door(g,w){
      g.w.detail(2,()=>{
        const q=rng(salt^0x52cfe8d1)
        const side=(timber?-1:1)*privateSide,x=side*w*.236
        const site=g.child(x,q(1.293,1.552),timber?.022:-.023)
        if(letterbox)mailbox(site,q)
        else note(site,q,kind)
        const kick=q()<.46?x:-x
        foot(g.child(kick,timber?.36:.196,timber?.022:-.029),q,Math.min(.462,w*.276)*q(.75,1))
        const edge=(q()<.5?1:-1)*(w/2+(timber?.078:.126))
        heights(g.child(edge,q(1.14,1.38),timber?-.071:-.216),q,timber)
        scars(g.child(.078,timber?.911:1.037,timber?.021:-.025),q,timber)
      })
    },
    sill(g,opening,side){
      g.w.detail(2,()=>{
        const q=rng(salt^0xa734b6f),x=side*opening*q(.176,.298)
        if(timber){
          const tray=g.child(x,0,-.115)
          tray.box(0,-.012,0,.442,.032,.202,M.wood,0x70543b,.94,4)
          for(const s of [-1,1]){
            tray.bar([s*.16,-.155,.11],[s*.16,-.026,-.072],.011,M.metal,0x574637,4)
            tray.panel(.15*s,-.011,-.103,.016,.014,M.metal,0x847564)
          }
          growing(tray.child(0,.004,0),q,floor(q(0,3)),true)
        }else{
          growing(g.child(x,.001,.076),q,floor(q(0,3)),false)
          dishcloth(g.child(-x,0,-.039),q)
        }
      })
    }
  }
}
