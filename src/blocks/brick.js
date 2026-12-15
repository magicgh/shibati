import { wearCard } from '../wallMasks.js'
import { blessing } from '../fortune.js'
import { M, PI, TAU, clamp, cos, floor, min, mix, rng, scales, sin, tint } from '../math.js'
import { doorLife, letting, meterLife, sillLife } from './doorstep.js'
import { facade } from '../east/facade.js'

// Exposed load-bearing brick tenement. Each window is a closed recess, so the
// masonry reveals stay visible at the acute viewing angles of a narrow alley.
const brickScale = scales[M.brick]
const course = brickScale / 32
const stretcher = brickScale / 10
const mortar = 0x8e8474
const soot = 0x292925
const iron = 0x564b3d
const umber = 0x533a2b
const choose = (r, list) => list[floor(r(0, list.length))]

function masonry(f, ox, oy, color) {
  // Anchor each fragment, including damp patches, to the same bond.
  return (left, bottom, width, height, shade, z = 0, col = color) => {
    const gain=(x,y)=>1 + .104*sin(ox*18 + .88*x + .565*y) + .087*sin(oy*9 + 2.26*x - .57*y)
    const right = left + width, top = bottom + height
    const surface = [shade[0]*gain(left,bottom),shade[1]*gain(right,bottom),
      shade[2]*gain(right,top),shade[3]*gain(left,top)]
    if(z!==0){
      const leak=height>width*1.4
      wearCard(f,left+width*.5,bottom+height*.5,z,width,height,leak?M.wallLeak:M.wallFlake,
        col,surface)
      return
    }
    f.panel(left + width * .5, bottom + height * .5, z, width, height, M.brick, col, surface,
      [ox + left / brickScale, oy + bottom / brickScale, width / brickScale, height / brickScale])
  }
}

function sillStains(wall, left, right, y, limit, r, color) {
  for (const x of [left, right]) {
    const length = r(.31, .96) * limit
    const w = r(.064, .176)
    wall(x - w * .5, y - length, w, length, [.88, .9, .57, .61], -.004, tint(color, .83))
    if (r() < .65) {
      const h = length * r(.66, 1.15)
      wall(x - w * .37, y - h, .031, h, [.79, .9, .45, .59], -.006, tint(color, .79))
    }
  }
}

function spall(f, x, y, span, r) {
  // Delamination travels along the course before it crosses a mortar joint.
  // Small isolated fragments survive beyond the principal patch.
  const edge = r() < .5 ? -1 : 1
  const rows = floor(r(3, 9))
  const plaster = choose(r, [0x8a806b, 0xaca086, 0x79786c, 0x918979])
  const height=rows*course
  wearCard(f,x,y+height*.47,-.009,span*.938,height*1.29,M.wallLime,plaster,
    [.72,.76,.81,.83],edge*span*.042)
  let l=-.46*span,h=.48*span
  for(let i=0;i<rows && h-l>.072;i++){
    const drift=(r()<.37?-1:1)*stretcher*.46
    l=clamp(l+drift,-span*.5,span*.18)
    h=clamp(h+r(-.14,.07),-span*.16,span*.5)
    const b=y+(i+.45)*course
    if(r()<.55)wearCard(f,x+(edge>0?h:l)*.805,b,-.011-.00067*i,
      min(stretcher*1.48,(h-l)*.55),course*(1.23+.61*sin(311.5*b)),
      M.wallFlake,tint(plaster,.862+.138*sin(45.43*x+i)),[.65,.71,.84,.892],edge*.019)
  }
}

// Ghost of a smaller house formerly sharing this wall. Remnants of its
// whitewash, roof flashing and two old purlin sockets survive the demolition.
function roofScar(g, wall, length, r) {
  const w = length * r(.55,.83)
  const x = (length - w) * r(-.44,.44)
  const left = x - w * .5, right = x + w * .5
  const apex = x + w * r(-.12,.12)
  const tone = choose(r,[0x928877, 0x827e70, 0xae9f82, 0x998c72])
  const eave = r(2.25,3.49)
  const peak = eave + w * r(.163,.269)
  const n = 6
  const strip = (u, y, first, end) => {
    let x0 = u, y0 = y
    for(let j=1;j<=n;j++) {
      const x1 = mix(u,first,j/n), y1 = mix(y,end,j/n)
      const h = r(.05,.134), z = -.018
      g.face([x0,y0-h*1.461,z], [x1,y1-h*1.461,z], [x1,y1,z], [x0,y0,z],
        M.wallSkirt,0x514b3e,.82,[x0,.978,x1-x0,-.914])
      if (j % 3 === 1) {
        const a = x1 - .071, b = y1 - .308
        g.panel(a,b,-.022,.157,.15,M.plain,0x352d27,.62)
        g.panel(a,b-.078,-.024,.175,.032,M.concrete,tone,.93)
      }
      x0=x1; y0=y1
    }
  }
  const lower=.272, z = -.005
  for (const edge of [left, right]) {
    g.face([edge,lower,z], [apex,lower,z], [apex,peak,z], [edge,eave,z], M.peel, tone,
      [.4,.47,.77,.69], [edge / 3,0,(apex-edge) / 3,peak / 3])
    strip(edge,eave,apex,peak)
  }
  g.w.detail(1,()=>{
    // Exposed red courses from the chipped edges of the cement render.
    for (const s of [-1,1]) {
      let loss = r(.16,.42), y=r(.36,.88)
      for(let i=0;i<8;i++){
        const h=course*floor(r(1,3))
        const origin=x + s * (w/2 - .003)
        const a = s === 1 ? origin-loss : origin
        wall(a,y,loss,h,[.57,.71,.8,.68],-.014)
        loss = clamp(loss + r(-.156,.173),.043,.698)
        y += h
      }
    }
    const wallBeam = eave - .397
    g.panel(x,wallBeam,-.015,w,.107,M.concrete,0x666052,.91)
    g.panel(x,wallBeam-.047,-.018,w,.024,M.plain,0x37332b,.78)
  })
}

