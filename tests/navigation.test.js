import assert from 'node:assert/strict'
import test from 'node:test'
import { district } from '../src/district.js'
import { rng } from '../src/math.js'
import { Walker } from '../src/nav.js'
import { footpath } from '../src/people.js'

const world = district()
const { landings, runs, loops } = world
const streets = [{ flats: landings, stairs: runs }, ...loops]
const centerX = p => (p.x1 + p.x2) / 2
const center = p => [centerX(p), (p.z1 + p.z2) / 2]
const spawn = ([x,z], yaw = 0) => new Walker(world, {x,z,yaw,pitch:0})
const near = (a,b,tolerance = 1e-6) => assert.ok(Math.abs(a-b) < tolerance, `${a} ≉ ${b}`)
const distance = (walker,[x,z]) => Math.hypot(walker.x-x, walker.z-z)

// Drive through every waypoint via the same input as the keyboard and stick.
function walk(walker, points, fast = false) {
  for (const target of points) {
    const limit = Math.ceil(60 * (distance(walker,target) + 1))
    for (let frame = 0; distance(walker,target) > .08; frame++) {
      if (frame > limit) assert.fail(`Stuck at ${walker.x}, ${walker.z} walking towards ${target}`)
      const y = walker.pose().y, d = distance(walker,target)
      walker.update(1/60, (target[0]-walker.x)/d, (target[1]-walker.z)/d, fast)
      assert.ok(walker.valid(walker.x,walker.z))
      assert.ok(Math.abs(walker.pose().y-y) < .065, 'Camera jumped at a stair seam')
    }
  }
}

test('The hotpot shutter blocks entry after hours without trapping anyone inside',()=>{
  const room=world.interiors.find(a=>a.kind==='hotpot')
  const {pos:[x,,z],angle}=room
  const at=v=>[x+v*Math.sin(angle),z+v*Math.cos(angle)]
  const w=spawn(at(-.81),angle)
  assert.ok(w.valid(...at(-.06)))
  assert.equal(w.closeHotpot(true),false)
  for(let i=0;i<25;i++){
    w.update(.1,0,1,true)
    assert.equal(w.closeHotpot(true),false)
  }
  assert.ok(distance(w,at(0))>.29)
  assert.equal(w.closeHotpot(false),false)
  for(let i=0;i<3;i++)w.update(.1,0,1)
  assert.equal(w.closeHotpot(true),true)
  assert.ok(w.valid(...at(-.06)))
  for(let i=0;i<6;i++){w.update(.1,0,-1);w.closeHotpot(true)}
  assert.equal(w.valid(...at(-.06)),false)
  assert.ok(w.valid(w.x,w.z))
})

