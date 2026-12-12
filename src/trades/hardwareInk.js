// Hand-lettered carbon slip, mill labels and brass plate for the iron shop.
// A single small sheet is shared by every occurrence of the shop.
import { addCard, cardUV } from '../inkAtlas.js'
import { M, rng, hypot, cos, sin, TAU, tint, min } from '../math.js'

const pen={
  家:[[43,6,53,15],[12,17,8,32],[12,21,88,16,85,30],[24,35,74,30],[47,35,28,46,9,51],[41,40,52,54,57,74,52,94,35,86],[47,52,29,62,9,68],[52,64,33,80,7,88],[81,41,60,55],[59,49,73,71,92,81]],
  收:[[12,19,11,68,34,57],[36,5,34,91],[59,7,52,27,40,43],[51,28,92,22],[80,26,72,54,58,76,39,92],[49,39,60,61,75,79,94,87]],
  条:[[38,6,25,22,12,30],[30,17,71,13,55,31,32,45,7,51],[25,24,44,36,68,46,93,47],[15,63,83,58],[48,48,47,92,36,87],[34,68,11,86],[63,67,85,82]],
  今:[[48,5,32,23,7,41],[46,12,68,28,94,36],[40,35,55,45],[15,56,79,51,54,81,42,94]],
  王:[[17,18,83,12],[48,17,46,83],[21,53,78,48],[7,89,93,82]],
  补:[[17,9,25,18],[6,30,35,24,2,64],[22,43,20,90],[40,43,31,53],[23,52,38,65],[58,7,56,93],[59,35,90,51]],
  锅:[[19,6,4,35],[15,18,30,17],[8,39,32,36],[4,56,33,53],[20,37,19,87,33,75],[44,10,45,32],[44,11,83,9,82,30,46,32],[40,47,39,94],[39,47,90,44,89,89,77,86],[64,33,61,59,47,75],[63,56,76,72]],
  一:[[9,56,45,52,91,48]],
  二:[[18,28,77,22],[5,80,90,74]],
  三:[[15,20,81,14],[24,51,76,47],[6,88,94,81]],
  四:[[9,16,10,90],[10,17,92,12,89,88],[38,16,35,47,19,68],[61,14,59,59,65,64,81,62],[10,86,89,81]],
  寸:[[7,32,93,27],[63,4,62,88,57,92,40,84],[20,46,37,65]],
  口:[[13,19,16,86],[14,20,85,14,81,84],[16,81,81,76]],
  元:[[18,17,81,11],[9,41,92,36],[38,42,33,65,19,84,7,91],[60,40,58,78,62,87,87,86,92,72]],
  六:[[37,8,54,25],[8,39,92,32],[39,52,28,71,11,90],[65,50,89,83]],
  山:[[12,33,12,84,85,79],[49,9,47,79],[85,30,84,88]],
  城:[[4,34,33,31],[20,10,19,74],[6,80,32,70],[40,28,37,69,29,91],[39,27,94,22],[39,46,58,44,53,70,44,65],[65,6,70,54,78,77,90,93,93,73],[78,6,87,13],[88,39,76,68,50,94]],
  铁:[[19,7,5,32],[16,19,34,16],[9,38,33,35],[4,56,34,51],[20,38,19,86,33,74],[50,12,40,38],[48,27,86,23],[36,51,94,46],[65,5,62,51,54,73,33,92],[65,52,77,76,94,91]],
  钉:[[28,6,7,36],[22,19,46,16],[13,39,44,35],[6,60,45,55],[28,40,25,87,46,72],[49,19,94,14],[73,19,72,85,68,92,54,83]],
  铜:[[17,5,3,32],[13,17,31,15],[7,38,30,34],[3,54,32,51],[17,37,17,87,31,73],[36,13,35,94],[37,14,91,10,90,91,79,86],[43,32,84,28],[47,45,47,73],[47,46,77,42,77,69,47,71]],
  丝:[[30,8,8,42,29,39],[44,22,10,69,43,62],[77,7,53,39,76,37],[92,19,55,65,90,59],[5,90,95,83]],
  小:[[49,8,47,87,32,82],[24,34,18,52,5,68],[71,32,93,65]],
  锁:[[19,6,5,31],[14,19,32,16],[9,36,33,33],[4,53,35,50],[20,37,18,86,34,73],[43,12,55,25],[65,5,64,35],[89,8,78,23],[44,36,43,70],[44,37,87,33,86,68],[65,44,61,69,37,92],[66,69,91,91]],
  厂:[[16,16,90,10],[18,16,18,57,11,82,5,92]],
  五:[[13,17,83,12],[44,16,32,86],[20,46,69,40,66,84],[6,90,93,85]],
  金:[[49,6,29,29,5,45],[48,9,67,27,94,39],[23,42,74,38],[15,61,83,55],[49,40,47,89],[20,70,31,80],[78,64,63,79],[8,93,93,85]],
  重:[[76,6,21,14],[8,25,92,20],[19,35,19,66],[19,35,82,31,81,62,19,64],[19,50,80,46],[49,11,48,90],[14,78,87,73],[6,92,93,87]],
  庆:[[43,5,57,14],[20,22,92,17],[20,22,17,60,7,92],[26,49,89,43],[57,25,52,57,42,76,22,92],[57,49,69,71,93,87]],
  台:[[49,6,19,39,84,33],[68,17,92,42],[20,54,21,93],[21,54,82,49,80,91],[21,88,81,84]],
  秤:[[37,7,7,17],[5,37,39,31],[24,13,22,92],[20,37,5,68],[24,42,39,57],[45,18,91,14],[46,29,53,47],[89,26,80,44],[40,61,94,55],[67,18,66,94]],
  合:[[47,5,27,25,5,43],[47,9,63,24,93,37],[25,42,73,39],[21,57,22,92],[21,58,80,54,80,90],[22,87,80,84]],
  格:[[6,31,40,28],[22,6,20,94],[21,33,6,67],[24,41,38,56],[61,5,39,33],[54,17,86,14,73,36,56,51,33,61],[45,26,70,44,95,50],[46,61,46,93],[47,62,84,58,84,91],[46,89,84,86]],
  已:[[15,17,81,12,80,49],[17,48,80,44],[17,32,16,75,22,86,82,85,91,78,93,66]],
  货:[[30,6,6,26],[21,18,21,45],[54,6,53,31,58,37,86,35,92,23],[86,8,46,26],[22,49,21,75],[22,49,79,46,78,73],[50,54,46,74,34,85,8,93],[55,76,89,91]],
  单:[[25,5,36,18],[73,4,60,17],[18,25,18,60],[19,25,82,22,81,58,17,60],[19,43,81,39],[51,25,48,94],[6,78,94,72]]
}

