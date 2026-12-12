import { min, max, rng, sin, cos } from './math.js'

// Families stay consistent within one sign. A second, much smaller variation
// belongs to a single act of writing, even when a character occurs twice.
const hands={pen:new Map(),paint:new Map(),brush:new Map()}
export async function loadHandwriting(base){
  await Promise.all(Object.entries(hands).map(async([id,letters])=>{
    const url=base+'ink/'+id+'.svg'
    const response=await fetch(globalThis.__ink?.(url)??url)
    if(!response.ok)throw new Error('Could not load '+id+' lettering')
    const source=new DOMParser().parseFromString(await response.text(),'image/svg+xml')
    const em=Number(source.documentElement.getAttribute('data-em'))
    for(const p of source.querySelectorAll('path')){
      const code=parseInt(p.id.slice(1),16)
      const box=p.getAttribute('data-box').split(' ').map(Number)
      letters.set(String.fromCodePoint(code),{em,box,outline:p.getAttribute('d')})
    }
  }))
}

// A shared low frequency displacement field bends the two edges of a stroke
// together. Independent noise at each path coordinate would close small holes
// and turn narrow strokes into a sawtooth. Guides are in units of one em.
function inkPath(letter,seed,amount){
  if(seed===undefined||amount===0)return letter.path??=new Path2D(letter.outline)
  const {em,box:[cx,cy]}=letter
  const r=rng(seed^0x6ab07f33)
  const a=r(-3,3),b=r(-3,3),c=r(-3,3),d=r(-3,3)
  const e=r(-.052,.052),f=r(-.048,.048),g=r(-.06,.06)
  const bend=(x,y)=>{
    const s=(x-cx)/em,t=(y-cy)/em
    const dx=e*t+.018*sin(t*7.83+a+s*.92)+.0073*cos(s*10.7+b+t*4.2)+g*s*t
    const dy=f*s+.014*cos(s*6.89+c+t*.94)+.0059*sin(t*11.1+d-s*5.74)-g*s*s
    return [x+em*dx*amount,y+em*dy*amount]
  }
  // SVGPathPen emits only absolute quadratic contours for these TTF sources.
  const parts=letter.parts??=letter.outline.match(/[MLQHVZ]|-?\d+/g)
  const path=new Path2D()
  let x=0,y=0,control=null,op
  for(let i=0;i<parts.length;){
    if(isNaN(parts[i]))op=parts[i++]
    if(op==='Z'){path.closePath();continue}
    if(op==='Q')control=bend(+parts[i++],+parts[i++])
    if(op!=='V')x=+parts[i++]
    if(op!=='H')y=+parts[i++]
    const end=bend(x,y)
    if(op==='M'){path.moveTo(...end);op='L'}
    else if(op==='Q')path.quadraticCurveTo(...control,...end)
    else path.lineTo(...end)
  }
  return path
}

export function handFor(style,seed){
  const r=rng(Math.imul(seed,628273543)^0x2ab3141)()
  if(style==='paint')return r<.19?'paint':r<.41?'brush':'pen'
  if(style==='brush')return r<.49?'brush':'pen'
  return r<.135?'brush':'pen'
}

export function lettering(ctx,ch,style,width,height,weight=0,hand='pen',seed){
  const letter=hands[hand]?.get(ch)??hands.pen.get(ch)
  if(!letter)return false
  const {em,box:[cx,cy,w,h]}=letter
  const digit=/[0-9]/.test(ch)
  const advance=max(w,em*(digit?.53:.81)),body=max(h,em*.82)
  const nib=style==='paint'?.013:style==='brush'?.01:0
  const bold=(weight+nib)*(hand==='paint'?.48:hand==='brush'?.72:1)
  ctx.save()
  ctx.scale(width*.942/advance,-height*.941/body)
  ctx.translate(-cx,-cy)
  const shape=inkPath(letter,seed,digit?.72:style==='paint'?.85:1.16)
  ctx.fill(shape)
  if(bold>0){
    ctx.lineJoin='round'
    ctx.strokeStyle=ctx.fillStyle
    ctx.lineWidth=em*bold
    ctx.stroke(shape)
    // A fine second pass along the dry side of pen and paint strokes.
    if(seed!==undefined&&height>46&&bold>.009){
      ctx.globalAlpha*=.20
      ctx.translate(em*.0041,em*.0037)
      ctx.lineWidth=em*bold*.70
      ctx.stroke(shape)
    }
  }
  ctx.restore()
  return true
}

export function jot(ctx,text,x,y,w,h,ink,style='pen',seed=17,weight=.0027,hand=handFor(style,seed)){
  const r=rng(seed)
  const units=Array.from(text,ch=>(ch===' '?.47:/[0-9]/.test(ch)?.58:1)*r(.92,1.08))
  const step=w/units.reduce((a,v)=>a+v,0),slant=r(-.091,.074),slope=r(-.08,.082)
  let start=x,drift=0
  ctx.save()
  ctx.fillStyle=ink
  ctx.textBaseline='middle';ctx.textAlign='center'
  for(let i=0;i<text.length;i++){
    const c=text[i],advance=step*units[i]
    ctx.save()
    drift=drift*.53+r(-.049,.052)
    ctx.translate(start+advance*.49,y+h*(.5+drift+slope*((i+.5)/text.length-.5)))
    ctx.transform(1,r(-.052,.046),slant+r(-.037,.043),1,0,0)
    ctx.rotate(r(-.066,.065))
    ctx.globalAlpha*=r(.81,.99)
    const width=advance*r(.955,1.09),height=h*r(.921,1.063)
    if(c!==' '&&!lettering(ctx,c,style,width,height,weight*r(.52,1.62),hand,seed+13717*i)){
      ctx.font=min(height,step)+'px KaiTi,serif'
      ctx.fillText(c,0,0,width)
    }
    ctx.restore()
    start+=advance
  }
  ctx.restore()
}
