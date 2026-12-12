import { M, PI, TAU, sin, cos, rng, tint, floor, unit, sub, cross, plus, times } from '../math.js'
import { addCard, specialCards } from '../inkAtlas.js'

// A fascia painted on the end of the serving hatch. Four hand-cut brush
// silhouettes, in their own 100-unit squares. The rubs follow the grain.
const strokes = [
  'M48 4 Q61 5 64 13 Q44 32 29 42 L53 40 52 48 Q32 48 19 55 L11 44 Q25 40 48 4Z M68 26 L81 34 Q58 60 29 79 L78 74 82 80 Q49 85 15 94 L8 82 Q35 72 68 26Z M61 59 Q82 62 92 81 Q96 92 86 93 Q79 75 61 59Z',
  'M8 10 L88 4 96 12 11 18Z M68 12 L79 9 76 45 67 46Z M21 21 L30 22 32 42 23 44Z M28 23 L52 19 59 22 57 42 49 43 49 26 28 29Z M26 37 L54 34 53 41 27 43Z M2 51 L91 45 99 53 6 59Z M69 53 L80 51 78 91 Q72 104 53 87 L68 88Z M18 61 L28 62 30 88 21 89Z M26 62 L51 58 59 62 57 84 48 85 49 66 25 70Z M25 81 L53 77 52 84 25 88Z',
  'M42 3 L54 6 52 36 43 37Z M49 16 L81 12 90 20 50 24Z M10 32 L21 35 23 95 13 97Z M18 35 L81 29 90 35 87 93 76 95 78 39 18 44Z M20 86 L82 81 82 90 20 95Z M29 49 Q57 55 72 70 L68 79 Q56 64 29 49Z M60 41 L71 46 Q59 68 24 80 Q50 62 60 41Z',
  'M6 15 L89 10 95 16 10 22Z M23 4 L34 6 36 26 28 27Z M64 2 L75 5 64 25 57 24Z M73 21 L82 28 Q48 35 16 33Z M19 36 Q36 39 35 49 L29 52Z M42 34 Q55 36 56 47 L49 51Z M72 31 L84 35 Q72 48 59 51Z M5 59 L91 53 97 60 9 67Z M43 48 L55 49 53 95 46 99 44 90Z M44 59 L51 64 Q29 88 2 91 Q29 74 44 59Z M54 61 Q80 79 98 80 L88 92 Q70 84 52 64Z'
]
const marquee = 'cooked:yaoge'
addCard(marquee,208,896,(c,W,H)=>{
  const r=rng(8894)
  const grad=c.createLinearGradient(0,0,W,.09*H)
  grad.addColorStop(0,'#622c20')
  grad.addColorStop(.43,'#953a22')
  grad.addColorStop(.95,'#772616')
  c.fillStyle=grad
  c.fillRect(0,0,W,H)
  c.strokeStyle='#d2ab66'
  c.lineWidth=2.6
  c.strokeRect(9,10,W-18,H-20)
  for(const [i,d] of strokes.entries()){
    c.save()
    c.translate(W*.49,(i+.5)*H*.239+19)
    c.rotate([-.05,.021,-.032,.016][i])
    c.scale(1.78,1.92)
    c.translate(-50,-50)
    const shape=new Path2D(d)
    c.fillStyle='#431b0e'
    c.fill(shape)
    c.translate(-1.5,-1.7)
    c.fillStyle=['#eac991','#f7d894','#f8cd79','#efc47e'][i]
    c.fill(shape)
    c.restore()
  }
  for(let i=0;i<4900;i++){
    const x=r(0,W),y=r(0,H)
    const edge=x<16||x>W-16||y>H-31
    c.fillStyle=r()<.6?'#3d281b':'#f8dd98'
    c.globalAlpha=r(.03,edge?.79:.31)
    c.fillRect(x,y,r(.3,edge?4.3:1.7),r(.6,12))
  }
  c.globalAlpha=1
})

