import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pantryArt } from '../src/brands/pantry.js'
import { cases, backs } from '../src/pantryArt/cartons.js'
import { colorOf, ink, registerArt } from '../src/provisionArt.js'
import { M } from '../src/math.js'
import { World } from '../src/world.js'

// These are the product keys already used by shop counters, tall shelves,
// return faces, seasonal stock and the household aisle.
const retail='pickles sugar biscuits sesame jasmine tea vinegar broad chilli orange lemonade beer clear lightSpirit riceWine sesameOil chiliOil spirit water powder malt soap herb tooth shampoo suds coil cooling haw moon'.split(' ')
const plates=new Map()
function record(id,name,width,height,bg,fg,paint){
  assert.ok(!plates.has(id),'Duplicate print '+id)
  plates.set(id,{paint,name,bg,width,height})
}
pantryArt(record)
cases(record)
backs(record)

test('All retail fronts, collars and shipping cases have separate press artwork',()=>{
  const labels=new Set()
  for(const id of [...retail,'broadBack','coolingMark','bathInfo','conditioner','spiritMark','sauceMark','oilInfo','drinkInfo','wineInfo']){
    const spec=plates.get(id)
    assert.ok(spec,id)
    assert.equal(colorOf(id),spec.bg)
    assert.ok(!labels.has(spec.paint),id+' shares a generic front')
    labels.add(spec.paint)
  }
  assert.equal(plates.get('lightMark').name,'几江牌')
  assert.equal(plates.get('spiritMark').name,'诗仙太白')
  assert.equal(plates.get('vinegar').name,'保宁醋')
  assert.equal(plates.get('broad').name,'鹃城牌郫县豆瓣')
  assert.equal(plates.get('broadBack').name,'鹃城牌')
  const cases=new Set(Array.from({length:6},(_,i)=>plates.get('carton'+i)?.name))
  assert.equal(cases.size,6)
  assert.ok(!cases.has(undefined))
})

test('The shop atlas budget including gutters is no larger than the old 66-card array',()=>{
  const world=new World()
  registerArt(world.root)
  registerArt(world.root)
  const byKey=new Map(world.labels.map((c,i)=>[c.key,i]))
  assert.equal(byKey.size,world.labels.length)
  const used=world.labels.reduce((sum,c)=>sum+(c.widthPx+12)*(c.heightPx+12),0)
  assert.ok(used<=1884682,'guarded area '+used)
  for(const [id,{width,height,name}] of plates){
    const number=byKey.get('provisions/'+id)
    const card=world.labels[number]
    assert.equal(card.widthPx,width)
    assert.equal(card.heightPx,height)
    assert.equal(card.label,name)
    const [mat,,[u,v,du,dv]]=ink(world.root,id)
    assert.equal(mat,M.sign)
    assert.equal(Math.floor(u),number)
    assert.ok(u+du<number+1&&v+dv<1)
  }
})

// Exercise every generated sleeve in Node, without a GPU, an installed
// Chinese font or a snapshot binary. Verify both transform balance and
// stable drawing order when a tab reloads the same source.
function imprint(card){
  const trace=[]
  let depth=0
  const op=(...coords)=>{
    for(const c of coords)assert.ok(Number.isFinite(c),card.key)
    trace.push(...coords)
  }
  const gradient=()=>({addColorStop(t,c){op(t);trace.push(c)}})
  const ctx={
    save(){depth++},restore(){assert.ok(depth>0);depth--},
    beginPath(){},scale:op,translate:op,rotate:op,transform:op,ellipse:op,
    fill(p){if(p)trace.push(p.path)},stroke(p){trace.push(p.path)},
    fillRect:op,measureText(t){return {width:100*t.length}},
    fillText(t,x,y){trace.push(t);op(x,y)},strokeText(t,x,y){trace.push(t);op(x,y)},
    createLinearGradient:gradient,createRadialGradient:gradient
  }
  card.paint(ctx,card.widthPx,card.heightPx)
  assert.equal(depth,0,card.key)
  return trace
}

test('Press separations are finite and reproducible at their real tile sizes',t=>{
  const old=globalThis.Path2D
  globalThis.Path2D=class{
    constructor(path){
      assert.doesNotMatch(path,/NaN|undefined|Infinity/)
      this.path=path
    }
  }
  t.after(()=>{if(old)globalThis.Path2D=old;else delete globalThis.Path2D})
  const world=new World()
  registerArt(world.root)
  for(const card of world.labels){
    if(!plates.has(card.key.split('/')[1]))continue
    assert.deepEqual(imprint(card),imprint(card),card.key)
  }
})
