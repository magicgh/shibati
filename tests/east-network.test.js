import test from 'node:test'
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { district } from '../src/district.js'
import { Walker } from '../src/nav.js'
import { World } from '../src/world.js'
import { basins } from '../src/runoff.js'
import { M, stride } from '../src/math.js'
import { eastRoutine } from '../src/east/routine.js'
import { stoopCuts } from '../src/east/fabric.js'
import { shanguo35 } from '../src/blocks/shanguoSurvey.js'

const world=district()
const net=world.east
const {stations:s,links,house24:q}=net
const point=a=>[a.x,a.z]
const distance=(p,t)=>Math.hypot(p.x-t[0],p.z-t[1])
const local=(a,x,z)=>[
  a.x+x*Math.cos(a.angle)+z*Math.sin(a.angle),
  a.z-x*Math.sin(a.angle)+z*Math.cos(a.angle)
]

test('no. 35 keeps the survey dimensions, recessed wings and the original landing',()=>{
  const {width,depth,frontOpen,rearOpen,sideOpen,footprint,lip,nose}=shanguo35
  assert.deepEqual([width,depth,lip,nose],[23.34,14.94,.9,4.77])
  assert.deepEqual(frontOpen.map(p=>p.w),[.9,1.4,.9,1.4,.9,1.4,.9])
  assert.deepEqual(frontOpen.map(p=>Math.round(1000*p.x)),[-9780,-5950,-3600,0,3600,5950,9780])
  assert.deepEqual([rearOpen.length,sideOpen.length],[6,4])
  const {lot,chords}=s.yard35
  const {first,last}=chords.find(q=>q.lot)
  assert.ok(Math.abs(Math.hypot(first[0]-last[0],first[1]-last[1])-17.28)<1e-6)
  const ring=world.mapBlocks.find(p=>p.perimeter?.length===8&&
    Math.hypot(p.perimeter[0][0]-lot.x,p.perimeter[0][1]-lot.z)<13)?.perimeter
  assert.ok(ring,'missing building perimeter on the full map')
  footprint.forEach(([u,v],i)=>{
    const [x,z]=local(lot,u,v)
    assert.ok(Math.hypot(x-ring[i][0],z-ring[i][1])<1e-5)
  })
})

test('steps have level stoop stones on both sides and the basement apron follows the same risers',()=>{
  const sides={'nw-ne':'north','ne-se':'east','sw-se':'south','nw-sw':'west'}
  const covered=new Set()
  for(const l of links){
    const rows=[]
    for(const p of l.sections){
      const n=Math.max(1,p.steps)
      for(let i=0;i<n;i++)rows.push({u:p.lo+(p.hi-p.lo)*i/n,y:l.y+p.top-.163*i})
    }
    for(const side of [-1,1]){
      const cut=stoopCuts(net,{street:l.id,side,width:l.length,u:0})
      assert.equal(cut.length,rows.length+1)
      for(const {u} of rows)assert.ok(cut.some(x=>Math.abs(x-side*(l.length/2-u))<1e-6))
    }
    const side=sides[l.from+'-'+l.to]
    if(!side)continue
    covered.add(side)
    const stones=net.courses[side]
    assert.equal(stones.length,rows.length)
    for(const [i,b] of stones.entries()){
      assert.ok(b.hi>b.lo)
      assert.ok(Math.abs(b.y+q.y-rows[i].y)<1e-6)
      if(i)assert.ok(Math.abs(b.lo-stones[i-1].hi)<1e-6)
    }
  }
  assert.equal(covered.size,4)
})

test('household routines respond to meals, rain and darkness away from the walk',()=>{
  const nav=new Walker(world)
  const goods=net.homeGoods
  assert.ok(goods.length>0&&net.homeLines.length>0)
  for(const [i,a] of goods.entries()){
    const [x,,z]=a.pos
    assert.ok(!nav.valid(x,z),'belongings on a through route')
    for(const b of goods.slice(0,i)){
      const d=Math.hypot(x-b.pos[0],z-b.pos[2])
      assert.ok(d>=1.6&&(d>=5.6||a.kind!==b.kind))
    }
  }
  function sources(hour,rain=0){
    const steam=[]
    eastRoutine(net,new World(),{index:215,month:7,day:4,hour,temp:28,rain,dryHours:4},{labels:[]},steam)
    return steam
  }
  const stoves=goods.filter(a=>a.kind===1)
  assert.ok(stoves.length>0)
  const times=Array.from({length:10},(_,i)=>11+i*.25)
  const cooking=(h,rain)=>sources(h,rain).filter(b=>b.pos!==net.kitchenVent)
  const active=times.map(h=>cooking(h,0))
  assert.ok(new Set(active.map(a=>a.length)).size>1)
  for(const b of active.flat()){
    assert.ok(stoves.some(a=>Math.hypot(a.pos[0]-b.pos[0],a.pos[2]-b.pos[2])<.35&&
      Math.abs(b.pos[1]-a.pos[1]-.519)<.0001))
  }
  assert.ok(times.every(h=>!cooking(h,.8).length))
  assert.ok([11,11.5,12,12.5].some(h=>sources(h).some(b=>b.pos===net.kitchenVent)))
  assert.deepEqual(sources(0),[])
})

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

test('side signs are legible in both directions and stay clear of the walk',()=>{
  const faces=new Map(),nav=new Walker(world)
  for(const [index,q] of world.labels.entries()){
    if(q.key?.startsWith('east/board/'))faces.set(index,[])
  }
  // Nine promoted service notices and the kiosk blade, plus a few of the
  // fifteen lane businesses over their own doors. Every name appears once.
  assert.ok(faces.size>=13&&faces.size<=25,'east boards '+faces.size)
  assert.equal(new Set([...faces.keys()].map(id=>world.labels[id].label)).size,faces.size)
  const at=new Map()
  for(const {buffer:v,lod} of world.groups){
    for(let k=0;k<v.length;k+=4*stride){
      if(v[k+8]!==M.sign)continue
      const list=faces.get(Math.floor(v[k+6]))
      if(!list)continue
      assert.equal(lod,0)
      if(!at.has(Math.floor(v[k+6])))at.set(Math.floor(v[k+6]),[v[k],v[k+2]])
      list.push([v[k+3],v[k+5]])
      for(let n=0;n<=8;n++){
        const t=n/8
        const x=v[k]*(1-t)+v[k+stride]*t,z=v[k+2]*(1-t)+v[k+stride+2]*t
        assert.ok(!nav.valid(x,z),'overlap at '+x+','+z)
      }
    }
  }
  for(const [id,list] of faces){
    const {w,h}=world.labels[id]
    assert.equal(list.length,h>w?2:1)
    if(list.length===2)assert.ok(list[0][0]*list[1][0]+list[0][1]*list[1][1]<-.999)
  }
  // The boards do not crowd one doorway or one short run of a lane.
  const spots=[...at.values()]
  for(let i=0;i<spots.length;i++)for(let j=i+1;j<spots.length;j++)
    assert.ok(Math.hypot(spots[i][0]-spots[j][0],spots[i][1]-spots[j][1])>4,'crowded east boards')
  const watches=world.timeProps.filter(a=>a.kind==='clock'&&a.interior==='watch')
  assert.equal(watches.length,1)
  assert.ok(watches[0].radius>.12)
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
