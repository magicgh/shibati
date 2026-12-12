import test from 'node:test'
import assert from 'node:assert/strict'
import { lunarPosition } from '../src/lunar.js'
import { toward } from '../src/geography.js'
import { celestialUniforms, setCelestial } from '../src/render/celestial.js'

test('the representative year matches the January 2011 lunar phases at UTC+8',()=>{
  // UT events from https://eclipse.gsfc.nasa.gov/phase/phases2001.html
  const events=[[4,9,3,0],[12,11,31,.5],[19,21,21,1],[26,12,57,.5]]
  for(const [date,hour,minute,phase] of events){
    const wall=hour+minute/60+8
    const {illuminated}=lunarPosition(date-1+Math.floor(wall/24),wall%24)
    assert.ok(Math.abs(phase-illuminated)<.005)
  }
})

test('apparent sizes stay near half a degree and local directions are normalized',()=>{
  let min=1,max=0
  for(let d=0;d<365;d++)for(let t=0;t<24;t+=2){
    const {direction,radius,solarRadius,illuminated}=lunarPosition(d,t)
    assert.ok(Math.abs(Math.hypot(...direction)-1)<1e-12)
    const diameter=radius*360/Math.PI
    const solarDiameter=solarRadius*360/Math.PI
    assert.ok(diameter>.47&&diameter<.58)
    assert.ok(solarDiameter>.52&&solarDiameter<.55)
    assert.ok(illuminated>=0&&illuminated<=1)
    min=Math.min(min,diameter)
    max=Math.max(max,diameter)
  }
  assert.ok(max-min>.053)
})

test('the full moon crosses the street from east to west and stays continuous at midnight',()=>{
  const west=toward(1,0)
  const along=([x,y,z])=>x*west[0]+z*west[1]
  const before=lunarPosition(18,19),high=lunarPosition(19,1),after=lunarPosition(19,7)
  assert.ok(along(before.direction)<-.8)
  assert.ok(along(after.direction)>.8)
  assert.ok(high.direction[1]>.97&&after.direction[1]>.1&&before.direction[1]>.1)
  assert.deepEqual(lunarPosition(18,24),lunarPosition(19,0))
})

test('clock and cloud overrides reach the sky without mutating the ephemeris',()=>{
  const u=celestialUniforms()
  const sky={climate:{hour:5,index:19,cloud:.082},mins:321}
  setCelestial(u,sky)
  const expected=lunarPosition(19,5.35)
  assert.deepEqual(u.moon.value.toArray(),[...expected.direction,expected.radius])
  assert.equal(u.orbit.value.x,expected.solarRadius)
  assert.equal(u.orbit.value.y,expected.illuminated)
  sky.climate.cloud=.984
  setCelestial(u,sky)
  assert.equal(u.orbit.value.z,.984)
  sky.mins=387
  setCelestial(u,sky)
  assert.notDeepEqual(u.moon.value.toArray(),[...expected.direction,expected.radius])
})
