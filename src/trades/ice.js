// A downstairs tea hatch with a patched lime-and-timber dwelling above it.
// The tenant hung a flour-sack banner from the shade instead of a fascia.
import { M, PI, TAU, cos, sin, min, max, rng, tint, exp, unit, scales } from '../math.js'

const beam=0x503c2e, black=0x29251f, iron=0x514939, glaze=0xe2dec5, blue=0x324563
const pick=(r,list)=>list[Math.floor(r(0,list.length))]
const post=(f,x,y,z,w,h,d,c,m=M.wood)=>f.box(x,y,z,w,h,d,m,c,.96,7)
const rod=(f,a,b,t,c=iron,m=M.metal)=>f.bar(a,b,t,m,c,3)
// Use a local meridian for each vessel, so cap rims and paper labels
// line up on the same facets even after the whole building is rotated.
function wall(f,y0,y1,r0,m,c,n,r1){
  const slope=(r0-r1)/(y1-y0),scale=scales[m]
  const ring=j=>{
    const a=j*TAU/n,x=-sin(a),z=-cos(a)
    return [f.at(x*r0,y0,z*r0),f.at(x*r1,y1,z*r1),f.dir(unit([x,slope,z]))]
  }
  let row=ring(0)
  for(let i=0;i<n;i++){
    const next=ring(i+1)
    const [a,b,d]=row,[u,v,e]=next
    f.w.emit(a,u,v,b,m,c,1,[i/n,y0/scale,1/n,(y1-y0)/scale],[d,e,e,d])
    row=next
  }
}
// A cap split into strips, so two adjacent triangles share one draw quad.
function lid(f,y,radius,n,m,c,shade=1) {
  const p=j=>[-sin(j*TAU/n)*radius,y,-cos(j*TAU/n)*radius]
  for(let j=1;j<n-1;j+=2){
    const b=min(n-1,j+2)
    f.face(p(0),p(j),p(j+1),p(b),m,c,shade)
  }
}

