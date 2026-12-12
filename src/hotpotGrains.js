import { rng, sin, cos } from './math.js'
import { registerPrint } from './hotpotPrint.js'

// The same three bowls need fine broken flakes in the spaces between
// larger cuts. Draw their top surface once. Under the rim the 3D cuts
// continue to provide depth, while this layer survives lower resolutions.
const S=160
const palettes=[
  ['#822409','#711f0a','#ba2b0a','#d55918','#a43b12','#54271a','#bd4814','#ffc861'],
  ['#ceac76','#a3974b','#e7ce91','#fae2af','#f7d489','#ba8d57','#fbe3aa','#fff1bb'],
  ['#2c4c22','#244322','#52752e','#9ab348','#749638','#23551b','#569026','#e0d784']
]
function field(index){
  const r=rng(77314+index*777),pal=palettes[index]
  const paths=Array.from(pal,()=>[])
  const p=(x,y)=>Math.round(x)+' '+Math.round(y)
  // The flakes lie in small ridges and coarse clumps, aligned where the
  // spoon swept a shallow channel through the back of the cup.
  for(let i=0;i<710;i++){
    const x=r(6,S-6),y=r(6,S-6),a=sin(x*.67)*1.12+cos(y*.069)+r(-1.47,1.33)
    const u=cos(a),v=sin(a)
    const width=r(1.31,index===2?4.71:3.68),depth=r(.74,index===2?3.79:2.81)
    const pt=(t,s)=>p(x+width*t*u-depth*s*v,y+width*t*v+depth*s*u)
    const high=i%5===3?6:2+i%3
    const short=i%3===2?.53:1
    if(index===2&&i%3){
      paths[high].push('M'+pt(-1,.1)+'Q'+pt(-1.16,-1.12)+' '+pt(.1,-1)+'T'+pt(1.07,.34)+'Q'+pt(.69,1.16)+' '+pt(-.2,1)+'T'+pt(-1,.1)+'Z')
      paths[5].push('M'+pt(-.64,0)+'Q'+pt(-.28,-.75)+' '+pt(.53,-.51)+'L'+pt(.5,.37)+'Q'+pt(-.57,.79)+' '+pt(-.64,0)+'Z')
      continue
    }
    paths[1].push('M'+pt(-.97,.5)+'L'+pt(.61,.54)+' '+pt(.73,1.22)+' '+pt(-.73,1.11)+'Z')
    paths[high].push('M'+pt(-1,.29)+'L'+pt(-.36,-1)+' '+pt(.82,-short)+' '+pt(.94,.28)+' '+pt(.24,.89)+' '+pt(-.8,.73)+'Z')
    if(i%8===1)paths[7].push('M'+pt(-.62,.18)+'L'+pt(.24,-.81)+' '+pt(.53,-.47)+' '+pt(.46,.03)+' '+pt(-.32,.41)+'Z')
  }
  // One strip holds all three materials. The margin isolates mip samples.
  return '<g transform="translate('+S*index+' 0)"><rect width="'+S+'" height="'+S+'" fill="'+pal[0]+'"/>'+
    [1,2,3,4,6,5,7].map(i=>'<path fill="'+pal[i]+'" d="'+paths[i].join('')+'"/>').join('')+'</g>'
}
const card=registerPrint('mince','火锅小料',S*3,S,0x89562d,0xc79a5c,field(0)+field(1)+field(2))
export function scatter(f,id){
  const [u,v,w,h]=card(f)
  return point=>[u+w*(id+.5+point[0]*6.02)/3,v+h*(.5+point[2]*6.02)]
}