const key='old-iron-shop-ink',widthPx=448,heightPx=384
const tiles={
  bill:[4,4,236,162],plate:[248,4,196,79],stamp:[248,91,94,75],owner:[350,91,94,75],
  inch1:[4,174,104,52],inch2:[116,174,104,52],inch3:[228,174,104,52],inch4:[340,174,104,52],
  mill:[4,234,141,76],carton:[153,234,141,76],shop:[302,234,141,76],
  weight:[4,318,249,61],check:[261,318,182,61]
}

// Vary pressure on either side of the pen centreline. The final stroke is
// lifted clear of the paper, leaving an asymmetrical tapered tip.
function draw(c){
  const r=rng(925617)
  const penBlue='#1c3861',red='#933d2b',black='#352b22',cream='#e4d3a8'
  const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  const line=(x,y,w,h,col,t=1)=>{c.strokeStyle=col;c.lineWidth=t;c.strokeRect(x,y,w,h)}
  function text(str,x,y,size,color,hand=false){
    c.fillStyle=color
    for(const ch of str){
      c.save()
      c.translate(x,y+(hand?r(-1.7,1.61):r(-.35,.35)))
      c.scale(size*.01,size*.01)
      c.transform(1,hand?r(-.126,.086):0,hand?-.127:-.017,1,hand?8:1,0)
      for(const path of pen[ch]){
        const weight=hand?r(2.4,3.93):4.81
        const bias=r(-1.23,1.31)
        for(let k=0;k<path.length-2;k+=2){
          const [a,b,u,v]=path.slice(k,k+4)
          const dx=u-a,dy=v-b,n=hypot(dx,dy)
          const px=-dy/n,py=dx/n,ux=dx/n,uy=dy/n
          const w=k===0?weight*.82:weight
          const tip=k===path.length-4&&hand?weight*.3:weight*.91
          const xm=(a+u)*.5,ym=(b+v)*.5
          c.beginPath()
          c.moveTo(a+px*w-ux,b+py*w-uy)
          c.quadraticCurveTo(xm+px*(weight*1.15+bias),ym+py*(weight*1.15+bias),u+px*tip+ux,v+py*tip+uy)
          c.lineTo(u-px*tip+ux*2,v-py*tip+uy*2)
          c.quadraticCurveTo(xm-px*(weight-bias),ym-py*(weight-bias),a-px*w-ux,b-py*w-uy)
          c.quadraticCurveTo(a-ux*w,b-uy*w,a+px*w-ux,b+py*w-uy)
          c.fill()
        }
      }
      c.restore()
      x+=size*(hand?r(.983,1.092):1.044)
    }
  }
  for(const [name,[x,y,w,h]] of Object.entries(tiles)){
    c.save()
    c.translate(x,y)
    c.beginPath();c.rect(-3,-3,w+6,h+6);c.clip()
    const index=['inch1','inch2','inch3','inch4'].indexOf(name)
    const col=({bill:'#d7c7a5',plate:'#3c524c',stamp:'#c4af7c',mill:'#ddc489',
      carton:'#d9c7a5',shop:'#c8c9ac',weight:'#bdac79',check:'#cbbaa5'})[name]||cream
    rect(-3,-3,w+6,h+6,col)
    if(name==='bill'){
      text('收条',80,12,29,red)
      rect(13,44,210,1,red);rect(13,47,210,1,red)
      for(const y of [78,111,145])rect(13,y,210,1,'#9b9686')
      text('今收',19,51,23,penBlue,true)
      text('王家',121,49,24,penBlue,true)
      text('补锅一口',17,82,24,penBlue,true)
      text('六元',161,81,26,penBlue,true)
      c.save();c.translate(141,111);c.rotate(-.11)
      line(0,0,65,33,red,2)
      text('已收',6,4,25,red);c.restore()
      c.beginPath();c.moveTo(19,134);c.quadraticCurveTo(94,101,69,134);c.quadraticCurveTo(51,147,112,127)
      c.strokeStyle=penBlue;c.lineWidth=1.62;c.stroke()
    }else if(index>=0){
      text(['一寸','二寸','三寸','四寸'][index],11,5,40,black,true)
    }else if(name==='plate'||name==='weight'){
      const color=name==='plate'?cream:black
      line(4,4,w-8,h-8,color,1.4)
      if(name==='plate'){
        text('山城台秤',28,10,33,color)
        text('重庆五金厂',42,50,20,color)
      }else{
        text('重庆五金厂',26,11,38,color)
      }
    }else if(name==='owner'){
      text('王家',6,15,39,penBlue,true)
      rect(6,59,80,1,red)
    }else if(name==='check'||name==='stamp'){
      line(4,4,w-8,h-8,red,2)
      if(name==='check')text('合格',w*.239,h*.103,h*.764,red)
      else text('货单',9,19,36,red)
    }else{
      const ink=name==='mill'?red:name==='carton'?penBlue:'#314636'
      line(4,4,w-8,h-8,ink,1.5)
      rect(7,48,w-14,2,ink)
      text(name==='mill'?'铁钉':name==='carton'?'铜丝':'铁锁',33,9,36,ink)
      text('山城五金厂',23,52,18,ink)
    }
    for(let i=0;i<w*h*.081;i++){
      c.globalAlpha=r(.07,.29)
      rect(r(0,w),r(0,h),r(.19,1.32),r(.32,1.49),r()<.6?col:'#604e2f')
    }
    c.globalAlpha=.134
    for(let i=0;i<12;i++)rect(r(0,w),r(0,h),r(1,14),r(.32,1.6),i%2?'#fffbd1':'#744321')
    c.restore()
  }
}

