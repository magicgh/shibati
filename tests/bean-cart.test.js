import { strict as assert } from 'node:assert'
import test from 'node:test'
import { World } from '../src/world.js'
import { Walker } from '../src/nav.js'
import { market } from '../src/market.js'
import { streets } from '../src/ground.js'
import { doufunaoStock } from '../src/doufunao.js'
import { isOpen } from '../src/activity.js'

test('breakfast cart is on the right below the second flight, with room for a customer',()=>{
  const w=streets(new World(2012))
  w.timeProps=[]
  market(w)
  const walk=new Walker(w)
  const {pos,angle}=w.doufunao,f=w.root.child(...pos,angle)
  const p=w.landings[2]
  assert.ok(f.x>p.x2)
  assert.ok(w.mapPins.find(a=>a.name==='doufunao'&&a.x===f.x&&a.z===f.z))
  assert.ok(!walk.valid(f.x,f.z))
  for(const u of [-.55,0,.55]){
    const [x,,z]=f.at(u,0,-.897)
    assert.ok(walk.valid(x,z))
    assert.equal(walk.height(x,z,true),p.y)
  }
})

test('the tofu vat and bowls lose their steam once the trolley is covered',()=>{
  for(const hour of [5.99,6,8,10.49,10.5,18]){
    const props=new World(),steam=[]
    const open=isOpen('doufunao',hour)
    assert.equal(open,hour>=6&&hour<10.5)
    doufunaoStock(props.root,{hour,season:0,index:13},open,null,steam)
    assert.ok(props.faces>0)
    assert.equal(steam.some(s=>s.heat==='stove'),open)
    if(!open)assert.equal(steam.length,0)
  }
})
