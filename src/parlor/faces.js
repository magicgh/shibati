// A set of twenty-seven suited tile faces. The same inlays are enlarged on
// the shop fascia. Draw them once, without relying on a mahjong symbol font.
import { TAU, cos, sin } from '../math.js'
import { addCard } from '../inkAtlas.js'

const red='#ab211d',jade='#096344',blue='#142648',umber='#412921'
const ivory='#f3ebd5'
export const deckKey='parlor/tiles'

function spot(c,x,y,r,color){
  c.fillStyle=color
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  c.fill()
}

function path(c,d,col,width){
  const p=new Path2D(d)
  if(width){
    c.lineWidth=width
    c.strokeStyle=col
    c.stroke(p)
  }else{
    c.fillStyle=col
    c.fill(p)
  }
}

function dots(c,n){
  // Alternating lacquered rings, inlaid centres and a rosette in the one.
  const coin=(x,y,r,col)=>{
    spot(c,x,y,r,col)
    spot(c,x,y,r*.69,ivory)
    spot(c,x,y,r*.52,col)
    if(r<12)return
    spot(c,x,y,r*.28,ivory)
    spot(c,x,y,r*.17,col)
  }
  if(n===1){
    spot(c,50,68,44,blue)
    spot(c,50,68,40,ivory)
    spot(c,50,68,37,jade)
    for(let i=0;i<9;i++){
      const a=i*TAU/9
      spot(c,50+27*cos(a),68+27*sin(a),8,ivory)
      spot(c,50+27*cos(a),68+27*sin(a),5,blue)
    }
    coin(50,68,18,red)
  }else if(n===2){
    coin(50,38,25,jade);coin(50,98,25,blue)
  }else if(n===3){
    coin(23,26,19,blue);coin(50,68,19,red);coin(77,110,19,jade)
  }else if(n===4||n===5){
    for(let x of [26,74])for(let y of [34,102]){
      coin(x,y,n===4?21:18,n===4?(x===26?blue:jade):blue)
    }
    if(n===5)coin(50,68,18,red)
  }else if(n===6){
    for(let x of [27,73])for(let j=0;j<3;j++)coin(x,25+43*j,18,j?red:jade)
  }else if(n===7){
    for(let j=0;j<3;j++)coin(20+30*j,20+14*j,15,jade)
    for(let x of [29,71])for(let y of [78,115])coin(x,y,16,red)
  }else if(n===8){
    for(let x of [29,71])for(let j=0;j<4;j++)coin(x,20+32*j,14.5,blue)
  }else{
    for(let x of [19,50,81])for(let j=0;j<3;j++)coin(x,31+37*j,14,[jade,red,blue][j])
  }
}

function sparrow(c){
  // Little green bird in place of the single bamboo.
  path(c,'M39 42Q23 33 22 18Q8 21 10 34Q12 52 34 64L66 98L90 88Q65 64 58 45Z',jade)
  path(c,'M22 42Q29 75 8 98Q43 94 59 79L83 92Q59 48 22 42Z',blue)
  path(c,'M18 42Q-1 77 19 102L20 123L27 123L28 100Q42 98 48 83Q21 64 18 42Z',jade)
  path(c,'M51 83L69 127L80 123L60 79L92 111L95 96L60 70Z',red)
  path(c,'M20 46Q16 66 43 80M26 45Q25 58 59 75M37 50L57 64M16 79L15 93M23 85L22 94',ivory,3.5)
  path(c,'M26 19L44 25L29 30ZM8 18L5 6L12 10L18 5L24 15Z',red)
  spot(c,20,24,10,jade);spot(c,21,23,6,ivory);spot(c,22,23,3.4,umber)
  path(c,'M10 117H58M30 94L36 112L44 103',blue,6)
}

function bamboos(c,n){
  const sprig=(x,y,h,col,angle=0)=>{
    c.save()
    c.translate(x,y);c.rotate(angle)
    c.scale(.5+h/110,h/49)
    path(c,'M-6 -23L7 -23L5 -9L6 5L5 20L7 23L-7 23L-5 10L-5 -15Z',col)
    path(c,'M-8 -20H8M-8 0H8M-8 20H8',col,5.5)
    path(c,'M1 -15V-6M1 5V14',ivory,2.1)
    c.restore()
  }
  if(n===1)sparrow(c)
  if(n===2||n===3){
    sprig(50,36,54,n===2?jade:blue)
    if(n===2)sprig(50,100,54,jade)
    else for(let x of [25,75])sprig(x,100,54,jade)
  }
  if(n===4||n===5){
    for(let x of [20,80])for(let y of [36,100])sprig(x,y,54,n===5?jade:y===36?blue:jade)
    if(n===5)sprig(50,68,53,red)
  }
  if(n===6)for(let x of [20,50,80])for(let y of [36,100])sprig(x,y,54,jade)
  if(n===7){
    sprig(50,24,38,red)
    for(let x of [20,50,80])for(let y of [68,112])sprig(x,y,38,jade)
  }
  if(n===8){
    for(let k of [-1,1])for(let t of [-1,1]){
      sprig(50+34*t,68+28*k,54,blue)
      sprig(50+10*t,68+28*k,55,jade,-.28*k*t)
    }
  }
  if(n===9)for(let x of [20,50,80])for(let y of [24,68,112])sprig(x,y,38,x===50?red:jade)
}

// Engraved numerals, with a small amount of rounded wear on the corners.
// The old mould uses the traditional form of wan even on a simplified Chinese sign.
const numbers=[
  'M17 36Q53 34 84 31',
  'M27 21L73 17M14 51L86 47',
  'M21 12L79 9M26 33L74 29M13 54L88 50',
  'M14 12L16 56M14 13L86 10L84 54M16 53L84 51M37 12Q39 33 26 40M58 12V35Q61 39 75 34',
  'M20 12L79 9M45 13L36 51M24 32L67 29L64 52M12 54L88 51',
  'M44 8L56 17M12 29L88 24M38 37L16 57M60 38L81 54',
  'M11 30L87 20M43 7L42 47Q43 58 76 51L81 41',
  'M36 17Q30 41 11 55M54 10Q67 43 89 51',
  'M16 24L70 19L60 47Q58 58 84 50L87 41M42 7Q43 43 14 57'
]
function wan(c,n){
  path(c,numbers[n-1],blue,8.3)
  path(c,'M13 70L86 68M35 64L36 76M64 64L63 76M23 81L23 104L77 102L77 80ZM25 93L75 91M49 82L49 122M13 131L13 111L87 109L86 129L78 129M28 124L69 120M64 116L73 125',red,5.6)
}

export function faceArt(c,index){
  c.save()
  c.lineJoin='round';c.lineCap='round'
  const n=index%9+1
  if(index<9)wan(c,n)
  else if(index<18)dots(c,n)
  else bamboos(c,n)
  c.restore()
}

const width=64,height=86
addCard(deckKey,9*width,height*3,c=>{
  c.fillStyle=ivory
  c.fillRect(0,0,width*9,height*3)
  for(let i=0;i<27;i++){
    c.save()
    c.translate(i%9*width+2,Math.floor(i/9)*height+2)
    c.scale((width-4)/100,(height-4)/136)
    c.shadowColor='#69371988'
    c.shadowOffsetY=-.5
    c.shadowBlur=.35
    faceArt(c,i)
    c.restore()
  }
})
