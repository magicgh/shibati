import { M, PI, TAU, sin, cos, rng, tint, blend } from '../../math.js'
import { dyes, fleck } from './surfaces.js'

const iron=0x594232, wood=0x5b402e, dark=0x29251d
const rod=(f,a,b,r,c,n=5,m=M.wood)=>f.bar(a,b,r,m,c,n,r)
function handle(g,s) {
  const x=s*.113
  g.box(x,1.046,-.016,.069,.142,.044,M.metal,iron,.91,1)
  g.bar([x,1.059,-.023],[x,1.059,-.062],.014,M.metal,0x877250,6,.012,1)
  // The iron bail is slipped through the eye above the worn finger mark.
  const arc=a=>[x+.047*sin(a),1.011+.052*cos(a),-.058+.01*cos(a)]
  for(let j=0;j<10;j++)rod(g,arc(TAU*j/10),arc(TAU*(j+1)/10),.0058,0x926e43,4,M.metal)
}
function slip(g) {
  const tile=dyes(g,'slip')
  const p=(x,y,z=0)=>[(x-.5)*.243,(y-.5)*.129+.011*x,z]
  // The lower edge bows away from the door. The drops of glue and the
  // remaining half-width tape stay at the top, on either side of the note.
  g.face(p(0,0,.001),p(1,0,.001),p(1,1,.001),p(0,1,.001),M.plain,dark,.69)
  for(let i=0;i<3;i++) {
    const x=i/3,u=(i+1)/3,z=[-.015,-.018,-.007,-.022]
    g.face(p(x,0,z[i]),p(u,0,z[i+1]),p(u,.45,-.002),p(x,.45,-.002),M.sticker,0xffffff,.88,tile(x,0,u-x,.45))
    g.face(p(x,.45,-.002),p(u,.45,-.002),p(u,1),p(x,1),M.sticker,0xffffff,.91,tile(x,.45,u-x,.55))
  }
  for(const x of [.08,.81])g.face(p(x,.83,-.003),p(x+.106,.87,-.003),p(x+.124,1.1,.003),p(x+.026,1.15,.003),M.cloth,0xb59b6f)
}
function flakedPaper(g,r,x) {
  // The remains of a red paper strip. Edges run continuously until the
  // underlying lime breaks through. A detached tip curls away from the jamb.
  let top=.099,edge=null
  for(let j=0;j<16;j++){
    const w=r(.022,.047),b=top,t=b+r(.055,.138)
    if(j>4||r()>.68){
      const tone=r(.881,1.065),split=w<.027||j===15
      const shade=tint(j<5?0x864833:0x923e31,tone)
      if(!edge)edge=[[x-w*.96,b+.008,.0021],[x+w*.42,b+.017,-.003]]
      for(let i=0;i<4;i++){
        const l=r(.42,1.27),d=r(.45,1.21),a=r(),end=split&&i===3
        const y=b+(t-b)*(.37+.21*i)
        const next=[[x-w*(end?.14:l),y+.003*a,.00041],[x+w*d,y+(end?.005:-.002)*a,end?-.011:.00057]]
        g.face(...edge,next[1],next[0],M.render,shade,[.89,.91,.91,.89])
        if(i===2||(i===0&&a<.46)){
          const u=x+(a-.5)*w,h=y-.008,z=-.00082-i*.000136
          g.face([u-.003,h-.01,z],[u+.002*d,h-.006,z],[u+.004*l,h+.019*a,z],[u-.006*d,h+.011,z],
            M.wood,a<.41?0x614729:0x8a543a)
        }
        edge=next
      }
      if(split)edge=null
    }else edge=null
    top=t
  }
}
export function door(g,r,w,h) {
  const tile=dyes(g,'fir'),a=w/2,head=2.01
  g.panel(0,h/2,.237,w+.007,h+.004,M.plain,0x261c14,.47)
  const t=g.child(0,0,.177)
  for(const s of [-1,1]){
    g.box(s*(a-.049),head/2,.132,.106,head,.209,M.wood,tint(wood,r(.87,1.16)),.94,7)
    g.box(s*(a+.055),h/2,-.017,.111,h,.112,M.peel,0x827968,[.55,.53,.86,.96],1)
    g.w.detail(2,()=>flakedPaper(g.child(0,0,-.075),r,s*(a+.054)))
  }
  const width=w-.192
  for(let j=0;j<12;j++){
    const z=j<6?.004:0
    const x=(j-5.5)*width/12
    t.panel(x,head/2,z,width/12-.001,head,M.sticker,0xffffff,[.79,.72,.94,.92],tile(j/12,0,1/12,1))
  }
  g.box(0,head,.114,w+.064,.13,.237,M.wood,wood,.96,1)
  g.panel(0,(head+h)/2,.181,w-.042,h-head,M.glass,0x37413b,.67)
  g.box(0,h-.031,.116,w-.009,.077,.166,M.wood,wood,.88,7)
  for(let j=-6;j<=6;j++)
    g.panel(j*.108,(head+h)/2,.101,.03,h-head-.04,M.wood,tint(wood,r(.74,1.11)))
  g.box(0,h+.076,-.061,w+.373,.144,.281,M.concrete,0x89816f,.9)
  threshold(g,w+.288)
  g.barrier(0,-.176,w+.288,.352)
  g.w.detail(1,()=>{
    t.box(.017,head*.491,-.019,.041,head*.983,.045,M.wood,wood,.91,1)
    for(const s of [-1,1]) {
      const x=s*(width/2-.068)
      for(const y of [.265,1.741]){
        t.box(x,y,-.008,.146,.049,.028,M.metal,iron,.92,1)
        t.bar([s*(width/2-.01),y-.05,-.027],[s*(width/2-.01),y+.05,-.027],.015,M.metal,0x7c5c46,5,.013,1)
      }
      t.box(s*.32,.121,-.007,.594,.154,.024,s===1?M.wood:M.metal,s===1?0x79583d:0x716e5e,.84,1)
    }
    const p=g.child(a+.317,h-.232,-.026)
    p.box(0,0,.011,.242,.143,.031,M.metal,0x523e2e,.92,1)
    p.panel(0,0,-.007,.239,.14,M.sign,0xffffff,.99,dyes(g,'plate')())
    for(const s of [-1,1])p.bar([s*.102,0,-.002],[s*.102,0,-.012],.006,M.metal,0x918470,6,.005,1)
    // The small enamel shade hangs below the lintel from two bent elbows.
    g.bar([-.282,h+.018,-.09],[-.282,h+.018,-.332],.013,M.metal,iron,5)
    g.bar([-.282,h+.029,-.325],[-.282,h-.108,-.325],.016,M.metal,iron,5)
    g.bar([-.282,h-.071,-.325],[-.282,h-.081,-.325],.014,M.metal,0x5d5e45,8,.036)
    g.bar([-.282,h-.079,-.325],[-.282,h-.159,-.325],.031,M.metal,0x917f63,8,.026)
    g.bar([-.282,h-.079,-.325],[-.282,h-.142,-.325],.032,M.metal,0x426159,11,.127)
    g.bar([-.282,h-.13,-.325],[-.282,h-.181,-.325],.021,M.night,0xf0c78a,8,.039)
    g.bar([-.282,h-.181,-.325],[-.282,h-.213,-.325],.039,M.night,0xf0c78a,8,.014,1)
  })
  g.lamp(-.282,h-.192,-.329,.94,.42,2.24)
  g.w.detail(2,()=>{
    for(const s of [-1,1]){
      handle(t,s)
      for(let j=0;j<5;j++){
        const x=s*(.084+j*.109),y=.147+.003*cos(x*37)
        t.bar([x,y,-.018],[x,y,-.022],.0063,M.metal,0x3b3326,5,.0044,1)
      }
    }
    slip(t.child(-.32,1.349,.002))
    t.box(.09,.806,-.055,.392,.041,.029,M.metal,0x705031,.87,1)
    for(const x of [-.082,.086,.202])t.box(x,.804,-.034,.032,.08,.086,M.metal,0x594133,.95,1)
    t.bar([.162,.808,-.074],[.16,.762,-.092],.01,M.metal,0x917655,5,.011,1)
  })
}
function threshold(g,w) {
  const r=rng(41946)
  // Foot traffic rounds the centre more than the ends of the stone.
  const c=0x897e6a,front=-.351,back=.273,b=-.1515,top=.0015
  const draw=(p,shade)=>g.face(...p,M.stone,c,shade,p.flatMap(([x,y,z])=>[x/1.62,(y+z)/1.62]))
  let previous
  for(let i=0;i<=12;i++){
    const x=(i===0?-.5:i===12?.5:(i+r(-.23,.23))/12-.5)*w
    const wear=(1-(2*x/w)**2)*r(.004,.018)+(i===8?.012:.004)
    const row=[[x,b,front],[x,top-wear,front],[x,top,front+wear*r(.85,1.7)],[x,top,back]]
    if(previous){
      for(let j=0;j<3;j++)draw([previous[j],row[j],row[j+1],previous[j+1]],[.77,1,.94][j])
    }
    if(!i||i===12){
      g.face(row[0],row[1],row[2],[x,b,row[2][2]],M.stone,c,.8)
      g.face([x,b,row[2][2]],row[2],row[3],[x,b,back],M.stone,c,.79)
    }
    previous=row
  }
  g.panel(0,(b+top)/2,back,w,top-b,M.stone,c,.8)
}

