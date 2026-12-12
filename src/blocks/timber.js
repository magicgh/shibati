import { household } from './householdTraces.js'
// Street-facing chuan-dou timber house. The floor beams and cantilevered upper
// wall share the column grid. Below the plinth the front posts stand out from
// the retaining wall, so the same module also works on an exposed slope.
import { M, PI, TAU, cos, sin, floor, mix, rng, tint } from '../math.js'

const { abs, min, max, ceil, round, hypot, imul } = Math
const pick = (r, palette) => palette[floor(r(0, palette.length))]
const iron = 0x4e4436
const shadow = 0x1d1c17
const wood = [0x6a5240, 0x654536, 0x645343, 0x755039, 0x655546]
const paint = [0x5b685b, 0x4f6665, 0x685442, 0x765e48, 0x473934]
const lime = [0xa29073, 0xa59e88, 0xb4a382, 0x93907c, 0xa3977a]
const tile = [0x5b564e, 0x6a685f, 0x585854, 0x555551, 0x625e55]

// Lay the grain along the beam. The back and ends are seated in the wall
// or mortised into posts. A darker underside makes the projecting lip legible.
function rail(f, x, y, z, w, h, depth, color) {
  const l = x - w / 2, r = l + w
  const b = y - h / 2, t = b + h
  const uv = [y, x, h / 1.1, w / 1.1]
  f.face([l,t,z], [l,b,z], [r,b,z], [r,t,z], M.wood, color, [.99,.77,.8,1], uv)
  if (!depth) return
  const k = z + depth
  f.face([l,b,k], [l,b,z], [r,b,z], [r,b,k], M.wood, color, .65, uv)
  f.face([l,t,k], [l,t,z], [r,t,z], [r,t,k], M.wood, color, 1.12, uv)
}

// Flaked lime exposes the horizontal bamboo laths of the infill. The staggered
// vertical breaks in the plaster leave only some of their edges visible.
function daub(f, x, y, z, width, height, r) {
  const n = max(3, round(height / .051))
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n
    const a = width * Math.sqrt(sin(PI * t))
    const l = x - a * r(.28,.6), h = x + a * r(.29,.6)
    const lo = y + (t - .5) * height, hi = lo + r(-.024,.021)
    const b = height / n * .56
    const tone = tint(0x93714a,r(.69,1.07))
    f.face([l,lo-b,z], [h,hi-b,z], [h,hi+b,z], [l,lo+b,z], M.plain, shadow, .66)
    f.face([l,lo+.65*b,z-.004], [l,lo-b*.42,z-.003],
      [h,hi-b*.52,z-.004], [h,hi+.51*b,z-.004], M.wood, tone,
      [.63,.91,1,.64], [t,0,.036,h-l])
  }
  f.panel(x, y, z-.009, .024, height*1.02, M.wood, 0x755739)
}

// An old padlock hangs on the overlapping hasp that ties two shutter leaves.
function latch(f, x, y, z, r) {
  f.panel(x,y,z,.396,.101,M.wood,0x37291e,.81)
  f.box(x,y,z-.008,.367,.052,.012,M.metal,iron,.93,1)
  for (const t of [-1,1]) {
    f.panel(x+.148*t,y,z-.017,.021,.021,M.metal,0x89735a)
    f.panel(x+.146*t,y,z-.019,.009,.009,M.plain,0x443120)
  }
  const a = f.child(x + r(.009,.038), y, z-.023)
  a.box(0,0,0,.032,.035,.036,M.metal,0x5d5240,.93,1)
  let last = [-.023,-.044,-.026]
  for (let i=0; i<=5; i++) {
    const t = i*PI/5
    const next = [-.023*cos(t), -.018+.024*sin(t), -.025+.022*sin(t)]
    a.bar(last,next,.0044,M.metal,0x85775e,4)
    last = next
  }
  a.bar(last,[.023,-.044,-.026],.0044,M.metal,0x84715a,4)
  a.box(0,-.068,-.024,.074,.058,.03,M.metal,0x9b783d)
  a.panel(.011,-.064,-.041,.016,.013,M.plain,0x584126)
}

