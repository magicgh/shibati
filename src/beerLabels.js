import { addCard, cardUV } from './inkAtlas.js'
import { printCN as cn, roman } from './beerType.js'
import { rng } from './math.js'

// Redrawn, not scans. The rear of the 468 mL Guobin bottle is visible in
// cq315xf.com/News/View.aspx?ID=8665 (2011). The type and foil on its front
// are a period reconstruction based on the related clear Shancheng bottle
// in sohu.com/a/424016939_100158129. No post-2014 hotpot logo.
// The Tsingtao pavilion is from the pre-boxed wordmark period, see p. 5
// of tsingtao.com.cn/TsingTao/upload/Attachment/20191017/2008z.pdf.
// Snow's original diagonal ice wall and climber predate the redrawn label
// compared at foodtalks.cn/news/42995. The labels are approximate.
const width=704,height=432
const parts={
  body:[5,5,352,422,320,390],
  neck:[367,5,332,154,332,154],
  back:[367,169,240,258,240,258],
  lid:[617,169,82,82,82,82]
}
const serif='Times New Roman,Liberation Serif,serif'
const gold='url(#gold)',silver='url(#silver)',red='#bb1c18'
const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
const at=(x,y,s,art)=>group('translate('+x+' '+y+') scale('+s+')',art)
const circle=(cx,cy,r,fill,stroke='none',width=1)=>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const defs=`<defs>
  <pattern id="grain" patternUnits="userSpaceOnUse" width="42" height="38">
    <path stroke="#fffff4" stroke-width=".67" d="M0 3H42M0 15H42M0 18H42M0 27H42M0 31H42" opacity=".23"/>
    <path stroke="#41281c" stroke-width=".62" d="M0 6H42M0 11H42M0 24H42M0 36H42" opacity=".14"/>
    ${repeat(21,i=>circle(i*72.5%42,i*47.8%38,.32+i%4*.06,i%2?'#f5eecd':'#926644'))}
  </pattern>
  <linearGradient id="gold"><stop stop-color="#915930"/><stop offset=".22" stop-color="#dfac48"/><stop offset=".4" stop-color="#ffeab0"/><stop offset=".66" stop-color="#c88d34"/><stop offset=".84" stop-color="#f9d688"/><stop offset="1" stop-color="#a46b22"/></linearGradient>
  <linearGradient id="collar">
    <stop stop-color="#613419"/><stop offset=".12" stop-color="#b99055"/><stop offset=".29" stop-color="#e5c28f"/>
    <stop offset=".47" stop-color="#fff5db"/><stop offset=".66" stop-color="#e3d3ba"/><stop offset=".79" stop-color="#d8b578"/>
    <stop offset="1" stop-color="#885022"/>
  </linearGradient>
  <linearGradient id="silver"><stop stop-color="#858e9a"/><stop offset=".21" stop-color="#d2d8db"/><stop offset=".43" stop-color="#fbfaf3"/><stop offset=".61" stop-color="#d5dce0"/><stop offset=".79" stop-color="#aab0bc"/><stop offset="1" stop-color="#e1e0db"/></linearGradient>
  <radialGradient id="jade"><stop stop-color="#137440"/><stop offset="1" stop-color="#014827"/></radialGradient>
  <linearGradient id="ice"><stop stop-color="#3587c7"/><stop offset=".23" stop-color="#162d87"/><stop offset=".57" stop-color="#162463"/><stop offset=".88" stop-color="#164c99"/><stop offset="1" stop-color="#00a5ce"/></linearGradient>
  <linearGradient id="berg" x1="0" y1="1" x2=".55" y2="0"><stop stop-color="#f4eddb"/><stop offset=".25" stop-color="#33bbcf"/><stop offset=".6" stop-color="#0860ab"/><stop offset="1" stop-color="#063680"/></linearGradient>
  <linearGradient id="lager"><stop stop-color="#a2611f"/><stop offset=".23" stop-color="#e2a946"/><stop offset=".48" stop-color="#f4cc6b"/><stop offset=".67" stop-color="#e7b557"/><stop offset=".9" stop-color="#bd7d30"/><stop offset="1" stop-color="#e4ac54"/></linearGradient>
</defs>`

