import test from 'node:test'
import assert from 'node:assert/strict'
import {skyTime} from '../src/solar.js'
import {calendar,monthLength} from '../src/climate.js'
import {advanceClock} from '../src/calendar.js'

test('midnight keeps the sky dark after 23:59 in all 365 dates',()=>{
  for(const [m,n] of monthLength.entries())for(let d=1;d<=n;d++){
    const date=advanceClock(calendar(m,d,1439),1)
    const midnight=skyTime(date)
    const noon=skyTime(advanceClock(date,720))
    assert.equal(midnight.mins,0)
    assert.equal(midnight.dayMix,0)
    assert.equal(midnight.flux,0)
    assert.ok(Math.max(...midnight.horizon)<.022)
    assert.ok(Math.max(...midnight.zenith)<.003)
    assert.ok(Math.max(...midnight.haze)<.019)
    assert.equal(noon.dayMix,1)
    assert.ok(noon.flux>0)
    assert.ok(Math.min(...noon.ambient)>.58)
    if(noon.climate.cloud<.75)assert.ok(noon.flux>.21)
    if(noon.climate.cloud>.975)assert.ok(noon.flux<.015)
    assert.equal(midnight.power[1],1)
  }
})
