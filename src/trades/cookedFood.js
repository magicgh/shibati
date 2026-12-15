import { M, TAU, PI, rng, clamp, cos, sin, unit, plus, sub, times, cross, tint } from '../math.js'
import { deliSwatches, lacquer } from './cookedGlaze.js'

// A counter surface is a stack of sections, each with its own contour. Derive
// smooth normals from both neighbours including the wrap at the underside.
function surface(f,rings,card,tone,u=.003,v=.003,w=.994,h=.994) {
  const n=rings[0].length,steps=rings.length-1
  let prev
  for(let j=0;j<=steps;j++){
    const lo=rings[j-1]||rings[j],hi=rings[j+1]||rings[j]
    const row=rings[j].map((p,i,arr)=>{
      const a=sub(arr[(i+1)%n],arr[(i+n-1)%n])
      const b=sub(hi[i],lo[i])
      const normal=f.dir(unit(cross(a,b)))
      return {point:f.at(...p),normal,tone:tone*(.889+.106*normal[1]+.072*normal[0])}
    })
    if(j)for(let i=0;i<n;i++){
      const k=(i+1)%n,a=prev[i],b=prev[k],c=row[k],d=row[i]
      f.w.emit(a.point,b.point,c.point,d.point,M.sign,lacquer,[a.tone,b.tone,c.tone,d.tone],
        [card+u+w*i/n,v+h*(j-1)/steps,w/n,h/steps],[a.normal,b.normal,c.normal,d.normal])
    }
    prev=row
  }
}

function sample(points,subdivisions) {
  const out=[]
  for(let i=0;i<points.length-1;i++){
    const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c
    for(let k=0;k<subdivisions;k++){
      const t=k/subdivisions
      out.push(b.map((x,j)=>x+.5*t*(c[j]-a[j]+t*(2*a[j]-5*x+4*c[j]-d[j]+t*(-a[j]+3*x-3*c[j]+d[j])))))
    }
  }
  out.push(points.at(-1))
  return out
}

const loop=(n,callback)=>Array.from({length:n},(_,i)=>callback(TAU*i/n,i))
// Phones keep every lacquered face, so they get half the sections and half
// the facets around each one. Rings closed by a fan keep an even count.
const every=(f,ring)=>f.w.compact?ring.filter((_,i)=>i%2===0):ring

// Tilt each section into the direction of the next cap and transport its
// major axis along the curve. This keeps the skin closed at each bend.
function fold(f,map,control,texture,tone,n=9){
  const thin=f.w.compact
  const rows=sample(control,thin?1:2)
  let axis=[0,1,0]
  const rings=rows.map((line,i)=>{
    const tangent=unit(sub(rows[i+1]||line,rows[i-1]||line))
    const across=unit(cross(axis,tangent))
    axis=cross(tangent,across)
    return loop(thin?Math.max(5,Math.round(n/2)):n,t=>{
      const w=cos(t)*Math.max(line[3],.00018),h=sin(t)*Math.max(line[4]??line[3],.00018)
      const pos=plus(line,plus(times(across,w),times(axis,h)))
      return map(...pos)
    })
  })
  surface(f,rings,texture,tone,.18,.21,.53,.52)
}

