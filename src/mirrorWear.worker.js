import { silverWear } from './mirrorWear.js'

// Ageing a glass takes tens of milliseconds. It runs here while the walker
// approaches, so the main thread never waits for it.
onmessage=({data:{id,width,height,seed,oval}})=>{
  const wear=silverWear(width,height,seed,oval)
  postMessage({id,wear},[wear.data.buffer])
}
