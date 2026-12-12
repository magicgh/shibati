import { M, TAU, cos, sin, tint, min, max } from './math.js'
import { panel, colorOf, ink } from './provisionArt.js'

// A closed mesh is built for each package. Curved labels use continuous
// atlas coordinates across the fold, rather than floating in front of a can.
function skin(f,corners,id,brightness=1,u=0,v=0,w=1,h=1){
  const [m,col,uv]=ink(f,id,u,v,w,h)
  f.face(...corners,m,col,brightness,uv)
}

export function price(f,x,y,z,index,width=.114){
  const q=f.child(x,y,z)
  const w=width/2,h=width*.25
  const lean=sin(17*x+11*y+3*z)*.041
  const p=(a,b)=>[a*w,b*h+lean*a*w,min(0,b)*.007]
  skin(q,[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],'price'+index,[.97,1,.86,.86])
  q.panel(.16*w,.96*h,-.001,.433*w,.409*h,M.cloth,0xb7a777)
}

export function carton(f,x,y,z,w,h,d,id,angle=0){
  const c=colorOf(id)
  const q=f.child(x,y,z,angle)
  const a=w*.5,b=d*.5
  q.panel(0,h*.5,b,w,h,M.cloth,tint(c,.85))
  for(const side of [-1,1]){
    const p=q.child(a*side,0,0,-side*Math.PI/2)
    p.panel(0,h*.5,0,d,h,M.cloth,tint(c,.842),[.76,.86,1,.97])
    if(w<.184&&h>.073&&side>0)panel(p,'back',0,h*.492,-.0006,d*.65,h*.7,.79)
  }
  q.floor(0,h,0,w,d,M.cloth,tint(c,1.12),.93)
  q.floor(0,h+.0008,-b*.384,w,d*.061,M.plain,tint(c,.76))
  panel(q,id,0,h/2,-b,w,h,[.78,.87,1,.99])
}

export function parcel(f,x,y,z,w,h,d,id,angle=0,back=false){
  const c=colorOf(id)
  const q=f.child(x,y,z,angle)
  const f0=Math.sin(9*x+63*y+17*z)
  const profile=[
    [0,.98,.06,.89],
    [.094,.945,.36,.9],
    [.48,.897,1,1.08],
    [.89,.964,.26,.97],
    [1,1,.073,.94]
  ]
  let prev
  for(const [t,width,depth,shade] of profile){
    const p=(u,v)=>[w*(width*.5*u+t*f0*.041),t*h+u*.012*h*f0*t,d*(depth*.5*v+.11*t*f0)]
    const a=p(-1,-1),b=p(1,-1),c0=p(1,1),e=p(-1,1)
    if(prev){
      const [l,r,rb,lb,v,k]=prev
      skin(q,[l,r,b,a],back?'back':id,[k,k*.91,shade,shade*.96],0,v,1,t-v)
      skin(q,[rb,lb,e,c0],back?id:'reverse',[.73,.74,.82,.86],0,v,1,t-v)
      q.face(l,lb,e,a,M.cloth,c,[.61,.61,.97,.85])
      q.face(rb,r,b,c0,M.cloth,c,[.74,.81,.89,.84])
    }
    prev=[a,b,c0,e,t,shade]
  }
  q.floor(w*f0*.041,h+.0006,d*.11*f0,w,.076*d,M.cloth,c)
  q.panel(0,h*.992,d*(.108*f0-.057),w*.968,.008*h,M.plain,tint(c,1.4))
}

