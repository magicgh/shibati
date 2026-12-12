import test from 'node:test'
import assert from 'node:assert/strict'
import {pocketDevice} from '../src/device.js'
import {district} from '../src/district.js'
import {letters} from '../src/letters.js'
import {Walker} from '../src/nav.js'

test('mobile rendering covers Safari, iPad desktop UA and rotated touch screens',()=>{
  const desktop={innerWidth:1920,innerHeight:1080,matchMedia:()=>({matches:false})}
  assert.equal(pocketDevice({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'},desktop),true)
  assert.equal(pocketDevice({platform:'MacIntel',maxTouchPoints:5},desktop),true)
  assert.equal(pocketDevice({platform:'MacIntel',maxTouchPoints:0},desktop),false)
  assert.equal(pocketDevice({},{innerWidth:932,innerHeight:430,matchMedia:()=>({matches:true})}),true)
})

test('phone scene retains all flights and interiors with bounded vertex and sign memory',()=>{
  const w=district(2012,undefined,[],true)
  assert.equal(w.landings.length,19)
  assert.equal(w.runs.length,18)
  assert.equal(w.interiors.length,6)
  assert.ok(w.mapBlocks.length>300)
  const player=new Walker(w)
  assert.ok(player.valid(player.x,player.z))
  const signs=letters(w)
  assert.ok(signs.width<=4096&&signs.height<=4096)
  assert.ok(signs.pixels.byteLength<40*1024*1024)
  let bytes=0
  for(const {n,buffer} of w.groups){
    assert.equal(buffer.length,n)
    bytes+=buffer.byteLength
    for(let i=0;i<n;i++)if(!Number.isFinite(buffer[i]))assert.fail('Non-finite vertex data')
  }
  assert.ok(bytes<185*1024*1024)
})