// A worn split-bamboo chair, slightly splayed and reclined. Local z faces
// the door. The broad cane back flexes inward between two straight uprights.
function chair(g) {
  const cane=dyes(g,'back'),gold=0x9e7948
  const side=(s,t)=>[s*(.23-.014*t),.365+t*.486,.192+.104*t]
  const curve=(s,t)=>[s*(.23-.014*t),.365+t*.486,.192+.104*t+.024*(1-s*s)*sin(PI*t)]
  for(const s of [-1,1]){
    const x=s*.23
    rod(g,[s*.25,-.01,-.227],[x,.576,-.208],.021,gold,7)
    rod(g,[s*.244,-.009,.198],side(s,0),.023,0x8a663a,6)
    rod(g,side(s,0),side(s,1),.024,gold,7)
    rod(g,[x,.349,-.218],side(s,0),.022,gold,6)
    rod(g,[x,.574,-.242],side(s,.444),.021,0xad8752,7)
  }
  for(const t of [.11,.973])rod(g,side(-1,t),side(1,t),.022,gold,7)
  rod(g,[-.238,.351,-.213],[.238,.351,-.213],.023,gold,7)
  g.floor(0,.371,-.009,.458,.397,M.sticker,0xffffff,.96,cane())
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const l=i/3-1,u=(i+1)/3-1,b=.113+.215*j,t=b+.215
    g.face(curve(l,b),curve(u,b),curve(u,t),curve(l,t),M.sticker,0xffffff,.938,cane(i/6,j/4,1/6,.25))
  }
  g.w.detail(2,()=>{
    for(const s of [-1,1]) {
      const x=.231*s
      for(const y of [.124,.195])rod(g,[x,y,-.218],[x,y,.201],.014,0x876433)
      rod(g,[-.234,.165,s*.196],[.234,.165,s*.196],.016,gold)
      // The back and arm are bound at the tenon. A narrower band at the
      // front leg is an old repair made from a strip of bicycle tube.
      for(const [a,b,rad,c] of [[side(s,.416),side(s,.474),.027,0x795432],
        [[x,.525,-.211],[x,.548,-.21],.023,s===1?0x39332c:0x795436],
        [[x,.572,-.241],[x,.575,-.205],.022,0x785236],
        [side(s,.08),side(s,.139),.026,0x8e6238]]){
        g.bar(a,b,rad,M.wood,c,6,rad*.97)
      }
      g.bar([x,.574,-.238],[x,.574,-.245],.021,M.wood,0xa8824d,8,.022,1)
      g.bar([x,.574,-.245],[x,.574,-.246],.013,M.plain,0x4a3723,8,.012,1)
      for(const [u,v] of [[-.208,.578],[.296,.851]]) {
        const a=u<0?[s*.228,v,u]:side(s,1)
        g.bar(a,[a[0],v+.004,a[2]],.02,M.wood,0xbca275,6,.021,1)
      }
    }
    for(let i=0;i<5;i++)rod(g,[-.219,.344,-.168+i*.08],[.219,.344,-.168+i*.08],.011,0x916936)
  })
}
function palm(g,r) {
  // One fan laid on the seat. The ribs converge at the root, under a
  // small cloth wrapping. The rim follows a nick in the old palm leaf.
  const edge=i=>{
    const a=i*TAU/28
    const q=r(.984,1.009)*(i===5?.95:1)
    return [.147*sin(a)*q,.008+.003*sin(a*5),.124*cos(a)*q+.04]
  }
  const root=[0,.006,-.062]
  const first=edge(0)
  let a=first
  for(let j=1;j<=28;j++){
    const b=j<28?edge(j):first
    const mid=blend(root,b,.54)
    g.face(root,a,b,mid,M.cloth,tint(0xc6a96f,r(.84,1.07)),[.59,.98,.94,.84])
    rod(g,a,b,.0034,0x8e6244,3,M.cloth)
    if(j%2) {
      const c=blend(root,b,.95)
      g.face([0,.009,-.062],[.002,.01,-.061],[c[0]+.001,c[1]+.003,c[2]],[c[0]-.001,c[1]+.003,c[2]],M.wood,0x987344)
    }
    a=b
  }
  g.bar([0,.006,-.049],[0,.009,-.24],.004,M.wood,0x936935,6,.009,1)
  g.bar([0,.006,-.067],[0,.007,-.115],.009,M.cloth,0x883e30,6,.01)
}