// Small drain branches fed through drilled holes in each kitchen wall.
function drains(g, wall, length, floors, floorY, offset, r) {
  const sign = offset > 0 ? -1 : 1
  const x = sign * length * .34
  const pipe = choose(r,[0x887d66,0x766857,0x74786e])
  const rise = floorY(floors)
  g.bar([x,.141,-.06], [x,rise,-.06], .043, M.metal, pipe, 6)
  wall(x-.14,.272,.283,rise-.278,[.42,.34,.63,.71],-.009,0x745847)
  g.w.detail(1,()=>{
    for (let i=0;i<floors;i++) {
      const y = floorY(i) + .591
      const tap = x - sign * r(.84,1.57)
      const k = y + r(.22,.38)
      g.bar([x,y,-.054],[tap,k,-.054],.032,M.metal,pipe,4)
      g.bar([x,y-.059,-.059],[x,y+.078,-.059],.054,M.metal,iron,5)
      g.panel(tap,k,-.042,.22,.217,M.peel,0x988774)
      g.panel(tap,k,-.052,.125,.123,M.metal,iron)
      wall(tap-.059,y-.361,.13,.704,[.74,.67,.49,.47],-.008,0x6d5644)
    }
  })
}

function backRepair(g, wall, length, levels, yAt, r) {
  const w = length * r(.113,.18)
  const center = r(-.14,.14) * w
  const top = yAt(floor(r(1,levels))) + r(.24,.73)
  const c = choose(r, [0x99907d,0x7e7566,0xb0a187])
  const low=.229, height=top-low
  for(const side of [-1,1]){
    const l=center-w*.5*side
    g.face([l,low,-.019],[center,low,-.019],[center,top,-.019],[l,top,-.019],
      M.wallSkirt,c,[.49,.43,.93,.84],[side*.37,.97,side*.37,.056,height*.347,.056,height*.347,.97])
  }
  const shift = w * r(-.27,.27)
  let x = center + shift
  for(let j=0; j<levels-1; j++){
    const h=yAt(j+1)+.139
    g.panel(x,h,-.036,.31,.28,M.concrete,0x676255)
    g.panel(x,h,-.042,.27,.173,M.grate,0x5d5446)
    const destination=center + shift - .246 * (j%2)
    const start=yAt(j)+.14
    const half=start + .43
    g.bar([x,start,-.061],[x,half,-.062],.025,M.metal,iron,4)
    g.bar([x,half,-.062],[destination,half+.32,-.062],.025,M.metal,iron,4)
    g.bar([destination,half+.32,-.062],[destination,h,-.061],.025,M.metal,iron,4)
    x=destination
  }
  g.w.detail(1,()=>{
    const left=center-w*.5
    for(let i=0;i<6;i++){
      const dw=r(.056,.24)
      wall(left-.003,top-i*course-.28,dw,course,[.71,.73,.76,.66],-.027)
    }
  })
}

function porchLamp(f, h) {
  const g=f.child(0,h+.068,-.262)
  g.bar([0,.038,0], [0,-.026,0], .038,M.metal,iron,5)
  g.bar([0,-.021,0],[0,-.062,0],.04,M.metal,0x55604d,8,.117)
  g.bar([0,-.058,0],[0,-.125,0],.041,M.light,0xe4aa58,6,.03,1,.94)
  g.lamp(0,-.166,-.016,.84,.458,1.72)
}

// Localized lime render around a once-repaired window bay. Chips interrupt
// the boundary at individual courses instead of applying a uniform decal.
function limewash(f,wall,left,right,bottom,top,a,b,sill,head,r) {
  const l=left+.074,h=right-.112, y=bottom ? bottom+.042 : .246
  const t=top-.184, z=-.008
  const col=choose(r,[0x9e8e75,0xa29d88,0x9e9781,0x858878])
  // Each outer margin follows a different wet edge. The inner edges meet
  // the reveal and the sill without crossing the window opening.
  const part=(x1,x2,y1,y2,uv)=>f.panel((x1+x2)/2,(y1+y2)/2,z,x2-x1,y2-y1,
    M.wallSkirt,col,[.61,.66,.94,.86],uv)
  const k=(t-y)*.53
  part(l,a,y,t,[0,.98,0,.05,k,.05,k,.98])
  part(b,h,y,t,[.17,.05,.17,.98,.17+k,.98,.17+k,.05])
  part(a,b,y,sill,[.35,.98,(b-a)*.46,-.93])
  part(a,b,head,t,[.87,.05,(b-a)*.46,.93])
  f.w.detail(1,()=>{
    for(const edge of [l,h]) {
      const line=r(y+.13,t-.59)
      let chip=r(.077,.181)
      for(let i=0;i<6;i++){
        const x0=edge===l ? l-.011 : h-chip+.011
        wall(x0,line+course*i,chip,course,[.58,.78,.78,.75],-.014)
        chip=clamp(chip + r(-.068,.11),.047,.273)
      }
    }
    wearCard(f,a-.019,(sill+y)/2,-.013,.119,sill-y,M.wallLeak,0x60594d,[.86,.66,.36,.42])
  })
}

