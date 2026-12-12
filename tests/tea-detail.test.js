import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { Walker } from '../src/nav.js'
import { M, stride } from '../src/math.js'
import { isOpen } from '../src/circuits.js'
import { tea, teaRoutine } from '../src/interiorTea.js'
import { teaDay, infusion } from '../src/routines/teaDay.js'
import { porcelain, lid, wetRadius } from '../src/teaRoom/porcelain.js'

const room={width:4.909,depth:3.8}
const atlas={cards:{get:()=>[.2,.25,.13,.12]}}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} expected ${b}`)

function inspect(w,visit){
  for(const {buffer,n} of w.cells.values()){
    for(let i=0;i<n;i+=stride){
      for(let k=i;k<i+stride;k++)if(!Number.isFinite(buffer[k]))assert.fail('Invalid tea mesh vertex')
      if(visit)visit(buffer[i],buffer[i+1],buffer[i+2],buffer[i+8])
    }
  }
}

test('Tea room can be walked between entrance, tea tables and stove',()=>{
  const w=new World(),a=room.width/2
  w.patch(-a,a,-.1,room.depth,0)
  w.detail(1,()=>tea(w.root,a,room.depth))
  inspect(w)
  const walker=new Walker(w)
  for(let i=3;i<=35;i++)assert.ok(walker.valid(0,i/10))
  for(const [x,z] of [[.921,2.671],[-.841,1.12],[.858,1.32],[-.98,2.71]])assert.ok(walker.valid(x,z))
  for(const [x,z] of [[-1.57,1.133],[1.57,1.446],[1.53,.852],[1.474,3.398]])assert.ok(!walker.valid(x,z))
  const labels=w.labels.filter(s=>s.key?.endsWith('铁皮'))
  assert.equal(new Set(labels.map(t=>t.key)).size,3)
  assert.ok(labels.every(t=>typeof t.paint==='function'))
  assert.ok(w.faces<14000)
})

test('The kettle vent follows the moving spout and only fresh open bowls steam',()=>{
  for(let slot=0;slot<48;slot++){
    const c={index:172,month:5,hour:slot/2,rain:.44}
    const open=isOpen('tea',c.hour),plan=teaDay(c,open)
    const w=new World(),steam=[]
    teaRoutine(w.root,room,c,open,steam,slot%2?undefined:atlas)
    inspect(w)
    assert.ok(w.faces<12000)
    const kettle=steam.filter(s=>s.heat==='kettle')
    assert.equal(kettle.length,open&&slot<43?1:0)
    if(kettle.length){
      const [x,y,z]=kettle[0].pos
      close(x,room.width/2-.98-.412+.756*Math.cos(plan.kettle))
      close(y,1.33)
      close(z,room.depth-.402-.756*Math.sin(plan.kettle))
    }
    const fresh=[...plan.left,...plan.right,...plan.bench].filter(c=>c?.off&&c.fresh)
    assert.equal(steam.filter(s=>s.heat==='bowl').length,fresh.length)
    if(!open)assert.equal(steam.length,0)
  }
})

test('A gaiwan rests on the table and its changing fill meets the tapered wall',()=>{
  for(let i=0;i<12;i++){
    const cup={glaze:i%3,tea:i%3,yaw:.21,level:.06+.08*i,seed:129+i,
      off:true,age:i,stale:i===0,phase:i%4,fresh:i===11}
    for(const build of [porcelain,lid]){
      const w=new World()
      build(w.root,cup,atlas)
      let floor=Infinity
      inspect(w,(x,y,z)=>{floor=Math.min(floor,y)})
      close(floor,0)
    }
    const w=new World(),surface=.022+.048*cup.level
    infusion(w.root,cup,[],atlas)
    let edge=0
    inspect(w,(x,y,z,m)=>{
      if(m===M.sticker){
        close(y,surface)
        edge=Math.max(edge,Math.hypot(x,z))
      }
      assert.ok(Math.hypot(x,z)<=wetRadius(y)+.0005)
    })
    close(edge,wetRadius(surface))
  }
})