// The braised neck stays on the bird and the head keeps its bill and knob.
// Hung, the hook's lower curl passes through the top of the neck and the
// head droops forward over it. On the pan the neck curls back along a side.
function neckAndHead(f,map,hang,card,tone,s) {
  const neck=hang?[
    [0,.017,.178,.0185,.0165],[0,.01,.2,.0176,.0162],[0,.004,.225,.0168,.0159],
    [0,.001,.25,.0161,.0154],[.001*s,0,.272,.0155,.015],[.003*s,.006,.287,.0151,.0147],
    [.009*s,.024,.297,.0149,.0146],[.017*s,.043,.299,.0147,.0145],[.022*s,.054,.293,.0147,.0145]
  ]:[
    [0,.017,.178,.0185,.0165],[.006*s,0,.2,.0178,.0168],[.03*s,-.025,.212,.0171,.0164],
    [.07*s,-.045,.21,.0165,.016],[.108*s,-.053,.186,.016,.0156],[.135*s,-.055,.145,.0156,.0152],
    [.146*s,-.0555,.1,.0152,.0149],[.151*s,-.0555,.055,.0149,.0147],[.153*s,-.055,.015,.0147,.0146]
  ]
  // Phones keep every lacquered face, so the tubes are coarser there.
  const n=f.w.compact?7:10
  fold(f,map,neck,card,tone*.93,n)
  // Skull, eyes, the knob at the base of the bill and the flat bill itself.
  // 'Across' is the width of the bill. The crown faces out of the case or up.
  const [ex,ey,ez]=neck.at(-1)
  const crown=hang?[0,1,0]:[s,0,0]
  const lift=hang?0:.006
  const head=[[0,.0146,.0146,0],[.014,.0185,.0195,.0018],[.032,.0205,.0222,.003],
    [.048,.0168,.0186,.0042],[.057,.0128,.0158,.0066],[.063,.0117,.0088,.0044],
    [.08,.0107,.0064,.0022],[.092,.0076,.0043,.0006],[.096,.0014,.0011,0]]
  const point=([t,across,thick,bump])=>{
    const p=[ex+crown[0]*bump,ey+crown[1]*bump+lift*Math.min(1,t/.02),ez-t]
    return hang?[...p,across,thick]:[...p,thick,across]
  }
  fold(f,map,head.slice(0,5).map(point),card,tone*.9,n)
  fold(f,map,head.slice(4).map(point),card,tone*.58,n-2)
  for(const k of [-1,1]){
    const e=.0026
    const c=[ex+(hang?k*.0176:crown[0]*.006),ey+(hang?.006:k*.0176+lift),ez-.044]
    const at=(p,z)=>map(c[0]+(hang?0:p),c[1]+(hang?p:0),c[2]+z)
    const quad=hang?[at(-e,-e),at(-e,e),at(e,e),at(e,-e)]:[at(-e,-e),at(e,-e),at(e,e),at(-e,e)]
    if(k<0)quad.reverse()
    f.face(...quad,M.plain,0x1c0c06,.7)
  }
}

