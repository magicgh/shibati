export const size=[4.75,5.60]
import { rng } from '../math.js'
import { shell } from './cinema/shell.js'
import { printing } from './cinema/print.js'
import { entrance } from './cinema/entrance.js'
import { counter } from './cinema/counter.js'

// A closed neighbourhood video hall. No interior registration, lighting
// schedule or player interaction. The lot owns the main collision rectangle.
export default function build(f,width,depth,seed){
  const r=rng((seed|0)^0x671c49)
  const print=printing(f.w)
  shell(f,width,depth,r)
  entrance(f,print,r)
  counter(f,print,r)
}
