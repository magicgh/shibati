import { M, TAU, PI, cos, sin, max, min, floor, hypot, tint, rng, mix, blend, ink, rust } from './math.js'

// Original silk-screen strokes on a sun bleached valance. Drawn directly on
// the fabric because the open and closed parasols live in the stock batches.
const mountainCity=[
  [[.03,.29],[.043,.82],[.384,.789]],[[.212,.05],[.205,.794]],[[.391,.266],[.381,.883]],
  [[.484,.391],[.654,.369]],[[.554,.202],[.564,.729]],[[.472,.791],[.647,.656]],
  [[.588,.942],[.639,.813],[.682,.643],[.693,.292],[.987,.266]],
  [[.681,.494],[.795,.465],[.78,.696],[.756,.756],[.716,.734]],
  [[.822,.089],[.849,.519],[.869,.676],[.93,.829],[.991,.906],[1,.803]],
  [[.976,.444],[.898,.652],[.793,.811],[.706,.891]],[[.904,.118],[.938,.181]],
]

function imprint(g,canvas,c){
  for(const line of mountainCity)for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],dx=(b[0]-a[0])*2.4,dy=b[1]-a[1]
    const k=.041/hypot(dx,dy)
    const q=(p,v)=>canvas(.474+(p[0]-.47)*.366-.015*p[1]+v*dy*k*.154,.112+.735*p[1]-v*dx*k*.735,.004)
    g.face(q(a,-.88),q(b,-1),q(b,.71),q(a,1.19),M.cloth,c,1,[0,0,.11,.1])
  }
  // Broken underline in two pulls of paint.
  for(const [l,r] of [[.23,.433],[.45,.702]]){
    g.face(canvas(l,.87,.004),canvas(r,.86,.004),canvas(r,.91,.004),canvas(l,.929,.004),M.cloth,c)
  }
}

function folded(g,n,color,r){
  // Narrow at the canvas tie, with gathered folds, a split at each gore and
  // an uneven skirt at the bottom. Keep it above the winter cane bucket.
  const radius=[.022,.077,.094,.095,.076,.08,.106,.114]
  const y=[-.011,-.328,-.545,-.594,-.63,-.677,-1.008,-1.087]
  const ring=[]
  const shift=r(0,TAU)
  for(let j=0;j<radius.length;j++){
    const row=[]
    for(let i=0;i<2*n;i++){
      const a=TAU*i/(2*n)+shift-.036*j
      const k=radius[j]*(i%2?1:.57)+r(-.004,.004)
      row.push([k*cos(a)+.003*j,y[j]+(j===7?r(-.041,.03):.007)*cos(i),k*sin(a)])
    }
    if(j>0)for(let i=0;i<2*n;i++){
      const k=(i+1)%(2*n)
      const c=floor(i/2)%4===0?0xb3a889:color
      const t=i%2?.79:1.05
      g.face(row[i],row[k],ring[k],ring[i],M.cloth,tint(c,t),[.66,1,.91,.63],[i/n,j/7,1/n,.14])
      if(j===7)g.bar(row[i],row[k],.0032,M.cloth,tint(c,.73),3)
    }
    ring.splice(0,2*n,...row)
  }
  g.bar([.013,-.667,0],[.013,-.601,0],.09,M.cloth,0x9c845a,14)
  g.box(.013,-.643,-.093,.071,.041,.017,M.metal,0x694936)
  g.wire([.031,-.626,-.096],[.074,-.755,-.117],.018,.006,0x865938,4)
  g.wire([-.003,-.638,-.096],[.015,-.827,-.131],.012,.005,0xb2a177,4)
}

