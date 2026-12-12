import { M, rng, clamp, min, max, floor, sin, cos, tint, smooth, mix, scales, abs, stride } from './math.js'

// Same local frame as home(). All draws use a private seed. The horizontal
// bands of the existing brick or tile atlas continue across the damp areas.
export function wornPlaster(f,width,seed,material,base,u,v,streetSide) {
  const r=rng(seed^0x2b74e391),scale=scales[material]
  // A thin area of darkened wall at the foot, diffuse staining up to the
  // salt line and scattered vertical streaks where rain collects on a joint.
  const n=Math.ceil(width/(streetSide?.195:.736))
  const phase=r(0,6.283),splash=r(.53,.97)*(streetSide?1.17:.91)
  const residual=material===M.tile?.57:material===M.plank?.67:1
  function column(k) {
    const x=width*(k/n-.5)
    const wet=clamp(splash+.127*sin(phase+x*3.1)+r(-.11,.13),.475,1.29)
    const drain=1-smooth(.031,.446,abs(width*.5-.147-x))
    const seam=1-smooth(.021,.322,width*.5-abs(x))
    const streak=r(.027,.13)+drain*.316+seam*.139
    const bloom=r(.012,.115)
    const heights=streetSide?[-.04,wet*.66,wet*.91,wet,wet+.164,2.36,3.22]:[-.04,.37,wet+.066,1.59,3.22]
    return heights.map(y=>{
      const damp=1-smooth(wet-.33,wet+.17,y)
      const run=streak*(.59+.41*cos(y*2.37+phase))
      const beam=.19*smooth(2.72,3.22,y)
      const lit=mix(.729,.986,smooth(-.1,2.64,y))
      const salt=bloom*(1-smooth(.011,.098,abs(y-wet)))
      return {p:[x,y,0],shade:max(.191,lit*(1-beam)*(1-residual*(damp*.571+run))+salt),
        moss:damp*(.064+run*.173)*residual}
    })
  }
  let a=column(0)
  for(let k=0;k<n;k++){
    const b=column(k+1)
    for(let i=1;i<a.length;i++) {
      const q=[a[i-1],b[i-1],b[i],a[i]]
      veneer(f,q.map(k=>k.p),material,base,q.map(k=>k.shade),u+.5*width/scale,v,q.map(k=>k.moss))
    }
    a=b
  }
}

