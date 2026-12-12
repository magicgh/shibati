import { addCard } from '../inkAtlas.js'
import { M, TAU, PI, rng, cos, sin, tint } from '../math.js'

// Original pen centre lines in a 100-unit character square. A separate
// path starts each stroke so the same nib can lift, turn and change width.
const nib={
  收:'12 24 10 64 33 54|33 9 32 93|57 7 50 29 40 45|47 31 91 25|78 29 67 61 54 78 40 91|48 43 59 65 78 82 95 88',
  条:'36 5 26 19 15 28|30 15 74 11 59 29 34 42 5 49|28 21 45 34 67 41 94 45|12 61 88 55|49 43 49 89 43 94 33 86|34 68 23 80 6 87|66 64 80 74 91 84',
  李:'14 20 84 15|48 4 49 41|44 19 29 34 5 45|53 18 70 32 93 39|26 51 68 46 47 63|49 63 52 81 47 92 33 87|9 72 90 65',
  姐:'22 6 9 56 37 77|5 32 37 27 30 57 21 77 4 90|46 15 46 85|46 16 78 10 79 86|47 39 77 35|47 61 76 58|32 91 94 85',
  牛:'27 11 19 29 8 42|23 29 81 24|50 7 48 94|4 57 94 53',
  肉:'14 27 15 93|13 27 86 22 84 90 71 84|49 5 43 33 25 48|47 31 69 46|49 48 42 64 26 79|46 60 67 76',
  豆:'10 17 87 13|25 31 26 57|25 31 77 27 75 53 26 56|28 63 37 79|69 61 57 84|6 91 93 86',
  干:'19 17 83 13|48 16 49 94|5 49 94 44',
  半:'16 14 28 29|82 12 69 30|15 43 83 39|4 63 94 60|50 4 50 95',
  斤:'78 8 54 16 24 22|23 19 22 51 17 74 6 91|23 46 92 39|60 43 60 95',
  二:'18 25 80 20|6 81 94 74',
  两:'6 15 93 10|11 33 13 94|12 34 86 30 85 92 75 87|35 16 31 53 21 74|31 47 42 63|64 14 60 49 48 71|59 48 74 66',
  合:'48 4 32 24 4 44|48 6 67 23 94 35|26 40 71 37|21 55 23 92|22 56 78 51 77 86 22 89',
  计:'13 9 26 22|5 39 23 37 22 82 41 66|36 42 95 37|64 6 64 94',
  元:'18 17 83 12|8 40 93 35|37 39 32 68 19 84 5 93|60 38 58 81 63 89 88 88 94 73',
  已:'15 16 81 11 78 48|22 49 79 44|17 32 16 76 21 87 39 91 85 87 93 70',
  卤:'46 5 45 35|47 19 80 15|14 35 18 95|15 37 85 32 82 91|19 89 82 86|31 48 56 57 69 74|64 44 52 64 30 79',
  鹅:'33 8 6 17|4 33 53 29|20 16 19 86 15 92 7 85|6 61 32 49|35 7 38 55 45 81 52 89 56 76|45 11 51 19|48 43 27 80|75 6 68 17|61 19 60 63 94 60 90 90 84 93 79 89|61 18 90 17 87 46 76 45|71 26 78 35|60 78 84 75',
  只:'17 14 19 62|17 15 81 10 79 56 20 59|36 69 23 82 7 91|63 66 77 74 91 88',
  不:'9 17 90 13|57 17 35 45 6 64|47 35 46 94|62 40 79 49 92 62',
  放:'17 6 26 18|3 29 42 25|18 28 15 62 5 89|17 47 37 43 31 85 26 91 20 85|59 6 51 28 41 44|52 30 93 24|79 28 67 60 53 79 38 92|48 43 60 66 79 83 94 90',
  辣:'18 6 26 15|5 24 43 21|12 30 19 46|36 28 28 47|3 51 46 47|6 68 42 64|24 50 23 94|45 23 94 18|49 37 50 61|49 38 89 34 88 56 50 59|68 5 68 94|66 59 54 74 37 87|72 58 85 75 96 83',
  另:'23 11 25 41|23 12 78 8 76 36 25 39|11 59 83 54 78 86 72 92 60 84|46 41 38 66 25 82 8 93',
  装:'10 10 23 19|6 36 35 24|35 5 34 43|42 22 94 17|67 4 67 35|48 39 89 35|44 42 52 50|6 56 93 51|45 55 27 69 5 77|34 65 33 93 56 82|79 59 64 70|51 55 66 74 93 88',
  汁:'14 9 26 20|6 35 20 44|25 56 10 89|30 41 95 36|63 5 61 95',
  酱:'7 9 19 21|5 38 33 26|33 5 33 43|56 4 40 21|51 14 84 9 67 29 43 40|48 21 70 33 94 36|5 49 93 44|16 60 17 94|16 61 84 56 83 92|39 47 37 65 24 75|59 47 59 67 65 70 79 68|20 80 79 76|17 91 83 88',
  油:'12 9 24 20|5 36 19 45|24 55 9 89|35 29 36 93|35 30 89 25 87 90|37 59 87 54|36 89 87 85|62 4 62 87',
  米:'14 16 29 34|84 13 69 32|6 45 94 41|49 5 49 95|46 46 28 68 5 82|53 44 74 65 95 76',
  醋:'4 14 44 10|8 30 9 89|8 30 42 27 42 87|19 14 18 43 12 55|30 13 30 46 38 47|11 67 40 64|9 86 42 83|47 23 93 19|59 7 59 41|80 5 80 40|44 45 96 41|52 57 53 94|52 57 87 53 87 91|53 74 87 70|53 91 87 88',
  配:'5 14 47 10|9 32 10 93|9 32 44 28 45 91|21 14 20 43 13 57|32 13 33 48 41 48|11 69 43 66|11 88 45 85|54 16 86 11 84 48 55 51|56 43 56 83 62 90 89 88 94 73',
  料:'7 12 16 30|42 10 33 31|4 43 45 39|24 6 24 94|23 44 4 78|28 49 42 64|54 14 69 27|49 38 65 51|43 71 96 60|80 4 80 95',
  大:'7 39 91 33|50 5 45 43 33 68 8 92|49 39 67 68 93 87',
  食:'47 5 30 23 4 38|48 6 68 20 94 31|42 20 51 28|24 35 25 93 48 82|24 35 74 30 73 61 25 64|26 49 74 45|82 62 64 75|47 64 67 79 94 90',
  盐:'9 24 44 20|25 6 25 43|4 51 46 39|59 4 59 47|64 21 92 33|16 87 16 58 82 54 82 87|39 57 39 87|61 55 61 85|4 91 95 86',
  水:'49 5 49 88 42 94 32 86|8 39 34 35 24 60 5 79|84 22 57 45|51 28 65 54 94 78',
  小:'49 6 49 87 42 94 32 86|24 34 6 67|73 31 92 61',
  麦:'13 17 87 13|17 32 81 29|5 48 95 44|49 4 49 44|43 48 31 61 11 73|32 60 77 56 54 78 11 95|33 63 52 80 93 91',
  酿:'4 14 44 10|8 30 9 89|8 30 42 27 42 87|19 14 18 43 12 55|30 13 30 46 38 47|11 67 40 64|9 86 42 83|61 5 72 14|53 22 54 94 70 83|53 23 86 19 85 56 54 59|54 41 85 37|91 61 78 72|65 57 76 78 97 91',
  造:'13 8 27 21|6 40 23 37 22 74 9 87|23 74 47 87 95 84|48 8 36 31|43 21 87 18|64 5 65 41|31 43 95 38|44 55 45 77|44 55 84 51 84 74 45 76',
  台:'42 7 25 29 9 44 82 36|67 17 91 43|20 55 22 95|20 55 81 51 79 91|23 91 79 88',
  秤:'40 7 7 18|5 37 42 33|24 14 23 94|22 42 5 69|28 46 42 61|46 16 92 12|48 26 56 46|91 25 82 44|43 57 96 53|70 15 70 94',
  检:'5 32 38 29|22 7 22 93|21 34 5 67|25 43 38 57|66 5 55 23 37 39|67 8 80 25 95 35|50 42 83 39|41 56 49 73|60 51 65 70|89 51 76 83|36 89 95 84',
  修:'23 5 15 24 5 39|15 25 15 93|31 24 30 76|56 5 41 27|51 16 85 13 70 32 38 45|46 23 62 36 95 41|71 45 46 59|81 56 64 68 45 74|91 69 70 84 40 95',
  归:'13 22 14 62|36 7 35 68 27 83 15 94|48 18 86 14 86 89|49 51 85 47|46 87 86 84',
  零:'18 9 81 5|8 20 5 35|8 21 90 17 89 33|49 10 49 43|19 29 39 28|17 40 38 38|60 27 80 25|60 37 81 36|49 44 29 58 5 66|50 45 68 56 94 62|43 56 54 62|23 72 76 68 53 85|36 82 61 95',
  复:'29 5 10 24|23 15 88 11|25 27 26 56|26 27 77 23 76 52 27 54|28 41 76 37|36 56 12 72|31 63 74 60 52 81 9 95|32 67 56 81 94 91',
  核:'5 33 39 29|22 6 22 93|20 34 4 68|25 42 38 55|58 6 70 17|39 26 94 21|62 26 46 47 72 43|83 32 66 54 39 69|92 50 66 77 33 94|69 72 93 91',
  '1':'24 26 55 9 51 89',
  '2':'13 29 25 16 54 9 79 21 77 39 59 58 16 85 84 81',
  '4':'69 10 12 67 89 62|66 11 63 91'
}
// A low-pressure entry, a broader turn and a tapered exit are drawn as
// quadratic SVG outlines. No font lookup or platform glyph shaping.
function hand(ctx,r,s,x,y,w,h,color,weight=1){
  const step=w/s.length
  ctx.save()
  ctx.fillStyle=color
  for(let j=0;j<s.length;j++){
    ctx.save()
    ctx.translate(x+(j+.5)*step+r(-.023,.023)*step,y+h*(.5+r(-.044,.044)))
    ctx.rotate(r(-.069,.064))
    ctx.transform(step/100,-.0005*step,-.0006*h,h/100,0,0)
    ctx.translate(-46,-48)
    for(const stroke of nib[s[j]].split('|')){
      const list=stroke.split(' ').map(Number),points=[]
      for(let i=0;i<list.length;i+=2)points.push([list[i],list[i+1]])
      for(let i=1;i<points.length;i++){
        const [ax,ay]=points[i-1],[bx,by]=points[i],d=Math.hypot(bx-ax,by-ay)
        if(d===0)continue
        const u=(by-ay)/d*weight*6,v=(ax-bx)/d*weight*6
        const a=i===1?r(.31,.47):.51,b=i===points.length-1?r(.14,.37):.53
        const m=r(.49,.9),cx=(ax+bx)/2+r(-1,1.17),cy=(ay+by)/2+r(-.93,.95)
        ctx.fill(new Path2D('M'+[ax-u*a,ay-v*a]+'Q'+[cx-u*m,cy-v*m,bx-u*b,by-v*b]+'L'+[bx+u*b,by+v*b]+'Q'+[cx+u*m,cy+v*m,ax+u*a,ay+v*a]+'Z'))
        if(i<points.length-1){
          ctx.beginPath()
          ctx.arc(bx,by,3*weight,0,TAU)
          ctx.fill()
        }
      }
    }
    ctx.restore()
  }
  ctx.restore()
}

