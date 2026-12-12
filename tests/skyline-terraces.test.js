import assert from 'node:assert/strict'
import test from 'node:test'
import { World } from '../src/world.js'
import { distant } from '../src/horizon.js'
import { M, PI, stride } from '../src/math.js'
import { local, plan } from '../src/geography.js'
import { courtWalls } from '../src/east/courtWindows.js'
import { cityLots } from '../src/skyline/yuzhong.js'
import { visibleElevation } from '../src/skyline/section.js'

test('the stepped skyline joins the river reaches without adding collision or walk surfaces',()=>{
  const world=new World()
  world.east={}
  distant(world)
  world.finish()
  assert.equal(world.patches.length,0)
  assert.equal(world.solids.length,0)
  assert.equal(world.lamps.length,0)
  assert.equal(world.labels.filter(l=>l.key==='skyline/hillside').length,1)
  const joints=[new Map(),new Map()]
  let faces=0,limit=0,windows=0
  for(const g of world.groups){
    assert.equal(g.lod,-1)
    const v=g.buffer
    assert.equal(v.length%(4*stride),0)
    for(let j=0;j<v.length;j++)if(!Number.isFinite(v[j]))assert.fail('invalid sky vertex')
    faces+=v.length/(4*stride)
    windows+=(g.windows?.length??0)/2
    for(let j=0;j<v.length;j+=4*stride){
      if(v[j+8]!==M.river)continue
      const u0=plan(v[j],v[j+2])[0]-108
      const u2=plan(v[j+2*stride],v[j+2*stride+2])[0]-108
      const outer=Math.abs(u0+u2)>880
      for(let k=j;k<j+4*stride;k+=stride){
        const x=plan(v[k],v[k+2])[0]-108
        limit=Math.max(limit,Math.abs(x))
        if(Math.abs(Math.abs(x)-440)>.001)continue
        const edge=joints[x<0?0:1]
        // Both sides of each seam share position, height, UV and shade.
        const key=[...v.slice(k,k+3),v[k+6],v[k+7],v[k+12]].map(n=>n.toFixed(4)).join(',')
        edge.set(key,(edge.get(key)??0)|(outer?2:1))
      }
    }
  }
  assert.equal(faces,world.faces)
  assert.ok(windows>0)
  assert.ok(limit>1200)
  for(const edge of joints){
    assert.ok(edge.size>12)
    assert.ok([...edge.values()].every(mask=>mask===3),'crack between the main reach and its extension')
  }
})

test('the skyline respects rotated footprints, both approach lanes and the lower road',()=>{
  const w=new World()
  w.east={}
  const lots=cityLots(w)
  assert.equal(lots.free(-121,97,8,6,PI/4),false)
  assert.equal(lots.free(6,240,12,7,0),false)
  assert.equal(lots.free(...local(-52,381),4,3,0),false)
  assert.ok(lots.free(101,70,28,6,PI/4))
  assert.equal(lots.free(109,62,7,4,0),false)
  assert.ok(lots.free(109,78,7,4,0))
  const p=w.root.child(-136,0,109,PI/2)
  assert.ok(visibleElevation(p),'this return faces the eastern branch')
  delete w.east
  assert.equal(visibleElevation(p),false)
})

test('through a near court sash the pane sits behind an opening in the wall',()=>{
  const w=new World()
  w.patch(-4,4,-4,-1,0)
  w.window=27
  const plot={width:6,depth:7,storeys:2,level:2.83,seed:54815}
  courtWalls(w.root,plot,5.81,-1.91,M.brick,0x825942,0x574639,true)
  assert.equal(w.window,27)
  w.finish()
  const x=1.5,y=1.48
  let glass=false,pier=false
  for(const g of w.groups){
    const v=g.buffer
    for(let i=0;i<v.length;i+=stride*4){
      const [x0,y0,z0]=v.slice(i,i+3)
      const [x1,y1,z1]=v.slice(i+2*stride,i+2*stride+3)
      if(z0!==z1||y<y0||y>y1)continue
      if(v[i+8]===M.brick&&z0===0){
        if(x0<=0&&x1>=0)pier=true
        assert.ok(x<x0||x>x1,'solid brick behind the sash')
      }
      if(x>x0&&x<x1&&z0>.19&&z0<.7&&[M.glass,M.night,M.render].includes(v[i+8]))glass=true
    }
  }
  assert.ok(pier&&glass)
})