// Standalone surface pass. Width is centred around x=0 and height starts at
// paving level, positive y up. Everything stays within 100 mm of the wall.
export function wallWeather(f,width,height,seed=91,style={}) {
  if(!(width>=.4&&height>=.6))return
  const r=rng(seed^0x5c7f14a)
  const {material=M.render,base=0xb0a78e,front,open,shop,levels=1,levelH=2.83}=style
  const soffit=min(3.172,height-.052)
  const plaster=material===M.render||material===M.peel||material===M.concrete
  const sided=material===M.brick||material===M.block
  const timber=material===M.plank||material===M.wood
  const edge=width*.5
  // A continuous tear starts just below a blocked downpipe or slab.
  const leak=edge-min(.227,width*.21)
  const area=width>1.69&&height>1.292
  f.w.detail(1,()=>{
    if(!open){
      run(f,r,leak,soffit,min(width*.29,.366),min(soffit*.81,r(.87,2.78)),style)
      if(!front&&width>.88) {
        run(f,r,-edge*.53,soffit,min(.729,width*.371),r(.21,.74)*soffit,style,-.002)
      }
    }
    if(levels>1) {
      const drip=r(-.22,.22)*width
      for(let j=1;j<levels;j++){
        const line=3.22+(j-1)*levelH
        const x=j%2?drip:leak
        run(f,r,x,line+.621,j%2?.59:.301,r(.273,.61),style)
        if(!front&&r()<.79)run(f,r,leak,line+levelH-.04,.381,r(1.24,2.53),style)
      }
    }
  })
  if(open)return
  f.w.detail(2,()=>{
    if(!area){
      chips(f,r,0,height*.54,width*.53,height*.47,6,base)
      return
    }
    if(!front&&!timber&&!style.levels)tide(f,r,width,soffit,style)
    if(material===M.tile){
      tileLoss(f,r,width,soffit,style)
    }else if(!front&&sided){
      masonryWear(f,r,width,soffit,style)
    }else if(!front&&plaster) {
      const left=-width*.247,center=r(.43,.61)*soffit
      const size=min(width*.39,r(.59,1.36))
      const tall=min(soffit*.47,r(.365,.825))
      spall(f,r,left,center,size,tall,true,base)
      chips(f,r,left,center,size*1.054,tall*1.27,24,base)
      const x=width*.293,y=min(.54,soffit*.31)
      const d=min(.383,width*.157)
      if(r()<.53)spall(f,r,x,y,d,min(.344,y*.827),false,base)
      chips(f,r,x,y,d*1.27,.35,11,base)
      if(soffit>2.31)crack(f,r,-width*.181,soffit-.066,min(.98,soffit-center-.17),-.18)
    }else if(front&&(plaster||sided)) {
      // The window bay and gate mask the central part of the end elevation.
      // Keep the shell flush and concentrate damage along the two jambs.
      const side=r()<.4?1:-1,span=min(width*.149,.63)
      const x=side*(edge-.64*span),h=r(.49,.61)
      if(!shop&&plaster&&r()<.67)spall(f,r,x,h,span,.277,true,base)
      chips(f,r,x,h,span*.882,.367,7,base)
      if(!shop&&r()<.64)crack(f,r,-edge*.71,soffit-.073,.816,.18)
    }else if(timber) {
      // Water raises the grain and flakes off old varnish at the bottom.
      for(let i=0;i<(front?7:22);i++){
        const x=r(.021-edge,edge-.021),y=front?r(.309,.61):r(.31,soffit-.23)
        const w=r(.003,.015),len=min(r(.04,.258),soffit-y-.024)
        veneer(f,[[x-w,y,-.004],[x+w,y+.036,-.005],[x+w*.18,y+len,-.004],[x-w*.54,y+len*.93,-.004]],
          M.wood,tint(base,r(.49,1.59)),[.66,.82,.99,.91])
      }
    }
    if(!front&&!style.upper&&width>2.17&&height>1.54&&(material===M.brick||r()<.889)){
      service(f,r,width,height,style)
    }
  })
}

const pick=(r,list)=>list[floor(r(0,list.length))]
const masonry=[0x97654e,0x925d42,0x784a36,0xac795b,0x744732,0x855039]
const grey=[0x776b5a,0x695f50,0x796b5a,0x8d7d6a]
const lime=[0xaeaa92,0xafa28a,0x99927d,0xb4ab96]
const oxide=[0x654331,0x73462c,0x492917,0x955b3d]

// The existing world emitter accepts rectangular UVs. Pin the four corners of
// a jagged surface to the original wall atlas, so that a wet patch continues
// the underlying brick courses, plaster fissures or bathroom tile pattern.
function veneer(f,points,m,color,light,u=0,v=0,moss) {
  const [a,b,c,d]=points.map(p=>f.at(...p)),w=f.w
  const cell=w.cell(.5*(a[0]+c[0]),.5*(a[2]+c[2])),start=cell.n
  w.emit(a,b,c,d,m,color,light,[0,0,1,1])
  const k=scales[m]
  for(let i=0;i<4;i++){
    const at=start+i*stride+6
    cell.buffer[at]=u+points[i][0]/k
    cell.buffer[at+1]=v+points[i][1]/k
    if(moss) {
      cell.buffer[at+3]*=1-moss[i]*1.27
      cell.buffer[at+4]*=1-moss[i]*.38
      cell.buffer[at+5]*=1-moss[i]*.82
    }
  }
}