// Register once before letters() packs the world. The page object also
// serves as a stable lookup for blocks built before the atlas exists.
const sheet={key,widthPx,heightPx,kind:'vector',label:'五金货单',bg:0xcab694,fg:0x443121,
  w:.4,h:.342,paint:draw}
addCard(key,widthPx,heightPx,draw)

function inkUV(w,name){
  let base
  if(w.printed)base=cardUV(w.printed,key)
  else{
    let id=w.labels.indexOf(sheet)
    if(id<0)id=w.labels.push(sheet)-1
    base=[id,0,1,1]
  }
  if(!base)return null
  const [x,y,width,height]=tiles[name]
  return [base[0]+base[2]*(x+.5)/widthPx,base[1]+base[3]*(1-(y+height-.5)/heightPx),
    base[2]*(width-1)/widthPx,base[3]*(height-1)/heightPx]
}

function label(f,name,x,y,z,w,h,shade=.97){
  const uv=inkUV(f.w,name)
  if(uv)f.panel(x,y,z,w,h,M.sticker,0xffffff,shade,uv)
}

const gold=0xb99863,steel=0x726b59,oxide=0x693d29

// Straps and paper overlap in different ways on each package. The tied
// packages receive a smaller ticket slipped under the binding.
export function packageTag(g,row,j,d,h,bias){
  // In this street the upper shelf has gaps. Stagger the bundles so a
  // missing carton doesn't leave three identical tickets side by side.
  const name=['mill','carton','shop'][(row*2+j+Math.floor(j/5))%3]
  if(bias===null){
    const radius=d*.441
    label(g,'check',0,h*.46,-radius,d*.505,min(.077,h*.405))
    for(const s of [-1,1]){
      const a=s*d*.3335,b=s*d*.369
      g.face([a,h*.235,-d*.427],[b,h*.243,-d*.182],[b,h*.749,-d*.204],[a,h*.765,-d*.427],
        M.cloth,0xbaa97e,[.87,.54,.74,.964])
    }
    return
  }
  const tied=bias>=-.082
  const height=min(h*(tied?.382:.582),d*.349)
  const width=min(d*(tied?.53:.693),height*2.23)
  const y=h*(tied?.521+bias:.58)
  const x=tied?d*.136:0
  label(g,name,x,y,-.124,width,height)
  const top=y+height*.5
  g.face([x-width*.5,top,-.124],[x+width*.5,top,-.124],[x+width*.473,top+.003,-.116],
    [x-width*.503,top+.002,-.116],M.cloth,0xb9a573,.77)
  g.face([x+width*.398,y-height*.49,-.125],[x+width*.502,y-height*.51,-.129],
    [x+width*.5,y-height*.231,-.124],[x+width*.43,y-height*.404,-.126],M.cloth,0xbba77d)
}

