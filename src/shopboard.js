import { M, PI, min, max, sin, cos, clamp, rng, tint } from './math.js'
import { trades } from './facade.js'

// Mounting heights match the two calls to advertisement() in house.js.
// The lintel above a shop is only 62 cm high between awning and balcony.
// Keep it clear at the edges too, where the iron downpipes come through.
const rust=0x754734, iron=0x514c41, brass=0xbe9760
const title=i=>i===18?['老灶火锅',0x8f291b,0xf1be74]:trades[i]

// Make one atlas entry for the whole painting. Its individual sections stay
// in register even on a kink or where a piece of sacking has pulled loose.
function painting(f,style,w,h,kind='shop'){
  const id=f.w.labels.length
  const [label,bg,fg]=style
  f.w.labels.push({label,bg,fg,kind,w,h})
  return (p,q,a,b)=>{
    const u=.001+.998*a,v=.001+.998*b
    f.face(p[0],q[0],q[1],p[1],M.sign,0xffffff,1,[id+u,.001,v-u,.998])
  }
}

// Brown iron oxides below a screw head, and the wedge of dry pale paint
// around it. Model the lifted edge of the flake separately from the rust.
function fastening(f,x,y,z,r,head=0x826345){
  const length=r(.014,y<0?.022:.09),a=x+r(-.006,.006)
  f.face([a-.002,y-length,z],[a+.001,y-length*.76,z],[x+.011,y,z],[x-.012,y,z],M.metal,0x754527,.78)
  f.face([x-.016,y-.008,z-.001],[x+.009,y-.014,z-.001],[x+.019,y+.006,z-.001],[x-.006,y+.013,z-.004],M.metal,0x947255)
  f.panel(x,y,z-.005,.014,.015,M.metal,head)
  f.panel(x-.001,y+.001,z-.0055,.011,.003,M.plain,0x362c23)
}

// Delaminated corners and open splits in the outermost coat of paint.
function spall(f,w,h,z,r,n,tone){
  for(let i=0;i<n;i++){
    const t=i%2?1:-1,x=r(-.465,.465)*w,y=t*(h/2-r(.002,.012))
    const s=min((w*.5-Math.abs(x))*.535,r(.005,.047)),d=t*r(.005,.026)
    f.face([x-s,y,z],[x+s,y-.17*d,z],[x+s*.31,y-d*.76,z-.003],
      [x-s*.57,y-.47*d,z-.001],M.wood,tint(tone,r(.74,1.19)))
    if(i%3===0)f.face([x-s*.54,y-.4*d,z-.003],[x+.27*s,y-.65*d,z-.003],
      [x+.23*s,y-d,z-.002],[x-s*1.79,y-.86*d,z-.003],M.plain,0x342b23,.94)
  }
}

// Fresh lime was brushed over the preceding inscription. A single rub of
// the lettering atlas crosses the patch, with narrow blank bands stretched
// over the uneven ends so there is no separate square behind each character.
function limewash(f,w,s,r){
  const [name,bg,ink]=s,h=.442,n=name.length
  const a=w*.5,edge=0x8e836b
  const z=-.027
  const lay=painting(f,s,n*.532,h,'chalk')
  const line=(x,t=.009)=>[[x,-h*.5+r(-t,t),z],[x,h*.5+r(-t,t),z]]
  const span=min(a*.925,n*.295),l=line(-a,.024),u=line(a,.024)
  const b=line(-span),c=line(span)
  lay(l,b,0,.044)
  lay(b,c,.044,.956)
  lay(c,u,.956,1)
  f.w.detail(1,()=>{
    // A chipped corner shows the old cement, one or two narrow brush marks
    // projecting beyond the main field. Hairline cracks do not float above it.
    for(const sign of [-1,1]){
      const end=sign===1?u:l
      const t=sign*a
      const outer=(y,x)=>[t+sign*x,y,z+.003]
      let v=end[0]
      for(let j=0;j<13;j++){
        const y=v[1],next=j===12?end[1]:[t,end[0][1]+(end[1][1]-end[0][1])*(j+1)/13,z]
        f.face(v,outer(y,r(.001,.026)),outer(next[1],r(.006,.054)),next,M.render,tint(bg,r(.76,1.05)))
        v=next
      }
      let x=sign*r(.246,.421)*w,y=h*.49
      for(let i=0;i<7;i++){
        if(y<=-h*.47)break
        const u=clamp(x+r(-.032,.029),-a,a),v=max(-h*.47,y-r(.011,.074))
        f.face([x-.003,y,z-.002],[x+.002,y,z-.002],[u+.0014,v,z-.002],[u-.0013,v,z-.002],M.plain,edge,.67)
        x=u;y=v
      }
      const h1=sign*(h*.5-.027)
      f.face([-a+.031,h1,z-.001],[a-.057,h1+.005,z-.001],[a-.058,h1+.009,z-.001],
        [-a+.034,h1+.007,z-.001],M.render,tint(ink,1.171))
    }
    spall(f,w,h,z-.003,r,19,edge)
  })
}

