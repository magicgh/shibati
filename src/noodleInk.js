import { addCard } from './inkAtlas.js'
import { M, rng, cos, sin } from './math.js'

// Original centre lines for chalk, brush, grease pencil and ballpoint writing.
const strokes = {
  价: 'M33 8Q25 33 6 49 M23 31Q24 57 22 91 M61 8Q50 32 30 44 M59 14Q74 33 94 42 M51 42Q53 77 37 90 M75 39Q73 72 75 91',
  目: 'M20 15Q23 58 19 91 M22 16Q44 12 80 11Q82 58 76 91 M24 38L75 34 M21 61Q50 57 76 57 M22 86Q56 80 77 81',
  小: 'M50 7Q53 18 48 84Q47 94 31 80 M23 33Q20 50 7 65 M72 33Q88 48 93 61',
  面: 'M8 18Q45 14 91 11 M50 15Q46 21 35 37 M14 36Q17 59 15 91 M17 37Q52 32 86 30Q85 73 81 90L78 84 M35 39Q36 60 34 85 M62 35Q59 57 59 82 M37 51L60 49 M36 68L58 64 M16 86Q40 83 81 81',
  豌: 'M6 20L35 16 M9 33Q9 44 12 53 M11 35L33 32L30 49L12 52 M12 61L16 72 M31 56L23 79 M5 85Q20 81 35 74 M60 7L66 16 M43 22L40 34 M43 24Q61 21 93 19L88 31 M54 33Q47 49 35 62 M46 47L62 42Q56 72 33 91 M43 57L50 65 M69 42L88 38L83 59L77 56 M69 42Q65 82 69 86Q87 92 93 76',
  杂: 'M18 25Q41 22 64 17Q57 36 62 39Q82 43 89 30 M40 8Q40 36 13 46 M9 61Q57 53 91 52 M49 43Q50 65 45 91L35 85 M31 67L13 86 M67 65Q79 70 89 84',
  牛: 'M29 14Q24 32 9 43 M23 33Q52 29 81 26 M8 59Q49 53 92 51 M51 7Q52 45 48 92',
  肉: 'M14 27Q15 50 12 90 M16 29Q53 25 87 21Q88 52 81 90L67 83 M52 7Q53 34 25 49 M48 32Q59 34 71 46 M48 47Q45 64 23 78 M47 58Q62 64 69 74',
  二: 'M19 29Q47 25 78 23 M8 77Q54 71 93 71',
  三: 'M13 23Q46 17 79 15 M22 49L72 43 M8 83Q48 78 93 75',
  两: 'M8 17Q55 12 92 11 M14 37L12 91 M15 39Q50 34 88 32L82 91L71 82 M37 16Q37 61 20 77 M34 54L45 72 M64 13Q64 60 47 80 M60 54L74 72',
  2: 'M19 31Q38 1 64 14C87 36 48 59 20 83Q43 79 78 80',
  3: 'M24 22C43 2 73 8 72 25Q69 40 42 48C93 36 76 91 39 88Q22 88 18 76',
  4: 'M62 10Q44 34 16 62Q37 62 83 56 M65 17Q62 59 59 91',
  5: 'M76 12L34 18L27 47C65 24 87 60 60 81Q39 99 19 79',
  6: 'M72 10C35 27 13 60 30 81C46 99 77 79 71 57Q60 33 27 54',
  7: 'M19 23Q52 16 80 13Q48 55 39 91 M31 53L68 46',
  9: 'M69 30C71 3 37 9 26 34C16 57 57 68 71 27Q68 63 41 90',

  0: 'M55 9C26 5 13 82 41 88C72 97 86 6 55 9',
  1: 'M30 32Q51 17 57 10L48 90',
  8: 'M50 49C15 32 32 8 54 9C88 9 74 37 50 49C14 66 17 93 46 89C81 85 82 64 50 49',
  明: 'M11 17L10 76 M12 18L39 15L37 73 M11 44L36 40 M10 70L35 66 M57 13Q59 77 37 91 M58 14L86 10Q87 78 82 90L69 82 M58 36L84 33 M54 59L83 56',
  早: 'M24 10L23 54 M25 12Q58 7 78 9L74 53 M24 30L75 27 M25 51L74 49 M9 70L92 65 M51 50L49 94',
  斤: 'M77 9Q54 18 21 19 M23 19Q26 72 7 90 M24 43Q55 40 93 39 M62 42L60 93',
  豆: 'M13 18L87 11 M23 33L24 57 M24 34L77 30L73 55 M24 56L73 52 M28 66L40 81 M73 60L59 82 M8 90Q49 84 94 83',
  葱: 'M9 17L92 14 M32 6L33 23 M70 4L68 23 M35 23L15 44 M29 32L83 28Q80 59 74 66L64 58 M45 32Q39 46 20 55 M62 33Q50 55 26 64 M40 46L62 59 M17 70L8 86 M32 69Q26 95 68 86L72 78 M49 65L56 75 M78 68L91 83',
  张: 'M10 15L39 12L36 37 M12 38L34 36 M14 39L9 59L38 54Q38 93 25 91L17 84 M56 7L56 90L73 75 M40 47L93 43 M83 11L61 34 M64 45Q75 76 94 85',
  老: 'M13 27L69 22 M43 6L42 41 M6 46L94 41 M86 11Q48 57 7 69 M36 54L34 83Q40 97 79 86L82 75 M36 72L75 54',
  换: 'M6 30L31 26 M20 6L20 90L11 83 M6 60L31 47 M55 7L36 34 M47 19L74 16L61 34 M43 37L41 62 M42 36L82 33L82 59 M30 63L94 59 M62 35Q62 79 32 93 M63 63Q76 85 93 91',
  门: 'M15 28L14 91 M21 7L34 21 M43 18L85 14Q87 65 81 92L67 82',
  封: 'M11 23L48 20 M29 7L29 39 M6 43L53 40 M11 60L46 56 M27 47L27 78 M5 83L50 74 M50 32L94 29 M80 6L78 90L62 82 M54 46L65 61',
  油: 'M11 12L26 23 M6 40L22 48 M13 88L31 60 M38 29L39 91 M39 30L88 26L86 89 M41 56L85 53 M41 86L85 82 M65 6L63 83',
  醋: 'M6 14L45 12 M11 30L10 90 M12 31L43 28L43 88 M22 15Q23 52 13 60 M33 16L33 51Q33 57 41 56 M12 68L42 66 M11 87L42 84 M49 22L92 19 M61 8L61 40 M81 6L78 41 M48 43L94 40 M55 54L55 91 M56 53L87 50L85 89 M56 70L86 68 M56 88L85 86',
  酱: 'M35 6L34 36 M13 10L25 19 M9 33L32 24 M60 5L44 23 M54 14L84 11Q76 28 45 38 M56 21L65 27 M8 46L91 42 M41 46Q40 64 25 72 M59 46L59 64Q62 71 77 66 M18 57L19 92 M19 57L82 53L80 91 M20 79L79 76 M20 91L79 88',
  花: 'M10 22L92 18 M31 7L32 32 M69 6L66 30 M41 34L6 70 M27 50L26 92 M55 32Q53 71 56 85Q65 94 89 85L92 70 M84 40Q57 63 37 66',
  椒: 'M5 33L29 30 M18 9L18 93 M17 33L5 71 M18 45L28 57 M42 7L42 40 M43 21L57 19 M30 43L62 40 M46 43L46 89L39 82 M36 57L28 79 M53 55L60 72 M62 23L89 19Q86 69 59 92 M64 31Q73 76 95 89',
  盐: 'M8 27L41 24 M24 7L25 49 M5 54L44 44 M59 7L58 52 M65 22L86 36 M20 62L19 86 M21 61L81 57L80 85 M40 62L39 86 M61 60L60 85 M7 91L94 86',
  辣: 'M21 6L27 15 M7 24L41 21 M13 30L19 46 M36 27L30 46 M5 50L43 47 M25 50L24 92 M7 68L40 63 M46 23L92 18 M53 36L54 57 M54 35L86 32L85 55 M54 56L84 52 M70 6L69 93 M68 55L42 86 M71 55L94 81',
  芽: 'M8 19L91 15 M34 7L33 30 M68 6L66 27 M15 41L87 36 M26 45L19 63L93 58 M65 40L63 90L50 83 M57 62Q43 79 7 91',
  菜: 'M8 18L92 13 M31 6L33 26 M68 5L66 26 M81 26Q45 36 15 35 M23 42L32 52 M46 40L53 49 M81 34L67 51 M8 63L92 58 M51 51L49 92 M47 62L10 89 M55 62L91 84',
  酸: 'M6 14L44 11 M9 30L10 92 M9 30L42 28L40 89 M20 14Q20 51 13 55 M31 14L31 51L40 52 M10 66L40 63 M11 87L40 85 M66 5L49 28L87 24 M79 15L92 29 M63 33L48 45 M76 33L91 44 M65 41L46 67 M59 53L86 50Q77 81 45 92 M55 59Q68 83 94 89',
}