function brickedUp(f,w,h,r,col) {
  f.panel(0,h/2,-.009,w+.134,h+.024,M.concrete,0x706658,.76)
  f.panel(0,h/2,-.016,w,h,M.brick,tint(col,r(.66,.93)),[.67,.74,.96,.88])
  f.box(0,-.026,-.043,w+.192,.086,.117,M.concrete,mortar,.79,1)
  f.box(0,h+.051,-.046,w+.296,.133,.115,M.peel,mortar,.92,1)
  for(let j=0;j<4;j++) f.panel((j-1.5)*.185,h-.27,-.026,.139,.104,M.plain,soot,.64)
  f.w.detail(1,()=>{
    for (const s of [-1,1]) for(let k=0;k<6;k++)
      wearCard(f,s*w*.5,r(.094,h-.09),-.022,r(.068,.176),course,M.wallFlake,tint(mortar,r(.71,1)))
  })
}

function mementos(f,r) {
  // A small removal or rental posting, paper curls and a loose cable tail
  // decorating the pier between the stairwell and a ground-floor household.
  f.w.detail(2,()=>{
    const paper=f.child(r(-.091,.091),r(1.192,1.562),-.021)
    wearCard(paper,.004,-.007,0,.239,.354,M.wallLime,0x827258)
    letting(paper,r()<.51)
    paper.face([-.073,-.127,-.007],[-.039,-.125,-.007],[-.072,-.092,-.007],[-.079,-.111,-.032],M.cloth,0xbcae8a)
    for(let i=0;i<6;i++) {
      const x=r(.097,.19), y=r(-.193,.157), v=r(.015,.047)
      wearCard(paper,x+.007,y+.009,-.001,v+.016,.039,M.wallFlake,0xa2987f,.88)
    }
  })
  f.w.detail(1,()=>{
    const radius=r(.117,.159),segments=16
    const point=(i,w)=>{
      const a=i*TAU/segments
      return [cos(a)*(radius+w),2.47+sin(a)*(radius*.92+w),-.063+.013*cos(a)]
    }
    for(let i=0;i<segments;i++)
      f.face(point(i,0),point(i+1,0),point(i+1,.022),point(i,.022),M.plain,soot)
    f.bar([.01,2.76,-.095],[.003,2.58,-.063],.012,M.plain,soot,3)
    f.panel(0,2.47+radius,-.084,.026,.063,M.metal,iron)
  })
}

function opening(f, width, height, outer, front) {
  const half = width * .5, depth = .165
  const c = tint(mortar, .8)
  const shade = [.88, .39, .35, .67]
  for (const x of [-half, half])
    f.face([x, 0, 0], [x, 0, depth], [x, height, depth], [x, height, 0], M.peel, c, shade)
  f.floor(0, height, depth * .5, width, depth, M.concrete, c, .44)
  f.floor(0, 0, depth * .5, width, depth, M.concrete, c, [.87, .85, .5, .52])
  if (front) f.panel(0, height * .5, depth, width, height, M.wood, soot, .46)
  const lip = outer ? .127 : .046
  const sill = front ? .078 : .064
  f.panel(0, -.5 * sill, -lip, width + .17, sill, M.concrete, mortar, .89)
  f.floor(0, 0, -lip / 2, width + .17, lip, M.concrete, mortar, 1.06)
  f.panel(0, height + .057, -.016, width + .32, .114, M.concrete, mortar, [.85, .81, .93, .95])
  if (front) {
    for (const x of [-half - .085, half + .085])
      f.face([x,-sill,0], [x,-sill,-lip], [x,0,-lip], [x,0,0], M.concrete, mortar, .79)
    f.floor(0, -sill, -lip / 2, width + .17, lip, M.concrete, mortar, .61)
    f.floor(0, height, -.008, width + .32, .016, M.concrete, mortar, .68)
  }
}