// Rods of split bamboo hold an old oilcloth flat. The middle hangs lower
// than the tied ends. Short, irregular creases catch the sky near the seams.
function cloth(f,w,s,r){
  const h=.485,rail=w/2-.026,cap=h*.5
  const col=s[1],cord=0xb9ac84
  const lay=painting(f,s,w-.095,h)
  const n=Math.ceil(w*6.5),sag=r(.019,.039),phase=r(0,6),half=w*.5-.0475
  const strip=u=>{
    const weight=sin(PI*u)
    const fold=.012*sin(u*39+phase)+.006*sin(93*u+phase)
    const y=-sag*weight+.011*weight*sin(7*u),x=half*(2*u-1)
    return [[x,y-cap,-.166-fold*weight],[x,y+cap,-.161+fold*weight*.61]]
  }
  for(const x of [-rail,rail]){
    f.box(x,0,-.074,.045,.515,.161,M.wood,0x705039,1,1)
  }
  for(const y of [-cap,cap])f.box(0,y,-.126,w,.024,.042,M.wood,0x966a41,.87,9)
  let a=strip(0)
  for(let i=1;i<=n;i++){
    const b=strip(i/n)
    lay(a,b,(i-1)/n,i/n)
    const m=[b[0][0],b[0][1]-.012,b[0][2]+.005]
    const l=[a[0][0],a[0][1]-.012,a[0][2]+.005]
    f.face(l,m,b[0],a[0],M.cloth,tint(col,r(.69,1.09)))
    a=b
  }
  f.w.detail(1,()=>{
    for(const sign of [-1,1]){
      for(let i=-1;i<=1;i++){
        const x=half*sign,y=i*(cap-.022)
        f.panel(x-sign*.008,y,-.172,.024,.02,M.metal,0x846445)
        f.panel(x-sign*.008,y,-.174,.016,.011,M.plain,0x33281f)
        f.bar([x-sign*.008,y,-.176],[rail*sign,y+.012,-.146],.0045,M.cloth,cord,3)
        f.bar([rail*sign,y+.012,-.146],[x-sign*.002,y-.007,-.172],.003,M.cloth,tint(cord,.65),3)
      }
      f.wire([sign*rail,cap,-.136],[sign*half,cap-.095,-.165],.041,.004,cord,4)
    }
  })
}

// The joiner made the backing in three boards, then fitted gilt mouldings,
// brass fasteners and angle irons. Exposed end grain at the splits is lighter.
function plaque(f,w,s,r){
  const h=.529,b=w*.5
  for(const x of [-w*.38,w*.38])f.box(x,0,-.061,.093,h+.014,.142,M.wood,0x503420,1,1)
  for(let j=-1;j<=1;j++)f.box(0,j*h/3,-.148,w,h/3-.003,.073,M.wood,j?0x66402a:0x503520,1,1)
  f.sign(0,0,-.187,w-.102,h-.069,...s,'shop')
  for(const side of [-1,1]){
    f.box(side*(b-.027),0,-.181,.054,h,.042,M.wood,0x6b4628,1,1)
    f.box(0,side*(h/2-.017),-.182,w-.104,.034,.039,M.wood,0x654328,1,9)
  }
  f.w.detail(1,()=>{
    for(const t of [-1,1]){
      f.panel(0,t*(h/2-.029),-.204,w-.109,.004,M.metal,0xb3894c)
      for(const side of [-1,1]){
        const x=(b-.031)*side,y=t*(h*.5-.024)
        f.panel(x-side*.052,y,-.205,.155,.029,M.metal,0x634937)
        f.panel(x,y-t*.042,-.205,.032,.094,M.metal,0x71523a)
        fastening(f,x,y-.002,-.207,r,brass)
      }
    }
    spall(f,w,h,-.203,r,16,0xb48c5e)
  })
}