// Smaller tickets are grease pencil on scraps from a yellow ledger.
// Drawing each stroke separately varies pressure without a system font.
const pencil = {
  今:'M48 6Q33 31 4 43M48 7Q65 27 95 40M41 37L55 48M20 59L78 56Q72 73 51 94',
  日:'M19 13L20 94M21 14L80 9L77 91M23 49L76 46M21 87L76 84',
  现:'M6 20L37 16M8 47L35 45M21 21L19 75M5 83L36 69M45 14L45 65M46 13L85 10L83 63M65 26Q66 81 32 93M68 61L67 84Q68 94 88 89L94 78',
  卤:'M46 5L45 35M47 19L80 15M14 35L18 95M15 37Q56 31 85 32L82 91M19 89L82 86M31 48Q56 57 69 74M64 44Q52 64 30 79',
  鹅:'M33 8L6 17M4 33L53 29M20 16L19 86Q18 98 7 85M6 61L32 49M35 7Q34 76 52 89L56 76M45 11L51 19M48 43L27 80M75 6L68 17M61 19L60 63L94 60Q95 96 79 92M61 18L90 17L87 46L76 45M71 26L78 35M60 78L84 75',
  牛:'M26 14Q21 35 9 42M22 29L79 25M49 7L48 94M5 58Q44 56 94 53',
  肉:'M14 26L15 95M14 25L85 21L84 91L70 84M48 5Q48 36 26 48M46 31L70 46M49 47Q47 67 24 80M47 62L72 76',
  豆:'M9 16L86 12M24 30L24 56M24 30L78 26L76 53L24 55M27 64L36 80M69 61L57 84M6 91L93 86',
  干:'M19 17L83 13M48 17L49 94M6 49L94 44'
}
function ticket(text){
  const key='cooked:'+text
  const widthPx=93*text.length,heightPx=104
  const paint=(c,W,H)=>{
    const r=rng(text.charCodeAt(0)*721)
    c.fillStyle=text.length>2?'#e3b97e':'#e1c78e'
    c.fillRect(0,0,W,H)
    c.fillStyle='#bc723c47'
    c.fillRect(0,5,W,1.5)
    c.fillRect(0,H-8,W,1.5)
    for(let i=0;i<390;i++){
      c.fillStyle=r()>.44?'#5b341940':'#ffe9af5b'
      c.fillRect(r()*W,r()*H,r(.5,2),r(.6,2.9))
    }
    c.strokeStyle=text.length>2?'#903122':'#512319'
    c.lineCap='round'
    c.lineJoin='round'
    for(let j=0;j<text.length;j++){
      c.save()
      c.translate((j+.52)*W/text.length+r(-3,3),H*.49+r(-3,3))
      c.rotate(r(-.072,.055))
      c.transform(.826,-.017,-.071,.844,-36.5,-41.3)
      for(const path of pencil[text[j]].slice(1).split('M')){
        c.lineWidth=r(4.7,8.2)
        c.stroke(new Path2D('M'+path))
      }
      c.restore()
    }
  }
  addCard(key,widthPx,heightPx,paint)
  return {key,widthPx,heightPx,paint}
}
const ticketNames=['卤鹅','牛肉','豆干','今日现卤']
const tags=ticketNames.map(ticket)
function slip(f,j,x,y,z,w,h){
  f.sign(x,y,z,w,h,ticketNames[j],0xd5bc76,0x622217,'ink')
  Object.assign(f.w.labels.at(-1),tags[j])
}

// A single painted skin pattern shared by all five birds. The wrap
// seam on each body is tucked under the folded wing.
const broth='cooked:broth'
function glaze(c,W,H){
  const r=rng(50213)
  const wash=c.createLinearGradient(0,0,0,H)
  for(const [at,col] of [[0,'#6e280d'],[.24,'#bb561e'],[.59,'#ba5320'],[.85,'#9c3f15'],[1,'#512311']]){
    wash.addColorStop(at,col)
  }
  c.fillStyle=wash
  c.fillRect(0,0,W,H)
  for(let j=0;j<190;j++){
    const x=W*r(),y=H*r(),a=r(4,35)
    const tone=c.createRadialGradient(x,y,.01,x,y,a)
    tone.addColorStop(0,r()<.54?'#ffd5804b':'#47160652')
    tone.addColorStop(1,'#461c0500')
    c.fillStyle=tone
    c.fillRect(x-a,y-a,2*a,2*a)
  }
  for(let i=0;i<3880;i++){
    const x=W*r(),y=H*r(),a=r(.4,1.64),b=r(.3,1.2)
    c.fillStyle='#7127115e'
    c.beginPath()
    c.ellipse(x,y,a,b,r(-.8,.8),0,TAU)
    c.fill()
    c.fillStyle=r()<.17?'#ffd18e93':'#ffd18e38'
    c.fillRect(x-a,y-b,a*1.62,.83)
  }
  for(let i=0;i<43;i++){
    const x=W*r(),y=H*r(),a=r(.3,1.8)
    c.fillStyle='#491806a1'
    c.beginPath()
    c.ellipse(x,y,a,a*.7,r(-.71,.71),0,TAU)
    c.fill()
  }
}
addCard(broth,328,214,glaze)

const wood=0x614236, ink=0x27211b, steel=0x9ea398, rust=0x6d4024, jade=0x3b6059
const beam=(f,a,b,r,c,m=M.metal)=>f.bar(a,b,r,m,c,4)

