import { cartography } from './cartography.js'
import { atlas } from './atlas.js'

// A fixed-scale diagram of the same patches the walker actually traverses.
// Looking down the hill points up the map. Only the origin and the bearing move.
export function streetMap(world,settings){
  const expanded=atlas(world,settings)
  const scale=3.48
  const {low,high,roads,treads,rooms,shops,trees}=cartography(world,(x,z)=>[x,-z])
  const path=(d,color,opacity=1,stroke='none',width=0)=>
    '<path d="'+d+'" fill="'+color+'" opacity="'+opacity+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  const map=document.getElementById('map')
  map.innerHTML='<svg viewBox="-70 -70 140 140" xmlns="http://www.w3.org/2000/svg">'+
    '<defs><radialGradient id="fall"><stop offset="0.46" stop-color="#192c2a" stop-opacity="0"/><stop offset="1" stop-color="#112625" stop-opacity=".57"/></radialGradient>'+
    '<linearGradient id="cone" x2="0" y2="1"><stop stop-color="#ffb874" stop-opacity="0"/><stop offset="1" stop-color="#ffbd75" stop-opacity=".86"/></linearGradient></defs>'+
    '<g id="streets">'+path(low,'#c1ccc2',.16)+path(high,'#d2ccab',.24)+path(trees,'#699870',.65)+
    path(shops,'none',.56,'#d4b078',.64)+path(roads,'#cdcdb9',1,'#bfbfa9',.07)+
    path(treads,'none',.8,'#5b6660',.11)+path(rooms,'#dc996c',1,'#fff0cd',.29)+'</g>'+
    '<circle r="70" fill="url(#fall)"/><circle r="64.7" fill="none" opacity=".25" stroke="#fff9e6" stroke-width="1.1" stroke-dasharray="1.015 7.454"/>'+
    '<g id="pointer"><path d="M0 0 -22 -30 Q0 -41 22 -30Z" fill="url(#cone)"/>'+
    '<circle r="11" fill="#142724" opacity=".86"/><path d="M0 -8 6 6 0 3.4 -6 6Z" fill="#ffb071" stroke="#fff7df" stroke-linejoin="round" stroke-width="1.4"/></g></svg>'
  const streets=map.querySelector('#streets'),arrow=map.querySelector('#pointer')
  let offset,heading
  return eye=>{
    const {x,z,yaw}=eye
    expanded(eye)
    const value='translate('+(-x*scale).toFixed(1)+' '+(z*scale).toFixed(1)+') scale('+scale+')'
    if(value!==offset)streets.setAttribute('transform',offset=value)
    const dir='rotate('+(yaw*180/Math.PI).toFixed(1)+')'
    if(dir!==heading)arrow.setAttribute('transform',heading=dir)
  }
}