// Four individually brushed characters, each painted on its own square of
// smoke-darkened timber. A pair of straps holds the backing to the wall.
function hotpot(f,w,s,r){
  const rail=w/2,h=.476,pitch=min((w-.13)/4,.62)
  const width=min(h,pitch-.015)
  f.box(0,0,-.073,w,.411,.155,M.plank,0x473126,.86,1)
  for(const side of [-1,1]){
    f.box(0,side*.193,-.16,w,.026,.047,M.wood,0x81543b,1,9)
    f.panel(side*(rail-.061),0,-.153,.045,.351,M.metal,0x604432)
    for(let i=0;i<3;i++)f.panel(side*(rail-.061),.075*(i-1),-.156,.019,.021,M.metal,0x362921)
  }
  for(let i=0;i<4;i++){
    const x=pitch*(i-1.5),y=r(-.011,.011)
    const g=f.child(x,y,-.202,r(-.023,.023))
    g.box(0,0,0,width,h,.059,M.wood,0x492618,1,1)
    g.sign(0,0,-.032,width-.024,h-.026,s[0][i],tint(s[1],[.89,1.05,.935,.97][i]),s[2],'seal')
    g.w.detail(1,()=>{
      for(const sign of [-1,1]){
        const u=sign*(width*.5-.032)
        fastening(g,u,h*.5-.032,-.034,r)
        const b=-h*.5+.013
        g.panel(u,b,-.037,.055,.018,M.metal,0x664431)
        g.panel(u,b+.001,-.038,.011,.011,M.metal,0x9a7855)
      }
      spall(g,width-.024,h-.026,-.035,r,6,0x9e6941)
    })
  }
}

// Salvaged enamel with rolled metal returns. On the barber's plate the
// striped inserts are still bolted through the original pale green frame.
function enamel(f,w,s,r,barber=false,lit=false){
  const h=barber?.448:.497,c=barber?0x466766:tint(s[1],.78)
  const d=lit?.209:.12,flank=barber?min(.27,w*.1):.037
  f.box(0,0,-d*.5,w,h,d+.008,M.metal,c,1,1)
  f.sign(0,0,-d-.008,w-flank*2,h-.037,...s,'shop',lit?.29:0)
  for(const t of [-1,1]){
    f.box(0,t*(h/2-.009),-d-.002,w,.018,.024,M.metal,tint(c,t>0?1.15:.79),1,9)
    if(barber){
      const x=t*(w-flank)*.5,z=-d-.011,l=x-flank*.37,u=x+flank*.37
      f.panel(x,0,z,flank*.79,.386,M.metal,0xc8c3a7)
      for(let j=-1;j<=1;j++){
        const y=j*.109
        f.face([l,y-.072,z-.002],[u,y+.016,z-.002],[u,y+.072,z-.002],[l,y-.016,z-.002],M.metal,j===0?0x335c7d:0x9a3928)
      }
    }
  }
  f.w.detail(1,()=>{
    spall(f,w,h,-d-.016,r,23,rust)
    for(const x of [-1,1])for(const t of [-1,1])fastening(f,x*(w*.5-.025),t*(h/2-.03),-d-.017,r)
    if(lit)f.wire([w*.39,h/2,-.064],[w*.484,h*.52,0],.19,.009,0x38372e,7)
  })
}

