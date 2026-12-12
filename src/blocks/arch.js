import { wearCard } from '../wallMasks.js'
import { lettering } from '../handwriting.js'
import { scuff } from '../signWear.js'
import { M, PI, TAU, abs, clamp, cos, floor, max, min, mix, rng, sin, sqrt, tint } from '../math.js'

// A narrow stone arch carrying a later brick dwelling. The adjoining bay sits
// back from the street, leaving just enough room to hang washing over the lane.
const wood = 0x513d2f
const iron = 0x544336
const number171={label:'171',bg:0x225479,fg:0xe0dcc6,kind:'number',w:.273,h:.152}
const mortar = 0x5d594d
const soot = 0x332d26
const greens = [0x597056, 0x5d756b, 0x526b60, 0x75805f]
const grit = [0x8a806c, 0x777564, 0x8b836b, 0x897e6a, 0x767163]
const pick = (r, colors) => colors[floor(r(0, colors.length))]

// Each ashlar or voussoir has its own battered arrises. Its bevel joins the
// common mortar bed, so a grazing view into a course never sees empty space.
function stone(f, r, points, z, bed, color, shade, wear, coats) {
  const center = points.reduce(([x,y], p) => [x+p[0]*.25, y+p[1]*.25], [0,0])
  const outside = points.map(([x,y]) => [x,y,bed])
  const surface = points.map(([x,y]) => {
    const loss = wear * (r() < .14 ? r(1.1,2.4) : r(.46,1.08))
    const inset = (value, c) => value + clamp(c-value,-loss,loss)
    return [inset(x,center[0]),inset(y,center[1]),z+r(-.004,.005)]
  })
  if(coats)coats.push([surface,.974])
  const tinting = tint(color,r(.86,1.08))
  const [a,b,,d] = surface
  const len = (p,q) => Math.hypot(q[0]-p[0],q[1]-p[1])
  f.face(...surface,M.stone,tinting,shade,[r(),r(),len(a,b)/1.28,len(a,d)/1.36])
  f.w.detail(1,()=>{
    for (let i=0;i<4;i++) {
      const j=(i+1)%4
      // On vertical masonry the arris is mineral aggregate, not a wet tread.
      if(coats)coats.push([[outside[i],outside[j],surface[j],surface[i]],.703])
      f.face(outside[i],outside[j],surface[j],surface[i],M.concrete,tinting,
        [.25*shade[i],.28*shade[j],shade[j]*.82,shade[i]*.76])
    }
  })
}

// Lime was brushed over a patch of stonework before the red paint went on.
// The lime and the lettering weather together, on a single continuous skin.
const demolition={
  label:'拆',key:'pier/171',kind:'vector',bg:0xbaa985,fg:0xb4311d,w:.79,h:.861,
  widthPx:512,heightPx:558,
  paint(c,W,H){
    const r=rng(171)
    const wash=c.createLinearGradient(0,0,.26*W,H)
    wash.addColorStop(0,'#897960')
    wash.addColorStop(.27,'#bdaf8d')
    wash.addColorStop(.52,'#c9bda0')
    wash.addColorStop(.94,'#ae9d80')
    wash.addColorStop(1,'#81765b')
    c.fillStyle=wash;c.fillRect(0,0,W,H)
    // Wide, translucent passes of the lime brush. Dry hairs drag a thinner
    // trace at the far end of each pass.
    c.lineCap='round'
    for(let i=0;i<7;i++){
      const y=i*H/6+r(-28,14),skew=r(-37,24)
      c.strokeStyle=i%2?'#eee4bd27':'#5b45271e'
      for(let j=0;j<48;j++){
        const v=y+r(-65,61)
        c.lineWidth=j===0?r(66,126):r(.4,3.1)
        c.beginPath();c.moveTo(r(-6,56),v)
        c.quadraticCurveTo(W*.43,v+r(-13,2),W-r(-4,47),v+skew)
        c.stroke()
      }
    }
    // The painter ran short of paint partway round the circle. Individual
    // hairs still leave a trace near the bottom of the second sweep.
    for(let k=0;k<14;k++){
      c.strokeStyle=k?'#ac271a57':'#ae3119d4'
      c.lineWidth=k?r(.46,2.21):r(10,13)
      c.beginPath()
      const d=k?r(-9,9):0,start=r(-2.19,-1.67)
      const limit=k?r(5.14,6.55):5.973
      for(let j=0;j<=99;j++){
        const a=start+limit*j/99,b=1+.014*sin(7*a)+.012*cos(3*a)
        c.lineTo(W*.5+(.406*W*b+d)*cos(a)+3.3*sin(3*a),H*.496+(.389*H*b+d)*sin(a))
      }
      c.stroke()
    }
    c.save()
    c.translate(W*.493,H*.484);c.rotate(-.049)
    c.transform(1,-.021,-.052,1,0,0)
    c.fillStyle='#be351d'
    lettering(c,'拆','paint',W*.651,H*.599,.002,'paint',3423)
    c.restore()
    // Runs start exactly at the lower edge of wet paint and finish in a
    // bead. Find those edges on the impression before the pigment fades.
    const px=c.getImageData(0,0,W,H).data
    const red=(x,y)=>px[(y*W+x)*4]-px[(y*W+x)*4+1]>70
    for(let j=0;j<13;j++){
      const x=floor(r(60,W-60))
      let y=floor(r(124,H*.49))
      while(y<H-55&&!red(x,y))y++
      while(y<H-55&&red(x,y))y++
      if(y>=H-55)continue
      const v=y+r(7,55),u=x+r(-2,3)
      c.beginPath();c.moveTo(x,y-3)
      c.bezierCurveTo(x-2,y+2,u+2,v-11,u,v)
      c.strokeStyle='#a52d1bb8';c.lineWidth=r(.65,2.04);c.stroke()
      c.beginPath();c.ellipse(u,v,r(.84,1.73),r(1.3,2.92),0,0,TAU)
      c.fillStyle='#9d351ba6';c.fill()
    }
    // Hairline shrinkage in the lime continues through the red.
    for(const [x,y,dx,dy] of [[0,318,16,-3],[288,H,2,-11],[512,123,-7,5]]){
      let u=x,v=y
      for(let j=0;j<24;j++){
        const a=u+dx+r(-5,6),b=v+dy+r(-6,6)
        c.beginPath();c.moveTo(u,v);c.lineTo(a,b)
        c.lineWidth=(1-j/24)*r(.68,2.1)
        c.strokeStyle='#54432494';c.stroke()
        u=a;v=b
      }
    }
    scuff(c,W,H,57311,'lime',1.34)
  }
}

