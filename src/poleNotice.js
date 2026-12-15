import { M, rng } from './math.js'
import { jot } from './handwriting.js'

// The one narrow course sign among the stalls, for an invented local school.
// Lettering and the exposed primer beneath it share a pen path, down to the
// small baseline movements.
function paintedCard(ctx, width, height) {
  const r = rng(15842)
  ctx.save()
  ctx.scale(width / 216, height / 466)
  const wash = ctx.createLinearGradient(12, 0, 121, 453)
  wash.addColorStop(0, '#264563')
  wash.addColorStop(.19, '#2a5185')
  wash.addColorStop(.6, '#416492')
  wash.addColorStop(1, '#293d66')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, 216, 466)
  ctx.fillStyle = '#92332b'
  ctx.fillRect(4, 373, 209, 88)
  ctx.strokeStyle = '#bfaa7794'
  ctx.lineWidth = 2.1
  ctx.stroke(new Path2D('M6 8L211 7L210 459L5 460Z M7 371L210 372'))
  const text = (s, x, y, w, h, fg, seed, edge = false) => {
    if (edge) jot(ctx, s, x, y, w, h, '#ecd8af', 'pen', seed, .064, 'pen')
    jot(ctx, s, x, y, w, h, fg, 'pen', seed, edge ? .031 : .012, 'pen')
  }
  text('振华职校', 9, 12, 196, 46, '#e5ce6a', 2925)
  text('电脑培训班', 25, 67, 165, 28, '#dbdbca', 81)
  text('电脑', 18, 104, 182, 93, '#ae342d', 530, true)
  text('会计', 15, 201, 185, 88, '#b13c2c', 322, true)
  text('白班  晚班', 31, 303, 156, 29, '#e4d4bc', 41)
  text('随到随学', 44, 337, 128, 27, '#efe0b9', 125)
  text('请上楼报名', 14, 387, 191, 43, '#f3dfbf', 810)
  // An old staple and a small scraped patch interrupt the red footer.
  ctx.fillStyle = '#cab996'
  ctx.fill(new Path2D('M41 416L46 408L53 411L54 405L67 402L73 408L70 418L74 426L64 423L55 433L52 421L43 420Z'))
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = i % 2 ? '#2e201210' : '#e6ca920d'
    ctx.fillRect(r(0, 215), r(-51, 408), r(.34, 3.81), r(12, 128))
  }
  for (let i = 0; i < 2100; i++) {
    const edge = i < 565
    const x = edge ? i % 2 ? r(-1, 11) : r(206, 216) : r(-1, 216)
    ctx.fillStyle = edge ? '#6347289d' : i % 2 ? '#ddccae57' : '#41352041'
    ctx.fillRect(x, r(-1, 466), r(.28, 2.05), r(.49, 3.74))
  }
  ctx.lineWidth = 1.14
  ctx.strokeStyle = '#dbcca5ac'
  ctx.stroke(new Path2D('M45 297L58 301L83 304 M104 23L119 17 M31 177L47 174 M137 445L180 430'))
  ctx.restore()
}

export function coursePlacard(p) {
  const { g, side, w } = p
  const y = 2.59, width = .302, height = .651
  const board = g.child(-side * .284, y, p.centre(y) - .065, side * .51)
  const id = w.labels.length
  w.labels.push({
    kind:'paper', key:'pole:training', label:'振华职校电脑会计培训', w:width, h:height,
    bg:0x305480, fg:0xe4c483, widthPx:216, heightPx:466, paint:paintedCard,
  })
  board.box(0, 0, 0, width + .009, height + .011, .018, M.metal, 0x61432c)
  board.panel(0, 0, -.01, width, height, M.sticker, 0xffffff, 1, [id + .001, .001, .998, .998])
  board.box(0, .328, -.001, .312, .004, .021, M.metal, 0xaa8052)
  for (const dy of [-.237, .245]) {
    const anchor = g.at(0, y + dy, p.centre(y + dy))
    w.root.bar(anchor, board.at(0, dy, .019), .016, M.metal, 0x62503d, 4)
    board.box(0, dy, .021, width + .009, .021, .027, M.metal, 0x544433)
    for (const x of [-.124, .127]) {
      board.bar([x, dy, -.009], [x, dy, -.016], .006, M.metal, 0x785135, 5, .005, 1)
    }
  }
}

function weather(ctx, W, H, seed) {
  const r = rng(seed)
  for (let j = 0; j < 430; j++) {
    const x = j > 110 ? r(0, W) : j % 2 ? r(0, 5) : r(W - 5, W)
    ctx.fillStyle = j < 110 ? '#85503188' : j % 2 ? '#ddd4bc86' : '#533b282a'
    ctx.fillRect(x, r(0, H), r(.3, 2), r(.4, 4.5))
  }
}