// A cleaned whole goose, breast uppermost on the draining tray. The same
// body can hang by the neck. The hocks follow gravity and the tail cavity
// remains open in both orientations. Dimensions include the cut shanks.
function whole(f,scale,hang,card,tone,variation,side=1) {
  const map=(x,y,z)=>hang?[x*scale,z*scale,-y*scale]:[x*scale,y*scale,z*scale]
  const profile=[
    [-.166,-.031,.014,.009],[-.155,-.021,.042,.023],[-.132,-.004,.071,.052],
    [-.096,.003,.082,.069],[-.047,.004,.088,.078],[.013,.011,.092,.079],
    [.071,.009,.087,.076],[.112,.004,.073,.066],[.139,.006,.047,.044],
    [.16,.012,.031,.027],[.178,.016,.025,.023],[.184,.017,.018,.016]
  ]
  const cuts=f.w.compact?1:2,course=sample(profile,cuts)
  const rings=course.map(([z,y,w,h],i)=>loop(cuts===1?12:22,t=>{
    const u=cos(t),v=sin(t),j=i*2/cuts
    const skin=1+.013*sin(5*t+.39*j+variation)+.009*cos(3*t-.82*j)
    const keel=.0074*Math.pow(Math.max(0,v),6)*sin(PI*i/(course.length-1))
    const bulge=.0065*sin(19*z+variation)*(1-v*v)
    const x=w*u*skin+bulge
    const b=y+h*v*skin+keel
    const split=.014*Math.max(0,1-j/6)**2*Math.max(0,1-(x/.057)**2)
    return map(x,hang?b:Math.max(-.071,b),z+split)
  }))
  surface(f,rings,card,tone)
  // The two narrow ends are recessed within a warm fold of skin.
  for(const end of [0,rings.length-1]){
    const [z,y]=course[end]
    const c=map(0,y,z+(end?-.003:.016))
    const ring=rings[end]
    for(let i=0;i<ring.length;i+=2){
      f.face(c,ring[i],ring[i+1],ring[(i+2)%ring.length],M.plain,0x8f4826,.824)
    }
  }
  // A crescent under the tail between the two thighs.
  const recess=loop(14,t=>{
    const u=.0112*cos(t)*(1+.162*sin(t+variation)),v=.0166*sin(t)
    return map(u+.003*sin(variation),.008+v,-.148+v*.51+Math.abs(u)*.124)
  })
  for(let j=0;j<recess.length;j+=2){
    const a=recess[j],b=recess[j+1],d=recess[(j+2)%recess.length],c=map(0,.007,-.154)
    f.face(c,a,b,d,M.plain,0x6a2f12,[.62,.841,.912,.928])
    const rim=p=>plus(c,times(sub(p,c),1.23))
    for(const [l,h] of [[a,b],[b,d]])f.face(l,rim(l),rim(h),h,M.wood,0x88411b,[.526,.91,.931,.76])
  }
  for(const s of [-1,1]){
    // Broad haunches ease into the exposed hock. Small pale ends are
    // visible where the skin shrinks back during cooking.
    const end=(hang?-.238:-.209)+.007*sin(variation+2.099*s)
    const outer=(hang?.112:.101)+.007*cos(variation+1.097*s)
    const offset=.0169*sin(variation+s*5.2)
    const thigh=[
      [.046*s,-.007,-.026,.021,.025],[.066*s,.002,-.054,.037,.046],
      [.079*s,.011,-.087,.043,.047],[.077*s,.013,-.126,.032,.031],
      [.092*s,.018,-.157,.024,.021],[outer*s*.975,.009+offset,end+.022,.013,.012],
      [outer*s,.023+offset,end,.013,.013],[outer*s,.023+offset,end-.005,.001,.002]
    ]
    fold(f,map,thigh,card,tone*.957,11)
    const joint=map(outer*s,.023+offset,end-.003)
    const cut=map((outer+.004)*s,.019+offset,end-.014)
    f.bar(joint,cut,.009*scale,M.wood,0x9c582e,8,.006*scale,1,.861)
    f.bar(cut,map((outer+.004)*s,.02+offset,end-.015),.004*scale,M.plain,0xb47d50,7,.004*scale,1)
    // The wing lies back on the side, its tip tucked under the haunch.
    const wing=[
      [.052*s,-.011,.104,.015,.022],[.082*s,-.011,.088,.027,.028],
      [.098*s,-.024,.058,.021,.026],[.101*s,-.035,.022,.016,.017],
      [.103*s,-.031,.009,.011,.014]
    ]
    fold(f,map,wing,card,tone*.947,10)
    fold(f,map,[
      [.103*s,-.033,.019,.012,.015],[.101*s,-.036,.003,.016,.017],
      [.096*s,-.042,-.018,.012,.013],[.081*s,-.046,-.051,.008,.009],
      [.071*s,-.037,-.078,.002,.004]],card,tone*.818,9)
    // A slim ridge of darker skin settles in the crease by the wing joint.
    fold(f,map,[[.083*s,.021,.074,.002],[.089*s,.013,.047,.004],
      [.092*s,.008,.019,.003],[.086*s,.006,-.011,.001]],card,tone*.738,6)
  }
  neckAndHead(f,map,hang,card,tone,side)
}