function crest(){
  const curls=repeat(6,i=>group('rotate('+i*60+')',
    '<path d="M0 -5Q-7 -10 -3 -15Q-2 -20 0 -21Q7 -18 5 -11Z" fill="#f6df9c" stroke="#af1d14" stroke-width=".9"/>'))
  const sides=`<path d="M-8 -24C-16 -34 -41 -24 -34 -13C-53 -10 -45 8 -35 6C-38 19 -22 30 -10 22Q-39 27 -46 21C-38 10 -59 1 -45 -15C-50 -31 -32 -38 -24 -30Q-12 -41 -8 -24Z" fill="#3b2319" stroke="#fff0bc" stroke-width="2"/>
    <path d="M-17 -19Q-34 -21 -28 -11C-21 -4 -20 -18 -24 -13M-28 4C-27 16 -42 21 -41 14C-40 8 -35 12 -35 14M-36 -24Q-43 -19 -37 -13" fill="none" stroke="#ffe8ae" stroke-width="2"/>`
  return sides+group('scale(-1 1)',sides)+circle(0,0,25,'#9a1612','#fff4c2',2)+
    circle(0,0,22,'#bc1e17','#d2a343',1.5)+curls+circle(0,0,7,gold,'#f5e5bb',1)
}

function guobin(){
  const spray=`<g fill="none" stroke="#fff7db" stroke-width="1.5">
    <path d="M0 6Q22 -5 35 12C36 -5 66 -6 67 13C94 11 84 39 61 31C35 22 60 11 61 21Q56 25 54 20M7 34C10 18 35 17 34 31C37 47 16 48 19 35C22 31 27 36 23 38M-4 44C16 41 5 59 38 55C87 47 94 40 113 60Q87 46 60 62"/>
    <path d="M8 17Q18 9 30 19M38 12Q50 0 61 10M40 23Q68 54 100 32Q79 50 35 48M-10 65C35 94 73 44 118 69"/>
    </g>`
  const wave=repeat(11,i=>`<path d="M${-i*6} 349C51 346 57 ${269+i*4} 107 ${292+i*3}S159 368 191 330Q211 305 185 308Q167 317 183 320" stroke="#ffefc0" stroke-width="1.7" fill="none"/>`)
  const title=cn('国宾',86,105,151,106,red,1.65,.96,'#fff8dd')
  const stamp=crest()
  return {
    body:`<rect x="-5" y="-5" width="330" height="400" fill="url(#lager)"/>
      <g opacity=".79">${at(-11,9,1.17,spray)}${group('translate(325 7) scale(-1.12 1.12)',spray)}
        ${wave}${group('translate(324 242) scale(-1.1 1.35)',spray)}</g>
      <path d="M0 4H320M0 347H320M0 388H320" stroke="#784021" stroke-width="2"/>
      <path d="M0 356H62L72 361L62 366H0M320 356H258L248 361L258 366H320" fill="#b3211c"/>
      <path d="M123 35Q149 3 160 11Q181 6 198 35Z" fill="#fff5d6"/>
      ${roman('1958',143,30,34,19,'#372221',800,serif)}
      ${at(160,67,1.05,stamp)}
      ${cn('国宾',87,108,151,106,'#653516',1.86)}
      ${title}
      ${cn('山城啤酒',107,222,106,32,'#641f13',1.76,.65)}
      ${group('translate(8 0) skewX(-12)',roman('Shancheng Beer',106,289,211,38,'#392b25',500,serif))}
      <rect x="255" y="306" width="20" height="31" fill="none" rx="2" stroke="#9b2915" stroke-width="2"/>
      ${cn('山城',258,308,15,28,'#9b2915',1.8,0,'',true)}
      ${roman('9.5°P',19,328,32,15,'#632b13')}
      ${roman('468 mL',205,330,41,14,'#632b13')}
      ${cn('重庆啤酒股份有限公司',73,355,174,22,'#3d2819',1.52)}`,
    neck:`<rect x="-5" y="-5" width="342" height="164" fill="url(#collar)"/>
      <g opacity=".48">${repeat(4,j=>repeat(4,i=>group('translate('+(i*98-j*16)+' '+(35+j*32)+') rotate(-23)',roman('Shancheng',0,0,89,22,'#fff8dc',400,serif))))}</g>
      <path d="M0 0H332V8H0ZM0 104H332V154H0Z" fill="#39231b"/>
      <path d="M0 2H332M0 106H332M0 146H332" stroke="url(#gold)" stroke-width="3"/>
      <path d="M0 95H332M0 153H332" stroke="#a52a1c" stroke-width="7"/>
      <path d="M0 110H332M0 142H332" stroke="#e2b565" stroke-dasharray="3 2" stroke-width="1.5"/>
      ${at(166,29,.47,stamp)}${cn('国宾',141,46,51,36,red,1.9,1.05)}
      ${roman('SHANCHENG',123,132,86,16,'#ffe995',800,serif)}
      ${cn('山城啤酒',18,116,59,19,'#ffefc7',1.58)}${cn('山城啤酒',255,116,59,19,'#ffefc7',1.58)}
      <path d="M96 126l7 -4l7 4l-7 4ZM222 126l7 -4l7 4l-7 4Z" fill="url(#gold)"/>`,
    lid:crownPrint('国宾')
  }
}

