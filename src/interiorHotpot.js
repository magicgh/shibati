import { sideWalls } from './hotpotWall.js'
import { kitchen } from './hotpotKitchen.js'
import { diningArea } from './hotpotTable.js'
import { ceilingFan, fluorescent } from './interiorProps.js'
import { lamp } from './props.js'

// Built in the local frame of the open street frontage, positive Z into the shop.
export function hotpot(f, a, d) {
  diningArea(f)
  kitchen(f,a,d)
  sideWalls(f,a,d)
  ceilingFan(f,'hotpot',0,1.48,.58)
  fluorescent(f,0,2.42,d-.799,1.12,.23,1.58)
  for(const x of [-1.57,1.57]){
    lamp(f,x,2.957,1.48,.713)
  }
}