// The shopkeeper could rent a small advert panel to the local brewery.
// Its end is often partly covered by an improvised paper telephone notice.
function sundries(f,w,s,r){
  const tag=w>2.64?min(w*.29,1.33):0
  const g=f.child(-tag*.5,0,0)
  enamel(g,w-tag,[s[0],0xe0ca98,0x9e3825],r)
  if(tag){
    const x=(w-tag)*.5
    f.box(x,0,-.06,tag-.009,.463,.127,M.metal,0x345344,.93,1)
    f.sign(x,.03,-.127,tag-.058,.347,'冷饮',0x415743,0xeed6a3,'shop')
    f.w.detail(1,()=>{
      const t=f.child(x+tag*.19,-.138,-.145,-.056)
      t.box(0,0,.009,.463,.154,.024,M.wood,0x876345,.95,1)
      t.sign(0,0,-.006,.451,.141,'冰棍',0xe3d9b6,0x284850,'ink')
      t.panel(0,.064,-.009,.097,.012,M.cloth,0xa99f7d)
    })
  }
}

// Local repairmen often cut their own trade emblems from sheet metal.
// This plate is fitted over an offcut of the enamel fascia, screws and all.
function emblem(f,w,s,r,i){
  if(w<1.64)return enamel(f,w,s,r)
  const span=.427,left=-w*.5+span*.5
  const g=f.child(left,0,-.163)
  const fg=s[2],bg=s[1]
  const disk=(x,y,z,radius,col,n=16)=>{
    const p=j=>[x+radius*cos(2*PI*j/n),y+radius*sin(2*PI*j/n),z]
    for(let k=0;k<n;k+=2)g.face([x,y,z],p(k),p(k+1),p(k+2),M.metal,col)
  }
  const stroke=(x,y,a,b,z,t,col)=>{
    const l=t/(Math.hypot(a-x,b-y)*2),dx=(b-y)*l,dy=(x-a)*l
    g.face([x+dx,y+dy,z],[a+dx,b+dy,z],[a-dx,b-dy,z],[x-dx,y-dy,z],M.metal,col)
  }
  const right=f.child(span*.5,0,0)
  if(i===12)limewash(right,w-span-.016,[s[0],0xd6b765,0x80261c],r)
  else enamel(right,w-span-.016,s,r,false,i===14)
  g.box(0,0,.086,span,.435,.16,M.metal,tint(bg,.78),.9,1)
  g.panel(0,0,0,span-.027,.397,M.metal,bg)
  if(i===4){
    // The pale arc on an old hand-painted telephone sign.
    for(let j=0;j<9;j++){
      const arc=(k,t)=>{
        const u=k/9-.5
        return [u*.305,.071-u*u*.22+t,-.004]
      }
      g.face(arc(j,-.023),arc(j+1,-.023),arc(j+1,.021),arc(j,.021),M.metal,fg)
    }
    for(const t of [-1,1]){
      g.face([t*.071,.011,-.005],[t*.165,-.019,-.005],[t*.15,.041,-.005],[t*.09,.06,-.005],M.metal,fg)
      stroke(t*.08,.001,t*.162,-.025,-.006,.011,fg)
    }
    g.face([-.107,-.091,-.005],[.107,-.091,-.005],[.056,.014,-.005],[-.056,.014,-.005],M.metal,fg)
    g.panel(0,-.103,-.004,.22,.026,M.metal,fg)
    disk(0,-.046,-.007,.038,bg)
    disk(0,-.046,-.008,.019,fg,10)
  }else if(i===12){
    disk(-.095,.051,-.004,.073,fg,18)
    disk(-.095,.051,-.005,.041,bg)
    stroke(-.05,.017,.145,-.099,-.006,.041,fg)
    for(const x of [.061,.12])stroke(x,-.01-.6*x,x-.024,.026-.6*x,-.006,.024,fg)
  }else if(i===15){
    disk(0,0,-.004,.17,fg,22)
    disk(0,0,-.006,.151,0xd5c9a9,22)
    for(let k=0;k<12;k++){
      const a=k*PI/6,d=k%3?.124:.101
      stroke(sin(a)*.143,cos(a)*.143,sin(a)*d,cos(a)*d,-.008,k%3?.006:.013,fg)
    }
    stroke(0,0,-.072,.042,-.01,.015,fg)
    stroke(0,0,.086,.069,-.01,.01,fg)
    disk(0,0,-.012,.013,0x8d3e25,8)
  }else{
    g.panel(0,0,-.003,.284,.183,M.metal,fg)
    g.panel(-.092,.092,-.003,.052,.036,M.metal,fg)
    g.face([-.052,.089,-.004],[.074,.089,-.004],[.05,.128,-.004],[-.038,.128,-.004],M.metal,fg)
    disk(.011,0,-.005,.079,bg,18)
    disk(.011,0,-.006,.065,fg)
    disk(.011,0,-.007,.052,bg)
    disk(-.009,.019,-.008,.014,fg,8)
    g.panel(.108,.058,-.006,.039,.019,M.metal,bg)
  }
  g.w.detail(1,()=>{
    fastening(g,-.17,.166,-.003,r)
    fastening(g,.17,.166,-.003,r)
    spall(g,.393,.397,-.004,r,9,rust)
  })
}