function shutter(f, span, head, r, c, main) {
  const n = 2 * round(span / r(.38,.47)), w = span / n
  const l = -span / 2
  const h = 2.172
  f.panel(0,h*.5,.12,span+.042,h,M.plank,tint(c,.51),.65)
  for (let i = 0; i < n; i++) {
    const x = l + w*i, z = r(.031,.046)
    const p = x+r(.001,.005), q = x+w-r(.001,.003)
    const color = tint(c,r(.79,1.28))
    const lean = r(-.007,.007)
    const uv = [r(),r(),w/1.18,1.82]
    const slot = i%3===0 || r()<.17
    f.face([p,.142,z],[q,.142,z+.006],[q+lean,h,z],[p+lean,h,z-.003],M.wood,color,
      [r(.38,.57),r(.39,.67),.97,.89],uv)
    f.w.detail(2,()=>{
      f.face([p-.003,.142,z+.036],[p,.142,z],[p+lean,h,z-.003],[p+lean,h,z+.034],
        M.wood,tint(color,.59),.94)
      // Bright scar from a missing sliver and the nail hole of an old brace.
      if (slot) {
        const yy = r(.36,1.79), size = r(.032,.18)
        f.face([q-.023,yy,z-.003],[q-.016,yy-size,z-.003],
          [q-.011,yy+size*.53,z-.003],[q-.016,yy+size,z-.003],M.wood,0xae8655,.84)
      }
      for (const yy of [.378,1.962]) {
        f.panel(p+w*.42,yy+r(-.018,.018),z-.007,.015,.016,M.metal,0x3c3025)
      }
    })
  }
  const brace = tint(c,.81)
  for (const h1 of [.296,1.911]) {
    for (const t of [-1,1]) rail(f,span*.25*t,h1,-.012,span*.5-.015,.08,.062,brace)
  }
  f.box(0,1.105,.009,.047,2.01,.079,M.wood,brace,.94,7)
  rail(f,0,h,-.022,span+.02,.101,.16,c)
  // Fixed slatted fanlight. Leave some of the glass patched with cardboard.
  const y = (h+head)*.5, d = head-h-.095
  f.panel(0,y,.107,span,d+.064,M.glass,0x313633)
  const bars = ceil(span/(main?.13:.171))
  f.w.detail(1,()=>{
    for(let i=1;i<bars;i++){
      const x = l+span*i/bars
      const tilt = r(-.009,.009)
      f.face([x-.016,y-d*.5,.046],[x+.016,y-d*.5,.046],
        [x+.018+tilt,y+d*.5,.04],[x-.016+tilt,y+d*.5,.04],M.wood,c)
      if(r()<.091)f.panel(x-span*.5/bars,y,.079,span/bars,d,M.cloth,0x9a886f,.78)
    }
    rail(f,0,y,.026,span,.021,0,c)
    if(main) {
      // Remnants of torn, rain-bleached red couplets pinned to each jamb.
      for(const t of [-1,1]){
        const x = t*(span/2+.078)
        let a = r(.26,.61)
        for(let i=0;i<4;i++){
          const b = a+r(.18,.34), w = r(.017,.05)
          const z = -.066
          f.face([x-w,a,z],[x+.042,a-.024,z],[x+.048,b+.034,z],[x-.051,b,z],
            M.peel,tint(0xa94229,r(.84,1.09)),[.55,.72,1,.84])
          a = b+r(.012,.084)
        }
      }
    }
  })
  f.w.detail(2,()=>{
    if (main) latch(f,0,1.008,-.031,r)
    else f.box(0,1.118,-.047,.51,.054,.039,M.metal,iron,.85,1)
  })
}

// Geometry for the fading New Year diamond and individual brush strokes. No
// dependency on the sign atlas when a surrounding block is streamed in.
function blessing(f, x, y, size, r, visible) {
  const z = -.015
  if(visible)f.face([x-size,y,z],[x,y-size*.96,z],[x+size,y+.012,z],[x-.011,y+size,z],
    M.cloth,0xb63722,[.93,.76,.85,.69])
  const marks = [
    [1.4,.3,2.8,1.8,1.32], [.1,3.3,3.9,2.6,.94], [3.9,2.6,2.4,5.24,1.06],
    [2.4,5.24,-.4,7.6,.89], [2.12,5.04,2.15,11.87,1.14], [2.57,5.47,4.21,7.18,.86],
    [4.51,1.1,11.86,.31,1.01], [5.65,2.41,5.81,5.11,.92],
    [5.61,2.63,10.87,2.11,.75], [10.69,1.91,10.39,4.94,.98], [5.52,4.93,10.35,4.47,.79],
    [4.65,6.32,4.96,11.99,.97], [4.55,6.52,11.82,5.93,.81], [11.75,5.88,11.26,11.86,.97],
    [5.18,8.81,11.22,8.28,.67], [7.85,6.11,7.94,11.39,.87], [4.96,11.41,11.51,10.97,.8]
  ]
  const k = size*.086
  for (let i=0; i<marks.length; i++) {
    // Even a household without the paper keeps the original wood RNG stream.
    if(!visible){r();continue}
    const [a,b,c,d,h] = marks[i]
    const u = (d-b)/hypot(c-a,d-b), v = (a-c)/hypot(c-a,d-b)
    const p = (a,b,s) => [x+((a-6)+u*s)*k, y-((b-6)+v*s)*k, z-.002-.0003*i]
    f.face(p(a,b,-.45*h),p(c,d,-.6*h),p(c,d,.43*h),p(a,b,.33*h),
      M.wood,tint(0x351f16,r(.82,1.09)))
  }
}