const wire=0xada895
// One portion chopped across the breast and laid back in order on the pan.
// Vary the rough cuts and the height of the dome along the rib cage. A narrow
// stripe of golden fat separates the lacquered skin from the paler meat.
function halfGoose(g,r,card) {
  const tray=g.child(.134,.0347,.021,.062)
  for(let j=0;j<6;j++) {
    const section=tray.child(r(-.004,.005),0,-.09+j*.0455,r(-.043,.039))
    const w=[.064,.073,.083,.085,.079,.061][j]
    const h=[.062,.071,.085,.093,.086,.064][j]
    const end=j===0?.021:r(.0176,.0204)
    const shape=loop(24,t=>{
      const u=cos(t),v=sin(t)
      return [w*u*(1+.071*sin(3*t+.116*j))-.007*v,h*(v>0?.213+.784*v:.212+.197*v)]
    })
    const crosscut=(z,k,bevel)=>shape.map(([x,y])=>[
      x*k,Math.max(.00053,(y-h*.31)*k+h*.31-bevel),
      z+y*.181+.0025*sin(x*33+j*.18)])
    const f=crosscut(-end,.931,.002),a=crosscut(-end+.003,1,0)
    const b=crosscut(end-.003,1,.001),d=crosscut(end,.938,.003)
    surface(section,[f,a,b,d].map(p=>every(section,p)),card,r(1.034,1.166),.113,.273+j*.044,.691,.107)
    for(const front of [true,false]){
      const cap=front?f:d
      const center=[0,.388*h,(front?-end:end)+h*.069]
      for(let i=0;i<24;i++){
        const x=cap[i],y=cap[(i+1)%24]
        const lean=(p,k)=>plus(center,times(sub(p,center),k))
        const l=lean(x,r(.839,.92)),u=lean(y,r(.837,.92))
        section.face(x,y,u,l,M.plain,tint(0xb27a43,r(.77,1.097)),[.87,.93,.98,.948])
        section.face(l,u,lean(u,.24),lean(l,.24),M.wood,tint(0x8d5d3e,r(.89,1.097)),[.98,.961,.844,.821],
          [.41+i*.011,.36,.013,.061])
        if(i%2===0)section.face(center,lean(x,.264),lean(y,.264),lean(cap[(i+2)%24],.264),
          M.wood,tint(0x6c4329,r(.75,1.109)),.831)
      }
    }
  }
  // A separate leg quarter and the browned tip of its hock at the near edge.
  const leg=tray.child(.011,0,-.154,-.049)
  fold(leg,(x,y,z)=>[x,y,z],[
    [-.093,.026,0,.004],[-.082,.031,.004,.016],[-.067,.032,.003,.028],
    [-.027,.041,.004,.038],[.009,.038,0,.026],[.031,.034,-.005,.016],
    [.064,.022,-.007,.01],[.08,.024,-.008,.014],[.084,.024,-.008,.004]
  ],card,1.08,12)
  leg.bar([.079,.024,-.008],[.089,.024,-.008],.011,M.plain,0x703517,8,.009,1)
  leg.bar([.089,.024,-.008],[.091,.024,-.008],.005,M.plain,0xb58b5b,7,.004,1)
}

function hook(g,x,z,filled) {
  // The crook rests on the rod, allowing for its own 2.6 mm radius.
  const p=(a,b)=>[x+a,1.585+b,z]
  const points=[p(-.018,-.01),p(-.017,.008),p(-.008,.019),p(.005,.019),p(.018,.01),
    p(.019,-.005),p(.007,-.022),p(-.011,-.04),p(-.017,-.056),p(-.011,-.067),p(.005,-.07),p(.017,-.062),p(.017,-.052)]
  // The upper hook loops over the crossbar in its transverse plane.
  for(let j=0;j<7;j++){
    const a=points[j],d=a[0]-x
    a[0]=x+d*.29
    a[2]=z+d
  }
  for(let i=0;i+1<points.length;i++)g.bar(points[i],points[i+1],.0026,M.metal,wire,5)
  // A loaded hook pierces the neck: the point shows on the far side.
  if(filled)g.bar([x+.017,1.533,z],[x+.012,1.541,z+.012],.0022,M.metal,0x98855d,5,.0012)
}

