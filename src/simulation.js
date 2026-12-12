import {updateSupports} from './live/support.js'
import {birds} from './birds.js'
import {animals} from './animals.js'
import {updateDetails} from './live/details.js'
import {actors} from './people.js'
import {inventory,household} from './activity.js'

// Both renderers share the same simulation. The parent owns the date, clock,
// input, sound, map and menus, even while a code change is on screen.
export function simulate(state,graphics,settings,time,second,refresh){
  const walker=state.walker
  state.gpuSkin=graphics?.skin?.ready??false
  state.tracing=settings.tracing
  state.seconds=time
  state.clockSecond=second
  state.extra?.tick?.(time)
  updateSupports(state,time)
  const eye=walker.pose()
  if(settings.people)actors(state,time,eye,refresh)
  else{
    state.world.groups.length=state.staticCount
    state.feet=[]
    state.soles=[]
    walker.crowd=null
    state.people=[]
  }
  inventory(state)
  household(state,time,eye)
  animals(state,time,eye)
  birds(state,time,eye)
  updateDetails(state,time,eye)
  return eye
}
export function updateSun(state,date){
  const {index,hour,rain}=state.sky.climate
  state.setDate(date)
  const now=state.sky.climate
  return index!==now.index||Math.floor(hour)!==Math.floor(now.hour)||(rain>.045)!==(now.rain>.045)
}