// Local vector strokes, with separate brush pressure for each gesture.
// Paths are in a 100-unit square and deliberately keep the uneven baselines.
const ink={
  手:'M75 9 Q64 16 21 22 M20 39 L81 34 M7 60 Q27 58 94 54 M48 19 Q55 41 52 84 Q51 97 34 84',
  搓:'M5 32 L32 29 M17 8 L17 85 Q16 93 7 85 M4 64 L30 46 M43 9 L52 21 M79 7 L70 21 M35 27 L91 23 M44 39 L85 37 M32 54 L94 50 M62 25 Q59 70 26 88 M55 67 L86 64 M69 67 L66 86 M42 90 L96 86',
  冰:'M11 16 Q23 22 27 32 M7 78 Q22 65 33 46 M30 42 Q38 41 48 38 Q42 62 28 74 M55 6 Q60 33 57 83 Q56 95 39 82 M87 20 Q82 30 63 42 M59 34 Q66 63 93 76',
  粉:'M6 20 L14 32 M40 15 L30 31 M4 42 L40 38 M22 8 L20 91 M19 44 Q13 62 3 71 M26 48 L37 59 M56 12 Q53 33 40 46 M70 9 Q76 28 94 39 M44 49 L85 45 Q84 83 78 88 Q74 92 64 82 M61 50 Q59 76 36 90',
  红:'M31 9 Q18 31 7 40 L31 36 M39 25 Q19 56 10 64 L37 56 M6 84 L39 71 M43 23 L89 19 M66 22 L62 79 M36 83 Q63 80 95 80',
  糖:'M5 20 L12 34 M33 19 L25 31 M4 42 L34 38 M18 8 L17 92 M15 47 L3 72 M23 49 L31 57 M62 6 L68 16 M42 23 L93 19 M41 23 Q44 58 30 88 M49 34 L84 31 L84 54 L49 57 M39 46 L96 42 M65 24 L64 65 M49 68 L51 92 M50 68 L87 65 L86 91 M52 87 L84 85',
  老:'M18 28 L69 22 M47 7 L45 42 M7 48 L92 40 M82 9 Q56 51 6 70 M34 58 Q32 86 39 88 Q52 92 78 86 Q83 85 85 73 M74 53 Q59 65 37 69',
  荫:'M7 22 L92 17 M31 8 L34 31 M70 5 L62 29 M12 40 L12 90 M13 40 L41 36 L30 55 Q51 78 21 74 M53 36 Q56 78 41 92 M54 36 L86 31 L86 85 Q84 95 73 86 M55 51 L83 49 M55 68 L82 66',
  茶:'M9 22 L93 17 M30 8 L35 32 M71 6 L65 30 M48 30 Q32 49 7 58 M50 30 Q72 48 93 50 M20 66 L80 61 M49 51 L49 92 M33 73 L14 88 M67 72 L85 84',
  二:'M23 30 L78 24 M9 77 Q39 73 91 72',
  元:'M20 21 L78 16 M8 45 L92 40 M38 45 Q35 79 10 91 M60 46 Q56 77 60 84 Q62 90 81 86 Q89 85 91 71',
  五:'M17 17 L84 13 M46 18 L32 82 M21 48 L75 42 L69 79 M6 85 L94 80',
  角:'M39 7 Q27 28 10 37 M31 19 L73 15 L56 35 M26 36 Q29 74 10 92 M26 36 L83 33 L82 85 Q80 94 65 86 M27 54 L81 51 M23 72 L80 69 M53 37 L51 88',
  花:'M9 22 L92 18 M31 6 L34 31 M71 6 L66 29 M39 37 Q28 55 5 68 M26 52 L25 92 M59 35 Q54 75 60 85 Q66 93 87 86 L92 72 M87 40 Q69 63 38 74',
  生:'M30 13 Q24 33 8 47 M24 32 L84 27 M18 58 L80 53 M51 6 L49 84 M7 88 Q52 83 95 84',
  芝:'M9 21 L91 17 M31 7 L33 31 M71 4 L67 29 M47 34 L55 45 M19 53 L78 48 Q58 65 24 81 M7 90 Q23 73 38 79 Q65 90 92 85',
  麻:'M51 5 L58 13 M19 21 L94 18 M20 22 Q22 67 5 89 M24 43 L54 40 M41 28 L39 92 M36 46 Q34 62 20 74 M44 50 L53 62 M60 42 L95 39 M76 25 L73 92 M72 46 Q65 64 52 77 M79 46 Q85 63 96 70',
  水:'M8 37 L37 33 Q30 61 7 78 M49 6 L48 84 Q48 95 29 83 M85 20 L60 43 M51 29 Q65 65 93 76',
  桂:'M6 34 L40 29 M22 9 L20 92 M18 39 Q12 58 4 66 M27 42 L38 53 M45 23 L88 20 M67 6 L65 38 M38 44 L95 40 M46 64 L88 61 M67 47 L65 84 M35 88 L94 84',
  山:'M14 35 L14 86 L86 81 M50 7 L47 81 M86 32 L86 89',
  楂:'M4 32 L37 30 M20 8 L18 93 M16 36 L2 68 M23 41 L34 54 M40 21 L92 18 M65 6 L63 43 M58 24 L36 45 M70 25 L94 39 M45 48 L47 80 M47 49 L83 47 L82 79 M47 62 L81 60 M48 77 L81 75 M35 91 L94 88',
  酸:'M4 16 L42 14 M9 33 L10 91 M10 34 L40 31 L40 88 M21 17 Q22 51 13 57 M29 16 L29 48 L36 48 M12 65 L39 64 M11 84 L39 82 M66 7 L51 28 L87 24 M78 14 L91 31 M60 36 L45 48 M77 33 L92 45 M68 43 L45 67 M62 55 L85 52 Q77 80 44 93 M55 59 Q68 84 94 90',
  梅:'M4 34 L36 30 M21 8 L18 91 M17 39 L3 67 M24 42 L34 56 M58 6 L36 34 M49 21 L93 17 M49 38 L43 75 L92 73 M49 38 L84 34 L79 85 Q77 94 63 86 M36 58 L96 54 M59 43 L65 50 M58 62 L65 68',
  汤:'M15 9 L26 21 M7 37 L19 46 M9 83 L26 58 M38 18 L81 13 L43 45 L89 40 Q85 90 77 91 L64 84 M50 48 Q45 66 29 76 M70 45 Q61 75 41 90',
  先:'M33 10 Q24 28 14 38 M25 27 L82 23 M51 6 L49 46 M6 51 L94 46 M39 54 Q35 82 10 91 M60 52 Q57 82 63 87 L84 86 Q91 84 91 73',
  说:'M10 9 L23 20 M5 39 L21 36 L20 82 L35 70 M44 7 L54 21 M80 5 L70 22 M40 30 L42 57 M42 29 L85 26 L83 53 L42 55 M54 58 Q52 81 33 91 M70 56 L69 84 Q72 91 89 86 L93 74',
  自:'M45 6 L36 21 M20 23 L21 92 M21 23 L81 19 L80 92 M22 46 L79 43 M22 65 L77 62 M21 88 L78 85',
  制:'M17 10 L8 31 M13 24 L57 20 M34 6 L33 93 M5 41 L62 38 M13 54 L13 84 M15 54 L55 51 L54 77 L46 72 M69 19 L67 67 M88 7 L87 86 Q86 95 70 87',
  冷:'M10 18 L22 33 M6 79 L26 49 M57 7 Q49 25 28 43 M59 11 Q72 31 94 40 M52 35 L62 44 M31 56 L82 52 L59 77 M45 69 L71 91',
  开:'M15 18 L83 14 M6 49 L94 45 M36 20 Q38 72 14 90 M68 18 L66 91',
  加:'M5 33 L47 28 Q47 85 37 89 L25 82 M25 9 Q24 64 5 86 M59 28 L60 85 M61 29 L90 25 L90 84 M61 79 L89 76',
  黑:'M19 9 L20 39 L81 36 L82 7 L19 10 M31 19 L40 28 M68 15 L59 27 M49 10 L49 63 M17 51 L82 48 M7 66 L92 62 M20 74 L10 91 M38 73 L42 88 M58 72 L65 87 M77 70 L90 86',
  碎:'M5 17 L39 14 M22 19 Q19 40 3 54 M13 45 L14 82 M15 44 L34 42 L34 78 L14 80 M59 6 L66 16 M40 26 L92 22 M54 32 L39 55 M52 40 L61 50 M77 30 L65 54 M75 39 L90 51 M35 68 L96 63 M65 54 L64 93',
  片:'M28 11 L28 49 Q27 78 11 90 M62 6 L61 34 M29 37 L89 32 M28 57 L71 53 L72 92',
  炒:'M8 29 L6 45 M38 24 L27 40 M21 7 Q24 70 5 88 M23 60 L37 78 M65 6 L64 60 M50 25 L40 51 M80 24 L93 43 M86 51 Q71 82 39 92',
  熟:'M25 6 L29 13 M6 18 L49 16 M12 26 L13 38 L42 37 L43 24 L12 26 M10 46 L42 43 L29 53 L27 67 L19 64 M6 59 L48 54 M65 6 Q69 53 45 70 M54 25 L78 20 Q76 69 91 65 L94 55 M54 36 L74 53 M19 75 L10 91 M36 75 L42 90 M56 74 L64 88 M77 72 L90 87',
  少:'M49 7 L47 59 M28 25 Q21 44 8 54 M68 24 Q83 31 90 43 M78 49 Q62 82 13 91',
  半:'M13 14 L30 32 M80 12 L65 30 M12 43 L88 39 M5 64 L95 60 M49 5 L49 94',
  勺:'M37 7 Q27 28 10 43 M30 27 L87 24 Q88 68 79 86 Q73 99 52 81 M31 47 L53 62',
}
// A pointed nib follows each hand-drawn SVG curve. Build a filled outline
// from the local tangent, with pressure changing along one continuous stroke.
function brush(g,stroke,r,weight,color){
  const parts=stroke.match(/[MLQ]|-?[0-9.]+/g)
  let i=1,x=+parts[i++],y=+parts[i++]
  const points=[[x,y]]
  let length=0
  while(i<parts.length){
    const curve=parts[i++]==='Q',cx=+parts[i++],cy=+parts[i++]
    const X=curve?+parts[i++]:cx,Y=curve?+parts[i++]:cy
    const n=max(4,Math.ceil(Math.hypot(X-x,Y-y)*.19))
    for(let j=1;j<=n;j++){
      const t=j/n,u=1-t
      const px=curve?u*u*x+2*u*t*cx+t*t*X:u*x+t*X
      const py=curve?u*u*y+2*u*t*cy+t*t*Y:u*y+t*Y
      const last=points[points.length-1]
      length+=Math.hypot(px-last[0],py-last[1])
      points.push([px,py])
    }
    x=X;y=Y
  }
  const left=[],right=[],head=r(.46,.91),tip=r(.1,.58),phase=r(0,1.1)
  if(x<points[0][0]-13)weight*=1.09
  if(length<29)weight*=.89
  for(let j=0;j<points.length;j++){
    const [x,y]=points[j]
    const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1
    const t=j/(points.length-1),p=sin(PI*t)
    const pressure=head*(1-t)+tip*t+.55*p+.079*sin(7*t+phase)
    const w=weight*.5*pressure*r(.96,1.04)
    const wx=(-dy/n+.113)*w,wy=(dx/n-.061)*w
    left.push([x+wx,y+wy])
    right.push([x-wx,y-wy])
  }
  g.beginPath()
  g.moveTo(...left[0])
  for(const p of left)g.lineTo(...p)
  for(let j=right.length-1;j>=0;j--)g.lineTo(...right[j])
  g.closePath()
  g.fillStyle=color;g.globalAlpha=.96;g.fill()
}
// One shared slip sheet for all the preserves. Two long-necked bottles
// contain sour plum drink and brown sugar syrup, the others hold dry goods.
const supplies=['酸梅汤','花生碎','黑芝麻','红糖水','糖桂花','冰糖','山楂片']
function write(g,r,s,x,y,w,h,color,vertical=false,pressure=1) {
  for(let j=0;j<s.length;j++){
    const c=s[j]
    g.save()
    g.translate(x+(vertical?0:j*w)+r(-.03,.03)*w,y+(vertical?j*h:0)+r(-.03,.03)*h)
    g.transform(w*.0095,r(-.00055,.00028)*h,-w*.00064,h*.00968,w*.049,0)
    for(const d of ink[c].split(' M')){
      const k=('糖搓酸梅麻说碎熟黑'.includes(c)?.79:1)*pressure*r(6.1,9.5)
      brush(g,d.startsWith('M')?d:'M'+d,r,k,color)
    }
    g.restore()
  }
}
function preserves(g,W,H){
  const r=rng(27512)
  const red='#862f22',teal='#325048'
  for(let i=0;i<8;i++){
    const x=(i%4)*112,y=Math.floor(i/4)*91
    const text=supplies[i]||'老荫茶'
    const fg=[red,teal,'#3d3024','#a14427',teal,red,'#743427',teal][i]
    g.save()
    g.translate(x,y)
    g.fillStyle=['#dfcfaa','#e6d9ab','#cdcabb','#e7d092'][i%4]
    g.fillRect(0,0,112,91)
    // Cut-up office slips, lined notebook paper and hand-ruled pharmacy labels.
    g.strokeStyle=fg
    if(i===2||i===5){
      g.lineWidth=.83
      g.strokeStyle='#38677a9a'
      for(let y=9;y<90;y+=16){
        g.beginPath();g.moveTo(0,y);g.lineTo(112,y-1);g.stroke()
      }
      g.strokeStyle='#9c382e99'
      g.stroke(new Path2D('M10 0 L11 91'))
    }else{
      g.lineWidth=1.4
      g.strokeRect(5,5,102,81)
      g.beginPath();g.moveTo(6,62);g.lineTo(106,61);g.stroke()
    }
    const step=text.length===3?31:39
    write(g,r,text,(112-step*text.length)*.5,18,step,36,fg,false,1.18)
    const note=['自制','炒熟','炒熟','自制','半勺','加水','半勺','自制'][i]
    write(g,r,note,38,65,17,15,'#4c4033')
    g.fillStyle=fg
    if(i!==2&&i!==5)g.fillRect(9,10,94,1.7)
    g.fillStyle='#91653b35'
    for(let k=0;k<12;k++)
      g.fillRect(r(-2,112),r(2,86),r(.46,1.2),r(2,15))
    g.restore()
  }
  for(let i=0;i<4;i++){
    const x=i*112
    g.fillStyle=i<2?'#d9cda9':i===2?red:teal
    g.fillRect(x,182,112,66)
    if(i<2){
      write(g,r,i?'自制红糖水':'自制酸梅汤',x+7,188,19,19,red)
      write(g,r,i?'加冷开水':'加冰水',x+11,212,14,14,'#393229')
      for(let j=0;j<3;j++){
        g.fillStyle=j===2?'#9a4b31':'#82704e'
        g.fillRect(x+11,231+j*4,j===1?91:72,1.25)
      }
    }else{
      write(g,r,i===2?'酸梅':'红糖',x+19,198,36,34,'#f7e5af',false,1.25)
      g.fillStyle='#e2c481'
      g.fillRect(x+6,189,100,2.6)
      g.fillRect(x+5,239,101,1.9)
    }
  }
  for(let j=0;j<1400;j++){
    g.fillStyle=j%2?'#382c2028':'#ffeece2f'
    g.fillRect(r(0,W),r(0,H),r(.53,1.47),r(.6,3.35))
  }
}
function paintCard(type) {
  return (g,W,H)=>{
    const r=rng(3162+type)
    const ground=type===0?'#d9c598':type===1?'#e4ceb1':type===3?'#dfd5b8':'#dfdac1'
    const oxide=type===0?'#9d3527':'#903529'
    g.save()
    g.fillStyle=ground
    g.fillRect(0,0,W,H)
    const letter=(...args)=>write(g,r,...args)
    if(type===0){
      g.fillStyle='#2d4857'
      for(const x of [12,19,W-14,W-23])g.fillRect(x,0,x===19||x===W-23?2:4,H)
      letter('手搓',35,45,101,92,'#2f4656')
      letter('冰粉',29,163,W-61,(H-208)*.5,oxide,true,1.17)
    }else if(type===1){
      g.strokeStyle='#9d4434'
      g.lineWidth=1.9
      g.strokeRect(7,7,W-14,H-14)
      g.stroke(new Path2D('M18 119 L501 114'))
      letter('红糖冰粉',21,30,75,72,'#302922')
      letter('二元',349,22,72,76,oxide)
      letter('老荫茶',32,147,83,78,'#302922')
      letter('五角',341,137,76,80,oxide)
      letter('少糖先说',167,224,23,21,'#453d34')
      // Worn crease, old tape, and an incomplete tea-cup stain.
      g.strokeStyle='#5d341a34'
      g.lineWidth=3
      g.beginPath();g.arc(48,231,52,3.42,5.76);g.stroke()
      g.stroke(new Path2D('M283 4 Q271 81 278 132 L282 251 M8 133 L277 122 L512 124'))
      g.strokeStyle='#fff3d158'
      g.lineWidth=2.1
      g.stroke(new Path2D('M285 5 L280 130 L284 250 M8 135 L277 124 L511 126'))
    }else if(type===2){
      letter('老荫茶',9,7,96,98,'#942e26')
    }else{
      // Faded red peony transfer on the brown-sugar enamel mug.
      const fill=(d,c)=>{
        g.fillStyle=c
        g.fill(new Path2D(d))
      }
      g.strokeStyle='#466848'
      g.lineWidth=2.7
      g.stroke(new Path2D('M77 46 Q69 88 21 89 M76 53 Q141 62 159 19 M135 42 L165 73 M55 77 L13 52'))
      fill('M34 85 Q38 56 9 50 Q13 70 34 85 M34 85 Q20 74 3 90 Q17 98 34 85 M38 84 Q50 110 69 90 Q55 76 38 84','#557352')
      fill('M127 43 Q110 17 124 9 Q141 25 127 43 M128 43 Q145 36 156 53 Q140 62 128 43 M142 33 Q140 10 169 6 Q161 28 142 33','#365846')
      fill('M71 15 Q77 0 89 16 Q105 6 110 25 Q113 48 80 56 Q65 38 71 15 M68 25 Q45 3 34 30 Q14 44 60 58 L80 60 Q85 41 68 25','#aa382c')
      fill('M31 47 Q37 68 64 69 Q83 78 103 64 Q127 58 116 39 Q115 34 97 46 Q81 55 62 43 Q39 30 31 47','#be4538')
      fill('M121 71 Q148 58 154 81 Q151 103 131 94 Q111 93 121 71','#aa362b')
      fill('M56 24 Q95 5 98 42 Q89 61 66 48 Q52 39 56 24','#cd5942')
      fill('M67 38 Q82 27 87 39 Q88 48 63 44 M128 84 Q136 73 144 81 L136 86','#dfba6a')
    }
    if(type<2){
      const wash=g.createLinearGradient(0,0,0,H)
      wash.addColorStop(0,'#46220551')
      wash.addColorStop(.118,'#492c1d08')
      wash.addColorStop(.89,'#81441906')
      wash.addColorStop(1,'#50311a31')
      g.fillStyle=wash
      g.fillRect(0,0,W,H)
      if(!type){
        for(const y of [13,23,H-22,H-12]){
          g.fillStyle='#70503788'
          g.fillRect(0,y,W,2)
        }
        for(let i=0;i<108;i++){
          const x=r(0,W),y=r(0,H)
          g.fillStyle=i%2?'#efdba930':'#291e1125'
          g.fillRect(x,y,r(.42,2),r(25,153))
        }
      }
    }
    for(let i=0;i<min(4100,W*H*.043);i++){
      g.fillStyle=i%2?'#5f3626':'#e5cda5'
      g.globalAlpha=r(.012,.18)
      const x=r(0,W),y=r(0,H)
      g.fillRect(x,y,r(.34,2.1),i%6?1:r(1,21))
    }
    g.restore()
  }
}
// Give each label one local ID, even when the same stall is built twice.
function labelID(f,spec) {
  const labels=f.w.labels
  const id=labels.findIndex(x=>x.key===spec.key)
  if(id>=0)return id
  labels.push(spec)
  return labels.length-1
}
function card(f,type,w,h) {
  const [label,widthPx,heightPx]=[['手搓冰粉',272,690],['红糖冰粉二元 老荫茶五角 少糖先说',520,256],
    ['老荫茶',304,110],['牡丹',176,112]][type]
  const id=labelID(f,{label,key:'ice:'+type,kind:'ink',bg:0xddd3ac,fg:0x91332a,
    w,h,widthPx,heightPx,paint:paintCard(type)})
  return (u=0,v=0,du=1,dv=1)=>[id+.001+.998*u,.001+.998*v,.998*du,.998*dv]
}
function strip(f,index){
  const id=labelID(f,{key:'ice:preserves',label:supplies.join(' '),kind:'ink',bg:0xdaccaa,fg:0x8b2e26,
    w:.448,h:.248,widthPx:448,heightPx:248,paint:preserves})
  const x=(index%4)*112+2,y=91*Math.floor(index/4)+2,w=108,h=index<8?87:62
  return (u,du)=>[id+(x+w*u)/448,(248-y-h)/248,w*du/448,h/248]
}
// Press the label against the same local facets that form the bottle.
// Fractional end panels leave a narrow clean strip on both sides.
function wrap(f,index,n,rad,bottom,top,steps){
  const uv=strip(f,index)
  const p=(j,h)=>{
    const k=Math.floor(j),t=j-k
    const a=TAU*k/n,b=TAU*(k+1)/n
    return [rad*((1-t)*sin(a)+t*sin(b)),h,-rad*((1-t)*cos(a)+t*cos(b))]
  }
  const span=steps[steps.length-1]-steps[0]
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1],b=steps[i]
    f.face(p(a,bottom),p(b,bottom),p(b,top),p(a,top),M.sticker,0xffffff,
      [.81,.91,.97,1],uv((a-steps[0])/span,(b-a)/span))
  }
}
function labelledJar(f,j,radius,h,y,t,bottle) {
  const index=j<3?j:j-1
  const height=max(h*.391,min(radius*1.46,h*.7))
  wrap(f,index,7,radius+.0036,h*.466-height*.5,h*.466+height*.5,[-1,0,1])
  if(bottle){
    // Lower glass takes on the colour of the contents at a distinct fill level.
    const level=j===0?h*.597:h*.73
    wall(f,.011,level,radius+.0012,M.glass,j===0?0x533529:0x743219,7,radius+.0012)
    wall(f,level,level+.004,radius+.0011,M.glass,j===0?0x784834:0x9e5226,7,radius+.0011)
    wrap(f,j===0?8:9,7,radius+.0024,h*.18,h*.715,[2.51,3,4,4.49])
    wrap(f,j===0?10:11,7,t+.0013,y+.01,y+.043,[-1,0,1])
  }
  // Moulded glass heel and tiny longitudinal gleams. Keep their placement
  // independent of the stream used for the original kitchen layout.
  wall(f,.003,.011,radius+.001,M.glass,0x746c4c,7,radius+.001)
  const v=rng(8712+j)
  for(const s of [-1,1]){
    const a=TAU/7*s,x=sin(a)*(radius+.002),z=-cos(a)*(radius+.002)
    const glint=v(.81,.98)*h
    f.face([x,.018,z],[x+.002,.018,z],[x+.003,glint,z],[x,glint,z],
      M.glass,0xc8b991,[.48,.58,1.1,.97])
  }
}
// Depth remains fully closed beyond the serving recess. The end walls are
// lime over brick with cloudy marks below the cills and a clay-tile gable.
function shell(f,width,depth,r){
  const w=width-.054,d=depth-.058,a=w*.5,b=d*.5
  const lime=pick(r,[0xb8a583,0xc4b69a,0xbeb198,0xb1a785])
  const e=r(5.52,5.9),peak=r(.44,.6)*d,h=e+r(.91,1.27),ridge=0x554e43
  f.box(0,-1.19,b,w,2.62,d,M.block,0x7e7768,[.48,.41,.86,.78])
  f.box(0,1.223,(1.18+d)/2,w,2.206,d-1.18,M.brick,0x785340,[.62,.57,.87,.74],6)
  f.box(0,2.598,b,w,.544,d,M.plank,beam,.75,2)
  f.box(0,(2.87+e)/2,b,w,e-2.87,d,M.peel,lime,[.82,.95,.71,.77],6)
  f.box(0,2.867,.014,w,.16,.267,M.wood,beam,.87,5)
  for(const s of [-1,1]){
    const g=f.child(s*a,0,b,-s*PI/2)
    const t=s*(peak-b)
    g.face([-b,e,0],[b,e,0],[t,h,0],[t,h,0],M.brick,0x76604c,.83)
    g.panel(0,.385,-.002,d,.53,M.render,0x706857,.87)
    g.panel(0,2.868,-.004,d,.136,M.wood,beam,.84)
    g.panel(t,e+.233,-.002,.38,.33,M.plank,black)
    for(let j=-1;j<=1;j++)g.panel(t+j*.105,e+.233,-.005,.035,.335,M.wood,beam)
    for(const z of [-.22,.196])sideWindow(g.child(z*d,3.62,0),1.17,r)
    sideWindow(g.child(s*.062*d,.913,0),.84,r)
  }
  const rear=f.child(0,0,d,PI)
  for(const u of [-.22,.21]){
    sideWindow(rear.child(w*u,3.635,0),1.27,r)
    if(u<0)sideWindow(rear.child(w*u,.827,0),1.026,r)
  }
  rear.panel(.21*w,1.129,-.003,1.262,2.014,M.plank,0x533a29)
  rear.panel(.21*w,1.532,-.008,1.064,.555,M.glass,0x454639,.57)
  for(let j=-2;j<=2;j++)rear.panel(.21*w+j*.193,1.532,-.012,.028,.58,M.metal,iron)
  rear.box(.21*w,.159,-.028,1.36,.137,.055,M.stone,0x9a917c)
  rear.bar([a-.35,.14,-.024],[a-.35,e,-.024],.028,M.metal,0x796d5b,5)
  const front=e-.456*(h-e)/peak
  f.face([-a,front,-.456],[a,front,-.456],[a,h,peak],[-a,h,peak],M.roof,ridge,.93)
  f.face([-a,h,peak],[a,h,peak],[a,e,d],[-a,e,d],M.roof,0x514f46)
  f.box(0,h+.032,peak,w,.145,.195,M.roof,0x6c6357)
  f.box(0,front-.048,-.415,w,.121,.106,M.wood,beam,.89)
  f.floor(0,front-.058,-.19,w,.395,M.plank,beam,.72)
  for(const s of [-1,1]){
    const x=s*a
    f.face([x,front-.061,-.453],[x,front-.061,0],[x,e,0],[x,front,-.453],M.wood,beam)
  }
  const n=w>6.58?3:2,unit=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*unit-a
    post(f,x-unit/2+.061,(e+2.87)/2,-.041,.12,e-2.87,.11,beam)
    upstairs(f.child(x,0,0),min(2.31,unit-.41),r,j===0,j===n-1)
  }
  post(f,a-.061,(e+2.87)/2,-.041,.12,e-2.87,.11,beam)
  f.w.detail(1,()=>{
    const count=Math.ceil(w/.161)
    for(let i=0;i<count;i++){
      const x=(i+.5)*w/count-a
      f.panel(x,front+r(-.008,.017),r(-.47,-.46),w/count-.005,.058,M.stone,tint(ridge,r(.79,1.31)))
      if(i%3===1)f.box(x,front-.102,-.212,.072,.098,.396,M.wood,beam,.87,3)
    }
    for(let j=0;j<2;j++){
      const y=3.203+.119*j,z=-.185-.069*j
      f.wire([-a+.13,y,z],[a-.156,y+.058,z],r(.149,.25),j?.009:.017,0x282521,8)
      for(const s of [-1,1]){
        const x=s<0?-a+.13:a-.156,t=s<0?y:y+.058
        rod(f,[x,t,-.021],[x,t,z-.022],.013)
        f.bar([x,t,z+.024],[x,t,z-.011],.029,M.glass,0x817462,5,.033)
      }
    }
  })
}
function sideWindow(g,w,r){
  const h=w>.9?1.21:.84
  g.panel(0,h*.5,-.004,w,h,M.wood,beam)
  g.panel(0,h*.5,-.008,w-.12,h-.135,M.glass,0x434c43,[.89,.84,.38,.49])
  g.panel(0,h*.5,-.011,.061,h,M.wood,0x715942)
  g.panel(0,h*.65,-.014,w,.052,M.wood,0x69543f)
  g.panel(0,-.026,-.018,w+.136,.079,M.concrete,0x8c806b)
  g.w.detail(1,()=>{
    for(let j=0;j<3;j++){
      const x=r(-.427,.391)*w,y=r(-.546,-.11),u=r(.037,.121)
      g.face([x,y,-.007],[x+u,y*.827,-.007],[x+u*1.29,-.041,-.007],[x-.006,-.041,-.007],
        M.peel,0x756853,[.96,.98,.71,.65])
    }
  })
}
function pottedFern(f,r){
  const n=9
  // Narrow board braced on the sill ledge.
  f.box(0,-.021,0,.283,.041,.211,M.wood,0x574537,.91,5)
  wall(f,0,.17,.071,M.cloth,0x924e32,n,.115)
  wall(f,.16,.192,.123,M.render,0xab6947,n,.124)
  lid(f,.192,.124,n,M.plain,0x382a1f,.81)
  for(let j=0;j<27;j++){
    const t=2.398*j,x=sin(t),z=cos(t),k=j/27
    const reach=r(.16,.349)*(1-.73*k),w=r(.031,.069)
    const px=x*reach,pz=min(.155,z*reach),h=.24+.32*k+r(-.106,.13)
    const cc=pick(r,[0x63763a,0x617948,0x506d46,0x788843,0x586535])
    f.face([x*.024-z*w,.188,z*.024+x*w],[x*.024+z*w,.188,z*.024-x*w],
      [px+z*w,h,pz-x*w],[px-z*w,h,pz+x*w],j%3?M.leaf:M.creeper,cc,[.36,.47,1.18,1],[0,0,1,1])
  }
}
function upstairs(g,w,r,blind,repaired){
  const c=pick(r,[0x536a60,0x746041,0x6a5843])
  g.panel(0,4.245,-.012,w+.158,1.594,M.plank,beam)
  g.panel(0,4.245,-.021,w,1.454,M.wood,0x26231d,.51)
  g.box(0,3.445,-.09,w+.266,.111,.247,M.wood,0x73614d,.9,5)
  g.box(0,5.034,-.061,w+.231,.107,.126,M.wood,beam,.85,5)
  const a=w*.5
  for(const s of [-1,1]){
    const turn=s===1&&!blind?r(.147,.311)*(repaired?1:.32):.013
    const u=g.child(s*a,4.243,-.069,-s*turn).child(-s*a*.5,0,0)
    post(u,0,0,0,a-.009,1.442,.055,c)
    u.panel(0,0,-.031,a-.095,1.344,M.glass,0x4c5146,[.93,.85,.54,.46])
    u.panel(0,0,-.037,.042,1.382,M.wood,c)
    for(const y of [-.193,.281])u.panel(0,y,-.041,a-.081,.045,M.wood,c)
    if(s>0&&repaired){
      const panel=a*.5-.075
      u.panel(a*.25-.008,.478,-.035,panel,.364,M.night,0x866c49,.57)
      u.w.detail(1,()=>{
        const x=.25*a-.018
        u.face([x-.181,-.641,-.036],[x+.202,-.628,-.036],[x+.183,-.294,-.036],[x-.167,-.268,-.036],
          M.cloth,0xb8a484,.66)
        u.panel(x-.104,-.277,-.039,.068,.043,M.cloth,0xa8885c)
        u.panel(x+.114,-.294,-.039,.073,.033,M.cloth,0x938262)
        for(let j=0;j<8;j++){
          const y=-.324-j*.027
          u.panel(x+.037,y,-.04,.238-.037*(j%3),.009,M.cloth,0x695c41)
        }
      })
    }
    if(turn>.1)g.face([-.013,3.514,-.046],[a*.694,3.514,-.045],[a*.411,4.96,-.038],[-.144,4.96,-.035],
      M.laundry,0xc0b294,[.5,.44,.53,.67],[0,.89,1,.11])
  }
  if(blind){
    // Reed screen, lower slats trapped inside a hand-rolled hem.
    const y=r(4.023,4.362),z=-.154,l=w*.78
    g.face([-a,y,z-.038],[l-a,y+.047,z-.019],[l-a,4.99,z],[-a,5.007,z],M.shutter,0xad8353,.95)
    g.bar([-a-.033,y,z-.04],[l-a+.031,y+.047,z-.02],.067,M.bark,0xb48c55,8,.064,true)
    g.w.detail(1,()=>{
      for(const u of [.12,.39,.65,.903]){
        const x=u*l-a
        g.face([x,y+.047*u,z-.112],[x+.016,y+.047*u,z-.112],[x+.016,5.031,z-.01],[x,5.031,z-.01],
          M.wood,0x58452c)
      }
      const x=l-a-.124
      const pot=g.child(-a*.488,3.541,-.22)
      pottedFern(pot,rng(1579+Math.floor(y*1000)))
      g.wire([x,y+.046,z-.026],[x+.052,y+.046,z-.026],.283,.005,0x9d7d58,6)
    })
  }
}