function stand(g,r) {
  const d=.337,c=0x81593c
  for(const s of [-1,1]) {
    for(const v of [-1,1])g.bar([s*.135,-.006,v*.114],[s*.109,.311,v*.101],.028,M.wood,c,4)
    g.box(0,.109,s*.108,.254,.032,.022,M.wood,wood,.93)
    g.box(s*.118,.163,0,.021,.033,.219,M.wood,wood,.87)
    g.box(0,.319,s*.074,d,.037,.142,M.plank,c)
  }
  // Speckled enamel cup with a rolled blue edge and a chipped handle.
  const t=g.child(.019,.3375,-.005,.427),glaze=0xc9c4a5
  t.bar([0,0,0],[0,.099,0],.048,M.metal,glaze,12,.052)
  t.bar([0,.096,0],[0,.099,0],.051,M.metal,0x364f63,12,.055)
  t.bar([0,.099,0],[0,.103,0],.055,M.metal,0x364f63,12,.054)
  t.bar([0,.103,0],[0,.104,0],.054,M.metal,0x34566f,12,.051)
  t.bar([0,.104,0],[0,.077,0],.051,M.metal,0xada98e,12,.049,1)
  t.bar([0,.077,0],[0,.078,0],.048,M.glass,0x644325,12,.049,1)
  t.w.detail(2,()=>{
    let a=[.049,.084,0]
    for(let j=1;j<=8;j++){
      const u=j*PI/8,b=[.048+.033*sin(u),.052+.032*cos(u),0]
      rod(t,a,b,.0053,glaze,4,M.metal)
      a=b
    }
    for(let i=0;i<7;i++){
      const a=r(0,TAU),v=r(.013,.079),b=v+r(.001,.006)
      const p=(u,h)=>fleck(t,u,h,.048+.004*h/.099,12)
      t.face(p(a,v),p(a+.085,v),p(a+.042,b),p(a-.024,b-.001),M.plain,0x614a38)
    }
  })
}
export function cooler(f,r){
  const q=f.child(1.189,0,-.445,-.306)
  q.barrier(0,.035,.544,.564)
  const m=f.child(1.834,0,-.39,.146)
  m.barrier(0,0,.342,.302)
  q.w.detail(1,()=>chair(q))
  q.w.detail(2,()=>{
    stand(m,r)
    palm(q.child(-.006,.371,-.019,.579),r)
  })
}
