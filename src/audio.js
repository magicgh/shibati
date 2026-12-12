import { gust, exposure as windExposure } from './breeze.js'
import { TAU, abs, min, max, sin, cos, floor, exp, hypot, clamp, smooth, rng } from './math.js'
import { isOpen } from './activity.js'
import { roofAt } from './air.js'

// Render the short sounds into mono buffers. All sources in the scene use the
// same metre scale, uphill/downhill orientation, weather and clock as the view.
function soundBank(ctx, random) {
  const rate = min(24000, ctx.sampleRate)
  const cache = new Map()
  function sample(key, duration, make) {
    if (cache.has(key)) return cache.get(key)
    const buffer = ctx.createBuffer(1, Math.ceil(duration * rate), rate)
    const a = buffer.getChannelData(0)
    const read = make()
    let peak = 0.0001
    for (let i = 0; i < a.length; ++i) {
      const t = i / rate
      a[i] = read(t, i, random(-1, 1)) * min(1, i / 9, (a.length - 1 - i) / 107)
      peak = max(peak, abs(a[i]))
    }
    for (let i = 0; i < a.length; ++i) a[i] *= 0.87 / peak
    if (key) cache.set(key, buffer)
    return buffer
  }
  // The heel's short low thud is followed by the sole, a slight slip on grit,
  // and tiny water impacts. Steps get new combinations of layers and pitch.
  function contact(floorKind) {
    const tile = floorKind === 'tile',
      wet = floorKind === 'wet'
    return sample(floorKind + floor(random(0, 5)), 0.295, () => {
      const tap = random(0.032, 0.071),
        slide = tap + random(0.022, 0.054)
      const body = TAU * random(66, 97),
        resonant = TAU * (tile ? 798 : random(305, 519))
      let thud = 0,
        rumble = 0,
        scrape = 0,
        previous = 0,
        grit = 0
      return (t, i, noise) => {
        thud += 0.079 * (noise - thud)
        rumble += 0.044 * (thud - rumble)
        scrape += 0.53 * (noise - scrape)
        const high = scrape - previous
        previous = scrape
        const heel = exp(-41 * t) * min(1, t * 586)
        const flat = t < tap ? 0 : exp(-49 * (t - tap))
        const slip = exp(-((t - slide) ** 2) * 450) * min(1, t * 13)
        grit = max(grit * 0.975, random() < 0.0037 ? random(0.11, 0.86) : 0)
        const scuff = (high * 0.32 + scrape * 0.41) * (wet ? 0.33 + grit : 0.113 + grit * 0.63)
        const sole = (thud * 1.3 + rumble * 3.7 + scrape * 0.32) * (0.72 * heel + 0.43 * flat)
        const pulse = 0.59 * sin(body * t + 1 - exp(-t * 230)) * heel
        const tick = sin(resonant * t) * (tile ? 0.19 : 0.071)
        return (
          pulse +
          sole +
          tick * (heel + 0.31 * flat) +
          scuff * slip +
          high * (tile ? 0.55 : 0.3) * (heel + flat)
        )
      }
    })
  }

  function impact(kind) {
    // Frequency ratios and separate decay constants for an enamel bowl, a
    // spoon on a wok, a wooden counter, and a drop hitting the gutter.
    const modes = {
      bowl: [
        [971, 0.132, 1],
        [1684, 0.075, 0.62],
        [2724, 0.104, 0.55],
        [3980, 0.046, 0.4],
      ],
      metal: [
        [594, 0.152, 0.43],
        [1302, 0.16, 0.75],
        [2314, 0.081, 1],
        [4770, 0.071, 0.5],
      ],
      wood: [
        [224, 0.046, 1],
        [353, 0.023, 0.4],
        [877, 0.016, 0.38],
        [1568, 0.013, 0.31],
      ],
      drip: [
        [802, 0.015, 0.95],
        [1566, 0.009, 0.36],
      ],
    }[kind]
    const drop = kind === 'drip'
    return sample(kind, drop ? 0.116 : 0.58, () => {
      let low = 0
      return (t, i, n) => {
        low += 0.41 * (n - low)
        const click = (low * 0.66 + n * 0.43) * exp(-t * (drop ? 61 : 181))
        const phase = TAU * t * (drop ? 1 + 5.7 * t : 1)
        let out = 0
        for (const [freq, decay, strength] of modes)
          out += sin(phase * freq) * strength * exp(-t / decay)
        return click + out * 0.42
      }
    })
  }

  function chirp(insect) {
    // A chirp can rise or fall, with breath and a faint, inharmonic overtone.
    const f = insect ? random(3120, 3940) : random(1790, 3050)
    const duration = insect ? random(0.114, 0.181) : random(0.082, 0.257)
    const sweep = insect ? 0.022 : random(-0.27, 0.24)
    return sample(null, duration, () => {
      let phase = 0
      return (t, i, n) => {
        const u = t / duration
        const vibrato = sin(t * (insect ? 232 : 115))
        const glide = sin(Math.PI * u) * (insect ? 0.009 : 0.25)
        phase += (TAU * f * (1 + sweep * u + glide + vibrato * 0.027 + n * 0.013)) / rate
        const envelope = sin(Math.PI * u) ** 0.67 * (insect ? 0.5 + 0.49 * vibrato : 1)
        return (sin(phase) + 0.124 * sin(phase * 2.017) + n * 0.081) * envelope
      }
    })
  }

  function cicada() {
    // A pulse train excites a damped pair of resonances. Small timing
    // differences between pulses are what make the call a rasp.
    return sample('cicada', 1.86, () => {
      const band = 1.87 * cos((TAU * 3193) / rate)
      let phase = 0,
        click = 0,
        a = 0,
        b = 0
      return (t, i, n) => {
        phase += (131 + 19 * sin(t * 7.6) + n * 14) / rate
        if (phase >= 1) {
          phase -= 1
          click = random(0.35, 1)
        }
        click *= 0.946
        const y = band * a - 0.879 * b + n * click
        b = a
        a = y
        return y * smooth(0, 0.52, t) * (1 - smooth(1.39, 1.86, t)) * (0.83 + 0.17 * sin(t * 19.4))
      }
    })
  }

  function bark() {
    // A distant, aspirated call from a lane, softened by the surrounding walls.
    return sample('bark', 0.344, () => {
      let phase = 0,
        low = 0
      return (t, i, n) => {
        low += 0.097 * (n - low)
        const contour = smooth(0, 0.045, t) * (1 - smooth(0.055, 0.237, t))
        phase += (TAU * (121 + 142 * contour + low * 109 + n * 44)) / rate
        const voiced = sin(phase) + 0.72 * sin(phase * 2) + 0.31 * sin(phase * 4) + 0.18 * sin(phase * 5)
        return (voiced * 0.64 + low * 3 + n * 0.117) * smooth(0, 0.019, t) * exp(-t * 13)
      }
    })
  }

  // Use independent decorrelated channels for diffuse air, mono for a point
  // source. Each layer reads a different offset and speed, with slow modulation.
  function noise(channels) {
    const b = ctx.createBuffer(channels, floor(rate * 5.73), rate)
    for (let j = 0; j < channels; j++) {
      const data = b.getChannelData(j)
      for (let i = 0; i < data.length; i++) data[i] = random(-1, 1)
    }
    return b
  }
  // The rain bed contains hundreds of irregular, very short splashes per
  // second. Larger drops under a sloping awning have their own point source.
  function rainfall() {
    const b = noise(2)
    for (let j = 0; j < 2; j++) {
      const data = b.getChannelData(j)
      for (let i = 0; i < data.length; i++) data[i] *= 0.32
      for (let k = 0; k < 1390; k++) {
        const start = floor(random(0, data.length - 156))
        const amp = random(0.055, 0.57),
          decay = random(0.882, 0.979)
        let energy = amp,
          previous = 0
        for (let i = start; i < start + 156; i++) {
          const n = random(-1, 1)
          data[i] += (n - previous * 0.56) * energy
          previous = n
          energy *= decay
        }
      }
    }
    return b
  }
  function engine() {
    const b = ctx.createBuffer(1, rate * 2, rate),
      data = b.getChannelData(0)
    // Integer cycles ensure the motor has no discontinuity at the seam.
    for (let i = 0; i < data.length; i++) {
      const v = (TAU * i) / data.length
      const p = 147 * v + 0.39 * sin(3 * v) + 0.2 * sin(11 * v)
      data[i] =
        0.33 * sin(p) + 0.23 * sin(p * 2) + 0.13 * sin(p * 3) + 0.046 * sin(p * 4) + 0.06 * sin(p * 7)
    }
    return b
  }
  return {
    contact,
    impact,
    chirp,
    bark,
    cicada,
    mono: noise(1),
    stereo: noise(2),
    rainfall: rainfall(),
    engine: engine(),
  }
}