// Redrawn from the 468 mL bottle on the left of the same reference.
// The joined descender of the 2 and the remaining digits are outlines.
function premium(){
  const key='#221d1d',pale='#fff7df',jade='#187139'
  const edge=(s,paint)=>`<rect x="${s}" y="${s}" width="${320-s*2}" height="${390-s*2}" rx="${160-s}" ry="${119-s}" fill="${paint}"/>`
  const braid=repeat(2,k=>`<rect x="${42+k*3}" y="${42+k*3}" width="${236-k*6}" height="${306-k*6}" rx="115" ry="80" fill="none" stroke="#dbb759" stroke-dasharray="7 5" stroke-dashoffset="${k*3}" stroke-width="2.6"/>`)
  const zero='M24 0 C-9 0 -10 83 21 83 C54 83 56 0 24 0 Z M23 6 C36 6 37 77 22 77 C9 77 11 6 23 6Z'
  const script=`<path d="M4 27 C5 -8 48 -9 48 16 C48 38 21 52 12 66 C67 47 130 109 192 61 C154 122 44 55 0 86 C2 53 35 39 35 16 C35 3 17 1 14 16 Q24 25 12 31 Q7 31 4 27Z"/>
    <path d="${zero}" transform="translate(53 0) scale(.862 .814)"/>
    <path d="${zero}" transform="translate(99 1) scale(.862 .904)"/>
    <path d="M169 0 C149 0 140 23 157 36 C133 48 142 77 166 77 C191 77 196 51 178 36 C197 20 188 0 169 0 Z M168 5 C181 5 182 28 172 33 C157 26 155 5 168 5 Z M162 40 C182 53 177 72 166 72 C151 72 150 52 162 40 Z"/>`
  const inks=(x,y,ink,edge,pen)=>group('translate('+x+' '+y+') skewX(-14) scale(.97 1)',
    `<g fill="${ink}" fill-rule="evenodd" stroke="${edge}" stroke-width="${pen}" stroke-linejoin="round">${script}</g>`)
  const arc=(text,y,offset,spread,size)=>Array.from(text,(ch,i)=>{
    const a=2*spread*(i/(text.length-1)-.5)
    const ht=y+offset*(1-Math.cos(a))
    return group('translate('+(160+130*Math.sin(a))+' '+ht+') rotate('+(a*offset*.53)+')',roman(ch,-size*.32,0,size*.64,size,pale,700,serif))
  }).join('')
  return {
    body:`<rect width="320" height="390" fill="#a4131d"/>${edge(10,gold)}${edge(15,key)}
      ${edge(37,gold)}${edge(39,'#461e16')}${braid}${edge(48,'#fffaec')}
      ${arc('THE PREMIUM QUALITY',33,94,1.16,17)}
      ${arc('ONE THOUSAND NINE HUNDRED AND FIFTY EIGHT',372,-92,1.18,9)}
      ${roman('1958',143,66,34,12,key,800,serif)}${at(160,91,.72,crest())}
      <path fill="${jade}" stroke="#d4a354" stroke-width="2" d="M60 109H135Q160 93 185 109H260L244 121L234 144H86L76 121Z"/>
      ${cn('山城啤酒',99,113,122,26,pale,1.8)}
      ${inks(76,155,'#4c1519','#561015',2)}${inks(74,153,red,'#4a1114',1.4)}
      <path d="M85 253H235Q239 297 209 297H176L160 307L144 297H111Q81 297 85 253Z" fill="${jade}" stroke="#caa456" stroke-width="2"/>
      ${group('translate(38 0) skewX(-8)',roman('BEER',111,286,99,35,pale,800,serif))}
      ${cn('净含量',109,312,42,14,key)}${roman('468 mL',155,325,50,15,key)}`,
    neck:`<rect x="-5" y="-5" width="342" height="164" fill="url(#silver)"/>
      <path d="M0 0H332V25H0ZM0 128H332V154H0Z" fill="${key}"/>
      <path d="M0 4H332M0 150H332" stroke="${red}" stroke-width="7"/>
      <path d="M0 16H332M0 136H127M205 136H332" stroke="#e6c467" stroke-width="2" stroke-dasharray="4 2"/>
      ${roman('1958',156,36,20,10,key)}${at(166,52,.52,crest())}
      <path d="M0 68Q166 56 332 68V97Q166 85 0 97Z" fill="${red}" stroke="#ce9f4f" stroke-width="3"/>
      ${roman('Shancheng Beer',110,83,112,16,pale,700,serif)}
      ${cn('山城啤酒',134,99,65,20,key,1.52)}${roman('CHONGQING',131,140,71,10,pale)}`,
    lid:crownPrint('山城',key)
  }
}

