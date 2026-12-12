import { M, TAU, PI, sin, cos, tint, rng, ink, rust } from './math.js'
import { aluminium, cylinder, pipe, turned } from './interiorProps.js'
import { ticket } from './marketInk.js'
import { ricePot } from './marketTea.js'
import { pickleFrame } from './marketPickles.js'

// Hinges, hand-tightened screws and lashings on the telescopic canopy poles.
// The vegetables nearly fill their trays, so their pole is dog-legged behind
// the packing case and returns to the original centreline above the produce.
export function umbrellaPost(f,s){
  const h=s.height
  const g=f.child(-s.width*.24,0,.273)
  const back=s.trade==='greens'?.107:0
  const shade=0x68634f
  const start=back===0?h:h+.441
  if(back){
    pipe(g,[[0,h,back],[0,h+.344,back],[0,start,0]],.017,shade,M.metal,7)
    g.box(0,h-.012,back-.012,.109,.055,.041,M.metal,0x67472f)
  }
  cylinder(g,0,start,0,.021,1.449-start,shade,M.metal,8,.02,false)
  cylinder(g,0,1.441,0,.018,1.019,0x797566,M.metal,8,.017,false)
  cylinder(g,0,1.404,0,.026,.106,0x7a7d72,M.metal,8,.024,1)
  g.w.detail(2,()=>{
    if(!back){
      g.box(0,h+.003,0,.11,.025,.081,M.metal,0x65503e)
      cylinder(g,0,h+.012,0,.03,.072,0x796046,M.metal,8,.026,1)
      for(const s of [-1,1])cylinder(g,.042*s,h+.015,0,.007,.009,rust,M.metal,6)
    }
    for(let j=0;j<3;j++)cylinder(g,0,1.384+j*.017,0,.026,.007,ink,M.cloth,7)
    g.bar([.024,1.445,0],[.061,1.445,0],.006,M.metal,rust,5)
    g.bar([.057,1.432,-.019],[.057,1.458,.019],.009,M.metal,ink,6,.009,true)
    g.bar([.025,h+.18,back],[.071,h+.18,back],.004,M.metal,0x6c6044,5)
  })
}

function weight(g){
  turned(g,0,0,0,[[0,.017],[.007,.035],[.017,.039],[.026,.036],[.076,.019],[.084,.014]],0x68584a,M.metal,10)
  cylinder(g,0,.012,0,.04,.007,0x827663,M.metal,10)
  cylinder(g,0,.067,0,.025,.006,0x79614a,M.metal,10)
  pipe(g,[[0,.082,-.015],[0,.096,-.012],[0,.104,0],[0,.098,.012],[0,.082,.015]],.0035,rust,M.metal,4)
}

function brassDish(g,n=20){
  // The returned edge reflects the sky. Three suspension cords attach to
  // individual holes, rather than meeting the centre of a flat disc.
  aluminium(g,[[0,.021,.59],[.004,.062,.79],[.012,.097,.88],
    [.03,.132,1],[.034,.137,.82],[.038,.135,1.05],[.037,.131,.86],
    [.034,.128,.69],[.015,.095,.74],[.006,.06,.83],[.004,.001,.79]],0xb5a076,n)
  for(let i=0;i<3;i++){
    const t=TAU*i/3-.51,x=.132*cos(t),z=.132*sin(t)
    cylinder(g,x,.034,z,.006,.008,0x624934,M.metal,5)
    g.bar([x,.039,z],[0,.271,0],.0027,M.cloth,0xd1b980,4)
  }
}