// Small hard-walled lanes have distinct early reflections and a short diffuse
// tail. The stereo impulse is calculated only once on first enabling audio.
function returns(ctx, random, output) {
  const room = ctx.createConvolver()
  const ir = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 0.362), ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const a = ir.getChannelData(ch)
    let low = 0
    for (let i = 0; i < a.length; i++) {
      const t = i / ctx.sampleRate
      low += 0.39 * (random(-1, 1) - low)
      a[i] = low * smooth(0.012, 0.052, t) * exp(-t * 16) * 0.088
    }
    for (const t of [0.0079, 0.0121, 0.018, 0.028, 0.041, 0.061, 0.089]) {
      const i = floor((t + random(-0.0019, 0.0019)) * ctx.sampleRate)
      a[i] += random(0.34, 0.6) * exp(-t * 14) * (random() > 0.5 ? 1 : -1)
    }
  }
  room.normalize = false
  room.buffer = ir
  const level = ctx.createGain()
  level.gain.value = 0.26
  room.connect(level).connect(output)
  return { room, level }
}

function mixer(ctx, bank, random) {
  const volume = ctx.createGain()
  volume.gain.value = 0
  const rumble = ctx.createBiquadFilter()
  rumble.type = 'highpass'
  rumble.frequency.value = 32
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -14
  limiter.knee.value = 8
  limiter.ratio.value = 3
  limiter.attack.value = 0.004
  limiter.release.value = 0.208
  rumble.connect(limiter).connect(volume).connect(ctx.destination)

  const outside = ctx.createBiquadFilter()
  outside.type = 'lowpass'
  outside.frequency.value = 14400
  outside.Q.value = -3
  outside.connect(rumble)
  const echo = returns(ctx, random, rumble)
  const running = new Set()
  function channel(buffer, pan, level, speed, delay, loop = false) {
    const src = ctx.createBufferSource(),
      gain = ctx.createGain()
    const stereo = ctx.createStereoPanner?.()
    src.buffer = buffer
    src.loop = loop
    src.playbackRate.value = speed
    gain.gain.value = level
    if (stereo) stereo.pan.value = pan
    src.connect(gain)
    if (stereo) gain.connect(stereo)
    const end = stereo || gain
    if (!loop) {
      running.add(src)
      src.onended = () => {
        running.delete(src)
        src.disconnect()
        gain.disconnect()
        stereo?.disconnect()
      }
    }
    src.start(ctx.currentTime + delay, loop ? random(0, buffer.duration) : 0)
    return { src, gain, stereo, end }
  }

  // Use native audio-rate smoothing between visual frames and across doorways.
  const targets = new WeakMap()
  function ease(param, v, s = 0.088) {
    if (!param || targets.get(param) === v) return
    targets.set(param, v)
    param.setTargetAtTime(v, ctx.currentTime, s)
  }
  function bed(type, frequency, rate, external = false, buffer = bank.stereo, q = -2) {
    const { end, src, gain, stereo } = channel(buffer, 0, 0, rate, 0, true)
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = q
    end.connect(filter).connect(external ? outside : rumble)
    return (level, cutoff = frequency, pan = 0, speed = 1) => {
      ease(gain.gain, level)
      ease(filter.frequency, cutoff)
      ease(stereo?.pan, pan, 0.055)
      ease(src.playbackRate, rate * speed, 0.28)
    }
  }
  function play(sound, level, pan, speed = 1, delay = 0, external = false) {
    if (level < 0.00038 || running.size >= 28) return
    const { end } = channel(sound, clamp(pan, -1, 1), level, speed, delay)
    end.connect(external ? outside : rumble)
    end.connect(echo.room)
  }
  function clear() {
    for (const node of running) node.stop()
    running.clear()
  }
  function space(inside) {
    ease(outside.frequency, 14600 - 13200 * inside, 0.15)
    ease(echo.level.gain, 0.252 + 0.127 * inside, 0.12)
  }
  return { play, bed, space, clear, volume: (level) => ease(volume.gain, level, 0.016) }
}

