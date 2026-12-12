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

// Tilt each section into the direction of the next cap and transport its
// major axis along the curve. This keeps the skin closed at each bend.
function fold(f,map,control,texture,tone,n=9){
  const rows=sample(control,2)
  let axis=[0,1,0]
  const rings=rows.map((line,i)=>{
    const tangent=unit(sub(rows[i+1]||line,rows[i-1]||line))
    const across=unit(cross(axis,tangent))
    axis=cross(tangent,across)
    return loop(n,t=>{
      const w=cos(t)*Math.max(line[3],.00018),h=sin(t)*Math.max(line[4]??line[3],.00018)
      const pos=plus(line,plus(times(across,w),times(axis,h)))
      return map(...pos)
    })
  })
  surface(f,rings,texture,tone,.18,.21,.53,.52)
}

// A cleaned whole goose, breast uppermost on the draining tray. The same
// body can hang by the neck. The hocks follow gravity and the tail cavity
// remains open in both orientations. Dimensions include the cut shanks.
function whole(f,scale,hang,card,tone,variation) {
  const map=(x,y,z)=>hang?[x*scale,z*scale,-y*scale]:[x*scale,y*scale,z*scale]
  const profile=[
    [-.166,-.031,.014,.009],[-.155,-.021,.042,.023],[-.132,-.004,.071,.052],
    [-.096,.003,.082,.069],[-.047,.004,.088,.078],[.013,.011,.092,.079],
    [.071,.009,.087,.076],[.112,.004,.073,.066],[.139,.006,.047,.044],
    [.16,.012,.031,.027],[.178,.016,.025,.023],[.184,.017,.018,.016]
  ]
  const course=sample(profile,2)
  const rings=course.map(([z,y,w,h],j)=>loop(22,t=>{
    const u=cos(t),v=sin(t)
    const skin=1+.013*sin(5*t+.39*j+variation)+.009*cos(3*t-.82*j)
    const keel=.0074*Math.pow(Math.max(0,v),6)*sin(PI*j/(course.length-1))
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
    const u=.0152*cos(t)*(1+.162*sin(t+variation)),v=.0234*sin(t)
    return map(u+.003*sin(variation),.008+v,-.148+v*.51+Math.abs(u)*.124)
  })
  for(let j=0;j<recess.length;j+=2){
    const a=recess[j],b=recess[j+1],d=recess[(j+2)%recess.length],c=map(0,.007,-.154)
    f.face(c,a,b,d,M.plain,0x5b250e,[.45,.841,.912,.928])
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
}

const wire=0xada895
// One portion chopped across the breast and laid back in order on the pan.
// Vary the rough cuts and the height of the dome along the rib cage. A narrow
// stripe of golden fat separates the lacquered skin from the paler meat.
function halfGoose(g,r,card) {
  const tray=g.child(.109,.0347,.021,.062)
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
    surface(section,[f,a,b,d],card,r(1.034,1.166),.113,.273+j*.044,.691,.107)
    for(const front of [true,false]){
      const cap=front?f:d
      const center=[0,.388*h,(front?-end:end)+h*.069]
      for(let i=0;i<24;i++){
        const x=cap[i],y=cap[(i+1)%24]
        const lean=(p,k)=>plus(center,times(sub(p,center),k))
        const l=lean(x,r(.839,.92)),u=lean(y,r(.837,.92))
        section.face(x,y,u,l,M.plain,tint(0xe0ac72,r(.77,1.097)),[.87,.93,.98,.948])
        section.face(l,u,lean(u,.24),lean(l,.24),M.wood,tint(0xc78c6b,r(.89,1.097)),[.98,.961,.844,.821],
          [.41+i*.011,.36,.013,.061])
        if(i%2===0)section.face(center,lean(x,.264),lean(y,.264),lean(cap[(i+2)%24],.264),
          M.wood,tint(0x8b5a3b,r(.75,1.109)),.831)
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
  if(filled){
    for(const s of [-1,1]){
      g.bar([x,1.526,z],[x+s*.013,1.492,z-.012],.0023,M.metal,0x98855d,6)
      g.bar([x+s*.013,1.492,z-.012],[x+s*.011,1.462,z-.016],.0026,M.metal,wire,6)
    }
  }
}

function seal(f,ring,center,rx,rz,card,light,angle=0) {
  const map=p=>{
    const x=(p[0]-center[0])/rx,z=(p[2]-center[2])/rz
    const u=x*cos(angle)-z*sin(angle),v=z*cos(angle)+x*sin(angle)
    return [card+.492+.403*u,.49+v*.403]
  }
  const uv=map(center)
  for(let i=0;i<ring.length;i+=2){
    const a=ring[i],b=ring[i+1],d=ring[(i+2)%ring.length]
    f.face(center,a,b,d,M.sign,lacquer,light,[...uv,...map(a),...map(b),...map(d)])
  }
}

function slice(f,r,card,phase,slope,tone) {
  const w=r(.052,.066),d=r(.037,.042),height=r(.0044,.0066)
  const form=(factor,level)=>loop(22,t=>{
    const p=1+.059*sin(3*t+phase)+.046*cos(t*5+phase*.69)+.024*sin(t*7)
    const x=cos(t)*w*p*factor,z=sin(t)*d*p*factor
    return [x,level+z*slope+.0017*sin(t*3+phase)+.0011*cos(t*2),z]
  })
  const bottom=form(.961,0),rim=form(1,height*.76),skin=form(.934,height)
  surface(f,[bottom,rim,skin],card,tone*.62,.21,.28,.57,.287)
  seal(f,skin,[0,height+.00055,0],w,d,card,tone,phase)
}

// Braised shank, crosscut on the bias. The tendon on the exposed face runs
// through the sliced pieces beside it. The darker meat tapers at the far end.
function shank(f,card,tone,phase) {
  const rows=sample([[0,.048,.077,.043],[.013,.05,.079,.046],[.056,.054,.084,.051],
    [.092,.053,.077,.052],[.134,.042,.062,.041],[.161,.035,.045,.03],
    [.177,.036,.018,.014],[.178,.036,.0003,.0003]],2)
  const rings=rows.map(([z,y,w,h])=>loop(18,t=>{
    const value=1+.059*sin(3*t+phase)+.023*sin(7*t)
    const x=cos(t)*w*value,b=Math.max(.0009,y+sin(t)*h*value)
    return [x,b,z+(b-.05)*.328]
  }))
  surface(f,rings,card,tone*.613,.046,.024,.888,.829)
  const ring=rings[0]
  const center=[0,.048,-.00065],inside=ring.map(p=>[p[0]*.932,.048+(p[1]-.048)*.917,p[2]-.00086])
  surface(f,[ring,inside],card,tone*.758,.124,.037,.721,.193)
  const uv=p=>{
    const x=p[0]*3.941,y=(p[1]-.048)*6.68
    const t=phase*.973
    return [card+.493+x*cos(t)-y*sin(t),.489+x*sin(t)+y*cos(t)]
  }
  for(let i=0;i<inside.length;i+=2){
    const a=inside[i],b=inside[i+1],d=inside[(i+2)%inside.length]
    f.face(center,a,b,d,M.sign,lacquer,tone,[...uv(center),...uv(a),...uv(b),...uv(d)])
  }
}

function beef(g,r,card) {
  for(let j=0;j<2;j++){
    const x=j?.122:-.103
    shank(g.child(x,.035,r(.008,.013),j?-.204:.138),card,r(1.05,1.2),j*3+.7)
  }
  for(let row=0;row<2;row++){
    const n=row?8:10,base=row?.101:-.124
    const phase=row?4.63:.634
    const tilt=row?-.467:.279
    for(let i=0;i<n;i++){
      const z=(i-(n-1)*.5)*(row?.0173:.0154)
      const x=base+sin(tilt)*z+r(-.0048,.0048)
      const y=.0563+.0018*sin(i*.61+row)+.00043*i
      const h=g.child(x,y,-.082+z*cos(tilt),tilt+r(-.041,.04))
      slice(h,r,card,phase+r(-.204,.108),.456+.039*sin(i*1.749),r(.969,1.143))
    }
  }
  for(const s of [-1,1])slice(g.child(.015*s,.043+.003*s,-.149+.012*s,s*.27),r,card,
    .588+s*.48,-.116,r(.931,1.042))
}

function bean(f,r,card,tone) {
  const w=r(.037,.049),d=r(.033,.044)
  const shape=loop(16,t=>{
    const corner=u=>Math.sign(u)*Math.abs(u)**.36
    return [corner(cos(t))*r(.962,1.017),corner(sin(t))*r(.95,1.04)]
  })
  const rings=[[.91,0],[1,.004],[1,.017],[.964,.022],[.857,.024]].map(([k,y])=>
    shape.map(([a,b])=>[a*w*k,y+.0011*sin(a*7+b*3.3),b*d*k]))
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
    const tone=r(.917,1.164)
    fold(g0,map,[
      [-.022,.024,.072,.007],[-.017,.027,.054,.022],[-.012,.032,.031,.03],
      [.009,.026,-.007,.019],[.011,.022,-.029,.016],[.009,.017,-.054,.012],
      [.003,.019,-.065,.003]],card,tone,9)
    fold(g0,map,[[.006,.019,-.059,.008],[.021,.018,-.044,.012],
      [.029,.03,-.013,.011],[.042,.034,.016,.007],[.039,.036,.05,.002]],card,tone*.863,7)
  }
}

function spareMeat(g,card) {
  for(let j=0;j<3;j++)shank(g.child(.166*(j-1),.035,-.077,[.124,.023,-.177][j]),
    card, [.984,1.124,1.038][j],j*2.117)
}

export function counterFood(g) {
  const r=rng(182693),cards=deliSwatches(g)
  const goose=tray(g,cards.pan,-.61,-.174,.564,.442)
  const meat=tray(g,cards.pan,0,-.174,.561,.442)
  const beanCakes=tray(g,cards.pan,.61,-.174,.553,.442)
  for(const [x,full] of [[-.736,true],[-.401,true],[-.063,false],[-.009,false],[.356,false],[.807,false]]){
    hook(g,x,.126,full)
    if(full){
      const scale=x<-.6?1.061:.981
      whole(g.child(x,1.513-.184*scale,.126,x<-.6?-.289:1.093),scale,true,cards.goose,
        x<-.6?1.082:.969,x*10.1)
    }
  }
  const scale=.912
  whole(goose.child(-.127,.034+.071*scale,.011,-.118),scale,false,cards.goose,1.096,-.911)
  halfGoose(goose,rng(8740),cards.goose)
  beef(meat,r,cards.beef)
  beanTray(beanCakes,r,cards.bean)
  const stock=tray(g,cards.pan,.047,.145,.524,.206,1.186)
  const wings=tray(g,cards.pan,.612,.145,.539,.206,1.186)
  spareMeat(stock,cards.beef)
  wingTray(wings,r,cards.goose)
}
