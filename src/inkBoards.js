import { inkPaths } from './glyphs.js'
import { rng, max, min, floor, clamp, sqrt, mix, PI } from './math.js'

import { age, baseLayer, hex } from './inkWeather.js'
export { hex }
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
    const paths=inkPaths[label[j]] || ''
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
  const big=s.label==='重庆小面'||s.label==='梯坎茶馆'||s.label==='国营理发'
  let w,h
  switch(s.kind){
    case 'shop':
      h=big?224:148
      w=min(1650,max(350,Math.round(h*clamp(aspect,n*.86,n*1.67))))
      break
    case 'vertical': w=big?189:128;h=w*n;break
    case 'ink': w=152*n;h=168;break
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
  ['noodles','重庆小面',4],
  ['teahouse','梯坎茶馆',4],
  ['barber','国营理发',4],
]
const menu=['menu','小面豆花饭包子341',5]
const styles = {
  重庆小面:[-.021,.026,-.034,.008],
  梯坎茶馆:[.028,-.046,.023,-.022],
  国营理发:[-.003,.012,.01,-.023]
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

function signCharacter(ctx,ch,card,images,native,w,h) {
  if(card.kind==='ink'&&cell(ctx,ch,menu,w,h,images))return
  for(const sheet of sheets){
    if(cell(ctx,ch,sheet,w,h,images))return
  }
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
  for(const path of (inkPaths[ch]||'').split(' ')){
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

export function paintBoard(ctx, card, images, native) {
  const {widthPx:W,heightPx:H,kind,vert,label,fg}=card
  const {step,w,h,slant}=metrics(card)
  let seed=card.bg+card.fg+W*512+H
  for(const ch of label) seed=Math.imul(seed,31)+ch.codePointAt(0)
  const r=rng(seed)
  const n=label.length,spare=(W-step*n)*.5
  baseLayer(ctx,card,r,spare)
  const glyphs=glyphLayer(W,H)
  const block=kind==='street'||kind==='number'||label==='国营理发'
  const drift=block?.007:kind==='ink'?.044:.025
  for(let j=0;j<n;j++){
    const d=(j-(n-1)*.5)*step
    const x=W*.5+(vert?0:d)+r(-drift,drift)*w
    const y=H*.5+(vert?d:0)+r(-drift,drift)*h
    glyphs.save()
    glyphs.translate(x,y)
    glyphs.rotate((styles[label]?.[j]||0)+r(-slant,slant)*.62)
    glyphs.transform(1,r(-drift,drift),r(-drift,drift),1,0,0)
    signCharacter(glyphs,label[j],card,images,native,w*r(1-drift,1+drift),h*r(1-drift,1+drift))
    glyphs.restore()
  }
  glyphs.globalCompositeOperation='source-in'
  glyphs.fillStyle=hex(fg)
  glyphs.fillRect(0,0,W,H)
  if(kind==='shop'||kind==='vertical'){
    const d=min(W,H)
    ctx.save()
    ctx.shadowColor=label==='国营理发'?'#34180837':'#1e14186a'
    ctx.shadowOffsetX=d*.005;ctx.shadowOffsetY=d*.011;ctx.shadowBlur=d*.003
    ctx.drawImage(glyphs.canvas,0,0)
    ctx.restore()
  }else ctx.drawImage(glyphs.canvas,0,0)
  return age(ctx,card,r)
}