function listener(eye, walker) {
  const c = cos(eye.yaw),
    s = sin(eye.yaw)
  return ([x, y, z], range, local = true) => {
    const dx = x - eye.x,
      dz = z - eye.z,
      dy = y - eye.y
    const distance = hypot(dx, dy, dz)
    const ahead = (dx * s + dz * c) / max(0.4, distance)
    const pan = clamp(((dx * c - dz * s) / max(0.9, distance)) * 0.91, -0.95, 0.95)
    // For nearby sources check whether the ray crosses a building wall.
    // The path rectangles include open doorways and ignore low furniture.
    let level =
      ((1 - smooth(range * 0.58, range, distance)) * (0.88 + 0.12 * ahead)) /
      (1 + 0.095 * distance * distance)
    if (local && level > 0.005) {
      const count = Math.ceil(hypot(dx, dz) / 0.67)
      for (let i = 1; i < count; i++) {
        if (!walker.region(eye.x + (i * dx) / count, eye.z + (i * dz) / count)) {
          level *= 0.14
          break
        }
      }
    }
    return { distance, pan, level }
  }
}

function footsteps(state, bank, mix, random) {
  const contacts = new WeakMap()
  let previous = state.walker.step,
    phase = 0.69,
    side = 1
  return (eye, room, wetness) => {
    // Walker.step counts distance actually covered, including partial joystick
    // deflections and sliding along walls. No key event alone can play a step.
    const { walker, people, motion } = state
    const travel = walker.step - previous
    previous = walker.step
    if (travel > 0 && travel < 5) {
      const speed = hypot(walker.speedX, walker.speedZ)
      phase += travel / TAU / (1 + 0.74 * smooth(2.32, 4.25, speed))
      if (phase >= 1) {
        phase %= 1
        const slope = walker.region(eye.x, eye.z)?.steps ? clamp(walker.speedZ * 0.37, -1, 1) : 0
        const tile = room?.kind === 'noodles' || room?.kind === 'supplies'
        const surface = tile ? 'tile' : wetness > 0.59 ? 'wet' : 'limestone'
        const heel = 0.082 + 0.073 * smooth(0.2, 2.14, speed) + 0.042 * smooth(2.3, 4.25, speed)
        const level = heel * (1 + slope * 0.17) * random(0.82, 1.06)
        mix.play(bank.contact(surface), level, side * 0.108, random(0.94, 1.06) * (side < 0 ? 0.968 : 1))
        side = -side
      }
    } else if (travel > 5 || travel < 0) phase = 0.69

    // A heel lands when the pedestrian rig changes its support leg. Tying
    // quiet passing steps to that change also respects turns and held poses.
    if (!people?.length || motion?.people !== people) return
    for (const agent of motion.agents) {
      const { base, person, offset } = agent
      const old = contacts.get(agent)
      if (base.swing === old) continue
      contacts.set(agent, base.swing)
      if (old === undefined) continue
      const [x, y, z] = base.foot[1 - base.swing]
      if (abs(z - eye.z) > 7 || abs(x - eye.x) > 7) continue
      const { pan, level } = listener(eye, state.walker)([x + offset, y, z], 7)
      if (level < 0.015) continue
      const gain = 0.097 * level * random(0.73, 1.05) * (room?.kind ? 0.53 : 1)
      mix.play(
        bank.contact(wetness > 0.59 ? 'wet' : 'limestone'),
        gain,
        pan,
        (person.feminine ? 1.18 : 0.94) * random(0.94, 1.06),
        0,
        true,
      )
    }
  }
}

