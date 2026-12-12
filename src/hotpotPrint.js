import { M, cos, sin, rng } from './math.js'
import { addCard } from './inkAtlas.js'
import { inkPaths } from './glyphs.js'

// Each illustration is an inline SVG. The same packed sign atlas is used for
// the paper, glass and chalk surfaces on both WebGL and WebGPU.
export function registerPrint(id,label,widthPx,heightPx,bg,fg,svg){
  const key='hotpot/'+id
  addCard(key,widthPx,heightPx,
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+widthPx+' '+heightPx+
    '" width="'+widthPx+'" height="'+heightPx+'">'+svg+'</svg>')
  const page={label,key,widthPx,heightPx,w:widthPx,h:heightPx,bg,fg,kind:'number'}
  return f=>{
    let n=f.w.labels.indexOf(page)
    if(n<0)n=f.w.labels.push(page)-1
    return [n+.001,.001,.998,.998]
  }
}

const strokes={
  山:'131a a3aa 1aaa 616a',
  城:'032343 2129 0a49 53483b 53c3 5585877a 8186879bbab8 b6986b 91a2',
  啤:'0209 02323909 8153 5357 53b3b757 55b5 846738 49b9 878c',
  酒:'1123 0436 1b38 41b1 6164 8184 545b 54a4ab5b 646755 848796 5898',
  知:'2104 1353 0666 33371b 375a 737a 73b3ba7a',
  心:'1428 34376aaab8 4153 94b7',
  朋:'1216060b 12525a4b 1555 1757 72775b 72b2ba9b 75a5 77a7',
  友:'1383b2 51460b 4585895b 5689bb',
}

function words(text,x,y,size,color,line,lean=-.097){
  let paths=''
  for(let i=0;i<text.length;i++){
    const pathsForChar=strokes[text[i]]||inkPaths[text[i]]
    for(const stroke of pathsForChar.split(' ')){
      paths+='<path d="'
      for(let j=0;j+1<stroke.length;j+=2){
        const a=parseInt(stroke[j],16),b=parseInt(stroke[j+1],16)
        paths+=(j?'L':'M')+(a+13*i)+' '+b
      }
      paths+='"/>'
    }
  }
  return '<g transform="translate('+x+' '+y+') scale('+size/12+') matrix(1 0 '+lean+
    ' 1 0 0)" fill="none" stroke="'+color+'" stroke-width="'+line+
    '" stroke-linecap="square" stroke-linejoin="round">'+paths+'</g>'
}