function door(f,w,r){
  // The household gate next to the stall is shut. One side has a vent of
  // old mottled glass and an iron grille behind a chipped green casement.
  const span=min(1.434,w-.213),cut=w-span,a=span*.5
  const paint=pick(r,[0x4d6258,0x62624e,0x526c6a])
  const g=f.child(cut*.5-.041,0,0)
  f.box(0,1.223,.601,w,2.206,1.168,M.peel,0x95805e,[.51,.63,.89,.83],7)
  g.panel(0,1.231,.009,span+.069,2.19,M.wood,black)
  g.box(0,.13,-.005,span+.078,.087,.119,M.stone,0x9e947d,.96,5)
  for(const s of [-1,1]){
    const x=s*(a-.044)
    post(g,x,1.222,-.012,.091,2.2,.091,beam)
    const k=g.child(s*(a-.084)*.5,0,0)
    k.panel(0,1.234,.004,a-.089,2.122,M.plank,paint,[.61,.65,.91,.9])
    k.panel(0,1.635,-.003,a-.206,.934,M.glass,0x415250,[.85,.62,.55,.73])
    k.panel(0,1.646,-.009,.029,.938,M.wood,paint)
    for(const y of [1.516,1.885])k.panel(0,y,-.013,a-.19,.031,M.wood,paint)
    for(const y of [.263,1.093,2.16])k.panel(0,y,-.012,a-.088,.085,M.wood,tint(paint,1.075))
    k.panel(0,.683,-.003,a-.207,.626,M.wood,tint(paint,.82))
    post(g,s*.058,1.039,-.024,.057,.157,.037,iron,M.metal)
    g.w.detail(2,()=>{
      for(let j=0;j<12;j++){
        const x=(r(-.39,.384))*(a-.16),y=r(.182,.66),t=r(.005,.021),z=-.015
        k.face([x-t,y,z],[x+t,y-r(.012,.064),z],[x+t*.56,y+r(.009,.057),z],[x-t*.48,y+.013,z],
          M.wood,tint(0x6f6652,r(.55,1.01)))
      }
    })
  }
  const hood=(j,t)=>[(j/12-.5)*(span+.124)-.036,2.522-.164*t+.028*(j%2)-.013*t*sin(2*j),.005-.388*t]
  for(let i=0;i<12;i++){
    g.face(hood(i,1),hood(i+1,1),hood(i+1,0),hood(i,0),M.metal,i%4?0x716c60:0x716756,.88)
  }
  for(const s of [-1,1]){
    const x=s*(a-.083)
    rod(g,[x,2.265,-.022],[x,2.364,-.352],.013,0x654735)
  }
  g.bar([-.77,2.365,-.342],[.739,2.365,-.342],.021,M.metal,iron,5)
  g.box(0,1.092,-.053,.202,.042,.028,M.metal,0x706249)
  g.bar([-.036,1.022,-.057],[-.036,1.097,-.057],.007,M.glass,0x897959,4)
  g.box(-.037,1.015,-.057,.057,.062,.037,M.metal,0x967445)
  if(cut>.41){
    const q=f.child((cut-w)*.5-.016,0,0)
    q.panel(0,.609,.007,cut-.081,.984,M.peel,0x746b5a)
    q.panel(0,1.625,.006,cut-.196,1.094,M.wood,beam)
    q.panel(0,1.631,.002,cut-.27,.981,M.glass,0x414b40,.71)
    for(let j=1,n=Math.ceil((cut-.218)/.153);j<n;j++){
      const x=(cut-.229)*(j/n-.5)
      q.panel(x,1.631,-.008,.019,.991,M.metal,iron)
    }
    q.panel(0,1.52,-.012,cut-.232,.031,M.metal,0x6a5341)
    q.panel(0,1.058,-.013,cut-.166,.073,M.wood,beam)
  }
}
function hatch(f,w,r){
  const jars=[]
  const a=w/2
  f.floor(0,.121,.585,w,1.17,M.concrete,0x727062,.76)
  f.panel(0,1.176,1.174,w,2.069,M.peel,0xae9b75,[.61,.56,.79,.7])
  f.panel(0,1.022,1.163,w,1.064,M.tile,0xaaa68e,[.47,.49,.88,.8])
  f.panel(0,1.553,1.158,w,.083,M.tile,0x37665d)
  f.panel(0,.466,.327,w,.743,M.plank,beam,.61)
  f.floor(0,2.238,.561,w,1.125,M.plank,beam,.59)
  f.box(0,2.236,.014,w,.196,.125,M.wood,beam,.87,1)
  f.box(0,1.5,.968,w-.14,.043,.404,M.wood,0x836039,.91,1)
  for(const s of [-1,1]){
    const x=s*(a-.079)
    f.box(x,1.226,.583,.158,2.21,1.18,M.plank,0x594533,[.55,.49,.88,.81],7)
    post(f,x,1.229,-.026,.128,2.207,.13,0x674632)
    f.box(x,.218,-.021,.171,.206,.149,M.block,0x796f5b,.93,5)
    f.box(x*.848,1.37,1.045,.059,.231,.242,M.wood,beam,.93,5)
  }
  const x=.16
  f.box(x,2.096,.427,1.21,.061,.093,M.metal,0x857d6e,.96,5)
  f.bar([x-.548,2.048,.418],[x+.55,2.048,.418],.019,M.light,0xe5e0bf,6)
  for(const s of [-1,1])rod(f,[x+s*.47,2.109,.426],[x+s*.47,2.245,.427],.006,black)
  f.lamp(x,1.955,.312,.462,1.14,2.83)
  f.w.detail(1,()=>{
    const n=min(8,Math.floor((w-.66)/.28))
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*.262+r(-.043,.042),z=r(.876,1.061),h=r(.096,.269)
      if(j%5===3)continue
      const c=pick(r,[0x785833,0x864329,0xbba775,0x545b47,0xc2bca3])
      const rad=r(.059,.079)
      const jar=f.child(x,1.521,z,r(-.4,.32))
      const bottle=j%4===0
      const t=bottle?.021:rad-.011
      const y=h+(bottle?.062:.027)
      wall(jar,0,h,rad,M.glass,c,7,rad)
      wall(jar,h,y,rad,M.glass,c,7,t)
      if(bottle)wall(jar,y,y+.053,t,M.glass,c,7,t)
      const hcap=y+(bottle?.053:0),lidColor=j%2?0x932821:0x837053
      wall(jar,hcap,hcap+.023,t+.005,M.metal,lidColor,7,t+.004)
      lid(jar,hcap+.023,t+.004,7,M.metal,lidColor)
      jars.push([jar,j,rad,h,y,t,bottle])
      if(j%4!==2){
        // Transfer paper pressed down over two facets of the glass.
        const mark=(a,b,d,y,ink,fc)=>{
          const q=(u,k)=>{
            const x=(rad+d)*sin(TAU/7)*u
            const z=-(rad+d)*(1-(1-cos(TAU/7))*Math.abs(u))
            return [x,h*k,z]
          }
          for(const s of [-1,1]){
            const u=s*(s<0?a:b)
            jar.face(q(0,y),q(u,y),q(u,y+fc),q(0,y+fc),M.cloth,ink)
          }
        }
        mark(.83,.96,.001,.285,0xe0c596,.364)
        mark(.42,.64,.003,.487,0xa73e30,.058)
        mark(.73,.53,.003,.383,0x645235,.032)
      }
    }
    f.wire([-a+.08,2.114,.254],[-.432,2.114,.423],.087,.006,0x27271f,5)
    for(let i=0;i<9;i++){
      const x=r(-a+.224,a-.216),u=r(.008,.047),h=r(.011,.072)
      f.face([x-u,2.139,-.054],[x,2.136,-.054],[x+u*.4,2.127+h,-.054],[x-.019,2.134+h*.42,-.054],M.wood,0x73533e,.89)
    }
  })
  return jars
}
function shade(f,w,r){
  // Oiled canvas over two steel stays. Lighter stitch lines and a doubled
  // selvage keep the underside visible when looking up the stairs.
  const a=w/2,n=Math.ceil(w/.228),wave=r(0,TAU)
  const p=(j,t,edge=0)=>{
    const x=w*(j/n-.5)
    const v=t*(.021*sin(4.8*x+wave)+.027*sin(1.79*x+wave)-.032+.009*sin(7.49*x))
    return [x,2.701-.221*t+v-edge,.006-.512*t-.017*sin(4.24*x)*t+.017*edge]
  }
  const c=pick(r,[0x53695d,0x5f7271,0x516467,0x806c4a])
  for(let j=0;j<n;j++){
    const k=tint(c,r(.888,1.118))
    f.face(p(j,1),p(j+1,1),p(j+1,0),p(j,0),M.cloth,k,[.95,.98,.73,.61])
    f.face(p(j,1,.091),p(j+1,1,.091),p(j+1,1),p(j,1),M.cloth,k,[.8,.88,.99,.92])
    f.w.detail(1,()=>{
      const u=p(j,1,.074),v=p(j+1,1,.074)
      u[2]-=.003;v[2]-=.003
      f.face(u,v,[v[0],v[1]+.009,v[2]],[u[0],u[1]+.009,u[2]],M.cloth,0xb9b392,.9)
    })
  }
  f.bar([-a,2.41,-.451],[a,2.41,-.451],.019,M.metal,iron,5)
  for(const s of [-1,1]){
    const x=s*(a-.106)
    rod(f,[x,2.382,-.457],[x,2.633,-.053],.017)
    rod(f,[x,2.393,-.454],[x,2.16,-.028],.014)
  }
  const g=f.child(-a+.314,2.384,-.423,.077)
  const uv=card(g,0,.371,.944)
  const point=(j,t)=>{
    const x=(j/7-.5)*.371
    return [x-.025*t,-.944*t+.012*t*sin(j*1.7),.015*sin(j*2.84+t*3)-.039*t+.012*sin(t*4+j)]
  }
  // Two ties on a bamboo rod and vertical folds in the hand lettered sack.
  g.bar([-.205,.016,0],[.205,.016,0],.014,M.wood,0xab8251,6,.013,true)
  for(const s of [-1,1])rod(g,[s*.134,.023,-.038],[s*.134,-.032,.004],.007,0x887044)
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
    const t=i/4
    g.face(point(j,t+.25),point(j+1,t+.25),point(j+1,t),point(j,t),M.sticker,0xffffff,
      [.9,.97,.91,.88],uv(j/7,.75-t,1/7,.25))
  }
  g.bar(point(0,1),point(7,1),.008,M.wood,0x99764b,5)
}

