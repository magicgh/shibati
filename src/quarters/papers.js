// A narrow, two-storey newsagent's shop. Street-facing covers share a single press sheet.
export const size=[4.4,5.8]
import { rng } from '../math.js'
import { tenement } from './papers/tenement.js'
import { newsagent } from './papers/stand.js'

export default function build(f,width=size[0],depth=size[1],seed=113){
  const random=rng(Math.imul(seed,0x41c64e6d)^0x7159b52)
  tenement(f,width,depth,random)
  newsagent(f,width,random)
}
