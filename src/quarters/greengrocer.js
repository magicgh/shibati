export const size=[4.62,4.26]

import { house } from './greengrocer/house.js'
import { stall, shut } from './greengrocer/stall.js'
import { trade } from './greengrocer/produce.js'
import { traces } from './greengrocer/traces.js'

export default function build(f,width,depth,seed){
  house(f,width,depth,seed)
  stall(f,seed)
  traces(f,seed)
}

export function service(f,width,depth,seed,c,signs,steam){
  if(c.hour>=6&&c.hour<19)trade(f,seed,c,signs)
  else shut(f,width)
}