function upper(f,w,d,r){
  const a=w/2, b=d/2, h=r(5.86,6.19), top=h+r(1.18,1.49)
  const grey=tint(0xb3a787,r(.86,1.06)), brick=tint(0x805039,r(.86,1.05))
  // The service recess ends at a real wall. The two end piers return from
  // this wall to the street, leaving no line of sight into the house.
  f.box(0,-1.21,b,w,2.58,d,M.block,0x655c4a,[.39,.45,.8,.68])
  f.box(0,1.53,b+.74,w,2.9,d-1.48,M.brick,brick,[.5,.58,.67,.61],6)
  f.box(0,(h+2.98)/2,b,w,h-2.98,d,M.peel,grey,[.72,.85,.91,.74],2)
  f.box(0,3.061,.04,w,.177,.31,M.concrete,0x857968,.83,5)
  const ridge=d*.54, tile=tint(0x494841,r(.9,1.24)), roofEdge=h-.41*(top-h)/ridge
  for(const s of [-1,1]){
    const side=f.child(s*a,0,b,-s*PI/2), summit=s*(ridge-b)
    side.face([-b,h,0],[b,h,0],[summit,top,0],[summit,top,0],M.brick,brick,.9,[0,0,d/2.45,1.32/2.45])
    side.panel(0,3.06,-.002,d,.174,M.concrete,0x7e7768)
    side.panel(summit,h+.36,-.003,.55,.29,M.plank,ink)
    side.panel(0,1.52,-.004,d,2.8,M.peel,tint(grey,.79),[.51,.44,.83,.71])
    side.panel(0,.37,-.009,d,.57,M.block,0x696155)
    side.panel(0,h-.056,-.005,d,.125,M.wood,wood)
    for(const i of [-1,1]){
      const x=d*.218*i
      casement(side.child(x,4.47,-.009),1.16,r,false)
      if(i===s)casement(side.child(x,1.91,-.014),.96,r,false)
    }
    for(let j=0;j<4;j++){
      const x=d*r(-.4,.4), width=r(.03,.19), y=r(3.4,5.1)
      side.face([x,y,-.003],[x+width,y+.12,-.003],[x+width*1.27,h-.124,-.003],[x-width*.21,h-.124,-.003],M.peel,tint(grey,.81),[1,.92,.55,.74])
    }
  }
  const rear=f.child(0,0,d,PI)
  rear.panel(0,1.54,-.003,w,2.88,M.peel,grey,.75)
  rear.panel(0,.34,-.007,w,.52,M.block,0x5e5545)
  for(const s of [-1,1]){
    casement(rear.child(s*w*.23,4.47,-.007),1.43,r,false)
    casement(rear.child(s*w*.23,1.76,-.01),1.16,r,false)
  }
  rear.panel(0,1.18,-.012,.98,2.18,M.plank,wood)
  rear.panel(0,1.97,-.015,.79,.46,M.mesh,ink)
  // A long strip of enclosed timber bay window, added over the shop.
  const span=w*.492,x=-w*.202
  const bay=f.child(x,0,0)
  bay.box(0,4.451,-.148,span,2.415,.3,M.plank,tint(wood,.79),.96,1)
  bay.box(0,3.245,-.207,span+.12,.121,.417,M.wood,wood,.91,1)
  for(const i of [-1,1])casement(bay.child(i*span*.236,4.61,-.302),span*.452,r,true)
  casement(f.child(w*.277,4.48,-.004),w*.258,r,true)
  for(const i of [-1,1]){
    const u=i*span*.37
    beam(bay,[u,2.86,-.025],[u,3.224,-.36],.044,wood,M.wood)
    bay.panel(u,3.59,-.303,span*.16,.46,M.wood,tint(wood,.77))
  }
  f.face([-a,roofEdge,-.41],[a,roofEdge,-.41],[a,top,ridge],[-a,top,ridge],M.roof,tile,.95,[0,0,w/1.58,(ridge+.41)/1.58])
  f.face([-a,top,ridge],[a,top,ridge],[a,h,d],[-a,h,d],M.roof,tint(tile,.87),1,[0,0,w/1.58,(d-ridge)/1.58])
  f.box(0,top+.03,ridge,w,.129,.246,M.roof,tint(tile,1.31))
  f.box(0,roofEdge-.082,-.198,w,.18,.424,M.wood,0x4c3828,.77)
  for(const x of [-a,a]){
    f.face([x,roofEdge-.04,-.41],[x,roofEdge-.04,0],[x,h,0],[x,roofEdge,-.41],M.wood,wood,.76)
  }
  const flue=f.child(w*.33,top,ridge+.45)
  flue.box(0,.025,0,.41,1.34,.459,M.brick,tint(brick,.81))
  flue.box(0,.704,0,.5,.079,.537,M.concrete,0x555149)
  flue.floor(0,.745,0,.29,.322,M.plain,ink)
  f.w.detail(1,()=>{
    for(let i=-a+.13;i<a-.086;i+=.198)
      f.panel(i,roofEdge+r(-.019,.021),-.414,.188,r(.046,.091),M.roof,tint(tile,r(.8,1.37)))
    for(let i=-a+.21;i<a-.15;i+=.42)
      f.box(i,roofEdge-.177,-.241,.071,.075,.341,M.wood,wood,.78,7)
    f.wire([-a+.13,3.431,-.365],[a-.1,3.677,-.379],.253,.014,ink,7)
    f.wire([-a+.13,3.43,-.372],[a-.1,3.802,-.362],.334,.009,0x443c31,7)
    for(const s of [-1,1]){
      const x=s*(a-(s===1?.1:.13)), y=s===1?3.677:3.431
      beam(f,[x,y,0],[x,y,-.384],.021,rust)
      f.bar([x,y-.044,-.369],[x,y+.148,-.369],.017,M.metal,0x665c4b,5)
      for(const lift of [0,s===1?.125:0.056])
        f.bar([x,y+lift-.013,-.369],[x,y+lift+.017,-.369],.035,M.plain,0xa4987a,5,.028)
    }
  })
  return roofEdge
}

