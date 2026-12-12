import { M, PI, TAU, cos, sin, sqrt, mix, tint, clamp, rng, unit } from './math.js'
import { beerPrint } from './beerLabels.js'
import { bottleWear } from './beerWear.js'

const glass=M.bottle??M.glass
// Radius and height below are fractions of the available shelf envelope.
// Each bottle has its own mould. Meridians give height, radius, then light
// transmitted through the extra glass at the heel, shoulder and finish.
const moulds={
  cq:{
    size:[.928,.867],drink:0xe0a133,refill:0x737967,rim:0xb5b8a6,metal:0xc49746,
    body:[.104,.376,2.87],back:[.122,.401,1.83],neck:[.688,.928],
    profile:[
      [0,.781,.38],[.004,.893,.81],[.015,.965,1.06],[.024,.984,.49],
      [.033,.983,1.12],[.042,.975,.65],[.052,.972,.94],[.069,.968,1.06],
      [.366,.887,.98],[.395,.886,1],[.515,.923,1.05],
      [.566,.923,.95],[.588,.898,.84],[.607,.839,.97],
      [.623,.749,1.09],[.635,.655,.87],[.65,.611,.92],
      [.68,.591,1.07],[.926,.363,.96],[.939,.363,1.01]
    ],
    coarse:[0,2,4,7,9,11,13,15,17,18,19]
  },
  snow:{
    size:[.911,.943],drink:0xd8bb56,refill:0x778276,rim:0xa8bdae,metal:0xb6baba,
    body:[.108,.524,2.43],back:[.114,.424,1.98],neck:[.746,.938],
    profile:[
      [0,.807,.45],[.006,.891,.72],[.016,.955,1.23],[.032,.979,.62],
      [.042,.981,.86],[.046,.978,1.13],[.056,.971,.79],[.074,.964,.92],
      [.525,.96,1],[.545,.971,1.04],[.569,.973,1.03],[.593,.956,1],
      [.615,.883,.96],[.634,.779,.89],[.65,.654,.97],
      [.664,.558,1.12],[.68,.518,.9],[.702,.493,.83],
      [.746,.474,1.13],[.924,.359,.98],[.94,.357,.9]
    ],
    coarse:[0,2,4,7,9,11,13,15,17,18,20]
  },
  tsingtao:{
    size:[1,1],drink:0x296427,refill:0x2f5d2f,rim:0x44793a,metal:0xbd8b33,
    body:[.125,.508,2.65],back:[.137,.438,2.21],neck:[.709,.931],
    profile:[
      [0,.762,.49],[.006,.854,.73],[.017,.935,1.06],[.031,.969,.88],
      [.043,.981,.53],[.048,.98,.88],[.057,.969,.62],[.064,.972,.95],
      [.077,.968,1.06],[.513,.969,1],[.534,.975,.99],[.551,.973,1.07],
      [.576,.936,1.04],[.594,.871,1.02],[.621,.747,1.04],[.65,.62,1.06],
      [.671,.563,.89],[.703,.535,1.04],[.752,.498,1.08],
      [.923,.371,.95],[.939,.365,.93]
    ],
    coarse:[0,2,4,8,10,12,14,16,17,19,20]
  }
}

function bottleSurface(f,r,h,profile,n){
  const step=TAU/n,mid=cos(PI/n)
  function radius(y){
    let j=1
    while(j<profile.length-1&&profile[j][0]<y)j++
    const [a,b]=profile[j-1],[c,d]=profile[j]
    return mix(b,d,clamp((y-a)/(c-a)))
  }
  // Match the polygon, including the valley between two ribs. This keeps
  // foil, lettering and condensation on the glass at both detail levels.
  function facet(t,y){
    return radius(y)*mid/cos(t-(Math.floor(t/step)+.5)*step)
  }
  function point(t,y,d,shade=1,slope=0,lean=0,u=t/TAU,v=y){
    const a=sin(t),b=cos(t),q=r*d
    const p=f.at(a*q,y*h,-b*q)
    const normal=f.dir(unit([a+b*lean,slope,a*lean-b]))
    return [p,normal,u,v,shade]
  }
  function quad(a,b,c,d,material,color){
    f.w.emit(a[0],b[0],c[0],d[0],material,color,
      [a[4],b[4],c[4],d[4]],[a[2],a[3],b[2],b[3],c[2],c[3],d[2],d[3]],
      [a[1],b[1],c[1],d[1]])
  }
  function strip(prev,row,material,color){
    for(let i=1;i<row.length;i++)quad(prev[i-1],prev[i],row[i],row[i-1],material,color)
  }
  function ring(make,count=n){
    const row=[]
    for(let i=0;i<=count;i++)row.push(make(i*TAU/count,i))
    return row
  }
  return {f,n,r,h,profile,step,point,quad,strip,ring,facet}
}

