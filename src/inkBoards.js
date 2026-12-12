import { lettering, handFor } from './handwriting.js'
import { inkPaths } from './glyphs.js'
import { rng, max, min, floor, clamp, sqrt, mix, PI } from './math.js'

import { age, baseLayer, hex } from './inkWeather.js'
export { hex }

// Short pen guides on the same 12-unit grid as inkPaths. These keep the
// new labels readable in a headless layout, or if an SVG did not decode
// and the browser has no Chinese fonts. Painted boards use the sheets below.
const guides={
  幺:'612665 830a9a 88bb',
  哥:'11b1 818567 2325 23656525 06c6 969b7a 182a 18686a2a',
  卤:'6164 62a2 141b 14b4bb1b 862a 368a',
  菜:'02c2 3133 9183 9324 2435 5465 a385 07c7 666b 670b 67bb',
  今:'6105 61c4 5365 27a66b',
  现:'1141 2129 1545 1a48 5358 53a2a7 737837 877a8bbaba',
  鹅:'4112 0544 222b1a 0846 417949 5263 665939 8172 7273 72b2a595 7376b6ab9a 69a8',
  头:'2133 1245 07c7 7166591b 77bb',
  沱:'1123 0425 1a37 6172 4245 42b2a4 646a7bbbba 6568 a568',
  毛:'9213 1594 08b6 536a8bbaba',
  峰:'14193934 2229 8153 72a258 6374b5 55a5 56a6 48b8 757b',
  绿:'310434 421848 0a49 52a1a5 64a3 45b5 858b6a 5667 4977 a697 86ba',
  荫:'12b2 3133 9183 141b 145436574837 74794b 74b4bb9a 76b6 78b8',
  鞋:'1242 21234341 1518 15454818 0949 333b 73b3 9195 65b5 77b7 979b 6bcb',
  豌:'0141 1416 14444616 1829 4839 0a49 7182 5355 53b2a4 736657 567539 5758 85b4a797 858babbaba',
  牛:'3205 23a3 17c6 616b',
  肉:'131b 13b3ba9a 616434 6485 666739 6799',
  二:'2393 1aab',
  三:'12a2 2695 0abb',
  两:'11b1 141b 14b3ba9a 414626 4658 818859 8899',
  元:'22a2 15b5 45571b 757a8bbbba',
  角:'5104 448264 343918 34a3ab9a 36a6 38a8 646a',
  碗:'1141 3108 262a 26464929 7182 5355 53b2a4 746657 567539 5758 85b4a797 858babbaba',
  '.':'6a6b',一:'16b5',份:'3106 242b 6345 83b5 46a6ab89 66594b',
  '/':'a12b',':':'6364 6869',钱:'3104 1343 1545 1747 252b49 55a3 56b5 7166abbaba a648 91a2',
  斤:'9223 23290b 25b5 757b',
  半:'2134 a184 25a5 18b7 616b',
  凉:'1123 0a36 6172 43b2 5457 54a4a657 777b5a 583a 98ba',
  虾:'1417 14444717 2129 0a58 4759 52b1 727b 85b7',
  糕:'213b 1234 4234 0444 2409 2537 5163 a183 53b3 55a5 57c7 8377 594b 687a 889a a8bb',
  灶:'1416 313609 3543 3649 65b5 818a 5bbb',
  手:'9213 15a4 08b7 626a5b3a',
  机:'1444 212b 2408 2446 625a4b 62919aabbaba',
  贴:'1117 114147 2328190b 384a 7176 73b3 565b 56b6bb5b',
  膜:'12190b 12323b2a 1434 1636 42b2 6163 9183 5457 54a4a757 55a5 48b8 77794b 87bb'
}
const penPaths=ch=>inkPaths[ch]||guides[punctuation[ch]||ch]||''