// An original local beer advertisement. The sunset, river boats, bridge and
// the stepped bank behind the glass are all drawn in the same four inks.
function beerPoster(){
  const rand=rng(89071)
  let hills='',windows='',bubbles='',wear=''
  for(let j=0;j<2;j++){
    let path='M23 361'
    for(let i=0;i<=47;i++){
      const x=23+i*8
      const y=202+j*37-22*cos(.26*i+j*2.8)+16*sin(.56*i-j*3)+rand(-4,6)
      path+=' L'+x+' '+Math.round(y)
    }
    hills+='<path d="'+path+' V362Z" fill="'+(j?'#337162':'#7a8e6a')+'"/>'
  }
  for(let i=0;i<34;i++){
    const x=23+i*11,y=Math.round(248+27*sin(.23*i)-rand(0,24))
    const color=['#355b4a','#305342','#255c50','#587560'][i%4]
    windows+='<rect x="'+x+'" y="'+y+'" width="12" height="'+(322-y)+'" fill="'+color+'"/>'
    for(let j=0;j<4;j++){
      const u=x+2+j%2*5,v=y+6+7*Math.floor(j/2)
      if(rand()<.56)windows+='<rect x="'+u+'" y="'+v+'" width="3" height="4" fill="#eeca84"/>'
    }
  }
  for(let i=0;i<97;i++){
    const x=Math.floor(rand(123,221)),y=Math.floor(rand(279,409))
    const radius=rand(.71,2.2).toFixed(1)
    bubbles+='<circle cx="'+x+'" cy="'+y+'" r="'+radius+'"/>'
  }
  for(let i=0;i<387;i++){
    const x=Math.floor(rand(0,420)),y=Math.floor(rand(0,552))
    const w=rand(.1,2.6).toFixed(1),h=rand(.31,2.67).toFixed(1)
    wear+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+
      (i%6===0?'#432d21':'#f5e8bd')+'"/>'
  }
  return `<defs>
  <linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#b6bea1"/><stop offset=".54" stop-color="#f7d898"/><stop offset="1" stop-color="#e89651"/>
  </linearGradient>
  <linearGradient id="green">
    <stop stop-color="#163023"/><stop offset=".18" stop-color="#49764a"/><stop offset=".25" stop-color="#a4ac69"/>
    <stop offset=".29" stop-color="#5f812e"/><stop offset=".64" stop-color="#12472c"/><stop offset="1" stop-color="#071d17"/>
  </linearGradient>
  <linearGradient id="ale">
    <stop stop-color="#f8d878"/><stop offset=".3" stop-color="#e69c27"/>
    <stop offset=".75" stop-color="#b95a0f"/><stop offset="1" stop-color="#f0ae24"/>
  </linearGradient>
  <linearGradient id="fold">
    <stop stop-color="#432e1d" stop-opacity=".41"/><stop offset=".04" stop-color="#e7a44c" stop-opacity=".12"/>
    <stop offset=".47" stop-color="#efda91" stop-opacity=".03"/><stop offset=".499" stop-color="#533b24" stop-opacity=".18"/>
    <stop offset=".503" stop-color="#ffffdc" stop-opacity=".21"/><stop offset=".526" stop-color="#d5b778" stop-opacity=".07"/>
    <stop offset=".91" stop-color="#eb9658" stop-opacity=".08"/><stop offset="1" stop-color="#3b341b" stop-opacity=".39"/>
  </linearGradient>
  </defs>
  <rect width="420" height="552" fill="#d5be87"/>
  <rect x="10" y="12" width="400" height="529" fill="#eee0b3" stroke="#99503a" stroke-width="2"/>
  <rect x="23" y="24" width="374" height="504" fill="#1e4f40"/>
  <rect x="23" y="96" width="374" height="216" fill="url(#sky)"/>
  <circle cx="118" cy="188" r="58" fill="#ed873a"/>
  <path d="M36 149h113l-41 4H57m81 12h94l-53 4h-49m-84 18h114l-41 3H27" fill="#f6deb3" />
  ${hills}${windows}
  <path d="M23 313H397V401H23" fill="#598777"/>
  <path d="M23 308H397M23 313H397M67 309V341M73 309v32M236 309V342M242 309V342" stroke="#f6d99c" stroke-width="4"/>
  <path d="M4 330 Q36 298 68 326 Q150 292 238 326 Q290 302 381 326" stroke="#dcb16d" stroke-width="5" fill="none"/>
  <path d="M22 371 Q47 339 128 351 Q229 366 307 343 L397 337V448H22" fill="#2c6552"/>
  <g stroke="#eed18a" stroke-width="1.7"><path d="M33 351H81M47 357H105M67 362H98M23 339h46m15-5h65m-49-4h31"/></g>
  <ellipse cx="234" cy="435" rx="146" ry="14" fill="#123726"/>
  <g transform="rotate(7 306 289)">
   <path d="M267 416V275Q267 251 278 237Q289 215 293 139H326Q328 211 341 237Q353 254 353 275V415Q353 431 338 434H282Q267 433 267 416" fill="url(#green)" stroke="#203322" stroke-width="5"/>
   <rect x="290" y="132" width="39" height="15" rx="4" fill="#92733f"/>
   <path d="M295 135H325M291 145H326M266 409H351" stroke="#e5bf72" stroke-width="3"/>
   <path d="M289 167Q309 174 329 167L332 195Q306 207 286 195Z" fill="#f4dc9d"/>
   <path d="M271 279Q308 288 351 279V363Q308 372 271 363Z" fill="#e9ce8c" stroke="#8e2816" stroke-width="4"/>
   <path d="M273 293L287 286L302 299L316 288L328 298L349 292V309H273Z" fill="#1a5733"/>
   <path d="M279 314H344V341H279Z" fill="#9d321b"/>
   ${words('山城啤酒',283,319,13,'#f8e5b0',1.25)}
   <path d="M280 350H342M287 355H338" stroke="#316037" stroke-width="3"/>
   <path d="M298 202Q295 226 286 244M281 252L278 268M278 376V401" stroke="#fff1cd" stroke-width="5" stroke-linecap="round" fill="none"/>
  </g>
  <path d="M225 285C303 269 295 394 226 387" stroke="#ded7b9" stroke-width="17" fill="none"/>
  <path d="M225 288C288 269 285 379 226 382" stroke="#f7eac1" stroke-width="4" fill="none"/>
  <path d="M109 260H236L228 414Q225 432 176 432Q120 432 116 416Z" fill="url(#ale)" stroke="#f9e5b1" stroke-width="8"/>
  <g fill="#ffe99d">${bubbles}</g>
  <path d="M131 282L135 403M152 284L155 418M213 279L209 410" stroke="#ffedac" stroke-width="6" opacity=".69"/>
  <path d="M103 266Q84 231 115 224Q120 199 148 214Q170 193 196 218Q220 206 232 233Q267 241 240 278L225 278Q219 314 203 300Q198 293 199 278Q174 269 153 282Q132 293 126 311Q117 321 109 305Z" fill="#fff4cd"/>
  <path d="M125 265Q156 277 175 260Q193 271 214 265M151 246Q165 233 174 242" stroke="#edd79b" stroke-width="5" fill="none"/>
  <path d="M36 447H382M36 513H381" stroke="#e5ca8b" stroke-width="2"/>
  ${words('山城啤酒',62,37,72,'#102f24',1.71)}
  ${words('山城啤酒',61,33,72,'#f1d395',1.24)}
  ${words('知心朋友',93,455,54,'#f4d99d',1.17,-.153)}
  <rect width="420" height="552" fill="url(#fold)"/>
  <g opacity=".52">${wear}</g>
  <g fill="#ad9062"><path d="M0 29L37 12L31 0H0M420 7L402 5L410 32L420 33M420 552H383L412 522L415 515L420 509Z"/></g>`
}
const posterUV=registerPrint('beer','山城啤酒',420,552,0xe4ce93,0x1d513c,beerPoster())

export function drinksPoster(f){
  const w=.624,h=.82
  f.panel(-.009,-.004,-.005,w+.007,h+.005,M.cloth,0x8d7c62,.77)
  const [u,v,du,dv]=posterUV(f)
  // The lower edge has lifted off the wall, and the centre remains creased
  // where the advertisement was folded lengthwise before pasting.
  const point=(i,j)=>{
    const curl=(j===0?.006*(1+.67*sin(2.46*i))+.011*(i===0||i===6):0)
    const z=-.009-.005*(i===3)-curl-(i===6?.006:0)
    return [w*(i/6-.5),h*(j/3-.5)+.005*(i/3),z]
  }
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    f.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.sign,0xffffff,1,
      [u+du*i/6,v+dv*j/3,du/6,dv/3])
  }
  for(const s of [-1,1]){
    f.panel(.228*s,.412,-.017,.067,.033,M.cloth,0xbda678)
    f.bar([s*.272,.361,-.011],[s*.272,.361,-.018],.0057,M.metal,0x887557,6,.0053,1)
  }
}