function blown(s,model,open,near,rand){
  const {r,h,point,strip,ring,profile}=s
  const liquidLine=open?rand(.414,.626):.915
  const shell=profile.slice()
  // Meniscus in a partially emptied bottle. Its width and refraction differ
  // from the denser crown seat. Sealed bottles are filled up to the neck.
  if(near){
    const at=shell.findIndex(p=>p[0]>liquidLine)
    const [y0,r0]=shell[at-1],[y1,r1]=shell[at]
    if(y1-y0>.022){
      const y=clamp(liquidLine,y0+.007,y1-.007)
      const line=(y1-y0)
      shell.splice(at,0,[y-.004,mix(r0,r1,(y-.004-y0)/line),.86],
        [y,mix(r0,r1,(y-y0)/line),1.17],[y+.003,mix(r0,r1,(y+.003-y0)/line),.76])
    }
  }
  const neck=near?
    [[.948,.411,.69],[.954,.423,1.09],[.962,.388,.91],[.967,.37,.76],[.974,.387,1.16]]:
    [[.954,.41,1],[.968,.366,.87]]
  shell.push(...neck)
  if(open)shell.push(...(near?
    [[.979,.402,.86],[.99,.405,1.08],[.997,.387,1.27],[1,.365,1.08]]:
    [[.976,.4,1],[.998,.39,1.05]]))
  let previous
  for(let j=0;j<shell.length;j++){
    const [y,d,shade]=shell[j],a=shell[Math.max(0,j-1)],b=shell[Math.min(j+1,shell.length-1)]
    const slope=(a[1]-b[1])*r/((b[0]-a[0])*h)
    const row=ring(t=>point(t,y,d,shade,slope))
    const color=y<=liquidLine+.001?model.drink:y>.926?model.rim:model.refill
    if(previous)strip(previous,row,glass,color)
    previous=row
  }
  if(!open)return liquidLine
  const inner=ring(t=>point(t,near?.998:.996,.279,1.11,3.2))
  const deep=ring(t=>point(t,.958,.267,.4,.2))
  for(const p of deep)p[1]=p[1].map(x=>-x)
  strip(previous,inner,glass,tint(model.rim,1.15))
  strip(inner,deep,glass,tint(model.rim,.45))
  disk(s,.958,.268,M.plain,0x171e16)
  if(near){
    // The residual head adheres to the inside of the glass as a broken line.
    const film=(t,j)=>{
      const y=liquidLine+.0007*sin(7*t+.1)+j*(.0016+.00072*cos(t*11)+.00047*sin(t*6))
      return point(t,y,s.facet(t,y)+.003,j?.89:.63,.3)
    }
    strip(ring(t=>film(t,0)),ring(t=>film(t,1)),M.plain,0xe7d7a5)
  }
  return liquidLine
}

function disk(s,y,d,material,color,uv){
  const {f,r,h,n,quad}=s,up=[0,1,0]
  const [x,z,w,l]=uv||[0,0,1,1]
  const sample=(u,v)=>[f.at(u*d*r,y*h,v*d*r),up,x+w*(.5+u*.5),z+l*(.5+v*.5),1]
  // The symmetric strips fill a disc without a central seam through the ink.
  for(let i=0;i<n/2;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    quad(sample(-sin(a),-cos(a)),sample(sin(a),-cos(a)),sample(sin(b),-cos(b)),sample(-sin(b),-cos(b)),material,color)
  }
}

function crown(s,model,near,print,rand){
  const {n,ring,strip,point}=s,teeth=near?42:n
  const paint=tint(model.metal,rand(.94,1.02))
  const ridges=near?
    [[.969,.426,.57,.043],[.974,.429,.89,.041],[.987,.404,.76,.021],
      [.995,.389,1.16,.008],[1,.349,1,0]]:
    [[.965,.443,.65,0],[.99,.422,1,0],[1,.351,1.1,0]]
  let previous
  for(const [y,d,light,tooth] of ridges){
    const row=ring((t,i)=>{
      const peak=i%2===1
      const slope=y>.997?2.8:y>.99?.72:.12
      return point(t,y+(peak?tooth*.038:0),d+(peak?tooth:0),light*(peak?1:.78),slope,peak?.15:-.12)
    },teeth)
    if(previous)strip(previous,row,M.metal,paint)
    previous=row
  }
  disk(s,1,.351,print?M.sign:M.metal,paint,print?.lid)
}