function entrance(f, width, height, r) {
  opening(f, width, height, false, true)
  const half = width * .5, top = height - .37
  const timber = choose(r, [0x5c3528, 0x634736, 0x486155, 0x634338, 0x49342a])
  const frame = tint(timber, .76)
  f.panel(0, height - .18, .142, width - .12, .301, M.glass, 0x465048, .73)
  for (const x of [-half + .045, half - .045]) f.box(x, height / 2, .109, .09, height, .086, M.wood, frame, .88, 7)
  for (const y of [height - .041, top, .063]) f.box(0, y, .106, width, .086, .095, M.wood, frame, .86, 9)
  for (let j = 1; j < 9; j++) f.panel((j / 9 - .5) * (width - .152), top + .184, .095, .021, .32, M.metal, iron)
  for (const side of [-1, 1]) {
    const x = side * (half - .083) * .5
    const leaf = half - .084
    f.panel(x, top / 2, .139, leaf, top, M.plank, tint(timber, r(.87, 1.19)), [.48, .54, .91, .73])
    f.box(side * .032, top / 2, .112, .063, top, .045, M.wood, timber, .86, 7)
    for (const y of [.24, .94, top - .184]) f.box(x, y, .11, leaf - .01, .108, .046, M.wood, frame, .97, 9)
    f.w.detail(2, () => {
      for (const y of [.26, top - .18]) {
        const hook = side * (half - .157)
        f.panel(hook, y, .081, .147, .051, M.metal, iron)
        f.bar([hook + side * .049, y - .053, .071], [hook + side * .049, y + .038, .071], .012, M.metal, iron, 4)
      }
      const post = side * (half + .089), z = -.013
      const col = choose(r, [0x8c2a18, 0x922b1a, 0x863127])
      const y = r(.33, .57)
      f.face([post - .06,y,z], [post + .062,y + .054,z], [post + .061,top - .19,z], [post - .067,top - .15,z], M.peel, col)
      f.face([post - .06,y,z], [post + .062,y + .054,z], [post + .019,y - .013,-.043], [post - .039,y - .022,-.039], M.peel, 0xb88a60)
      f.panel(side * .071, .94, .065, .098, .154, M.metal, 0x806045)
    })
  }
  f.box(0, .939, .057, .357, .043, .041, M.metal, 0x514a40, .82, 9)
  f.box(.062, .863, .023, .063, .084, .05, M.metal, 0x8a6c45, .94, 1)
  if (r() < .125) blessing(f,-half*.5,top*.687,.083,.326,1)
  f.box(0, .047, .028, width + .139, .102, .23, M.stone, 0x7b7769, .95, 5)
}

function glazing(f, width, h, r, front, upper, bars, warm) {
  opening(f, width, h, front && upper, front)
  const half = width / 2
  const old = r() < .79
  const trim = old ? M.wood : M.metal
  const c = old ? choose(r, [0x473127, 0x544032, 0x436055, 0x594435]) : 0xb1ad9e
  const glass = warm ? M.night : M.glass
  const tone = warm ? choose(r, [0xe0ae74, 0xd19853, 0x9db5a5]) :
    choose(r, [0x324041, 0x4c5754, 0x495353, 0x352e25, 0x55595b])
  if (!front) {
    // Deep loggia reveals do most of the work on the two service elevations.
    f.panel(0,h*.5,.154,width,h,M.wood,c,.89)
    f.panel(0,h*.5,.143,width-.101,h-.106,glass,tone,[.73,.83,.91,.74])
    f.w.detail(1,()=>{
      f.panel(0,h*.5,.107,.041,h,trim,c)
      f.panel(0,h*.723,.104,width,.047,trim,c)
    })
    return
  }
  const count = width > 1.275 ? 3 : 2
  const sash = (width - .079) / count
  const y = old ? h - .336 : h
  const swing = front && upper && !bars && r() < .36 ? (r() < .5 ? 0 : count - 1) : -1
  const blocked = front && swing === -1 && r() < .27
  const edge = front ? .079 : .11
  f.w.detail(1,()=>{
    for (const v of [-1, 1]) f.panel(v * (half - .022), h / 2, edge, .045, h, trim, c, .87)
    for (const v of [.026, h - .026]) f.panel(0, v, edge - .004, width, .052, trim, c, .84)
  })
  if (old) {
    f.panel(0, y + .137, .136, width - .06, .3, glass, tint(tone, .71), .69)
    f.panel(0, y, edge - .003, width, .064, trim, c, .94)
  }
  for (let i = 0; i < count; i++) {
    const x = -half + .04 + sash * (i + .5)
    const open = i === swing
    if (i > 0) f.panel(x - sash / 2, h / 2, edge - .007, .038, h, trim, c, .87)
    if (blocked && i === 0) {
      const slat = r() < .5 ? M.plank : M.shutter
      f.panel(x, y * .5, .108, sash, y - .044, slat, 0x79684d, [.72, .69, .9, .78])
      f.face([x - sash * .5,.181,.062], [x + sash * .5,.613,.062],
        [x + sash * .5,.682,.062], [x - sash * .5,.254,.062], M.wood, 0x584535, .88)
      continue
    }
    const light = tint(tone, r(.62, 1.16))
    if (open) {
      const s = i ? 1 : -1, a = -s * r(.67, 1.11)
      const frame = f.child(x + s * sash / 2, 0, edge, a).child(-s * sash / 2, 0, 0)
      frame.panel(0, y * .5, 0, sash, y - .065, M.glass, 0x435356)
      for (const k of [-1, 1])
        frame.box(k * (sash / 2 - .021), y * .5, 0, .042, y - .022, .034, trim, c, .95, 6)
      for (const t of [.038, y - .037, y * .49]) frame.panel(0, t, -.02, sash, .047, trim, c)
    } else {
      f.panel(x, y * .5, .127, sash, y - .048, glass, light, [.62, .83, .93, .74])
      if (front && r() < .28) {
        const k = r(.27, .72) * sash
        const shade = choose(r, [0x8c6b53, 0x93917b, 0x536364, 0x67675f])
        f.face([x - sash / 2,.043,.103], [x - .5 * sash + k,.043,.103],
          [x - .5 * sash + k * .67,y - .032,.103], [x - sash / 2,y - .032,.103],
          warm ? M.night : M.cloth, warm ? tint(tone, .74) : shade, [.72, .95, .95, .62])
      }
      if (old) f.w.detail(1, () => f.panel(x, y * .51, edge - .001, sash - .02, .032, trim, c))
    }
  }
}

