import assert from 'node:assert/strict'
import test from 'node:test'
import {baseLayer} from '../src/inkWeather.js'
import {rng} from '../src/math.js'

test('a manually painted shop sign never draws ornaments into unmeasured margins',()=>{
  const card={kind:'shop',label:'钟表修理',widthPx:427,heightPx:116,bg:0xb7c5b5,fg:0x48362a}
  const noop=()=>{}
  const ctx={fillRect:noop,save:noop,restore:noop,beginPath:noop,roundRect:noop,stroke:noop,
    createLinearGradient:()=>({addColorStop:noop}),translate:()=>assert.fail('intruding ornament')}
  for(const margin of [undefined,NaN,0,31])baseLayer(ctx,card,rng(91),margin)
})