// Vary the radial profile, keeping the printed band on the actual vessel
// surface. Label facets and glass meet on the same vertex rings, so the print
// does not clip as the player turns or walks up to a bottle.
function profile(q,r,h,levels,m,c,n,band){
  const w=q.w
  let prev
  for(const [j,[rise,spread,value=1]] of levels.entries()){
    const ring=[],y=h*rise
    const lower=levels[max(0,j-1)],upper=levels[min(levels.length-1,j+1)]
    const slope=r*(upper[1]-lower[1])/(h*(upper[0]-lower[0]))
    const normalScale=1/Math.sqrt(1+slope*slope)
    const label=band?.neck&&j===9?{id:band.neck,start:8,end:9,brightness:band.brightness}:band
    const paper=label&&j>label.start&&j<=label.end
    const sides=label?.all?n:Math.round(n*.2)*2
    const left=(n-sides)*.5
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*TAU
      const glow=m===M.glass?.65*max(0,cos(a*4-1.44))**4+.32*max(0,cos(a*2+.83))**12:0
      const p=q.at(r*spread*sin(a),y,-r*spread*cos(a))
      const normal=q.dir([sin(a)*normalScale,-slope*normalScale,-cos(a)*normalScale])
      const light=value*(.88+.071*cos(a)+glow)
      ring.push({p,normal,light})
      if(!i||!prev)continue
      const quad=[prev[i-1],prev[i],ring[i],ring[i-1]]
      let mat=m,col=c,shades=quad.map(t=>t.light)
      let uv=[(i-1)/n,levels[j-1][0],1/n,rise-levels[j-1][0]]
      if(paper){
        const front=i>left&&i<=left+sides
        const back=(i-1+sides*.5)%n
        if(front||label.back&&back<sides){
          const y0=levels[label.start][0],height=levels[label.end][0]-y0
          const u=front?i-1-left:back
          const tile=ink(q,front?label.id:label.back,u/sides,(levels[j-1][0]-y0)/height,1/sides,(rise-levels[j-1][0])/height)
          mat=tile[0];col=tile[1];uv=tile[2]
        }else {
          mat=M.cloth
          col=tint(colorOf(label.id),.89)
        }
        const shine=(.88+.113*cos(a))*(label.brightness||1)
        shades=[shine*.9,shine*.91,shine,shine*.99]
      }
      w.emit(...quad.map(t=>t.p),mat,col,shades,uv,quad.map(t=>t.normal))
    }
    prev=ring
  }
}

const bottles={
  cola:[0x421806,0xaa1f17],lemonade:[0x517931,0xebcf82],orange:[0xc8640e,0xb72b13],clear:[0x568684,0xb7c5a9],beer:[0x133d26,0xc59e56],milk:[0xede0bb,0x517f9a],
  lightSpirit:[0x678688,0xd5ccae],riceWine:[0xae8450,0xafa05d],
  sesameOil:[0x9e511b,0xaa2412],chiliOil:[0x7d2d15,0xcd9c3e],soy:[0x391710,0xa52614],vinegar:[0x301e12,0xbb9229],spirit:[0x728e8a,0xb42c1e],water:[0x59949e,0x22669a],
  cooling:[0x106031,0xdec58f],shampoo:[0x3e7562,0xe5e7bb]
}
const foil={
  beer:'beerMark',spirit:'spiritMark',lightSpirit:'lightMark',riceWine:'riceMark',
  clear:'drinkMark',orange:'orangeMark',cola:'colaMark',lemonade:'lemonMark',
  soy:'sauceMark',vinegar:'sauceMark',sesameOil:'sauceMark',chiliOil:'sauceMark'
}
// Crimped bottle crowns catch the light in individual folds. Only the front
// row receives these small facets and the stamped enamel inset.
function crown(q,h,r,c,id){
  const p=(theta,v,t)=>[r*v*sin(theta),h*t,-r*v*cos(theta)]
  const n=18
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+.5)/n,d=TAU*(i+1)/n
    const lo=p(a,1,.966),hi=p(a,.876,.993)
    const mid=p(b,1.06,.969),top=p(b,.876,.993)
    q.face(lo,mid,top,hi,M.plain,c,.71)
    q.face(mid,p(d,1,.966),p(d,.876,.993),top,M.plain,c,[1.13,.74,.89,1.13])
  }
  q.bar([0,.992*h,0],[0,h,0],.886*r,M.plain,tint(c,1.13),n,.83*r,1)
  q.bar([0,.999*h,0],[0,1.002*h,0],.686*r,M.plain,tint(c,.91),12,.686*r,1)
  if(id==='orange'||id==='lemonade'){
    const citrus=id==='orange'?0xf2b657:0x78864f
    q.bar([0,h,0],[0,h*1.003,0],.56*r,M.plain,0xf2ddae,14,.56*r,1)
    for(let j=0;j<8;j++){
      const a=j*TAU/8,b=(j+1)*TAU/8
      q.face(p(a,.069,1.005),p(a+.076,.476,1.005),p(b-.078,.476,1.005),p(b,.069,1.005),M.plain,citrus)
    }
  }else if(id==='clear'){
    q.bar([0,h,0],[0,h*1.004,0],.523*r,M.plain,0x406466,14,.523*r,1)
    q.bar([0,1.003*h,0],[0,h*1.005,0],.366*r,M.plain,0xbdb890,12,.366*r,1)
  }else{
    const star=i=>p(i*TAU/10,i%2?.204:.46,1.004)
    for(let j=0;j<5;j++)q.face([0,1.004*h,0],star(2*j-1),star(2*j),star(2*j+1),M.plain,0xf0d594,.804)
  }
}