// An idle steelyard is suspended from its carrying cord. Brass graduations
// follow the taper of the beam, with a heavier double mark at each interval.
export function steelyard(f,s){
  const poleX=-.24*s.width
  const h=s.height+.927,z=.147
  const d=.405
  const g=f.child(0,h,z)
  const l=poleX+.109
  const pivot=.196
  const arm=[poleX,.183,.273-z]
  const b=[pivot,.182,0]
  g.bar(arm,[pivot+.071,.182,-.009],.011,M.metal,0x927254,7,.009,true)
  g.bar([poleX,-.029,.273-z],[pivot-.193,.18,.04],.006,M.metal,0x795b39,5)
  cylinder(g,poleX,.144,.273-z,.027,.07,rust,M.metal,8)
  const handle=.021
  for(let a of [-1,1])g.bar([pivot,0,a*.012],[pivot+a*handle,.18,a*.002],.004,M.cloth,0xdebb8a,4)
  const c=0x553825
  g.bar([l,.015,0],[d+.038,-.013,0],.0075,M.wood,c,7,.012,true)
  const y=x=>.015-.028*(x-l)/(d+.038-l)
  for(const x of [l,pivot,d]){
    g.bar([x-.011,y(x),0],[x+.013,y(x),0],.013,M.metal,0xb79052,6)
  }
  const wx=s.landing===5?-.102:.041
  g.bar([wx,.006,-.009],[wx,-.146,0],.003,M.cloth,0xafa17a,4)
  g.bar([wx,.006,.009],[wx,-.146,0],.003,M.cloth,0xafa17a,4)
  weight(g.child(wx,-.243,0))
  pipe(g,[[d,-.002,0],[d,-.04,0],[d+.012,-.053,0],[d+.005,-.077,0],[d-.01,-.077,0],[d-.016,-.063,0]],
    .0034,0x58402b,M.metal,4)
  brassDish(g.child(d,-.346,0))
  g.w.detail(3,()=>{
    for(let i=1;i<=52;i++){
      const x=pivot-i*(pivot-l-.009)/53
      const k=i%5?.0032:.008
      g.panel(x,y(x),-.011,.002,k, M.plain,0xdabd7b)
      if(i%5===0)g.panel(x+.0038,y(x),-.011,.0018,.006,M.plain,0xd8bd74)
    }
  })
}

export function bucket(f,s){
  const g=f.child(-.29*s.width,s.height,.075)
  const col=s.landing===0?0xae3220:0x9c3021,lip=tint(col,1.17)
  turned(g,0,0,0,[[.003,.146,.56],[.016,.157,.71],[.043,.155,.87],
    [.26,.175,.98],[.301,.178,.89],[.309,.182,.85],[.313,.183,1],
    [.321,.184,1],[.33,.18,.98],[.33,.173,.93]],col,M.plain,24)
  cylinder(g,0,.273,0,.174,.056,0x831e18,M.plain,24,.174,false)
  cylinder(g,0,.274,0,.173,.003,0x431d13,M.glass,24,.173,1)
  f.w.detail(2,()=>{
    for(const h of [.249,.263,.288])cylinder(g,0,h,0,.179,.005,lip,M.plain,24,.18,false)
    for(let s of [-1,1]){
      const x=s*.17
      g.box(x,.285,0,.029,.034,.053,M.plain,lip)
      g.bar([x,.285,0],[s*.191,.285,0],.011,M.metal,rust,6,.009,1)
    }
    let end
    for(let j=0;j<=14;j++){
      const t=j*PI/14
      const p=[-.189*cos(t),.285-.127*sin(t),-.175*sin(t)]
      if(end)g.bar(end,p,.0033,M.metal,0x937c62,4)
      end=p
    }
    g.bar([-.047,.16,-.173],[.047,.16,-.173],.011,M.plain,0x875037,7,.011,true)
    // Fractured paper adhesive left by a peeled label.
    const a=(u,v)=>[u,v,-.153-.093*v+u*u*2.92-.0025]
    for(let k=0;k<5;k++){
      const x=-.054+k*.017,h=.209+.012*sin(k*17)
      g.face(a(x,.179),a(x+.017,.176),a(x+.017,h+.003),a(x,h),M.cloth,k===1?0x996f45:0xd2ac75)
    }
  })
}