// Window wings are hinged about the outer stile. A dark rebate remains visible
// behind the open leaf. The closed lower windows never intrude into the lane.
function sash(f, span, h, y, z, r, frame, open=0, lit=false) {
  const g = f.child(0,y,z)
  const base = g.child(0,-h/2,0)
  const glass = lit ? M.night : M.glass
  const tone = lit ? pick(r,[0xc69965,0xb59160,0xc4a574]) : pick(r,[0x44483e,0x424642,0x425355])
  g.panel(0,0,.024,span+.07,h+.065,M.wood,0x342821)
  g.panel(0,0,.018,span,h,lit?M.night:M.cloth,lit?tint(tone,.66):0x232323,[.57,.66,.96,.85])
  rail(g,0,h*.5+.025,-.027,span+.125,.072,.068,frame)
  rail(g,0,-h*.5-.034,-.053,span+.181,.076,.114,tint(frame,1.18))
  const w = span/2
  for (const side of [-1,1]) {
    const swing = side===open ? r(.81,1.28) : 0
    const leaf = g.child(w*side,0,-.008,-side*swing).child(-w*side*.5,0,0)
    const paper = !swing && r()<.126
    leaf.panel(0,0,0,w-.017,h-.022,swing?M.glass:paper?M.cloth:glass,
      swing?0x425457:paper?0x918772:tint(tone,r(.57,1.14)),[.76,.92,.78,.72])
    for (const t of [-1,1]) {
      leaf.box(t*(w/2-.023),0,-.006,.047,h,.049,M.wood,frame,.93,7)
      rail(leaf,0,t*(h/2-.034),-.028,w-.07,.062,swing?.055:0,frame)
    }
    if (swing) {
      leaf.panel(0,0,.019,w-.016,h-.047,M.glass,0x404b4c)
      for(const s of [-1,1])leaf.panel(s*(w/2-.025),0,.027,.045,h,M.wood,frame)
    }
    f.w.detail(1,()=>{
      for(const t of [-.17,.19]) {
        rail(leaf,0,h*t,-.019,w-.065,.028,swing?.043:0,frame)
        if(swing)leaf.panel(0,h*t,.029,w-.022,.027,M.wood,frame)
      }
      if(w>.624)leaf.panel(0,0,-.023,.038,h-.077,M.wood,frame)
      if(!swing && r()<.26){
        const p = leaf.child(0,-.33*h,-.013)
        p.panel(0,0,0,w-.091,.239*h,M.cloth,0x8c7d65,.84)
      }
    })
  }
  if (open) {
    const tail = h*r(.67,.96)
    const c = pick(r,[0x968267,0x975949,0x596668])
    const start = span*r(.046,.184)*open
    const panel = t => start + open*span*.258*t
    const fold = i => .006+.007*cos(i*PI)
    for(let i=0;i<6;i++){
      const l = panel(i/6), b = panel((i+1)/6)
      base.face([l,h-tail+.022*cos(i),fold(i)],
        [b,h-tail+.022*cos(i+1),fold(i+1)],[b,h,fold(i+1)],[l,h,fold(i)],
        M.cloth,c,i%2?.76:.93)
    }
  }
}