function cage(f, width, height, deep, r) {
  const half = width / 2 + .041
  const z = deep ? r(-.476, -.349) : -.072
  const c = choose(r, [0x584335, 0x4d5145, 0x6b5141, 0x464844])
  const N = Math.ceil(width / .146)
  if (deep) {
    for (const v of [0, height]) {
      f.floor(0, v, z / 2, 2 * half, -z, M.metal, c, .74)
      for (const x of [-half, half])
        f.face([x,v,0], [x,v,z], [x,v+.025,z], [x,v+.025,0], M.metal, c)
    }
    for (const x of [-half, half]) for (const t of [.31, .71]) {
      const d=z*t
      f.face([x,0,d], [x,0,d+.022], [x,height,d+.022], [x,height,d], M.metal, c)
    }
  }
  f.w.detail(1, () => {
    for (let i = 0; i <= N; i++) {
      const x = (2 * i / N - 1) * half
      f.panel(x, height / 2, z, .017, height + .029, M.metal, tint(c, r(.86, 1.14)))
      if (i === 0 || i === N)
        f.face([x,0,z], [x,0,z + .014], [x,height,z + .014], [x,height,z], M.metal, c, .7)
    }
  })
  for (const k of [0, .33, .83, 1])
    f.panel(0, height * k, z - .009, width + .126, .024, M.metal, c)
}

function rainHood(f, width, r) {
  const half = width / 2 + .164, reach = r(.43, .65)
  const col = choose(r, [0x797763, 0x405754, 0x596b68, 0x506477, 0x716657])
  const slope = r(.15, .246)
  f.face([-half,-slope,-reach], [half,-slope,-reach], [half,.014,0], [-half,.014,0],
    M.metal, col, [1, 1, .76, .8])
  f.panel(0, -slope - .029, -reach, half * 2, .063, M.metal, tint(col, .79))
  for (const t of [-1, 1]) {
    const x = t * half
    f.face([x,-slope-.057,-reach], [x,-.26,0], [x,.014,0], [x,-slope,-reach], M.metal, col)
    const u = x * .95
    f.face([u,-.298,0], [u,-slope,-reach], [u,-slope-.036,-reach], [u,-.336,0], M.metal, iron)
  }
  if (r() < .21) f.w.detail(1, () => {
    for (let i = 1; i < 6; i++) {
      const x = half * (i / 3 - 1)
      f.face([x,-slope-.054,-reach-.005], [x+.027,-slope-.054,-reach-.005],
        [x+.027,-slope,-reach-.005], [x,-slope,-reach-.005], M.metal, tint(col, 1.23))
    }
  })
}

function drying(f, w, h, r) {
  const x = w * .57, z = -.694
  for (const a of [-x, x]) f.bar([a,h,0], [a,h,z], .017, M.metal, iron, 4)
  f.bar([-x,h,z], [x,h,z], .018, M.wood, 0x967247, 4)
  const colors = [0xb5abe0, 0xe0d8bf, 0x536479, 0x984e45, 0x6b8e87, 0xddd8c8]
  let left = -x + .062
  for (let n = 0; n < 3 && x - left > .27; n++) {
    const wide = n === 0 ? r(.452, .772) : r(.212, .42)
    const width = min(wide, x - left - .032)
    const height = width * r(1.13, 1.83)
    const color = choose(r, colors)
    const phase = r(0, TAU)
    const point = (u, v) => {
      const bend = sin(phase + u * 13 + v * .68)
      return [left + u * width, h + .016 - v * (height + .025 * bend), z - .018 - v * (.032 + bend * .041)]
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6, b = (i + 1) / 6
      const paint=(l,d,c)=>f.face(point(a,d), point(b,d), point(b,l), point(a,l), M.laundry,c,
        [.82,.96,1,.89],[a,1-d,1/6,d-l])
      if(n === 0) {
        paint(0,.891,color)
        paint(.891,.937,tint(color,1.47))
        paint(.937,1,color)
      } else paint(0,1,color)
    }
    f.panel(left + width / 2, h - height * .31, z + .018, width, height * .64, M.laundry,
      tint(color, .76), .91, [0,.35,1,.65])
    for (const t of [.08, .92])
      f.panel(left + width * t, h, z - .031, .022, .085, M.wood, 0xb38b5d)
    left += width + r(.059, .12)
  }
}