const key='cooked:stubs'
const W=520,H=352
const tiles={
  bill:[5,5,207,231], note:[221,5,140,191], inspected:[369,5,143,56],
  soy:[369,70,143,79], rice:[369,156,143,79],
  soyBack:[5,247,171,96], riceBack:[183,247,171,96],
  soyNeck:[366,247,146,26], riceNeck:[366,281,146,26],
  reset:[221,204,140,31], kitchen:[366,316,146,26]
}
function paint(c){
  const r=rng(62999)
  const red='#903627', blue='#313949',green='#264a3c',ink='#382721'
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const write=(s,x,y,w,h,col=blue,weight=1.13)=>hand(c,r,s,x,y,w,h,col,weight)
  const sheet=(key,color,draw)=>{
    const [x,y,w,h]=tiles[key]
    c.save()
    c.translate(x,y)
    rect(0,0,w,h,color)
    draw()
    for(let i=0;i<w*h/45;i++){
      c.fillStyle=r()<.6?'#48220829':'#fce5a846'
      c.fillRect(w*r(),h*r(),r(.6,2.2),r(.4,1.97))
    }
    c.restore()
  }
  sheet('bill','#dec89f',()=>{
    write('收条',63,6,78,32,red,1.54)
    for(const x of [10,102,147,196])rect(x,45,1,111,'#aa5d4f')
    for(const y of [41,47,82,119,155,196])rect(9,y,188,1.49,'#ad6456')
    write('牛肉',18,51,65,28)
    write('半斤',103,52,42,23)
    write('12',153,49,38,28)
    write('豆干',15,85,68,29)
    write('二两',102,89,44,23)
    write('2',167,85,18,30)
    write('合计',14,158,61,28,red)
    write('14元',86,155,87,34,blue,1.36)
    write('已收',135,202,55,22,red,1.35)
    c.lineWidth=1.7
    c.strokeStyle='#a14235'
    c.strokeRect(131,199,63,28)
    c.stroke(new Path2D('M43 208Q43 226 104 208L86 223Q124 219 123 203'))
  })
  sheet('note','#d8c28e',()=>{
    for(let i=1;i<5;i++)rect(6,i*41+7,128,1,'#8b817d')
    write('李姐',11,14,71,34,ink,1.39)
    write('卤鹅半只',7,53,124,33,blue,1.21)
    write('不放辣',13,94,109,33,red,1.48)
    write('汁另装',17,136,107,35,blue,1.27)
    c.lineWidth=1.7
    c.strokeStyle=red
    c.stroke(new Path2D('M18 126Q45 128 125 122'))
  })
  sheet('inspected','#abc1aa',()=>{
    c.strokeStyle=green
    c.lineWidth=1.8
    c.strokeRect(3,3,137,50)
    write('台秤检修',8,7,119,23,green,1.25)
    write('已复核',10,31,71,18,blue,1.24)
    c.strokeStyle=red
    c.beginPath()
    c.ellipse(114,37,21,13,-.3,0,TAU)
    c.stroke()
    c.stroke(new Path2D('M94 36L108 45Q123 28 139 23'))
  })
  sheet('reset','#e0d0ae',()=>write('归零',29,2,84,27,red,1.4))
  sheet('kitchen','#c39960',()=>write('卤汁',29,2,84,27,ink,1.4))
  for(const k of ['soy','rice']){
    const a=k==='soy',col=a?red:green
    sheet(k,'#dbc18a',()=>{
      for(const y of [2,68])rect(0,y,143,9,col)
      write(a?'酱油':'米醋',15,14,112,53,col,1.29)
    })
    sheet(k+'Back','#d5c394',()=>{
      rect(0,2,171,4,col)
      write('配料',12,9,59,23,col,1.34)
      write(a?'大豆小麦':'大米',10,33,a?139:66,23,ink)
      write('食盐水',13,58,100,25,ink)
      rect(3,87,164,2,col)
    })
    sheet(k+'Neck',col,()=>write(a?'酿造酱油':'酿造米醋',9,1,128,25,'#f5d693',1.26))
  }
}
addCard(key,W,H,paint)

