import { M, PI, TAU, sin, cos, tint, rng } from '../math.js'
import { cylinder } from '../interiorProps.js'
import { wornEdge, cupRing } from '../interiorWear.js'
import { art, line } from './ink.js'
import { seating } from './chairs.js'
import { plateHeight, plateOffset } from './deal.js'
import { contact, rubbed, glassMark } from './patina.js'

export function tables(f,a,d){
  return [
    {f:f.child(1.16-a,0,.329*d,.036),automatic:false,height:.77,rim:.47},
    {f:f.child(a-1.129,0,.434*d,-.018),automatic:true,height:.753,rim:.532}
  ]
}

function felt(f,radius,col,seed){
  const n=11,step=2*radius/n,r=rng(seed)
  const tones=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,k)=>{
    const edge=Math.min(i,n-i,k,n-k)
    const u=2*i/n-1,v=2*k/n-1,d=Math.hypot(u+.064,v-.035)
    // The cloth has a lighter swept arc in reach of the players' hands.
    const sweep=Math.exp(-((d-.627)**2)/.049)*(.077+.063*cos(u*4-v*2))
    const polish=.026*cos(i*1.26+k*.43)+sweep
    return r(.947,1.046)*(edge===0?.625:edge===1?.87:1+polish)
  }))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=step*(i+.5)-radius,z=step*(j+.5)-radius
    const a=tones[j],b=tones[j+1]
    f.floor(x,0,z,step,step,M.cloth,col,[a[i],a[i+1],b[i+1],b[i]],[i/7,j/7,1/7,1/7])
  }
  f.w.detail(3,()=>{
    for(let k=0;k<13;k++){
      const x=r(-radius+.036,radius-.036),z=r(-radius+.024,radius-.024)
      const a=r(0,TAU)
      const point=(s,t)=>[x+s*cos(a)-t*sin(a),.00016,z+s*sin(a)+t*cos(a)]
      rubbed(f,point,r(.006,.032),r(.00065,.0025),seed+k,tint(col,k%3?.77:1.23),M.cloth)
    }
    glassMark(f,-radius+.081,-radius+.073,.029,col,seed)
    glassMark(f,radius-.096,radius-.122,.033,col,seed+18)
  })
}

function handTable(f,y){
  const frame=0x744027,edge=0x905937,brass=0xab8858
  f.barrier(0,0,.94,.94)
  f.box(0,y-.023,0,.928,.043,.928,M.wood,frame,1,2)
  const g=f.child(0,y,0)
  felt(g,.403,0x326958,8119)
  for(let i=0;i<4;i++){
    const p=g.child(0,0,0,PI*i/2)
    const leg=p.child(-.394,-y+.009,-.394)
    leg.box(0,.343,0,.059,.673,.059,M.wood,frame,[.64,.64,1,.87],6)
    // A shim cut from an inner tube keeps the end grain off the wet floor.
    leg.box(0,.0036,0,.062,.0072,.062,M.plain,0x382e24,.76,4)
    p.w.detail(3,()=>contact(p.child(0,-y,0),-.394,-.394,.04,382+i))
    leg.box(0,.061,0,.065,.096,.065,M.wood,tint(frame,.77),1,6)
    for(let h of [.039,.113,.508,.555]){
      leg.box(0,h,0,.068,.014,.068,M.wood,tint(frame,1.28))
    }
    leg.box(0,.63,0,.076,.181,.076,M.wood,frame,1,6)
    // Mitred rails and the lip which holds the square of green baize down.
    p.box(0,-.021,-.462,.928,.048,.016,M.wood,frame)
    p.face([-.47,.006,-.47],[.47,.006,-.47],[.403,.006,-.403],[-.403,.006,-.403],M.wood,edge,1,[.1+.061*i,.07,.1+.061*i,.59,.18+.061*i,.56,.18+.061*i,.11])
    p.panel(0,.002,-.403,.806,.008,M.wood,frame)
    p.panel(0,.0045,-.47,.94,.003,M.wood,tint(edge,1.24))
    p.box(0,-.095,-.398,.72,.122,.044,M.wood,tint(edge,.92))
    p.box(0,-.146,-.42,.645,.011,.012,M.wood,tint(frame,.78))
    p.box(0,-.098,-.425,.382,.076,.013,M.wood,0x452918)
    p.box(0,-.097,-.435,.371,.069,.014,M.wood,edge)
    p.box(0,-.097,-.444,.058,.027,.004,M.metal,brass)
    p.bar([0,-.097,-.444],[0,-.097,-.458],.008,M.metal,brass,7,.015,1)
    p.box(0,-.542,-.393,.745,.04,.026,M.wood,tint(frame,.87))
    p.w.detail(3,()=>{
      for(let s of [-1,1]){
        const x=s*.16
        p.bar([x,-.097,-.441],[x,-.097,-.445],.003,M.metal,brass,6,.0037,1)
        p.face([s*.352,-.241,-.409],[s*.234,-.156,-.409],[s*.348,-.153,-.409],[s*.354,-.164,-.409],M.wood,tint(frame,1.24))
        p.bar([s*.391,-.03,-.467],[s*.391,-.03,-.473],.0051,M.metal,0x573c26,6,.0047,1)
      }
      wornEdge(p,0,.004,-.4703,.921,edge)
      const r=rng(20259+i*917)
      // Repeated contact with forearms wears through the red shellac.
      for(let j=0;j<7;j++){
        const x=r(-.306,.306),z=j<3?r(-.465,-.457):r(-.451,-.411)
        const h=.00618+j*.000027
        rubbed(p,(u,v)=>[x+u,h,z+v+u*.039],j<3?r(.075,.156):r(.018,.098),
          j<3?.0036:r(.0005,.0017),j+361*i,j%3?0xa87243:0x774028)
      }
      const notch=i*1.07
      p.bar([-.006*cos(notch),-.097-.006*sin(notch),-.4583],
        [.006*cos(notch),-.097+.006*sin(notch),-.4583],.00083,M.plain,0x543722,4)
    })
  }
  cupRing(g,-.433,.00636,.433,.024,0x7d5032)
}

