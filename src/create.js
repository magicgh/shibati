import { wireDistrict, runLights } from './circuits.js'
import {locations} from './verge/place.js'
import {potSites} from './verge/potsBalcony.js'
import {district} from './district.js'
import {letters} from './letters.js'
import {loadInk} from './inkAtlas.js'
import {skyTime} from './solar.js'
import {visitSeed} from './people.js'

// Generate the texture array while the main thread lays out streets and type.
export async function create(date,progress,view,vacancies){
  const worker=new Worker(new URL('./lights.worker.js',import.meta.url),{type:'module'})
  const small = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth,innerHeight)<850
  worker.postMessage({resolution:256})
  const ink=loadInk()
  const sky=skyTime(date)
  const world=district(undefined,view,vacancies)
  wireDistrict(world)
  progress(0.26)
  await new Promise(resolve=>requestAnimationFrame(resolve))
  const signs=letters(world,await ink)
  // The worker takes ownership of every static vertex buffer. Project
  // seasonal dressing onto the original pavement and window ledges first.
  locations(world)
  potSites(world)
  progress(.44)
  const {patches,interiors,shelters,solids,lamps}=world
  const config={world:{groups:world.groups,lamps,patches,interiors,shelters,solids},sky,
    size:small?768:1024,samples:small?6:10,fieldSize:small?1472:2696}
  const {groups,tex,shadow,contact}=await new Promise((resolve,reject)=>{
    worker.onerror=reject
    worker.onmessage=e=>resolve(e.data)
    worker.postMessage(config,world.groups.map(g=>g.buffer.buffer))
  })
  runLights(world,sky.power)
  world.groups=groups
  world.staticCount=groups.length
  const state={sky,world,tex,signs,shadow,contact,staticCount:groups.length,visit:visitSeed()}
  let id=0,pending=false,latest=null
  function send(){
    pending=true
    worker.postMessage({A:latest.A,B:latest.B,id})
  }
  worker.onmessage=({data})=>{
    if(data.tree){state.tree=data.tree;return}
    if(data.diffuse){state.diffuse=data.diffuse;return}
    pending=false
    if(data.id===id)state.shadow=data.shadow
    else send()
  }
  state.setDate=date=>{
    const now=skyTime(date), prev=state.sky
    runLights(world,now.power)
    state.sky=now
    if(now.flux>0 && (prev.flux<=0||Math.abs(now.A-state.shadow.A)+Math.abs(now.B-state.shadow.B)>.014||pending)){
      latest=now
      id++
      if(!pending)send()
    }
  }
  state.dispose=()=>worker.terminate()
  progress(.81)
  return state
}