const dec=n=>Number(n.toFixed(1))
function sample(stroke,line,curve){
  const pts=[]
  for(const item of stroke.match(/[MLQC][^MLQC]*/g)){
    const a=item.slice(1).trim().split(/[ ,]+/).map(Number)
    if(item[0]==='M'){pts.push(a);continue}
    const [x,y]=pts.at(-1)
    const count=item[0]==='L'?line:curve
    for(let i=1;i<=count;i++){
      const t=i/count,s=1-t
      pts.push([0,1].map(j=>{
        const b=j?y:x
        if(item[0]==='L')return s*b+t*a[j]
        if(item[0]==='Q')return s*s*b+2*s*t*a[j]+t*t*a[2+j]
        return s**3*b+3*s*s*t*a[j]+3*s*t*t*a[2+j]+t**3*a[4+j]
      }))
    }
  }
  return pts
}

// Sample a stroke's centre line to form two edges. Short taps, rounded
// shoulders and lifted ends have different widths and leave broken tips.
function nib(stroke,width,r){
  const pts=sample(stroke,3,7)
  const left=[],right=[],lift=r(.08,.47)
  for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1
    const pressure=i===0?r(.49,.81):i===pts.length-1?lift:r(.88,1.131)
    const scale=width*.5*pressure*(.813+.422*Math.abs(dy/length))/length
    left.push(dec(x+scale*dy)+' '+dec(y-scale*dx))
    right.push(dec(x-scale*dy)+' '+dec(y+scale*dx))
  }
  return 'M'+left.join('L')+'L'+right.reverse().join('L')+'Z'
}