// A street-facing blade on two triangular brackets. Two signs can share a
// wall, so the blade stands free of the fascia, awning and balcony nosing.
function blade(f,width,y,trade,s,r){
  const timber=trade===3||trade===13,light=trade===14||trade===4
  const w=timber?.398:light?.524:trade===0?.436:.376
  const h=clamp(w*s[0].length*.84,1.035,1.711),d=light?.152:timber?.075:.055
  const low=y-(trade===0?.401:.519),high=low+h
  const side=trade===0?1:width<3.15||r()<.69?-1:1,x=side*(width*.5-min(width*.069,.241))
  const g=f.child(x,(high+low)/2,-1.03-w/2,PI/2)
  const col=timber?0x533927:0x504e43,mat=timber?M.wood:M.metal
  const pos=low+.128
  for(const v of [pos,high-.12]){
    f.box(x,v,-.063,.089,.19,.144,M.metal,iron,.83,1)
    f.box(x,v,-.57,.042,.047,1.105,M.metal,iron,.88)
  }
  f.box(x,high+.094,-.038,.063,.107,.084,M.metal,iron,.74,1)
  f.bar([x,high-.121,-.593],[x,high+.102,-.067],.018,M.metal,rust,4)
  g.box(0,0,0,w,h,d,mat,col)
  for(const t of [-1,1]){
    g.box(0,t*(h/2-.014),0,w+.026,.029,d+.029,mat,light?0x827a6b:col,.9)
    const a=g.child(0,0,0,t>0?0:PI)
    const inset=timber?.048:trade===2?.083:.022
    a.sign(0,0,-d/2-.004,w-inset,h-.051,...s,'vertical',light?.24:0)
    a.w.detail(1,()=>{
      for(const v of [-1,1]){
        const u=v*(w*.5-.011),z=-d*.5-.007
        a.panel(u,0,z,.016,h-.044,mat,col)
        if(timber){
          a.box(u,0,z,.025,h-.012,.018,M.wood,0x724629,1,7)
          a.panel(u-v*.007,0,z-.011,.004,h-.022,M.metal,0xbc884c)
          for(const j of [-1,1])a.panel(u-v*.039,j*(h*.5-.021),z-.012,.099,.022,M.metal,0x6f472a)
        }
        if(trade===2){
          const n=15,p=(h-.159)/n,left=u-v*.005,right=u-v*.029
          for(let i=0;i<n;i++){
            const b=-h*.5+.057+i*p
            a.face([left,b,z-.002],[right,b+.02*v,z-.002],[right,b+p+.02*v,z-.002],[left,b+p,z-.002],
              M.metal,[0x973829,0xc1b293,0x315673,0xb7b298][i%4])
          }
        }
        fastening(a,v*(w*.5-.018),h*.5-.056,z-(timber?.013:.003),r,brass)
      }
      spall(a,w,h-.052,-d/2-.01,r,7,timber?0x997047:rust)
    })
  }
  f.w.detail(1,()=>{
    for(const v of [pos,high-.12]){
      f.box(x,v,-.983,.071,.065,.181,M.metal,rust,.93)
      f.panel(x,v+.065,-.138,.021,.026,M.metal,0x937257)
    }
    f.wire([x,high-.016,-1.136],[x+side*.044,high+.123,0],.18,.007,light?0x242422:0x605542,8)
  })
  if(timber){
    // Wood rain cap with a copper ridge and a mitred profile.
    for(const q of [-1,1]){
      const e=d*.5+.035,l=w*.5+.028,Y=h*.5
      g.face([-l,Y+.046,0],[l,Y+.046,0],[l,Y+.008,q*e],[-l,Y+.008,q*e],M.wood,0x5a412e)
      g.box(0,Y+.004,q*e,2*l,.012,.012,M.wood,0x7b4c2b,.98,1)
      g.face([q*l,Y+.008,-e],[q*l,Y+.008,e],[q*l,Y+.046,.002],[q*l,Y+.046,-.002],M.wood,0x755437)
    }
    g.box(0,h*.5+.046,0,w+.066,.013,.016,M.metal,0x786040)
  }else if(light){
    g.w.detail(1,()=>{
      const u=w*.5
      g.box(-u-.019,h*.256,0,.047,.182,.092,M.metal,0x716553,.8,1)
      g.wire([-u-.024,h*.194,0],[-u+.007,h*.5-.026,0],.096,.006,0x322f28,6)
      for(let j=0;j<5;j++)g.panel(-u-.021,h*.256+j*.015-.034,-.047,.03,.006,M.plain,0x352f24)
      for(let i=0;i<7;i++)g.panel(u-.008,i*.025-h*.39,-d*.5-.007,.012,.01,M.metal,0x322a24)
    })
    g.lamp(0,-.31,0,1,.19,1.76)
  }
}