function crownPrint(name,key='#34221a'){
  const nicks=repeat(21,i=>group('rotate('+(i*360/21)+' 41 41)','<path d="M41 1L41 4" stroke="#bc9757" stroke-width="2"/>'))
  return circle(41,41,44,key)+circle(41,41,35,'#241f21','#cba756',1.5)+nicks+
    at(41,33,.45,crest())+cn(name,26,48,30,15,'#ffde98',1.9)
}

function pavilion(){
  const gilt=repeat(9,i=>group('rotate('+(13+12*i)+')',
    '<path d="M0 -38Q1 -46 7 -45Q7 -39 0 -38M0 -38Q-6 -44 -4 -46Q1 -45 0 -38" fill="#ffd169"/>'))
  const water=repeat(4,i=>`<path d="M${-28+i*2} ${8+4*i} q3 -2 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0" stroke="#f5f1d8" stroke-width="1.6" fill="none"/>`)
  return circle(0,0,48,'#991d1c','#efbf58',3)+circle(0,0,35,'#093e7c','#ffd868',2)+
    gilt+group('scale(-1 1)',gilt)+water+`<path d="M0 -28V-20M-12 -17L0 -22L12 -17ZM-5 -16V-12H5V-16M-19 -10L0 -15L19 -10ZM-14 -8V-4H14V-8M-26 0L0 -8L26 0ZM-27 5H27M-22 3H22" stroke="#fff7db" stroke-width="1.7" fill="#fff7db"/>
    <path d="M-17 -7V3M-12 -6V3M-7 -5V3M-2 -5V3M3 -5V3M8 -5V3M13 -6V3M18 -7V3" stroke="#fff7db" stroke-width="1.4"/>
    <path d="M-18 34Q0 53 18 34Q1 57 -18 34Z" fill="#ffcf73"/>`
}