export function pen(text,x,y,size,advance,color,seed,weight=6,alpha=.95){
  const r=rng(seed)
  let out=''
  for(const [i,ch] of Array.from(text).entries()){
    const left=dec(x+advance*i+r(-.018,.028)*size),top=dec(y+(r(-.026,.048)-i*.019)*size)
    const s=dec(size*r(.949,1.073))*.01
    const transform='translate('+left+' '+top+') rotate('+dec(r(-4.2,3.1))+') scale('+s+') skewX('+dec(r(-6.6,-1.3))+') translate(-50 -50)'
    const width=weight*('豌葱酱椒醋辣换'.includes(ch)?.774:ch==='面'||ch==='两'?.865:1)
    let shapes='',dry=''
    for(const stroke of strokes[ch].match(/M[^M]*/g)){
      const w=width*r(.834,1.222)
      shapes+=nib(stroke,w,r)
      if(r()>.481)dry+=stroke
    }
    out+='<g transform="'+transform+'"><path d="'+shapes+'" fill="'+color+'"/>'
    out+='<path d="'+strokes[ch]+'" fill="none" stroke="'+color+'" stroke-width="'+dec(width*.34)+'" stroke-linecap="round" opacity=".74"/>'
    if(dry)out+='<path d="'+dry+'" transform="translate(-1.4 1.2)" fill="none" stroke="'+color+'" stroke-width="'+dec(width*.226)+'" opacity=".47"/>'
    out+='</g>'
  }
  return '<g opacity="'+alpha+'">'+out+'</g>'
}

// A slate is written by one person with one stick of chalk. The stick keeps
// its width whatever the size of the character. It lands as a denser dot,
// skips where the board is dry and fades as the hand lifts. Figures are
// dashed off: they lean further, bend more and break more often.
export function chalkHand(seed){
  const r=rng(seed)
  return {r,lean:r(4,9),rise:r(-.03,.012),size:r(.05,.09),drift:r(.03,.055),
    tilt:r(1.5,4),bend:r(2.4,3.6),shift:r(1.2,2.4)}
}

