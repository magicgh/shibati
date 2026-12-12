import test from 'node:test'
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { district } from '../src/district.js'
import { Walker } from '../src/nav.js'
import { World } from '../src/world.js'
import { basins } from '../src/runoff.js'
import { M, stride } from '../src/math.js'
import { eastRoutine } from '../src/east/routine.js'

const world=district()
const net=world.east
const {stations:s,links,house24:q}=net
const point=a=>[a.x,a.z]
const distance=(p,t)=>Math.hypot(p.x-t[0],p.z-t[1])
const local=(a,x,z)=>[
  a.x+x*Math.cos(a.angle)+z*Math.sin(a.angle),
  a.z-x*Math.sin(a.angle)+z*Math.cos(a.angle)
]

test('the three old landings meet the new lanes at their real outer edges',()=>{
  const nav=new Walker(world)
  for(const [lane,i,key] of [['善果巷',5,'north'],['善果巷',7,'middle'],['水沟巷',9,'south']]){
    const old=world.loops.find(l=>l.name===lane).flats.find(f=>f.i===i)
    const p=s[key]
    assert.ok(Math.abs(old.x1-p.x)<.0001&&Math.abs(old.z-p.z)<.0001)
    for(let n=-11;n<=11;n++){
      const x=old.x1+n*.059
      assert.ok(nav.valid(x,old.z))
      assert.ok(Math.abs(nav.height(x,old.z)-old.y)<1e-5)
    }
  }
  const length=links.reduce((d,l)=>d+distance(s[l.a],point(s[l.b])),0)
  assert.ok(length>600)
  assert.ok(links.length>=Object.keys(s).length+3)
  assert.ok(links.reduce((sum,l)=>sum+l.count,0)>=210)
})

test('walk out from Shanguo along all links and back, including the three thresholds',()=>{
  const start=s.north
  const nav=new Walker(world,{x:start.x+.58,z:start.z,yaw:0,pitch:0})
  function advance(target){
    const limit=Math.ceil((distance(nav,target)+2)*41)
    for(let i=0;;i++){
      const d=distance(nav,target)
      if(d<.073)break
      assert.ok(i<limit,'Blocked going to '+target+' from '+point(nav))
      const y=nav.pose().y
      nav.update(1/60,(target[0]-nav.x)/d,(target[1]-nav.z)/d)
      assert.ok(nav.valid(nav.x,nav.z))
      assert.ok(Math.abs(nav.pose().y-y)<.068)
    }
  }
  const extra={
    yard35:[local(s.yard35.lot,0,-1.22)],
    yard44:[local(s.yard44.lot,-.67,-1.09)],
    nw:[local(q,.43,-1.21)]
  }
  const visited=new Set(),walked=new Set()
  function explore(id){
    visited.add(id)
    if(extra[id]){
      for(const stop of extra[id])advance(stop)
      advance(point(s[id]))
      delete extra[id]
    }
    for(const l of links){
      if(walked.has(l.id)||id!==l.a&&id!==l.b)continue
      walked.add(l.id)
      const to=id===l.a?l.b:l.a
      advance(point(s[to]))
      explore(to)
      advance(point(s[id]))
    }
  }
  advance(point(start))
  explore(start.id)
  advance([start.x+.55,start.z])
  assert.equal(walked.size,links.length)
  assert.equal(visited.size,Object.keys(s).length)
  assert.deepEqual(extra,{})
  assert.equal(net.figs.filter(([x,,z])=>distance(s.yard44,[x,z])<6).length,3)
})

test('both sides of each flight are clear and all cross-street lines stay overhead',()=>{
  const nav=new Walker(world)
  for(const l of links){
    const a=s[l.a],b=s[l.b],length=distance(a,point(b)),n=Math.ceil(length/.071)
    for(let j=1;j<n;j++)for(const side of [-1,1]){
      const t=j/n,k=side*Math.min(.45,.074*j,.074*(n-j))/length
      const x=a.x+(b.x-a.x)*t+(b.z-a.z)*k,z=a.z+(b.z-a.z)*t-(b.x-a.x)*k
      assert.ok(nav.valid(x,z),'Narrow at '+l.a+' to '+l.b)
    }
  }
  assert.ok(net.crossings.length>24)
  for(const {a,b,drop} of net.crossings){
    for(let j=0;j<=45;j++){
      const t=j/45
      const x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t
      const y=a[1]+(b[1]-a[1])*t-4*t*(1-t)*drop
      assert.ok(y-nav.height(x,z,true)>2.28)
    }
  }
})

test('the irregular stone surface holds rain and each fitted cover sits above its bed',()=>{
  const box={x0:-184,z0:46,w:176,h:112}
  const width=1232,height=784
  const cells=basins(world,width,height,box)
  for(const a of [s.yard35,s.yard44,s.moon,s.nw,s.se]){
    let supported=0,bowls=0
    const u=Math.floor((a.x-box.x0)*7),v=Math.floor((a.z-box.z0)*7)
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
      const k=2*((v+j)*width+u+i)
      if(cells[k+1])supported++
      if(cells[k]>4)bowls++
    }
    assert.ok(supported>214&&bowls>7,a.id+' should drain and retain water')
  }
  assert.ok(net.covers.length>=9)
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),p=new Vector3()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),d=new Vector3()
  for(const [x,y,z] of net.covers){
    ray.origin.set(x,y+.059,z)
    let highest=-Infinity
    for(const g of world.groups){
      if(g.lod!==0||Math.abs(g.x-x)>6||Math.abs(g.z-z)>6)continue
      const v=g.buffer
      for(let i=0;i<g.n;i+=4*stride){
        if(v[i+8]!==M.metal&&v[i+8]!==M.sign&&v[i+8]!==M.sticker)continue
        if(Math.abs(v[i+1]-y)>.07)continue
        a.fromArray(v,i);b.fromArray(v,i+stride);c.fromArray(v,i+2*stride);d.fromArray(v,i+3*stride)
        if(ray.intersectTriangle(a,b,c,false,p)||ray.intersectTriangle(a,c,d,false,p))highest=Math.max(highest,p.y)
      }
    }
    assert.ok(highest-y>=.005&&highest-y<=.023,'Cast iron lip at '+[x,z])
  }
})

test('the little store shutters at night and the washing comes in before rain',()=>{
  const list=climate=>{
    const w=new World()
    eastRoutine(net,w,{index:215,month:7,day:4,hour:13,temp:30,rain:0,dryHours:6,...climate},{labels:[]})
    const counts={}
    for(const {buffer:v} of w.finish().groups){
      assert.ok(v.every(Number.isFinite))
      for(let k=0;k<v.length;k+=4*stride){
        const m=v[k+8]
        counts[m]=(counts[m]??0)+1
      }
    }
    return counts
  }
  const day=list({}),winter=list({month:11,temp:9}),rain=list({rain:.6}),late=list({hour:23.5})
  assert.ok(day[M.bottle]>0)
  assert.ok(!winter[M.bottle]||winter[M.bottle]<day[M.bottle])
  assert.ok(day[M.laundry]>0&&!rain[M.laundry])
  assert.ok(!day[M.shutter]&&late[M.shutter]>0)
})
