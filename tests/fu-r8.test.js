import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { blessing } from '../src/fortune.js'
import { M, stride } from '../src/math.js'

// Read the vertices back through the same transform used by angled doors.
function print(heading,boards){
  const w=new World(),f=w.root.child(10,-12,116,heading)
  boards(f)
  const before=w.faces
  blessing(f,0,1.48,0,.4,2)
  assert.equal(w.labels.length,1)
  assert.equal(w.labels[0].label,'福')
  assert.ok(w.faces-before<=80)
  const points=new Map()
  for(const {buffer:v} of w.finish().groups){
    for(let k=0;k<v.length;k+=stride){
      if(v[k+8]!==M.sticker)continue
      assert.ok(v[k+3]*f.s+v[k+5]*f.c<-.75,'paper must face the lane')
      const u=v[k+6],t=v[k+7],key=[u,t].join()
      assert.ok(u>0&&u<1&&t>0&&t<1)
      const x=v[k]-f.x,z=v[k+2]-f.z
      const p={x:x*f.c-z*f.s,y:v[k+1]-f.y-1.48,z:x*f.s+z*f.c,u,t,shade:v[k+12]}
      if(points.has(key))assert.deepEqual(p,points.get(key),'adjacent facets must meet')
      points.set(key,p)
    }
  }
  assert.ok(points.size>12)
  return [...points.values()]
}

test('door blessings are diamond shaped and conform to recessed panels at any heading',()=>{
  for(const depth of [.0005,.001,.019,.056])for(const angle of [-Math.PI/2,.1582,1.57,Math.PI]){
    const paper=print(angle,f=>{
      f.panel(0,1.2,depth+.013,.9,2.4,M.wood,0x413327)
      f.panel(0,1.2,depth,.66,2.4,M.plank,0x61523b)
    })
    for(const {x,y,z,u,t} of paper){
      assert.ok(depth-z>.0008&&depth-z<.012)
      assert.ok(Math.abs(x-.2*(u-t))<.014)
      assert.ok(Math.abs(y-.2*(u+t-1))<.014)
    }
    const [bottom]=paper.filter(p=>p.u<.01&&p.t<.01)
    assert.ok(depth-bottom.z>.003,'the bottom tip curls away from the door')
  }
})

test('paper bridges a shutter seam without clipping the high board or its splinter',()=>{
  const paper=print(-1.17,f=>{
    f.panel(-.151,1.2,.049,.297,2.4,M.wood,0x653123)
    f.panel(.151,1.2,.062,.297,2.4,M.wood,0x62482a)
    f.face([-.034,1.4,.045],[-.027,1.32,.045],[-.022,1.45,.045],[-.027,1.49,.045],M.wood,0x956638)
  })
  for(const {x,z} of paper){
    assert.ok(z<=(x<0?.049:.062))
    if(x<-.11)assert.ok(z>.04)
    if(x>.13)assert.ok(z>.053)
  }
  assert.ok(paper.some(({x,y,z})=>Math.abs(x)+Math.abs(y)<.002&&z<.045))
})

test('the neighborhood reuses its paper atlas without changing other street details',()=>{
  const w=new World(2012),reference=new World(2012)
  for(let i=0;i<36;i++)blessing(w.root,i,1.48,0,.4,i%3)
  assert.equal(w.random(),reference.random())
  assert.equal(w.solids.length,0)
  // Six designs, each new, faded or torn, are shared by every door.
  assert.ok(w.labels.length>=6&&w.labels.length<=18)
  assert.equal(new Set(w.labels.map(t=>t.key)).size,w.labels.length)
  assert.ok(w.labels.some(t=>t.torn)&&w.labels.some(t=>t.age===0))
  for(const tile of w.labels){
    assert.equal(tile.kind,'vector')
    assert.equal(typeof tile.paint,'function')
  }
})