function streetScene(ctx, state) {
  const random = rng((state.visit ?? 6087) ^ 0x59b1d73)
  const bank = soundBank(ctx, random)
  const mix = mixer(ctx, bank, random)
  let walk
  const city = mix.bed('lowpass', 396, 0.789, true)
  const tyres = mix.bed('bandpass', 613, 0.936, true, bank.mono, 0.73)
  const bus = mix.bed('lowpass', 311, 0.954, true, bank.engine)
  const leaves = mix.bed('bandpass', 1580, 1.016, true, bank.stereo, 0.72)
  const rain = mix.bed('lowpass', 5060, 1.14, true, bank.rainfall)
  const roof = mix.bed('bandpass', 1195, 0.694, true, bank.mono, 1.16)
  const simmer = mix.bed('bandpass', 3320, 1.04, false, bank.mono, 0.91)
  const motor = mix.bed('lowpass', 328, 0.62, false, bank.mono)
  const events = {}
  let nextMix = 0,
    traffic
  const { world } = state
  function tick(event, t, a, b) {
    if (events[event] === undefined) events[event] = t + random(0.21, 0.88) * a
    if (events[event] > t) return false
    events[event] = t + random(a, b)
    return true
  }
  function update(eye) {
    if (!Number.isFinite(eye.x + eye.y + eye.z + eye.yaw)) return
    const { sky, stock } = state
    const c = sky.climate,
      t = ctx.currentTime
    const room = world.interiors.find(
      (i) => eye.x >= i.x1 && eye.x <= i.x2 && eye.z >= i.z1 && eye.z <= i.z2,
    )
    const covered = roofAt(world, eye.x, eye.z, c.hour) > eye.y
    const wet = room ? 0 : c.wetness * (covered ? 0.53 : 1)
    walk ??= footsteps(state, bank, mix, random)
    walk(eye, room, wet)
    if (t < nextMix) return
    nextMix = t + 0.068

    const locate = listener(eye, state.walker)
    const inside = room ? smooth(-0.2, 1.46, abs(eye.x - room.pos[0])) : 0
    mix.space(inside)
    const exposure = 1 - 0.65 * inside
    const day = sky.dayMix,
      open = smooth(4, 7.6, c.hour) * (1 - smooth(20, 24, c.hour))
    const amount = 0.32 + 0.68 * max(day, open * 0.88)
    const top = world.landings[0],
      bottom = world.landings.at(-1)
    const roadZ = abs(eye.z - top.z) < abs(eye.z - bottom.z) ? top.z - 8 : bottom.z + 10
    const road = 1 / (1 + abs(eye.z - roadZ) * 0.063)
    const breeze =
      0.63 +
      0.22 * sin(0.816 * t + 0.27 * eye.x) +
      0.09 * sin(2.347 * t + 0.12 * eye.z) +
      0.06 * cos(3.17 * t)
    const rustle = breeze * gust(c, state.seconds ?? t, eye.x, eye.z)
      * (.47 + .53 * windExposure(world, eye.x, eye.z, c, covered))
    const damp = clamp(c.rain * 1.52)
    city(
      (0.098 + road * 0.12) * exposure * amount * (1 + 0.091 * sin(t * 0.57)),
      324 + 190 * road + 25 * sin(t * 0.43),
    )

    // A vehicle passes on the roads beyond the two ends of the street.
    // Movement is relative to the crossing, so it stays put when we turn.
    if (tick('traffic', t, 6 / amount, 18 / amount))
      traffic = { start: t, speed: random(6, 11) * (random() > 0.5 ? 1 : -1), z: roadZ }
    if (traffic && t - traffic.start < 7) {
      const x = (t - traffic.start - 3.5) * traffic.speed
      const { pan, distance } = locate([x, traffic.z < top.z ? top.y : bottom.y, traffic.z], 48, false)
      const elapsed = t - traffic.start
      const sweep = (smooth(0, 2, elapsed) * (1 - smooth(5, 7, elapsed))) / (1 + (distance / 16) ** 2)
      const pitch = 1 - 0.026 * Math.tanh(elapsed - 3.5)
      tyres((0.063 + 0.021 * damp) * sweep * exposure, 473 + 218 * sweep, pan, pitch)
      bus(
        0.046 * sweep * exposure,
        213 + 114 * sweep,
        pan * 0.85,
        pitch * (abs(traffic.speed) * 0.071 + 0.5),
      )
    } else {
      tyres(0)
      bus(0)
    }

    let crown,
      treeDistance = Infinity
    for (const tree of world.trees ?? []) {
      const d = (tree.x - eye.x) ** 2 + (tree.z - eye.z) ** 2
      if (d < treeDistance) {
        treeDistance = d
        crown = tree
      }
    }
    const canopy = crown ? locate([crown.x, crown.y + crown.height * 0.68, crown.z], 38, false) : null
    const density = 1 - smooth(6, 16, Math.sqrt(treeDistance))
    leaves(
      (0.011 + 0.046 * density) * rustle * exposure,
      1121 + 1174 * breeze,
      canopy?.pan * 0.42 || 0,
      0.98 + 0.05 * rustle,
    )

    const drops = clamp(c.rain * 1.13 + max(0, c.wetness - 0.75) * 0.26)
    const rainfall = Math.sqrt(c.rain)
    rain((covered ? 0.17 : 0.348) * rainfall * exposure, 3300 + 1540 * rainfall)
    let eave,
      eaveDistance = Infinity
    if (drops > 0.008) {
      for (const a of world.shelters) {
        const [left, right] = a.edge
        const x = clamp(eye.x, min(left[0], right[0]), max(left[0], right[0]))
        const z = clamp(eye.z, min(left[2], right[2]), max(left[2], right[2]))
        const d = (x - eye.x) ** 2 + (z - eye.z) ** 2
        if (d < eaveDistance) {
          eave = [x, left[1], z]
          eaveDistance = d
        }
      }
    }
    const edge = eave ? locate(eave, 8, false) : { pan: 0, level: 0 }
    roof(
      (covered ? 0.19 : 0.117) * rainfall * edge.level * exposure,
      890 + 497 * breeze,
      edge.pan,
      0.98 + 0.09 * breeze,
    )
    if (drops > 0.008 && tick('drips', t, 0.026 / drops, 0.17 / drops)) {
      const pan = edge.level > 0.24 ? edge.pan + random(-0.35, 0.35) : random(-0.89, 0.89)
      mix.play(
        bank.impact('drip'),
        exposure * random(0.009, 0.061) * (0.48 + 0.69 * edge.level),
        pan,
        random(0.66, 2.38),
        0,
        true,
      )
    }
    // The kitchen and the tea room follow the live steam and opening times.
    let pot = { level: 0, pan: 0 }
    for (const a of stock?.steam ?? []) {
      const source = locate(a.pos, 8)
      source.level *= a.weight * min(1, a.radius * 7.58)
      if (source.level > pot.level) pot = source
    }
    simmer(
      pot.level * (0.081 + 0.015 * cos(t * 3.55) + 0.01 * sin(t * 6.4)),
      2190 + 481 * sin(t * 2.48),
      pot.pan,
    )
    if (pot.level > 0.072 && tick('boil', t, 0.13, 0.77)) {
      mix.play(bank.impact('drip'), random(0.009, 0.033) * pot.level, pot.pan, random(0.24, 0.69))
    }
    let fan = { level: 0, pan: 0 }
    for (const a of stock?.fans ?? []) {
      if (!isOpen(a.interior, c.hour)) continue
      const source = locate(a.pos, 6)
      if (source.level > fan.level) fan = source
    }
    const speed = smooth(18, 31, c.temp)
    motor(0.162 * fan.level * speed * (1 + 0.17 * sin(t * 19.29 * speed)), 197 + speed * 218, fan.pan)
    for (const shop of world.interiors) {
      if (!isOpen(shop.kind, c.hour) || abs(shop.pos[2] - eye.z) > 10) continue
      const busy = shop.kind === 'noodles' || shop.kind === 'tea'
      const source = locate([shop.pos[0] + sin(shop.angle) * 1.53, shop.y + 1, shop.pos[2]], 9)
      if (source.level < 0.014 || !tick(shop.kind, t, busy ? 3.9 : 7, busy ? 11 : 18)) continue
      const kind = busy
        ? shop.kind === 'noodles' && random() < 0.26
          ? 'metal'
          : 'bowl'
        : shop.kind === 'repair'
          ? 'metal'
          : 'wood'
      const count = 1 + floor(random(0, busy ? 2.8 : 1.85))
      for (let j = 0; j < count; j++) {
        mix.play(
          bank.impact(kind),
          source.level * random(0.042, 0.106),
          source.pan,
          random(0.79, 1.28),
          j * random(0.082, 0.284),
        )
      }
    }

    if (canopy && day > 0.17 && damp < 0.52 && tick('birds', t, c.hour < 10 ? 2.9 : 7.3, 19)) {
      const calls = floor(random(2, 6))
      const gain = exposure * day * (0.01 + 0.008 * density) * random(0.73, 1.19)
      const pitch = random(0.81, 1.23),
        pan = canopy.pan + random(-0.32, 0.32)
      let wait = 0
      for (let i = 0; i < calls; i++) {
        mix.play(bank.chirp(false), gain * random(0.54, 1.1), pan, pitch, wait, true)
        wait += random(0.165, 0.373)
      }
    }
    const heat = smooth(23, 33, c.temp) * day * (1 - damp) * exposure * density
    if (heat > 0.11 && tick('cicada', t, 2.2, 9.3)) {
      mix.play(bank.cicada(), 0.029 * heat, canopy.pan, random(0.862, 1.09), 0, true)
    }
    const insect = smooth(17, 26, c.temp) * (1 - damp) * (1 - day) * exposure
    if (insect > 0.04 && tick('insect', t, 1.84, 8.27)) {
      const note = bank.chirp(true),
        pan = random(-0.91, 0.91)
      const gain = 0.012 * insect * random(0.5, 1.12),
        count = floor(random(3, 9))
      for (let i = 0; i < count; i++) {
        mix.play(note, gain * random(0.73, 1.18), pan, random(0.982, 1.03), i * 0.255, true)
      }
    }
    if (tick('bark', t, 44, 123)) {
      const pan = random(-0.76, 0.76),
        gain = exposure * random(0.016, 0.032)
      mix.play(bank.bark(), gain, pan, random(0.82, 0.98), 0, true)
      if (random() < 0.54)
        mix.play(bank.bark(), gain * 0.86, pan, random(0.84, 1.04), random(0.34, 0.73), true)
    }
  }
  return {
    update,
    clear() {
      walk = null
      mix.clear()
    },
    volume: mix.volume,
  }
}

