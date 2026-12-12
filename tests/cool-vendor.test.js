import assert from 'node:assert/strict'
import test from 'node:test'
import { coolVendor } from '../src/coolVendor.js'
import { stride } from '../src/math.js'

function stall(){
  const cart={pos:[0,.002,0],angle:0,groundY:0}
  const state={world:{groups:[],lamps:[]},visit:77,sky:{climate:{temp:29,index:215,hour:13+1/3,rain:0}}}
  function sample(t,x=0,z=-1,count=0){
    state.world.groups=[]
    state.feet=Array(count).fill(null)
    state.soles=Array(2*count).fill(null)
    return coolVendor(state,cart,t,{x,y:1.58,z})
  }
  return {cart,state,sample}
}

test('vendor stays planted and clear of the cart, with one shadow per shoe',()=>{
  const {sample,state,cart}=stall()
  let touched=false
  for(let t=0;t<35;t+=.29){
    const g=sample(t)
    assert.equal(state.world.groups.length,1)
    assert.equal(state.feet.length,1)
    assert.equal(state.soles.length,2)
    for(const [,,z] of state.soles)assert.ok(z>.66&&z<.76)
    const d=g.buffer
    for(let i=0;i<g.n;i+=stride){
      const x=d[i],y=d[i+1],z=d[i+2]
      if(!(Math.abs(x)<.41&&z<1.04&&y>=0&&y<1.92))assert.fail('escaped the vendor footprint')
      if(z>=.36)continue
      const gap=y-cart.pos[1]-.875
      if(gap<.003)assert.fail('hand crossed through the counter')
      if(gap<.008&&x>.17&&x<.36&&z<.345)touched=true
      if(gap<.19&&Math.hypot(x+.206,z-.222)<.081)assert.fail('hand crossed through the bowl stack')
      if(gap<.27&&Math.hypot(x-.312,z-.198)<.018)assert.fail('hand crossed through the spoon')
    }
  }
  assert.ok(touched,'fingertips never reached the towel')
})

test('vendor follows the cart frame, changes on another shift, and ignores the viewer',()=>{
  const {sample,state,cart}=stall()
  cart.angle=-Math.PI/2
  const first=sample(8,1,-1,17).buffer.slice()
  assert.equal(state.feet.length,18)
  assert.ok(Math.abs(state.feet.at(-1)[0]+.71)<1e-8)
  assert.deepEqual(sample(8,0,1).buffer,first)
  assert.notDeepEqual(sample(10).buffer,first)
  state.visit++
  assert.notDeepEqual(sample(8).buffer,first)
  state.visit--
  assert.deepEqual(sample(8).buffer,first)
  state.sky.climate.hour=17
  assert.notDeepEqual(sample(8).buffer,first)
  assert.equal(sample(5,0,-1,18),undefined)
  assert.equal(sample(5,40,-1),undefined)
})
