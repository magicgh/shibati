import { M, rng } from './math.js'

// A local training-course placard, as seen among the stalls in old street
// photographs. All six characters are drawn as individual brush strokes.
const strokes = {
  培: 'M5 40Q17 40 34 37 M20 13L18 77 M4 84L34 71 M59 7L65 16 M37 25L90 22 M47 33L51 44 M78 30L69 46 M34 52L94 49 M44 62L45 92 M45 64L84 62L83 91 M47 87L82 86',
  训: 'M11 10Q20 14 26 22 M5 40L22 38L21 83L35 69 M45 13Q46 48 44 62Q42 79 33 91 M64 17L63 79 M86 7L85 92',
  电: 'M15 21L18 74 M17 23L82 20L79 67 M19 45L78 42 M19 68L78 65 M48 7Q49 23 48 71C48 87 49 90 60 90L80 89Q92 89 91 74',
  脑: 'M11 12Q13 45 10 74L5 93 M12 14L34 12L33 85Q33 93 23 88 M13 38L32 36 M12 61L32 58 M61 6L68 16 M42 24Q70 21 94 22 M78 32Q68 56 55 69 M53 36L79 66 M46 39L45 87L88 85 M88 34L87 93',
  会: 'M49 7Q32 31 6 42 M50 11Q70 31 94 39 M29 43L72 41 M12 61L89 58 M43 62Q34 76 20 88Q53 86 79 82 M66 69Q78 80 86 92',
  计: 'M14 9Q23 14 29 23 M7 41L24 39L23 84L41 68 M38 43L94 39 M66 7L65 93',
}

function paintedCard(ctx, width, height) {
  const r = rng(15842)
  ctx.save()
  ctx.scale(width / 192, height / 364)
  const stroke = (path, size, color) => {
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.stroke(new Path2D(path))
  }
  const wash = ctx.createLinearGradient(26, 0, 118, 351)
  wash.addColorStop(0, '#265781')
  wash.addColorStop(.19, '#305c89')
  wash.addColorStop(.6, '#5379a2')
  wash.addColorStop(1, '#385273')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, 192, 364)
  stroke('M7 9L184 8L186 355L8 356Z M11 67L182 65 M13 278L180 276', 2, '#c6ba8c')
  ctx.lineJoin = 'round'
  ctx.lineCap = 'square'
  const text = (label, x, y, w, h, fg, border) => {
    for (let j = 0; j < label.length; j++) {
      ctx.save()
      ctx.translate(x + w * j + r(-1, 1), y + r(-1.2, 1.2))
      ctx.transform(w / 100, -.016, -.022, h / 100, 0, 0)
      const d = strokes[label[j]]
      if (border) stroke(d, 16, border)
      stroke(d, 10, fg)
      ctx.restore()
    }
  }
  text('培训', 45, 14, 51, 49, '#f0d179')
  text('电脑', 14, 78, 83, 90, '#ba4637', '#f3dabb')
  text('会计', 14, 179, 83, 89, '#ba4935', '#e8d2b1')
  // The little monitor and abacus were painted separately from the lettering.
  const gold = '#cbbf8b'
  stroke('M30 294H81V326H30Z M36 300H75V320H36Z M55 327V335 M41 335H69 M29 344H83', 3, gold)
  stroke('M104 295L159 294L161 340L105 341Z M104 313L159 312', 3, gold)
  for (let i = 0; i < 5; i++) {
    const x = 111 + i * 10.5
    ctx.fillStyle = gold
    ctx.fillRect(x, 296, 1.5, 44)
    for (const y of [303 + (i % 2) * 4, 321, 327, 333])
      ctx.fillRect(x - 2.8, y - i * .25, 7, 3.4)
  }
  // Vertical water trails, worn screen print, staple holes and broken corners.
  for (let i = 0; i < 155; i++) {
    ctx.fillStyle = i % 2 ? '#2e201210' : '#e6ca920c'
    ctx.fillRect(r(0, 191), r(-10, 321), r(.34, 3.81), r(12, 118))
  }
  for (let i = 0; i < 1540; i++) {
    const edge = i < 400
    const x = edge ? i % 2 ? r(-1, 11) : r(180, 192) : r(-1, 192)
    ctx.fillStyle = edge ? '#715638a3' : i % 2 ? '#ddccae57' : '#41352041'
    ctx.fillRect(x, r(-1, 364), r(.3, 1.95), r(.5, 3.74))
  }
  stroke('M45 287L58 291L83 292 M104 23L119 17 M31 177L47 174', 1, '#dbcca5ac')
  ctx.restore()
}

export function coursePlacard(p) {
  const y = 2.592
  const f = p.front(y)
  const x = p.side * .319, z = -.248
  const board = f.child(x, 0, z, -p.side * .247)
  const w = .304, h = .575
  const id = p.w.labels.length
  p.w.labels.push({
    kind:'number', key:'poles:training', label:'电脑会计培训', w, h,
    bg:0x305480, fg:0xe4c483, widthPx:192, heightPx:364, paint:paintedCard,
  })
  board.box(0, 0, 0, w + .009, h + .011, .022, M.metal, 0x67452d)
  board.panel(0, 0, -.012, w, h, M.sticker, 0xffffff, 1, [id + .001, .001, .998, .998])
  for (const side of [-1, 1]) {
    const dy = .241 * side
    f.bar([0, dy, -.071], [x, dy, z + .018], .013, M.metal, 0x65462e, 4)
    board.box(0, dy, .021, w + .01, .021, .029, M.metal, 0x544433)
    for (const sx of [-.125, .125]) {
      board.bar([sx, dy, -.012], [sx, dy, -.018], .006, M.metal, 0x6c472a, 5, .005, 1)
    }
  }
}
