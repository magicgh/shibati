import test from 'node:test'
import assert from 'node:assert/strict'
import { M, stride } from '../src/math.js'
import { World } from '../src/world.js'
import pots from '../src/verge/pots.js'
import shade from '../src/verge/shade.js'
import meadow from '../src/verge/meadow.js'
import ivy from '../src/verge/ivy.js'
import { wallFern } from '../src/verge/wallFern.js'
import drain, { deposit } from '../src/verge/drain.js'

const ground=(x,z)=>.008*x+.006*z
const slope={
  ground,project:(x,z,h=0)=>[x,ground(x,z)+h,z],joint:(x,z)=>Math.abs(x-.052)<.005,
  shade:.81,moisture:.77,density:.69,side:1
}
const masonry={
  ...slope,width:.65,height:.91,depth:.095,
  wallUV:[.29418,-.24961,.273224,.273224]
}

function mesh(build,seed,season,site){
  const world=new World()
  world.detail(2,()=>build(world.root,seed,{season},site))
  world.finish()
  return world.groups.flatMap(g=>Array.from({length:g.buffer.length/stride},
    (_,j)=>g.buffer.subarray(stride*j,stride*(j+1))))
}

function checkNormals(rows){
  assert.ok(rows.length)
  for(const v of rows){
    assert.ok(v.every(Number.isFinite))
    assert.ok(Math.abs(Math.hypot(v[3],v[4],v[5])-1)<1e-5)
  }
}

test('Planters seat the entire foot away from open joints on a worn landing',()=>{
  const site={...slope,kind:'pots',width:.62,depth:.304,height:.68}
  for(const [seed,species] of [[1906220486,4],[1291263463,1],[592160793,3]]){
    const ring=season=>mesh(pots,seed,season,{...site,species})
      .filter((v,i)=>i%4===0&&v[8]===M.render&&Math.abs(v[12]-.61)<1e-6)
      .map(v=>Array.from(v.slice(0,3)))
    const feet=ring(0)
    assert.ok(feet.length>=11)
    assert.deepEqual(feet,ring(2))
    for(const [x,y,z] of feet){
      assert.equal(slope.joint(x,z),false)
      assert.ok(Math.abs(ground(x,z)-y)<1e-6)
    }
  }
})

test('Seasonal fronds and grass stay inside their site including the gust allowance',()=>{
  for(const season of [0,1,2,3]){
    for(const [build,seed,width,depth,height] of [
      [shade,640834206,.4,.23,.35],[shade,1971116196,.4,.23,.35],
      [meadow,991068179,.44,.232,.31],[meadow,2070707908,.44,.232,.31],
      [ivy,1865080160,.65,.095,.91],[pots,2081992752,.62,.304,.68]
    ]){
      const site={...(build===ivy?masonry:slope),width,depth,height,species:0}
      const rows=mesh(build,seed,season,site)
      checkNormals(rows)
      let leaf=0
      for(const v of rows){
        if(v[8]!==M.leaf&&v[8]!==M.creeper)continue
        leaf++
        const gust=.0801*v[7]
        assert.ok(Math.abs(v[0])+gust<=width/2+.0001)
        assert.ok(v[1]+gust*.158<=height+.0001)
        if(build===ivy)assert.ok(v[2]+gust<=.0001&&v[2]-gust>=-depth-.0001)
        else assert.ok(Math.abs(v[2])+gust<=depth/2+.0001)
      }
      assert.ok(leaf)
    }
  }
})

test('Wall ferns grow out of horizontal mortar courses and skip dry masonry',()=>{
  const fern=(f,seed,c,site)=>wallFern(f,site,seed,c.season,.12,.68,site.moisture)
  const rows=mesh(fern,1865080160,2,{...masonry,moisture:1})
  checkNormals(rows)
  const base=rows.filter(v=>v[2]===0)
  assert.ok(base.length>1)
  for(const v of base){
    const course=12*(masonry.wallUV[1]+masonry.wallUV[3]*v[1])
    assert.ok(Math.abs(course-Math.round(course))<1e-5)
    assert.equal(v[7],0)
  }
  assert.equal(mesh(fern,1865080160,2,{...masonry,moisture:.1}).length,0)
})

test('Silt, weathered leaves and fibres fit either 36 mm runoff channel',()=>{
  for(const side of [-1,1])for(const seed of [1842653364,1978875156,246356924,1805633929,1442236806]){
    assert.equal(deposit(seed),'silt')
    const rows=mesh(drain,seed,3,{...slope,side})
    checkNormals(rows)
    let contact=0
    for(const v of rows){
      assert.ok(Math.abs(v[0])<=.111&&Math.abs(v[2])<=.018)
      const height=v[1]-ground(v[0],v[2])
      assert.ok(height<=.029)
      if(Math.abs(height)<1e-6)contact++
    }
    assert.ok(contact>10)
  }
})
