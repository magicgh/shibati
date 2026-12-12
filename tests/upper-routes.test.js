import test from 'node:test'
import assert from 'node:assert/strict'
import { Triangle, Vector3 } from 'three'
import { M, stride } from '../src/math.js'
import { Walker } from '../src/nav.js'
import { district } from '../src/district.js'
import { upperPlan, road, papersX } from '../src/upper/plan.js'

const world = district()
const plan = upperPlan(world)
const zMid = q => (q.z1 + q.z2) / 2
const xMid = q => (q.x1 + q.x2) / 2
const head = [xMid(plan.main), zMid(road)]
const tunnel = zMid(plan.gate)
const close = (a,b,d = 1e-5) => assert.ok(Math.abs(a-b) < d, `${a} differs from ${b}`)

function follow(points, fast) {
  const [[x,z],...rest] = points
  const w = new Walker(world, {x,z,yaw:0,pitch:0})
  assert.ok(w.valid(x,z), 'Walk starts on solid ground')
  for (const [tx,tz] of rest) {
    const d = () => Math.hypot(tx-w.x,tz-w.z)
    const cap = Math.ceil(45*(d()+1))
    for(let i=0; d()>.075; i++) {
      if (i > cap) assert.fail(`Stuck at ${w.x},${w.z} going to ${tx},${tz}`)
      const y = w.pose().y
      const speed = Math.max(fast ? .493 : .24,d())
      w.update(1/30, (tx-w.x)/speed,(tz-w.z)/speed,fast)
      assert.ok(w.valid(w.x,w.z), 'Player capsule left the pavement')
      // Two of the 60 Hz camera intervals checked by navigation.test.js.
      assert.ok(Math.abs(y-w.pose().y)<2*.065, 'Height jumped at a tread or landing')
    }
  }
}

test('A walk past the old menu and the newsagent returns through Shanguo Alley', () => {
  const path = [[.94,3.26],[1.533,.27],[2.919,-3.312],[3.32,-7.31],
    [8.538,-7.398],[3.461,-7.36],head,[papersX,zMid(road)],[-18.55,-12.59],
    [-18.54,-6.714],[-18.487,-.114],[-15.46,-.196],[-3.53,-.17],[1.533,.27]]
  follow(path,false)
  follow([...path].reverse(),true)
})

test('Three offset flights link the upper road and Qingzhensi Alley both ways', () => {
  const path = [head,[18.233,-12.547],[18.083,-4.836],[17.258,.28],[17.294,5.606],
    [18.28,9.346],[18.438,18.347],[13.141,18.296],[6.174,18.258],[2.02,18.196]]
  follow(path,true)
  follow([...path].reverse(),false)
})

test('The cliff passage exits in the lane and stops at its locked gate', () => {
  const path = [[2.411,tunnel],[-2.168,tunnel],[-13.296,tunnel],[-16.788,tunnel]]
  follow(path,true)
  follow([...path].reverse(),false)
  const w = new Walker(world, {x:-16.788,z:tunnel,yaw:-Math.PI/2,pitch:0})
  for (let i=0;i<90;i++) w.update(1/30,0,1,true)
  assert.ok(w.valid(w.x,w.z))
  close(w.x,plan.b.x1+.215,.054)
  for (const z of [tunnel-1.52,tunnel,tunnel+1.52]) {
    assert.ok(w.valid(plan.b.x1+.62,z), 'Can walk past the portal')
    assert.ok(!w.valid(plan.b.x1+.15,z), 'The closed door has a backing wall')
  }
})

test('The five new flights have a tread underfoot and meet both landings', () => {
  const w = new Walker(world)
  for (const q of [plan.main,plan.branch,...plan.runs]) {
    const rise = q.drop/q.count, horizontal = (q.z2-q.z1)/q.count
    assert.ok(rise>.135 && rise<.195 && horizontal>.263)
    for(const dx of [-.49,0,.49]) {
      const x = xMid(q)+dx
      for(let i=0;i<q.count;i++) {
        const z = q.z1+(i+.5)*horizontal
        assert.ok(w.valid(x,z))
        close(w.height(x,z,true),q.y-i*rise)
      }
      for(const [z,y] of [[q.z1,q.y],[q.z2,q.y-q.drop]]) {
        for(const d of [-.001,.001]) {
          assert.ok(w.valid(x,z+d))
          close(w.height(x,z+d),y,.0001)
        }
      }
    }
  }
})

