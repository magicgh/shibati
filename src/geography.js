// Landmark-relative reconstruction in metres, prior to redevelopment. The
// survey origin is the city terrace above the stairs (Amap B0H367YS5D).
// West and south are positive in the plan. World +z runs down the longer
// axis of the staircase, between its two T-junctions.
import { PI, cos, sin } from './math.js'

export const top=[33,-19],foot=[128,211]
export const angle=Math.atan2(foot[0]-top[0],foot[1]-top[1])
export const grade=.144
export const degrees=angle*180/PI
const c=cos(angle),s=sin(angle)
export const toward=(west,south)=>[c*west-s*south,s*west+c*south]
export const local=(west,south)=>toward(west-top[0],south-top[1])
export const plan=(x,z)=>[top[0]+x*c+z*s,top[1]+z*c-x*s]
export const northUp=(x,z)=>[-top[0]-x*c-z*s,top[1]+z*c-x*s]

// Relative stations fitted to the path visible in Baidu street panoramas,
// with the older roof and tree lines in August 2009 Earth imagery. These
// are approximate surface alignments, not parcel boundaries or floor plans.
export const trace=[
  [33,-19],[41,-4],[56,24],[65,53],[71,60],[72,68],[73,75],[75,83],
  [77,91],[80,99],[83,107],[86,115],[90,123],[95,131],[100,138],[105,146],
  [110,154],[115,162],[118,170],[121,178],[123,186],[126,194],[127,201],[128,211]
]

export const flights={
  treads:[11,13,10,15,12,8,14,11,15,13,10,14,11,12,14,10,12,15],
  widths:[4.9,4.3,4.15,4.4,4.8,5.2,4.55,4.7,4.8,5.35,5.1,5.5,4.85,5.64,5.08,5.23,5.18,5.45],
  axes:[.32,.66,1.94,4.05,4.17,3.24,3.39,3.94,1.62,-.83,-1.71,-2.04,.46,3.46,6.13,5.71,4.42,1.68],
  landings:[7,4.5,4.8,15.2,8.8,6.2,10.8,6.7,5.3,14,4.6,7.4,19.2,12.2,16.8,13.3,5.1,10.8,7.2]
}

// The eastern passage descends against the old rock face. Smaller lanes
// wind between party walls. Values are local x at each intervening flight.
export const backstreets=[
  [0,7,-15.5,2.62,'善果巷',[-18.5,-17.6,-16.15,-15.54,-14.1,-13.68,-12.56]],
  [2,6,19.45,2.77,'清真寺巷',[18.6,19.51,20.13,19.02]],
  [9,11,-17.32,2.45,'水沟巷',[-16.84,-17.76]],
  [8,11,15.36,2.77,'轿铺巷',[16.35,15.11,14.63]],
  [12,15,-14.84,2.86,'永兴巷',[-16.23,-14.68,-13.55]],
  [14,18,21.23,2.74,'瞿家沟',[22.17,22.35,21.22,20.17]],
  [16,18,-14.62,2.49,'下回水沟',[-13.83,-15.4]]
]

// The main strip includes all seven adjoining return paths. Heights are
// relative to the slope, keeping the precision of the contact map within 28 mm.
export const field={cols:480,rows:560,x0:-201,z0:-16,w:232,h:280,zero:4.4,unit:36}
export const lightRect={x0:-211,z0:-19,w:252,h:291}