export function softDrink(f,x,y,z,id,angle=0,h=.285,r=.037,shade=1,close=false){
  const q=f.child(x,y,z,angle)
  const [glass,cap]=bottles[id]
  const n=close?16:12,high=id==='milk'||id==='water'||id==='shampoo'
  const neck=high?.621:id==='vinegar'||id==='soy'?.514:.412
  const drink=id==='spirit'||id==='lightSpirit'||id==='beer'||id==='riceWine'
  const back=drink?'wineInfo':foil[id]==='sauceMark'?'oilInfo':high||id==='cooling'?'back':'drinkInfo'
  const shoulder=high?.807:({beer:.654,riceWine:.681,lightSpirit:.73,spirit:.73}[id]||.706)
  const tone=tint(glass,shade)
  const levels=[
    [0,.89,.43],[.038,1,.76],[.179,1,.93],[.463,1],
    [shoulder-.128,1],[shoulder-.076,.927,1.21],[shoulder,.662,1.28],
    [shoulder+.077,neck,.99]
  ]
  if(foil[id])levels.push([.818,neck],[.921,neck])
  levels.push([.954,neck,1.07])
  profile(q,r,h,levels,M.glass,tone,n,{id,start:2,end:3,back,neck:foil[id],brightness:shade})
  const crimped=shade>.91&&r>=.037&&['orange','lemonade','cola','clear','beer'].includes(id)
  q.bar([0,.936*h,0],[0,.967*h,0],r*(neck+.061),M.glass,tint(glass,1.31),n)
  if(crimped)crown(q,h,r*(neck+.089),cap,id)
  else q.bar([0,.954*h,0],[0,h,0],r*(neck+.097),M.plain,tint(cap,shade),n,r*(neck+.071),1)
  if(shade>.92){
    // Narrow reflections run around the shoulder before the neck foil.
    const point=(a,v,y)=>[(v+.007)*r*sin(a),y*h,-(v+.007)*r*cos(a)]
    const line=(a,w,from,to,brightness)=>{
      const [v,p]=from,[u,b]=to
      q.face(point(a,p,v),point(a+w,p,v),point(a+.77*w,b,u),point(a+.21*w,b,u),
        M.plain,0xc4d9c4,brightness)
    }
    const t=.479+.073*sin(x*137+z*28)
    line(t,.036,[.483,1],levels[4],[.386,.537,.716,.74])
    line(t,.062,levels[4],levels[5],[.72,.85,.903,.697])
    line(t,.046,levels[5],levels[6],[.721,.69,.43,.389])
    line(-1.01,.031,[.062,1],[.174,1],[.28,.27,.54,.41])
    if(!foil[id])line(-.592,.077,levels[7],[.939,neck],[.615,.64,.75,.75])
    if(high){
      for(let j=0;j<17;j++){
        const a=j*TAU/17
        q.face(point(a,neck+.098,.957),point(a+.065,neck+.098,.957),
          point(a+.065,neck+.081,.997),point(a,neck+.081,.997),M.plain,tint(cap,1.36))
      }
    }
    if(id==='water')for(let i=0;i<3;i++){
      const start=.508+.061*i
      q.bar([0,start*h,0],[0,(start+.011)*h,0],r*1.013,M.glass,0x72a3a1,12,r*1.018)
    }
  }
}

