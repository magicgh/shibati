import { rng } from './math.js'
import { art, pen, sticker } from './noodleInk.js'

// One blackboard, including the rubbed-out earlier prices. Each line is
// drawn with a piece of chalk so neither the board nor the figures depend
// on a browser's installed Chinese fonts.
const widthPx = 768
const heightPx = 636
function menuArt(){
  const r = rng(745493)
  const between = (a,b) => r(a,b).toFixed(2)
  const white = '#eee8ce', pink = '#f4ae8d', gold = '#f7cd74'
  const write=(text,x,y,size,gap,c,alpha=.959)=>pen(text,x,y,size,gap,c,Math.round(r(1,100000)),8.1,alpha)
  let svg = ''
  svg += '<defs><radialGradient id="slate"><stop stop-color="#364c40"/><stop offset=".77" stop-color="#253930"/><stop offset="1" stop-color="#162b24"/></radialGradient><filter id="dust"><feGaussianBlur stdDeviation="6"/></filter></defs>'
  svg += '<rect width="768" height="636" fill="url(#slate)"/>'
  svg += '<g fill="none" stroke="#d4cead" opacity=".095" filter="url(#dust)">'
  for(let j=0;j<21;j++){
    const x=between(-40,572),y=between(30,628)
    svg += '<path d="M'+x+' '+y+'q78 '+between(-142,84)+' 213 '+between(-126,92)+'" stroke-width="'+between(9,32)+'"/>'
  }
  svg += '</g>'
  svg += write('价目',109,78,81,93,pink)
  svg += write('二两',429,77,83,87,white)
  svg += write('三两',605,71,81,89,white)
  svg += '<path d="M23 151Q258 139 371 144T739 135M42 155Q221 145 372 145" fill="none" stroke="#d3b975" opacity=".86" stroke-width="3.3"/>'
  const rows=[['小面','3','4'],['豌杂','5','6'],['牛肉面','7','9']]
  for(const [i,[food,small,large]] of rows.entries()){
    const y=228+i*156
    svg += write(food,91,y,111,114,white)
    svg += write(String(+small-1),459,y+3,98,80,white,.087)
    svg += write(small,471,y-4,106,81,gold)
    svg += write(large,646,y-8,104,81,gold)
    if(i<2)svg += '<path d="M52 '+(y+77)+'q198 -14 676 -9" fill="none" stroke="#919c81" stroke-width="2.4" opacity=".46"/>'
  }
  let scratches=''
  for(let k=0;k<1320;k++){
    scratches+='M'+Math.floor(r(1,767))+' '+Math.floor(r(1,635))+'l'+Math.floor(r(1,5))+' -1'
  }
  return svg+'<path d="'+scratches+'" stroke="#25372f" stroke-width="1.4" opacity=".74"/>'
}

const card=art('prices',widthPx,heightPx,'小面 豌杂 牛肉面',0x243631,menuArt())

export function noodlePrices(f){
  sticker(f,card,0,0,-.052,1.118,.923)
}
