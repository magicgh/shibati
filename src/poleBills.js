import { PI, abs, cos, sin, floor, max, min, rng, tint, M } from './math.js'
import { writeNotice } from './polePrint.js'
import { smallAds } from './smallAds.js'

// Each site has its own history. Lists run from the oldest layer to the
// newest. Width and height are in metres, and the angle is relative to the
// side of the shaft seen from the lane. The fourth site was scraped clean.
const piles = [
  [
    { title:'收旧货', lines:['电视机  电扇','旧报纸'], y:1.38, at:.62, w:.136, h:.174, tilt:-.11, loss:.84, stock:'buff', pen:'blue' },
    { title:'配钥匙', lines:['开锁','换锁'], y:.82, at:-.596, w:.082, h:.226, tilt:.022, loss:.56, stock:'jade', pen:'black' },
    { title:'搬家', lines:['抬货上楼','找老李'], y:1.557, at:-.013, w:.174, h:.248, tilt:.064, loss:.2, stock:'cream', pen:'red', tabs:'1011201' },
  ],
  [
    { title:'单间出租', lines:['近较场口','看房请上楼','找张姐'], y:1.314, at:-.22, w:.153, h:.193, tilt:-.053, loss:.219, stock:'grey', pen:'black' },
  ],
  [
    { title:'送水', lines:['桶装水'], y:1.331, at:-.63, w:.158, h:.116, tilt:.175, loss:.76, stock:'rose', pen:'red' },
    { title:'疏通', lines:['下水道','马桶'], y:1.471, at:.16, w:.128, h:.246, tilt:-.093, loss:.35, stock:'buff', pen:'black' },
  ],
  [],
  [
    { title:'失物招领', lines:['拾得一串钥匙','请到副食店认领'], y:1.626, at:.14, w:.191, h:.144, tilt:.049, loss:.055, stock:'ruled', pen:'ballpoint' },
  ],
  [
    { title:'换纱窗', lines:['上门'], y:1.36, at:-1.46, w:.084, h:.242, tilt:.111, loss:.66, stock:'grey', pen:'blue' },
    { title:'收废品', lines:['废纸  铜铁','旧家电'], y:1.507, at:.36, w:.148, h:.199, tilt:-.17, loss:.7, stock:'buff', pen:'green' },
    { title:'缝补', lines:['改衣裤','上楼找张婆婆'], y:1.402, at:-.16, w:.139, h:.17, tilt:-.016, loss:.22, stock:'pink', pen:'black' },
  ],
  [
    { title:'换玻璃', lines:['装门窗'], y:1.46, at:.81, w:.147, h:.163, tilt:.033, loss:.97, stock:'jade', pen:'blue' },
    { title:'磨剪刀', lines:['菜刀'], y:1.169, at:-.23, w:.094, h:.245, tilt:.127, loss:.13, stock:'grey', pen:'red' },
    { title:'修冰箱', lines:['上门服务'], y:1.755, at:-.43, w:.164, h:.112, tilt:-.08, loss:.48, stock:'cream', pen:'blue' },
  ],
  [
    { title:'租房', lines:['一室一厅'], y:1.08, at:.655, w:.124, h:.18, tilt:-.163, loss:.9, stock:'grey', pen:'black' },
    { title:'招工', lines:['小面馆招小工','包吃住','到店面议'], y:1.55, at:.021, w:.159, h:.206, tilt:.049, loss:.074, stock:'ticket', pen:'black' },
  ],
  [
    { title:'修伞', lines:['补鞋'], y:.97, at:1.5, w:.071, h:.158, tilt:-.117, loss:.86, stock:'buff', pen:'red' },
    { title:'收旧书', lines:['老陈'], y:1.39, at:-.71, w:.108, h:.079, tilt:.074, loss:.51, stock:'cream', pen:'blue' },
  ],
  [
    { title:'修钟表', lines:['张师傅'], y:1.312, at:-.976, w:.099, h:.197, tilt:.151, loss:.91, stock:'buff', pen:'black' },
    { title:'收旧家具', lines:['桌椅  衣柜','上门看货'], y:1.396, at:.17, w:.178, h:.148, tilt:-.12, loss:.32, stock:'jade', pen:'green' },
  ],
  [],
  [{ title:'打字复印', lines:['请上楼'], y:1.61, at:.35, w:.137, h:.093, tilt:.032, loss:.39, stock:'cream', pen:'red' }],
  [],
  [{ title:'钟点工', lines:['清洁  洗衣','找老杨'], y:1.47, at:-.081, w:.148, h:.167, tilt:-.131, loss:.175, stock:'grey', pen:'black' }],
  [{ title:'清洗油烟机', lines:['上门服务'], y:1.26, at:-.28, w:.191, h:.119, tilt:-.015, loss:.48, stock:'buff', pen:'black' }],
  [],
]