// A skip of the brush leaves a dark mortar joint. Clip the paint to
// each of the two actual triangles of the stone, including its bevel.
// Keeping the depth at the painted points also removes the little flat
// board that used to be seen floating in front of a receding course.
function oldMark(f,r,x,width,coats){
  for(let i=0;i<347;i++)r()
  if(!coats)return
  const w=min(.79,width*.914),h=w*1.09
  const id=f.w.labels.push(demolition)-1
  const rough=rng(751)
  const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
  const clip=(points,a,b)=>{
    if(!points.length)return points
    const out=[]
    let p=points.at(-1),u=side(a,b,p)
    for(const q of points){
      const v=side(a,b,q)
      if((v<0)!==(u<0))out.push(p.map((x,i)=>mix(x,q[i],u/(u-v))))
      if(v>=0)out.push(q)
      u=v;p=q
    }
    return out
  }
  const uv=([u,v])=>[id+.002+.996*u,.002+.996*v]
  const at=([u,v,z])=>[x+(u-.5)*w,1.667+(v-.5)*h,z-.0021]
  const center=[.494,.499],count=104
  const outline=Array.from({length:count},(_,i)=>{
    const t=TAU*i/count
    const b=.469+.011*sin(9*t+.54)+.007*cos(19*t)+rough(-.021,.013)
    return [.5+b*cos(t),.5+b*sin(t)]
  })
  // A coarse octagon covers the whole letter. Only the narrow outer
  // band needs new cuts every couple of centimetres along the brush edge.
  const octagon=Array.from({length:8},(_,i)=>[.5+.387*cos(TAU*i/8),.5+.387*sin(TAU*i/8)])
  const border=[]
  for(let i=0;i<8;i++){
    const a=octagon[i],b=octagon[(i+1)%8]
    border.push([center,a,b])
    for(let j=0;j<13;j++){
      const t=13*i+j
      const inner=k=>a.map((x,d)=>mix(x,b[d],k/13))
      border.push([outline[t],outline[(t+1)%count],inner(j+1),inner(j)])
    }
  }
  for(const [points,light] of coats){
    const [a,b,c,d]=points.map(([u,v,z])=>[.5+(u-x)/w,.5+(v-1.667)/h,z])
    for(const triangle of [[a,b,c],[a,c,d]]){
      if(triangle.every(p=>p[1]<0)||triangle.every(p=>p[1]>1))continue
      for(const polygon of border){
        let part=triangle
        for(let i=0;i<polygon.length&&part.length;i++)
          part=clip(part,polygon[i],polygon[(i+1)%polygon.length])
        for(let j=2;j<part.length;j++){
          const p=part[0],q=part[j-1],s=part[j]
          if(abs(side(p,q,s))<.000001)continue
          f.face(at(p),at(q),at(s),at(s),M.sign,0xffffff,light,[...uv(p),...uv(q),...uv(s),...uv(s)])
        }
      }
    }
  }
}

function door(f,r,radius,spring,depth) {
  const w=radius*2
  const planks=12
  const z=depth
  f.panel(0,(spring+radius)*.5,z+.012,w+.02,spring+radius+.04,M.wood,0x342b26,.54)
  const crown=x=>spring+sqrt(max(0,radius*radius-x*x))
  const leaf=pick(r,[0x7c5d44,0x775744,0x78634b,0x735944])
  for(let i=0;i<planks;i++) {
    const a=-radius+w*i/planks+.002,b=a+w/planks-.004
    const high=[crown(a),crown(b)]
    // Rain and capillary moisture bleach each plank to a different height.
    const low=.36+.047*sin(14*i)+.231*(i/planks-.6)**2
    const l=low-.09*cos(i*7.43),v=low+.062*sin(i*3.6)
    const tone=tint(leaf,r(.83,1.23))
    const grain=r()
    const dz=z-r(.001,.017)
    f.face([a,.074,dz],[b,.074,dz],[b,v,dz],[a,l,dz],M.wood,tint(0x9a8a69,r(.71,1.2)),
      [.39,.52,.92,.85],[grain,0,.134,.21])
    f.face([a,l,dz],[b,v,dz],[b,high[1],dz],[a,high[0],dz],M.wood,tone,
      [.79,.89,.92,.86],[grain,.21,.134,1.207])
    f.w.detail(2,()=>{
      const u=a+(b-a)*.77
      f.face([u,.146,dz-.003],[u+.012,.134,dz-.003],[u-.001,l+.057,dz-.003],
        [u-.004,l+.107,dz-.003],M.wood,0x524731,.76)
    })
  }
  f.box(0,.039,(z-.046)/2,w+.048,.131,z+.055,M.stone,0x89806d,.84,5)
  f.box(0,spring*.5,z-.028,.061,spring,.058,M.wood,tint(leaf,.69),.9,7)
  f.box(0,spring+radius*.495,z-.027,.062,radius+.032,.065,M.wood,tint(leaf,.84),.84,7)
  for(const s of [-1,1]){
    for(const y of [.27,1.43]){
      f.box(s*radius*.521,y,z-.024,radius*.91,.089,.045,M.wood,tint(leaf,.83),.82,5)
    }
    f.w.detail(1,()=>{
      const x=s*.13
      f.panel(x,1.121,z-.055,.101,.159,M.metal,0x4d4033)
      const point=t=>[x+.048*cos(t),1.065+.062*sin(t),z-.087-.017*cos(t)]
      f.bar([x,1.13,z-.04],[x,1.13,z-.1],.015,M.metal,iron,6,.016,true)
      for(let k=0;k<8;k++)f.bar(point(k*PI*.25),point((k+1)*PI*.25),.008,M.metal,0x83603e,3)
      for(const y of [.284,1.436]){
        f.panel(s*radius*.855,y,z-.049,.219,.041,M.metal,iron,.91)
        for(const dx of [.764,.899])
          f.panel(s*radius*dx,y,z-.05,.015,.019,M.metal,0x8b7360)
      }
    })
  }
  f.box(0,.912,z-.076,.382,.043,.027,M.metal,iron,.86,5)
  f.box(.023,.855,z-.091,.071,.088,.041,M.metal,0x92784c,.94,1)
  f.w.detail(2,()=>{
    const paper=0xc9bd9f
    f.face([-.53,1.225,z-.025],[-.313,1.236,z-.024],[-.317,1.359,z-.021],
      [-.551,1.348,z-.021],M.concrete,paper,1)
    f.face([-.529,1.226,z-.027],[-.46,1.233,z-.041],[-.451,1.258,z-.026],
      [-.539,1.256,z-.027],M.cloth,tint(paper,.75),.83)
    for(let k=0;k<4;k++) f.panel(-.436,1.321-k*.014,z-.029,r(.094,.172),.004,M.plain,0x7d7367)
    // Keep the same seed for the weathering below an erased door number.
    for(let i=0;i<66;i++)r()
    for(let i=0;i<17;i++){
      const x=r(-.68,.698)
      if(abs(x)<.057)continue
      const a=r(.111,.218),b=a+r(.053,.48)
      f.face([x,a,z-.002],[x+.012,a-.011,z-.002],[x+.005,b,z-.002],[x+.002,b-.025,z-.002],
        M.wood,tint(0x98734f,r(.61,1)),.96)
    }
  })
}