test('The three historic frontages stay outside the walkable rooms', () => {
  const w = new Walker(world)
  for (const form of ['upperBlock','papers','rockGate']) {
    const faces = world.mapBlocks.filter(b=>b.form===form)
    assert.equal(faces.length,1)
    const b = faces[0]
    assert.equal(b.room,undefined)
    assert.equal(w.valid(xMid(b),zMid(b)),false)
  }
  for (const x of [-19.128,-4.866,1.24,15.685]) {
    assert.ok(w.valid(x,road.z1+.474))
    assert.ok(!w.valid(x,road.z1+.138))
  }
})

// Advance until the actual collision stops the walk. Probe the door jambs,
// lintels and projecting trim as seen in the final baked triangle stream.
test('Approaching a door or window cannot put the viewer inside its frame', () => {
  const w = new Walker(world)
  const bins = new Map(), pad = .44, clearance = .141
  const key = (x,z) => Math.floor(x)*1000+Math.floor(z)
  function sample(x,z,dx,dz) {
    if (!w.valid(x,z)) return
    for (let i=0; i<144 && w.valid(x+dx,z+dz); i++) { x+=dx; z+=dz }
    if (w.valid(x+dx,z+dz)) return
    const id = key(x,z)
    if (!bins.has(id)) bins.set(id,[])
    bins.get(id).push({x,z,y:w.height(x,z)})
  }
  for (let x=-14.2;x<15.7;x+=.067) {
    sample(x,-12.352,0,.021)
    if (x>5.23 && x<9.32) sample(x,-7.634,0,.017)
    if (x>-13.68 && x<-.36) {
      sample(x,tunnel,0,-.018)
      sample(x,tunnel,0,.018)
    }
  }
  for (let z=24.62;z<32.2;z+=.067) sample(-15.771,z,-.016,0)
  for (let z=-6.462;z<3.431;z+=.089) sample(3.831,z,.019,0)
  assert.ok(bins.size>50)
  let checked = 0
  const materials = new Set([M.wood,M.plank,M.glass,M.concrete,M.brick,
    M.metal,M.shutter,M.mesh,M.tile,M.grate,M.block,M.stone,M.peel])
  const tri = new Triangle(), pos = new Vector3(), hit = new Vector3()
  for (const group of world.groups) {
    if (group.lod<0 || group.z>42 || group.z< -24 || Math.abs(group.x)>34) continue
    const v=group.buffer
    for(let k=0;k<v.length;k+=4*stride) {
      if (!materials.has(v[k+8])) continue
      tri.a.fromArray(v,k)
      tri.c.fromArray(v,k+stride*2)
      for (const j of [1,3]) {
        tri.b.fromArray(v,k+stride*j)
        const {a,b,c}=tri
        const x1=Math.min(a.x,b.x,c.x)-pad, x2=Math.max(a.x,b.x,c.x)+pad
        const z1=Math.min(a.z,b.z,c.z)-pad, z2=Math.max(a.z,b.z,c.z)+pad
        const lo=Math.min(a.y,b.y,c.y), hi=Math.max(a.y,b.y,c.y)
        if (lo>3.5 || hi< -5.483) continue
        for (let u=Math.floor(x1);u<=x2;u++) for(let t=Math.floor(z1);t<=z2;t++) {
          const bucket=bins.get(key(u,t))
          if (!bucket) continue
          for (const {x,z,y} of bucket) {
            if (x<x1||x>x2||z<z1||z>z2) continue
            for (const h of [.327,.502,.673,.863,1.047,1.227,1.402,1.584,1.731]) {
              if (lo>y+h+pad||hi<y+h-pad) continue
              pos.set(x,y+h,z)
              tri.closestPointToPoint(pos,hit)
              checked++
              if (pos.distanceToSquared(hit)<clearance*clearance)
                assert.fail(`Door detail too close at ${x},${z} and height ${h}`)
            }
          }
        }
      }
    }
  }
  assert.ok(checked>1000)
})