const paper = { pink:0xe1b4a8, ticket:0xc57f72, buff:0xd1bc95, jade:0xbacbb0, rose:0xe0aaa0, grey:0xd6d1bf, cream:0xe4dbc0, ruled:0xe2ddce }
const ink = { red:'#842720', blue:'#26325a', black:'#29251f', green:'#143b34', ballpoint:'#1f4280' }

function paintNote(ctx, W, H, bill, seed) {
  // The letter atlas supplies the paper colour. Stains cross the lettering,
  // but ruling, creases and the acidic edges are underneath the writing.
  const r = rng(seed)
  const { loss, stock, pen } = bill
  const colour = ink[pen]
  const ruled = stock === 'ruled'
  const wash = ctx.createLinearGradient(0, H * .05, W, H)
  wash.addColorStop(0, '#49311837')
  wash.addColorStop(.24, '#fcf2d620')
  wash.addColorStop(.59, '#fff7dc07')
  wash.addColorStop(.9, '#79572d1e')
  wash.addColorStop(1, '#4d300f47')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, W, H)
  if (ruled) {
    ctx.fillStyle = '#4d719b61'
    for (let y = H * .114; y < H; y += H * .175) ctx.fillRect(0, y, W, .91)
    ctx.fillStyle = '#be454147'
    ctx.fillRect(W * .076, 0, 1.19, H)
  }
  for (let i = 0; i < 145; i++) {
    const x = r(0, W), y = r(-.1, 1) * H
    ctx.fillStyle = i % 2 ? '#ffe6b620' : '#63442f10'
    ctx.fillRect(x, y, r(.37, 1.85), r(2, 21))
  }
  // A slight crease where a page was folded before the paste was brushed on.
  const fold = H * r(.36, .59)
  ctx.fillStyle = '#65442e2f'
  ctx.fillRect(0, fold, W, 1.54)
  ctx.fillStyle = '#ffffefd3'
  ctx.fillRect(0, fold + 1.7, W, .62)
  ctx.save()
  ctx.globalAlpha = 1 - .37 * loss
  writeNotice(ctx, W, H, bill, seed, colour)
  ctx.restore()
  // The paste brush missed the furrows in the concrete. Small shaded
  // air pockets have a lit rim along their upper edge and a dark underside.
  for (let j = 0; j < 9; j++) {
    const x = r(0, W), y = r(0, H), dx = r(2, 17), dy = r(3, 23)
    for (const s of [0, 1]) {
      ctx.beginPath()
      ctx.moveTo(x, y + s)
      ctx.quadraticCurveTo(x + dx * .15, y + dy * .89 + s, x + dx, y + dy + s)
      ctx.strokeStyle = s ? '#312a211d' : '#f7edcf66'
      ctx.lineWidth = s ? 1.1 : .76
      ctx.stroke()
    }
  }
  // The two newer notices were fastened with a short, torn strip of
  // cellulose tape. The adhesive has darkened more at the creases.
  if (bill.title === '单间出租' || bill.title === '失物招领') {
    ctx.save()
    ctx.translate(W * (ruled ? .53 : .77), H * .037)
    ctx.rotate(ruled ? .028 : -.105)
    const w = W * (ruled ? .437 : .33), h = H * .063
    const strip = ctx.createLinearGradient(0,0,0,h)
    strip.addColorStop(0,'#ebdfa361')
    strip.addColorStop(.72,'#b88b5236')
    strip.addColorStop(1,'#543f2354')
    ctx.fillStyle = strip
    ctx.fillRect(-w/2,0,w,h)
    for (let j = 0; j < 7; j++) {
      ctx.fillStyle = j % 3 ? '#fff9dd4a' : '#61381942'
      ctx.fillRect(-w/2+r(0,w*.6), r(0,h), r(.13,.41)*w, .48)
    }
    ctx.restore()
  }
  // Fibres left in the paste, scuffs and short runs in the soluble ink.
  for (let j = 0; j < 21; j++) {
    const x = r(0, W), y = r(-.19, .8) * H
    ctx.fillStyle = j % 3 ? '#33230c09' : '#916c3521'
    ctx.fillRect(x, y, r(.49, 3.62), r(.07, .57) * H)
  }
  for (let i = 0; i < 320 + loss * 1050; i++) {
    const edge = r() < .41
    const x = edge ? i % 2 ? r(-.5, 7) : W - r(0, 8) : r(0, W)
    ctx.fillStyle = r() < .61 ? '#efe5cb82' : '#52371b39'
    ctx.fillRect(x, r(0, H), r(.28, 2.36), r(.4, 1.98 + loss * 3.4))
  }
}

