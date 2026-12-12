// One small hand-inked sheet for the price slip, maker's plate and syrup jar.
// No fonts. The broad brush strokes are cut silhouettes. The little stamped
// characters are assembled from hand-drawn paths on a twelve-unit grid.
import { addCard, cardUV } from './inkAtlas.js'
import { rng } from './math.js'

const widthPx=400,heightPx=184,key='cool-cart:slip'
const letters={
  江:'M1 1L3 2 M.4 4.8L2.4 5.6 M.8 10.6Q2 9 3.3 7 M5 2.4L10.9 2 M8.2 2.4L8 10 M4 10.5L11.8 10',
  花:'M.7 2L11.2 1.7 M3.5 .4L3.8 3.2 M8.4 .3L8 3.1 M4.3 4L.5 8.4 M3.2 5.6L3.1 11.6 M6.8 4L6.6 10Q7 11 9 10.9Q11 10.9 11.2 8.9 M10.6 4.6L4.7 8.6',
  牌:'M1.1 1.1L1 7L.3 11.4 M1 4.3L3.9 4.2 M3 .3L2.9 4 M1 6.6L3.4 6.5L3.3 11 M7.3 .2L6.4 1.8 M5 1.9L10.5 1.6L10.6 6L5 6.3Z M5 4L10.2 3.8 M7.5 2L7.5 5Q7.4 7 5 8.1 M8.8 6.9L8.7 11.7 M4.4 8.9L11.7 8.6',
  保:'M3.9 .5Q3 3 .4 6 M2.6 3.5L2.5 11.5 M5 1.4L10.6 1L10.5 4.4L5 4.8Z M7.6 4.6L7.7 11.7 M4 6.9L11.5 6.6 M7.4 7Q6 9 3.9 10.5 M8 7L11.6 10.5',
  温:'M.9 .9L2.7 2.2 M.4 4.6L2.4 5.5 M1 10.9L2.8 7.3 M4.9 1L10.4 .9L10.2 5.5L4.7 5.7Z M4.9 3.4L10.1 3.2 M4 10.5L4 7.3L11 7L10.8 10.5 M6.1 7.4L6.2 10.4 M8.5 7.4L8.4 10.4 M3.3 11L11.9 10.8',
  桶:'M.6 3.9L4.6 3.5 M2.7 .5L2.5 11.5 M2.5 4Q1.7 7 .3 8.4 M2.7 5L4.2 6.9 M5.2 1.3L10.7 .8L8.1 3.1 M6.6 2.2L8.3 3.8 M5 11.1L5 4.2L11 3.9L11 10.7L9.7 10.9 M5.2 6.4L10.7 6.1 M5.2 8.4L10.7 8.1 M7.9 4.2L7.9 11.5',
  重:'M9.8 .5L2.3 1.6 M.6 3L11.5 2.6 M6 1.4L6.1 11 M2 4.4L10.1 4L10 8L2.1 8.2Z M2.3 6.3L10.2 6 M1.9 9.5L10.1 9.3 M.6 11.3L11.4 11',
  庆:'M5.6 .3L6.7 1.9 M1 11Q2 9.6 2 6L2 2.8L11.2 2.3 M3.2 6.2L11.2 5.6 M7 3.6Q6.9 9.9 3.2 11.2 M7.1 6.3Q8.3 9.2 11.6 11.3',
  厂:'M11.4 1.4L2 2.1L1.9 5Q2 8.6 .6 11.3'
}
function stamp(word,x,y,size,colour,spacing=1){
  let out=''
  for(const ch of word){
    out+='<path d="'+letters[ch]+'" transform="translate('+x+' '+y+') scale('+(size/12)+')"/>'
    x+=size+spacing
  }
  return '<g stroke="'+colour+'" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width=".96">'+out+'</g>'
}