export function tin(f,x,y,z,id,r,h,angle=.027){
  const q=f.child(x,y,z,angle)
  const c=colorOf(id)
  profile(q,r,h,[[0,.986,.49],[.051,1,.82],[.931,1],[.973,.998]],M.plain,c,16,{id,start:1,end:2})
  q.bar([0,0,0],[0,.043*h,0],1.028*r,M.glass,0x90816b,14,r)
  q.bar([0,.931*h,0],[0,h,0],1.026*r,M.glass,0xc8b587,14,1.03*r,1)
  q.bar([0,.981*h,0],[0,h+.001,0],.886*r,M.glass,0xa19277,14,.886*r,1)
}

export function jar(f,x,y,z,id,angle=0,r=.067,h=.168){
  const q=f.child(x,y,z,angle)
  const chili=id==='chilli',c=chili?0x8f3011:0x773114
  profile(q,r,h,[[0,.84,.42],[.072,1,.96],[.182,1],[.648,1],[.733,.988],[.86,.792,1.21],
    [.924,.819,.86]],M.glass,c,14,{id,start:2,end:3})
  q.bar([0,.914*h,0],[0,h,0],r*.896,M.plain,chili?0x85231a:0xc98c27,14,r*.872,1)
  q.bar([0,.985*h,0],[0,h+.001,0],r*.704,M.plain,0xb88135,14,r*.692,1)
}

export function wrappedCandy(f,x,y,z,r,c,angle){
  const a=f.child(x,y,z,angle)
  const u=[-r,0,0],v=[r,0,0]
  a.bar(u,v,r*.7,M.plain,c,5,r*.75,true)
  for(const s of [-1,1]){
    const p=[r*s,0,0]
    a.face(p,[r*s*1.76,.51*r,-.22*r],[r*s*1.63,-.5*r,.39*r],p,M.cloth,tint(c,1.38))
  }
}

// A fluted glass shop jar filled with individually drawn wrapped sweets, or
// loose biscuits. The jar wraps right round to the view from behind the till.
export function candyJar(f,x,y,z,type=0){
  const q=f.child(x,y,z,type*.211-.092)
  const r=.106,h=.284
  const base=type?0x6e5632:0x50462a
  profile(q,r,h,[[0,.825,.39],[.042,1,.92],[.173,.994],[.701,.993],[.759,.952,1.28],
    [.824,.836,1.07],[.867,.798,.82],[.89,.826]],M.glass,base,22,{
      id:type?'biscuitGlass':'candyGlass',start:1,end:5,all:true
  })
  const lid=type?0x206157:0x9f2517
  q.bar([0,.241,0],[0,.262,0],.094,M.plain,lid,22,.094,1)
  q.bar([0,.261,0],[0,.267,0],.093,M.plain,tint(lid,1.29),22,.089,1)
  q.bar([0,.267,0],[0,.27,0],.081,M.plain,tint(lid,.971),22,.079,1)
  q.bar([0,.269,0],[0,.283,0],.02,M.glass,0xb69c69,11,.013,1)
  q.bar([0,.28,0],[0,.287,0],.016,M.plain,0xbd9d69,11,.018,1)
  q.bar([0,.006,0],[0,.013,0],.107,M.glass,0x859077,22,.107)
  q.bar([0,.233,0],[0,.239,0],.091,M.glass,0x929666,22,.09)
  for(let k=0;k<14;k++){
    const u=k*TAU/14,v=u+.025+.084*sin(k*73)**2
    const at=(u,y)=>[.0946*sin(u),y,-.0946*cos(u)]
    const p=at(u,.248+.005*cos(k))
    q.face(p,at(v,.252+.002*cos(k)),at(v-.039,.255+.003*sin(k)),p,M.metal,0xb9ab8a,.81)
  }
}

