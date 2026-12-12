import { rng, cos, sin } from './math.js'
import { registerPrint } from './hotpotPrint.js'

// Oiled long-grain stock is unlike the exterior ash and shed boards. All of
// the boards share this one atlas rectangle, including the narrow end grain.
function timber(){
  const r=rng(88536),rows=7
  let svg=`<defs>
    <linearGradient id="varnish" x2="0" y2="1">
      <stop stop-color="#38210e" stop-opacity=".42"/>
      <stop offset=".04" stop-color="#8f411e" stop-opacity=".24"/>
      <stop offset=".37" stop-color="#df9050" stop-opacity=".12"/>
      <stop offset=".56" stop-color="#fae3ad" stop-opacity=".049"/>
      <stop offset=".91" stop-color="#2b1509" stop-opacity=".14"/>
      <stop offset="1" stop-color="#642615" stop-opacity=".49"/>
    </linearGradient>
    <radialGradient id="knot">
      <stop stop-color="#31190b"/><stop offset="1" stop-color="#713618"/>
    </radialGradient>
  </defs>`
  const inks=['#9c562d','#8f4926','#a95c2b','#a96635','#99552c','#a3592c','#904523']
  for(let i=0;i<rows;i++){
    svg+='<g transform="translate(0 '+i*64+')">'
    svg+='<rect width="608" height="64" fill="'+inks[i]+'"/>'
    const xk=Math.floor(r(21,581)),yk=r(8,56)
    const knots=i%3!==1
    for(let j=0;j<67;j++){
      const y=r(0,63.9)
      const offset=r(-.019,.019)
      const curve=x=>{
        const d=(x-xk)/39
        const warp=knots?(y-yk)*.541*Math.exp(-d*d-(y-yk)**2/473):0
        const height=y+sin(.014*x+i*1.21)*2.3+cos(.027*x+y*.026)
        return Math.min(63.94,Math.max(.071,height+warp+offset*(x-304))).toFixed(1)
      }
      let line=''
      for(let k=0;k<=12;k++){
        const x=Math.round(k*608/12)
        line+=(k===0?'M':'L')+x+' '+curve(x)
      }
      svg+='<path d="'+line+'" fill="none" stroke="'+(j%3?'#4d1b0a':'#fbc276')+'" stroke-width="'+
        r(.39,2.1).toFixed(2)+'" opacity="'+r(.039,.171).toFixed(2)+'"/>'
    }
    if(knots){
      svg+='<g transform="translate('+xk+' '+yk.toFixed(1)+') rotate('+Math.floor(r(-8,8))+')">'
      svg+='<ellipse rx="12" ry="3.7" fill="url(#knot)" opacity=".59"/>'
      for(let i=1;i<=7;i++){
        svg+='<ellipse rx="'+(9+4*i)+'" ry="'+(3+i)+'" fill="none" stroke="#451906" stroke-width="1.2" opacity=".22"/>'
      }
      svg+='</g>'
    }
    svg+='<rect width="608" height="64" fill="url(#varnish)"/>'
    svg+='<path d="M0 0H608" stroke="#37190c" stroke-width="1.8" opacity=".81"/>'
    svg+='<path d="M0 63H608" stroke="#efbc76" stroke-width=".9" opacity=".46"/>'
    svg+='</g>'
  }
  for(let k=0;k<2;k++){
    let marks=''
    for(let i=0;i<238;i++){
      marks+='M'+Math.floor(r(0,608))+' '+Math.floor(r(0,448))+'l'+Math.floor(r(1,32))+' '+Math.floor(r(-4,5))
    }
    svg+='<path d="'+marks+'" fill="none" stroke="'+(k?'#441906':'#ffd995')+'" opacity=".3" stroke-width=".61"/>'
  }
  return svg
}

export const timberUV=registerPrint('table','木',608,448,0x87421f,0xb67a35,timber())