// Curl the free edge and crop the handwriting at the actual torn silhouette.
// Each vertex has its own UV, so missing corners never stretch the characters.
function paste(p, bill, layer, latest) {
  const { w, g, point, side } = p
  const seed = p.seed ^ Math.imul(layer + 3, 104729)
  const r = rng(seed)
  const { title, stock, lines, y, tilt, loss, w:width, h:height } = bill
  const id = w.labels.length
  // Spend pixels on the letters that survive the tears. Keep the atlas
  // footprint close to that of the older, smaller stock.
  const dpi = loss > .52 ? 807 : bill.tabs ? 1060 : 1010
  w.labels.push({
    kind:'paper', label:title + lines.join(''), key:'pole:bill:' + title, w:width, h:height,
    widthPx:Math.round(width * dpi), heightPx:Math.round(height * dpi),
    bg:paper[stock], fg:0x39312b, paint:(ctx, W, H) => paintNote(ctx, W, H, bill, seed),
  })
  const angle = -side * PI / 2 + bill.at
  const radius = p.radius(y)
  const slices = 3
  const n = bill.tabs ? slices * bill.tabs.length : Math.ceil(width / .0085)
  const lift = .00245 + layer * .00132
  const curl = r() < .5, rip = r(.11, .85), nick = r(.08, .937)
  const vertex = (u, v, up, shade) => {
    const x = width * (u - .5), h = height * (v - .5)
    const theta = angle + (x * cos(tilt) - h * sin(tilt)) / radius
    const sy = y + h * cos(tilt) + x * sin(tilt)
    const q = point(theta, sy + up * .29, lift + up)
    return {q, u:id + .001 + u * .998, v, shade}
  }
  const patch = (a,b,c,d) => g.face(a.q,b.q,c.q,d.q,M.sticker,0xffffff,
    [a.shade,b.shade,c.shade,d.shade],[a.u,a.v,b.u,b.v,c.u,c.v,d.u,d.v])
  function edge(a,b) {
    const [x,h,z] = a.q, [X,H,Z] = b.q
    g.face([x,h-.0013,z],[X,H-.0015,Z],b.q,a.q,M.concrete,0xb79f80)
  }
  let left
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const roll = max(0, ((curl ? u : 1 - u) - .689) / .311) ** 2
    const lower = bill.tabs ? .256 :
      .008 + loss * (r(0,.103) + roll * .14 + max(0,.34 - abs(u - rip) * 1.21))
    const upper = .996 - loss * (r(0,.058) + max(0,.28 - abs(u - nick) * 1.69))
    const column = []
    for (const v of [lower, lower + (upper-lower) * .128, lower + (upper-lower) * .57, upper-.054, upper]) {
      const sideTear = (i === 0 || i === n) && v !== .256 ? r(.002,.009) * loss * (i ? -1 : 1) : 0
      const bend = max(0, 1 - (v-lower) * 4.1)
      const offset = latest && !bill.tabs ? roll * bend * bend * (.006 + loss * .021) : 0
      const up = offset + r(0,.00031) + .00024 * sin(i * .859 + v * 3)
      column.push(vertex(u + sideTear, v, up, 1.04 - .14 * loss - .11 * bend + .058 * sin(i * .92)))
    }
    if (i) {
      for (let j = 1; j < column.length; j++) patch(left[j-1],column[j-1],column[j],left[j])
      if (bill.tabs) fringe(i-1,left[0],column[0])
      else edge(left[0],column[0])
    }
    left = column
  }

  // Each tear-off has two curved sections and a different amount of paper
  // left. The top edge is shared exactly with the parent sheet. Tiny gaps
  // between strips are real openings that reveal the old layer behind.
  function fringe(i, a, b) {
    const k = floor(i / slices), mode = bill.tabs[k]
    const rand = rng(seed ^ Math.imul(k + 1, 36677))
    const remain = mode === '1' ? .237 : mode === '2' ? .128 : .039
    const rise = rand(-.019,.027)
    const curlOut = mode === '0' ? .003 : rand(.004,.018)
    const direction = rand(-.014,.017)
    const stripe = m => {
      const u = m / n, fraction = m / slices - k
      const noise = rng(seed ^ Math.imul(m + 61, 2739))()
      const up = curlOut * (1 + .3 * fraction)
      const gap = fraction === 0 ? .005 : fraction === 1 ? -.005 : 0
      const du = gap + .004 * sin(direction * 328)
      const h = min(.244, .256 - remain + (fraction - .5)*rise + noise * (mode === '1' ? .007 : .027))
      return [
        vertex(u + gap, .256 - (.256 - h) * .48, up * .17, .88),
        vertex(u + du, h, up, .948 + .07 * noise),
      ]
    }
    const [l,s] = stripe(i), [m,t] = stripe(i + 1)
    patch(l,m,b,a)
    patch(s,t,m,l)
    edge(s,t)
  }

}

