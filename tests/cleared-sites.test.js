import test from 'node:test'
import assert from 'node:assert/strict'
import {siteKey,mappedWorld,clearSite} from '../src/live/sites.js'
import {demolition,visibleSites,selectSite} from '../src/session/sites.js'
import {project,restore} from '../src/session/history.js'
import {district} from '../src/district.js'
import {World} from '../src/world.js'
import {Walker} from '../src/nav.js'
import {polygon} from '../src/terrain.js'
import {cartography} from '../src/cartography.js'

const eye={x:0,y:1.58,z:0,yaw:0,pitch:0}
const id=b=>siteKey(...b.door)

test('direct whole-building commands exclude subparts, added models and compound edits',()=>{
  for(const text of ['把面前这栋楼拆掉','拆除这座建筑物','请移除这栋房屋','拆掉我眼前的房子',
    'Remove the building in front of me','Tear down this house','Demolish this building.']){
    assert.equal(demolition(text)?.side,0,text)
  }
  assert.equal(demolition('拆掉右手边这栋楼').side,1)
  assert.equal(demolition('remove the house on my left').side,-1)
  assert.equal(demolition('把小面馆拆了').room,'noodles')
  assert.equal(demolition('Remove the hotpot restaurant').room,'hotpot')
  for(const text of ['移除楼房的招牌','拆掉门','不要移除这栋楼','删除刚才新加的房子','拆掉建筑再种一棵树',
    'Remove the sign on the building','remove the new building','do not remove the building','tear down all buildings']){
    assert.equal(demolition(text),null,text)
  }
})

test('aim intersects the oriented footprint rather than a distant entrance or an empty AABB corner',()=>{
  const w=new World()
  const plot=(x,y,z,angle=0,width=2,d=2)=>{
    const f=w.root.child(x,y,z,angle)
    return {...polygon(f.footprint(0,d/2,width,d)),door:[x,y,z,angle],levels:2}
  }
  const near=plot(0,0,4),far=plot(0,0,10),left=plot(-3,0,2),right=plot(3,0,2)
  w.mapBlocks=[far,plot(0,6,1),plot(0,0,-5),left,right,near]
  const target=prompt=>selectSite(w,eye,new Set(),demolition(prompt))
  assert.equal(target('拆掉眼前这栋楼'),id(near))
  assert.equal(target('移除左边的建筑'),id(left))
  assert.equal(target('remove the house to the right'),id(right))
  assert.equal(visibleSites(w,eye,new Set([id(near)]))[0].id,id(far))
  const tilted=plot(3,0,4,Math.PI/4,.8,5)
  w.mapBlocks=[tilted]
  assert.equal(target('拆掉面前的楼'),null)
  assert.equal(visibleSites(w,{...eye,yaw:Math.atan2(3,4)})[0].id,id(tilted))
})

test('clearing and undo are local session operations that leave code edits intact',()=>{
  const base={'src/additions.js':'export function additions(){}','src/house.js':'const paint = 7'}
  const first={view:eye,patches:[{path:'src/house.js',before:'7',after:'12'}]}
  const scenes=[first,...['20/-565/5','42/7/3'].map(vacancy=>({vacancy,view:eye,patches:[]}))]
  const saved=restore(JSON.parse(JSON.stringify({changes:scenes})))
  const full=project(base,saved),undo=project(base,saved.slice(0,-1))
  assert.deepEqual([...full.vacancies],['20/-565/5','42/7/3'])
  assert.deepEqual([...undo.vacancies],['20/-565/5'])
  assert.equal(undo.edits['src/house.js'],'const paint = 12')
  assert.deepEqual(full.edits,undo.edits)
  assert.throws(()=>project(base,[...saved,saved.at(-1)]),/patch/)
  assert.throws(()=>project(base,[{...first,vacancy:'some code'}]),/patch/)
})

test('a steep or unsupported site keeps a front guard instead of creating an unsafe shortcut',()=>{
  const w=new World(),f=w.root.child(5,1,3,.7)
  w.vacancies=new Set(['5000/1000/3000']);w.cleared=new Map()
  assert.equal(clearSite(f,4,3),true)
  assert.equal(w.patches.length,0)
  assert.equal(w.solids.length,4)
  assert.ok(w.solids.every(s=>s.planes.length===4))
})

test('removing all six furnished rooms and a sloping-lane house leaves neighbouring parcels unchanged',()=>{
  const w=district()
  const roomLots=w.mapBlocks.filter(b=>b.room)
  assert.equal(roomLots.length,6)
  const east=w.mapBlocks.find(b=>b.door[0]<-40&&Math.abs(Math.sin(b.door[3]*2))>.08)
  assert.ok(east)
  const omitted=new Set([...roomLots,east].map(id))
  const map=mappedWorld(w,omitted),q=district(2012,null,omitted),nav=new Walker(q)
  assert.equal(w.interiors.length,6)
  assert.equal(map.interiors.length,0)
  assert.equal(q.interiors.length,0)
  assert.deepEqual(new Set(q.cleared.keys()),omitted)
  assert.deepEqual(q.mapBlocks.map(id),map.mapBlocks.map(id))
  assert.equal(q.mapBlocks.length,w.mapBlocks.length-omitted.size)
  assert.equal(cartography(map).rooms,'')
  assert.equal(nav.door,undefined)
  const cat=w.animals.find(a=>a.cat),moved=q.animals.find(a=>a.cat)
  assert.equal(w.catPerch.seat,true)
  assert.equal(q.catPerch.seat,false)
  assert.ok(nav.valid(cat.x,cat.z),'the old stool must leave no collision')
  assert.ok(!nav.valid(moved.x,moved.z))
  assert.ok(Math.abs(moved.y-q.landings[1].y-.854)<1e-6)
  assert.ok(Math.hypot(moved.x-cat.x,moved.z-cat.z)>3)
  for(const b of roomLots){
    const f=q.root.child(...b.door)
    for(let j=-7;j<=34;j++){
      const [x,y,z]=f.at(0,0,j*.1)
      assert.ok(nav.valid(x,z),b.room+' '+j)
      assert.equal(nav.height(x,z),y)
    }
  }
  assert.equal(q.timeProps.some(p=>['hotpotTable','noodleService','parlorService','provisionService'].includes(p.kind)),false)
  assert.ok(q.groups.every(g=>g.buffer.every(Number.isFinite)))
})