// A dog-eared receipt, two older layers and the spring clip holding them.
function repairSlip(g){
  const w=.226,h=.155
  for(let i=0;i<3;i++){
    const z=-.002-i*.003
    g.face([-.111-i*.003,-.096+i*.004,z],[.124,-.079-i*.003,z-.008],
      [.112,.073,z],[i*.003-.11,.092,z],M.cloth,[0x756144,0xb4a37d,0xe0be8c][i])
  }
  const uv=inkUV(g.w,'bill')
  if(uv){
    const at=(i,j)=>{
      const a=i/4,b=j/3
      return [w*(a-.5)+.011*(b-.5),h*(b-.5)+.018*(.5-a),
        -.012-.008*(1-b)-.009*(1-b)*a**5-.0017*sin(3*i)]
    }
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      g.face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),M.sticker,0xffffff,
        [.95,.982,1,.964],[uv[0]+uv[2]*i/4,uv[1]+uv[3]*j/3,uv[2]/4,uv[3]/3])
    }
  }
  g.box(.007,.081,.008,.023,.023,.022,M.metal,oxide,.84,7)
  g.box(.007,.081,-.012,.056,.021,.031,M.metal,steel,.96,1)
  g.panel(.007,.077,-.029,.05,.013,M.glass,0xb5a57f)
  for(const s of [-1,1])g.bar([s*.014+.007,.079,-.029],[s*.012+.007,.116,-.006],
    .002,M.metal,0x93856c,3)
  g.bar([-.005,.116,-.006],[.019,.116,-.006],.002,M.metal,0x93856c,3)
}