function infill(f, width, head, z, r, frame, plaster, upstairs, lit=false, wired=false, traces=null) {
  const opening = upstairs ? min(2.03,width*r(.524,.804)) : min(1.733,width*r(.424,.654))
  const h = upstairs ? min(1.519,head*r(.459,.576)) : r(.845,1.238)
  const y = upstairs ? head*r(.54,.602) : r(1.334,1.591)
  const g = f.child(0,0,z)
  const boards = upstairs && !plaster
  g.panel(0,head*.5,0,width+.02,head+.02,boards?M.plank:M.peel,
    boards?tint(frame,1.23):pick(r,lime),[.62,.71,.88,.76])
  if (!upstairs)g.panel(0,.306,-.008,width,.61,M.brick,0x87614b,[.45,.48,.84,.81])
  const offsets = r(-.062,.062)*width
  const p = g.child(offsets,0,-.047)
  const finish=pick(r,paint),swing=upstairs && r()>.38?(r()<.5?1:-1):0
  sash(p,opening,h,y,0,r,finish,swing,lit)
  if(traces)traces.sill(p.child(0,y-h*.5+.004,0),opening,swing===1?-1:1)
  if(!upstairs) {
    if (wired)g.w.detail(2,()=>{
      const half = .5*width, gap = half+abs(offsets)-.5*opening
      if (gap>.33)meter(g,(offsets<0?1:-1)*(half-gap*.5),r(1.29,1.659),head,r)
    })
    f.w.detail(1,()=>{
      const n = ceil(opening/r(.118,.175))
      if (r()<.72) {
        for(let i=0;i<=n;i++)p.panel(opening*(i/n-.5),y,-.061,.019,h+.082,M.metal,iron,.91)
        p.panel(0,y-.07,-.071,opening+.026,.027,M.metal,iron)
      } else {
        const blind = pick(r,[0x7c7256,0x82765d,0x726049])
        const height = h*r(.35,.76)
        p.panel(0,y+.5*(h-height),-.035,opening,height,M.shutter,blind)
        rail(p,0,y+.5*h-height,-.06,opening+.042,.043,.061,frame)
        for (const t of [-1,1])p.panel(t*opening*.39,y+.5*(h-height),-.063,.01,height,M.wood,0x998473)
      }
    })
  }
  g.w.detail(1,()=>{
    if (!boards && r()<.25) daub(g,r(-.231,.243)*width,upstairs?.316:head-.212,-.012,
      width*r(.19,.437),upstairs?r(.24,.421):.201,r)
    if (upstairs&&boards) {
      for (const t of [-1,1]) {
        const s = offsets+t*(opening*.5+.082)
        g.box(s,head*.5,-.013,.066,head,.071,M.wood,tint(frame,.9),.91,7)
      }
    }
  })
}

// Soot-stained end walls. Taller centre posts rise between the two purlins to
// the ridge. Their ends, tie beams and diagonal braces read across the gable.
function gable(side, span, floorY, eaves, toPeak, peakY, frame, r, shift) {
  const woodwork = r()<.39
  const skin = woodwork ? M.plank : M.peel
  const c = woodwork ? tint(frame,1.09) : pick(r,lime)
  side.panel(shift,(floorY-.18)*.5,0,span-2*abs(shift),floorY+.18,M.peel,pick(r,lime),[.42,.57,.91,.87])
  side.panel(0,(floorY+eaves)*.5,0,span,eaves-floorY,skin,c,[.75,.97,.74,.57])
  const edge = span/2
  const slope = x => eaves + (peakY-eaves)*(1-abs(x-toPeak)/(edge-Math.sign(x-toPeak)*toPeak))
  const ridge = [toPeak,peakY,0]
  const uprights = [toPeak]
  for (const t of [-1,1]){
    const e = edge*t
    side.face([e,eaves-.002,0],[toPeak,eaves-.002,0],ridge,ridge,skin,c,.78,
      [0,.1,abs(e-toPeak)/2.25,(peakY-eaves)/2.25])
    side.bar([e,eaves-.018,-.031],[toPeak,peakY-.018,-.031],.066,M.wood,frame,4)
    for(const dist of [.43,.87])uprights.push(mix(toPeak,e,dist))
  }
  for(const y of [floorY,eaves-.19])rail(side,0,y,-.059,span,.13,.088,frame)
  side.w.detail(1,()=>{
    for(const x of uprights){
      const h = slope(x)-floorY
      side.box(x,floorY+h*.5,-.031,.083,h+.012,.083,M.wood,frame,.98,7)
      side.panel(x,floorY,-.078,.073,.08,M.wood,tint(frame,1.34))
    }
    for(const t of [-1,1]){
      const z = mix(toPeak,t*edge,.43)
      side.bar([toPeak,eaves-.91,-.051],[z,eaves-.16,-.051],.043,M.wood,frame,4)
    }
    for(let i=-2;i<=2;i++)side.panel(toPeak+.105*i,eaves+.342,-.011,.062,.281,M.plain,shadow)
    // Small, high, non-opening pantry window with an iron mesh patch.
    const x = r(-.21,.21)*span
    side.panel(x,1.757,-.029,1.096,.653,M.wood,frame)
    side.panel(x,1.759,-.042,.976,.545,M.glass,0x393c37)
    for(let j=-2;j<=2;j++)side.panel(x+.169*j,1.754,-.061,.028,.565,M.metal,iron)
    rail(side,x,1.429,-.09,1.185,.071,.101,frame)
  })
}