function casement(f,w,r,front){
  const c=tint(r()<.57?jade:wood,r(.84,1.33)), glass=r()<.5?0x455250:0x555341
  f.panel(0,0,0,w,1.36,M.wood,c,.86)
  f.panel(0,0,-.004,w-.11,1.24,M.glass,glass,[.79,.92,.45,.38])
  f.panel(.029,.28,-.009,w-.06,.053,M.wood,c)
  f.panel(.015,0,-.013,.07,1.32,M.wood,c)
  f.panel(0,-.726,-.016,w+.108,.096,M.concrete,0xa59573,.87)
  if(!front)return
  const s=r()<.5?-1:1
  f.face([s*.21*w,-.578,-.008],[s*.439*w,-.601,-.008],[s*.439*w,.61,-.008],[s*.059*w,.61,-.008],M.cloth,tint(0xb59e7e,r(.52,.91)),[.62,.66,.33,.47])
  f.box(0,-.753,-.066,w+.144,.137,.173,M.concrete,0x958e78,.9,5)
  f.w.detail(1,()=>{
    f.box(0,.688,-.046,w+.062,.081,.105,M.wood,wood,.93,5)
    for(const i of [-.333,.333])f.box(w*i,0,-.022,.029,1.284,.041,M.wood,c,.91,7)
    for(let x=-w/2+.106;x<w/2-.02;x+=.151)f.panel(x,-.111,-.084,.017,1.17,M.metal,0x4a3930)
    for(const y of [-.564,.406])f.box(0,y,-.049,w+.023,.026,.08,M.metal,0x44372c,.86,7)
  })
}

// Rotationally irregular poultry sections, with a single strip of darker
// soy lacquer down the sheltered side. All profile radii are in metres.
function body(f,rows,n,r,card,tone){
  let last,previous
  for(const [j,[y,x,z,a,b,shade]] of rows.entries()){
    const points=[],normals=[]
    const lo=rows[j?j-1:0],hi=rows[j+1]||rows[j]
    for(let i=0;i<n;i++){
      const t=i*TAU/n,u=cos(t),v=sin(t)
      const slope=(u*(hi[1]-lo[1]+u*(hi[3]-lo[3]))+v*(hi[2]-lo[2]+v*(hi[4]-lo[4])))/(hi[0]-lo[0])
      points.push(f.at(x+u*a*r(.952,1.05),y,z+v*b*r(.956,1.046)))
      normals.push(f.dir(unit([u,-slope,v])))
    }
    if(j)for(let i=0;i<n;i++){
      const k=(i+1)%n,prev=lo[5],height=rows[rows.length-1][0]-rows[0][0],v=(lo[0]-rows[0][0])/height
      // Continuous UVs and normals keep the glaze across the joint lines.
      f.w.emit(last[i],last[k],points[k],points[i],M.sign,0xffffff,
        [prev*tone,prev*tone,shade*tone,shade*tone],[card+.002+.996*i/n,.002+v*.996,.996/n,.996*(y-lo[0])/height],
        [previous[i],previous[k],normals[k],normals[i]])
    }
    last=points
    previous=normals
  }
}

// The small tapering sections use the same grain as the trunk, with
// different UV crops on alternating joints. A free end needs a tip cap.
function joint(f,from,to,r0,r1,card,tone,n=5,cap=false){
  const axis=unit(sub(to,from))
  const u=unit(cross(axis,Math.abs(axis[1])>.93?[0,0,1]:[0,1,0]))
  const v=cross(axis,u)
  const origin=f.at(...to)
  let last
  for(let i=0;i<=n;i++){
    const rad=TAU*i/n,normal=plus(times(u,cos(rad)),times(v,sin(rad)))
    const a=f.at(...plus(from,times(normal,r0))),b=f.at(...plus(to,times(normal,r1)))
    const d=f.dir(normal)
    if(last){
      const x=card+.28+.568*(i-1)/n,y=r0<.027?.141:.283
      f.w.emit(last.a,a,b,last.b,M.sign,0xffffff,[tone,tone,tone*.92,tone*.92],
        [x,y,.568/n,.346],[last.d,d,d,last.d])
      if(cap)f.w.emit(origin,last.b,b,b,M.sign,0xffffff,tone*.82,[x,.35,.023,.046])
    }
    last={a,b,d}
  }
}

// Suspended by butcher's S-hooks. Folded wing, hock and neck are kept
// separate so the silhouette also works from either side of the case.
function bird(f,r,card,tone){
  f.bar([0,.053,0],[-.018,-.111,0],.005,M.plain,0xbab398,4)
  beam(f,[0,.041,0],[0,.052,.044],.004,steel)
  body(f,[
    [-.375,.002,.014,.0006,.0006,.56],[-.348,.006,.008,.067,.062,.79],
    [-.26,.002,-.008,.095,.092,.96],[-.17,-.01,.002,.076,.066,1.06],
    [-.088,-.028,.011,.033,.041,.93],[-.077,-.03,.014,.001,.001,.84]
  ],10,r,card,tone)
  for(const s of [-1,1]){
    const a=[s*.056,-.179,.013],b=[s*.09,-.253,-.048],c=[s*.031,-.307,-.062]
    joint(f,a,b,.033,.022,card,tone*.93)
    joint(f,b,c,.023,.009,card,tone*.85,4)
    joint(f,[s*.048,-.301,.006],[s*.066,-.377,-.003],.042,.015,card,tone*.88)
    joint(f,[s*.066,-.371,-.003],[s*.079,-.414,.038],.016,.008,card,tone*.81,4,true)
  }
  joint(f,[-.024,-.122,.01],[-.081,-.107,.04],.027,.017,card,tone*.96)
  joint(f,[-.078,-.109,.04],[-.101,-.193,.04],.018,.012,card,tone*.83,5,true)
}