// Lost lime coat. Courses alternate a half brick, with small setbacks and a
// thin dark line where the old mortar runs behind the remaining render.
function spall(f,r,x,y,width,height,expose,wall) {
  const rows=max(3,Math.round(height/r(.069,.079)))
  const dy=height/rows,dx=r(.207,.251),phase=r(-.5,.5)*dx
  const bricks=r()<.18?grey:masonry
  const color=pick(r,lime)
  const crust=tint(wall,1.07)
  const mortar=expose?0x605746:tint(color,r(.78,1.09))
  const z=expose?-.0072:-.009
  const tilted=r(-.27,.27),phaseX=r(0,6.283)
  const edge=i=>{
    const t=i/rows
    const d=width*(.157+.23*min(1,t*4,(1-t)*5))
    const pos=x+tilted*width*(t-.5)+width*.066*sin(7.22*t+phaseX)
    const a=pos-d*r(.59,1.07),b=pos+d*r(.58,1.11)
    return {a,b,h:y+height*(t-.5)}
  }
  let last=edge(0)
  for(let i=1;i<=rows;i++) {
    const e=edge(i)
    const a=last.h,b=e.h
    const tone=expose?.81:.97
    veneer(f,[[last.a,a,z],[last.b,a,z],[e.b,b,z],[e.a,b,z]],M.concrete,mortar,
      [i===1?tone*.57:tone,tone,tone,i===rows?tone*.64:tone])
    if(expose){
      let start=x-.5*width+phase+(i%2)*dx*.5-dx
      for(let j=start;j<max(last.b,e.b);j+=dx){
        const left=j+r(.002,.011),right=j+dx-r(.003,.01)
        const A=max(left,last.a),B=min(right,last.b),C=min(right,e.b),D=max(left,e.a)
        if(B-A<.013||C-D<.013)continue
        const k=r(-.0126,-.0096),h0=a+r(.002,.009),h1=b-r(.003,.009)
        const chipped=r()<.45
        const c=tint(pick(r,bricks),r(.84,1.15))
        const cut=chipped?min((C-D)*.47,r(.012,.051)):.001
        const p=[A,h0,k],q=[B,h0+.001,k-.0007],s=[C-cut,h1,k],t=[D,h1+.001,k]
        veneer(f,[p,q,s,t],M.concrete,c,[.6,.69,.94,.83])
        if(chipped){
          veneer(f,[q,[C,h1-.017,k+.0015],[C-.003,h1-.012,k+.0015],s],M.stone,tint(c,.92),.77)
        }
        if(r()<.54) {
          const top=[t[0]+.004,h1+.004,z],tip=[s[0]-.002,h1+.005,z]
          veneer(f,[t,s,tip,top],M.concrete,tint(c,1.24),.91)
        }
      }
    }
    for(let side of [-1,1]) {
      const A=side===-1?last.a:last.b,B=side===-1?e.a:e.b
      const m=r(.004,.022)*side
      const edgeZ=r(-.016,-.0134)
      const p=[A,a,-.0131],q=[B,b,-.0131],u=[B+m,b-r(.002,.023),edgeZ]
      const t=[A+.84*m,a+.002,edgeZ]
      veneer(f,[p,t,u,q],M.stone,r()<.2?crust:color,[.48,.93,1.07,.54])
      if(r()<.56) {
        const k=r(.009,.045)*side
        veneer(f,[t,[t[0]+k,a-.006,-.005],[u[0]+k*.41,u[1]+.013,-.0051],u],
          M.concrete,tint(crust,r(.76,1.13)),[.92,.85,.74,1.16])
      }
    }
    last=e
  }
}

// Detached chips around a break. Each has a sharp lower corner and a dull,
// chalky scraped edge. Their distribution follows the break rather than a grid.
function chips(f,r,x,y,width,height,n,wall,depth=-.0157) {
  for(let i=0;i<n;i++){
    let a=x+r(-.5,.5)*width,b=y+r(-.5,.5)*height
    const len=min(.054,width*.32)*r(.24,1)**2,h=len*r(.18,.67)
    const s=r(-.42,.41)*len
    const z=depth-r(0,.0016)
    veneer(f,[[a-len*.56,b+s,z],[a+len*.11,b-h,z],[a+len*.47,b-s,z],[a-len*.22,b+h*.57,z]],
      M.concrete,tint(wall,r(.69,1.26)),[.79,.55,.97,1.05])
  }
}