function seal(f,ring,center,rx,rz,card,light,angle=0,[cu,cv,su,sv]=[.492,.49,.403,.403]) {
  const map=p=>{
    const x=(p[0]-center[0])/rx,z=(p[2]-center[2])/rz
    const u=x*cos(angle)-z*sin(angle),v=z*cos(angle)+x*sin(angle)
    return [card+cu+su*u,cv+v*sv]
  }
  const uv=map(center)
  for(let i=0;i<ring.length;i+=2){
    const a=ring[i],b=ring[i+1],d=ring[(i+2)%ring.length]
    f.face(center,a,b,d,M.sign,lacquer,light,[...uv,...map(a),...map(b),...map(d)])
  }
}

// The beef card has the braised outside on its left half and one round
// cross-section on its right. Slices and cut ends map their outline onto it.
const crossSection=[.75,.5,.2,.4]
function slice(f,r,card,phase,slope,tone) {
  const w=r(.041,.049),d=r(.029,.034),height=r(.0032,.0047)
  const form=(factor,level)=>loop(f.w.compact?12:22,t=>{
    const p=1+.059*sin(3*t+phase)+.046*cos(t*5+phase*.69)+.024*sin(t*7)
    const x=cos(t)*w*p*factor,z=sin(t)*d*p*factor
    return [x,level+z*slope+.0017*sin(t*3+phase)+.0011*cos(t*2),z]
  })
  const bottom=form(.961,0),rim=form(1,height*.76),skin=form(.934,height)
  surface(f,[bottom,rim,skin],card,tone*.86,.03,.3,.42,.3)
  seal(f,skin,[0,height+.00055,0],w,d,card,tone,phase,crossSection)
}

// Braised shank (牛腱) keeps the spindle of a single muscle: thick in the
// middle, tapering to the tendon end, with one deep seam between bundles.
// The end nearest the slices is crosscut on the bias.
function shank(f,card,tone,phase,length=.2) {
  const k=length/.2,s=.6+.4*k,lean=sin(phase*2.3)>0?1:-1,seam=phase*1.31
  const rows=sample([[0,.035,.045,.033],[.022,.038,.049,.036],[.06,.04,.052,.038],
    [.105,.037,.047,.035],[.145,.031,.037,.029],[.172,.024,.025,.021],
    [.19,.019,.013,.012],[.198,.018,.0045,.0042],[.2,.018,.0003,.0003]]
    .map(([z,y,w,h])=>[z*k,y*s,w*s,h*s]),f.w.compact?1:2)
  const rings=rows.map(([z,y,w,h],j)=>loop(f.w.compact?10:20,t=>{
    const groove=Math.exp(-((((t-seam+11*PI)%TAU-PI)/.24)**2))
    const value=1+.07*sin(3*t+phase)+.034*sin(5*t+phase*1.7+z*31)+.018*sin(9*t+j)-.075*groove
    const x=cos(t)*w*value+.011*lean*sin(PI*z/length),b=Math.max(.0009,y+sin(t)*h*value)
    return [x,b,z+(b-.036*s)*.3]
  }))
  surface(f,rings,card,tone*.92,.012,.03,.466,.94)
  const ring=rings[0],cy=.035*s,w0=.045*s*1.13,h0=.033*s*1.13
  const center=[0,cy,(cy-.036*s)*.3-.00065]
  const inside=ring.map(p=>[p[0]*.935,cy+(p[1]-cy)*.92,p[2]-.00086])
  surface(f,[ring,inside],card,tone*.66,.012,.03,.466,.06)
  const [cu,cv,su,sv]=crossSection
  const uv=p=>{
    const x=p[0]/w0,y=(p[1]-cy)/h0,t=phase*.973
    return [card+cu+su*(x*cos(t)-y*sin(t)),cv+sv*(x*sin(t)+y*cos(t))]
  }
  for(let i=0;i<inside.length;i+=2){
    const a=inside[i],b=inside[i+1],d=inside[(i+2)%inside.length]
    f.face(center,a,b,d,M.sign,lacquer,tone,[...uv(center),...uv(a),...uv(b),...uv(d)])
  }
}