function tsingtao(){
  const pagoda=pavilion()
  const border=(d,fill)=>`<rect x="${d}" y="${d}" width="${320-d*2}" height="${390-d*2}" rx="${160-d}" ry="${119-d}" fill="${fill}"/>`
  const barley=repeat(10,i=>group('rotate('+(24+6*i)+')',
    '<path d="M0 -126Q2 -134 11 -137Q11 -128 0 -126M0 -126Q0 -119 9 -115Q10 -122 0 -126" fill="#442c19"/>'))
  const wreath=group('translate(160 124) scale(1 .85)',barley)+group('translate(160 124) scale(-1 .85)',barley)
  const name=(w,h,x,y,edge,fill)=>roman('TSINGTAO',x,y,w,h,fill,900,serif,edge,h*.123)
  return {
    body:`<rect x="-5" y="-5" width="330" height="400" fill="url(#gold)"/>
      ${border(5,'#fffdf0')}${border(25,gold)}${border(31,'url(#jade)')}${wreath}
      ${roman('S I N C E   1 9 0 3',110,20,100,13,'#171d12',700,'monospace')}
      <path d="M0 121Q155 131 320 121V238Q160 267 0 238Z" fill="url(#gold)"/>
      <path d="M0 126Q155 136 320 126V234Q160 259 0 234Z" fill="url(#jade)"/>
      ${at(160,101,.94,pagoda)}
      ${name(279,59,22,202,'#153a23','#650f19')}
      ${name(279,59,20,200,'#fff7ee','#c61f21')}
      ${cn('青岛啤酒',76,214,170,39,'#00331d',2.2,1.5,'#00331d')}
      ${cn('青岛啤酒',75,212,170,39,'#fffcef',1.78)}
      ${roman('Tsingtao, the beer brand was established in 1903.',74,268,172,9,'#f6e8c3')}
      ${roman('Brewed with fine ingredients and pure water',77,280,166,9,'#f6e8c3')}
      ${roman('at the original brewery in Tsingtao, China.',84,292,152,9,'#f6e8c3')}
      <g fill="none" stroke="#d4dbb1" stroke-width="1.4">
        <path d="M149 311C130 312 113 299 111 316C109 325 130 327 127 316Q121 304 101 306Q124 315 112 322Q128 333 147 324M146 315C131 305 130 325 140 323Q147 319 139 317"/>
        <path d="M171 311C190 312 207 299 209 316C211 325 190 327 193 316Q199 304 219 306Q196 315 208 322Q192 333 173 324M174 315C189 305 190 325 180 323Q173 319 181 317"/>
        ${circle(160,316,14,'none','#d4dbb1',2)}${circle(160,316,10,'none','#d4dbb1',1)}
      </g>
      ${cn('青',155,311,10,9,'#fff9d3')}
      ${roman('10°P',91,338,31,11,'#fff9d3')}
      ${roman('600mL',184,338,42,11,'#fff9d3')}
      <defs><path id="arch" d="M16 268A144 109 0 0 0 304 268"/></defs>
      <text fill="#221f18" font-family="Arial,sans-serif" font-weight="bold" font-size="13"><textPath href="#arch" startOffset="50%" text-anchor="middle">★　F R O M　C H I N A　T O　T H E　W O R L D　★</textPath></text>`,
    neck:`<rect x="-5" y="-5" width="342" height="164" fill="url(#silver)"/>
      <path d="M0 4H332M0 149H332" stroke="url(#gold)" stroke-width="12"/>
      ${at(166,31,.385,pagoda)}
      <path d="M115 51Q166 34 217 51V66H115Z" fill="#ac1916" stroke="#d39d42" stroke-width="2.3"/>
      ${name(94,16,119,63,'#7b3419','#fff7da')}
      ${cn('青岛啤酒',139,71,54,12,'#931619',1.8)}
      ${cn('经典',141,92,50,22,'#153427',1.76,1.8)}
      <path d="M0 131H332" stroke="#004228" stroke-width="20"/>
      <path d="M0 131H111M221 131H332" stroke="#e4cf9c" stroke-width="2"/>
      ${roman('L A G E R   B E E R',120,135,92,12,'#fff7db')}`,
    lid:circle(41,41,43,gold)+circle(41,41,34,'#ffe6ae','#af7939',1.5)+
      at(41,33,.43,pagoda)+name(53,12,14,59,'#fffbe1','#a32322')
  }
}

