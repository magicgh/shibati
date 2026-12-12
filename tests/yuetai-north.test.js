import test from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { northRow, courseHeights } from '../src/quarters/yuetai/north.js'
import yuetai, { size } from '../src/quarters/yuetai.js'

const span=size[1]-.62-1.95
const wall=-size[0]/2+.6
const rows=Array.from({length:4},(_,i)=>northRow(span,i))
const w=new World()
w.east={}
yuetai(w.root)
const north=[]
for(const {buffer:v} of w.finish().groups){
  for(let k=0;k<v.length;k+=4*stride){
    const p=[0,1,2,3].map(i=>k+i*stride)
    if(!p.every(i=>v[i]<wall+.18&&v[i+2]>=0&&v[i+2]<=span))continue
    const u=p.map(i=>span/2-v[i+2]),y=p.map(i=>v[i+1]),d=p.map(i=>v[i]-wall)
    north.push({m:v[k+8],l:Math.min(...u),r:Math.max(...u),b:Math.min(...y),
      t:Math.max(...y),back:Math.max(...d),front:Math.min(...d)})
  }
}
const close=(a,b)=>Math.abs(a-b)<.0001

test('Yuetaiba 24 places each visible aperture in its own measured image interval',()=>{
  let covered=0
  for(const [j,{sill,head,cells}] of rows.entries()){
    for(const [i,cell] of cells.entries()){
      if(!cell){
        assert.deepEqual([j,i],[3,2])
        assert.ok(north.some(p=>close(p.back,.159)&&close(p.b,sill)&&
          close(p.r-p.l,1.4307494)&&close((p.l+p.r)/2,1.25787)))
        continue
      }
      const l=cell.x-cell.w/2,r=cell.x+cell.w/2
      const glass=north.find(p=>p.m===M.glass&&close(p.back,.159)&&
        close(p.l,l)&&close(p.r,r)&&close(p.b,sill)&&close(p.t,head))
      const lamp=north.find(p=>p.m===M.night&&close(p.back,.159)&&
        close(p.l,l)&&close(p.r,r)&&close(p.b,sill)&&close(p.t,head))
      assert.ok(glass||lamp,'missing reveal at '+[j,i])
      assert.ok(!north.some(p=>(p.m===M.block||p.m===M.brick)&&close(p.front,0)&&
        p.r>l+.0001&&p.l<r-.0001&&p.t>sill+.0001&&p.b<head-.0001))
      covered++
    }
  }
  assert.equal(covered,15)
})

test('north wall bands, suspended rail and lower rain hood follow the correct storeys',()=>{
  const bands=north.filter(p=>close(p.front,0)&&close(p.back,0)&&(p.m===M.brick||p.m===M.block))
  for(const h of courseHeights){
    assert.ok(bands.some(p=>close(p.b,h))&&bands.some(p=>close(p.t,h)))
  }
  const [x,y,z]=w.east.homeLines[2].pos
  assert.ok(x<wall&&close(y,rows[1].sill+.063)&&close(z,span/2-rows[1].cells[1].x))
  const hood=north.filter(p=>p.m===M.cloth&&p.front<-.32&&p.t<rows[1].sill&&p.t>rows[0].head-.33)
  assert.ok(hood.length>=13)
  assert.ok(hood.every(p=>p.r<rows[0].cells[1].x-1))
})