// A shrinking hairline starts at a corner and splits into smaller mortar gaps.
function crack(f,r,x,y,length,dx,depth=-.0109,branch=true) {
  const count=branch?floor(r(8,14)):5
  const w=branch?r(.0032,.008):.0032
  const point=(x,y,w)=>[[x-w,y,depth],[x+w,y,depth]]
  let a=point(x,y,w)
  for(let i=0;i<count;i++) {
    const t=(i+1)/count
    x+=(dx+r(-.69,.61)*length)/count
    y-=r(.61,1.27)*length/count
    const b=point(x,y,w*(1-.91*t))
    veneer(f,[a[0],a[1],b[1],b[0]],M.concrete,0x37372e,.61)
    if((i&2)===0&&branch){
      const u=[a[1][0]+.0031,a[1][1],depth+.001]
      const v=[b[1][0]+.003,b[1][1],depth+.001]
      veneer(f,[a[1],u,v,b[1]],M.concrete,0xa79d81,.81)
    }
    if(branch&&i===floor(.42*count))crack(f,r,x,y,.31*length,-dx*.66,depth-.001,false)
    a=b
  }
}

// Limewash, moss and sooty rain bleed down from a leaking joint. Use the same
// UV frame as the wall and vary opacity through the lighting field instead of
// additional transparent passes.
function run(f,r,x,y,span,len,style,z=-.0023) {
  const {material=M.render,base=0xaca791,u=0,v=0}=style
  const n=clamp(Math.ceil(span/.081),3,9)
  const wet=r(.27,.51)
  const edge=i=>{
    const t=i/n
    const h=len*(.09+.78*sin(Math.PI*t))*r(.44,1.17)
    const p=x+(t-.5)*span
    return {tip:[p+r(-.008,.008),y-h,z],root:[p,y,z],shade:.89-(wet+r(-.074,.143))*sin(t*Math.PI)}
  }
  let a=edge(0)
  for(let i=1;i<=n;i++){
    const b=edge(i)
    veneer(f,[a.tip,b.tip,b.root,a.root],material,tint(base,.944),[.852,.867,b.shade,a.shade],u,v)
    a=b
  }
}