function tray(f,x,j,r,card){
  const g=f.child(x,.912,-.197)
  const enamel=j===1?0xc9c2a7:0xbdb5a1
  g.box(0,.016,0,.533,.032,.406,M.metal,enamel,.86,4)
  g.floor(0,.033,0,.501,.376,M.plain,j===1?0x693621:0x5d2915)
  for(const z of [-.19,.19])g.box(0,.043,z,.523,.031,.013,M.metal,steel,.95,4)
  for(const s of [-1,1])g.box(.257*s,.043,0,.012,.029,.381,M.metal,steel,.95,4)
  f.w.detail(2,()=>arrange(g,j,r,card))
}

function arrange(g,j,r,card){
  if(!j){
    for(const s of [-1,1]){
      const h=g.child(.054*s,.034,.071*s,.14*s)
      body(h,[
        [0,0,0,.13,.054,.47],[.034,0,0,.152,.089,.91],
        [.118,-.004,0,.122,.076,1],[.155,-.026,0,.016,.009,1.15]
      ],8,r,card,s===1?.88:1.13)
      joint(h,[.054,.083,-.054],[.173,.077,-.017],.044,.018,card,1.03,6)
      joint(h,[.162,.077,-.017],[.207,.112,.025],.02,.01,card,.9,5,true)
      joint(h,[-.087,.046,-.034],[-.047,.117,-.051],.029,.021,card,.81)
      joint(h,[-.047,.117,-.051],[.062,.104,-.041],.019,.009,card,.95)
    }
  }else if(j===1){
    // Thin oblique pieces, with a rolled mahogany edge, opening out from
    // the centre of the dish. The vein of tendon crosses the cut at an angle.
    for(let k=0;k<8;k++){
      const h=g.child(-.151+.041*k,.033,-.02+r(-.033,.057),-.34+.102*k+r(-.064,.072))
      const c=tint(0x9e5339,r(.9,1.15)),edge=tint(c,.65)
      const l=r(.078,.106),u=r(.075,.106)
      const a=[-.048,0,-l*.57],b=[.004,u*.53,-l],p=[.049,u*.94,-l*.53]
      const q=[.064,u,.16*l],d=[.033,u*.72,.94*l],e=[-.036,.006,.69*l]
      h.face(a,b,p,e,M.cloth,c,[.6,.95,1.09,.68])
      h.face(p,q,d,e,M.cloth,c,[1,1.11,.94,.7])
      const rim=t=>[t[0]+.019,t[1]*.76,t[2]]
      h.face(a,rim(a),rim(b),b,M.cloth,tint(edge,.87))
      h.face(b,rim(b),rim(p),p,M.cloth,edge)
      h.face(p,rim(p),rim(q),q,M.cloth,edge)
      h.face(q,rim(q),rim(d),d,M.cloth,tint(edge,.92))
      h.face(d,rim(d),rim(e),e,M.cloth,tint(edge,.83))
      h.face([.011,u*.647,-l*.72],[.015,u*.677,-l*.68],[.025,u*.786,-l*.44],
        [.012,u*.693,-l*.52],M.plain,0xd89965,.94)
    }
  }else{
    // A small mound of dark-soy bean curd. The first layer sits in the
    // liquid, the others sit on the previous layer, not on a virtual ramp.
    for(let k=0;k<19;k++){
      const level=k<12?0:k<17?1:2
      const x=level===0?(k%4-1.5)*.115:level===1?((k-12)%3-1)*.111:(k-17.7)*.11
      const z=level===0?(floor(k/4)-1)*.11:level===1?((k<15?-.5:.5)*.104):-.022
      const h=g.child(x+r(-.006,.007),.033+.043*level,z+r(-.006,.006),r(-.132,.145)*(level+1.1))
      const c=tint(0xa54b1e,r(.76,1.22)),height=level===2?r(.041,.053):.043
      h.box(0,height/2,0,.102,height,.098,M.cloth,c,[.59,.66,.93,.9],4)
      h.floor(0,height+.001,0,.087,.084,M.cloth,tint(c,1.18),[.96,1.15,1,.91])
      if(k===7||k===13||k===17||k===18){
        for(let i=0;i<4;i++){
          const x=r(-.034,.014),z=r(-.03,.018),y=height+.001
          h.face([x,y,z],[x+.018,y+.002,z+.002],[x+.024,y+.003,z+.009],[x+.003,y,z+.006],
            M.plain,i===3?0x8c9c43:i===1?0xdeb575:0xa31c10)
        }
      }
    }
  }
  for(let k=0;k<6;k++){
    const x=r(-.193,.176),z=r(-.173,-.129),y=.0335
    g.face([x,y,z],[x+.018,y+.004,z+.009],[x+.027,y+.004,z+.017],[x+.006,y,z+.01],M.plain,k%3?0x9a2d11:0x65942d)
  }
}