function snow(){
  const flake=(x,y,size,ink)=>at(x,y,size,
    `<g fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="square">${repeat(6,i=>`<path transform="rotate(${60*i})" d="M0 0V-18M-6 -13L0 -8L6 -13"/>`)}</g>`)
  const mark=ink=>cn('雪',-30,-59,63,55,ink,1.64)+
    `<path d="M-31 9H-17V-1H-5V9H6V-1H18V9H31V19H18L28 26L17 32L13 30V42Q13 45 18 45H31L29 55H11Q2 56 2 47V37L-7 44L-10 53H-22V41L-29 45L-34 36L-19 23L-10 25V20H-30Z" fill="${ink}"/>`
  const peak=`<path d="M0 390V350L49 365L90 339L109 343L157 300L170 303L196 287L217 299L255 269L320 301V399H0Z" fill="url(#berg)"/>
    <path d="M51 369L90 339L109 343L157 300L170 303L196 287L217 299L255 269L298 290L266 282L282 310L255 278L255 288L243 310L218 329L225 308L213 312L196 295L186 321L185 301L170 323L174 310L159 312L143 334L145 319L106 353L106 346L84 362L97 345Z" fill="#edf9f1"/>
    <path d="M177 336L218 303L207 328L238 315L212 348L237 339L246 320L258 341Q262 303 308 322L334 365H194Z" fill="#53bad0" opacity=".56"/>`
  const wall=`<path d="M-4 -5H234L216 45L201 100L171 162L159 205L103 301L59 379L65 349L43 381L48 359L38 372L28 365L21 391L17 379L6 390L-4 391Z" fill="url(#ice)"/>
    <path d="M193 9L179 38L165 121L156 119L174 87L147 126L161 74L169 71L163 121L197 16M118 302L132 222L115 257L87 269L138 197L118 279L142 224" fill="#3a73bd" opacity=".32"/>
    <path d="M213 1L190 59L204 53L171 129L183 115L159 177L183 134L191 100L212 39L206 46L217 2ZM144 208L99 298L81 327L105 266L90 285L129 213L131 225" fill="#2374bb" opacity=".55"/>`
  const climber=`<g transform="translate(183 48)" fill="#142869">
    <path d="M0 82L17 65L27 63L41 45L20 49Q14 46 18 40L28 31L14 22L12 12L18 13L23 20L38 25Q44 19 49 22L55 30L52 51L43 57L38 65L25 71L21 77L-3 88ZM32 38L43 38L38 34Z" fill-rule="evenodd"/>
    <path d="M49 26C56 18 69 22 69 31V39L64 42L68 46L63 57L52 57L50 52M35 17L33 12Q32 3 41 4Q51 7 47 15L50 23L41 26L39 20Z"/>
    <path d="M27 19L5 -11M51 37Q38 34 25 6M23 18L8 9" fill="none" stroke="#142869" stroke-width="2.5"/>
    </g>`
  return {
    body:`<rect x="-5" y="-5" width="330" height="400" fill="url(#silver)"/>
      <path d="M213 0H321V278L238 148L219 81L199 66Z" fill="#75c5d6"/>
      ${peak}${wall}${climber}
      ${at(104,96,1.02,mark('#091b53'))}${at(100,92,1.02,mark('#fffbed'))}${flake(90,116,.78,'#182968')}
      ${group('translate(70 158) rotate(90)',roman('SNOW',0,0,109,31,'#fffbed',900))}
      ${cn('啤酒',100,157,30,60,'#fffbed',1.97,0,'',true)}
      ${group('translate(109 220) rotate(90)',roman('BEER',0,0,46,14,'#fffbed',900))}
      ${group('translate(186 158) skewX(-17)',cn('勇闯天涯',3,2,44,137,'#f5f4ea',2.66,0,'',true)+cn('勇闯天涯',0,0,44,137,'#0f3287',1.72,0,'',true))}
      ${roman('8°P',22,29,35,18,'#f2fbfe')}
      ${cn('净含量',162,349,57,17,'#0b2a71',1.55)}
      ${roman('500 mL',222,364,68,21,'#0b2a71')}`,
    neck:`<rect x="-5" y="-5" width="342" height="164" fill="url(#silver)"/>
      <path d="M0 -4H101L131 90L119 61L143 154H0Z" fill="url(#ice)"/>
      <path d="M321 154L298 33L304 139L278 10L264 -5H336V162Z" fill="#37a7c2"/>
      <path d="M123 143L99 68L114 95L107 49L137 147M96 142L81 123L37 25L71 66L63 45" fill="#85b3da"/>
      ${at(181,73,.65,mark('#12338b'))}${flake(174,89,.49,'#edf2e8')}
      ${group('translate(145 36) rotate(90)',roman('SNOW',0,0,72,21,'#132d77',900))}`,
    lid:circle(41,41,43,silver)+circle(41,41,32,'#d3dbe1','#133677',1.6)+
      flake(41,34,.99,'#163980')+roman('SNOW',19,62,44,12,'#133677',900)
  }
}