// Seventeen radial blocks, including a proud keystone. Reveals meet a real
// arched timber door, recessed nearly half a metre behind the masonry.
function portal(f,r,width,h,showMark,seed) {
  const half=width/2,coats=showMark&&seed===171?[]:null
  const spring=r(1.54,1.642)
  const radius=r(.77,.842),outer=radius+r(.274,.317)
  const depth=r(.39,.519), bed=.027
  const n=17
  const point=(t,rad,z)=>[rad*cos(t),spring+rad*sin(t),z]
  door(f,r,radius,spring,depth)
  let angle=0
  for(let j=0;j<n;j++){
    const next=j===n-1?PI:PI*(j+1+r(-.071,.071))/n
    const a=point(angle,radius,bed),b=point(next,radius,bed)
    const c=point(next,outer,bed),d=point(angle,outer,bed)
    const keystone=j===8
    f.face(a,b,c,d,M.stone,mortar,.78)
    f.face([a[0],a[1],-.005],[b[0],b[1],-.005],point(next,radius,depth+.016),
      point(angle,radius,depth+.016),M.concrete,pick(r,grit),[.71,.73,.32,.29])
    stone(f,r,[a,b,c,d],keystone?-.047:r(-.029,-.013),bed,pick(r,grit),
      [.79,.84,1.03,1.04],.014)
    // Align the bed joints in the spandrels with the surrounding courses.
    f.face(c,d,[d[0],h,bed],[c[0],h,bed],M.concrete,0x574e40,.85)
    angle=next
  }
  const cap=h-.107
  // Horizontal stone spandrel courses rise to the crown of the portal.
  // Cut each stone to the extrados rather than warping brick UVs around it.
  const leftOver=y=>sqrt(max(0,outer*outer-(y-spring)**2))
  const course=(outer-.064)/5
  for(let j=0;j<5;j++){
    const u=spring+j*course,v=u+course
    const x1=leftOver(u),x2=leftOver(v)
    for(const s of [-1,1]){
      if(j===0)continue
      const bottom=min(x1,outer-.015)
      stone(f,r,[[s*bottom,u],[s*outer,u],[s*outer,v],[s*x2,v]],r(-.007,.008),
        bed,pick(r,grit),[.84,.92,1,.93],min(.011,(outer-bottom)*.21))
    }
  }
  const brow=spring+outer-.064
  for(let i=0;i<4;i++){
    const x=outer*(i*.5-1)
    stone(f,r,[[x,brow],[x+outer*.5,brow],[x+outer*.5,cap],[x,cap]],
      .009,bed,pick(r,grit),[.76,.8,.92,.91],.011)
  }
  for(const s of [-1,1]) {
    const x=s*radius
    f.face([x,-.01,-.007],[x,spring,-.007],[x,spring,depth+.012],[x,-.01,depth+.012],
      M.stone,0x827460,[.52,.82,.36,.23])
    const pierWidth=half-outer
    f.panel(s*(radius+half)*.5,spring*.5,bed,half-radius,spring,M.stone,mortar,.81)
    f.panel(s*(outer+half)*.5,(spring+h)*.5,bed,pierWidth,h-spring,M.block,0x706655,.82)
    const jambs=6
    for(let i=0;i<jambs;i++){
      const u=spring*i/jambs,v=spring*(i+1)/jambs
      stone(f,r,[[x,u],[s*outer,u],[s*outer,v],[x,v]],r(-.035,-.018),bed,pick(r,grit),
        [.76,.83,.92,.97].map(v=>v*(i===0?.66:1)),.014)
    }
    f.box(s*(radius+outer)*.5,spring-.026,-.012,outer-radius+.061,.093,.091,
      M.stone,0x817562,.95,5)
    const count=10
    for (let k=0;k<count;k++){
      const lo=cap*k/count,hi=cap*(k+1)/count
      const join=outer+pierWidth*r(k%2?.245:.54,k%2?.457:.832)
      const seams=pierWidth>.79 && (k%3!==1)?[outer,join,half]:[outer,half]
      for(let i=1;i<seams.length;i++){
        const a=s*seams[i-1],b=s*seams[i]
        const humidity=.65+.35*clamp(lo/.741)
        const c=lo<.55?0x6e654c:pick(r,grit)
        stone(f,r,[[a,lo],[b,lo],[b,hi],[a,hi]],r(-.018,.004),bed,c,
          [.84,.7,.97,1].map(v=>v*humidity),.017,s<0?coats:null)
      }
    }
    f.w.detail(2,()=>{
      // Moss and small fronds sprout from damp mortar joints over the plinth.
      for(let j=0;j<7;j++){
        const x=s*(outer+r(.078,pierWidth-.169))
        const y=r()<.67?cap/count:cap*2/count
        const color=pick(r,[0x526032,0x465228,0x627342])
        const a=r(.023,.083)
        wearCard(f,x,y+.024,-.024,a*2.31,.072,M.wallLime,0x484931,.82)
        for(let k=0;k<3;k++){
          const d=r(-.111,.091),l=r(.051,.146)
          f.face([x-.016,y,-.017],[x+.016,y,-.017],[x+d+.044,y+l,-.065],
            [x+d-.044,y+l*.88,-.06],M.creeper,color,[.36,.5,.95,1],[0,0,1,1])
        }
      }
    })
  }
  f.box(0,h-.058,.012,width,.118,.112,M.concrete,0x8e836e,.86,1)
  const pier=half-outer
  const center=-(half+outer)/2
  f.w.detail(2,()=>portalWear(f,seed,radius,outer,spring,depth,cap,half))
  if(showMark)f.w.detail(1,()=>oldMark(f,r,center,pier,coats))
  else {
    // On another dwelling, only traces of the old lime patch have survived.
    wearCard(f,center,1.422,-.028,pier*.91,.912,M.wallLime,0xa69579,.89)
    wearCard(f,center+.005,1.419,-.031,pier*.67,.694,M.wallFlake,0x827565,.96)
  }
}