function counter(f,r){
  // The barrier includes the rolled front lip and reaches the wall line.
  f.barrier(0,-.235,3.135,.508)
  f.box(0,.427,-.053,3.096,.854,.797,M.wood,wood,[.47,.55,.83,.8])
  f.box(0,.862,-.045,3.129,.094,.863,M.concrete,steel,.99)
  f.floor(0,.912,-.044,3.08,.817,M.tile,0xc4c1a4)
  f.panel(0,.453,-.455,3.061,.681,M.tile,0xb3b59e,.88)
  f.panel(0,.138,-.458,3.089,.057,M.tile,jade,.88)
  f.panel(0,.738,-.458,3.093,.039,M.tile,jade)
  f.panel(0,.042,-.457,3.095,.076,M.wood,0x302a21,.8)
  f.panel(0,.873,-.48,3.11,.04,M.plain,0xc9c7b1)
  const g=f.child(-.557,0,0)
  const caseW=1.912, right=caseW*.5
  g.box(0,1.674,-.059,caseW+.052,.056,.737,M.concrete,0xb5b9ae)
  g.panel(0,1.677,-.43,caseW+.024,.018,M.metal,0xe2d6b3)
  g.box(0,.94,-.427,caseW,.027,.024,M.metal,0xcabda7)
  for(const s of [-1,1])for(const z of [-.412,.288]){
    g.box(s*right,1.288,z,.031,.756,.036,M.metal,0xa1a49c)
    g.panel(s*right-.009,1.288,z-.02,.006,.754,M.metal,0xf2e9ca)
  }
  // The render pipeline has no transparent glass. Slender edge catches,
  // putty and two oblique glints suggest the panes without masking the food.
  g.box(.007,1.29,-.415,.019,.722,.02,M.metal,0x96a09a)
  g.panel(.012,1.29,-.427,.005,.702,M.metal,0xccc8ad)
  for(const x of [-.941,-.043,.911]){
    g.panel(x,1.294,-.423,.007,.68,M.glass,0x889486,.94)
  }
  g.box(0,1.63,-.291,1.75,.032,.05,M.light,0xffcf87,.85,2)
  g.lamp(.41,1.581,-.344,.46,.422,3.18)
  beam(g,[-right,1.592,-.036],[right,1.592,-.036],.014,steel)
  for(const side of [-1,1])beam(g,[side*right,1.592,-.036],[side*right,1.668,-.036],.011,steel)
  g.w.detail(1,()=>{
    const card=f.w.labels.length
    f.w.labels.push({key:broth,label:'卤皮',kind:'vector',paint:glaze,w:1,h:1,widthPx:328,heightPx:214,bg:0x8d3718,fg:0xd57326})
    for(let j=0;j<3;j++)tray(g,(j-1)*.61,j,r,card)
    for(let j=0;j<3;j++)bird(g.child(-.631+.406*j,1.565,-.036,[-.6,.25,.52][j]),r,
      card,[1.26,.95,1.1][j])
  })
  g.w.detail(2,()=>{
    for(let j=0;j<3;j++){
      const x=(j-1)*.61
      slip(g,j,x,.913+(j-1)*.004,-.483,.207,.094)
      g.panel(x-.046,.952,-.485,.04,.014,M.cloth,0xaaa17d)
      g.panel(x+.073,.876,-.485,.041,.014,M.cloth,0xb6a579)
    }
    for(const x of [-.89,.79]){
      g.face([x,1.338,-.428],[x+.019,1.361,-.428],[x+.122,1.577,-.428],[x+.118,1.578,-.428],M.glass,0x98ae9f,.7)
    }
  })
  // End-grain block, steel hoop and old olive-green counter scale.
  const board=f.child(.83,.912,-.151)
  board.bar([0,0,0],[0,.132,0],.245,M.bark,0x70432a,14,.243)
  board.bar([0,.104,0],[0,.122,0],.247,M.metal,0x747262,14)
  board.bar([0,.132,0],[0,.14,0],.243,M.wood,0xb88247,14,.242,1)
  const scale=f.child(1.308,.911,-.108,-.11)
  scale.box(0,.033,0,.296,.064,.315,M.metal,jade,.96,4)
  scale.box(0,.137,0,.243,.15,.255,M.metal,0x698067)
  scale.box(0,.238,0,.302,.035,.298,M.metal,steel)
  scale.bar([0,.145,-.132],[0,.145,-.159],.096,M.metal,0x464942,14,.096,1)
  scale.bar([0,.145,-.16],[0,.145,-.165],.084,M.plain,0xe4dcc2,14,.084,1)
  beam(scale,[0,.145,-.168],[.006,.212,-.168],.003,0x9d2f1a)
  f.w.detail(2,()=>{
    // A pair of spring tongs lies on the worn chopping block.
    const tools=board.child(-.049,.148,-.014,.94)
    for(const s of [-1,1]){
      tools.face([-.008,.002,.122],[.007,.002,.123],[.006+.024*s,.002,-.093],
        [-.004+.024*s,.002,-.093],M.metal,0xc3b89c)
      beam(tools,[0,.003,.123],[.024*s,0,-.094],.005,0x95998b)
      tools.face([.024*s-.007,0,-.082],[.024*s+.006,0,-.082],
        [.029*s+.014,-.006,-.131],[.029*s-.014,-.006,-.131],M.metal,0xbab7a1)
    }
    scale.panel(0,.145,-.171,.012,.012,M.plain,0x352b1b)
    scale.panel(0,.111,-.167,.053,.018,M.plain,0x456958)
    scale.panel(0,.111,-.168,.039,.006,M.plain,0xe1c886)
    scale.floor(.013,.257,.011,.194,.221,M.cloth,0xe5d2af)
    scale.floor(.018,.259,.005,.193,.212,M.cloth,0xd9cda6)
    // A blue-rimmed enamel basin of chilli oil and a short wooden ladle.
    const bowl=f.child(.795,.912,.234)
    bowl.bar([0,0,0],[0,.093,0],.079,M.plain,0xd8d1af,10,.121)
    bowl.bar([0,.093,0],[0,.102,0],.124,M.metal,0x395872,10,.124,1)
    bowl.bar([0,.102,0],[0,.103,0],.116,M.plain,0x812714,9,.116,1)
    beam(bowl,[0,.103,0],[.124,.26,.081],.012,0x906742,M.wood)
    for(let i=0;i<6;i++){
      const x=r(-.074,.06),z=r(-.045,.049)
      bowl.floor(x,.105,z,.012,.007,M.plain,0xd09448)
    }
    for(let i=0;i<22;i++){
      const u=TAU*i/22
      scale.face([sin(u)*.07,.145+cos(u)*.07,-.167],[sin(u+.044)*.07,.145+cos(u+.044)*.07,-.167],
        [sin(u+.044)*.083,.145+cos(u+.044)*.083,-.167],[sin(u)*.083,.145+cos(u)*.083,-.167],M.plain,ink)
    }
    for(let i=0;i<16;i++){
      const x=r(-.13,.10),z=r(-.103,.085)
      board.face([x,.142,z],[x+.003,.142,z],[x+.046,.142,z+.083],[x+.045,.142,z+.083],M.wood,0x774425)
    }
  })
}