function wrap(s,part,window,profile,offset,tilt,near,rand,capsule=false){
  const {facet,step,r,h,point,strip}=s
  const [start,top,width=TAU]=profile
  const neck=part==='neck',length=top-start
  const bottom=start+rand(-.0027,.0027)
  const left=offset-width/2
  const cuts=[0,1]
  for(let i=Math.ceil(left/step);i*step<left+width;i++)cuts.push((i*step-left)/width)
  if(near&&!neck)cuts.push(...(capsule?[.003,.012,.036,.964,.988,.997]:[.012,.988]))
  cuts.sort((a,b)=>a-b)
  const columns=cuts.filter((u,i)=>i===0||u-cuts[i-1]>.0001)
  const [x,y,w,l]=window??[0,0,1,1]
  const color=part==='neck'?0xc3a65e:0xeddfc2
  const samples=[]
  for(const u of columns){
    const t=left+width*u
    const edge=Math.abs(2*u-1)
    const cut=capsule?.305*(1-sqrt(Math.max(0,1-edge*edge))):
      neck?0:Math.max(0,edge-.963)*.41
    const skew=neck?tilt*sin(t):tilt*(u-.5)
    const lift=near&&!neck?.005*Math.max(0,edge*14-13):0
    function printed(v,lip){
      const j=bottom+length*v+skew
      const m=(facet(t,j-.001)-facet(t,j+.001))*r/(.002*h)
      return point(t,j,facet(t,j)+(lip?.002:.008+lift),lip?.51:.994,
        lip?-.78:m,0,x+w*u,y+l*v)
    }
    samples.push([printed(cut,false),printed(1-cut,false),near?printed(cut,true):null])
  }
  const base=samples.map(a=>a[0])
  strip(base,samples.map(a=>a[1]),window?M.sign:M.plain,color)
  if(near)strip(samples.map(a=>a[2]),base,M.plain,0xb39a64)
  const speck=rng(rand(1,2147483647))
  if(!near)return
  // Chips vary between individual returns. Keep the substrate underneath
  // the artwork and show just its fibres where the ink rubbed away.
  const n=speck(1,neck?4:8)
  for(let i=0;i<n;i++){
    const u=speck(.076,.924),t=left+width*u,span=speck(.004,.031)
    const cut=capsule?.305*(1-sqrt(1-(2*u-1)**2)):0
    const margin=speck(.016,.046)
    const edge=speck()>.5?1-cut-margin:cut+margin
    const j=bottom+length*edge+(neck?tilt*sin(t):tilt*(u-.5))
    const end=j+speck(-.0027,.0027),line=speck(.00042,.0014)
    const nick=(angle,v)=>point(angle,v,facet(angle,v)+.01,.77)
    s.quad(nick(t,j),nick(t+span,end),nick(t+span*.8,end+line),
      nick(t-span*.12,j+line*.8),M.plain,speck()>.5?0xded7bd:0xb7a180)
  }
}

/**
 * Bottle base on the origin of f, principal label towards local -z.
 * r/h bound the largest (600 mL) bottle. All three prints use one atlas.
 */
export function beerBottle(f,brand,open,r,h,signs,near=true){
  const model=moulds[brand]
  const seed=(Math.round(f.x*1000)*73856093)^(Math.round(f.z*1000)*19349663)^(Math.round(f.y*1000)*83492791)
  const rand=rng(seed)
  const profile=near?model.profile:model.coarse.map(i=>model.profile[i])
  const s=bottleSurface(f,r*model.size[0],h*model.size[1],profile,near?28:14)
  const print=beerPrint(f,brand,signs)
  const yaw=rand(-.044,.044),tilt=rand(-.005,.005)
  const fill=blown(s,model,open,near,rand)
  // Dark contact below the rounded heel and raised punt.
  disk(s,0,model.profile[0][1],M.plain,0x211b11)
  const footEdge=s.ring(t=>s.point(t,.00082,.946,1.04,12))
  const footInside=s.ring(t=>s.point(t,.00082,.767,.47,12))
  s.strip(footInside,footEdge,M.plain,0x493325)
  if(!open)crown(s,model,near,print,rand)
  wrap(s,'body',print?.body,model.body,yaw,tilt,near,rand,brand==='tsingtao')
  wrap(s,'back',print?.back,model.back,PI+rand(-.052,.052),rand(-.006,.006),near,rand)
  wrap(s,'neck',print?.neck,model.neck,yaw+rand(-.059,.059),tilt*.34,near,rand)
  if(near)bottleWear(s,brand,model,rand,fill)
}
