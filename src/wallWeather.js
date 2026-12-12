import { wearCard } from './wallMasks.js'
import { M, rng, clamp, min, max, floor, sin, cos, tint, smooth, mix, scales, abs, stride } from './math.js'

// Same local frame as home(). All draws use a private seed. The horizontal
// bands of the existing brick or tile atlas continue across the damp areas.
export function wornPlaster(f,width,seed,material,base,u,v,streetSide) {
  const r=rng(seed^0x2b74e391),scale=scales[material]
  // A thin area of darkened wall at the foot, diffuse staining up to the
  // salt line and scattered vertical streaks where rain collects on a joint.
  const n=Math.ceil(width/(streetSide?.195:.736))
  const phase=r(0,6.283),splash=r(.416,.879)*(streetSide?1.17:.91)
  const residual=material===M.tile?.57:material===M.plank?.67:1
  function column(k) {
    const x=width*(k/n-.5)
    const drain=1-smooth(.031,.446,abs(width*.5-.147-x))
    const seam=1-smooth(.021,.322,width*.5-abs(x))
    const wet=clamp(splash+.087*sin(phase+x*3.1)+r(-.075,.094)+.16*drain+.084*seam,.379,1.29)
    const streak=r(.024,.087)+drain*.145+seam*.089
    const bloom=r(.018,.105)
    const heights=streetSide?[-.04,wet*.47,wet*.78,wet,wet+.197,2.36,3.22]:
      [-.04,wet*.58,wet+.023,1.87,3.22]
    return heights.map(y=>{
      const damp=1-smooth(wet*.19,wet+.143,y)
      const run=streak*(.59+.41*cos(y*2.37+phase))
      const beam=.162*smooth(2.72,3.22,y)
      const lit=mix(.815,.993,smooth(-.1,2.64,y))
      const salt=bloom*(1-smooth(.011,.124,abs(y-wet)))
      // These multipliers are also modulated by the wall texture and
      // ambient occlusion. Keep pores readable even beside the downpipe.
      const shade=lit*(1-beam)*(1-residual*(damp*.304+run*.593))+salt
      return {p:[x,y,0],shade:max(.432,shade),moss:damp*(.044+run*.215)*residual}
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
  // Ground-level repair stands have a 3 mm facing over the rough block.
  // Keep the fine moisture layer just in front of it, never in its bed.
  const relief=!style.levels&&!style.upper&&material===M.peel?.003:0
  const wear=relief?f.child(0,0,-relief):f
  // A continuous tear starts just below a blocked downpipe or slab.
  const leak=edge-min(.227,width*.21)
  const area=width>1.69&&height>1.292
  f.w.detail(1,()=>{
    if(!open){
      run(wear,r,leak,soffit,min(width*.29,.366),min(soffit*.81,r(.87,2.78)),style)
      if(!front&&width>.88) {
        run(wear,r,-edge*.53,soffit,min(.729,width*.371),r(.21,.74)*soffit,style,-.002)
      }
    }
    if(levels>1) {
      const bays=width<3.75?1:width>6.71?3:2
      const spacing=width/bays
      const drip=r(-.22,.22)*width
      const sill=rng(seed^0x271d0e3)
      for(let j=1;j<levels;j++){
        const line=3.22+(j-1)*levelH
        if(line+.621>height)break
        const bay=(floor(sill(0,bays))+.5)*spacing-edge
        const end=bay+(sill()<.5?1:-1)*min(.913,spacing*.326)
        const x=front?end:j%2?drip:leak
        const span=min(j%2?.513:.261,(edge-abs(x))*1.72)
        run(f,r,x,line+.621,span,r(.273,.621),style)
        if(!front&&r()<.79)run(f,r,leak,min(height,line+levelH)-.04,
          min(.381,width*.29),r(1.24,2.53),style)
        if(front&&plaster&&sill()<.58){
          const w=min(span*.96,.431)
          wearCard(f,x,line+.582,-.002,w,.143,M.wallLime,tint(base,.895),.819)
          chips(f,sill,x,line+.483,w*.74,.241,4,base,-.0048)
        }
      }
    }
  })
  if(open)return
  f.w.detail(2,()=>{
    if(!area){
      chips(f,r,0,height*.54,width*.53,height*.47,6,base)
      return
    }
    if(!front&&!timber&&!style.levels)tide(wear,r,width,soffit,style)
    if(material===M.tile){
      tileLoss(f,r,width,soffit,style)
    }else if(!front&&sided){
      masonryWear(f,r,width,soffit,style)
    }else if(!front&&plaster) {
      const loss=rng(seed^0x497c87)
      const side=loss()<.72?-1:1
      const left=side*width*loss(.153,.244),center=r(.43,.61)*soffit
      const size=min(width*.38,r(.59,1.36))
      const tall=min(soffit*.47,r(.365,.825))
      // A broad loss of cement render reaches the brick bed. Narrow
      // scrapes often reveal just the brown coat under the whitewash.
      spall(f,r,left,center,size,tall,size>.81||loss()<.69,base)
      chips(f,r,left,center,size*1.054,tall*1.27,19,base)
      const x=-side*width*loss(.19,.324),y=min(loss(.43,.91),soffit*.33)
      const d=min(loss(.255,.689),width*.21)
      if(r()<.71)spall(f,r,x,y,d,min(.344,y*.827),false,base)
      chips(f,r,x,y,d*1.27,.35,8,base)
      if(soffit>2.31)crack(f,r,left+.09*size,soffit-.066,
        min(1.32,soffit-center-.17),loss(-.19,.19))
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

// The skim and the bed release at different boundaries. A few fingers of
// intact lime extend over the exposed masonry, with isolated islands nearby.
function spall(f,r,x,y,width,height,expose,wall) {
  const bricks=r()<.131?grey:masonry
  const under=pick(r,lime),lean=r(-.086,.086)*width
  const slope=[.814,.768,.887,.928]
  wearCard(f,x,y,-.0053,width*1.076,height*1.164,M.wallLime,tint(under,1.02),slope,lean)
  const fault=r(-.068,.068)
  wearCard(f,x+width*fault,y-height*.045,-.0066,width*.952,height*.814,
    expose?M.wallBrick:M.wallFlake,expose?tint(pick(r,bricks),1.17):tint(under,.873),
    slope,lean*.61)
  // The fracture widens at one end, turning down along a joint. Short
  // undercut tongues and chalky islands partly obscure the exposed bed.
  const end=fault<0?-1:1
  const u=x+end*.369*width,v=y-height*(.071+fault*2)
  wearCard(f,u,v,-.0061,width*.375,height*.653,M.wallLime,tint(under,.962),slope,-lean*.45)
  if(expose)wearCard(f,u,v-height*.085,-.0072,width*.335,height*.432,M.wallBrick,
    tint(pick(r,bricks),1.09),slope)
  for(let i=0;i<7;i++){
    const t=r(-.386,.386),a=x+width*t
    const b=y+height*(r()<.5?1:-1)*(r(.168,.39)-.13*abs(t))
    const w=width*r(.119,.326),h=height*r(.137,.378)
    const lift=i%3===1?min(.0034,h*.048):0
    wearCard(f,a,b,-.0078-i*.00037,w,h,M.wallFlake,
      tint(i%3?wall:under,r(.846,1.163)),[.728,.798,.963,1],r(-.143,.156)*w,lift)
  }
}

// The paper-thin lips of the remaining paint cast a shadow in their own
// height map. Keep even the tiniest flakes free of straight geometric edges.
function chips(f,r,x,y,width,height,n,wall,depth=-.0115) {
  let a=x,b=y
  for(let i=0;i<n;i++){
    // Dust, a secondary small flake and a broader chip cluster where one
    // corner of plaster gives way, instead of covering an even rectangle.
    const tip=i%3
    if(!tip){
      a=x+r(-.439,.439)*width
      b=y+r(-.41,.41)*height
    }
    const len=min(.083,width*.265)*r(.51,1.08)**2/(1+tip*.77)
    const h=len*r(.398,1.296)
    const dx=min(.062,width*.128)*r(-1,1)*tip
    const dy=min(.056,height*.171)*r(-1,.689)*tip
    const s=r(-.29,.31)*len,z=depth-r(0,.0016)
    const safeX=max(0,(width-len)*.5-abs(s))
    const safeY=max(0,(height-h)*.5)
    wearCard(f,x+clamp(a+dx-x,-safeX,safeX),y+clamp(b+dy-y,-safeY,safeY),z,len,h,
      M.wallFlake,tint(wall,r(.708,1.31)),[.837,.696,.97,1.036],s)
  }
}

// A shrinking hairline starts at a corner and splits into smaller mortar gaps.
function crack(f,r,x,y,length,dx,depth=-.0109,branch=true) {
  const count=branch?floor(r(10,16)):6
  const w=branch?r(.0011,.00324):.00107
  const point=(x,y,w)=>[[x-w,y,depth],[x+w,y,depth]]
  let a=point(x,y,w)
  for(let i=0;i<count;i++) {
    const t=(i+1)/count
    const hook=i%4===2
    x+=(dx+r(-.641,.562)*length)/count
    y-=(hook?r(.16,.497):r(.931,1.347))*length/count
    const b=point(x,y,w*(1-.876*t)*r(.49,1.264))
    veneer(f,[a[0],a[1],b[1],b[0]],M.concrete,0x4b453b,.697)
    if((i&2)===0&&branch){
      const u=[a[1][0]+w*1.18,a[1][1],depth+.0007]
      const v=[b[1][0]+w*.56,b[1][1],depth+.0007]
      veneer(f,[a[1],u,v,b[1]],M.concrete,0xbab298,.987)
    }
    if(branch&&i===floor(.42*count))crack(f,r,x,y,.31*length,-dx*.66,depth-.001,false)
    a=b
  }
}

// Overlapping damp halos and darker runnels. Shrinking the support under
// each individual trail keeps the distance from the leak source plausible.
function run(f,r,x,y,span,len,style,z=-.0023) {
  const {base=0xaca791}=style
  const n=clamp(Math.ceil(span/.081),3,9)
  const wet=r(.573,.747)
  wearCard(f,x,y-len*.469,z,span,len*.938,M.wallLeak,tint(base,.867),
    [.963,.938,.772,.734])
  // Sample each original joint to preserve the layout of the next bay.
  // Nearby rivulets share a single band of capillary spread.
  for(let i=0;i<=n;i++){
    const h=len*r(.39,1),w=span*r(.106,.473)
    const a=x+span*((i+r(.33,.69))/(n+1)-.5)*.711
    if(i%2)continue
    wearCard(f,a,y-h*.5,z-.00051*(i+1),w,h,M.wallLeak,tint(base,.861+.074*sin(i*23.19)),
      [.896,.932,wet*.954,wet],sin(i+81.15)*.019*span)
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
  // The drip line is slightly below the pipe. Match the wall tone and
  // exact UVs at its ends so there is no long painted black stripe.
  const substrate=style.base??0xa09d8f
  const shade=level>1?.947:.724
  veneer(f,[point(p,.066),point(q,.076),point(q,.008),point(p,.008)],
    wall,substrate,[shade,shade,.562,.604],style.u,style.v)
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
  const m=style.material??M.render
  if(m!==M.tile&&m!==M.plank){
    f.panel(0,level*.642,-.0028,width,level*1.262,M.wallSkirt,tint(base,.877),
      [.47,.43,.86,.79],[phase,.042,width/1.943,.916])
  }
  for(let i=1;i<n;i++) {
    const x=width*(i/n-.5)
    const y=level*(.964+.069*sin(x*4.1+phase)+r(-.086,.137))
    if(r()<.67) {
      const len=min(width/n*1.93,r(.11,.492))
      const h=r(.113,.288),color=r()<.22?tint(base,1.03):cold
      // A leaning lip can overhang the return even when the salt band
      // itself ends flush with it. Slide the whole chip back onto the bed.
      const lean=r(-.13,.13)*len,limit=(width-len)*.5-abs(lean)-.002
      wearCard(f,clamp(x,-limit,limit),y,-.0041-i*.000089,len,h,M.wallFlake,
        color,[.67,.52,.8,.89],lean)
    }
    if(r()<.31)chips(f,r,x,y,min(.114,width/n),.133,3,r()<.29?0xd6cbab:cold,-.0064)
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
    const u=x+.5*tile,v=y+.5*tile
    // A whole lost tile leaves a square bed. Only remnants of its glaze or
    // patches of exposed cement have irregular edges within that bed.
    if(r()<.38)f.panel(u,v,depth,tile*.968,tile*.968,M.concrete,pick(r,grey),.69)
    else wearCard(f,u,v,depth,tile,tile,M.wallLime,pick(r,grey),.736)
    if(r()<.43)continue
    wearCard(f,x+r(.37,.64)*tile,y+r(.341,.656)*tile,depth-.002,tile*.663,tile*.624,
      M.wallFlake,tint(style.base,r(.73,1.16)),.89)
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
    const pigment=tint(base,r(.653,1.28))
    const ch=r(.606,.936)
    wearCard(f,x+w*.509,y+h*.516,z,w*.911,h*.893,M.wallFlake,pigment,[.682,.768,.93,.83])
    if(r()<.71){
      wearCard(f,x+w*ch,y+h*.71,z-.001,w*.169,h*.486,M.wallFlake,pick(r,grey),.673)
    }
    if(r()<.52)chips(f,r,x+.097,y+.064,.182,.084,4,pick(r,lime),z-.0017)
  }
  const pos=width*r(.204,.391)
  crack(f,r,pos,height-.061,min(1.13,height*.52),-.153)
}
