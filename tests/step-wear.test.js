import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, rng } from '../src/math.js'
import { carve, scars } from '../src/stoneCarving.js'

// Inspect the two triangles of each indexed quad before vertex packing.
// The diagonals must cover the original patch exactly once, even on a
// narrow piece of paving with a worn, sloping front edge.
function surface(seed,{vertical=false,repair=false,fault=false,flat=false}={}){
  const r=rng(seed),width=flat?.151:r(.078,.47)
  const h=flat?.308:vertical?.122:r(.115,.72)
  const end=flat?h:vertical?r(.112,.13):r(.54,1.48)*h
  const corners=vertical?
    [[0,0,0],[width,0,-.018],[width,h,.001],[0,end,.002]]:
    [[0,0,0],[width,0,0],[width,flat?0:-.024,h],[0,flat?0:-.007,end]]
  const w=new World(),faces=[]
  w.emit=(a,b,c,d,mat,color,light,uv,normals)=>{
    faces.push({vertices:[a,b,c,d],normals,uv,light,mat})
  }
  carve(w.root,corners,0x7b776b,[1,1,1,1],[.04,.07,.26,.61],r,fault,vertical,repair)
  return {faces,area:width*(h+end)*.5}
}

test('the projected wear mesh has no inverted faces or gaps in skewed stone',()=>{
  for(let seed=0;seed<768;seed++){
    const vertical=!!(seed&1),repair=seed%7===1,fault=seed%5===0
    const {faces,area}=surface(9137*seed,{vertical,repair,fault})
    const t=vertical?1:2,axis=3-t
    let covered=0
    for(const {vertices:[a,b,c,d],normals,uv,light,mat} of faces){
      for(const [p,q] of [[b,c],[c,d]]){
        const signed=(p[0]-a[0])*(q[t]-a[t])-(q[0]-a[0])*(p[t]-a[t])
        assert.ok(signed>0)
        covered+=signed*.5
      }
      for(const n of normals){
        assert.ok(Math.abs(1-Math.hypot(...n))<1e-8)
        assert.ok(vertical?n[axis]<0:n[axis]>0)
      }
      assert.equal(uv.length,8)
      assert.ok(uv.every(Number.isFinite))
      assert.ok(light.every(v=>v>0&&v<1.4))
      assert.ok(mat===M.stone||repair&&mat===M.concrete)
    }
    assert.ok(Math.abs(covered-area)<1e-10)
    assert.ok(faces.length<=22)
  }
})

test('the worn tread shares normals and grain and leaves the joint perimeter intact',()=>{
  const {faces}=surface(9339,{flat:true})
  const vertices=new Map(),sides=new Map()
  for(const {vertices:pts,normals,light,uv} of faces){
    for(let i=0;i<4;i++){
      const key=pts[i].join(','),next=pts[(i+1)%4].join(',')
      const data=[...normals[i],light[i],uv[i*2],uv[i*2+1]]
      if(vertices.has(key))assert.deepEqual(vertices.get(key),data)
      vertices.set(key,data)
      const edge=[key,next].sort().join('/')
      sides.set(edge,(sides.get(edge)||0)+1)
    }
  }
  const counts=[...sides.values()]
  assert.ok(counts.every(n=>n===1||n===2))
  assert.equal(counts.filter(v=>v===1).length,4)
  const points=[...vertices.keys()].map(v=>v.split(',').map(Number))
  const depth=-Math.min(...points.map(p=>p[1]))
  assert.ok(depth>.005&&depth<=.036)
  assert.ok([...vertices.values()].some(data=>data[3]>1.04))
})

test('grit-filled fractures return to the parent surface at each joint',()=>{
  const {faces}=surface(19326,{flat:true,fault:true})
  for(const {vertices} of faces)for(const [,y,z] of vertices){
    if(z===0||z===.308)assert.equal(y,0)
    assert.ok(y>=-.015)
  }
})

test('broad broken nosings retain real depth without spike-like notches',()=>{
  const r=rng(762342)
  let wide=0
  for(let i=0;i<360;i++){
    const edge=scars(0,1.84,.35,r,true)
    const xs=[0,...edge.stations.sort((a,b)=>a-b),1.84]
    const z=xs.map(x=>edge.depth(x))
    if(Math.max(...z)>.085)wide++
    for(let j=1;j<xs.length;j++){
      assert.ok(Math.abs(z[j]-z[j-1])<1.8*(xs[j]-xs[j-1])+1e-10)
    }
  }
  assert.ok(wide>65)
})