// A blue cloth spine, compressed page signatures and short wooden pencil.
function notebook(g,r){
  g.box(0,.003,0,.241,.006,.147,M.cloth,0x4e5e54,1,4)
  g.box(0,.012,0,.234,.012,.141,M.cloth,0xc5b788,1,6)
  for(let j=0;j<4;j++)g.panel(r(-.008,.009),.008+.0024*j,-.071,.204,.0008,M.cloth,0x76674d)
  g.box(0,.019,0,.244,.004,.148,M.cloth,0x657a6b,1,4)
  g.box(-.112,.011,0,.023,.022,.15,M.cloth,0x303c49,.9,4)
  const uv=inkUV(g.w,'stamp')
  if(uv)g.floor(.025,.022,.018,.073,.05,M.sticker,0xffffff,1,uv)
  g.bar([-.075,.027,-.055],[.062,.027,-.033],.005,M.wood,0x983621,5)
  g.bar([.062,.027,-.033],[.076,.027,-.031],.005,M.wood,0xd1b076,5,.002)
  g.bar([.076,.027,-.031],[.081,.027,-.03],.002,M.plain,0x2c2d28,4,.0005)
  g.bar([-.075,.027,-.055],[-.082,.027,-.056],.0054,M.glass,steel,5,.0054,1)
}

// The visible top layer is made from loose nails. Shafts vary in length
// with the handwritten 寸 marks on each of the four sorting bins.
function nails(f,i,r){
  f.box(0,.075,-.163,.107,.053,.005,M.cloth,0xbca679,.89,1)
  label(f,'inch'+(i+1),0,.075,-.166,.106,.052)
  const length=(i+1)*.033
  // Nail bundles run roughly along a bin, but the upper handful has
  // rolled off at different angles. The worn heads catch the alley light.
  const count=32-i*4
  for(let j=0;j<count;j++){
    const y=.0953+Math.floor(j/9)*.0043
    const x=r(-.059,.059),z=r(-.136+length*.5,.131-length*.5)
    const angle=r(-.46,.49)+(j%2?Math.PI:0)
    const g=f.child(x,y,z,angle)
    const a=length*r(.443,.498),radius=.00136+i*.00036
    const c=tint(j%7?steel:oxide,r(.72,1.33))
    const l=[0,-radius,-a],p=[0,radius,-a],q=[radius,0,-a],s=[-radius,0,-a]
    const u=[radius,0,a-.008],v=[0,radius,a-.008],b=[-radius,0,a-.008],tip=[0,0,a]
    g.face(q,p,v,u,M.metal,c)
    g.face(p,s,b,v,M.glass,c)
    g.face(u,v,tip,tip,M.metal,c)
    g.face(v,b,tip,tip,M.glass,c)
    g.face(l,q,u,tip,M.metal,c,.8)
    g.face(l,s,b,tip,M.metal,c,.69)
    const h=radius*1.95
    g.face([-h,-h,-a],[h,-h,-a],[h,h,-a],[-h,h,-a],M.metal,c)
    g.face([-h,h,-a],[h,h,-a],[h,h,-a-.002],[-h,h,-a-.002],M.glass,tint(c,1.13))
  }
}

