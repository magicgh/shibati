// Letter by letter, the upper pair slopes towards the cow's horn and the
// last stroke of 梦 falls well below 工场.  Keep the breaks in the joinery.
const milk=[
  'M118 158Q122 149 144 149L161 142Q162 121 153 112Q153 106 163 110Q170 112 175 135L193 130L190 105Q189 92 200 100Q210 104 210 130L218 136L209 149L209 179Q206 190 198 189L205 198Q217 223 203 224Q192 225 184 208L174 208L165 166Q154 168 137 178Q120 181 118 169Z M178 160L184 184L192 180L189 156Z',
  'M215 139Q222 127 232 150C238 164 250 217 250 232Q245 244 233 236Q223 232 222 204Z',
  'M214 84Q222 82 252 96Q261 98 256 111L243 134L276 132Q293 133 293 148L286 185Q285 196 271 191L265 184L271 147L242 149Q223 154 229 134L241 109L209 96Q205 87 214 84Z'
]
const ox=[
  'M296 113Q291 63 302 65L329 90L328 62Q324 46 334 46Q345 44 351 65L357 84L372 82Q384 83 376 92L363 101L366 122L385 111Q394 108 397 117Q404 128 372 142L378 184Q378 198 362 198Q351 199 349 181L344 155Q316 176 285 173L283 164Q319 154 339 133L333 109L316 102L318 129Q314 139 305 135Q298 133 296 113Z'
]
const dream=[
  'M95 277Q120 282 146 272Q136 245 140 241Q145 236 155 244L166 265L183 256Q177 237 180 230Q185 222 195 237L201 248L219 246Q227 249 221 258L206 267L208 276L230 274Q248 274 243 285L210 294L216 308L202 316L194 296L182 300L183 318Q181 330 168 329L153 302L142 332Q136 344 128 332Q127 321 139 297L99 293Q87 290 95 277Z',
  'M147 329Q149 322 161 337C184 337 206 316 230 312Q253 306 248 319Q244 324 237 325L213 357Q232 366 228 373Q226 379 205 376Q182 418 161 465Q149 485 128 473C129 459 155 443 186 383Q189 375 179 369L177 359L197 357L227 326Q198 349 168 355L170 370Q156 384 153 369Z'
]
const work=[
  'M241 255Q252 244 279 251Q303 255 297 266Q295 277 283 276Q260 272 241 255Z',
  'M264 279Q276 273 290 298C297 311 285 326 275 317Q267 309 264 279Z',
  'M237 338Q259 337 314 311Q329 302 326 313Q301 342 272 350Q249 356 237 338Z'
]
const field=[
  'M311 270Q324 266 334 254L333 237Q334 226 345 232L355 243L373 231L365 224Q354 211 371 209L400 200Q412 198 405 215L394 232Q443 193 447 209Q450 215 440 269L430 303Q426 318 414 316Q407 312 409 298L426 228L395 244L375 248L368 238L353 258L354 278L367 274Q373 260 381 259Q389 257 386 278L383 289Q377 299 371 289L348 301Q331 306 328 300L338 287Q316 285 311 270Z',
  'M391 271Q393 252 405 249Q412 251 408 271Q398 284 390 280Z'
]

// Use the same original outlines on the foil and sleeve.  The hierarchy on
// the sleeve is compact and stacked. On the seal it follows a shallow arc.
function set(group,x,y,w,h,a,b,c,d){
  return group.map(path=>[path,x,y,w/(c-a),h/(d-b),a,b])
}
const stacked=[
  ...set([...milk,...ox,...dream,...work,...field],0,0,1,1,90,46,450,475)
]
const horizontal=[
  ...set(milk,0,.113,.279,.672,118,83,293,239),
  ...set(ox,.261,.041,.143,.652,283,46,399,198),
  ...set(dream,.434,.018,.212,.947,90,229,249,476),
  ...set(work,.633,.103,.15,.509,237,247,326,352),
  ...set(field,.76,.197,.231,.537,310,199,449,316)
]

export function tradeMark(g,x,y,w,h,wide=false,light=false){
  const forms=wide?horizontal:stacked
  const outline=new Path2D()
  for(const [path,u,v,k,l,a,b] of forms){
    const shape=new Path2D(path)
    outline.addPath(shape,new DOMMatrix([w*k,0,0,h*l,x+w*(u-k*a),y+h*(v-l*b)]))
  }
  g.save()
  g.lineJoin='round';g.lineCap='round'
  const stroke=wide?h*.112:w*.034
  g.strokeStyle=light?'#0a3261':'#5e839a'
  g.lineWidth=stroke*2.22
  g.stroke(outline)
  g.strokeStyle=light?'#88b6cc':'#fbfcf4'
  g.lineWidth=stroke*1.34
  g.stroke(outline)
  const color=g.createLinearGradient(x,y,x+w,y+h)
  color.addColorStop(0,light?'#fffdf0':'#095094')
  color.addColorStop(.54,light?'#fffef2':'#043b80')
  color.addColorStop(1,light?'#dfe9e5':'#0b3264')
  g.fillStyle=color
  g.fill(outline)
  g.restore()
}

// Three condensed printed glyphs. The first 酸 has the narrow 酉 left
// radical, unlike the similar-looking 鲜 on the brand's fresh-milk cups.
const type=[
  'M5 10H43M15 12V29M32 12V29M7 28H43V91H7ZM18 30L17 44L10 56M31 30V46Q31 53 39 52M9 69H41 M68 6L54 25L87 21M81 11L94 27M57 33Q56 43 49 47M75 32L80 44Q92 48 92 37M65 44L50 65M60 56H87Q76 82 49 92M59 61Q72 82 94 91',
  'M26 10Q26 27 8 43M24 28H86M51 6V94M7 59H94',
  'M27 6L11 66L42 83M5 27H42Q40 75 7 94M47 11H79L71 38H94L90 78Q89 97 67 89M58 11C57 53 56 75 39 93'
]
export function verticalName(g,x,y,w,h,ink='#0e3972'){
  g.save()
  g.translate(x,y);g.scale(w/100,h/350)
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink
  for(const [i,text] of type.entries()){
    g.lineWidth=i===0?9.8:14.7
    g.stroke(new Path2D(text))
    g.translate(.35,124)
  }
  g.restore()
}