// Overlapping cover tiles. Each canal has its own overhang and colour; the
// tile arcs and rows in M.roof line up with the raised cap geometry.
function roof(f, width, depth, front, back, eaves, ridge, peak, frame, r) {
  const z0 = front-r(.61,1.047)
  const gradient = (peak-eaves)/(ridge-front)
  const y0 = eaves-(front-z0)*gradient
  const y1 = eaves-(depth-back)*(peak-eaves)/(back-ridge)
  const n = round(width/.18), dx = width/n
  const l = -width/2, h = width/2
  const c = pick(r,tile)
  for(const [z,y] of [[z0,y0],[depth,y1]]) {
    // Common bedding continues under missing tiles and patched sheet metal.
    const v = hypot(ridge-z,peak-y)/1.67
    f.face([l,y,z],[h,y,z],[h,peak,ridge],[l,peak,ridge],
      M.roof,c,1,[.05,0,n/10,v])
    if(z===depth)continue
    rail(f,0,y-.062,z+.049,width-.055,.127,.095,frame)
    f.w.detail(1,()=>{
      for(let i=0;i<n;i++){
        const x = l + (i+.5)*dx
        const chip = r()<.066
        const len = chip ? r(-.214,-.018) : r(.016,.103)
        const end = z-len
        const base = y-gradient*len
        const cap = tint(c,r(.76,1.24))
        const w = dx*r(.267,.37)
        const d = r(.028,.061)
        const arc = (h,z) => [[x-w,h+.003,z],[x-.41*w,h+d*.94,z],
          [x+.36*w,h+d,z],[x+w,h+.004,z]]
        const a = arc(base,end), b = arc(peak,ridge)
        const shade = [.71,1.16,1.073,.83]
        for(let k=0;k<3;k++){
          const left = shade[k], right = shade[k+1]
          f.face(a[k],a[k+1],b[k+1],b[k],M.roof,cap,[left,right,right,left],
            [.067+.022*k,0,.022,v])
        }
        f.face(a[0],a[3],a[2],a[1],M.roof,tint(cap,.693),[.54,.51,.96,.98])
        if(i%3===1) {
          // Projecting rafter with its end grain immediately beneath the tiles.
          const p = end+.073, q = front+.056
          const v = y-.134, a = x-.039, b = x+.039
          f.face([a,v,p],[b,v,p],[b,eaves-.079,q],[a,eaves-.079,q],M.wood,frame,.81)
          f.face([a,v,p],[b,v,p],[b,v+.095,p],[a,v+.095,p],M.wood,tint(frame,1.26))
        }
      }
    })
  }
  f.bar([l,peak+.068,ridge],[h,peak+.068,ridge],.107,M.roof,tint(c,1.13),7,.107,true)
  f.w.detail(1,()=>{
    if(r()>.64)return
    // An old repair to the clay tiles: two weathered sheets nailed together.
    const x = width*r(-.27,.19)
    const dz = min(ridge-z0-.57,r(1.28,2.16))
    const y = z => y0+gradient*(z-z0)+.09
    const top = ridge-r(.094,.392), bottom = top-dz
    for(let i=0;i<2;i++){
      const a = x+.632*i, b = a+.659
      const d = i*.008
      f.face([a,y(bottom)+d,bottom],[a,y(top)+d,top],[b,y(top)+d,top],
        [b,y(bottom)+d,bottom],M.shutter,i?0x6b6c65:0x7f766b,.95,[0,0,1,.66])
      for(let j=0;j<2;j++){
        const z = mix(top,bottom,j?.866:.133)
        const u = a+.136+j*.379
        f.panel(u,y(z)+d+.017,z,.034,.027,M.metal,0x473e33)
      }
    }
  })
}