export function shippingBox(f,x,y,z,w,h,d,id=1,angle=.04){
  const q=f.child(x,y,z,angle)
  const color=tint(0xb78b55,.869+.127*cos(x*21+y*18+z*29))
  q.box(0,h/2,0,w,h,d,M.cloth,color,[.6,.71,.99,.97],4)
  const at=sin(x*9.3+y*38)*.096*w
  q.floor(at,h+.0013,0,.059,d,M.plain,tint(color,1.25),.84)
  q.floor(at+.004,h+.0018,0,.002,d,M.plain,tint(color,.65))
  q.panel(at*.94,h*.83,-d*.5-.001,.06,h*.34,M.plain,tint(color,1.12))
  q.panel(at*1.03,h*.087,-d*.5-.001,.061,h*.164,M.plain,tint(color,1.1))
  panel(q,'carton'+id,-.161*w,h*.505,-d*.5-.0012,w*.584,h*.73,.856)
  panel(q,'back',.32*w,h*.492,-d*.5-.0012,w*.154,h*.39,.827)
  q.panel(.389*w,h*.796,-d*.5-.002,.082*w,h*.063,M.cloth,0xb33724)
  for(let i=0;i<2;i++)q.panel((i-.5)*w*.961,h*.491,-d*.5-.001,.003,h*.931,M.plain,tint(color,.71))
}

// Recipe scraps, deposit reminders and yellowed masking tape. The lower paper
// margin rolls away from the glass, with an uneven strip of adhesive left over.
export function sticker(f,x,y,z,w,h,id,lean=.024){
  const p=(u,v,d=0)=>[x+(u-.5)*w-(v-.5)*h*lean,y+(v-.5)*h+(u-.5)*w*lean,z-d]
  const curl=sin(47*x+32*y)*.0021
  const a=p(0,0,.0041+curl),b=p(1,0,.0041-curl)
  const c=p(1,.193,.001),d=p(0,.193,.001)
  skin(f,[a,b,c,d],id,[.79,.94,.99,.98],0,0,1,.193)
  skin(f,[d,c,p(1,1,.001),p(0,1,.001)],id,[.99,.99,.94,.968],0,.193,1,.807)
  for(const t of [.151,.836]){
    const width=.093+.008*cos(t*79)
    const slant=.057*sin(t*5+x)
    const r=(dx,dy)=>p(t+width*dx,.978+slant*dx+dy*.091,.0021)
    f.face(r(-1,-1),r(1,-1),r(.991,1),r(-.943,1),M.cloth,0xbda36d,.929)
    f.face(r(-.91,.39),r(.91,.51),r(.92,.69),r(-.9,.54),M.plain,0xd0bd8b)
    f.face(r(.595,-.88),r(.69,-.88),r(.747,.903),r(.614,.88),M.plain,0x987c51)
  }
}

export function residue(f,x,y,z,w,h,col,seed=0){
  const d=sin(x*11.63+seed*4.19+y*7.63)
  for(let j=0;j<23;j++){
    const u=x+.423*w*sin(j*19.27+d),v=y+.452*h*cos(j*72.33+d)
    const width=w*(.019+.073*cos(d+j*3.14/7)**2)
    const height=h*(.023+.232*sin(j*21.54+d)**2)
    f.face([u-width,v,z],[u+width,v-.003,z],[u+.677*width,v+height*.8,z],[u-width*.368,v+height,z],
      M.cloth,tint(col,.763+.126*cos(j*5)))
  }
}