// The old house has one opening with both leaves pushed outward. Small chips
// reveal bare wood on the two edges most often handled.
function casement(f,r,width,h) {
  const L=width*.5, frame=pick(r,greens)
  const trim=tint(frame,.78)
  f.panel(0,h*.5,.232,width,h,M.wood,0x2c261b,[.63,.61,.37,.44])
  for(const s of [-1,1])
    f.face([s*L,0,-.012],[s*L,0,.24],[s*L,h,.24],[s*L,h,-.012],M.wood,wood,.65)
  f.box(0,-.047,-.043,width+.211,.099,.361,M.concrete,0x97836a,.92,1)
  f.box(0,h+.043,.024,width+.199,.107,.259,M.wood,0x604631,.84,1)
  for(let i=0;i<11;i++) {
    const u=i/11,v=(i+1)/11
    const panel=t=>[-width*.48+width*.658*t,.014*sin(t*39)+h*.17,.2+.016*cos(t*32)]
    const a=panel(u),b=panel(v)
    f.face(a,b,[b[0]+.110,h+.036,b[2]],[a[0]+.107,h+.036,a[2]],M.night,
      tint(0x593e26,.71+.28*cos(u*27)),[.21,.36,.82,.45])
  }
  for(const s of [-1,1]){
    f.box(s*(L+.022),h*.5,.089,.096,h+.054,.295,M.wood,trim,.92,1)
    const swing=s*r(-2.149,-1.284)
    const sash=f.child(s*(L-.017),.039,-.071,swing)
    const ww=L-.029,H=h-.077
    const q=sash.child(-s*ww/2,0,0)
    for(const i of [-1,1])q.box(i*(ww-.053)*.5,H*.5,0,.053,H,.054,M.wood,frame,.92)
    for(let i=0;i<=3;i++)
      q.box(0,.029+(H-.058)*i/3,0,ww-.094,.064,.047,M.wood,frame,1)
    for(let i=0;i<3;i++){
      const pane=i===0?0x53605c:0x667470
      q.box(0,.028+(H-.056)*(i+.5)/3,.004,ww-.103,(H-.055)/3-.062,.014,M.glass,
        tint(pane,r(.72,1.16)),.92,14)
    }
    f.w.detail(2,()=>{
      for(let j=0;j<7;j++){
        const k=r()<.5?-1:1
        const x=k*(ww*.5-r(.012,.044)),y=r(.08,H-.13)
        q.panel(x,y,s*.028,r(.002,.014),r(.027,.167),M.wood,0xb4a68b,.9)
      }
      q.box(-s*(ww*.5-.026),H*.453,-.023,.017,.126,.041,M.metal,0x67543d,.83,1)
    })
  }
  // Rolled rush blind, iron bars and the frayed cords on its lower edge.
  const blind=r(.18,.3)
  f.panel(0,h-blind*.5,.067,width-.022,blind,M.cloth,0x917651,.81)
  f.bar([-L,h-blind,.065],[L,h-blind,.065],.045,M.wood,0x8b6d48,6)
  f.w.detail(1,()=>{
    for(let i=1;i<8;i++){
      const x=width*(i/8-.5)
      f.bar([x,.012,.091],[x,h-.046,.091],.013,M.metal,iron,4)
    }
    for(let i=0;i<8;i++){
      f.panel(0,h-blind*(i+.5)/8,.065,width-.023,.009,M.wood,0x5d4733,.78)
    }
    const c=pick(r,[0xb0462b,0xba7140,0x9d3d26])
    for(let i=0;i<6;i++){
      const x=-width*.432+i*.066
      const y=h-blind-.062
      const len=r(.069,.23)
      f.face([x,y,.058],[x+.026,y,.058],[x+.031,y-len,.02],[x+.022,y-len+.043,.027],
        M.cloth,tint(c,r(.73,1.27)),.94)
    }
  })
}

