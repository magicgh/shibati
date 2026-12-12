// Loaded delivery tricycle. The origin is the centre of the ground footprint.
// The single steering wheel points along +z. Place it on level paving.
export const size=[1.08,2.46]

import { rng, tint } from '../math.js'
import { axle, track, steer, wheel, transmission } from './tricycle/running.js'
import { chassis } from './tricycle/frame.js'
import { cargo } from './tricycle/load.js'

export default function tricycle(f,seed=7381){
  const random=rng(seed),paint=tint(0x34524f,random(.87,1.09))
  wheel(f.child(0,0,steer),random,true)
  for(const s of [-1,1])wheel(f.child(track*s,0,axle),random,false)
  f.w.detail(1,()=>transmission(f))
  chassis(f,paint,random)
  cargo(f,paint,seed)
  // The footway widens past the pedals and again past the handlebars.
  f.barrier(0,-.649,1.048,1.16)
  f.barrier(0,.178,.395,.499)
  f.barrier(0,.572,.682,.304)
  f.barrier(0,.881,.377,.347)
  f.barrier(0,1.134,.132,.177)
}

export { tricycle }
