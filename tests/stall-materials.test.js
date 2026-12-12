import {strict as assert} from 'node:assert'
import test from 'node:test'
import {M,stride} from '../src/math.js'
import {World} from '../src/world.js'
import {pickleFrame} from '../src/marketPickles.js'
import {roastStock} from '../src/marketRoast.js'

function inspect(world,visit){
  for(const {buffer:b} of world.finish().groups){
    for(let j=0;j<b.length;j+=stride)visit(b[j],b[j+1],b[j+2],Math.floor(b[j+8]))
  }
}

test('the fermentation crocks use iron-glazed clay from foot ring to lids',()=>{
  const w=new World()
  pickleFrame(w.root,{height:.574})
  let fired=0
  inspect(w,(x,y,z,m)=>{
    if(y<.574||x>.003)return
    assert.notEqual(m,M.glass)
    if(m===M.stoneware)fired++
  })
  assert.ok(fired>6000)
})

test('the roasting tray liner clears the bed, inner corners and rail tops',()=>{
  for(const month of [0,7]){
    const w=new World()
    roastStock(w.root,{month,index:month*29},.88,true,[])
    let left=0,right=0,base=0
    inspect(w,(x,y,z,m)=>{
      if(m!==M.cloth)return
      const dx=x+.386,dz=Math.abs(z+.049)
      assert.ok(Math.abs(dx)<.305)
      if(dz<.18){
        assert.ok(y>.083)
        base++
      }else if(dz>=.2115&&dz<=.2345){
        assert.ok(y>.148)
        if(dx>0)right++
        else left++
      }
    })
    assert.ok(left>50&&right>50&&base>50)
  }
})