function loft(f,r,width,height) {
  const wc=min(1.587,width*.453), hc=r(1.32,1.53)
  const sill=r(.765,.928),top=sill+hc
  const color=pick(r,[0xa39274,0xafa084,0xa3957c])
  const edge=width/2
  const k=2.46
  const wall=(x1,x2,y1,y2)=>{
    const w=x2-x1,h=y2-y1
    f.panel((x1+x2)*.5,(y1+y2)*.5,.034,w,h,M.brick,color,
      [.96,1,y2===height?.71:1,y2===height?.7:.98],[(x1+edge)/k,y1/k,w/k,h/k])
  }
  wall(-edge,edge,0,sill)
  wall(-edge,edge,top,height)
  for(const s of [-1,1]){
    wall(s<0?-edge:wc/2,s<0?-wc/2:edge,sill,top)
  }
  casement(f.child(0,sill,.031),r,wc,hc)
  f.w.detail(2,()=>{
    // Hand-fired facing bricks: successive courses are laid half a bond out.
    // The reveal is cut into the courses, including broken headers on the ends.
    const rows=Math.ceil(height/.098)
    const brick=width/Math.round(width/.288)
    const tone=r(.92,1.09)
    for(let j=0;j<rows;j++) {
      const y=j*height/rows
      const h=height/rows
      const start=-edge+(j%2?-.5*brick:0)
      const damp=y<sill?1-.28*Math.exp(-((y-sill)**2)*3):1
      const eaves=1-.32*clamp((y-height+.42)/.42)
      let l=-edge
      while(l<edge-.045){
        const i=Math.floor((l-start)/brick+.5)
        const right=min(edge,start+(i+1)*brick+r(-.013,.014))
        if(y+h>sill&&y<top&&right>-wc*.5&&l<wc*.5) {
          if(l>=-wc*.5-.059&&right<wc*.5+.059){l=right;continue}
        }
        const a=(y+h>sill&&y<top&&l>-.1)?max(l,.5*wc):l
        const b=(y+h>sill&&y<top&&l<-.1)?min(right,-.5*wc):right
        l=right
        if(b-a<.047||r()<.081)continue
        const voids=r()<.092
        const gap=voids?.016:.005
        const u=a+gap,v=b-.004,z=r(.013,.027)
        const paint=pick(r,[0xae9774,0xb39a77,0xbea87e,0x9c8968,0xab997d,0xa38765])
        const light=tone*eaves*mix(damp,1,clamp(abs(u)*.68))
        f.face([u,y+.005,z],[v,y+gap,z+.003],[v-.002,y+h-.004,z+.004],
          [u+r(-.003,.014),y+h-.007,z],M.stone,tint(paint,light*r(.83,1.09)),
          [.84,.76,.98,.93],[r(),r(),(v-u)*1.41,h*1.33])
        if(voids)f.face([u,y+.01,z],[u+.01,y+h-.009,z],[u+.02,y+h-.012,.034],
          [u+.01,y+.007,.034],M.concrete,0x675f4f,.67)
      }
    }
  })
}

function shutter(f,r,width,h,ground=false) {
  const c=ground?0x694e34:pick(r,greens)
  f.panel(0,h*.5,.047,width+.13,h+.12,M.wood,tint(c,.58))
  for(const s of [-1,1]){
    const col=s<0?0x3f4640:0x4d504a
    f.panel(s*width*.25,h*.5,.043,width*.5-.027,h-.035,M.glass,col,.77)
  }
  for(let i=-1;i<=1;i++)
    f.box(i*width*.5,h*.5,.023,.051,h+.014,.053,M.wood,c,.91,7)
  for(const y of [0,h*.58,h])
    f.box(0,y,.007,width+.076,.045,.053,M.wood,c,.9,5)
  f.box(0,-.054,.019,width+.199,.069,.178,M.concrete,0x9d9280,.92,5)
  f.w.detail(1,()=>{
    const n=Math.ceil(width/.137)
    for(let i=1;i<n;i++){
      const u=width*(i/n-.5)
      f.bar([u,-.035,-.036],[u+r(-.009,.008),h+.011,-.036],.009,M.metal,iron,3)
    }
  })
}

function wing(f,r,width,h,sign) {
  const doorWidth=min(1.47,width*.64)
  const gateCenter=width>3.11?sign*max(-.203*width,-width*.5+1.024):0
  const g=f.child(gateCenter,0,0)
  f.panel(0,h*.5,.067,width,h,M.peel,0xb2a28a,[.58,.59,.72,.7])
  f.box(0,.244,.027,width,.552,.109,M.block,0x716953,.87,5)
  g.box(0,1.108,.013,doorWidth+.133,2.243,.127,M.wood,0x43352b,.9,5)
  g.panel(0,1.088,-.055,doorWidth,2.131,M.plank,0x805a43,[.56,.55,.98,.94])
  g.panel(0,1.098,-.058,.025,2.14,M.wood,soot,.87)
  for(const x of [-1,1]){
    const dx=x*doorWidth*.249
    for(const y of [.159,.893,1.971])g.box(dx,y,-.075,doorWidth*.47,.073,.034,M.wood,0x664731,.94,5)
    g.panel(x*.063,1.069,-.073,.047,.151,M.metal,0x534637)
    g.bar([x*.071,1.094,-.085],[x*.068,1.005,-.088],.009,M.metal,0x94805e,4)
  }
  if(width>3.11)shutter(f.child(width*.239*sign,1.139,0),r,min(1.56,width*.32),.793,true)
  const upperCount=width>4.5?2:1
  for(let i=0;i<upperCount;i++){
    const x=((i+.5)/upperCount-.5)*width
    shutter(f.child(x,h-1.939,0),r,min(1.69,width*.72/upperCount),1.369)
  }
  // A thin red fibre cement canopy with a patched lower corner.
  const top=2.713
  const w=doorWidth+.539
  g.face([-w/2,top-.244,-.616],[w/2,top-.216,-.589],[w/2,top,.085],[-w/2,top,.085],
    M.metal,0x7a4939,.87)
  g.face([w*.118,top-.218,-.562],[w*.47,top-.207,-.598],[w*.427,top-.062,-.115],
    [w*.157,top-.087,-.19],M.metal,0x777468,1)
  g.bar([-w/2,top-.259,-.613],[w/2,top-.231,-.589],.025,M.metal,iron,4)
  for(const s of [-1,1])g.bar([s*w*.438,top-.42,.076],[s*w*.438,top-.264,-.557],
    .017,M.metal,iron,4)

  const mount=g.child(-sign*.29,top-.176,-.4)
  mount.bar([0,0,0],[0,-.128,0],.009,M.metal,soot,3)
  mount.bar([0,-.105,0],[0,-.174,0],.043,M.metal,0x57574c,6,.117)
  mount.bar([0,-.175,0],[0,-.239,0],.032,M.light,0xffcc7f,6,.028,1,.73)
  mount.lamp(0,-.257,-.023,.94,.755,3.62)

  // The washing line and a bamboo pole taper towards the adjoining wall.
  const length=width-.335,base=h-2.03
  const a=[-length*.5,base+.18,-.803],b=[length*.5,base+.141,-.844]
  f.bar(a,b,.024,M.wood,0x9a774f,6,.019,true)
  for(const p of [a,b]){
    f.bar(p,[p[0],base+.17,.113],.022,M.metal,iron,4)
    f.bar(p,[p[0],base-.17,.096],.014,M.metal,iron,3)
  }
  f.w.detail(1,()=>clothesLine(f,r,length,base))
}