// One movement of the stick in board pixels, cut into butt-ended pieces so
// alpha only doubles in the landing dot.
function chalkStroke(pts,w,o,fast,r){
  const n=pts.length,len=[0]
  for(let i=1;i<n;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  const total=len[n-1]
  if(n<2||!(total>.5))return ''
  const at=t=>{
    const s=t*total
    let i=1
    while(i<n-1&&len[i]<s)i++
    const f=Math.min(1,Math.max(0,(s-len[i-1])/((len[i]-len[i-1])||1)))
    return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f]
  }
  const piece=(t0,t1,width,alpha)=>{
    if(t1-t0<.004)return ''
    const list=[at(t0)]
    for(let i=1;i<n-1;i++)if(len[i]>t0*total&&len[i]<t1*total)list.push(pts[i])
    list.push(at(t1))
    return '<path d="M'+list.map(([x,y])=>dec(x)+' '+dec(y)).join('L')+'" stroke-width="'+dec(width)+'" opacity="'+alpha.toFixed(2)+'"/>'
  }
  const [x0,y0]=pts[0]
  let svg='<path d="M'+dec(x0)+' '+dec(y0)+'h.1" stroke-linecap="round" stroke-width="'+dec(w*r(.96,1.1))+'" opacity="'+(o*.8).toFixed(2)+'"/>'
  const lift=total<w*2.2?1:1-r(fast?.22:.1,fast?.42:.24)
  let from=0
  if(total>w*4&&r()<(fast?.42:.24)){
    const skip=r(.22,Math.max(.24,lift-.12)),gap=r(.05,.13)
    svg+=piece(0,skip,w,o)+piece(skip,skip+gap,w*r(.62,.82),o*r(.22,.45))
    from=skip+gap
  }
  const fade=lift+(1-lift)*.5
  return svg+piece(from,lift,w,o)+piece(lift,fade,w*.8,o*.62)+piece(fade,1,w*.6,o*.36)
}

// Characters at (x,y), the centre of the first one, each size pixels tall.
// part(u,v) keeps only the pieces of each stroke inside the 100 unit box
// where it is true, for figures that were only half wiped off.
export function chalk(hand,text,x,y,size,advance,{width=8,alpha=.92,part}={}){
  const r=hand.r
  let out='',drift=0
  for(const [i,ch] of Array.from(text).entries()){
    const fast=/[0-9]/.test(ch)
    drift=drift*.5+r(-1,1)*hand.drift
    const k=size*.01*(1+r(-hand.size,hand.size))
    const cx=x+advance*i+r(-.035,.035)*size,cy=y+(drift+hand.rise*i)*size
    const turn=r(-hand.tilt,hand.tilt)*Math.PI/180
    const lean=Math.tan((hand.lean+(fast?r(5,9):r(-2,2)))*Math.PI/180)
    const bend=hand.bend*(fast?1.35:1),shift=hand.shift*(fast?1.5:1)
    const a=r(0,6.3),b=r(0,6.3),c=r(-1,1)*bend,d=r(-1,1)*bend
    const place=(u,v)=>{
      const p=u+c*sin(v*.047+a)+.4*d*sin(u*.061+b)-50,q=v+d*sin(u*.052+b)+.4*c*cos(v*.058+a)-50
      const s=p-lean*q
      return [cx+k*(s*cos(turn)-q*sin(turn)),cy+k*(s*sin(turn)+q*cos(turn))]
    }
    for(const stroke of strokes[ch].match(/M[^M]*/g)){
      // Each movement starts a little off and runs a little long or short.
      const pts=sample(stroke,5,9),[u0,v0]=pts[0]
      const du=r(-1,1)*shift,dv=r(-1,1)*shift,spin=r(-.05,.05)*(fast?1.6:1),reach=r(.93,1.07)
      const moved=pts.map(([u,v])=>{
        const p=(u-u0)*reach,q=(v-v0)*reach
        return [u0+du+p*cos(spin)-q*sin(spin),v0+dv+p*sin(spin)+q*cos(spin)]
      })
      const weight=width*(fast?.92:1),strength=alpha*r(.84,1.04)
      let run=[]
      for(const p of [...moved,null]){
        if(p&&(!part||part(p[0],p[1]))){run.push(place(...p));continue}
        if(run.length>1)out+=chalkStroke(run,weight,strength,fast,r)
        run=[]
      }
    }
  }
  return out
}