export function finishCounter(g,w){
  const u=w/2,t=g.child(u-.518,.76,.16,.024)
  const r=rng(1629+Math.floor(1537*w))
  for(let i=0;i<4;i++)nails(t.child((i-1.5)*.219,0,0),i,r)
  notebook(g.child(u-.509,.76,.459,-.118),r)
  repairSlip(g.child(-u+.239,.485,-.106))
  // Nail holes and wrench scars on the front board, never beyond the kerb.
  for(let j=0;j<17;j++){
    const x=r(-u+.035,u-.089),y=r(.699,.746)
    g.face([x,y,-.116],[x+r(.018,.055),y-.005,-.116],[x+.043,y+.001,-.116],
      [x+.012,y+.007,-.116],M.wood,r()<.57?0x483328:0xb98953,.95)
  }
  const x=u-.237
  g.box(x,.44,-.096,.211,.07,.011,M.metal,oxide,.89,1)
  label(g,'weight',x,.44,-.103,.203,.059)
  for(const t of [-1,1])g.panel(x+t*.093,.439,-.105,.006,.006,M.glass,gold)
}

export function finishScale(g){
  label(g,'plate',0,.024,-.122,.088,.035)
  for(const s of [-1,1])g.panel(s*.04,.023,-.123,.003,.003,M.glass,gold)
  const ink=0x544a38
  for(let j=0;j<16;j++){
    const a=(j+.5)*TAU/16
    g.panel(.081*sin(a),.139+.081*cos(a),-.117,.0018,.0034,M.plain,ink)
  }
}

export function finishForge(g){
  const r=rng(4176)
  // Small dimpled rivets and burnt-on drips under the folded hood seam.
  for(let j=-4;j<=4;j++){
    const x=j*.112
    g.panel(x,1.496,.135,.015,.014,M.metal,tint(steel,r(.7,1.22)))
    g.panel(x,1.499,.133,.008,.003,M.glass,gold)
  }
  for(let i=0;i<14;i++){
    const x=r(-.48,.475),h=r(.01,.051)
    g.face([x-.001,1.521-h,.134],[x+.003,1.521-h,.134],[x+.011,1.522,.134],
      [x-.008,1.523,.134],M.metal,tint(oxide,r(.47,1.14)))
  }
  for(let j=0;j<11;j++){
    const x=r(-.39,.377),z=r(.115,.261)
    g.floor(x,.741,z,r(.006,.025),r(.008,.017),M.stone,tint(steel,r(.396,.896)))
  }
}

// Repairs follow the polygonal profile of the hanging pan, including the
// shallow flat at its base. The small owner tag is tied to the lower handle.
export function repairWok(g,at){
  const segment=TAU/18
  const point=(x,y,h)=>{
    const angle=Math.atan2(y,x),mid=(Math.floor(angle/segment)+.5)*segment
    const t=hypot(x,y)*cos(angle-mid)/cos(segment*.5)
    const z=t<.603?.608*(1-.603*t):.608*(1+.603)*(1-t)
    return at(x,y,z-h)
  }
  for(const [x,y,r] of [[-.235,-.183,.043],[-.143,-.327,.032],[-.275,-.246,.026]]){
    const p=(i,t,d)=>{
      const a=i*TAU/7,q=t*r*(1+.077*cos(3*a))
      return point(x+q*cos(a),y+q*.83*sin(a),d)
    }
    for(let i=0;i<7;i++){
      g.face(p(i,1.35,.007),p(i+1,1.35,.007),p(i+1,.838,.014),p(i,.838,.014),
        M.metal,i%3===1?oxide:0x292521)
      g.face(p(i,.838,.014),p(i+1,.838,.014),point(x,y,.021),point(x,y,.021),
        M.metal,0x98856a,[.72,.85,1.032,1.032])
    }
  }
  const tag=g.child(...at(0,-1.16,.006),-.085)
  for(const s of [-1,1])tag.bar([s*.003,.003,s*.007],[.003,-.056,-.008],
    .0018,M.cloth,0x9c533b,3)
  tag.face([-.047,-.122,-.012],[.052,-.118,-.011],[.048,-.042,-.004],[-.05,-.049,-.006],
    M.cloth,0xae9262)
  const uv=inkUV(g.w,'owner')
  if(uv)tag.face([-.043,-.113,-.013],[.047,-.109,-.012],[.044,-.056,-.007],[-.046,-.061,-.008],
    M.sticker,0xffffff,.97,uv)
  tag.panel(.003,-.052,-.009,.007,.007,M.metal,oxide)
}
