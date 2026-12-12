import { skull, whiskers } from './pugHead/skin.js'
import { nose } from './pugHead/nose.js'
import { eyes } from './pugHead/eyes.js'
import { ear } from './pugHead/ears.js'

// The rig owns the head frame, the blink and the pant cycle. Both morphs
// keep identical topology at every distance on WebGL and WebGPU.
export function buildPugHead(part,lod,night){
  part('head',f=>{
    nose(f,lod)
    whiskers(f,lod)
  })
  part('left',f=>ear(f,lod,-1))
  part('right',f=>ear(f,lod,1))
  part('eyes',(f,amount)=>eyes(f,lod,amount,night),true)
  part('jaw',(f,amount)=>skull(f,lod,amount),true)
}
