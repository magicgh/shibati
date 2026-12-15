import {calendar} from '../climate.js'
const wallTime=n=>calendar(Math.floor(n/(1440*31)),Math.floor(n/1440)%31+1,n%1440)
// Entry point compiled for the isolated renderer. No controls, API panel,
// credentials, language strings or browser state exist here.
import {Walker} from '../nav.js'
import {create} from '../create.js'
import {view} from '../render/index.js'
import {software} from '../render/fallback.js'
import {simulate,updateSun} from '../simulation.js'
import {assemble,validLayer,attach,keepEntrances} from './layer.js'
import {editedContacts} from '../live/collision.js'

// Code added to an existing street module has no barrier unless its author
// wrote one. Derive the missing footprints from the faces the change added.
// An oversized rebuild keeps only its declared barriers.
function protect(state,baseline){
  let boxes
  try{boxes=editedContacts(state.world,baseline)}catch{return}
  if(!boxes?.length)return
  keepEntrances(state,boxes)
  state.world.solids.push(...boxes)
  state.world.globalSolids=boxes
}

export async function start({snapshot,visit,eye,vacancies=[],global=[],baseline}){
  const state=await create(wallTime(snapshot.date),()=>{},undefined,vacancies)
  if(vacancies.some(id=>!state.world.cleared.has(id))){
    state.dispose()
    throw Error('unwired')
  }
  if(global.length&&baseline){
    try{protect(state,baseline)}catch(error){state.dispose();throw error}
  }
  state.visit=visit
  const walker=state.walker=new Walker(state.world)
  let graphics,refresh=true,rendering=false,pending,previous
  let last=0
  function setEye(p){
    if(!walker.valid(p.x,p.z))throw Error('position')
    Object.assign(walker,{x:p.x,z:p.z,pitch:p.pitch,yaw:p.yaw,y:walker.height(p.x,p.z)+1.58})
  }
  function update(next){
    if(snapshot.date!==next.date)refresh=updateSun(state,wallTime(next.date))||refresh
    if(snapshot.people!==next.people)refresh=true
    if(snapshot.quality!==next.quality)graphics?.resize(next.quality)
    snapshot=next
    state.seconds=next.time
    state.clockSecond=next.second
  }
  function draw(){
    const eye=simulate(state,graphics,snapshot,snapshot.time,snapshot.second,refresh)
    refresh=false
    graphics.draw(eye,snapshot.time)
  }
  async function backend(){
    let next
    try{next=await view(state,snapshot.gpu)}
    catch{
      try{next=await view(state,!snapshot.gpu)}
      catch{next=software(state)}
    }
    next.resize(snapshot.quality)
    graphics?.canvas.replaceWith(next.canvas)
    graphics?.dispose()
    graphics=next
  }
  try{
    setEye(eye)
    update(snapshot)
    await backend()
  }catch(error){state.dispose();throw error}
  return {
    state,walker,draw,
    get graphics(){return graphics},
    prepare(options,load){
      update(options.snapshot)
      const layer=assemble(state,options.layers,({path})=>{
        const custom=load(path).additions
        if(typeof custom!=='function')throw Error('unwired')
        return custom
      })
      validLayer(state,layer,options.eye)
      previous={layer:state.extra,walker:{...walker},people:state.people,motion:state.motion,roster:state.roster}
      attach(state,layer)
      setEye(options.eye)
      return layer
    },
    rollback(){
      if(!previous)return
      attach(state,previous.layer)
      state.people=previous.people
      state.roster=previous.roster
      state.motion=previous.motion
      Object.assign(walker,previous.walker)
      previous=null
      if(graphics.canvas.isConnected)draw()
    },
    commit(options){
      update(options.snapshot)
      if(walker.valid(options.eye.x,options.eye.z))setEye(options.eye)
      previous=null
      draw()
    },
    async tick(data){
      if(rendering){
        if(pending)data.inputs=pending.inputs.concat(data.inputs)
        pending=data
        return
      }
      rendering=true
      try{
        do{
          const change=snapshot.gpu!==data.snapshot.gpu
          update(data.snapshot)
          if(change)await backend()
          for(const [action,...args] of data.inputs){
            if(action==='orient')walker.orient(...args)
            if(action==='update')walker.update(...args)
            if(action==='clear')walker.bob=walker.speedX=walker.speedZ=0
          }
          if(data.snapshot.time>=last)draw()
          last=data.snapshot.time
          data=pending
          pending=null
        }while(data)
      }finally{rendering=false}
    },
    dispose(){graphics.canvas.remove();graphics.dispose();state.dispose()}
  }
}