export function brazier(f,s){
  const g=f.child(.376,s.height,.044)
  // Blackened rebated shell and the dark circular opening retained for the
  // separate hot coals / closing lid emitted by the time-of-day routine.
  turned(g,0,0,0,[[0,.233,.47],[.015,.235,.62],[.04,.226,.89],
    [.22,.218,.95],[.277,.22,.81],[.306,.216,.75]],0x665c50,M.metal,24)
  for(const y of [.026,.203,.274]){
    const r=y<.1?.236:.225
    cylinder(g,0,y,0,r,.014,0x4f463c,M.metal,24,r-.002,false)
  }
  aluminium(g,[[.294,.213,.58],[.302,.227,.65],[.32,.231,.89],[.333,.228,.86],
    [.343,.211,.74],[.347,.181,.64],[.351,.174,.59],[.329,.171,.58]],0x9b8570,28)
  turned(g,0,0,0,[[.342,.173,.61],[.33,.167,.73],[.302,.169,.9],[.221,.18,.8],
    [.177,.171,.648],[.154,.118,.71],[.152,.009,.53]],0x624633,M.plain,28)
  f.w.detail(2,()=>{
    for(const t of [-1,1]){
      const x=t*.22
      pipe(g,[[x,.25,-.075],[x*1.23,.246,-.066],[x*1.23,.246,.074],[x,.25,.086]],
        .011,0x514237,M.metal,6)
      g.bar([x*1.23,.246,-.062],[x*1.23,.246,.066],.018,M.wood,0x573a29,9,.018,true)
      for(const a of [-1,1]){
        g.box(x*.952,.249,a*.08,.024,.056,.046,M.metal,0x463f39)
        g.bar([x*.97,.25,a*.076],[x*1.03,.25,a*.076],.008,M.metal,0x997755,6,.007,1)
      }
    }
    const flap=g.child(0,.119,-.222,-.03)
    flap.box(0,0,0,.162,.124,.037,M.metal,0x493831)
    flap.box(-.006,-.001,-.021,.139,.093,.013,M.metal,0x776052,.81)
    for(let j=0;j<5;j++)flap.panel((j-2)*.023,-.006,-.028,.012,.048,M.plain,0x211d19)
    flap.box(-.075,.012,-.031,.021,.067,.024,M.metal,0x564337)
    flap.bar([.058,.019,-.026],[.082,.015,-.073],.007,M.metal,rust,6,.01,true)
    flap.bar([.082,.015,-.073],[.107,-.019,-.081],.011,M.wood,0x483421,7,.011,true)
    const r=rng(77408)
    for(let j=0;j<15;j++){
      const u=r(-PI,PI),v=r(.212,.258)
      const tip=[v*cos(u),.002,v*sin(u)]
      g.floor(...tip,r(.013,.053),r(.014,.043),M.metal,0x624633,r(.53,.86))
    }
  })
}

function breadPaper(f,s){
  const g=f.child(-.66,s.height+.002,-.089,.04)
  const r=rng(590771)
  for(let j=0;j<8;j++){
    const q=g.child(r(-.007,.007),j*.004,r(-.014,.014),r(-.037,.041))
    q.floor(0,0,0,.117,.218,M.cloth,tint(0xc7aa76,r(.85,1.11)))
    q.face([-.058,0,-.109],[.058,0,-.109],[.056,.006,-.132],[-.059,.003,-.131],M.cloth,0xc8ac81)
    q.face([.007,.002,.096],[.056,.019,.053],[.059,.005,.106],[.033,.004,.102],M.cloth,0xd4bb90)
    if(j===7){
      const id=q.w.labels.push({label:'椒盐',kind:'number',bg:0xd7b685,fg:0x902512,w:.087,h:.044})-1
      q.floor(0,.0014,-.023,.087,.044,M.sticker,0xffffff,.961,[id+.001,.001,.998,.998])
      for(const s of [-1,1])q.floor(0,.0017,-.023+s*.027,.092,.0018,M.plain,0x892d1d)
    }
  }
  // Long-handled tongs and loose sesame seeds on the apron.
  const q=f.child(.071,s.height+.01,-.162,-.047)
  for(const t of [-1,1]){
    const a=[t*.021,0,.21],b=[t*.009,0,-.16]
    q.bar(a,b,.005,M.metal,0x988777,5)
    q.box(t*.021,.003,.209,.032,.013,.043,M.metal,0x9b8e7d)
    q.bar([t*.011,.002,-.157],[t*.015,.002,-.076],.011,M.wood,0x7d5539,6)
  }
  q.bar([-.009,0,-.157],[.009,0,-.157],.006,M.metal,0x8b6a54,4)
  for(let i=0;i<38;i++){
    const x=r(-.494,.018),z=r(-.332,-.299)
    f.floor(x,s.height+.0017,z,r(.002,.005),.006,M.plain,i%5===0?0x443124:0xdeba78)
  }
}