function controlPanel(p){
  const brass=0xba9052
  cylinder(p,0,.0005,0,.084,.003,0x433831,M.plain,26,.084,1)
  cylinder(p,0,.0035,0,.082,.003,brass,M.metal,26,.081,1)
  const sheet=art(p,'dial','东南西北',168,168,c=>{
    c.fillStyle='#243a3b';c.fillRect(0,0,168,168)
    for(let i=0;i<4;i++){
      c.save()
      c.translate(84,84);c.rotate(PI*i/2)
      line(c,'东南西北'[i],-10,42,20,22,'#f5e6bf','paint',82,.024)
      c.fillStyle='#cead64'
      c.fillRect(-28,59,10,1.8)
      c.fillRect(18,59,10,1.8)
      c.beginPath();c.arc(20,47,2.7,0,TAU);c.fill()
      c.restore()
    }
  })
  const k=.079
  for(let i=0;i<20;i++){
    const v=(i+.5)/10-1,a=Math.sqrt(1-v*v)
    p.floor(0,.00683,v*k,2*k*a,k*.1,M.sign,0xffffff,1,sheet(.5-.5*a,i/20,a,1/20))
  }
  cylinder(p,0,.0069,0,.035,.003,0xc4aa64,M.metal,18,.034,1)
  cylinder(p,0,.0099,0,.031,.001,0x273d39,M.glass,18,.031,1)
  for(let i=0;i<4;i++){
    const g=p.child(0,0,0,i*PI/2)
    cylinder(g,-.041,.0069,-.041,.0125,.003,0xb9b293,M.plain,10,.011,1)
    cylinder(g,-.041,.0099,-.041,.009,.001,i===1?0xad442b:0x63867f,M.plain,10,.008,1)
    if(i%2)continue
    const q=g.child(-.011,.01,-.005,.21)
    q.box(0,.006,0,.012,.012,.012,M.plain,0xebe2c1,1,4)
    for(let k of (i?[-1,1]:[0])){
      cylinder(q,k*.003,.012,k*.003,.00186,.00053,i?0x2c2b2c:0x971d13,M.plain,6)
    }
  }
}