const descriptions={
  cq:['山城国宾','重庆啤酒股份有限公司','CHONGQING BREWERY CO., LTD.','468 mL','9.5°P','#922215','#f4e3b9',guobin],
  cq08:['山城啤酒','重庆啤酒股份有限公司','CHONGQING BREWERY CO., LTD.','468 mL','9°P','#561d14','#faeacd',premium],
  snow:['雪花啤酒','华润雪花啤酒有限公司','CHINA RESOURCES SNOW BREWERIES','500 mL','8°P','#132e72','#e1e5e6',snow],
  tsingtao:['青岛啤酒','青岛啤酒股份有限公司','TSINGTAO BREWERY CO., LTD.','600 mL','10°P','#e7c66a','#004625',tsingtao]
}
function back(brand){
  const [name,company,producer,volume,extract,stroke,paper]=descriptions[brand]
  const cq=brand==='cq'||brand==='cq08',green=brand==='tsingtao'
  const ink=cq?'#342826':green?'#fff9dc':'#0b1b38'
  const rand=rng(name.charCodeAt(1)*17+name.charCodeAt(3))
  let code=''
  for(let x=0;x<=103;){
    const w=rand()>.57?2:1
    code+=`<rect x="${x}" y="0" width="${w}" height="33"/>`
    x+=w+Math.floor(rand(1,3))
  }
  const ingredients=cn('配料',16,59,33,15,ink)+cn('水',67,59,15,15,ink)+
    cn('麦芽',89,59,31,15,ink)+cn('大米',128,59,31,15,ink)+cn('啤酒花',167,59,48,15,ink)+
    repeat(3,i=>circle([85,123,162][i],67,1.3,ink))
  const panel=`<rect x="-5" y="-5" width="250" height="268" fill="${paper}"/>`
  if(cq)return panel+`<rect x="4" y="4" width="232" height="250" fill="#f5efdf" stroke="#962715" stroke-width="9"/>
    <rect x="6" y="6" width="228" height="246" fill="none" stroke="#382314" stroke-width="5"/>
    <rect x="10" y="11" width="220" height="236" fill="none" stroke="#b58946" stroke-width="2"/>
    ${at(48,33,.46,crest())}${cn(name,84,18,108,21,stroke,1.78)}
    ${roman('SHANCHENG • 1958',81,51,116,10,stroke)}
    <g transform="translate(12 9) scale(.91 .94)">${ingredients}</g>
    ${roman('MALT   •   RICE   •   HOPS   •   WATER',31,95,175,10,ink)}
    <path d="M25 102H215M25 126H215M25 188H215" stroke="${stroke}" stroke-width=".9"/>
    ${cn('原麦汁浓度',25,108,58,13,ink)}${roman(extract,86,119,32,11,ink)}
    ${cn('净含量',131,108,38,13,ink)}${roman(volume,173,119,42,12,ink)}
    ${cn(company,31,132,177,16,ink,1.53)}
    ${roman(producer,32,163,176,11,ink)}
    ${roman('9 HENGSHAN EAST ROAD   CHONGQING',35,180,170,9,ink)}
    ${at(23,200,1.04,code)}
    ${cn('生产日期',149,198,62,15,ink)}
    ${cn('见瓶盖',154,220,51,15,ink,1.58)}`
  if(green)return panel+`<rect x="5" y="5" width="230" height="248" rx="23" fill="none" stroke="url(#gold)" stroke-width="4"/>
    ${at(44,37,.43,pavilion())}${cn(name,87,15,100,21,ink,1.78)}
    ${roman('TSINGTAO',83,56,108,21,'#db1a20',800,serif,'#fffbdd',1.7)}
    ${roman('BREWED IN CHINA • SINCE 1903',20,79,200,10,stroke)}
    <path d="M16 88H224M16 146H224" stroke="${stroke}" stroke-width="1"/>
    ${at(4,37,.954,ingredients)}
    ${cn('原麦汁浓度',24,121,63,14,ink)}${roman(extract,89,134,28,14,ink)}
    ${cn('净含量',129,121,39,14,ink)}${roman(volume,174,134,41,13,ink)}
    ${cn(company,25,155,190,14,ink,1.55)}
    ${roman(producer,24,184,192,11,stroke)}
    <rect x="20" y="194" width="117" height="44" fill="#fff7e8"/>
    ${at(26,199,1,code)}
    ${cn('生产日期',147,196,65,15,ink)}
    ${cn('见瓶盖',154,218,50,15,ink,1.61)}`
  return panel+`<path d="M-5 -4H124L67 49L52 58L33 100L22 90L-5 110Z" fill="url(#ice)"/>
    ${group('translate(10 6) rotate(90)',roman('SNOW',0,0,71,18,'#f7f9f8'))}
    ${cn('雪花',31,5,23,45,'#f7f9f8',1.82,0,'',true)}
    ${cn('勇闯天涯',114,13,111,26,stroke,1.9)}
    ${roman('S N O W    B E E R',96,60,125,15,ink)}
    ${at(38,26,.849,ingredients)}
    ${roman('WATER, MALT, RICE, HOPS',55,105,159,13,stroke)}
    <rect x="8" y="113" width="223" height="29" fill="none" stroke="${stroke}" stroke-width="1.7"/>
    ${cn('原麦汁浓度',12,120,73,15,stroke)}${roman(extract,91,135,31,16,ink)}
    ${cn('净含量',131,120,46,15,stroke)}${roman(volume,181,134,44,14,ink)}
    ${cn(company,17,148,205,21,ink,1.5)}
    ${roman(producer,17,183,205,11,ink)}
    <path d="M8 191H230" stroke="${stroke}"/>
    ${cn('生产日期',11,198,74,16,stroke)}${cn('见瓶盖',21,216,52,16,stroke)}
    ${roman('DATE ON CAP',17,246,61,10,ink)}
    ${at(95,202,1.28,code)}`
}