// Iron and PVC runs on old, unchased brickwork. Their endpoints turn back
// through the wall. Clip shapes and collar sizes stay within the kerb line.
function service(f,r,width,height,style) {
  const half=width*.5-.069
  const sign=r()<.5?1:-1
  const corner=sign*(half-r(.069,.225))
  const rise=r(-.123,.102),dark=pick(r,oxide)
  const metal=r()<.41?0xadab9b:pick(r,[0x736850,0x706652,0x635841,0x938872])
  const level=height<2.52?.461:r()<.61?r(2.142,2.38):r(.457,.637)
  const wall=style.material??M.render
  const z=-.0605,radius=r(.013,.023)
  const line=x=>[x,level+x*rise/width,z]
  const p=line(-half),q=line(half)
  const collar=(x,len,c=dark,thick=radius+.006)=>{
    f.bar(line(x-len*.5),line(x+len*.5),thick,M.metal,c,6,thick)
  }
  for(const tip of [p,q]){
    const [x,y]=tip
    const a=[x,y,.002]
    f.bar(tip,a,radius+.002,M.metal,metal,6,radius+.002,1)
    f.bar([x,y,-.024],a,radius+.022,M.metal,dark,6,radius+.026)
  }
  f.bar(p,q,radius,M.metal,metal,7)
  const point=(tip,delta)=>[tip[0],tip[1]-delta,-.0044]
  veneer(f,[point(p,.083),point(q,.083),point(q,.008),point(p,.008)],
    wall,tint(style.base??0xa09d8f,.86),[.76,.68,.397,.39],style.u,style.v)
  const n=max(1,Math.round(width/1.13))
  const joint=clamp(r(-.18,.24)*width,-half+.19,half-.19)
  const h=line(joint)[1]
  collar(joint,.119,metal,radius+.006)
  for(const t of [-.062,.062])collar(joint+t,.019,dark,radius+.009)
  if(h>1){
    run(f,r,joint,h-.021,.201,r(.25,.69),style,-.0036)
    chips(f,r,joint,h-.106,.19,.14,7,dark,-.0053)
  }
  for(let i=0;i<n;i++){
    const x=width*((i+r(.318,.719))/n-.5)
    if(abs(x-joint)<.156)continue
    const y=line(x)[1]
    f.box(x,y,-.018,.052,.119,.034,M.metal,dark,.79,9)
    f.bar([x,y-.035,-.041],[x,y-.035,-.012],.009,M.metal,0x7e7663,4,.012)
    collar(x,.029,dark)
  }
  const up=h=>[corner,h,-.036]
  const top=min(height-.047,3.08)
  f.bar(up(.294),[corner,.294,.002],.017,M.metal,dark,5,.024)
  f.bar(up(.294),up(top),.013,M.metal,tint(metal,.72),5)
  f.bar(up(top),[corner,top,.003],.016,M.metal,dark,5,.018)
  for(let k=.344;k<top-.071;k+=.71) {
    f.bar(up(k),up(k+.032),.022,M.metal,dark,5)
    f.panel(corner,k+.018,-.025,.091,.022,M.metal,0x5c4936,.71)
  }
  if(height<2.7)return
  // Uneven insulated cables and the old ceramic knobs under the lintel.
  const z0=-.044,ht=min(height-.19,r(2.653,2.901))
  const a=[-half,ht,z0],b=[corner*.34,ht-.077,z0],c=[half,ht-.02,z0]
  for(let t=0;t<2;t++){
    const attach=v=>[v[0],v[1]+.036*t,v[2]-.015*t]
    f.wire(attach(a),attach(b),r(.027,.142),t?.006:.009,t?0x373026:0x292825,5)
    f.wire(attach(b),attach(c),r(.018,.201),.007,0x252529,5)
  }
  for(const [x,y,z] of [a,b,c]) {
    f.bar([x,y,.001],[x,y,z-.013],.009,M.metal,dark,5)
    f.bar([x,y,z+.024],[x,y,z-.012],.021,M.tile,0x96876e,5,.018)
    f.bar([x,y,z-.012],[x,y,z-.019],.022,M.tile,0xa19575,5,.022,1)
  }
}

// Rain splashes carry dark algae upwards in small pockets. The highest line
// collects a few bright salt deposits and the lower edge is still wet.
function tide(f,r,width,height,style) {
  const {base=0xaaa187}=style
  const n=clamp(Math.ceil(width/.198),7,45)
  const level=min(height*.54,r(.57,.981))
  const phase=r(0,6.28)
  const cold=r()<.54?0x52523e:0x4b4a3b
  const z=-.0028
  const ring=i=>{
    const x=width*(i/n-.5)
    const y=level*(1+.11*sin(x*4.1+phase)+.043*sin(x*10+phase)+r(-.08,.12))
    return [[x,.013,z],[x,.741*y,z],[x,y,z]]
  }
  const color=tint(base,.955)
  let last=ring(0)
  for(let i=1;i<=n;i++){
    const q=ring(i)
    const m=style.material??M.render
    if(!style.front&&(m!==M.tile&&m!==M.plank)){
      veneer(f,[last[0],q[0],q[1],last[1]],m,color,[.397,.412,.516,.551],style.u,style.v)
      veneer(f,[last[1],q[1],q[2],last[2]],m,color,[.551,.516,.81,.79],style.u,style.v)
    }
    if(i<n&&r()<.34) {
      const [x,y]=q[2]
      chips(f,r,x,y,min(.114,width/n),.133,3,r()<.29?0xd6cbab:cold,-.0047)
    }
    last=q
  }
}