function beef(g,r,card) {
  for(let j=0;j<2;j++){
    const x=j?.118:-.1
    shank(g.child(x,.035,r(-.012,-.006),j?-.204:.138),card,r(.98,1.1),j*3+.7)
  }
  for(let row=0;row<2;row++){
    const n=row?9:11,base=row?.098:-.12
    const phase=row?4.63:.634
    const tilt=row?-.467:.279
    for(let i=0;i<n;i++){
      const z=(i-(n-1)*.5)*(row?.0136:.0124)
      const x=base+sin(tilt)*z+r(-.004,.004)
      const y=.0525+.0015*sin(i*.61+row)+.0004*i
      const h=g.child(x,y,-.084+z*cos(tilt),tilt+r(-.041,.04))
      slice(h,r,card,phase+r(-.204,.108),.456+.039*sin(i*1.749),r(.95,1.1))
    }
  }
  for(const s of [-1,1])slice(g.child(.015*s,.04+.003*s,-.153+.012*s,s*.27),r,card,
    .588+s*.48,-.116,r(.931,1.042))
}

function bean(f,r,card,tone) {
  const w=r(.037,.049),d=r(.033,.044)
  const shape=loop(16,t=>{
    const corner=u=>Math.sign(u)*Math.abs(u)**.36
    return [corner(cos(t))*r(.962,1.017),corner(sin(t))*r(.95,1.04)]
  })
  const rings=every(f,[[.91,0],[1,.004],[1,.017],[.964,.022],[.857,.024]]).map(([k,y])=>
    every(f,shape).map(([a,b])=>[a*w*k,y+.0011*sin(a*7+b*3.3),b*d*k]))
  surface(f,rings,card,tone*.754,.041,.185,.918,.332)
  seal(f,rings.at(-1),[0,.025,0],w,d,card,tone)
}

function beanTray(g,r,card) {
  // Thin pressed slabs carry a wrinkled edge and a softer centre.
  for(let j=0;j<3;j++)for(let k=0;k<4;k++){
    const x=(k-1.5)*.114+r(-.005,.006),z=(j-1)*.103+r(-.009,.009)
    const n=1+Math.floor(r(0,j===1?3.95:2.89))
    for(let level=0;level<n;level++){
      const f=g.child(x+level*r(-.003,.003),.035+level*.023,z+r(-.005,.005),r(-.216,.276))
      bean(f,r,card,r(.904,1.132))
    }
  }
}

function tray(f,pan,x,z,w,d,level=.912) {
  const g=f.child(x,level-.001,z)
  const curve=(y,w,d,rad)=>{
    const p=[]
    for(let j=0;j<4;j++)for(let k=0;k<=4;k++){
      const t=j*PI/2+k*PI/8
      p.push([(j===0||j===3?1:-1)*(w/2-rad)+rad*cos(t),y,
        (j<2?1:-1)*(d/2-rad)+rad*sin(t)])
    }
    return p
  }
  const rims=[[.001,.035],[.007,.023],[.047,.009],[.049,.001],[.046,0],[.043,.003]]
    .map(([y,a])=>curve(y,w-2*a,d-2*a,.021-a*.257))
  for(let j=1;j<rims.length;j++)for(let i=0;i<20;i++){
    const k=(i+1)%20,l=rims[j-1],h=rims[j]
    g.face(l[i],l[k],h[k],h[i],M.metal,j===3?0xd6caaa:0x989584,[.661,.734,1,.915])
  }
  // Rolled pan and shallow liquor, with the reflected lip visible around it.
  const base=curve(.033,w-.018,d-.018,.018)
  const bath=curve(.034,w-.033,d-.033,.016)
  const center=[0,.034,0]
  const uv=p=>[pan+.5+p[0]*.994/(w-.032),.5+p[2]*.994/(d-.032)]
  for(let i=0;i<20;i++){
    const a=base[i],b=base[(i+1)%20],c=bath[(i+1)%20],e=bath[i]
    g.face(a,b,c,e,M.metal,0x8f856d,.87)
    if(i%2===0){
      const tip=bath[(i+2)%20]
      g.face(center,e,c,tip,M.sign,0xffffff,[.831,.96,.947,.951],[...uv(center),...uv(e),...uv(c),...uv(tip)])
    }
  }
  drippings(g,w,d,level)
  return g
}

