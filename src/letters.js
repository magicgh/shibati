import { clamp, floor, stride, M } from './math.js'
import { specialCards } from './inkAtlas.js'
import { boardSize, hex, outlinePixels, paintBoard } from './inkBoards.js'
import { turnPage, closePage } from './handwriting.js'

// Leave six repeated pixels around every tile for texture filtering. At greater
// distances the small text can fall back to a dim shape without colour bleed.
const pad=6

function pack(cards,compact) {
  const area=cards.reduce((a,c)=>a+(c.widthPx+2*pad)*(c.heightPx+2*pad),0)
  // Keep both dimensions inside the guaranteed WebGPU 2D texture limit.
  // When a long strip becomes tall, balance rows instead of downsampling
  // hand lettering. Reserve a little room for irregular end-of-row tiles.
  const width=compact?Math.min(4096,Math.max(1024,Math.ceil(Math.sqrt(area*1.13)/128)*128)):area<6900000?2048:area<25900000?4096:
    Math.min(8192,Math.ceil(Math.sqrt(area*1.08)/256)*256)
  const rows=[]
  let top=0
  cards.sort((a,b)=>b.heightPx-a.heightPx || b.widthPx-a.widthPx)
  for (const c of cards) {
    const w=c.widthPx+2*pad,h=c.heightPx+2*pad
    if(w>width) throw new RangeError('Sign exceeds atlas width')
    let best,loss=Infinity
    for(const r of rows) {
      if(r.x+w>width||h>r.h)continue
      const waste=(r.h-h)*3 + (width-r.x-w)/width
      if(waste<loss){best=r;loss=waste}
    }
    if(!best){
      best={x:0,y:top,h}
      top+=h
      rows.push(best)
    }
    c.x=best.x+pad;c.y=best.y+pad
    best.x+=w
  }
  return {width,height:Math.max(64,Math.ceil(top/64)*64)}
}

function hasChinese(ctx) {
  if(!ctx)return false
  ctx.canvas.width=64;ctx.canvas.height=64
  ctx.font='46px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
  const measure=k=>{
    ctx.clearRect(0,0,64,64);ctx.fillText(k,0,47)
    return ctx.getImageData(0,0,64,64).data
  }
  const a=measure('重'),b=measure('山')
  return a.some((v,i)=>v!==b[i])
}

function place(pixels,width,tile,data) {
  const {x,y,widthPx:w,heightPx:h}=tile
  // Copy top-down vector art to a bottom-up, unpremultiplied texture.
  for(let j=-pad;j<h+pad;j++){
    const row=(h-1-clamp(j,0,h-1))*w*4
    const line=((y+j)*width+x)*4,end=line+w*4
    pixels.set(data.subarray(row,row+w*4),line)
    for(let k=1;k<=pad;k++){
      pixels.copyWithin(line-4*k,line,line+4)
      pixels.copyWithin(end+4*(k-1),end-4,end)
    }
  }
}

export function letters(w,images=new Map()){
  if(w.printed)return w.printed
  const cache=new Map(),cards=new Map()
  const labels=w.labels.map(s=>{
    const aspect=s.w/s.h
    const shape=s.kind==='shop'?(aspect>8?2:aspect>6.4?1:0):0
    const key=s.key||[s.kind,s.label,s.bg,s.fg,shape].join('#')
    if(!cache.has(key))cache.set(key,{...s,...boardSize(s)})
    return cache.get(key)
  })
  for(const {key,widthPx,heightPx,artwork} of specialCards.values()){
    if(cache.has(key))continue
    const paint=typeof artwork==='function'?artwork:null
    if(!paint&&!images.has(key))continue
    cache.set(key,{key,widthPx,heightPx,paint,label:'',bg:0x211d17,kind:'vector'})
  }
  const tiles=[...cache.values()]
  // Preserve the original drawing coordinates for hand lettering and
  // procedural food labels. Only the packed atlas has a smaller footprint.
  if(w.compact)for(const c of tiles){
    c.source={...c}
    c.widthPx=Math.max(4,Math.round(c.widthPx*.4))
    c.heightPx=Math.max(4,Math.round(c.heightPx*.4))
  }
  const {width,height}=pack(tiles,w.compact)
  const pixels=new Uint8Array(width*height*4)
  const canvas=typeof document==='object'?document.createElement('canvas'):null
  const ctx=canvas?.getContext('2d',{willReadFrequently:true})
  const small=w.compact&&canvas?document.createElement('canvas'):null
  const dst=small?.getContext('2d',{willReadFrequently:true})
  const native=hasChinese(ctx)
  for(const c of tiles){
    const {widthPx:W,heightPx:H,key,paint}=c
    let art
    if(ctx){
      const source=dst?c.source:c
      const {widthPx:sw,heightPx:sh}=source
      canvas.width=sw;canvas.height=sh
      if(paint||key&&images.has(key)){
        ctx.fillStyle=hex(c.bg)
        ctx.fillRect(0,0,sw,sh)
        if(paint){
          turnPage()
          try{paint(ctx,sw,sh)}finally{closePage()}
        }
        else ctx.drawImage(images.get(key),0,0,sw,sh)
        if(!dst)art=ctx.getImageData(0,0,W,H).data
        if(key)cards.set(key,[(c.x+.5)/width,(c.y+.5)/height,(W-1)/width,(H-1)/height])
      }else{
        art=paintBoard(ctx,source,images,native)
        if(dst)ctx.putImageData(new ImageData(new Uint8ClampedArray(art.buffer,art.byteOffset,art.byteLength),sw,sh),0,0)
      }
      if(dst){
        small.width=W;small.height=H
        dst.drawImage(canvas,0,0,W,H)
        art=dst.getImageData(0,0,W,H).data
      }
    }else art=outlinePixels(c)
    place(pixels,width,c,art)
    if(c.source)delete c.source
  }
  if(canvas)canvas.width=1
  if(small)small.width=1
  for(const g of w.groups){
    const d=g.buffer
    for(let k=0;k<d.length;k+=stride*4)if(d[k+8]===M.sign||d[k+8]===M.sticker){
      const id=floor(d[k+6]),a=labels[id]
      if(!a)continue
      for(let j=k;j<k+stride*4;j+=stride){
        d[j+6]=(a.x+clamp(d[j+6]-id)*a.widthPx)/width
        d[j+7]=(a.y+clamp(d[j+7])*a.heightPx)/height
      }
    }
  }
  return w.printed={pixels,width,height,labels,cards}
}