// A ruled line drawn freehand along the given points.
export function chalkLine(hand,points,width,alpha,fast=false){
  const r=hand.r,pts=[]
  const a=r(0,6.3),wave=r(.6,1.6)
  for(let j=1;j<points.length;j++){
    const [x0,y0]=points[j-1],[x1,y1]=points[j]
    const steps=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)/24))
    for(let i=j>1?1:0;i<=steps;i++){
      const t=i/steps,x=x0+(x1-x0)*t
      pts.push([x,y0+(y1-y0)*t+wave*sin(x*.021+a)+.5*wave*sin(x*.067+2*a)])
    }
  }
  return chalkStroke(pts,width,alpha,fast,r)
}

// Shared by every chalk group on a slate: grain from the board's surface,
// ragged edges and a little dust around fresh strokes.
export const chalkGrain='<filter id="chalk" color-interpolation-filters="sRGB">'+
  '<feTurbulence type="fractalNoise" baseFrequency=".46" numOctaves="3" seed="4" result="noise"/>'+
  '<feColorMatrix in="noise" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 4.6 0 0 0 -1.35" result="grain"/>'+
  '<feComposite in="SourceGraphic" in2="grain" operator="in" result="specks"/>'+
  '<feComponentTransfer in="specks" result="body"><feFuncA type="linear" slope="1.6" intercept="-.2"/></feComponentTransfer>'+
  '<feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="2" seed="13" result="wave"/>'+
  '<feDisplacementMap in="body" in2="wave" scale="5" xChannelSelector="R" yChannelSelector="G" result="ragged"/>'+
  '<feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="soft"/>'+
  '<feComponentTransfer in="soft" result="dust"><feFuncA type="linear" slope=".2"/></feComponentTransfer>'+
  '<feMerge><feMergeNode in="dust"/><feMergeNode in="ragged"/></feMerge></filter>'

export function art(name,width,height,label,background,content){
  const key='noodles/'+name
  const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+content+'</svg>'
  addCard(key,width,height,source)
  return {key,widthPx:width,heightPx:height,label,bg:background,fg:0x28211d,kind:'chalk',w:width,h:height}
}

function slot(f,card){
  let id=f.w.labels.indexOf(card)
  if(id<0)id=f.w.labels.push(card)-1
  return id
}

export function sticker(f,card,x,y,z,w,h,angle=0,curl=0){
  const id=slot(f,card)
  const point=(i,j)=>{
    const a=w*(i-.5),b=h*(j-.5)
    return [x+a*cos(angle)-b*sin(angle),y+b*cos(angle)+a*sin(angle),z-curl*Math.max(0,1-6*j)*(i*i+.28)]
  }
  const xn=curl?5:1,rows=curl?[0,.126,.28,1]:[0,1]
  for(let i=0;i<xn;i++)for(let j=1;j<rows.length;j++){
    const a=i/xn,b=(i+1)/xn,l=rows[j-1],u=rows[j]
    f.face(point(a,l),point(b,l),point(b,u),point(a,u),M.sign,0xffffff,l===0&&curl?.91:1,
      [id+.001+.998*a,.001+.998*l,.998/xn,.998*(u-l)])
  }
}

export function bottleLabel(f,card,x,y,z,r,h,angle=0){
  const id=slot(f,card),k=8
  const span=Math.min(1.932,h*card.widthPx/(r*card.heightPx))
  const at=(i,v)=>{
    const a=(i/k-.5)*span+angle
    return [x+r*sin(a),y+v*h+.0018*cos(i*.621),z-r*cos(a)]
  }
  for(let i=0;i<k;i++)f.face(at(i,-.5),at(i+1,-.5),at(i+1,.5),at(i,.5),M.sign,0xffffff,1,
    [id+.001+i*.998/k,.001,.998/k,.998])
}
