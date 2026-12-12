import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { calendar, weather } from '../src/climate.js'
import { arrangement, plateOffset, plateHeight } from '../src/parlor/deal.js'
import { gaiwan, lidFit } from '../src/parlor/gaiwan.js'
import { parlor, service } from '../src/parlor/index.js'
import { furnishTables } from '../src/parlor/tables.js'

const halfWidth=2.4745,depth=3.8
const signs={cards:new Map(['parlor/tiles','cq5/tea/glaze0','cq5/tea/glaze1',
  'cq5/tea/brew0','cq5/tea/brew1','cq5/tea/brew2','cq5/tea/husk'].map(k=>[k,[.23,.33,.12,.09]]))}

function vertices(w,fn){
  for(const g of w.cells.values()){
    const b=g.buffer
    for(let j=0;j<g.n;j+=stride)fn(b[j],b[j+1],b[j+2],b,j)
  }
}

function limits(w){
  let lo=Infinity,hi=-Infinity
  vertices(w,(x,y,z)=>{
    lo=Math.min(lo,y)
    hi=Math.max(hi,y)
  })
  return [lo,hi]
}

test('both tables and all eight seats have their feet on the concrete at 9 mm',()=>{
  const w=new World(2012)
  w.oriented=true
  furnishTables(w.root,halfWidth,depth)
  assert.equal(w.solids.length,10)
  const grounded=w.solids.map(()=>new Set())
  vertices(w,(x,y,z,b,j)=>{
    assert.ok(y>=.009-1e-6,'leg extends below the floor')
    if(Math.abs(y-.009)>1e-6||b[j+8]===M.concrete)return
    w.solids.forEach((o,i)=>{
      if(x>=o.x1&&x<=o.x2&&z>=o.z1&&z<=o.z2){
        const u=x-(o.x1+o.x2)*.5,v=z-(o.z1+o.z2)*.5
        grounded[i].add((u>0?1:0)+(v>0?2:0))
      }
    })
  })
  for(const corners of grounded)assert.equal(corners.size,4)
})

test('the glazed saucer sits flat and the tilted lid touches the bowl without piercing its inner wall',()=>{
  for(let j=0;j<=25;j++){
    const t=.21*j/25,fit=lidFit(t)
    let separation=Infinity
    for(let k=0;k<96;k++){
      const a=k*Math.PI/48
      const radius=Math.hypot(fit.x+46*Math.cos(a)*fit.c,46*Math.sin(a))
      const y=fit.y+46*Math.cos(a)*fit.s
      const gap=30+.54*(y-31)-radius
      assert.ok(gap>=-1e-8)
      separation=Math.min(separation,gap)
    }
    assert.ok(separation<1e-8)
  }
  for(let phase=0;phase<4;phase++){
    const w=new World(),steam=[]
    gaiwan(w.root,signs,{temp:15},727+phase,phase,phase%3,steam)
    const [min,max]=limits(w)
    assert.equal(min,0)
    assert.ok(max>.08&&max<.1)
    assert.equal(steam.length,phase===0?1:0)
    vertices(w,(x,y,z,b,j)=>{
      assert.ok(Math.hypot(x,z)<.0611)
      if(b[j+8]!==M.sticker)return
      assert.ok(b[j+6]>=.2299&&b[j+6]<=.3501&&b[j+7]>=.3299&&b[j+7]<=.4201)
    })
  }
})

// Separating axes for a pair of oriented boxes. Heights distinguish the
// two levels of the wall and the flat tiles from the standing hand.
function pieceBounds(t){
  const {p,pose}=t
  return {x:p.x,z:p.z,y:p.y,end:p.y+(pose===0?.0424:.022),
    axes:[[p.c,-p.s,.0154],[p.s,p.c,pose===0?.011:.0212]]}
}
function overlap(a,b){
  const dx=a.x-b.x,dz=a.z-b.z
  if(Math.abs(dx)>.055||Math.abs(dz)>.055||a.y>=b.end-1e-7||b.y>=a.end-1e-7)return false
  for(const [x,z] of [...a.axes,...b.axes]){
    let r=0
    for(const p of [a,b])for(const [i,j,width] of p.axes)r+=Math.abs(i*x+j*z)*width
    if(Math.abs(x*dx+z*dz)>=r-1e-7)return false
  }
  return true
}

test('108 physical tiles per table, including called sets and the raised dealing plates',()=>{
  const f=new World().root
  let calls=0
  for(const machine of [false,true])for(let day=0;day<365;day+=7){
    const seed=776203+day*73+17419*(17+day%25)+(machine?38221:0)
    const {pieces}=arrangement(f,seed,machine,day%9===0)
    assert.equal(pieces.length,108)
    const pack=Array(27).fill(0),rects=[]
    for(const tile of pieces){
      const {p,id,role}=tile
      pack[id]++
      if(role==='meld')calls++
      if(role==='wall'){
        const x=p.x*p.c-p.z*p.s,z=p.x*p.s+p.z*p.c
        assert.ok(Math.abs(x-(machine?plateOffset:0))+.0154<.253)
        assert.ok(Math.abs(z+(machine?.253:.246))+.0212<.031)
        const y=p.y-(machine?plateHeight:0)
        assert.ok(Math.abs(y)<1e-7||Math.abs(y-.022)<1e-7)
      }else assert.equal(p.y,0)
      const bounds=pieceBounds(tile)
      for(const b of rects)if(overlap(b,bounds))assert.fail('intersecting tiles on day '+day+' of '+machine)
      rects.push(bounds)
    }
    assert.deepEqual(pack,Array(27).fill(4))
  }
  assert.ok(calls>0&&calls%3===0)
})

test('service changes at the half hour, including quiet tables and tea after closing',()=>{
  const room=new World()
  parlor(room.root,halfWidth,depth)
  assert.ok(room.faces<15500)
  const make=minutes=>{
    const stock=new World(),steam=[]
    service(stock.root,halfWidth,depth,weather(calendar(11,12,minutes)),signs,steam)
    for(const g of stock.cells.values())assert.ok(g.buffer.subarray(0,g.n).every(Number.isFinite))
    assert.ok(stock.faces<11500)
    return {faces:stock.faces,steam}
  }
  const morning=make(480),game=make(1110),late=make(1330)
  assert.ok(morning.faces<game.faces&&late.faces<morning.faces)
  assert.ok(game.steam.length>=1)
  assert.equal(late.steam.length,0)
  assert.deepEqual(make(1110),game)
})