function drippings(g,w,d,level) {
  const random=rng((g.x*1541+g.z*27101+level*7361)|0)
  // Dark star anise, a few pieces of dried chilli and loose seeds.
  for(let j=0;j<5;j++){
    const x=random(-.403,.395)*w,z=(j%2?1:-1)*d*random(.27,.376)
    const t=g.child(x,.0349,z,random(0,TAU))
    if(j<2){
      for(let i=0;i<7;i++){
        const h=t.child(0,0,0,i*TAU/7)
        h.face([0,.001,0],[.006,.003,-.003],[.014,.001,0],[.006,.004,.003],M.wood,0x4e1d0c)
        h.face([0,.001,0],[.004,.004,0],[.014,.001,0],[.006,.004,.003],M.plain,0x8c4e21)
      }
    }else{
      t.bar([-.012,.003,-.004],[.002,.004,0],.003,M.plain,0x912212,6,.004,1)
      t.bar([.002,.004,0],[.013,.004,-.001],.004,M.plain,0xa53b12,6,.001,1)
    }
  }
}

function wingTray(g,r,card) {
  const map=(x,y,z)=>[x,y,z]
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.078
    const g0=g.child(x,.035,.004,r(-.16,.318))
    const tone=r(.84,1.02)
    // Round drumette, a flat two-boned middle joint and the tip folded back.
    fold(g0,map,[
      [-.022,.024,.072,.007,.007],[-.017,.027,.054,.022,.02],[-.012,.032,.031,.027,.024],
      [0,.028,.012,.02,.017],[.009,.024,-.007,.024,.012],[.011,.021,-.029,.026,.011],
      [.009,.017,-.054,.022,.01],[.003,.018,-.065,.004,.003]],card,tone,9)
    fold(g0,map,[[.006,.019,-.059,.008,.006],[.021,.018,-.044,.012,.008],
      [.029,.026,-.013,.011,.007],[.042,.03,.016,.007,.005],[.039,.032,.05,.002,.002]],card,tone*.863,7)
  }
}

function spareMeat(g,card) {
  for(let j=0;j<3;j++)shank(g.child(.166*(j-1),.035,-.075,[.124,.023,-.177][j]),
    card, [.984,1.084,1.038][j],j*2.117,.16)
}

export function counterFood(g) {
  const r=rng(182693),cards=deliSwatches(g)
  const goose=tray(g,cards.pan,-.61,-.174,.564,.442)
  const meat=tray(g,cards.pan,0,-.174,.561,.442)
  const beanCakes=tray(g,cards.pan,.61,-.174,.553,.442)
  for(const [x,full] of [[-.736,true],[-.401,true],[-.063,false],[-.009,false],[.356,false],[.807,false]]){
    hook(g,x,.126,full)
    if(full){
      // The top of the neck sits in the hook's lower curl.
      const scale=x<-.6?1:.955
      whole(g.child(x,1.528-.29*scale,.126,x<-.6?-.289:1.093),scale,true,cards.goose,
        x<-.6?1.082:.969,x*10.1,x<-.6?1:-1)
    }
  }
  const scale=.912
  whole(goose.child(-.127,.034+.071*scale,.011,-.118),scale,false,cards.goose,1.096,-.911,1)
  halfGoose(goose,rng(8740),cards.goose)
  beef(meat,r,cards.beef)
  beanTray(beanCakes,r,cards.bean)
  const stock=tray(g,cards.pan,.047,.145,.524,.206,1.186)
  const wings=tray(g,cards.pan,.612,.145,.539,.206,1.186)
  spareMeat(stock,cards.beef)
  wingTray(wings,r,cards.goose)
}