function linen(f,s,x,c){
  // Two uneven strips and a folded selvedge on each side of the cotton towel.
  const n=13
  const h=s.height,d=-s.depth/2-.005
  const p=(u,t)=>[x+.212*(u-.5)+.008*sin(t*3),h-.013-.306*t-.013*cos(u*4+t),
    d-.013-.012*sin(u*18+.3*t)-.012*t]
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    const shade=.89+.136*sin(18*a)
    for(const [lo,hi,ink] of [[0,.77,c],[.77,.8,0x456468],[.8,.854,c],[.854,.89,0x41636f],[.89,1,c]]){
      f.face(p(a,hi),p(b,hi),p(b,lo),p(a,lo),M.cloth,ink,shade,[a,lo,1/n,hi-lo])
    }
    const tip=u=>[x+.212*(u-.5),h+.007+.003*cos(u*15),d+.081+.014*sin(u*4)]
    const edge=u=>[x+.212*(u-.5),h+.006+.003*cos(u*15),d-.005]
    f.face(tip(a),tip(b),edge(b),edge(a),M.cloth,c,shade)
    f.face(edge(a),edge(b),p(b,0),p(a,0),M.cloth,c,shade)
  }
}

function tag(f,s,word,x){
  const phone=s.trade==='phone'
  const w=phone?.423:.377,h=.178,bg=phone?0xd6cfaa:0xc19e66
  const p=f.child(x,s.height-.134,-s.depth*.5-.004,-.017)
  p.box(0,0,.008,w+.012,h+.014,.016,M.wood,0x895532)
  p.sign(0,0,-.002,w,h,word,bg,0x82251a,'number')
  for(const a of [-1,1]){
    p.box(a*w*.385,h*.467,-.003,.036,.036,.005,M.cloth,0xbda77d)
    p.bar([a*w*.375,h*.44,-.003],[a*w*.375,h*.44,-.008],.005,M.metal,ink,6,.005,1)
    p.box(a*w*.385,h*.364,.016,.023,.062,.031,M.wood,0x53402e)
  }
}

export function tools(f,s){
  const {trade,width:w,height:h,landing}=s
  const slip=(x,y)=>{
    const g=f.child(x,h+y,-s.depth*.5-.016)
    // The visible board projects past the rolled edge. Its two narrow
    // wooden clips actually run back into the front beam of the table.
    for(const side of [-1,1]){
      const x=side*(landing===12?.128:.143)
      g.box(x,-y-.052,.029,.029,.087,.064,M.wood,0x715134)
      g.bar([x,-y-.048,-.003],[x,-y-.048,.041],.0054,M.metal,0x69594c,6)
    }
    return g
  }
  if(trade==='phone')tag(f,s,'手机贴膜',-.23)
  if(landing===0)ticket(slip(.129,-.092),'fruit',.531,.168,.037,.108,10030)
  if(landing===1)ticket(slip(-.204,-.143),'bread',.477,.251,-.044,.101,32342)
  if(landing===7)ticket(slip(-.307,-.032),'greens',.388,.124,-.071,.112,962)
  if(landing===16)pickleFrame(f,s)
  if(landing===12){
    ricePot(f.child(0,h,0))
    ticket(slip(.072,-.198),'tea',.383,.348,.022,.071,2740)
  }
  if(trade==='bread')brazier(f,s)
  if(landing===0)bucket(f,s)
  f.w.detail(1,()=>{
    if(trade==='bread'){
      linen(f,s,.456,0x968366)
      breadPaper(f,s)
    }
    if(landing===0)steelyard(f,s)
    if(trade==='greens'&&s.canopy)steelyard(f,s)
    if(landing===12)linen(f,s,-w*.333,0xb2ac92)
  })
}