function foundation(f, width, back, axes, frame, r) {
  const toe = .609
  f.box(0,-1.256,(toe+back)/2,width-.215,2.51,back-toe,M.block,0x5b594c,.69,6)
  f.box(0,-.069,.362,width-.074,.196,.827,M.wood,frame,.78,1)
  // The retaining wall steps back. Rough side boarding and braces fill the
  // two exposed returns between the outer posts and the stonework.
  for (const t of [-1,1]) {
    const x = t*(width/2-.241)
    f.face([x,-2.5,.143],[x,-2.5,toe],[x,-.089,toe],[x,-.089,.143],
      M.plank,0x5a493c,[.47,.39,.69,.74])
    f.bar([x+t*.062,-1.556,toe],[x+t*.074,-.239,.149],.065,M.wood,frame,4)
  }
  const cap = .244
  rail(f,0,-.191,-.067,width-.061,.161,.213,tint(frame,.86))
  for (let i=0;i<axes.length;i++) {
    const x = axes[i]
    f.box(x,-2.232,.167,cap,.546,.34,M.block,tint(0x706c5d,r(.85,1.04)))
    f.box(x,-1.111,.154,.161,1.978,.175,M.wood,frame,.91,6)
    for (const t of [-1,1]) {
      if (axes[i+t]===undefined)continue
      const end = x + t*min(.832,abs(axes[i+t]-x)*.4)
      f.bar([x,-1.184,.095],[end,-.231,.095],.062,M.wood,frame,4)
    }
  }
  f.box(0,.064,.047,width-.023,.188,.267,M.block,0x746d5a,.87,5)
}

// Mortised street columns carry both the projecting floor and the eave.
function bents(f, axes, deck, eaves, front, frame, r) {
  for (const x of axes) {
    f.box(x,deck*.5,.028,.181,deck,.181,M.wood,tint(frame,r(.82,1.06)),.96,6)
    f.box(x,.238,.024,.204,.185,.216,M.stone,0x746b57,.77,5)
    f.box(x,(deck+eaves)*.5,front,.159,eaves-deck,.186,M.wood,frame,1,6)
    f.box(x,deck-.158,front*.5,.138,.194,.414-front,M.wood,frame,1,1)
    f.bar([x,2.343,-.04],[x,deck-.201,front-.144],.076,M.wood,frame,4)
    f.w.detail(1,()=>{
      f.box(x,deck-.041,front-.13,.109,.094,.145,M.wood,tint(frame,1.19),1,1)
      f.panel(x,deck-.151,front-.21,.074,.112,M.wood,tint(frame,1.4))
      f.panel(x,2.396,-.091,.161,.029,M.metal,0x77634e)
    })
  }
}

// A domestic electricity meter on a dark mounting board. It is shallow enough
// to fit on the strip of plaster to one side of a recessed ground-floor window.
function meter(f, x, y, head, r) {
  const p = f.child(x,y,0)
  const c = pick(r,[0x918875,0x807866,0x717469])
  p.box(0,0,-.021,.228,.391,.058,M.wood,0x68523d,.93,1)
  p.box(0,.009,-.091,.187,.303,.09,M.metal,c,.96,1)
  p.panel(0,-.091,-.142,.173,.079,M.metal,tint(c,.76))
  for (const t of [-1,1])p.panel(t*.074,-.09,-.146,.016,.015,M.metal,iron)
  p.bar([0,.051,-.136],[0,.051,-.153],.076,M.metal,0x2e312d,9,.071,1)
  p.bar([0,.051,-.155],[0,.051,-.157],.058,M.concrete,0xd1c69c,8,.058,1)
  p.panel(0,.072,-.159,.081,.023,M.plain,0x242626)
  for(let i=-2;i<=2;i++)p.panel(i*.015,.071,-.161,.007,.012,M.cloth,i===2?0xce7155:0xb9ae93)
  p.panel(0,.037,-.158,.09,.009,M.metal,0x5f5e5f)
  for(const t of [-1,1]){
    p.bar([t*.031,.152,-.091],[t*.021,head-y+.037,-.101],.009,M.plain,0x302e23,3)
    p.panel(t*.022,.277,-.117,.029,.02,M.metal,0x84745e)
  }
}