// A household has closed off a drying rack with sheet metal and salvaged
// window frames. The triangular braces run down to the original wall.
function leanTo(f, width, height, r) {
  const half = width * .5, depth = r(.624,.834), lower = .846
  const wood = choose(r, [0x545346, 0x3b5147, 0x583e2d])
  const color = choose(r, [0x527470, 0x6c6655, 0x6d5743, 0x516571])
  const glass = choose(r, [0x424b49, 0x373c38, 0x434f50])
  f.box(0, 0, -depth / 2, width + .09, .105, depth + .044, M.concrete, 0x817b70)
  for (const s of [-1, 1]) {
    const x = s * (half - .15)
    f.bar([x,-.055,-depth + .019], [x,-.571,0], .041, M.metal, iron, 4)
    f.box(s * half, height * .5, -depth / 2, .049, height, depth, M.plank, wood, .87, 6)
  }
  const z = -depth - .013
  f.panel(0, lower / 2, z, width, lower, M.metal, color, [.53,.63,.94,.85])
  f.w.detail(1,()=>{
    for (let i = 0; i < 13; i++) {
      const x = width * ((i + .5) / 13 - .5)
      f.panel(x, lower / 2, z - .013, .022, lower, M.metal, tint(color, r(.68, 1.24)), [.62,.68,.92,.87])
    }
  })
  const panes = 5, w = width / panes, open = floor(r(0, panes))
  f.panel(0, (height + lower) / 2, z, width, height - lower, M.plank, soot, .6)
  for (let j = 0; j < panes; j++) {
    const x = -half + (j + .5) * w
    if (open !== j) f.panel(x, (height + lower) / 2, z - .009, w, height - lower, M.glass, tint(glass, r(.79, 1.31)))
    else {
      f.panel(x, lower + .121, z - .016, w * .44, .212, M.metal, 0x957350)
      f.panel(x, lower + .226, z - .018, w * .442, .03, M.metal, 0x6c522e)
    }
    f.box(x - .5 * w, (height + lower) * .5, z - .031, .045, height - lower, .051, M.wood, wood, .93, 7)
  }
  for (const y of [.087,lower,height - .274,height])
    f.box(0, y, z - .037, width + .095, .051, .064, M.wood, wood, .91, 9)
  const end = z - .184, right = half + .171
  f.face([-right,height,end], [right,height,end], [right,height+.185,0], [-right,height+.185,0], M.roof, 0x50504c)
  f.panel(0, height - .042, end, right * 2, .084, M.metal, 0x524b42)
}

function services(f, width, eave, y, r, seed) {
  const side = r() < .5 ? 1 : -1
  const x = side * (width / 2 - .133)
  const up = -.046
  const pipe = choose(r, [0x7c705e, 0x837669, 0x5e635a])
  f.bar([x,.04,up], [x,eave,up], .039, M.metal, pipe, 6)
  f.bar([x,eave,up], [x,eave + .024,-.19], .043, M.metal, pipe, 6)
  f.w.detail(1, () => {
    for (let h = .354; h < eave; h += 2.33)
      f.bar([x,h,up], [x,h+.076,up], .049, M.metal, iron, 5)
    const box = f.child(x - side * .173, 1.78, 0)
    box.box(0,0,-.038,.231,.418,.083,M.metal,0x726958,.83,1)
    box.panel(0,.05,-.081,.209,.168,M.metal,iron)
    box.panel(0,.056,-.085,.187,.129,M.glass,0x293437)
    box.panel(0,.068,-.09,.124,.029,M.concrete,0xbfad8b)
    meterLife(box,seed,false)
    for (let i = 0; i < 3; i++) box.panel(0,-.067 - i * .033,-.084,.224,.012,M.metal,0x48433c)
    for (const a of [-.086, .086]) box.bar([a,.18,-.037], [a,y - 1.78,-.048], .013, M.plain, soot, 3)
  })
  const dz = -.119
  for (const s of [-1,1]) {
    const post = s * (width / 2 - .182)
    f.bar([post,y,0], [post,y,dz], .027, M.metal, iron, 4)
    f.bar([post,y-.042,dz], [post,y+.188,dz], .026, M.tile, 0xa59174, 4)
  }
  f.w.detail(1, () => {
    for (let i = 0; i < 2; i++) {
      const p = width / 2 - .182, h = y + .071 * i, z = dz + .012 * i
      f.wire([-p,h,z], [p,h,z], r(.096,.169), r(.007,.015), soot, 5)
    }
  })
}