function tile(id,name,u=0,v=0,w=1,h=1){
  const [x,y,tw,th]=tiles[name]
  return [id+(x+1+(tw-2)*u)/W,1-(y+th-1-(th-2)*v)/H,w*(tw-2)/W,h*(th-2)/H]
}
function wrap(g,id,name,axis,turn,y,h,radius,n,start=0,span=1){
  let prev
  for(let i=0;i<=n;i++){
    const a=axis+turn*(i/n-.5),x=sin(a)*radius,z=-cos(a)*radius
    const next=[x,y,z]
    if(i)g.face(prev,next,[x,y+h,z],[prev[0],y+h,prev[2]],M.sign,0xffffff,1,tile(id,name,start+span*(i-1)/n,0,span/n))
    prev=next
  }
}
function bottles(f,id){
  for(const [x,name,a] of [[.468,'soy',.14],[.621,'rice',-.19]]){
    const g=f.child(x,0,1.16,a)
    wrap(g,id,name,0,2.83,1.058,.095,.054,7)
    wrap(g,id,name+'Back',PI,2.83,1.058,.095,.054,7)
    wrap(g,id,name+'Neck',0,PI,1.252,.029,.0209,6,.5,.5)
    wrap(g,id,name+'Neck',PI,PI,1.252,.029,.0209,6,0,.5)
    for(let i=0;i<7;i++)g.child(0,1.306,0,i*TAU/7).panel(0,0,-.021,.002,.019,M.metal,0xb86835)
  }
}
function stubs(f,id,r){
  const scale=f.child(1.308,.911,-.108,-.11)
  const iron=0x5d5547
  scale.child(-.123,.141,0,PI/2).panel(0,0,0,.175,.066,M.sign,0xffffff,1,tile(id,'inspected'))
  scale.panel(0,.032,-.159,.114,.027,M.sign,0xffffff,1,tile(id,'reset'))
  // A few thin kraft-paper sleeves on the pan. Their folded seams
  // alternate at the ends and the faded stain is on the upper sheet only.
  for(let i=0;i<4;i++){
    const sheet=scale.child(.014,.26+i*.0017,.01,r(-.074,.088))
    sheet.floor(0,0,0,.187,.196,M.cloth,tint(0xdfca94,.88+i*.038))
    const s=i%2?1:-1
    sheet.face([s*.093,0,-.098],[s*.105,.002,-.096],[s*.108,.001,.093],[s*.093,0,.098],M.cloth,0xaa9266)
    if(i===3){
      sheet.face([-.093,.0005,.054],[.093,.0005,.054],[.074,.003,.096],[-.075,.002,.096],M.cloth,0xc9b583)
      sheet.face([-.041,.0005,-.096],[-.032,.0015,-.096],[-.03,.001,.054],[-.041,.0005,.054],M.cloth,0xc8ad79)
      for(let j=0;j<13;j++){
        const x=r(0,.04),z=r(-.053,-.015)
        sheet.floor(x,.0007,z,r(.001,.014),r(.002,.009),M.detail,0xad8654)
      }
    }
  }
  const board=f.child(.741,.396,-.459)
  board.box(0,.047,0,.249,.303,.009,M.plank,0x66452e,.85,1)
  for(let i=0;i<5;i++){
    board.face([-.102+r(-.008,.006),-.074+r(-.008,.006),-.0064-i*.001],
      [.098+r(-.008,.006),-.068+r(-.009,.011),-.0064-i*.001],
      [.102,.17,-.006-i*.001],[-.103,.171,-.006-i*.001],M.cloth,tint(0xd1c59e,r(.78,1.06)))
  }
  board.panel(0,.045,-.012,.19,.206,M.sign,0xffffff,1,tile(id,'bill'))
  board.box(0,.176,-.014,.105,.028,.012,M.metal,iron,.92,1)
  board.box(0,.158,-.022,.115,.013,.011,M.metal,0x918977,.94,1)
  board.bar([0,.181,-.023],[0,.181,-.03],.012,M.metal,0xb9a577,7,.012,1)
  const note=f.child(.268,1.553,-.433)
  note.face([-.077,-.109,0],[.068,-.104,-.004],[.08,.104,0],[-.067,.102,0],M.sign,0xffffff,1,tile(id,'note'))
  for(const s of [-1,1])note.panel(.04*s,.105,-.004,.042,.019,M.cloth,0xb8ab7b)
  note.face([-.077,-.109,-.001],[-.047,-.107,-.001],[-.054,-.089,-.014],[-.076,-.083,-.001],M.cloth,0xc7b282)
}
function bench(f,id,r){
  // A knitted towel over the narrow lip. The outer folds stay behind the
  // original collision boundary, including the loose warp ends at the hem.
  const cloth=f.child(1.24,.914,-.419)
  const hem=i=>-.091+.008*sin(i*1.31)+i*.0018
  const front=i=>-.064-.004*(i%2)
  const fold=i=>.003+.006*(i%2)
  for(let i=0;i<12;i++){
    const u=i*.020-.123,v=u+.020
    const shade=tint(i===1||i===10?0x675840:0x9b9579,r(.83,1.14))
    const p=[u,fold(i),front(i)],q=[v,fold(i+1),front(i+1)]
    const l=[u,hem(i),front(i)],t=[v,hem(i+1),front(i+1)]
    cloth.face(p,q,[v,0,.095],[u,0,.095],M.cloth,shade,[.81,.96,.73,.81])
    cloth.face(l,t,q,p,M.cloth,shade,[.83,.92,1,.87])
    for(const y of [.011,.024]){
      const rail=(k,x,dy)=>[x,hem(k)+dy,front(k)-.0008]
      cloth.face(rail(i,u,y),rail(i+1,v,y),rail(i+1,v,y+.004),rail(i,u,y+.004),M.cloth,0x724a36)
    }
    for(let j=0;j<2;j++){
      const x=r(0,.014)
      cloth.face([u+x,hem(i)-r(.003,.009),front(i)],[u+x+.002,hem(i)-.003,front(i)],
        [u+x+.001,hem(i)+.002,front(i)],[u+x,hem(i)+.002,front(i)],M.cloth,shade)
    }
  }
  for(let j=0;j<23;j++){
    const x=.55+r(-.117,.021),z=r(-.34,.118),d=r(.0018,.006)
    f.floor(x,.9136,z,d,d*r(.6,1.53),M.plain,tint(0x8d472b,r(.61,1.04)))
  }
  for(let j=0;j<9;j++){
    const x=.489+r(-.06,.04),h=r(.019,.042)
    f.face([x,.86-h,-.481],[x+.002,.871-h,-.481],[x+.006,.901,-.481],[x,.901,-.481],M.detail,0x734125)
  }
  wrap(f.child(1.062,0,1.197),id,'kitchen',0,.944,1.18,.049,.191,5)
  for(const s of [-1,1]){
    const g=f.child(1.062+s*.218,1.329,1.197)
    g.bar([-s*.038,0,-.074],[s*.038,.009,-.074],.011,M.metal,0x6d5443,4)
    g.bar([s*.038,.009,-.074],[s*.038,.009,.074],.012,M.metal,0x40372e,5)
    g.bar([s*.038,.009,.074],[-s*.038,0,.074],.011,M.metal,0x6d5443,4)
  }
}
export function cookedDetails(f,seed){
  f.w.detail(2,()=>{
    const r=rng((seed|0)^0x11c5a5)
    let id=f.w.labels.findIndex(s=>s.key===key)
    if(id<0){
      id=f.w.labels.length
      f.w.labels.push({key,label:'卤菜收条',kind:'vector',paint,w:1,h:1,widthPx:W,heightPx:H,bg:0xdabe85,fg:0x392e28})
    }
    bottles(f,id)
    stubs(f,id,r)
    bench(f,id,r)
  })
}
