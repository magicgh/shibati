// Run with the Vite development server active. Use the real world, clock,
// listener and Web Audio graph without relying on graphics device availability.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.argv[2] || 'http://127.0.0.1:5173/'
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const errors = []
  await page.routeWebSocket(/.*/, () => {})
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route(base, (request) =>
    request.fulfill({
      contentType: 'text/html',
      body: '<button id="toggle">Sound</button>',
    }),
  )
  await page.goto(base)
  const cold = await page.evaluate(async () => {
    const { streetAudio } = await import('./src/audio.js')
    const { district } = await import('./src/district.js')
    const { Walker } = await import('./src/nav.js')
    const { skyTime } = await import('./src/solar.js')
    const { inventory } = await import('./src/activity.js')
    const world = district()
    const walker = new Walker(world)
    const state = { world, walker, visit: 98641 }

    // Read the master mix immediately before the output device.
    window.starts = 0
    window.steps = 0
    window.AudioContext = class extends AudioContext {
      constructor(options) {
        super(options)
        starts++
        window.ctx = this
        window.meter = this.createAnalyser()
        meter.fftSize = 4096
      }
      createGain() {
        const node = super.createGain()
        const connect = node.connect.bind(node)
        node.connect = (...args) => {
          if (args[0] === this.destination) connect(meter)
          return connect(...args)
        }
        return node
      }
      createBufferSource() {
        const src = super.createBufferSource()
        const start = src.start.bind(src)
        src.start = (...args) => {
          if (Math.abs(src.buffer.duration - 0.295) < 0.0001) steps++
          return start(...args)
        }
        return src
      }
    }
    window.audio = streetAudio(state)
    window.place = (date, x, z) => {
      state.sky = skyTime(new Date(...date))
      inventory(state)
      walker.reset()
      Object.assign(walker, { x, z, y: walker.height(x, z) + 1.58 })
      audio.update(walker.pose())
    }
    window.level = () => {
      const a = new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(a)
      return Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length)
    }
    window.hide = (value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }
    window.walk = () => {
      for (let i = 0; i < 180; ++i) {
        walker.update(1 / 60, 0, 1)
        audio.update(walker.pose())
      }
    }
    document.querySelector('#toggle').onclick = async () => {
      window.enabled = await audio.enable(!window.enabled)
    }
    place([2011, 3, 28, 9, 12], 1.5, 17)
    window.loop = setInterval(() => audio.update(walker.pose()), 22)
    return { starts, supported: audio.supported }
  })
  assert.deepEqual(cold, { starts: 0, supported: true })
  const toggle = () => page.click('#toggle')
  await toggle()
  await page.waitForFunction(() => window.enabled)
  await page.waitForTimeout(850)
  const rain = await page.evaluate(() => level())
  assert.ok(rain > 0.006 && rain < 0.15)
  await page.evaluate(() => place([2011, 11, 12, 2, 32], -4.2, 9.8))
  await page.waitForTimeout(940)
  const quiet = await page.evaluate(() => level())
  assert.ok(quiet > 0 && quiet < rain * 0.6)
  assert.equal(await page.evaluate(() => steps), 0)
  const count = await page.evaluate(() => {
    place([2011, 11, 12, 8, 15], 0.76, 3.25)
    walk()
    return steps
  })
  assert.ok(count >= 7 && count <= 10)
  await page.evaluate(() => audio.setVolume(0))
  await page.waitForTimeout(700)
  assert.ok(await page.evaluate(() => level() < 0.0001))
  await page.evaluate(() => hide(true))
  await page.waitForFunction(() => ctx.state === 'suspended')
  await page.evaluate(() => hide(false))
  await page.waitForFunction(() => ctx.state === 'running')
  await toggle()
  await page.waitForFunction(() => ctx.state === 'suspended')
  await toggle()
  await page.waitForFunction(() => ctx.state === 'running')
  assert.equal(await page.evaluate(() => starts), 1)
  await page.evaluate(() => {
    clearInterval(window.loop)
    audio.dispose()
  })
  await page.waitForFunction(() => ctx.state === 'closed')
  assert.deepEqual(errors, [])
  console.log('Sound activation, clock, room attenuation, steps, volume and tab lifecycle passed')
} finally {
  await browser.close()
}
