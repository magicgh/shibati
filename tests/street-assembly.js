// Run outside the regular test runner to keep peak memory down.
// Exercise complete static and seasonal geometry before the GPU takes ownership.
import assert from 'node:assert/strict'
import { district } from '../src/district.js'
import { letters } from '../src/letters.js'
import { wireDistrict, runLights } from '../src/circuits.js'
import { contactField } from '../src/contact.js'
import { locations } from '../src/verge/place.js'
import { potSites } from '../src/verge/potsBalcony.js'
import { skyTime } from '../src/solar.js'
import { calendar } from '../src/climate.js'
import { inventory, household } from '../src/activity.js'
import { Walker } from '../src/nav.js'
import { M, stride } from '../src/math.js'

const mNames=Object.keys(M)
function check(groups,where) {
  let signs=0,vertices=0,zero=0,errors=0
  const samples=[]
  for(const {buffer:v} of groups){
    assert.equal(v.length%(stride*4),0)
    vertices+=v.length/stride
    for(let i=0;i<v.length;i+=stride){
      let valid=true
      for(let k=0;k<stride;k++)if(!Number.isFinite(v[i+k]))valid=false
      const id=Math.floor(v[i+8])
      const atlas=id===M.sticker||id===M.sign
      if(atlas)signs++
      if(!valid||!mNames[id]||(atlas&&(v[i+6]<-.00001||v[i+7]<-.00001||v[i+6]>1.00001||v[i+7]>1.00001))){
        errors++
        if(samples.length<5)samples.push({m:mNames[id],p:[...v.subarray(i,i+9)]})
      }
      if(v[i+3]===0&&v[i+4]===0&&v[i+5]===0)zero++
    }
  }
  if(errors)console.error(where,samples)
  if(where!=='static')assert.equal(zero,0,where+' nonzero normals')
  assert.equal(errors,0,where+' finite vertices, known materials and labels in atlas')
  return {faces:vertices/4,signFaces:signs/4,zeroNormals:zero}
}

const world=district()
wireDistrict(world)
const signs=letters(world)
assert.ok(signs.width<=8192&&signs.height<=8192)
assert.ok(signs.labels.every(l=>l.x>=0&&l.y>=0&&l.x+l.widthPx<=signs.width&&l.y+l.heightPx<=signs.height))
console.log('geometry',check(world.groups,'static'),[signs.width,signs.height])
const spots=locations(world)
console.log('sites',Object.fromEntries([...new Set(spots.map(p=>p.kind))].map(kind=>[kind,spots.filter(p=>p.kind===kind).length])))
potSites(world)
const state={world,signs,walker:new Walker(world),contact:contactField(world,640),clockSecond:0}
const staticCount=world.groups.length
const seen=new Set()
for(const [m,d,h] of [[8,4,8],[8,4,14],[4,28,9.2],[12,12,19.5],[10,15,23.75],[2,1,4.5]]){
  const sky=state.sky=skyTime(calendar(m-1,d,h*60))
  runLights(world,sky.power)
  const stock=inventory(state)
  const {climate:c}=sky
  const {groups,edges,steam}=stock
  if(!seen.has(c.season)){
    console.log('season',c.season,check(edges,'verge'))
    seen.add(c.season)
  }
  for(const source of steam)assert.ok(source.pos.every(Number.isFinite)&&source.radius>0)
  const hour=check(groups,'inventory')
  const nozzle=steam.find(s=>s.boiler)?.boiler
  const eye={x:-3.88,y:-.2,z:8.62,yaw:1.392,pitch:-.704}
  household(state,2.37,eye)
  const motion=check(world.groups.slice(staticCount),'household')
  world.groups.length=staticCount
  if(h>=5.5&&h<20.5)assert.ok(nozzle?.vents?.length>0,'A working stove has mapped gas pockets')
  if(h>=23.5||h<5)assert.ok(!nozzle&&!stock.noodleOpen&&!stock.cartOpen)
  console.log([m,d,h].join('/'),hour,'bubbles',nozzle?.vents.length??0,'moving',motion.faces)
}
assert.equal(seen.size,4)
assert.equal(world.groups.length,staticCount)
assert.equal(state.walker.valid(state.walker.x,state.walker.z),true)
