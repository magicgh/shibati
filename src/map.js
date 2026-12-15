import { bearing, cartography, stepLines } from './cartography.js'
import { northUp } from './geography.js'
import { mappedWorld } from './live/sites.js'
import { atlas } from './atlas.js'

// Fixed scale, centred on the walker. North stays at the top when the
// overview opens, so a fork does not suddenly jump to the opposite side.
export function streetMap(world,settings){
  let hidden=world.hiddenPlots
  let map=drawMap(mappedWorld(world,hidden),settings)
  // The overview is the whole map at one scale. Trackpad pinches arrive as
  // ctrl+wheel in Chromium and as gesture events in Safari.
  const overview=document.getElementById('streetAtlas')
  overview.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false})
  overview.addEventListener('gesturestart',e=>e.preventDefault())
  return eye=>{
    if(hidden!==world.hiddenPlots){
      hidden=world.hiddenPlots
      map.dispose()
      map=drawMap(mappedWorld(world,hidden),settings)
    }
    map.update(eye)
  }
}

function drawMap(world,settings){
  const chart=cartography(world)
  const expanded=atlas(world,settings,chart)
  const scale=3.48
  const {low,high,courts,roads,main,flights,rooms,shops,trees}=chart
  const path=(d,color,opacity=1,stroke='none',width=0)=>
    '<path d="'+d+'" fill="'+color+'" opacity="'+opacity+'" stroke="'+stroke+'" stroke-width="'+width+'" paint-order="stroke"/>'
  const map=document.getElementById('map')
  map.innerHTML='<svg viewBox="-70 -70 140 140" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+
    '<defs><radialGradient id="fall"><stop offset="0.46" stop-color="#192c2a" stop-opacity="0"/><stop offset="1" stop-color="#112625" stop-opacity=".57"/></radialGradient>'+
    '<linearGradient id="cone" x2="0" y2="1"><stop stop-color="#ffb874" stop-opacity="0"/><stop offset="1" stop-color="#ffbd75" stop-opacity=".86"/></linearGradient></defs>'+
    '<g id="streets">'+path(low,'#bacebd',.19,'#192e29',.19)+path(high,'#d2ccab',.29,'#192e29',.19)+
    path(courts,'#263f35',.97,'#758972',.55)+path(roads,'#c6cdbb',1,'#142e2a',.56)+path(main,'#f0dbad')+
    path(stepLines(flights,scale),'none',.81,'#5a6558',.19)+path(shops,'none',.92,'#c9ab6e',.65)+
    path(rooms,'#d88857',1,'#ffe2b2',.3)+path(trees,'#699567',.93,'#294e36',.22)+'</g>'+
    '<circle r="70" fill="url(#fall)"/><circle r="64.7" fill="none" opacity=".25" stroke="#fff9e6" stroke-width="1.1" stroke-dasharray="1.015 7.454"/>'+
    '<path d="M-3 -61 0 -68 3 -61Z" fill="#f5edde" opacity=".85"/>'+
    '<g id="pointer"><path d="M0 0 -22 -30 Q0 -41 22 -30Z" fill="url(#cone)"/>'+
    '<circle r="10.1" fill="#142724" opacity=".93"/><path d="M0 -8 6 6 0 3.4 -6 6Z" fill="#ffb071" stroke="#fff7df" stroke-linejoin="round" stroke-width="1.4"/></g></svg>'
  const streets=map.querySelector('#streets'),arrow=map.querySelector('#pointer')
  let offset,heading
  function update(eye){
    expanded(eye)
    const [x,z]=northUp(eye.x,eye.z)
    const value='translate('+(-x*scale).toFixed(2)+' '+(-z*scale).toFixed(2)+') scale('+scale+')'
    if(value!==offset)streets.setAttribute('transform',offset=value)
    const dir='rotate('+bearing(eye.yaw).toFixed(2)+')'
    if(dir!==heading)arrow.setAttribute('transform',heading=dir)
  }
  return {update,dispose:expanded.dispose}
}