test('cardinal, diagonal and analogue input rotate with the camera at a consistent speed', () => {
  const start = center(landings[0])
  const run = (side,forward,yaw,hz = 60) => {
    const w = spawn(start,yaw)
    for (let i = 0; i < hz; i++) w.update(1/hz,side,forward)
    const angle = yaw + Math.atan2(side,forward)
    const d = distance(w,start)
    near(w.x-start[0], d*Math.sin(angle))
    near(w.z-start[1], d*Math.cos(angle))
    return d
  }
  const full = run(0,1,0)
  assert.ok(full > 2 && full < 2.2)
  for (const [x,z] of [[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[.6,-.8]]) {
    for (const yaw of [0,1.778]) near(run(x,z,yaw),full)
  }
  near(run(.3,-.4,2.712),full/2)
  near(run(1,0,.88,144),run(1,0,.88,24),.01)
})

test('look stays upright and reset returns to a valid starting pose', () => {
  const w = new Walker(world), start = w.pose()
  assert.ok(w.valid(start.x,start.z))
  for (const dt of [0,-1,Infinity,NaN]) w.update(dt,1,0)
  assert.deepEqual(w.pose(),start)
  for (const s of [-1,1]) {
    w.orient(s*300,s*300)
    assert.ok(Math.abs(w.yaw) <= Math.PI*2)
    assert.ok(s*w.pitch > 1 && s*w.pitch < Math.PI/2)
  }
  w.update(.1,1,0)
  w.reset()
  assert.deepEqual(w.pose(),start)
})

test('walk all 18 flights and every side loop in both directions, including both connectors', () => {
  assert.equal(runs.length,18)
  assert.equal(loops.length,7)
  for (const {flats,stairs} of streets) {
    const route = [center(landings[flats[0].i]),center(flats[0])]
    for (const [i,r] of stairs.entries()) {
      route.push([centerX(r),r.z1], [centerX(r),r.z2], center(flats[i+1]))
    }
    route.push(center(landings[flats.at(-1).i]))
    const w = spawn(route[0])
    walk(w,route)
    walk(w,route.reverse(),true)
  }
})

test('every tread is level, has the specified rise, and joins continuous landings', () => {
  const w = new Walker(world)
  for (const {flats,stairs} of streets) {
    for (const [i,r] of stairs.entries()) {
      const x = centerX(r), tread = (r.z2-r.z1)/r.count
      near(w.height(x,r.z1),flats[i].y)
      near(w.height(x,r.z2),flats[i+1].y)
      for (let j = 0; j < r.count; j++) {
        const y = r.y-j*r.drop/r.count
        for (const u of [.05,.5,.95]) near(w.height(x,r.z1+tread*(j+u),true),y)
      }
    }
  }
})

test('each interior has a continuous central aisle from its street in both directions', () => {
  assert.deepEqual(world.interiors.map(a=>a.kind).sort(),['home','hotpot','noodles','parlor','supplies','tea'])
  for (const room of world.interiors) {
    const {pos:[x,y,z],angle} = room
    const s = Math.sin(angle), c = Math.cos(angle)
    const landing = landings.find(p => z > p.z1 && z < p.z2 && p.y === y)
    assert.ok(landing, `No landing at ${room.kind}`)
    for (const offset of [-.15,0,.15]) {
      const aisle = d => [x+d*s+offset*c, z+d*c-offset*s]
      const route = [center(landing),aisle(-1.2),aisle(0),aisle(2.3)]
      const w = spawn(route[0])
      walk(w,route)
      assert.ok(w.x > room.x1 && w.x < room.x2 && w.z > room.z1 && w.z < room.z2)
      walk(w,route.reverse())
    }
  }
})

test('every stall rests on level ground and faces a walkable strip', () => {
  const w = new Walker(world)
  for (const {pos:[x,y,z],width,depth,height,angle,trade} of world.stalls) {
    const c = Math.cos(angle), s = Math.sin(angle)
    const local = (u,v) => [x+u*c+v*s,z-u*s+v*c]
    for (const u of [-width/2,width/2]) for (const v of [-depth/2,depth/2]) {
      near(w.height(...local(u,v),true),y-height,.02)
    }
    for (const u of [-width/4,0,width/4]) {
      assert.ok(w.valid(...local(u,-depth/2-.38)), `Blocked stall front at ${trade}, ${x}, ${z}`)
    }
  }
})

test('rails and the top and bottom of the district stop a sprint without closing the path', () => {
  for (const {stairs} of streets) for (const r of stairs) {
    for (const side of [-1,1]) {
      const w = spawn(center(r))
      for (let i = 0; i < 15; i++) w.update(.1,side,0,true)
      const margin = side > 0 ? r.x2-w.x : w.x-r.x1
      assert.ok(margin > .21 && margin < .86, `Unexpected clearance at ${w.x}, ${w.z}`)
      assert.ok(w.valid(w.x,w.z))
    }
  }
  const lower=world.patches.filter(p=>p.meta==='厚慈街').at(-1)
  const approach=spawn(center(landings.at(-1)))
  walk(approach,[center(lower),[-22,lower.z1+2.73],[22,lower.z1+2.73]],true)
  for (const [p,s] of [[landings[0],-1],[lower,1]]) {
    const w = spawn(center(p))
    for (let i = 0; i < 20; i++) w.update(.1,0,s,true)
    assert.ok(w.z > p.z1+.21 && w.z < p.z2-.21)
  }
})

test('free movement at changing frame rates stays supported and clears physical barriers', () => {
  const random = rng(40738)
  for (const {flats} of streets) for (const start of flats) {
    const w = spawn(center(start))
    for (let turn = 0; turn < 25; turn++) {
      w.orient(random(-2,2), random(-.3,.3))
      const side = random(-1,1), forward = random(-1,1)
      for (let frame = 0; frame < 6; frame++) {
        const before = [w.x,w.z], dt = random(1/144,.1)
        w.update(dt,side,forward,turn%2 === 0)
        assert.ok(distance(w,before) <= dt*4.251)
        assert.ok(Number.isFinite(w.pose().y))
        assert.ok(w.valid(w.x,w.z))
      }
      for (const {x1,x2,z1,z2} of world.solids) {
        const dx = Math.max(x1-w.x,0,w.x-x2), dz = Math.max(z1-w.z,0,w.z-z2)
        assert.ok(dx*dx+dz*dz >= .21**2)
      }
    }
  }
})

test('both pedestrian lanes clear street furniture and follow individual steps', () => {
  const w = new Walker(world)
  for (const lane of [null,...loops]) for (const sign of [-1,1]) {
    const path = footpath(world,lane,sign*(lane ? .396 : .63))
    for (const [x,y,z] of path) {
      assert.ok(w.valid(x,z), `Pedestrian path obstructed at ${x}, ${z}`)
      near(w.height(x,z,true),y)
    }
  }
})

test('the south edge of the Houci Street footway stays clear at the delivery bay',()=>{
  const walk=new Walker(world),base=landings.at(-1)
  for(let dx=0;dx<=2.4;dx+=.12)for(const offset of [.55,.83,1.11]){
    const x=10.06+dx,z=base.z2+3.63+offset
    assert.ok(walk.valid(x,z))
    assert.equal(walk.height(x,z,true),base.y)
  }
})
