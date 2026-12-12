import { M, rng } from '../math.js'
import { lettering } from '../handwriting.js'
import { scuff } from '../signWear.js'

// Dimensions refer to a line of writing on a slip, or one vertical column.
// Keep the broad sign brush separate from the fine nib used for prices.
export function line(c,r,text,x,y,w,h,ink,pen='pen',vertical=false,weight=.004){
  const step=(vertical?h:w)/text.length
  const width=vertical?w:step,height=vertical?step:h
  const slope=r(-.031,.024)
  for(let i=0;i<text.length;i++){
    const u=vertical?w*.5:(i+.5)*step
    const v=vertical?(i+.5)*step:h*.5
    c.save()
    c.translate(x+u+width*r(-.024,.024),y+v+height*r(-.029,.032))
    c.transform(1,slope,-.03,1,0,0)
    c.rotate(r(-.041,.042))
    c.fillStyle=ink
    lettering(c,text[i],pen,width*r(.936,1.017),height*r(.934,1.015),weight,pen,r(0,2147483647)|0)
    c.restore()
  }
}

export function workshopSign(f,word,w,h,bg,fg,surface,points){
  const vertical=h>w
  const seed=word.codePointAt(0)+word.length*44719
  const widthPx=vertical?184:728,heightPx=Math.round(widthPx*h/w)
  const card={label:word,key:'workshop/'+word,kind:'vector',w,h,widthPx,heightPx,bg,fg,
    paint(ctx,W,H){
      const r=rng(seed),pen=surface==='paper'?'pen':'paint'
      ctx.fillStyle='#'+bg.toString(16)
      ctx.fillRect(0,0,W,H)
      if(surface==='metal'){
        ctx.strokeStyle='#743f28b0';ctx.lineWidth=2
        ctx.strokeRect(7,6,W-14,H-12)
      }
      line(ctx,r,word,W*.072,H*.082,W*.856,H*.836,'#'+fg.toString(16),pen,vertical,.006)
      scuff(ctx,W,H,seed,surface,surface==='lime'?1.26:1.1)
    }}
  const id=f.w.labels.push(card)-1,uv=[id+.001,.001,.998,.998]
  if(points)f.face(...points,M.sign,0xffffff,1,uv)
  else f.panel(0,0,0,w,h,M.sign,0xffffff,1,uv)
}