function register(brand){
  const [label,,,,,,bg,draw]=descriptions[brand],key='beer/'+brand
  const art={...draw(),back:back(brand)}
  let tiles=''
  for(const [name,[x,y,w,h,W,H]] of Object.entries(parts)){
    const clip='clip-'+name
    tiles+=`<clipPath id="${clip}"><rect x="${x-2}" y="${y-2}" width="${w+4}" height="${h+4}"/></clipPath>
      <g clip-path="url(#${clip})">${group('translate('+x+' '+y+') scale('+w/W+' '+h/H+')',art[name])}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#grain)" opacity="${name==='neck'?.36:.14}"/>
      </g>`
  }
  // The 2008 returnable only appears on the low refrigerated shelf.
  const widthPx=brand==='cq08'?528:width,heightPx=brand==='cq08'?324:height
  addCard(key,widthPx,heightPx,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${widthPx}" height="${heightPx}">${defs}${tiles}</svg>`)
  return {key,label:brand==='cq08'?'山城2008':label,widthPx,heightPx,w:widthPx,h:heightPx,bg:parseInt(bg.slice(1),16),fg:0x241a18,kind:'vector'}
}

const labels=Object.fromEntries(Object.keys(descriptions).map(brand=>[brand,register(brand)]))

// Return a bottom-left UV window for each die cut, including the cap print.
// In the static mesh only the integral part of u indexes the pre-pack card.
export function beerPrint(f,brand,signs){
  const page=labels[brand]
  let card=cardUV(signs,page.key)
  if(!card){
    if(signs)return null
    let index=f.w.labels.indexOf(page)
    if(index<0)index=f.w.labels.push(page)-1
    card=[index,0,1,1]
  }
  const [x,y,w,h]=card
  const out={}
  for(const [name,[l,t,b,d]] of Object.entries(parts)){
    out[name]=[x+l/width*w,y+(height-t-d)/height*h,b/width*w,d/height*h]
  }
  return out
}
