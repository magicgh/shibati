import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { boilingWater, refreshNoodleShop } from '../src/noodleService.js'
import { noodles } from '../src/interiorNoodles.js'
import { vinegar } from '../src/noodleVinegar.js'
import { calendar, weather } from '../src/climate.js'
import { isOpen } from '../src/circuits.js'
import { tendHeat, markHeat } from '../src/routines/daily.js'
import { servicePlan } from '../src/routines/noodleRhythm.js'

const world=new World()
const pos=[-2.28026,-1.793,9.59568]
const room=world.root.child(...pos,-Math.PI/2)
world.detail(1,()=>noodles(room,4.477/2-.084,3.94-.14))
world.finish()
const location=world.timeProps.find(p=>p.kind==='noodleService')
const {half}=location
const [x,y,z]=room.at(-half+1.311,0,.846)
const eye={x:x-.68,y:y+1.58,z:z-.1}
function stockAt(minute){
  const c=weather(calendar(4,13,minute)),w=new World(),steam=[]
  const open=isOpen('noodles',c.hour)
  const plan=servicePlan(c,open)
  const q=w.root.child(...location.pos,location.angle)
  refreshNoodleShop(q,location,c,open,steam)
  markHeat(steam,0,'noodles')
  tendHeat(steam,c,0,.55)
  w.finish()
  return {steam,c,plan,groups:w.groups}
}
function motion(stock,t,camera=eye){
  const w=new World()
  boilingWater(w,stock,t,camera)
  return w.finish()
}

function verifySurfaces({groups}){
  for(const g of groups){
    const v=g.buffer
    assert.ok(v.every(Number.isFinite))
    for(let k=0;k<v.length;k+=stride){
      assert.ok(Math.abs(Math.hypot(v[k+3],v[k+4],v[k+5])-1)<.001)
      assert.notEqual(v[k+8],M.broth)
    }
  }
}

test('Handles, condiments and spoons have valid surface normals and calm oil all day',()=>{
  verifySurfaces(world)
  for(const minute of [330,480,720,960,1200,1230])verifySurfaces(stockAt(minute))
})

test('Vinegar sits on the tray, with separate body and neck papers supported by curved glass',()=>{
  const w=new World()
  vinegar(w.root,714,.755)
  w.finish()
  verifySurfaces(w)
  assert.deepEqual(w.labels.map(l=>l.key),['noodles/baoning','noodles/baoning-collar'])
  const ranges=[[.03,.109],[.14,.175]]
  const paper=[0,0]
  let min=Infinity,max=-Infinity
  for(const g of w.groups){
    const v=g.buffer
    for(let k=0;k<v.length;k+=stride){
      const h=v[k+1]
      min=Math.min(h,min);max=Math.max(h,max)
      assert.ok(Math.hypot(v[k],v[k+2])<.039)
      if(v[k+8]===M.sign){
        const index=Math.floor(v[k+6]),[lo,hi]=ranges[index]
        assert.ok(h>lo&&h<hi&&v[k+7]>0&&v[k+7]<1)
        paper[index]++
      }
    }
  }
  assert.ok(paper.every(n=>n>=80))
  assert.equal(min,0)
  assert.ok(Math.abs(max-.24)<1e-6)
})

test('The blanching bath bubbles at its real water line and the broth stays inside the other half of the pot',()=>{
  const stock=stockAt(480)
  const pots=stock.steam.filter(p=>p.heat==='pot')
  assert.equal(pots.length,2)
  assert.ok(pots.every(p=>p.weight>0))
  const left=.901+.026*stock.plan.level,right=.861+.046*stock.plan.stock
  assert.ok(Math.abs(pots[0].pos[1]-y-left-.008)<1e-6)
  assert.ok(Math.abs(pots[1].pos[1]-y-right-.008)<1e-6)
  const frames=new Set()
  for(let n=0;n<96;n++){
    const w=motion(stock,n*.1381),sides=new Set()
    assert.ok(w.faces>0&&w.faces<350)
    verifySurfaces(w)
    for(const g of w.groups){
      const v=g.buffer
      frames.add(v[2])
      for(let k=0;k<v.length;k+=stride){
        const dx=v[k]-x,dz=v[k+2]-z
        sides.add(dz<0)
        assert.ok(Math.abs(dz)>.006)
        assert.ok(Math.hypot(dx,dz)<.288)
        const lift=v[k+1]-y-(dz<0?left:right)
        assert.ok(lift>=-.00001&&lift<.012)
        assert.equal(v[k+8],M.glass)
      }
    }
    assert.equal(sides.size,2)
  }
  assert.ok(frames.size>55)
})

test('Opening, the breakfast rush and closing switch both the boil and its steam, with no distant work',()=>{
  const prep=stockAt(330),rush=stockAt(480),slow=stockAt(1200)
  const count=s=>s.steam[0].boiler.vents.length
  assert.ok(count(rush)>count(prep))
  assert.ok(count(prep)>count(slow))
  assert.equal(motion(rush,1.07,{...eye,x:x+6}).faces,0)
  for(const minute of [240,329,1230,1320]){
    const closed=stockAt(minute)
    assert.equal(closed.steam.length,0)
    assert.equal(motion(closed,1.07).faces,0)
  }
})