// Loose runs of cloth-insulated wire and a modest, enamel-shaded porch lamp.
// Only the house with service selected contributes a local point light.
function service(f, deck, front, axes, entry, r) {
  const x = mix(axes[entry],axes[entry+1],r(.326,.652))
  const y = deck-.376, z = front-.078
  const light = r()<.687
  f.w.detail(1,()=>{
    const end = r()<.5 ? 0 : axes.length-1
    for(let i=1;i<axes.length;i++) {
      const a = axes[i-1], b = axes[i]
      const sag = r(.049,.146)
      // Silhouette from eye level is a pair of irregular insulated strands.
      for(let j=0;j<=1;j++){
        const at = (t,h) => [mix(a,b,t), y+h-.022*j-4*t*(1-t)*(sag+j*.043), -.121-j*.009]
        for(let k=0;k<5;k++) {
          const u = k/5, v = (k+1)/5
          f.face(at(u,0),at(v,0),at(v,.016),at(u,.016),M.plain,j?0x232220:0x35332b)
        }
      }
    }
    for(const k of axes)f.box(k,y,-.113,.042,.087,.083,M.tile,0xa49876,.93,7)
    const a = axes[end]
    f.bar([a,y,-.118],[a,deck+.184,z-.067],.012,M.metal,iron,3)
    if (light) {
      f.bar([x,y+.307,z],[x,y+.307,.006],.017,M.metal,iron,4)
      f.bar([x,y,z],[x,y+.318,z],.008,M.plain,0x352d21,3)
      f.bar([x,y+.048,z],[x,y-.018,z],.034,M.metal,0x545548,6,.043)
      f.bar([x,y-.018,z],[x,y-.071,z],.042,M.metal,0x43594b,8,.144)
      f.bar([x,y-.067,z],[x,y-.078,z],.144,M.metal,0x807052,8,.14)
    }
  })
  if (light) {
    f.bar([x,y-.048,z],[x,y-.133,z],.047,M.light,0xffd699,6,.033,1,1.03)
    f.lamp(x,y-.139,z-.049,.85,.814,2.87)
  }
}

// A short bamboo pole below the upstairs sill carries a folded cotton towel.
// Both bands share UV heights with the cloth to keep them together in wind.
function dryingRail(f, span, front, r) {
  const z = front-r(.441,.701), y = .481
  const length = min(2.36,span-.147)
  const pole = 0x917345
  for (const side of [-1,1]) {
    const x = side*(length*.5-.067)
    f.bar([x,y,front+.014],[x,y,z-.037],.019,M.metal,iron,4)
    f.bar([x,.128,front],[x,y,z+.031],.014,M.metal,iron,3)
  }
  f.bar([-length*.5,y,z],[length*.5,y,z],.022,M.wood,pole,5,.019)
  for (let i=-1;i<=1;i++) f.bar([.36*i,y,z],[.361*i+.025,y,z],.024,M.wood,0x715839,4)
  const width = r(.39,.729), depth = r(.397,.711)
  const c = pick(r,[0xc2b492,0xb7aba3,0x7d9993,0xac7e64,0x788b9a])
  const stripe = pick(r,[0x80503c,0x354e58,0x555545])
  const start = r(-.46,.46)*(length-width-.253)-width*.5
  const p = (u,t) => [
    start+width*(u+.036*t*sin(3*u)),
    y+.023-depth*t+.027*t*sin(7*u+2),
    z-.021-.033*cos(6*PI*u+.63)*t-.026*t*t
  ]
  for(let i=0;i<7;i++){
    const a=i/7,b=(i+1)/7
    for(const [u,v,tint] of [[0,.79,c],[.79,.847,stripe],[.847,1,c]]){
      f.face(p(a,v),p(b,v),p(b,u),p(a,u),M.laundry,tint,.89+.108*cos(i*2),
        [a,1-v,b-a,v-u])
    }
    f.face(p(a,0),p(b,0),[start+b*width,y-.079,z+.035],
      [start+a*width,y-.079,z+.035],M.laundry,c,.84,[a,1,b-a,-.096])
  }
}

// The back used to overlook another steep drop. Rainwater discolours the
// plaster below two sleeves on a vertical drain and a repaired wood sill.
function rearDetails(g, width, deck, eaves, r, frame) {
  const x = (width*.5-.211)*(r()<.5?-1:1)
  g.bar([x,.068,-.046],[x,eaves-.159,-.046],.044,M.metal,0x736d5c,5)
  for(const h of [.62,deck-.87,deck+.53,eaves-.39]) {
    g.bar([x,h,-.046],[x,h+.053,-.046],.054,M.metal,0x706653,5)
  }
  g.panel(0,.296,-.014,width-.232,.604,M.block,0x666252,[.57,.61,.92,.99])
  for(const t of [-1,1]){
    const x = width*.249*t
    rail(g,x,deck+.607,-.079,1.585,.083,.074,frame)
    for (let j=0;j<3;j++) {
      const u = x+r(-.647,.647)
      g.panel(u,deck+.317,-.013,r(.111,.21),r(.38,.571),M.plank,0x6d583d,[.55,.74,.93,.81])
    }
    g.box(t*width*.127,(deck+eaves)/2,-.021,.092,eaves-deck,.09,M.wood,frame,.88,7)
  }
}