// A deterministic line-drawing fallback for headless layouts without canvas.
export function outlinePixels(card) {
  const {widthPx:W, heightPx:H, vert, label, bg, fg} = card
  const px = new Uint8ClampedArray(W * H * 4)
  const step = (vert ? H : W) / label.length
  const fw = vert ? W * .78 : step * .77
  const fh = vert ? step * .81 : H * .78
  const pen = min(fw,fh) * .047
  for (let i=0; i<px.length; i+=4) {
    px[i]=bg>>16; px[i+1]=bg>>8&255; px[i+2]=bg&255; px[i+3]=255
  }
  for (let j=0;j<label.length;j++) {
    const cx=vert ? W * .5 : (j+.5)*step
    const cy=vert ? (j+.5)*step : H * .5
    const paths=penPaths(label[j])
    for (const path of paths.split(' ')) {
      let a,b
      for (let i=0;i+1<path.length;i+=2) {
        const c=cx+fw*(parseInt(path[i],16)/12-.5),d=cy+fh*(parseInt(path[i+1],16)/12-.5)
        if (i) {
          const dx=c-a,dy=d-b
          for (let y=max(0,floor(min(b,d)-pen-1));y<=min(H-1,max(b,d)+pen+1);y++)
            for (let x=max(0,floor(min(a,c)-pen-1));x<=min(W-1,max(a,c)+pen+1);x++){
              const t=clamp(((x-a)*dx+(y-b)*dy)/max(.0001,dx*dx+dy*dy))
              const dis=sqrt((a+t*dx-x)**2+(b+t*dy-y)**2)
              const p=(x+y*W)*4, amount=clamp(pen+.45-dis)
              for (let k=0;k<3;k++) px[p+k]=mix(px[p+k],fg>>(16-8*k)&255,amount)
            }
        }
        a=c;b=d
      }
    }
  }
  return px
}

export function boardSize(s) {
  const n=max(1,Array.from(s.label).length)
  const vertical=s.kind==='vertical'||s.kind==='paper'
  if (s.widthPx && s.heightPx) return {widthPx:s.widthPx,heightPx:s.heightPx,vert:vertical}
  const aspect=s.w/s.h
  const big=s.label==='小面'||s.label==='梯坎茶馆'||s.label==='大众理发'||s.label==='老灶火锅'
  let w,h
  switch(s.kind){
    case 'shop':
      h=big?224:148
      w=min(1650,max(350,Math.round(h*clamp(aspect,n*.86,n*1.67))))
      break
    case 'vertical': w=big?189:128;h=w*n;break
    case 'ink': w=152*n;h=168;break
    case 'chalk': w=clamp(Math.round(chalkLength(s.label)*137),106,1920);h=148;break
    case 'paper': w=122;h=124*n;break
    case 'seal': w=146;h=146;break
    case 'street': w=max(380,n*112);h=134;break
    default: w=max(104,n*55);h=74
  }
  return {widthPx:w,heightPx:h,vert:vertical}
}

// Genuine brush impressions occupy individual cells on transparent vector
// sheets. Rearranging the cells keeps the hanging signs upright and legible.
const sheets = [
  ['noodles','小面',2],
  ['teahouse','梯坎茶馆',4],
  ['barber','国营理发',4],
  ['vendors','凉虾糕老灶火锅副食店',5],
  ['market','陈记烧饼福手机贴膜果',5],
  ['lanes','幺哥卤菜今日现鹅干洗头沱毛峰绿荫公用电话山城啤酒五金张裁缝修器百货开锁配匙中草药照相钟表庄鞋杂豆',6],
]
const menu=['menu','小面豆花饭包子341',5]
const chalk=['chalk','小面豌杂牛肉二三两元角碗0123456789.一份/:钱斤半',6]
const punctuation={'：':':','／':'/','．':'.','。':'.','　':' '}
const styles = {
  小面:[-.053,.037],
  梯坎茶馆:[.028,-.046,.023,-.022],
  国营理发:[-.003,.012,.01,-.023],
  凉虾:[-.049,.031],
  凉糕:[.017,-.024],
  老灶火锅:[.031,-.014,-.029,.012],
  副食店:[-.043,.021,-.023],
}

// A decimal point sits on the baseline. A reserved half-space keeps a price
// separate from its unit without stretching each digit to a Chinese square.
function chalkAdvance(ch) {
  ch=punctuation[ch]||ch
  if(ch==='.'||ch===':')return .275
  if(ch===' ')return .396
  if(ch==='/'||ch==='1')return .536
  return /[0-9]/.test(ch)?.775:1
}

function chalkLength(label) {
  let sum=0
  for(const ch of label)sum+=chalkAdvance(ch)
  return max(.1,sum)
}