// A painted identification patch wraps around the concrete. The edge was
// brushed on in several passes and has since lost most of its lower corner.
export function poleStencil(p, y, angle) {
  const { point, g, w } = p
  const label = '梯' + '一二三四五六七八九十'[p.landing / 2] + '号'
  const id = w.labels.length
  const width = .079, height = .241
  w.labels.push({
    kind:'paper', key:'pole:mark:' + label, label, w:width, h:height, bg:0x403d35,
    fg:0xe6dfc1, widthPx:96, heightPx:264,
    paint(ctx, W, H) {
      for (let i = 0; i < label.length; i++)
        jot(ctx, label[i], 9, 9 + i * 81, 78, 77, '#ded6b9', 'pen', 3283 + i * id, .017, 'pen')
      weather(ctx, W, H, id)
    },
  })
  const angle0 = angle - p.side * Math.PI / 2
  const arc = width / p.radius(y)
  const r = rng(2159 * id)
  let last
  for (let j = 0; j <= 9; j++) {
    const a = angle0 + arc * (j / 9 - .5)
    const low = y - height / 2 + r(0, .007) + (j < 3 ? .019 - j * .006 : 0)
    const edge = [point(a, low, .0018), point(a, y + height * .5 - r(0, .005), .0018)]
    if (last) g.face(last[0], edge[0], edge[1], last[1], M.sticker, 0xffffff, .95,
      [id + .001 + .998 * (j - 1) / 9, .001, .998 / 9, .998])
    last = edge
  }
}

// A small oxidised enamel plate, mounted with four rivets on the door.
export function utilityWarning(f,market=false) {
  const line = market ? '厚慈街支线' : '十八梯支线'
  const w = f.w, id = w.labels.length
  w.labels.push({
    kind:'paper', key:market ? 'pole:marketwarning' : 'pole:warning', label:line+' 高压危险 严禁攀登',
    w:.214, h:.143, bg:0xe0ddcf, fg:0x942f25, widthPx:252, heightPx:168,
    paint(ctx, W, H) {
      ctx.fillStyle = '#a4362b'
      ctx.fillRect(4, 84, W - 8, H - 89)
      jot(ctx, line, 24, 14, 204, 53, '#8e261f', 'pen', 107, .013, 'pen')
      jot(ctx, '高压危险', 41, 86, 170, 40, '#eadbc5', 'pen', 814, .017, 'pen')
      jot(ctx, '严禁攀登', 47, 128, 158, 32, '#efdab6', 'pen', 831, .013, 'pen')
      weather(ctx, W, H, market ? 749 : 2923)
    },
  })
  const m = f.child(-.026, .032, -.301)
  m.box(0, 0, -.003, .219, .149, .008, M.metal, 0x6e533c)
  m.panel(0, 0, -.0077, .214, .143, M.sticker, 0xffffff, 1, [id + .001, .001, .998, .998])
  for (const x of [-.098, .098]) for (const y of [-.064, .064])
    m.bar([x, y, -.007], [x, y, -.011], .0041, M.metal, 0x6c5540, 5, .003, 1)
}

// The inspection window on an older induction meter. Its roller numerals
// are cut from the same narrow strokes on each drum, behind a dirty pane.
export function meterFace(f, index) {
  const w = f.w, id = w.labels.length
  w.labels.push({
    kind:'paper', key:'pole:meter:' + index, label:'电度表', w:.249, h:.258,
    bg:0x34342e, fg:0xd8cdaf, widthPx:216, heightPx:224,
    paint(ctx, W, H) {
      const rack = index === 6 ? '31546' : '70283'
      const paths = [
        'M1 1H14V24H1Z', 'M8 24V1L3 5', 'M1 6V1H14V10L1 20V24H14',
        'M1 1H14V24H1M6 12H14', 'M12 24V1L1 17H16', 'M14 1H1V11H14V24H1',
        'M14 1H1V24H14V11H1', 'M1 1H14L5 24', 'M1 1H14V24H1ZM1 12H14',
        'M14 13H1V1H14V24H1',
      ]
      ctx.fillStyle = '#a99d80'
      ctx.fillRect(19, 29, 179, 149)
      jot(ctx, '电度表', 56, 36, 105, 33, '#383126', 'pen', 1980, .007, 'pen')
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.translate(34 + i * 30, 77)
        ctx.fillStyle = i === 4 ? '#8e3925' : '#28231b'
        ctx.fillRect(0, 0, 28, 41)
        ctx.translate(7, 8)
        ctx.strokeStyle = '#ded9c0'
        ctx.lineWidth = 3
        ctx.lineJoin = 'round'
        ctx.stroke(new Path2D(paths[rack[i]]))
        ctx.restore()
      }
      ctx.fillStyle = '#27251d'
      ctx.fillRect(37, 138, 142, 18)
      ctx.fillStyle = '#827760'
      ctx.fillRect(38, 145, 140, 6)
      ctx.fillStyle = '#a7462c'
      ctx.fillRect(111, 145, 12, 6)
      const film = ctx.createLinearGradient(20, 0, 205, 153)
      film.addColorStop(0, '#131e2099')
      film.addColorStop(.49, '#a3cdca4c')
      film.addColorStop(.51, '#9fbfbc27')
      film.addColorStop(1, '#10141082')
      ctx.fillStyle = film
      ctx.fillRect(0, 0, W, H)
      weather(ctx, W, H, index * 524)
    },
  })
  f.panel(0, .063, -.304, .249, .258, M.sticker, 0xffffff, .95, [id + .001, .001, .998, .998])
}