export default function shopboard(f,width,y,trade,tall=false,tenant){
  const s=tenant?[tall?tenant.blade:tenant.name,tenant.bg,tenant.fg]:title(trade)
  if(!s||width<.81)return
  const r=rng(Math.round(31453*f.x+78731*f.z+23917*f.y+19013*width)^Math.imul(7919,trade+1))
  if(tall)return blade(f,width,y,trade,s,r)
  const run=width-min(.61,width*.19)
  // Leave the wall visible on either side of a small independent business.
  const variant=Math.floor(r(0,4))
  const span=[1.73,3.94,3.47,3.6,2.53,3.19,4.72,4.15,2.95,2.77,3.19,2.86,2.38,3.13,3.06,2.75,2.4,3.13,3.81]
  const w=min(run,(span[trade]??3.4)*r(.91,1.026))
  const x=r(-.48,.48)*min(run-w,.89),g=f.child(x,y+.014,0)
  if(tenant?.ordinal>0){
    if(variant===0)return plaque(g,w,s,r)
    if(variant===1)return limewash(g,w,s,r)
    if(variant===2)return cloth(g,w,s,r)
    return enamel(g,w,s,r)
  }
  switch(trade){
    case 0:
      if(width<4.1)return limewash(g,w,[s[0],0xddceaa,0x8f2c20],r)
      return cloth(g,w,s,r)
    case 5:case 16:return cloth(g,w,s,r)
    case 11:return variant%2?cloth(g,w,s,r):plaque(g,w,[s[0],0x6d3122,0xe9bf84],r)
    case 1:case 8:case 9:case 17:return limewash(g,w,[s[0],0xcdbf9f,trade===1||trade===8?0x304e5c:0x8d3827],r)
    case 2:return enamel(g,w,s,r,true)
    case 3:case 13:return plaque(g,w,s,r)
    case 4:case 12:case 14:case 15:return emblem(g,w,s,r,trade)
    case 6:return tenant?.ordinal?plaque(g,w,s,r):limewash(g,w,s,r)
    case 7:
      if(width>5)return cloth(g,w,s,r)
      if(width<4.25)return limewash(g,w,[s[0],0xcabc99,0x802d22],r)
      return sundries(g,w,s,r)
    case 10:return variant%2?enamel(g,w,s,r):limewash(g,w,[s[0],0xc9bb95,0x305052],r)
    case 18:return hotpot(g,w,s,r)
    default:return enamel(g,w,s,r)
  }
}