function scratches(){
  const r=rng(5118)
  const paths=Array.from({length:6},()=>[])
  for(let i=0;i<410;i++){
    const x=r(1,397),y=r(2,181)
    paths[i%6].push('M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+r(.35,4).toFixed(1)+' '+r(-.8,.35).toFixed(1))
  }
  return paths.map((marks,i)=>'<path fill="none" d="'+marks.join('')+'" stroke="'+
    (i%3?'#fdf4d6':'#6c3918')+'" opacity="'+(.10+.045*i)+'"/>').join('')
}

const sheet=`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="184" viewBox="0 0 400 184">
<defs>
 <linearGradient id="paper" x1="0" y1="0" x2=".3" y2="1">
  <stop stop-color="#ba9969"/><stop offset=".24" stop-color="#edd59f"/><stop offset=".74" stop-color="#f2dcaa"/><stop offset="1" stop-color="#d7b477"/>
 </linearGradient>
 <linearGradient id="tin" x1="0" y1="0" x2=".7" y2=".9">
  <stop stop-color="#d6b874"/><stop offset=".4" stop-color="#fff0ba"/><stop offset="1" stop-color="#bc9654"/>
 </linearGradient>
</defs>
<path fill="url(#paper)" d="M0 0H400V184H0Z"/>
<g stroke="#3b6284" opacity=".23" fill="none">
 <path d="M4 27L238 26M3 55L238 54M4 83L238 82M4 111L238 110M4 139L238 138M4 167L237 166"/>
 <path stroke="#b95431" d="M13 3L11 181M16 4L14 181"/>
</g>
<path d="M0 140Q12 136 23 153T52 179L0 184Z M179 2L232 2L241 29Q218 41 205 21Z" fill="#9b4818" opacity=".18"/>
<path d="M16 155Q23 152 32 164L41 175" stroke="#985516" opacity=".33" fill="none"/>
<circle cx="26" cy="131" r="4.5" fill="#98531e" opacity=".33"/>
<circle cx="32" cy="140" r="1.8" fill="#98531e" opacity=".54"/>
<g fill="#203342" transform="translate(2 -1) rotate(-5 44 91)">
 <path d="M20 59Q21 54 30 55Q52 53 65 50Q74 50 72 54Q68 55 52 56L28 60Q22 62 20 59Z"/>
 <path d="M18 91Q19 89 32 88L40 86Q45 88 41 90L21 94Z M31 90L35 92Q34 101 20 114L16 115Q28 101 31 90Z M24 105L28 104L28 127Q27 132 24 129Z M26 105Q39 99 40 103L38 123L34 125L36 106L27 108Z M26 123L37 120L37 124L25 126Z"/>
 <path d="M52 79Q59 79 59 86L56 87L51 82Z M44 87Q45 89 43 99Q40 100 40 96Z M43 89Q57 88 69 85Q79 84 69 96L66 96L68 89L45 92Z M52 96Q52 103 42 113L40 111L48 96Z M50 101Q56 97 59 99Q61 104 54 118Q49 128 39 132Q50 119 55 103L49 105Z M44 109Q53 110 52 115Q50 117 43 111Z M59 99Q67 96 71 98Q72 115 68 116L64 113L67 111L67 101L61 102Z M59 101L63 101L62 125Q70 127 72 118Q77 128 70 130Q56 133 58 125Z"/>
</g>
<g fill="#982716">
 <path d="M73 75Q72 68 83 60L104 37Q111 29 116 39Q117 44 110 72Q107 89 102 115L100 145Q97 159 89 151Q85 146 88 129Q91 105 99 62L80 79Q74 80 73 75Z"/>
 <path d="M142 53Q141 49 151 48L199 38Q209 37 209 44Q208 48 197 48L153 56Q146 58 142 53Z M121 84Q126 79 134 80Q175 76 213 67Q224 66 222 73Q215 78 205 77L132 89Q121 92 121 84Z"/>
 <path d="M152 84Q161 79 163 85Q163 98 156 112Q146 132 129 142L115 148Q134 131 146 108Q152 93 152 84Z M180 79Q190 76 190 84Q184 102 183 125Q185 134 210 128Q218 126 222 104Q230 126 223 135Q212 145 185 140Q169 139 174 114L178 96Z"/>
 <path opacity=".57" d="M91 92L87 139L85 129Z M127 146Q157 123 162 100Q152 135 127 146Z"/>
</g>
<path fill="none" stroke="#f8dfae" stroke-width="1.1" opacity=".69" d="M96 109Q100 74 105 59 M133 86L174 79 M182 93L179 110 M189 136Q213 139 219 130"/>
<path fill="none" stroke="#834621" opacity=".19" stroke-width="2" d="M6 101L101 97L234 91 M128 3L124 80L127 181"/>
<path fill="none" stroke="#ffface" opacity=".46" stroke-width="2" d="M7 103L100 99L236 93 M130 3L126 81L129 180"/>
<path fill="none" stroke="#905c24" opacity=".19" stroke-width="2.3" d="M170 178C173 164 201 148 223 162L238 176"/>
<path fill="#a67642" opacity=".23" d="M62 4L77 4L71 28L66 33L63 21Z M6 146Q21 140 28 154L18 150Z"/>
<path fill="url(#tin)" d="M241 0H400V106H241Z"/>
<rect x="248" y="7" width="145" height="92" rx="6" fill="#92251e" stroke="#75361e" stroke-width="2"/>
<rect x="251" y="10" width="139" height="86" rx="5" fill="none" stroke="#ecd082"/>
<circle cx="278" cy="43" r="20" fill="#f5d989"/>
<circle cx="282" cy="37" r="8" fill="#ac3222"/>
<path fill="#A12b20" d="M257 51L270 33L278 47L284 42L296 55L287 50L276 52L267 49Z"/>
<path fill="none" stroke="#f5d989" stroke-width="2" d="M258 58Q269 54 276 58T296 58M265 64Q271 62 278 64T291 63"/>
${stamp('江花牌',306,19,23,'#ffdf91',3)}
${stamp('保温桶',316,49,16,'#f9dfa0',4)}
<path d="M254 70H387V93H254Z" fill="#f1d89c"/>
${stamp('重庆江花保温厂',260,74,15,'#872719',2.6)}
<path fill="#b58c51" opacity=".92" d="M245 15L249 16L254 12L253 18L249 20L247 28Z M280 5L296 7L298 10L291 9L287 11L281 10Z M381 99L396 88L396 97Z M391 27L389 45L386 42L387 36L384 39L385 31Z M254 97L274 99L270 97L266 91L259 92L258 95Z"/>
<path fill="none" stroke="#f3dca3" stroke-width=".8" opacity=".57" d="M251 57L270 47 M247 59L253 55 M266 47L289 37 M316 34L320 31 M366 95L387 89 M373 64L392 58 M299 89L359 76"/>
<path d="M241 107H400V184H241Z" fill="#e6cfa4"/>
<path d="M243 111L288 110L284 116Q276 121 270 116L251 125L243 122Z M349 110L370 112Q365 128 358 128Q352 128 349 110Z M387 181Q381 170 391 163L396 154L399 180Z" fill="#924426" opacity=".34"/>
<circle cx="358" cy="134" r="3.3" fill="#712707" opacity=".29"/>
<path d="M244 119L398 116 M243 174L396 171" stroke="#ad6350" stroke-width="1.5"/>
<g fill="#37221e">
 <path d="M278 123Q272 136 261 144L273 141L283 133Q282 141 267 153L281 150Q271 157 257 158Q260 151 269 145Q261 149 255 147Q269 130 271 123Z M255 165Q268 162 281 156Q272 166 259 169Z M286 129Q306 129 314 126Q319 126 316 130L289 134Z M296 132L303 131L301 162L296 162Z M282 164L317 159Q322 159 321 163L285 168Z"/>
 <path d="M328 128L333 134L331 139L326 132Z M337 122L341 124L339 169L335 171Z M345 128L349 130L341 139L340 137Z M325 141L348 138L348 142L325 145Z M336 144Q333 157 324 164L323 161L333 143Z M339 145L349 151L348 155L340 149Z M364 120Q371 120 369 126L366 127Z M349 171Q354 153 352 130L388 126L389 129L357 133Q358 161 349 171Z M358 137L383 134L382 150L359 153L359 150L378 147L379 138L359 141Z M367 132L371 132L370 154L367 154Z M357 144L389 140L390 143L357 147Z M359 155L364 155L363 170L359 171Z M361 156L383 154L382 169L378 168L379 158L362 160Z M362 166L380 165L380 168L362 170Z"/>
</g>
${scratches()}
</svg>`

addCard(key,widthPx,heightPx,sheet)
const card={key,widthPx,heightPx,w:.158,h:.118,label:'一碗1元',bg:0xdcc59c,fg:0x942619,kind:'vector'}
const pieces={price:[4,4,235,176],maker:[245,4,151,98],syrup:[245,111,151,69]}
export function cartPrint(world){
  let uv=cardUV(world.printed,key)
  if(!uv){
    let id=world.labels.indexOf(card)
    if(id<0)id=world.labels.push(card)-1
    uv=[id,0,1,1]
  }
  return (part,x=0,y=0,w=1,h=1)=>{
    const [left,top,width,height]=pieces[part]
    return [uv[0]+uv[2]*(left+x*width)/widthPx,
      uv[1]+uv[3]*(1-(top+height-y*height)/heightPx),uv[2]*w*width/widthPx,uv[3]*h*height/heightPx]
  }
}