// Slipping roof courses, patches of newer tile, brick kitchen stack and
// pierced attic vents are deliberately visible from above the lower houses.
function roof(f, width, depth, h, color, r) {
  const front = r() < .58
  const side = front ? width : depth
  const half = side / 2
  const run = front ? depth : width
  const ridge = h + min(1.96, side * r(.169,.227))
  const origin = f.child(0,0,depth / 2,front ? 0 : -PI / 2)
  const c = choose(r,[0x514e43, 0x514843, 0x61605c, 0x424343])
  for (const s of [-1,1]) {
    const g = origin.child(0,0,s * run / 2,s > 0 ? PI : 0)
    for (const edge of [-half,half]) {
      g.face([edge,h,0], [0,h,0], [0,ridge,0], [0,ridge,0], M.brick, color,
        [.78,.81,.63,.63], [edge / brickScale,h / brickScale,-edge / brickScale,(ridge - h) / brickScale])
      g.bar([edge,h,-.025], [0,ridge,-.025], .052, M.wood, umber, 4)
    }
    for (let j = -2; j <= 2; j++) {
      const n = 3 - Math.abs(j)
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * .254, y = h + .386 + j * .121
        g.face([x-.099,y,-.008], [x,y-.092,-.008], [x+.099,y,-.008],
          [x,y+.092,-.008], M.plain, 0x24241f, .56)
      }
    }
  }
  const left = -run / 2 - (front ? .28 : .096), right = run / 2 + .096
  for (const s of [-1, 1]) {
    const over = !front && s < 0 ? .393 : .094
    const edge = s * (half + over), y = h - (ridge - h) * over / half
    const strips = Math.ceil(run / 1.18)
    const q = (v, t) => [edge * (1 - t), mix(y,ridge,t), v]
    for (let j = 0; j < strips; j++) {
      const a = mix(left,right,j / strips), b = mix(left,right,(j + 1) / strips)
      origin.face(q(a,0), q(b,0), q(b,1), q(a,1), M.roof, tint(c,r(.91,1.08)), .97,
        [a / 1.51, 0, (b-a) / 1.51, half / 1.62])
      if (r() < .26) {
        const t = r(.068,.59), d = r(.109,.287)
        const p = (v,u) => [edge * (1 - u), mix(y,ridge,u) + .018, v]
        origin.face(p(a,t),p(b,t),p(b,t+d),p(a,t+d),M.metal,0x807764,.83)
      }
    }
    origin.box(edge - s * .042,y - .069,(left+right) * .5,.083,.145,right-left,M.wood,umber,.94,2)
    if (!front && s < 0) origin.w.detail(1,()=>{
      for(let v = left + .21;v < right - .13;v += .598) {
        const a = edge - s * .028, b = edge - s * .403
        origin.face([a,y-.114,v],[a,y-.114,v+.083],[b,y-.055,v+.083],[b,y-.055,v],M.wood,0x554335,.87)
        origin.face([a,y-.114,v],[b,y-.055,v],[b,y+.044,v],[a,y-.019,v],M.wood,0x594234,.86)
      }
    })
  }
  origin.bar([0,ridge+.038,left], [0,ridge+.038,right], .116, M.roof, tint(c,1.05), 6,.111,true)
  const x = half * r(.29,.57) * (r() < .5 ? -1 : 1)
  const g = origin.child(x,h,run * r(-.27,.24))
  const top = ridge - h + r(.34,.84)
  g.box(0,top / 2,0,.468,top,.621,M.brick,tint(color,.86),[.66,.66,.93,.92],4)
  g.box(0,top,0,.589,.084,.71,M.concrete,0x686157,.89,4)
  for (const z of [-.178,.178]) {
    g.bar([0,top+.03,z], [0,top+.263,z], .131,M.metal,0x5c4b40,6,.144)
    g.floor(0,top+.245,z,.169,.169,M.plain,0x171613)
  }
}