function clothesLine(f,r,length,base) {
  const count=min(4,floor(length/.661))
  for(let i=0;i<count;i++){
    const t=(i+.5)/count-.5,x=t*length
    const garment=f.child(x,base+.166-.039*t,-.824-.036*t,r(-.098,.15))
    const half=min(.286,.35*length/count)
    const short=r(.351,.466),long=min(.837,base-2.137,r(.713,.891))
    const color=pick(r,[0xada68d,0x9a6368,0x657285,0xb06b73,0xc2a27e,0x4a5263])
    function strip(x1,x2,y1,y2,b1,b2,top,bottom,c,n=6){
      const at=(j,high)=>{
        const k=j/n
        const width=high?x2-x1:b2-b1
        const u=high?x1:b1,v=high?mix(y1,y2,k):mix(top,bottom,k)
        return [u+k*width+.009*cos(7*k),v+.011*sin(14*k),
          -.028+.026*sin(17*k+i)+(high?0:.018)*cos(i*.6)]
      }
      for(let j=0;j<n;j++)garment.face(at(j,0),at(j+1,0),at(j+1,1),at(j,1),M.laundry,
        c,[.93,.96,.8,.92],[j/n,0,1/n,1])
    }
    if(i===0){
      // A short-sleeved shirt with a turned collar hung by both shoulders.
      strip(-half*.803,half*.803,-.059,-.063,-half*.847,half*.86,-.601,-.621,color,8)
      for(const s of [-1,1]){
        strip(s*half*.72,s*half*1.169,-.062,-.136,s*half*.79,s*half*1.12,-.272,-.248,
          tint(color,.94),3)
        garment.face([0,-.147,-.069],[s*.101,-.086,-.063],[s*.09,-.026,-.059],[s*.039,-.026,-.048],
          M.cloth,tint(color,1.231),1)
      }
      garment.bar([0,-.021,0],[0,-.114,0],.006,M.metal,iron,3)
      for(const s of [-1,1])garment.bar([0,-.038,0],[s*.217,-.093,0],.004,M.metal,iron,3)
    }else if(i===1){
      const jeans=pick(r,[0x435466,0x545768,0x484c4c])
      strip(-half*.764,half*.764,.011,-.009,-half*.686,half*.687,-.222,-.222,jeans)
      for(const s of [-1,1])strip(s*.003,s*half*.695,-.187,-.186,s*.033,s*half*.591,
        -long,-long+.031,tint(jeans,s>0?.92:1.06),4)
    }else{
      const w=half*(i===2?.94:.61)
      strip(-w,w,0,0,-w+.031,w+.028,-short,-short+.034,color)
    }
    for(const s of [-1,1]){
      const pin=i===0?.016:.02
      garment.box(s*half*.519,-.003,-.028,pin,i===0?.132:.079,.024,M.wood,0xa07c59,.95,7)
    }
  }
}

// Slightly sagging tile verge and offset timber rafters. Gable ends are closed
// all the way to the ridge, including the higher floor behind the front eave.
function tileRoof(f,r,width,depth,height) {
  const front=-r(.434,.692)
  const mid=depth*r(.455,.528)
  const ridge=height+depth*r(.169,.213)
  const edge=width*.5,span=mid-front
  const tile=pick(r,[0x4d4c44,0x5e594c,0x4d5154,0x59554c])
  const frontTop=height+(ridge-height)*(-front)/span
  const rows=Math.max(11,Math.round(width/.18))
  for(const z of [front,depth]){
    f.face([-edge,height,z],[edge,height,z],[edge,ridge,mid],[-edge,ridge,mid],
      M.roof,tile,1,[0,0,rows/10,abs(z-mid)/1.66])
    f.box(0,height-.092,z<0?z+.038:z-.038,width,.177,.074,M.wood,0x433426,.82,5)
  }
  for(const s of [-1,1]){
    const x=s*edge
    f.face([x-s*.019,height,.034],[x-s*.019,height,depth],[x-s*.019,ridge,mid],
      [x-s*.019,frontTop,.034],M.brick,0x88765f,.77)
    f.bar([x-s*.033,height,front],[x-s*.033,ridge,mid],.032,M.roof,tile,5)
    f.bar([x-s*.033,height,depth],[x-s*.033,ridge,mid],.032,M.roof,tile,5)
  }
  f.panel(0,(frontTop+height)/2,.034,width,frontTop-height+.021,M.wood,0x403328,.8)
  f.bar([-edge,ridge+.03,mid],[edge,ridge+.03,mid],.089,M.roof,tint(tile,.94),6,.092,true)
  f.w.detail(1,()=>{
    for(let j=0;j<rows;j++) {
      const x=(j+.5)*width/rows-edge
      const y=height+r(-.012,.012),z=front-r(.039,.083)
      const c=tint(tile,r(.77,1.1))
      const tileEdge=(u,v,h)=>[x+u,h,v]
      for(const s of [-1,1]){
        f.face(tileEdge(0,z,y+.049),tileEdge(.051*s,z,y-.008),tileEdge(.047*s,mid,ridge),
          tileEdge(0,mid,ridge+.044),M.roof,c,[.86,.58,.68,.96],[0,0,.08,span/1.66])
      }
      if(j%3===1)
        f.box(x,height-.142,front*.5,.084,.081,-front+.096,M.wood,0x65503c,.91,3)
    }
  })
}

