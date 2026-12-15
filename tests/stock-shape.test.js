import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { registerArt } from '../src/provisionArt.js'
import { softDrink, jar, tin, carton, shippingBox } from '../src/provisionStock.js'
import { supplies } from '../src/interiorSupplies.js'

// Read the actual world vertices, including the UV encoding used before
// atlas packing, so this also exercises the stock/print contract.
function fixture(){
  const w=new World()
  registerArt(w.root)
  const f=w.root.child(2,0,2)
  return (draw,lod=2)=>{
    const offsets=new Map([...w.cells].map(([id,g])=>[id,g.n]))
    w.detail(lod,()=>draw(f))
    let y0=Infinity,y1=-Infinity,radius=0,x0=Infinity,x1=-Infinity
    const labels=new Map()
    for(const [id,g] of w.cells){
      const b=g.buffer
      for(let i=offsets.get(id)??0;i<g.n;i+=stride){
        const x=b[i]-f.x,y=b[i+1],z=b[i+2]-f.z
        x0=Math.min(x0,x)
        x1=Math.max(x1,x)
        y0=Math.min(y0,y)
        y1=Math.max(y1,y)
        radius=Math.max(radius,Math.hypot(x,z))
        assert.ok(Math.abs(Math.hypot(b[i+3],b[i+4],b[i+5])-1)<.0001)
        assert.ok(Number.isFinite(b[i+6]+b[i+7]+b[i+12]))
        if(b[i+8]!==M.sign)continue
        const tile=Math.floor(b[i+6]),name=w.labels[tile].key.split('/').pop()
        const u=b[i+6]-tile,v=b[i+7]
        const span=labels.get(name)??[1,1,0,0]
        labels.set(name,[Math.min(span[0],u),Math.min(span[1],v),Math.max(span[2],u),Math.max(span[3],v)])
      }
    }
    return {y0,y1,x0,x1,radius,labels}
  }
}

const groups=[
  [softDrink,'vinegar spirit lightSpirit riceWine beer sesameOil chiliOil water shampoo conditioner cooling clear orange lemonade'],
  [jar,'broad chilli pickles'],
  [tin,'malt tea jasmine powder']
]
for(const lod of [1,2])test('stock fits the shelf with complete printed arcs at detail '+lod,()=>{
  const read=fixture()
  for(const [fn,keys] of groups){
    for(const id of keys.split(' ')){
      const s=read(f=>{
        if(fn===softDrink)fn(f,0,.31,0,id,.35,.285,.037)
        else fn(f,0,.31,0,id)
      },lod)
      assert.ok(Math.abs(s.y0-.31)<.00001,id+' heel')
      assert.ok(s.y1<.31+(fn===softDrink?.2851:fn===jar?.1681:.1571),id+' height')
      assert.ok(s.radius<(fn===softDrink?.038:fn===jar?.068:.059),id+' width')
      assert.ok(s.labels.has(id),id+' front')
      for(const [label,[u,v,r,t]] of s.labels){
        assert.ok(u<.002&&v<.002&&r>.998&&t>.998,id+' incomplete print '+label)
      }
    }
  }
})

test('local sauce labels, neck seals and toiletries have their own artwork',()=>{
  const read=fixture()
  for(const [id,marks] of [
    ['vinegar',['sauceMark','oilInfo']],['broad',['broadBack']],
    ['lightSpirit',['lightMark','wineInfo']],['spirit',['spiritMark','wineInfo']],
    ['cooling',['coolingMark','bathInfo']],['beer',['beerMark','wineInfo']]
  ]){
    const {labels}=read(f=>(id==='broad'?jar:softDrink)(f,0,0,0,id))
    for(const mark of marks)assert.ok(labels.has(mark),id+' missing '+mark)
  }
  const shelf=[.53,.634,.738,.842].map(x=>read(f=>softDrink(f,x,1.348,0,'shampoo')).labels)
  assert.ok(shelf.every((labels,i)=>labels.has(i%2?'conditioner':'shampoo')))
})

test('stacks sit on the recessed lid or the top of the wrapper',()=>{
  const read=fixture()
  const jarAt=y=>read(f=>jar(f,0,y,0,'chilli',.17,.063,.164))
  const a=jarAt(.973),b=jarAt(1.138)
  assert.ok(Math.abs(b.y0-a.y1+.106*.004)<.00001)
  for(const [id,w,h,d] of [['soap',.167,.073,.19],['tooth',.27,.059,.128],['herb',.27,.059,.128]]){
    const boxAt=y=>read(f=>carton(f,0,y,0,w,h,d,id))
    assert.ok(Math.abs(boxAt(0).y1-boxAt(h).y0)<.00001,id)
  }
})

test('reused cases avoid the household shelf divider and vary by bay',()=>{
  const read=fixture()
  const boxes=[-.594,0,.594].map((x,i)=>read(f=>shippingBox(f,x,.132,.001,.544,.342,.358,2,.061*Math.sin(i*4))))
  const [l,m,r]=boxes
  assert.ok(l.x1<m.x0&&m.x1<.117-.027/2&&r.x0>.117+.027/2)
  const ids=boxes.flatMap(s=>[...s.labels.keys()].filter(k=>k.startsWith('carton')))
  assert.equal(new Set(ids).size,3)
})

test('stock assigned to actual shop shelves uses all the case and bottle variants',()=>{
  const w=new World()
  w.timeProps=[]
  w.detail(1,()=>supplies(w.root,2.566,4))
  w.finish()
  const keys=new Set()
  for(const {buffer:b} of w.groups){
    for(let i=0;i<b.length;i+=stride){
      if(b[i+8]===M.sign)keys.add(w.labels[Math.floor(b[i+6])]?.key)
    }
  }
  for(const id of ['broadBack','broad','vinegar','sauceMark','lightMark','spiritMark',
    'shampoo','conditioner','cooling','coolingMark','carton0','carton1','carton2','carton3','carton4','carton5']){
    assert.ok(keys.has('provisions/'+id),id+' absent from the shop')
  }
})
