export const size=[3.72,4.60]

import { shell } from './buns/shell.js'
import { counter } from './buns/counter.js'
import { breakfast } from './buns/breakfast.js'

export default function build(f,width,depth,seed){
  shell(f,width,depth,seed)
  counter(f,seed)
}

// No new door, light schedule or moving collision. The morning display
// belongs to the same frame as the original street-facing counter.
export function service(f,width,depth,seed,c,signs,steam){
  breakfast(f,seed,c,signs,steam)
}
