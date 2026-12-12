import { atlas } from './atlas.js'

// A fixed-scale diagram of the same patches the walker actually traverses.
// Looking down the hill points up the map. Only the origin and the bearing move.
export function streetMap(world,settings){
  const expanded=atlas(world,settings)
  const scale=3.48
  const box=(x,z,w,d,attrs='')=>'<rect x="'+x+'" y="'+(-z-d)+'" width="'+w+'" height="'+d+'" '+attrs+'/>'
  let blocks='',paths='',steps='',rooms=''
  for(const {x1,x2,z1,z2} of world.mapBlocks??[]){
    blocks+=box(x1+.06,z1+.06,x2-x1-.12,z2-z1-.12,'opacity=".19" rx=".16"')
  }
  for(const {x1,x2,z1,z2,steps:n} of world.patches){
    const w=x2-x1,h=z2-z1
    paths+=box(x1-.035,z1-.035,w+.07,h+.07)
    if(n)for(let k=1;k<n;k+=2)steps+=box(x1+.22,z1+k*h/n-.08,w-.44,.19)
  }
  for(const {x1,x2,z1,z2} of world.interiors){
    rooms+=box(x1+.1,z1+.1,x2-x1-.2,z2-z1-.2,'rx=".25"')
  }
  const map=document.getElementById('map')
  map.innerHTML='<svg viewBox="-70 -70 140 140" xmlns="http://www.w3.org/2000/svg">'+
    '<defs><radialGradient id="fall"><stop offset="0.46" stop-color="#192c2a" stop-opacity="0"/><stop offset="1" stop-color="#112625" stop-opacity=".57"/></radialGradient>'+
    '<linearGradient id="cone" x2="0" y2="1"><stop stop-color="#ffb874" stop-opacity="0"/><stop offset="1" stop-color="#ffbd75" stop-opacity=".86"/></linearGradient></defs>'+
    '<g id="streets"><g fill="#c1ccc2">'+blocks+'</g><g fill="#c4c7b8">'+paths+'</g><g fill="#5b6660">'+steps+'</g>'+
    '<g fill="#d69d6d" stroke="#fff0cd" stroke-width=".29">'+rooms+'</g></g>'+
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
