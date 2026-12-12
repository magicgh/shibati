import { inkPaths } from "./glyphs.js"
import { rng, max, min, floor, clamp, sqrt, cos, sin, exp, mix, stride, M } from "./math.js"

function letters(w){
  if(w.printed)return w.printed
  const rnd=rng(678),width=2048,cache=new Map
  let x=4,y=4,row=0
  let labels=w.labels.map(s=>{
    const key=s.label+'-'+s.kind+'-'+s.bg
    if(cache.has(key))return cache.get(key)
    const vert=s.kind==='vertical'||s.kind==='paper'
    const widthPx=vert?112:s.kind==='seal'?108:s.kind==='number'?100:s.kind==='street'?356:s.label.length*152
    const heightPx=vert?s.label.length*118:s.kind==='number'?64:s.kind==='street'?135:s.kind==='seal'?108:152
    const v={...s,widthPx,heightPx,vert}
    cache.set(key,v);return v
  })
  const unique=[...cache.values()].sort((a,b)=>b.heightPx-a.heightPx)
  for(let v of unique){
    if(x+v.widthPx+4>width){x=4;y+=row+8;row=0}
    v.x=x;v.y=y
    x+=v.widthPx+8;row=max(row,v.heightPx)
  }
  const height=2**Math.ceil(Math.log2(y+row+4))
  const pixels=new Uint8ClampedArray(width*height*4)
  const canvas=typeof document==='object'?document.createElement('canvas'):null
  const ctx=canvas&&canvas.getContext('2d',{willReadFrequently:true})
  let native=false
  if(ctx){
    canvas.width=64;canvas.height=64
    ctx.font='46px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
    const measure=k=>{
      ctx.clearRect(0,0,64,64);ctx.fillText(k,0,47)
      return ctx.getImageData(0,0,64,64).data
    }
    const a=measure('重'),b=measure('山')
    native=a.some((v,i)=>v!==b[i])
  }
  for(let card of unique){
    const {widthPx:W,heightPx:H,kind,vert,label,bg,fg}=card
    const board=kind==='shop'||kind==='street'||kind==='vertical'
    const opacity=new Uint8ClampedArray(W*H)
    const step=(vert?H:W)/label.length
    const fw=vert?W*.79:step*(kind==='shop'?.73:.8)
    const fh=vert?step*.81:H*(kind==='number'?.69:.78)
    if(native){
      canvas.width=W;canvas.height=H
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.font='bold 100px '+(kind==='vertical'||kind==='seal'?'"STKaiti","KaiTi","Noto Serif CJK SC",serif':'"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif')
      for(let j=0;j<label.length;j++){
        const cx=vert?W*.5:(j+.5)*step,cy=vert?(j+.5)*step:H*.5
        ctx.setTransform(fw/100,0,0,fh/100,cx,cy+fh*.04);ctx.fillText(label[j],0,0)
      }
      const bitmap=ctx.getImageData(0,0,W,H).data
      for(let i=0;i<W*H;i++)opacity[i]=bitmap[4*i+3]
    }else{
      for(let j=0;j<label.length;j++){
        const cx=vert?W*.5:(j+.5)*step,cy=vert?(j+.5)*step:H*.5
        const strokes=inkPaths[label[j]]||inkPaths['口']||'121b 12a2ab1b'
        const radius=min(fw,fh)*(kind==='shop'?.049:.045)
        for(const path of strokes.split(' ')){
          let a,b
          for(let i=0;i+1<path.length;i+=2){
            const c=cx+fw*(parseInt(path[i],16)/12-.5),d=cy+fh*(parseInt(path[i+1],16)/12-.5)
            if(i){
              const dx=c-a,dy=d-b
              for(let y=max(0,floor(min(b,d)-radius-1));y<=min(H-1,max(b,d)+radius+1);y++)
                for(let x=max(0,floor(min(a,c)-radius-1));x<=min(W-1,max(a,c)+radius+1);x++){
                  const t=clamp(((x-a)*dx+(y-b)*dy)/max(.0001,dx*dx+dy*dy))
                  const dis=sqrt((a+t*dx-x)**2+(b+t*dy-y)**2)
                  const p=x+y*W
                  opacity[p]=max(opacity[p],255*clamp(radius+.43-dis))
                }
            }
            a=c;b=d
          }
        }
      }
    }
    for(let y=-3;y<H+3;y++)for(let x=-3;x<W+3;x++){
      const p=clamp(y,0,H-1)*W+clamp(x,0,W-1),id=((card.y+H-1-y)*width+card.x+x)*4
      const edge=min(x,y,W-1-x,H-1-y)
      let t=opacity[p]/255
      if(board&&edge>=4&&edge<=5)t=.88
      const shadow=kind==='shop'&&x>=4&&y>=4&&opacity[p-3*W-3]>90
      const wear=rnd()<.014?rnd(.11,.72):0
      const sun=.9+.08*cos(x*.016+y*.023)+.035*sin(.24*x)+rnd(-.06,.06)
      const light=sun*(edge<4?.62:1)*(shadow?.52+.48*t:1)*(1-.32*exp(-max(0,y)*.078))
      for(let k=0;k<3;k++){
        const shift=(2-k)*8
        pixels[id+k]=light*mix(mix((bg>>shift)&255,(fg>>shift)&255,t),126,wear)
      }
      pixels[id+3]=255
    }
  }
  for(let g of w.groups){
    let d=g.buffer
    for(let k=0;k<d.length;k+=stride*4)if(d[k+8]===M.sign||d[k+8]===M.sticker){
      let id=floor(d[k+6]),a=labels[id]
      for(let j=k;j<k+stride*4;j+=stride){
        d[j+6]=(a.x+clamp(d[j+6]-id)*a.widthPx)/width
        d[j+7]=(a.y+clamp(d[j+7])*a.heightPx)/height
      }
    }
  }
  return w.printed={pixels:new Uint8Array(pixels.buffer),width,height,labels}
}

export { letters }