function cell(ctx,ch,mark,w,h,images) {
  const [name,letters,n] = mark
  const img=images.get('ink:'+name)
  const j=letters.indexOf(ch)
  if(!img || j<0)return false
  const size=img.naturalWidth/n
  ctx.drawImage(img,(j%n)*size,floor(j/n)*size,size,size,-w/2,-h/2,w,h)
  return true
}

function signCharacter(ctx,ch,card,images,native,w,h,writer,variant) {
  const {kind,label}=card
  // Choose the tool for the entire board. A vertical and a horizontal
  // panel on a shop share their contours, including isolated characters.
  const painted=kind==='shop'||kind==='vertical'||kind==='seal'
  const note=kind==='paper'||kind==='ink'||kind==='chalk'
  if(painted||note||kind==='number'&&/[\u4e00-\u9fa5]/.test(label)){
    const nib=painted?'paint':kind==='chalk'?'brush':'pen'
    const hand=kind==='number'?'pen':handFor(nib,writer)
    const load=(painted?.006:note?.005:.012)*rng(variant^0x8ab123)(.54,1.53)
    if(lettering(ctx,ch,nib,w,h,load,hand,variant))return
  }
  if(card.kind==='chalk'){
    ch=punctuation[ch]||ch
    if(ch===' ')return
    if(/[0-9]/.test(ch))w*=.863
    if(ch==='/')w*=.71
    if(cell(ctx,ch,chalk,w,h,images)||cell(ctx,ch,menu,w,h,images))return
  }
  if(card.kind==='ink'&&cell(ctx,ch,menu,w,h,images))return
  for(const sheet of sheets){
    if(cell(ctx,ch,sheet,w,h,images))return
  }
  if('花饭包子'.includes(ch)&&cell(ctx,ch,menu,w,h,images))return
  if((card.kind==='ink'||!/[0-9]/.test(ch))&&cell(ctx,ch,chalk,w,h,images))return
  if(native||/[0-9]/.test(ch)) {
    const serif=card.kind==='vertical'||card.kind==='seal'||card.kind==='paper'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 100px '+(serif?'"STKaiti","KaiTi","Noto Serif CJK SC",serif':'"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif')
    const metrics=ctx.measureText(ch)
    const mw=max(30,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight)
    const mh=max(45,metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent)
    ctx.scale(w*.878/mw,h*.882/mh)
    ctx.fillText(ch,(metrics.actualBoundingBoxLeft-metrics.actualBoundingBoxRight)/2,
      (metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2)
    return
  }
  ctx.scale(w/13.5,h/13.5);ctx.translate(-6,-6)
  ctx.lineWidth=1.12;ctx.lineCap='round';ctx.lineJoin='round'
  for(const path of penPaths(ch).split(' ')){
    ctx.beginPath()
    for(let i=0;i+1<path.length;i+=2)ctx.lineTo(parseInt(path[i],16),parseInt(path[i+1],16))
    ctx.stroke()
  }
}

function metrics(c) {
  const {widthPx:W,heightPx:H,kind,vert,label}=c
  const n=label.length
  const aspect=clamp(c.w/c.h,.12,15)
  if(vert) {
    const step=H*.912/n
    return {step,w:min(W*.832,W/(aspect*n)*1.015),h:step*.915,slant:.037}
  }
  if(kind==='shop'){
    const step=min(W*.922/n,W/aspect*1.61)
    return {step,w:min(step*.984,W/aspect*1.014),h:H*.852,slant:.029}
  }
  if(kind==='street'){
    const step=W*.759/n
    return {step,w:min(step*.98,W/aspect*.892),h:H*.739,slant:.006}
  }
  if(kind==='ink'){
    const step=W*.935/n
    const digit=n===1
    return {step,w:step*(digit?.94:1),h:H*(digit?.877:.812),slant:.083}
  }
  if(kind==='chalk'){
    const step=min(W*.916/chalkLength(label),W/aspect*1.11)
    return {step,w:step*.978,h:H*.824,slant:.079}
  }
  if(kind==='seal'){
    return {step:W,w:W*.843,h:H*.852,slant:.076}
  }
  const number=/^[0-9]+$/.test(label)
  const step=number?min(W*.89/n,W/aspect*.522):W*.89/n
  return {step,w:step*(number?.755:.91),h:H*(number?.741:.805),slant:number?.006:.026}
}

let film
function glyphLayer(width,height) {
  if(!film) film=document.createElement('canvas')
  film.width=width
  film.height=height
  return film.getContext('2d')
}

// Cache the tiny holes in the powder. Each price strip samples a different
// offset, so the texture doesn't line up between neighboring boards.
let powder
function powderMask(){
  if(powder)return powder
  const blank=document.createElement('canvas'),r=rng(402959)
  blank.width=211;blank.height=179
  const g=blank.getContext('2d')
  for(let i=0;i<blank.width*blank.height*.104;i++){
    const x=r(0,blank.width),y=r(0,blank.height)
    g.globalAlpha=r(.09,.64)
    g.fillRect(x,y,r(.41,1.88),r(.45,2.5))
    if(i%13===0)g.fillRect(x+.63,y+1,r(.55,2.27),r(1,2.87))
  }
  return powder=blank
}

// A wiped slate retains a few overlapping passes of the rag.
function chalkWear(ctx,glyphs,W,H,r,fg) {
  ctx.save()
  ctx.strokeStyle=hex(fg)
  ctx.lineCap='round'
  for(let i=0;i<W*.067+5;i++){
    const x=r(-.4,.93)*W,y=r(.04,.96)*H,d=r(.14,.69)*W
    ctx.lineWidth=i%5?r(.7,2.9):r(8,28)
    ctx.globalAlpha=r(.011,.048)
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+d*.64,y+r(-.17,.17)*H,x+d,y+r(-.1,.1)*H)
    ctx.stroke()
  }
  ctx.restore()
  glyphs.save()
  glyphs.globalCompositeOperation='destination-out'
  const texture=powderMask()
  const x=floor(r(0,texture.width)),y=floor(r(0,texture.height))
  glyphs.fillStyle=glyphs.createPattern(texture,'repeat')
  glyphs.translate(-x,-y)
  glyphs.fillRect(x,y,W,H)
  glyphs.restore()
}