// A salvaged tiled counter with small stoneware pieces sitting directly on
// its wood cap. Local contact values are baked into that cap's vertices.
function counter(f,w,r,contacts){
  const a=w/2
  f.barrier(0,-.273,w+.01,.548)
  f.box(0,.402,-.039,w-.043,.804,.79,M.plank,0x594130,[.5,.54,.98,.89],7)
  f.box(0,.422,-.067,w,.756,.758,M.tile,0xb9b59e,[.66,.69,.98,.94],7)
  f.box(0,.065,-.061,w,.13,.771,M.stone,0x716d5c,.91,5)
  f.box(0,.809,-.056,w+.008,.063,.842,M.wood,0x927055,.96,3)
  f.panel(0,.722,-.449,w,.087,M.tile,0x40746c,.96)
  f.panel(0,.812,-.481,w,.022,M.metal,0x8e8471)
  const k=Math.ceil(w/.159),h=.841
  const ao=(x,z)=>{
    let a=.913-.26*(z+.477)**3
    for(const [u,v,s,t] of contacts)a-=t*exp(-((x-u)**2+(z-v)**2)/(s*s))
    return max(.187,a)
  }
  for(let i=0;i<k;i++)for(let j=0;j<5;j++){
    const x=(i/k-.5)*(w+.008),y=x+(w+.008)/k,z=-.477+j*.1684,b=z+.1684
    f.face([x,h,z],[x,h,b],[y,h,b],[y,h,z],M.wood,0x937051,[ao(x,z),ao(x,b),ao(y,b),ao(y,z)],
      [z/1.1,x/1.1,(b-z)/1.1,(y-x)/1.1])
  }
  f.w.detail(1,()=>{
    // Broken tile corners and old hard-water stains beneath the tap.
    for(let i=0;i<16;i++){
      const x=r(-a+.092,a-.11),y=r(.132,.576),d=r(.008,.039)
      f.face([x,y,-.449],[x+d,y+.004,-.449],[x+d*.72,y+d,-.449],[x-d*.45,y+d*.43,-.449],
        M.concrete,tint(0x746349,r(.76,1.31)))
    }
    for(let j=0;j<7;j++){
      const x=contacts[0][0]-.131+j*.043+r(-.004,.004),h=r(.183,.514),u=r(.007,.032)
      f.face([x,h,-.45],[x+u,h,-.45],[x+u,.674,-.45],[x,.674,-.45],
        M.tile,0xb6b197,[.72,.684,.57,.46],[x/1.36,h/1.36,u/1.36,(.674-h)/1.36])
    }
  })
  const receipt=f.child(.185,.526,-.459)
  const uv=card(receipt,1,.734,.362)
  receipt.w.detail(2,()=>dogear(receipt))
  const p=(i,v)=>{
    const x=i*.367-.367
    return [x,.362*(v-.5)+.048*x,-.006*sin(i*1.9+v)-.008*(1-v)]
  }
  for(let j=0;j<2;j++)
    receipt.face(p(j,0),p(j+1,0),p(j+1,1),p(j,1),M.sticker,0xffffff,.99,uv(j/2,0,.5,1))
  for(const u of [-.306,.317]){
    const y=.177+.048*u
    receipt.panel(u,y-.008,-.011,.071,.031,M.cloth,0xb8ab83)
    receipt.face([u-.035,y+.007,-.011],[u+.035,y+.007,-.011],[u+.035,y+.041,.009],
      [u-.035,y+.041,.009],M.cloth,0xb6a981)
  }
}
function urn(f){
  // Teahouse enamel cooler, brass push tap, folded handles and lid knob.
  const n=18
  const tube=(a,b,u,v,c)=>wall(f,a,b,u,M.glass,c,n,v)
  tube(0,.024,.173,.177,blue)
  tube(.023,.413,.176,.184,glaze)
  tube(.413,.428,.189,.188,blue)
  tube(.427,.467,.183,.132,glaze)
  lid(f,.467,.132,n,M.glass,glaze)
  f.bar([0,.466,0],[0,.503,0],.023,M.plain,black,7,.037,1)
  const uv=card(f,2,.244,.087)
  const p=(j,y)=>{
    const a=(j/5-.5)*1.34
    return [.185*sin(a),y,-.185*cos(a)]
  }
  for(let j=0;j<5;j++)
    f.face(p(j,.214),p(j+1,.214),p(j+1,.304),p(j,.304),M.sticker,0xffffff,1,uv(j/5,0,.2,1))
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const x=s*.218
      for(const z of [-.046,.046])rod(f,[s*.164,.361,z],[x,.389,z],.009)
      rod(f,[x,.389,-.05],[x,.389,.05],.012,black,M.plain)
    }
    f.bar([0,.092,-.163],[0,.092,-.253],.021,M.metal,0xb89554,7,.019,1)
    f.bar([0,.106,-.236],[0,.049,-.236],.019,M.metal,0xb99559,6,.016,1)
    rod(f,[0,.091,-.223],[0,.144,-.22],.008,0xb39552)
    rod(f,[-.036,.146,-.218],[.037,.146,-.219],.011,0x88332b)
  })
}
function jelly(f,r){
  // Crystal jelly set in a deep glass basin, the scoop left against the rim.
  const n=20
  wall(f,0,.039,.136,M.glass,0x859693,n,.167)
  wall(f,.039,.206,.167,M.glass,0xacc1b6,n,.205)
  wall(f,.206,.224,.21,M.glass,0xc9d6c4,n,.208)
  wall(f,.224,.193,.208,M.glass,0xb5cac1,n,.192)
  lid(f,.193,.192,n,M.glass,0xb5cac1)
  f.w.detail(2,()=>{
    for(let j=0;j<29;j++){
      const a=j*2.406,l=.169*Math.sqrt((j+.53)/29)
      const x=l*sin(a),z=l*cos(a),y=r(.197,.217),u=r(.013,.032),v=r(.014,.032)
      const c=pick(r,[0xd9dcc1,0x9db4a0,0xe0e4d8,0xafbfad])
      const d=a+r(-.41,.51)
      const point=(dx,height,dz)=>[x+dx*cos(d)+dz*sin(d),height,z-dx*sin(d)+dz*cos(d)]
      const A=point(-u,.193,-v),B=point(u,.195,-v*.53)
      const C=point(u*.74,y,v),D=point(-u*.73,y+.003,.39*v)
      f.face(A,B,C,D,M.glass,c,[.72,.89,1.15,.98])
      f.face(D,C,point(.57*u,.193,v),point(-.45*u,.193,v),M.glass,tint(c,.86))
      if(j%2)f.face(B,C,point(.57*u,.193,v),point(.92*u,.192,-v*.67),M.glass,0xbdd0be,[1.21,1.27,.65,.8])
      else f.face(A,D,point(-.45*u,.193,v),point(-u,.192,-v),M.glass,0xb6c7b7,[.93,1.07,.87,.79])
    }
    // Uneven translucent glints and small bubbles along the near glass wall.
    for(let i=0;i<17;i++){
      const a=r(-1.22,1.34),y=r(.052,.186),u=r(.005,.018)
      const p=(t,y)=>[sin(t)*(.16+y*.227),y,-cos(t)*(.16+y*.227)]
      f.face(p(a-u,y),p(a+u,y),p(a+u,y+.009),p(a-u,y+.006),M.glass,0xd1dfd2)
    }
  })
  f.bar([.092,.177,.011],[.251,.391,.053],.008,M.glass,0xb5b5a8,5,.012)
  f.bar([.205,.33,.041],[.277,.426,.059],.013,M.wood,0x873426,6,.014,1)
}
function bowls(f){
  const n=12
  for(let j=0;j<3;j++){
    const y=.021*j
    wall(f,y,.064+y,.049,M.glass,glaze,n,.095)
    wall(f,.064+y,.071+y,.095,M.glass,blue,n,.094)
  }
  wall(f,.113,.063,.094,M.glass,0xcfcfb8,n,.048)
  lid(f,.063,.048,n,M.glass,0xd7d5ba)
}
function syrup(f){
  const h=.151,n=12
  wall(f,0,h,.071,M.glass,glaze,n,.079)
  wall(f,h,h+.009,.084,M.glass,blue,n,.082)
  wall(f,h+.009,.123,.082,M.glass,0x74331d,n,.069)
  lid(f,.123,.069,n,M.plain,0x79381c)
  const uv=card(f,3,.158,.101)
  const q=(j,y)=>{
    const a=(j-2)*TAU/n,r=.073+y*.053
    return [r*sin(a),y,-r*cos(a)]
  }
  for(let j=0;j<4;j++)
    f.face(q(j,.022),q(j+1,.022),q(j+1,.124),q(j,.124),M.sticker,0xffffff,1,uv(j/4,0,.25,1))
  rod(f,[.013,.119,.025],[.101,.248,.008],.006,0xb1b3a7,M.glass)
  rod(f,[.067,.033,0],[.113,.051,0],.009,0xbfb89f)
  rod(f,[.113,.051,0],[.119,.123,0],.009,0xbfb89f)
  rod(f,[.119,.123,0],[.068,.132,0],.009,0xbfb89f)
}
function serving(f,r){
  // Small porcelain bowl, hand cut flakes in dark syrup and crushed peanuts.
  const n=16
  wall(f,0,.014,.048,M.glass,blue,n,.049)
  wall(f,.014,.068,.049,M.glass,glaze,n,.107)
  wall(f,.068,.074,.107,M.glass,blue,n,.106)
  wall(f,.074,.058,.106,M.glass,0xd0c3a4,n,.089)
  lid(f,.058,.089,n,M.plain,0x9c4b27)
  for(let j=0;j<19;j++){
    const a=2.398*j,l=r(.01,.076),x=l*cos(a),z=l*sin(a),u=r(.005,.013)
    const c=pick(r,[0xbd762e,0xe5bf6e,0x8d4a22,0xe3c794,0xb79f6a])
    const A=[x-u,.057,z],B=[x+r(-.48,.21)*u,.057,z-u],C=[x+u,.058,z+.31*u],D=[x-.31*u,.057,z+u]
    const p=[x+u*.08,.058+u*r(.38,1.07),z]
    f.face(A,B,p,D,M.glass,tint(c,.88),[.78,.93,1.23,.72])
    f.face(p,B,C,D,M.glass,c,[1.23,.93,.79,.72])
  }
  for(let j=0;j<5;j++){
    const x=r(-.054,.021),z=r(-.046,.043)
    const p=[x-.013,.058,z],q=[x+.018,.058,z-.011],a=[x+.021,.071,z+.009],b=[x-.016,.069,z+.024]
    f.face(p,q,a,b,M.glass,0xcd995e,[.53,.61,1,.96])
    f.face(b,a,[x+.016,.058,z+.012],[x-.017,.058,z+.027],M.glass,0xa65b2a,.86)
  }
  f.bar([-.044,.057,0],[-.152,.115,-.048],.005,M.glass,0xb9b69f,5,.009)
}
function rag(f,r){
  // The cloth folds around the nosing. It is pinned flat by its own weight.
  const point=(i,j)=>{
    const u=i/6-.5
    const y=[0,.002,-.021,-.317+.019*sin(i*7)][j]
    const z=[.281,-.007,-.022,-.04+.018*sin(i*2.4)][j]
    return [.246*u+.021*j,y,z]
  }
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    f.face(point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),M.cloth,
      i===1||i===5?0x909987:tint(0xd9cfae,r(.92,1.05)),[.83,.88,.98,1],[i/6,j*.31,.166,.31])
  }
}
function cup(f){
  const n=10
  wall(f,0,.105,.043,M.glass,0xc5bf9f,n,.057)
  wall(f,.105,.111,.058,M.glass,blue,n,.058)
  wall(f,.111,.091,.058,M.glass,0xa47443,n,.05)
  lid(f,.091,.05,n,M.plain,0x75421b)
  rod(f,[.043,.022,0],[.084,.041,0],.008,glaze,M.glass)
  rod(f,[.084,.041,0],[.077,.089,0],.008,glaze,M.glass)
  rod(f,[.077,.089,0],[.046,.081,0],.008,glaze,M.glass)
}
function rings(f,r){
  for(const [x,z,a,k] of [[.161,-.214,.068,2.1],[.249,-.291,.061,.61]]){
    const q=(j,d)=>[x+(a+d)*cos(j*.412+k),.0015+k*.0005,z+(a+d)*sin(j*.412+k)]
    for(let i=0;i<15;i++){
      if(r()<.26)continue
      f.face(q(i,0),q(i+1,0),q(i+1,-.003),q(i,-.005),M.wood,0x755238,.86,
        [x,z,.042,.009])
    }
  }
}
function peanutTin(f){
  const n=10
  wall(f,0,.118,.069,M.glass,0x9b713b,n,.072)
  wall(f,.116,.122,.075,M.glass,0xbcb99f,n,.075)
  wall(f,.122,.105,.075,M.glass,0x785633,n,.067)
  lid(f,.105,.067,n,M.plain,0xbc7c38)
  wrap(f,1,n,.073,.022,.094,[-1.3,-1,0,1,1.3])
  const r=rng(9751)
  for(let i=0;i<26;i++){
    const a=i*2.391,dist=.054*Math.sqrt(i/26),x=sin(a)*dist,z=cos(a)*dist
    const u=r(.006,.012),v=r(.004,.009),h=r(.109,.119)
    const c=pick(r,[0xd0aa5e,0x885022,0xe8c682,0xb5712f])
    const p=(a,h,b)=>[x+a*cos(i)+b*sin(i),h,z-a*sin(i)+b*cos(i)]
    const A=p(-u,.104,-v),B=p(u*.88,.104,-v*.92),C=p(u,.104,v),D=p(-u*.8,.104,v*.72)
    const q=p(u*.1,h,v*.02)
    f.face(A,B,q,D,M.plain,c,[.78,.81,1.24,.86])
    f.face(q,B,C,D,M.plain,tint(c,.89),[1.24,.81,.82,.86])
  }
  rod(f,[.026,.096,.008],[.107,.228,.037],.005,0xc8be9d,M.glass)
}
function utensils(f) {
  const n=9
  // A battered tea tin keeps the clean spoons upright. The heads of the
  // spoons are bowl shaped and have slightly rolled outer edges.
  wall(f,0,.129,.059,M.metal,0x6f7866,n,.061)
  wall(f,.126,.135,.064,M.glass,0xb7ac89,n,.064)
  wall(f,.135,.061,.064,M.metal,0x4a4038,n,.05)
  lid(f,.061,.05,n,M.plain,0x332e29)
  wrap(f,7,n,.063,.025,.109,[-1.17,-1,0,1,1.17])
  const r=rng(592)
  const rim=[[0,-.004,.001],[-.008,.005,0],[-.014,.012,-.002],[-.018,.024,-.004],
    [-.017,.038,-.007],[-.011,.05,-.009],[0,.054,-.01],[.011,.05,-.009],
    [.017,.038,-.007],[.018,.024,-.004],[.014,.012,-.002],[.008,.005,0]]
  const turns=[-.41,.72,1.23,.16,.84,.49]
  for(let i=0;i<6;i++){
    const a=TAU*i/6,x=sin(a),z=cos(a)
    const reach=r(.052,.087),h=r(.194,.25)
    const head=f.child(x*reach,h,z*reach,turns[i]+r(-.096,.074))
    f.bar([x*.009,.06,z*.009],[x*reach,h+.006,z*reach],.004,M.glass,0xafa991,3,.006,1)
    for(let j=0;j<12;j+=2){
      head.face(rim[j+1],rim[(j+2)%12],[0,.027,.007],rim[j],M.glass,
        0xbdbbac,[1.16,.99,.62,1.05])
    }
  }
}
// Blend the occlusion from each new tin into the existing counter grain.
// The original board vertices stay untouched at LOD 0 and 1.
function contact(f,x,z,r){
  const y=.0011
  const value=(u,v)=>{
    const p=((u-x)**2+(v-z)**2)/(r*r)
    return .913-.26*(v+.477)**3-.65*exp(-p*3.68)
  }
  for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
    const l=x+i*r*.5,a=z+j*r*.5,b=l+r*.5,d=a+r*.5
    f.face([l,y,a],[l,y,d],[b,y,d],[b,y,a],M.wood,0x937051,
      [value(l,a),value(l,d),value(b,d),value(b,a)],[a/1.1,l/1.1,r/2.2,r/2.2])
  }
}
function glints(f){
  const r=rng(781)
  for(const [x,y,z,a] of [[.515,.0588,-.321,.076],[.268,.1238,.015,.057]]){
    const p=(t,d)=>[x+sin(t)*(a+d),y,z+cos(t)*(a+d)]
    for(let j=0;j<6;j++){
      const u=r(-.7,.8),v=u+r(.06,.39),b=r(-.013,.001)
      f.face(p(u,b),p(v,b),p(v,b+.0019),p(u,b+.001),M.glass,0xe6bc8b,r(.63,.98))
    }
  }
  // Condensation beads gather in a little cluster, not a regular rim.
  for(let j=0;j<17;j++){
    const a=r(-1.24,-.46),y=r(.081,.178),u=r(.004,.016)
    const p=(a,y)=>[-.166+sin(a)*(.16+y*.227),y,-.088-cos(a)*(.16+y*.227)]
    f.face(p(a-u,y),p(a+u,y),p(a+u,y+.004),p(a,y+.007),M.glass,0xeaf1db,.96)
  }
}
function dogear(f){
  const a=[.283,-.167,-.008],b=[.367,-.089,-.004],c=[.28,-.088,-.049]
  const crease=[.315,-.123,-.012]
  f.face(a,crease,c,c,M.cloth,0xd6c7a7,[.68,.96,1.08,.91])
  f.face(crease,b,c,c,M.cloth,0xe4d7b8,[.83,.69,1.02,1.04])
  f.face(a,c,[.277,-.091,-.044],[.281,-.165,-.008],M.cloth,0xbda777)
  f.face(a,b,[.367,-.159,-.006],[.293,-.167,-.009],M.cloth,0xc0ae87,[.69,.68,.91,.86])
  for(const u of [-.31,.314]){
    const h=.173+.048*u
    for(let i=0;i<3;i++){
      const x=u-.027+i*.021
      f.face([x,h-.017,-.012],[x+.002,h-.017,-.012],[x+.009,h+.014,-.012],[x+.006,h+.012,-.012],
        M.cloth,0x998863,.81)
    }
  }
}
export default function ice(f,width,depth,seed=0) {
  const r=rng(Math.imul(27987+seed,0x61c88647)^0x143419)
  shell(f,width,depth,r)
  const w=width-.054,bay=2.97+(width-5)*.394
  const g=f.child((bay-w)*.5,0,0)
  const jars=hatch(g,bay,r)
  door(f.child(bay*.5,0,0),w-bay,r)
  shade(g,bay,r)
  const u=bay*.5-.602
  const contacts=[[-u,-.079,.212,.91],[-.166,-.088,.168,.84],[.268,.015,.101,.86],
    [.515,-.321,.112,.84],[u,.109,.144,.8],[-u-.29,-.24,.119,.9]]
  counter(g,bay-.111,r,contacts)
  const t=g.child(0,.841,0)
  urn(t.child(-u,0,-.079,-.095))
  jelly(t.child(-.166,0,-.088),r)
  t.w.detail(1,()=>{
    syrup(t.child(.268,0,.015,.163))
    bowls(t.child(u,0,.109,.021))
    serving(t.child(.515,0,-.321,-.114),r)
    rag(t.child(-.508,.002,-.468),r)
    cup(t.child(-u-.292,0,-.236,.279))
    t.w.detail(2,()=>{
      rings(t,r)
      for(const jar of jars)labelledJar(...jar)
      contact(t,.54,.062,.123)
      contact(t,u+.257,-.131,.113)
      glints(t)
      peanutTin(t.child(.54,0,.062,-.181))
      utensils(t.child(u+.257,0,-.131,-.221))
    })
  })
}