export default function timber(f, width, depth, seed) {
  const r = rng(imul(seed|0,0x9e3779b1)^0x4c74329b)
  const frame = pick(r,wood)
  const deck = r(2.924,3.208), eaves = deck+r(2.348,2.716)
  const front = -r(.216,.469), back = depth-.111
  const ridge = depth*r(.387,.526), peak = eaves+depth*r(.171,.216)
  const half = width/2
  const count = round(width/r(2.71,3.02))
  const axes = Array.from({length:count+1},(_,i)=>
    mix(.144-half,half-.144,i/count)+(i>0&&i<count?r(-.211,.211):0))
  const entry = floor(r(0,count))
  const secondary = r()<.46 ? (entry+1)%count : -1
  const plaster = r()<.46
  foundation(f,width,back,axes,frame,r)
  bents(f,axes,deck,eaves,front,frame,r)
  rail(f,0,deck-.332,-.079,width-.101,.147,.211,frame)
  rail(f,0,deck,front-.109,width-.068,.182,.224,frame)
  rail(f,0,eaves-.176,front-.101,width-.079,.148,.189,frame)
  f.floor(0,deck-.062,front/2+.041,width-.18,.157-front,M.plank,frame,.73)
  f.panel(0,deck/2,.157,width-.208,deck+.011,M.plank,frame,.52)
  const life = rng(imul(seed|0,0x85ebca6b)^0x11430187)
  const light = r()<.617 ? floor(r(0,count)) : -1
  const drying = life()<.74 ? floor(life(0,count)) : -1
  const traces = household(seed,true)
  const wired = axes.findIndex((x,i)=>i<count&&i!==entry&&i!==secondary)
  service(f,deck,front,axes,entry,life)
  for (let i=0;i<count;i++) {
    const center = (axes[i]+axes[i+1])*.5
    const span = axes[i+1]-axes[i]-.156
    const bay = f.child(center,0,0)
    const head = deck-.338
    if(i===entry || i===secondary) {
      shutter(bay,span,head,r,pick(r,wood),i===entry)
      if(i===entry){
        f.w.detail(2,()=>blessing(bay,span*.203,1.469,r(.207,.267),r,traces.spring))
        traces.door(bay,span)
      }
    } else infill(bay,span,head,.087,r,frame,true,false,false,i===wired)
    infill(bay.child(0,deck,0),span,eaves-deck,front,r,frame,plaster||r()<.18,true,i===light,false,i===(entry===drying?(entry+1)%count:entry)?traces:null)
    if (i===drying) f.w.detail(1,()=>dryingRail(bay.child(0,deck,0),span,front,life))
  }
  // Rear and flanks are enclosed even when the neighbouring site drops away.
  for(const side of [-1,1]){
    const x = side*(half-.104), angle = -side*PI/2
    const g = f.child(x,0,(front+back)*.5,angle)
    const toPeak = side*(ridge-(front+back)*.5)
    gable(g,back-front,deck,eaves,toPeak,peak,frame,r,side*(.028-front)/2)
  }
  const rear = f.child(0,0,back,PI)
  rear.panel(0,deck*.5,0,width-.199,deck,M.peel,pick(r,lime),[.52,.63,.96,.92])
  rear.panel(0,(deck+eaves)*.5,0,width-.199,eaves-deck,M.plank,tint(frame,1.18))
  for(const t of [-1,1]){
    const x = t*.249*width
    const y = deck+1.23
    rear.panel(x,y,-.012,1.46,1.25,M.wood,frame)
    rear.panel(x,y,-.025,1.297,1.069,M.glass,0x414942,.86)
    for(let j=-1;j<=1;j++)rear.panel(x+j*.326,y,-.036,.042,1.121,M.wood,frame)
    rail(rear,x,y+.076,-.047,1.39,.04,.033,frame)
  }
  rail(rear,0,deck,-.084,width-.167,.159,.095,frame)
  f.w.detail(1,()=>rearDetails(rear,width,deck,eaves,life,frame))
  roof(f,width-.008,depth,front,back,eaves,ridge,peak,frame,r)
}
