export const size = [4.60, 4.10]
import { facade } from './skewers/house.js'
import { repairs } from './skewers/repairs.js'
import { fixtures } from './skewers/fixtures.js'
import { everyday } from './skewers/everyday.js'
import { stock } from './skewers/stock.js'

// Fixed street frontage with a shallow, sealed cooking hatch.
export default function build(f,width,depth,seed){
  facade(f,width,depth,seed)
  repairs(f,width,depth,seed)
  fixtures(f,seed)
  everyday(f,seed)
}

// Preparation starts an hour before the evening trade. The half hour after
// last orders is reserved for stacking the washed pans and covering the pot.
export function service(f,width,depth,seed,c,signs,steam){
  stock(f,width,seed,c,signs,steam)
}