function machine(f,y){
  const black=0x312b23,cream=0xc4ad84,wine=0x713528
  f.barrier(0,0,1.064,1.064)
  // A hollow pedestal and four rubber levelling feet below the mechanism.
  f.box(0,.329,0,.261,.505,.261,M.plain,cream,[.59,.65,.94,1])
  f.box(0,.079,0,.289,.052,.289,M.plain,black)
  f.box(0,.533,0,.353,.063,.353,M.plain,black)
  f.box(0,y-.093,0,.895,.163,.895,M.plain,0x4a352c,[.43,.47,.92,.86],2)
  f.box(0,y-.043,0,1.04,.072,1.04,M.plain,cream,1,2)
  const g=f.child(0,y,0)
  felt(g,.445,0x1c7162,9372)
  for(let i=0;i<4;i++){
    const p=g.child(0,0,0,PI/2*i)
    const shoe=p.child(0,-y,0,PI/4)
    shoe.box(0,.063,-.274,.094,.06,.308,M.plain,0x534a3e)
    cylinder(shoe,0,.009,-.401,.047,.032,0x292323,M.plain,10,.043)
    p.w.detail(3,()=>contact(shoe,0,-.401,.049,783+i))
    for(let k=-3;k<=3;k++){
      p.panel(k*.016,-.333,-.1318,.007,.116,M.plain,0x463c2e)
    }
    // Dealing plate, screw slots and the black gasket in the cloth.
    // Four staggered slots meet with a clear corner instead of crossing
    // each other. Each stack and its screws share the plate's local axis.
    p.floor(plateOffset,.00031,-.253,.511,.067,M.plain,0x173934)
    p.floor(plateOffset,plateHeight,-.253,.506,.062,M.cloth,0x246659)
    p.box(0,-.043,-.521,1.008,.043,.022,M.plain,wine)
    p.box(0,-.012,-.516,1.028,.021,.031,M.plain,black)
    p.panel(0,.00125,-.531,1.062,.0055,M.plain,wine)
    p.box(0,-.064,-.526,.98,.004,.009,M.metal,0xb08449)
    p.face([-.531,.004,-.531],[.531,.004,-.531],[.445,.004,-.445],[-.445,.004,-.445],M.wood,wine,1,[.36+.057*i,.03,.36+.057*i,.802,.446+.057*i,.743,.446+.057*i,.095])
    p.box(0,.0025,-.446,.886,.006,.006,M.plain,black)
    p.floor(0,.0044,-.509,.997,.002,M.metal,0xc6a35c)
    p.box(-.491,-.037,-.491,.081,.082,.081,M.plain,black)
    const rail=p.child(-.476,0,-.48)
    cylinder(rail,0,.004,0,.032,.002,cream,M.metal,14,.032,1)
    cylinder(rail,0,.006,0,.023,.001,0x665035,M.plain,14,.022,1)
    p.w.detail(2,()=>{
      for(let s of [-1,1]){
        cylinder(p,plateOffset+.238*s,plateHeight,-.253,.0033,.00034,0x8c805b,M.metal,7)
        p.bar([.364*s,-.043,-.53],[.364*s,-.043,-.535],.0043,M.metal,0x8b7146,7,.0043,1)
      }
      const r=rng(6293+i*731)
      for(let j=0;j<5;j++){
        const x=r(-.355,.355),z=r(-.501,-.458)
        rubbed(p,(u,v)=>[x+u,.00423+j*.000026,z+v-u*.093],
          r(.015,.085),r(.0008,.0023),42+j*7+i,j%2?0x965d41:0x57332a)
      }
      const logo=art(p,'maker','双喜牌',132,27,(c,w,h)=>{
        c.fillStyle='#3f2a1a';c.fillRect(0,0,w,h)
        line(c,'双喜牌',5,2,56,22,'#e6c878','paint',293,.016)
        line(c,'自动麻将机',65,7,62,12,'#e5dec0')
      })
      p.box(0,-.109,-.449,.218,.045,.009,M.metal,0xb99c61)
      p.panel(0,-.109,-.455,.208,.039,M.sign,0xffffff,1,logo())
    })
  }
  controlPanel(g)
}

// A dust cover after closing. The cloth rests above the exposed centre
// disc, droops more in the middle of the edges, and gathers at the corners.
export function cover({f,height,rim,automatic}){
  const z0=rim+.006,c=automatic?0x794333:0x66725e
  const p=f.child(0,height,0)
  // The four corner bezels on the machine are 7 mm above the felt.
  // They hold the fabric taut above the lower lacquered lip.
  const hem=automatic?.0074:.0068
  const y=(x,z)=>hem+(automatic?.034:0)*Math.exp(-64*(x*x+z*z))
  const n=9,step=z0*2/n
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i*step-z0,z=j*step-z0
    const v=(x,z)=>[x,y(x,z),z]
    p.face(v(x,z),v(x+step,z),v(x+step,z+step),v(x,z+step),M.cloth,c,.95+.035*sin(j+3*i))
  }
  for(let i=0;i<4;i++){
    const g=p.child(0,0,0,i*PI/2)
    const v=(j,k)=>{
      const u=j/22,fall=(.115+.053*cos(u*TAU)+.011*sin(j*1.8))
      const wave=sin(PI*u)*(.016+.011*cos(j*1.8))
      return [z0*(2*u-1),hem-k*fall,-z0-k*wave]
    }
    for(let j=0;j<22;j++){
      for(let [a,b,t] of [[0,.91,1],[.91,.94,1.42],[.94,1,.92]]){
        g.face(v(j,b),v(j+1,b),v(j+1,a),v(j,a),M.cloth,tint(c,t),.91+.09*cos(j*1.81))
      }
    }
  }
}

export function furnishTables(f,a,d){
  for(const t of tables(f,a,d)){
    if(t.automatic)machine(t.f,t.height)
    else handTable(t.f,t.height)
    seating(t.f,t.automatic)
  }
}