// Thin, irregular remnants of earlier sheets. Each patch has a pressed
// translucent-looking ochre rim and islands of exposed paper pulp.
function pasteScars(p, notes) {
  const { g, point, side } = p
  const r = rng(p.seed ^ 0xa2515e)
  const front = -side * PI / 2
  const groups = notes.length + (notes.length ? 3 : 6)
  for (let i = 0; i < groups; i++) {
    const adjacent = notes[i]
    const centre = front + (adjacent?.at ?? r(-2.15, 2.15))
    const y = adjacent?.y ?? r(.61, 2.12)
    const width = adjacent?.w ?? r(.068, .161)
    const height = adjacent?.h ?? r(.089, .215)
    const pieces = floor(r(4, 10))
    for (let k = 0; k < pieces; k++) {
      const a = centre + r(-.54, .51) * width / p.radius(y)
      const h = y + height * (k < 2 ? (k ? -.52 : .52) : r(-.61, .61))
      const length = r(.007, .041), dx = r(.029, .136)
      const colour = tint(k % 3 ? 0xd7d1bf : 0xb9a481, r(.68, 1.09))
      const n = floor(r(2, 6))
      let last
      for (let j = 0; j <= n; j++) {
        const t = a + dx * j
        const z = h + r(-.42, .24) * length
        const v = z + length * r(.36, 1.18)
        const edge = [
          point(t, z - r(.001, .006), .0009),
          point(t + r(-.017, .017), z, .0014),
          point(t + r(-.038, .026), v, .0013),
        ]
        if (last) {
          g.face(last[0], edge[0], edge[1], last[1], M.concrete, 0x938061)
          g.face(last[1], edge[1], edge[2], last[2], M.concrete, colour, [.81, .85, 1.04, .96])
        }
        last = edge
      }
    }
  }
}

export function poleBills(p) {
  const notes = piles[p.landing / 2] || []
  p.w.detail(2, () => {
    p.w.detail(3, () => pasteScars(p, notes))
    smallAds(p)
    notes.forEach((bill, layer) => paste(p, bill, layer, layer === notes.length - 1))
  })
}