export function paintBoard(ctx, card, images, native) {
  const {widthPx:W,heightPx:H,kind,vert,label,fg}=card
  const {step,w,h,slant}=metrics(card)
  let seed=card.bg+card.fg+W*512+H
  for(const ch of label) seed=Math.imul(seed,31)+ch.codePointAt(0)
  const r=rng(seed)
  let writer=17
  for(const ch of label)writer=Math.imul(writer,31)+ch.codePointAt(0)
  const slate=kind==='chalk'
  const n=label.length,spare=(W-step*(slate?chalkLength(label):n))*.5
  baseLayer(ctx,card,r,spare)
  const glyphs=glyphLayer(W,H)
  const block=kind==='street'||kind==='number'||label==='大众理发'
  const drift=block?.009:kind==='ink'?.058:slate?.042:.039
  let cursor=spare
  for(let j=0;j<n;j++){
    const advance=slate?chalkAdvance(label[j])*step:step
    const d=slate?cursor+.5*advance-W*.5:(j-(n-1)*.5)*step
    cursor+=advance
    const x=W*.5+(vert?0:d)+r(-drift,drift)*w
    const y=H*.5+(vert?d:0)+r(-drift,drift)*h
    glyphs.save()
    glyphs.translate(x,y)
    glyphs.rotate((styles[label]?.[j]||0)+r(-slant,slant)*.62)
    glyphs.transform(1,r(-drift,drift),r(-drift,drift),1,0,0)
    signCharacter(glyphs,label[j],card,images,native,w*r(1-drift,1+drift),h*r(1-drift,1+drift),writer,seed+j*13717)
    glyphs.restore()
  }
  glyphs.globalCompositeOperation='source-in'
  glyphs.fillStyle=hex(fg)
  glyphs.fillRect(0,0,W,H)
  if(slate)chalkWear(ctx,glyphs,W,H,r,fg)
  if(kind==='shop'||kind==='vertical'){
    const d=min(W,H)
    ctx.save()
    ctx.shadowColor=label==='大众理发'?'#34180837':'#1e14186a'
    ctx.shadowOffsetX=d*.005;ctx.shadowOffsetY=d*.011;ctx.shadowBlur=d*.003
    ctx.drawImage(glyphs.canvas,0,0)
    ctx.restore()
  }else ctx.drawImage(glyphs.canvas,0,0)
  return age(ctx,card,r)
}