function gore(g,i,config){
  const {n,R,phase,shade,inkColor,r,landing}=config
  const m=5
  const th=(i-.5)*TAU/n-PI/2,arc=TAU/n
  const a=[R*cos(th),R*sin(th)],b=[R*cos(th+arc),R*sin(th+arc)]
  // Piecewise-linear edges meet the actual rib tips. A small tension dimple
  // develops in the middle of each bay, along with sag near the chipped tips.
  const skew=.043*sin(i*1.61+phase)
  const hub=(t,h,drop=0,bias=0)=>{
    const fall=sin(PI*t),dx=mix(a[0],b[0],t),dz=mix(a[1],b[1],t)
    const k=h+bias+.021*fall*h
    const crease=.011*sin(phase+t*17.051+i*8.803)*fall*h*h
    const lip=.043*dz/R+.022*sin(th+arc*t+phase)
    const y=h*(lip-.11-.296*h)-fall*h*(.031+.046*skew)+crease-drop
    return [k*dx+.074*h*h*sin(phase),y,k*dz+.063*h*h*cos(phase)]
  }
  const length=t=>landing===7?.068+.029*sin(t*PI):landing===18?.087+.011*cos(t*PI):
    .112+.053*sin(t*PI)+.009*cos(6*t)+.009*sin(phase)
  const tuck=(t,h,bias=0)=>hub(t,1,length(t)*h,(.006*sin(t*3*PI+i)*h+skew*h*.14+bias)/R)
  const clip=(t,h,bias=0)=>{
    const j=min(m-1,floor(t*m)),q=t*m-j
    return blend(tuck(j/m,h,bias),tuck((j+1)/m,h,bias),q)
  }
  const levels=[.024,.248,.536,.784,1]
  const brightness=[.71,.93,.991,.925,.882]
  const seam=tint(shade,.67)
  const tip=(d,j)=>hub(j/m,d)
  for(let j=0;j<m;j++){
    const t=j/m,v=(j+1)/m
    const side=.95+.076*sin(j*1.88+i*6.122)
    for(let k=1;k<levels.length;k++){
      const l=levels[k-1],h=levels[k]
      const col=tint(shade,r(.979,1.025))
      const c=brightness[k-1],e=brightness[k]
      g.face(tip(l,j),tip(l,j+1),tip(h,j+1),tip(h,j),M.cloth,col,
        [c*side,c,e,e*side],[t,l,1/m,h-l])
    }
    const loose=i%7===3&&j===0
    const y=loose?1.32:1
    g.face(tuck(t,y),tuck(v,1),tuck(v,0),tuck(t,0),M.cloth,
      tint(shade,.968),[.845*side,.877,.933,.981],[t,.014,1/m,.16])
    g.face(tuck(t,y+.04),tuck(v,1.04),tuck(v,1),tuck(t,y),M.cloth,seam)
    if(loose)g.wire(tuck(t,1.1),tuck(.061,1.25),.044,.0018,seam,4)
  }
  // Only one salvaged promotional umbrella. Other sellers kept their
  // striped binding, narrow tied edge or a plain replacement valance.
  if(landing===12&&(i===0||i===4))imprint(g,clip,inkColor)
  if(landing===2||landing===7){
    for(let j=0;j<m;j++){
      const t=j/m,v=(j+1)/m
      const band=(k,d,c)=>g.face(clip(t,k,.0014),clip(v,k,.0014),clip(v,d,.0014),clip(t,d,.0014),M.cloth,c)
      band(.68,.737,landing===2?0xc0b898:0x604431)
      if(landing===2)band(.81,.837,0xc8c098)
    }
  }
  if(i%5===1){
    // Patches laid across the outer fabric, with three failed tacks.
    const p=(t,h)=>hub(t,h,-.013)
    const tone=tint(shade,.77)
    g.face(p(.182,.609),p(.52,.573),p(.585,.761),p(.254,.783),M.cloth,tone)
    for(const a of [.244,.324,.421])g.bar(p(a,.62),p(a+.047,.607),.0025,M.cloth,0x9c8969,3)
  }
  for(let j=1;j<levels.length;j++){
    const h=levels[j],l=levels[j-1]
    g.face(hub(0,l,-.002),hub(.016,l,-.003),hub(.016,h,-.003),hub(0,h,-.003),M.cloth,seam)
    g.bar(hub(0,l,.013),hub(0,h,.013),.0075,M.metal,0x8b7960,4,.0065)
  }
  const hinge=hub(0,.536,.013),point=hub(0,1,.011)
  g.bar([.026*cos(th),-.484,.026*sin(th)],hinge,.0065,M.metal,0x91836e,4)
  g.bar(hinge,hub(0,.574,.013),.012,M.metal,rust,5,.011)
  g.bar(point,hub(0,1.018,.013),.011,M.metal,0x483730,5,.012,true)
}

export function parasol(f,stand,open){
  const {width,canopy:color,height,landing}=stand
  if(!color)return
  const g=f.child(-width*.24,2.46-height,.273)
  const n=landing===2?10:landing===7?6:8,r=rng(540193+landing*7415)
  const phase=r(0,TAU),R=1.072*width**.51
  g.bar([0,-.027,0],[0,.031,0],.064,M.metal,0x675f50,10,.037,true)
  g.bar([0,.031,0],[0,.077,0],.033,M.metal,0x493d2d,8,.027,true)
  if(!open)return folded(g,n,color,r)
  const cream=landing===18?0x836449:landing===7?0x866a35:0xd6c9a3
  for(let i=0;i<n;i++){
    const faded=landing===0?i%2===1:landing===18?i%4===3:i%5===2
    const shade=tint(faded?cream:color,r(.873,1.106))
    const inkColor=faded?tint(color,.75):0xf6dfad
    gore(g,i,{n,R,phase,shade,inkColor,r,landing})
  }
  g.bar([0,-.543,0],[0,-.478,0],.031,M.metal,0x534d40,9,.057,1)
  g.bar([0,-.49,0],[0,-.468,0],.057,M.metal,0x756a57,10,.045)
  g.box(.026,-.55,.008,.029,.053,.024,M.metal,ink)
}