function hatch(f,w,r,eaves){
  const span=w/2-1.548, center=1.548+span/2, col=tint(jade,r(.84,1.22))
  for(const s of [-1,1]){
    const wing=f.child(s*center,0,0)
    wing.box(0,1.53,.741,span,2.9,1.482,M.render,0xb2a58a,[.55,.58,.84,.86],7)
    wing.box(0,.321,.029,span,.492,.119,M.block,0x675e4f,.9,5)
    wing.box(-s*(span*.5-.069),1.567,.005,.138,2.887,.17,M.wood,wood,.92,5)
    wing.panel(-s*(span*.5-.074),1.206,-.084,.048,1.955,M.wood,0x856040)
    wing.panel(0,2.707,-.004,span-.11,.362,M.brick,0x785336)
  }
  const left=f.child(-center,0,0)
  left.panel(0,1.322,-.033,span-.175,2.446,M.wood,ink)
  const count=span>1.77?3:2
  for(let j=0;j<count;j++){
    const bw=(span-.257)/count, x=(j-(count-1)/2)*bw
    left.box(x,1.345,-.048,bw-.012,2.31,.051,M.plank,tint(col,r(.81,1.09)),[.52,.59,.97,.76])
    left.panel(x,1.932,-.077,bw-.083,.821,M.glass,0x495345,.69)
    for(const y of [.334,1.331,1.94])left.panel(x,y,-.081,bw-.026,.065,M.wood,col)
    left.panel(x,1.932,-.083,.033,.886,M.wood,col)
  }
  left.box(0,.108,-.02,span-.167,.187,.21,M.stone,0x736750)
  left.barrier(0,-.064,span,.136)
  left.box(0,1.134,-.087,.26,.04,.032,M.metal,rust)
  left.box(.035,1.088,-.111,.055,.086,.036,M.metal,0xb19b69)
  const sign=f.child(1.902,0,-.062)
  sign.box(0,1.393,0,.503,2.108,.081,M.wood,wood)
  sign.sign(0,1.393,-.042,.459,2.054,'幺哥卤菜',0x8d3425,0xeac787,'vertical')
  Object.assign(f.w.labels.at(-1),{key:marquee,widthPx:208,heightPx:896,paint:specialCards.get(marquee).artwork})
  for(const x of [-.195,.195])for(const y of [.424,2.36])
    sign.panel(x,y,-.045,.013,.017,M.metal,0x493526)
  f.barrier(1.854,-.054,.612,.116)
  const x=w/2-.112
  f.barrier(x,-.057,.12,.12)
  f.bar([x,.036,-.061],[x,eaves-.09,-.061],.045,M.metal,0x777266,7)
  for(const y of [.29,2.562,3.812,5.379]){
    f.box(x,y+.018,-.025,.068,.021,.066,M.metal,rust,.92,7)
    f.bar([x,y,-.061],[x,y+.043,-.061],.053,M.metal,0x43392f,7)
  }
  if(span>1.33){
    const u=(w/2+2.07)*.5
    f.panel(u,1.69,-.023,span-.899,1.245,M.plank,tint(col,.54))
    f.panel(u,1.703,-.026,span-.95,1.154,M.mesh,0x85725a)
    for(let i=-1;i<2;i++)f.panel(u,1.69+i*.298,-.032,span-.897,.043,M.wood,wood)
  }
  // Tiled service wall, transom shutters and a row of earthen brine pots.
  f.panel(0,1.62,1.471,3.1,2.69,M.render,0x81745d,[.45,.52,.48,.35])
  f.panel(0,1.198,1.467,3.089,.891,M.tile,0xadb4a1,.52)
  f.box(0,.528,1.231,3.088,.892,.469,M.wood,0x4c3022,.6,5)
  f.box(0,.982,1.226,3.093,.068,.497,M.tile,0xada792,.64,5)
  f.box(0,1.848,1.375,2.996,.048,.226,M.wood,wood,.77,1)
  f.box(0,2.619,.027,3.096,.722,.111,M.plank,0x573b2c,.89)
  f.panel(0,2.665,-.034,3.011,.486,M.mesh,0x302c23)
  for(let j=-3;j<=3;j++)f.box(j*.439,2.659,-.062,.039,.513,.048,M.wood,wood,.87,7)
  f.box(0,2.297,-.035,3.278,.114,.12,M.wood,0x4c2e20,.94)
  f.w.detail(2,()=>{
    for(let j=0;j<5;j++){
      const x=[-1.218,-.921,-.684,.092,.387][j]+r(-.02,.021),y=1.872,h=r(.154,.265)
      const p=tint([0x884e29,0x504235,0x7f451a,0xad8356,0x563122][j],r(.79,1.07))
      f.bar([x,y,1.327],[x,y+h*.65,1.327],.061,M.metal,p,7,.087)
      f.bar([x,y+h*.65,1.327],[x,y+h,1.327],.087,M.metal,p,7,.05)
      f.bar([x,y+h,1.327],[x,y+h+.025,1.327],.063,M.cloth,j%2?0xc29e71:0x8f2d15,7,.062,1)
      if(j!==1){
        const z=1.236
        f.face([x-.044,y+.093,z],[x,y+.037,z],[x+.044,y+.093,z],[x,y+.145,z],M.cloth,0xab4323)
        f.panel(x,y+.084,z-.004,.039,.006,M.plain,0x4c291d)
        f.panel(x,y+.077,z-.004,.027,.005,M.plain,0x4c291d)
      }
    }
    // Two short glazed seasoning bottles and the enamel stockpot.
    for(const [x,c] of [[.468,0x5a2e1d],[.621,0x384531]]){
      f.bar([x,1.016,1.16],[x,1.209,1.16],.049,M.glass,c,6,.052)
      f.bar([x,1.208,1.16],[x,1.241,1.16],.052,M.glass,c,6,.019)
      f.bar([x,1.24,1.16],[x,1.301,1.16],.019,M.glass,c,5,.017)
      f.bar([x,1.294,1.16],[x,1.318,1.16],.022,M.plain,0xa54723,5,.022,1)
      f.panel(x,1.123,1.106,.067,.074,M.cloth,0xc4b98f)
      f.panel(x,1.135,1.103,.062,.023,M.cloth,0xa43815)
    }
  })
  f.w.detail(1,()=>{
    const x=1.062
    f.bar([x,1.016,1.197],[x,1.418,1.197],.181,M.metal,0x929287,10,.193)
    f.bar([x,1.412,1.197],[x,1.44,1.197],.21,M.metal,0xc4bda8,10,.21,1)
    f.box(x,1.458,1.197,.108,.037,.043,M.wood,wood)
    f.panel(-.654,.472,-.463,.891,.273,M.wood,0x684c31,.87)
    slip(f,3,-.654,.471,-.469,.84,.228)
    for(const x of [-.973,-.345])f.panel(x,.584,-.472,.093,.029,M.cloth,0xb6a479)
  })
  // Faded red oilcloth, repaired in short pieces. No part projects beyond
  // 54 cm, including its hem and the underside of the steel tube.
  const n=13,L=3.563, base=tint(0x9b4233,r(.87,1.06))
  const h=i=>2.541-.069*sin(PI*i/n)+.018*sin(4*i)
  for(let i=0;i<n;i++){
    const l=L*(i/n-.5)-.177,x=l+L/n
    const c=tint(base,r(.87,1.09))
    f.face([l,h(i),-.485],[x,h(i+1),-.485],[x,2.931,-.011],[l,2.931,-.011],M.cloth,c,[.86,.96,.82,.71])
    f.face([l,h(i)-r(.101,.16),-.503],[x,h(i+1)-r(.092,.158),-.502],[x,h(i+1),-.485],[l,h(i),-.485],M.cloth,c,[.74,.71,1,1])
  }
  beam(f,[-1.953,2.443,-.445],[1.602,2.443,-.445],.017,rust)
  for(const x of [-1.649,1.556])beam(f,[x,2.312,-.043],[x,2.443,-.445],.012,0x5d4030)
}

export default function cooked(f,width,depth,seed){
  const r=rng(Math.imul(seed|0,2654435761)^0x6eae6583)
  // Leave 38 mm at each party wall for the applied reveals and sills.
  const eaves=upper(f,width-.076,depth-.033,r)
  hatch(f,width-.076,r,eaves)
  counter(f,r)
}