// Nothing is allocated or played until the user turns sound on. The switch
// must invoke enable from a browser gesture, including on mobile Safari.
export function streetAudio(state) {
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext
  let ctx = null,
    scene = null,
    wanted = false,
    disposed = false,
    volume = 0.55,
    pending
  const inactive = () => !wanted || disposed || document.hidden
  function adjust() {
    scene?.volume(inactive() ? 0 : volume ** 1.14)
  }
  function hush() {
    adjust()
    scene?.clear()
    clearTimeout(pending)
    if (!ctx || ctx.state === 'closed') return
    const sleep = () => {
      if (inactive() && ctx.state !== 'closed') void ctx.suspend().catch(() => {})
    }
    if (document.hidden) sleep()
    else pending = setTimeout(sleep, 100)
  }
  async function enable(active) {
    if (!Context || disposed) return false
    wanted = !!active
    if (!wanted) {
      hush()
      return false
    }
    clearTimeout(pending)
    try {
      if (!ctx) {
        ctx = new Context({ latencyHint: 'interactive' })
        scene = streetScene(ctx, state)
        document.addEventListener('visibilitychange', visibility)
      }
      if (document.hidden) return true
      await ctx.resume()
      if (inactive()) {
        hush()
        return wanted && !disposed
      }
      scene.update(state.walker.pose())
      adjust()
      return true
    } catch {
      wanted = false
      close()
      return false
    }
  }
  function visibility() {
    if (!wanted) return
    if (document.hidden) hush()
    else void enable(true)
  }
  function close() {
    clearTimeout(pending)
    globalThis.document?.removeEventListener('visibilitychange', visibility)
    if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {})
    ctx = null
    scene = null
  }
  return {
    supported: !!Context,
    enable,
    update(eye) {
      if (scene && !inactive() && ctx.state === 'running') scene.update(eye)
    },
    setVolume(value) {
      if (Number.isFinite(+value)) volume = clamp(+value)
      adjust()
    },
    dispose() {
      wanted = false
      disposed = true
      close()
    },
  }
}