// Coordinates follow the main district's house convention. Keep everything
// below head height within 10 cm of the frontage, including the downpipe.
export default function brick(f, width, depth, seed = 1) {
  const r = rng(Math.imul(seed ^ 0x3c61326d, 0x7feb352d))
  const color = choose(r,[0xa85e40, 0x99624a, 0x945744, 0xa06950, 0x875441])
  const span = width - .24, run = depth - .16
  const levels = min(width > 9.91 ? 4 : 5, choose(r, [3,3,4,4,4,5]))
  const ground = 39 * course, storey = floor(r(36,39)) * course
  const eave = ground + (levels - 1) * storey
  const type = rng(Math.imul(seed ^ 0x237914ab, 0x173749b3))
  const columns = span > 9.83 && type() < .44 ? 3 : Math.round(span / 2.82)
  const annex = type() < .68
  const gate = (floor(r(0,columns)) + 1) % columns
  const addition = floor(r(0,columns)), unit = floor(r(1,levels))
  const line = (addition + 1) % columns, linen = floor(r(1,levels))
  const lightIndex = floor(r(0,columns)), lampFloor = floor(r(1,levels))
  const lampBay = lightIndex === addition && lampFloor === unit ? (addition + 1) % columns : lightIndex
  const sideWindow = r() < .5 ? 1 : -1
  const floorY = i => i === 0 ? 0 : ground + (i - 1) * storey

  function elevation(g, length, side) {
    const patina = rng(Math.imul(seed ^ (0x6ea173 + side*173),0x194b97))
    const front = side === 0, flank = Math.abs(side) === 1
    const wall = masonry(g, r(), 0, color)
    const rows = front ? columns : flank ? 1 : 2
    const step = length / rows
    const patchBay = (gate + 1 + floor(patina(0,rows-1))) % rows
    const patchFloor = floor(patina(0,Math.min(levels,3)))
    const offset = flank ? side * run * r(.093,.239) : 0
    const windowWidth = min(1.677, step * r(.493,.596))
    const stone = tint(0x716c60, r(.85,1.05))
    const holes = []
    g.panel(0, -1.25, 0, length, 2.5, M.block, stone, [.49,.49,.76,.78])
    if (front) {
      const where = (gate + .5) * step - length / 2
      const halfDoor = min(step * .63,1.44) * .5
      for (const s of [-1,1]) {
        const end = where + s * halfDoor, distance = length / 2 - s * end
        const x = end + s * distance / 2
        g.panel(x,.115,-.003,distance,.233,M.block,stone,[.56,.59,.86,.88])
        g.box(x,.227,-.028,distance,.068,.067,M.concrete,0x766c5c,.9,1)
      }
    } else g.panel(0,.115,-.003,length,.233,M.block,stone,[.56,.59,.86,.88])

    for (let i = 0; i < levels; i++) {
      const base = floorY(i), top = floorY(i + 1)
      const blank = flank && (side !== sideWindow || i === 0)
      const lower = i ? .92 : .58, upper = i === levels - 1 ? .65 : .93
      const cap = [lower,lower,upper,upper]
      if (blank) {
        for(let k=0;k<3;k++) wall((k/3-.5)*length,base,length/3,top-base,cap)
        const vents = side === sideWindow ? 4 : 2
        for (let j = 0; j < vents; j++) {
          const x = (j - (vents - 1) / 2) * .177 + offset
          g.panel(x,top - .702,-.008,.114,.247,M.plain,soot,.66)
        }
        continue
      }
      for (let j=0; j<rows; j++) {
        const x = (j + .5) * step - length / 2 + offset
        const l = step * j - length / 2, e = l + step
        const door = front && i === 0 && j === gate
        const openingWidth = door ? min(step * .63,1.44) : windowWidth
        const sill = base + (door ? 0 : (flank ? 15 : 11) * course)
        const head = base + (i === 0 ? 31 : 30) * course
        const a = x - openingWidth * .5, b = x + openingWidth * .5
        holes.push([a, b, sill, head])
        wall(l, base, a-l, top-base, cap)
        wall(b, base, e-b, top-base, cap)
        if (!door) wall(a,base,openingWidth,sill-base,[lower,lower,.74,.71])
        wall(a,head,openingWidth,top-head,[.93,.92,upper,upper])
        const bay = g.child(x,sill,0)
        if (front && i === patchFloor && j === patchBay && (i !== unit || j !== addition))
          limewash(g,wall,l,e,base,top,a,b,sill,head,patina)
        if (door) {
          entrance(bay,openingWidth,head-sill,r)
          doorLife(bay,openingWidth,seed,false)
          porchLamp(bay,head)
          g.box(x, head + .152,-.236,openingWidth+.47,.125,.564,M.concrete,mortar,.95,1)
          continue
        }
        const enclosed = front && i === unit && j === addition
        const dryingRack = front && i === linen && j === line
        const bars = front && (i === 0 || r() < .41)
        const warm = front ? i === lampFloor && j === lampBay : r() < .105
        if (enclosed) {
          wall(a,sill,openingWidth,head-sill,[.72,.72,.68,.66])
          if (annex) leanTo(g.child(x,base+.091,0),step*.86,top-base-.44,r)
          else brickedUp(bay,openingWidth,head-sill,patina,color)
        } else {
          glazing(bay, openingWidth, head-sill, r, front, i > 0, bars, warm)
          if (front && i===0 && j===(gate+1)%columns)
            sillLife(bay,openingWidth,head-sill,seed,false)
          if (bars) cage(bay, openingWidth, head-sill, i > 0, r)
          if (dryingRack) drying(bay,openingWidth,head-sill-.215,r)
          if (front && r() < .57) rainHood(g.child(x,head+.238,0), openingWidth, r)
          if (!flank) g.w.detail(1,()=>sillStains(wall,a,b,sill-.065,sill-base-.061,r,color))
        }
      }
    }
    if (flank && side !== sideWindow) roofScar(g,wall,length,patina)
    if (flank && side === sideWindow) drains(g,wall,length,levels,floorY,offset,patina)
    if (side === 2) backRepair(g,wall,length,levels,floorY,patina)
    if(front) {
      const pier = gate < columns - 1 ? gate + 1 : gate
      const a = g.child(pier * step - length / 2,0,0)
      mementos(a, patina)
      // The lane's decay on the street face: a black base, patched and
      // spalled brick, eaves streaks, flue soot, meters and dripping units.
      g.w.detail(1,()=>facade(g,{width:length,height:eave,storeys:levels,level:storey,mat:M.brick,colour:color,
        timber:false,openings:holes,H:()=>0,seed:seed^0x6b1d,hung:false}))
    }
    if (front || flank) g.w.detail(2,()=>{
      const count = front ? rows : 2
      for(let i=0;i<count;i++) {
        if (front && (i === gate || patchBay === i && patchFloor === 0)) continue
        if (flank && i === 1) continue
        const portion = length / count
        const x = (i + r(.32,.68)) * portion - length / 2
        spall(g,x,.256,portion * r(.26,.57),r)
      }
    })
  }

  elevation(f,span,0)
  elevation(f.child(0,0,run,PI),span,2)
  for(const side of [-1,1])
    elevation(f.child(side * span / 2,0,run / 2,-side * PI / 2),run,side)
  f.floor(0,-2.5,run / 2,span,run,M.stone,0x534f45)
  services(f,span,eave,ground-.162,r,seed)
  roof(f,span,run,eave,color,r)
}