function shell(f,r,width,depth,h,base,trim) {
  const half=width/2
  // Continuous foundation, including unseen side and rear faces.
  f.box(0,-1.239,(depth+.018)*.5,width,2.522,depth-.018,M.block,0x696050,.71)
  const floorLine=base
  const lateral = trim===0x9b896c?.034:.067
  for(const s of [-1,1]) {
    const start=lateral
    const side=f.child(s*(half-.019),0,(depth+start)*.5,-s*PI/2)
    const d=depth-start
    side.panel(0,floorLine/2,0,d,floorLine,M.block,0x786e5d,[.54,.46,.9,.94])
    // Close the return where the front course meets the recessed side wall.
    f.box(s*(half-.035),h/2,lateral+.011,.066,h,.044,M.stone,0x887863,.86,7)
    side.panel(0,(h+floorLine)*.5,0,d,h-floorLine,M.brick,trim,[1,.94,.72,.78])
    f.w.detail(1,()=>{
      // Existing bars sit in deep wall vents rather than wide modern windows.
      for(let i=0;i<2;i++){
        const x=d*(i?-.223:.219),y=h-1.066
        side.panel(x,y,-.004,.761,.604,M.wood,0x514439)
        side.panel(x,y,-.009,.659,.49,M.glass,0x293839)
        for(let k=-2;k<=2;k++)side.panel(x+.116*k,y,-.012,.018,.52,M.metal,0x766554)
      }
    })
  }
  f.panel(0,base*.5,depth,width,base,M.block,0x7b725e,[.48,.59,.91,.88])
  f.panel(0,(h+base)*.5,depth,width,h-base,M.brick,trim,[.92,.85,.68,.75])
  f.w.detail(1,()=>{
    const n=Math.ceil(width/2.762)
    for(let i=0;i<n;i++){
      const x=width*((i+.5)/n-.5)
      const y=h-1.38,w=min(width/n*.58,1.077)
      f.panel(x,y,depth+.003,w+.15,1.192,M.wood,wood)
      f.panel(x,y,depth+.006,w,1.063,M.glass,0x48504b,.87)
      for(let j=-1;j<=1;j++)f.panel(x+j*.28*w,y,depth+.009,.029,1.109,M.wood,wood)
      f.panel(x,y+.061,depth+.013,w,.036,M.wood,wood)
    }
  })
  tileRoof(f,r,width,depth,h)
}

// Old surface-mounted services break the outline of the masonry. All low
// collars, pipe returns and their saddles stay inside the narrow street setback.
function service(f,r,width,h,base,sign,next) {
  const half=width*.5
  const x=half-.243
  const z=-.056
  const pipe=pick(r,[0x656761,0x786a57,0x525957])
  const cable=0x262420
  const hub=[x,base+.216,-.09]
  f.bar([x+.042,-.021,z],[x,2.318,z],.032,M.metal,pipe,7)
  f.bar([x,2.318,z],[x-.03,h-.264,-.064],.033,M.metal,pipe,7)
  f.bar([x-.03,h-.264,-.064],[x+.127,h-.132,-.199],.034,M.metal,pipe,6)
  for(const y of [.422,1.787,2.587,base+.241,h-.493]){
    const a=x+.042*(1-y/2.318)
    f.box(a,y,z+.014,.142,.029,.039,M.metal,iron,.86,7)
    f.bar([a,y-.021,z],[a,y+.027,z],.04,M.metal,iron,7,.04)
  }

  // Two generations of wires, one riding the other at the old ceramic cleat.
  const block=[-half+.124,base+.341,-.092]
  const far=[sign*(half+next-.071),base+.207,-.181]
  const near=sign>0?hub:block
  f.wire(block,hub,.239,.012,cable,6)
  f.wire([block[0],block[1]-.055,-.067],[x,base+.253,-.103],.13,.007,0x4a372d,5)
  f.wire(near,far,.215,.01,cable,6)
  f.box(block[0],block[1],-.027,.059,.128,.121,M.wood,0x655139,.89,7)
  f.bar(block,[block[0],block[1],-.143],.034,M.tile,0xb8a379,6,.026,1)
  f.box(x-.188,base+.181,-.036,.221,.302,.114,M.metal,0x736854,.93,5)
  f.panel(x-.188,base+.18,-.097,.179,.261,M.metal,0x87836c,.94)
  f.panel(x-.187,base+.227,-.102,.133,.083,M.glass,0x302f27)
  f.panel(x-.186,base+.227,-.106,.09,.023,M.plain,0x9c987f)
  f.box(x-.188,base+.334,-.058,.259,.027,.202,M.metal,iron,.91,5)
  f.w.detail(2,()=>{
    const coil=t=>[x-.271+.092*cos(t),base-.072+.139*sin(t),-.108+.028*sin(t*.53)]
    for(let j=0;j<8;j++)f.bar(coil(TAU*j/8),coil(TAU*(j+1)/8),.008,M.plain,cable,3)
    f.bar([x-.211,base+.041,-.069],coil(PI*.273),.008,M.metal,cable,3)
    f.face([x-.252,base-.167,-.121],[x-.218,base-.173,-.119],
      [x-.151,base-.469,-.144],[x-.21,base-.39,-.141],M.cloth,0x9e2c20,.93)
    for(let j=0;j<4;j++)f.panel(x-.222+j*.022,base+.226,-.11,.006,.018,M.plain,0x383224)
  })

  // Fig seedlings rooted in an opened joint around the downpipe.
  const tone=pick(r,[0x51652b,0x52682d,0x696c31])
  for(let k=0;k<3;k++){
    const y=base-.138
    const p=[x-r(.018,.121),y,-.062]
    const end=[x-r(.036,.208),y-r(.284,.471),r(-.334,-.184)]
    f.bar(p,end,.005,M.wood,0x655729,3,.002)
    for(let j=0;j<6;j++){
      const t=(j+.44)/6
      const start=p.map((v,i)=>mix(v,end[i],t))
      const dx=(j%2?-1:1)*r(.104,.204),len=r(.093,.159)
      const q=f.child(...start,r(-.14,.116))
      const low=-len*r(.42,1.12)
      const tip=[dx,low,-.046],mid=[dx*.617,.02,-.011]
      const side=[.039,len*.396,-.018]
      const offset=a=>a.map((v,i)=>v+side[i])
      const c=tint(tone,r(.75,1.37))
      q.face([0,0,0],side,offset(mid),mid,M.creeper,c,[.53,.54,.85,.95],[0,0,1,.48])
      q.face(mid,offset(mid),offset(tip),tip,M.creeper,c,[.9,.93,1.12,1],[0,.48,1,.52])
    }
  }
}

