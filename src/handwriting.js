import { min, max, rng } from './math.js'

// Only selected contours from three handwritten typefaces live in the app.
// The browser strokes them into the same weathered paper and sign textures
// as the individually drawn illustrations. No installed Chinese font needed.
const faces = new Map()
export async function loadHandwriting(base){
  await Promise.all(['pen','brush','paint'].map(async name=>{
    const response=await fetch(base+'ink/'+name+'.svg')
    if(!response.ok)throw new Error('Could not load lettering '+name)
    const source=new DOMParser().parseFromString(await response.text(),'image/svg+xml')
    const em=Number(source.documentElement.getAttribute('data-em'))
    const cells=new Map()
    for(const p of source.querySelectorAll('path')){
      const code=parseInt(p.id.slice(1),16)
      const box=p.getAttribute('data-box').split(' ').map(Number)
      cells.set(String.fromCodePoint(code),{em,box,outline:p.getAttribute('d')})
    }
    faces.set(name,cells)
  }))
}

export function lettering(ctx,ch,style,width,height,bold=0){
  const letter=faces.get(style)?.get(ch)
  if(!letter)return false
  const {em,box:[cx,cy,w,h]}=letter
  const digit=/[0-9]/.test(ch)
  const advance=max(w,em*(digit?.52:.81)),body=max(h,em*.82)
  // Preserve short strokes, punctuation, and the air around a horizontal 一.
  ctx.save()
  ctx.scale(width*.942/advance,-height*.941/body)
  ctx.translate(-cx,-cy)
  const shape=letter.path??=new Path2D(letter.outline)
  ctx.fill(shape)
  if(bold>0){
    ctx.lineJoin='round'
    ctx.strokeStyle=ctx.fillStyle
    ctx.lineWidth=em*bold
    ctx.stroke(shape)
  }
  ctx.restore()
  return true
}

// Notes are written in one motion along the baseline, with small changes in
// slant, pen load and spacing. Keep the same hand for an entire note.
export function jot(ctx,text,x,y,w,h,ink,style='pen',seed=17,weight=.0027){
  const r=rng(seed)
  const units=Array.from(text,ch=>ch===' '?.47:/[0-9]/.test(ch)?.58:1)
  const step=w/units.reduce((a,v)=>a+v,0),slant=r(-.091,.073)
  let start=x
  ctx.save()
  ctx.fillStyle=ink
  ctx.textBaseline='middle';ctx.textAlign='center'
  for(let i=0;i<text.length;i++){
    const c=text[i],advance=step*units[i]
    ctx.save()
    ctx.translate(start+advance*.49,y+h*(.5+r(-.049,.064)))
    ctx.transform(1,r(-.07,.05),slant+r(-.057,.068),1,0,0)
    ctx.rotate(r(-.08,.088))
    ctx.globalAlpha*=r(.81,.99)
    const width=advance*r(.96,1.096),height=h*r(.923,1.073)
    if(c!==' '&&!lettering(ctx,c,style,width,height,weight*r(.6,1.6))){
      ctx.font=min(height,step)+'px KaiTi,serif'
      ctx.fillText(c,0,0,width)
    }
    ctx.restore()
    start+=advance
  }
  ctx.restore()
}