function tileLoss(f,r,width,height,style) {
  const tile=scales[M.tile]/14
  const first=Math.ceil((style.u*scales[M.tile]-.5*width+.11)/tile)
  const last=floor((style.u*scales[M.tile]+.5*width-.11)/tile)-1
  const start=Math.ceil((style.v*scales[M.tile]+.317)/tile)
  const end=floor((style.v*scales[M.tile]+min(height-.08,2.99))/tile)-1
  if(first>last||start>end)return
  const n=style.front?6:16
  for(let i=0;i<n;i++) {
    const k=floor(r(first,last+1)),j=floor(r(start,end+1))
    const x=tile*k-style.u*scales[M.tile],y=tile*j-style.v*scales[M.tile]
    const depth=-.005-i*.00013
    const p=(a,b,z)=>[x+a*tile,y+b*tile,z]
    f.panel(x+.5*tile,y+.5*tile,depth,tile,tile,M.concrete,pick(r,grey),.69)
    if(r()<.43)continue
    const a=r(.32,.92),b=r(.24,.74),h=depth-.002
    const chip=[p(0,a,h),p(b,.03,h),p(.993,.08,h),p(.985,.987,h)]
    veneer(f,chip,M.tile,tint(style.base,r(.73,1.16)),.89,style.u,style.v)
    veneer(f,[p(0,a,h),p(b,.03,h),p(b,.03,depth),p(0,a,depth)],M.stone,0xdac4a0,.96)
  }
}

// Replace weathered bricks on the actual UV grid, including the half-course
// offset and the small shift the brick atlas applies to each row.
function masonryWear(f,r,width,height,style) {
  const {material,base,u=0,v=0}=style
  if(material===M.block){
    for(let i=0;i<4;i++){
      const x=(i%2?1:-1)*width*r(.163,.37)
      const y=r(.173,height-.155)
      chips(f,r,x,y,min(.339,width*.18),.221,9,pick(r,lime),-.0052)
    }
    return
  }
  const scale=scales[M.brick],w=scale/10,h=scale/32
  const course=j=>{
    const row=(j%32+32)%32
    let t=Math.imul(row,36793)^Math.imul(12,72373)
    t=Math.imul(t^(t>>>13),0x5bd1e995)
    return (row*.5+.23*((t^(t>>>16))>>>0)/4294967296)*w
  }
  const baseX=r(-.266,-.13)*width,baseY=r(.41,.65)*height
  for(let i=0;i<24;i++){
    const grouped=i<14
    const py=grouped?baseY+r(-.42,.42):r(.445,height-.174)
    const j=floor((py+v*scale)/h)
    const y=j*h-v*scale
    const off=course(j)+u*scale
    const px=grouped?baseX+r(-.41,.41):r(-.46,.46)*width
    const x=floor((px+off)/w)*w-off
    if(x<-.5*width+.018||x+w>.5*width-.018)continue
    const z=-.0051-.00009*i
    const p=(a,b)=>[x+w*a,y+h*b,z]
    const pigment=tint(base,r(.653,1.28))
    const ch=r(.606,.936)
    veneer(f,[p(.054,.124),p(.958,.087),p(ch,.938),p(.083,.894)],M.brick,pigment,
      [.682,.768,.93,.83],u,v)
    if(r()<.71) {
      veneer(f,[p(ch,.938),p(.958,.087),p(.968,.782),p(.861,.97)],M.stone,pick(r,grey),.59)
    }
    if(r()<.52)chips(f,r,x+.097,y+.064,.182,.084,4,pick(r,lime),z-.0017)
  }
  const pos=width*r(.204,.391)
  crack(f,r,pos,height-.061,min(1.13,height*.52),-.153)
}