export default function arch(f,width,depth,seed=53) {
  const r=rng((seed|0)^0x59780bcf)
  const inner=clamp(width*r(.476,.54),3.694,4.362)
  const next=width-inner
  const sign=r()<.71?1:-1
  const setback=r(.098,.184)
  const main=f.child(-sign*next*.5,0,0)
  const annex=f.child(sign*inner*.5,0,setback)
  const masonry=r(2.984,3.145),height=masonry+r(2.519,2.832)
  const wingH=height-r(.198,.425)
  shell(main,r,inner,depth-.041,height,masonry,0x9b896c)
  shell(annex,r,next,depth-setback-.041,wingH,2.751,0x908066)
  portal(main,r,inner,masonry,seed%4!==0,seed)
  loft(main.child(0,masonry,0),r,inner,height-masonry)
  wing(annex,r,next,wingH,sign)
  const fixtures=rng(0x9765cd99 ^ (seed|0))
  f.w.detail(1,()=>service(main,fixtures,inner,height,masonry,sign,next))
}

// Rust washed down the hinge straps, damage where a chain rubbed at the
// latch, thin exfoliations in the jamb and damp green seams in the voussoirs.
function portalWear(f,seed,radius,outer,spring,z,cap,half){
  const r=rng((seed|0)^0x2289ee71)
  const right=(outer+half)*.5
  const ash=0x987b54
  if(seed===171){
    const q=f.child(right,1.785,-.033)
    q.box(0,0,0,.287,.167,.027,M.metal,0x403c32,.91,1)
    let id=f.w.labels.indexOf(number171)
    if(id<0)id=f.w.labels.push(number171)-1
    q.panel(0,.001,-.016,.273,.152,M.sign,0xffffff,1,[id+.001,.001,.998,.998])
    for(let t of [-1,1]){
      q.panel(t*.117,0,-.019,.013,.011,M.metal,0xa89062)
      q.panel(t*.116,.002,-.02,.008,.002,M.plain,0x463325)
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const y=spring*(j+.015)/6
      const x=side*(radius+r(.05,.152))
      const v=r(.032,.114)
      wearCard(f,x+side*v*.5,y+.009,-.041,v,.024,M.wallLime,0x605a49,.89)
      for(let k=0;k<4;k++){
        const l=r(.006,.018),a=x+v*side*r(-.29,.97),b=y+r(.009,.038)
        wearCard(f,a,b+.004,-.043,l*2,.015,M.wallFlake,tint(0xb5a47d,r(.68,1.03)))
      }
    }
    for(const y of [.284,1.436]){
      const p=f.child(side*radius*.857,y,z-.054)
      p.box(0,0,0,.197,.043,.012,M.metal,0x392e25,.86,1)
      p.panel(0,.015,-.007,.185,.004,M.metal,ash)
      for(const t of [-1,1]){
        p.panel(t*.079,0,-.008,.018,.017,M.metal,0x958164)
        p.panel(t*.079,.001,-.009,.013,.004,M.plain,0x39291f)
        const x=t*.079,d=r(.043,.117)
        p.face([x-.009,-.006,-.007],[x+.009,-.006,-.007],
          [x+.001,-d,.026],[x-.003,-.85*d,.027],M.wood,0x613722,.74)
      }
    }
    for(let j=0;j<24;j++){
      const x=side*r(.078,radius-.091),y=r(.46,1.39),h=r(.057,.269)
      const col=tint(j%3===0?0x483629:0x907559,r(.71,1.19))
      f.face([x-.004,y,z-.019],[x+.006,y+.008,z-.019],[x+.003,y+h,z-.018],[x-.001,y+h*.74,z-.019],
        M.wood,col,.91)
    }
    for(let j=0;j<9;j++){
      const x=side*r(outer+.048,half-.153),y=cap*(1+j%2)/10
      const a=f.child(x,y,-.025)
      const v=r(.029,.078),h=r(.016,.074)
      a.face([-v,0,0],[v,0,0],[v*.63,h*.6,0],[-v*.41,h,0],M.stone,0x53613a,.62)
      a.face([-v,-.004,-.001],[v*.84,-.004,-.001],[v*.26,-h*.51,-.003],[-v*.73,-h*.14,-.004],
        M.stone,0x57583b,.74)
      for(let k=0;k<3;k++){
        const w=r(-v,v),len=r(.046,.166)
        a.face([w-.007,0,-.004],[w+.007,.008,-.004],[w+.013,-len,-.014],[w-.009,-len*.74,-.012],
          M.creeper,tint(0x6e8036,r(.64,1.03)),[.59,.62,.9,.89],[0,0,1,1])
      }
    }
  }
  const lock=f.child(.023,.855,z-.114)
  lock.panel(0,-.006,-.001,.014,.021,M.plain,0x392f24)
  lock.panel(0,.001,-.003,.019,.01,M.metal,0x231e1a)
  for(let j=0;j<12;j++){
    const x=r(-.099,.092),y=r(-.112,-.058)
    lock.face([x-.005,y,.091],[x+.006,y+.001,.091],[x+.015,y+.024,.091],[x+.008,y+.031,.091],
      M.wood,tint(0xa58968,r(.77,1.24)))
  }
}
